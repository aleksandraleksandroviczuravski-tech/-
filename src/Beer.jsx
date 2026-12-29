import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, spring, interpolate, random} from 'remotion';
import {Hero, Face} from './Hero.jsx';
import cues from './beer.json';

const FONT = '"DejaVu Sans", sans-serif';
const INK = '#14101c';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const pop = (f, at = 0) => spring({frame: f - at, fps: 30, config: {damping: 9, mass: 0.6}});
export const BEER_TOTAL = cues.reduce((a, s) => a + s[0], 0);

const Svg = ({children, bg}) => <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', background: bg}}>{children}</svg>;
const T = (p) => <text textAnchor="middle" fontFamily={FONT} fontWeight="900" stroke={INK} strokeWidth="18" paintOrder="stroke" {...p} />;

// ---------- пиво: живая волна с пеной и пузырями ----------
const Beer = ({f, y, amp = 40, seed = 'b'}) => {
  const top = (x) => y + Math.sin(x / 130 + f / 5) * amp + Math.sin(x / 61 - f / 3) * amp * 0.45;
  const pts = Array.from({length: 37}, (_, i) => [i * 30, top(i * 30)]);
  const line = pts.map(([x, v]) => `${x} ${v}`).join('L');
  return (<g>
    <path d={`M${line}L1080 2100L0 2100Z`} fill="#a9560f" />
    <path d={`M${pts.map(([x, v]) => `${x} ${v + 130}`).join('L')}L1080 2100L0 2100Z`} fill="#7d3a08" />
    {Array.from({length: 40}, (_, i) => { const x = random(seed + 'x' + i) * 1080; const span = Math.max(100, 1920 - y); const by = 1920 - ((f * (5 + random(seed + 'v' + i) * 9) + random(seed + 'y' + i) * span) % span); return by > top(x) + 40 ? <circle key={i} cx={x} cy={by} r={5 + random(seed + 'r' + i) * 12} fill="none" stroke="#ffcf6b" strokeWidth="4" opacity=".7" /> : null; })}
    {pts.map(([x, v], i) => <circle key={i} cx={x + Math.sin(f / 4 + i) * 8} cy={v} r={30 + random(seed + 'f' + i) * 34} fill="#fff4d6" />)}
    <path d={`M${line}`} fill="none" stroke="#fff4d6" strokeWidth="46" />
  </g>);
};
const Splash = ({f, x, y, n = 50, s = 1}) => <g>{Array.from({length: n}, (_, i) => { const t = f * (0.8 + random('s' + i) * 0.5); const a = -Math.PI * (0.08 + random('a' + i) * 0.84); const v = (16 + random('v' + i) * 34) * s; return <circle key={i} cx={x + Math.cos(a) * v * t} cy={y + Math.sin(a) * v * t + t * t * 1.1} r={10 + random('r' + i) * 24} fill={i % 3 ? '#d98a1c' : '#fff4d6'} stroke={INK} strokeWidth="5" />; })}</g>;

// ---------- персонажи ----------
const Man = ({f, mood = 'calm', coat = '#3d4a6b', hair = '#5b3b26', nose = '#f4b892', glasses, hat, wig, arms = 'down'}) => {
  const blink = f % 71 < 4;
  const talk = mood === 'shock' ? 28 : mood === 'talk' ? 6 + Math.abs(Math.sin(f / 2.6)) * 20 : 0;
  const A = {down: 'M-80 170L-140 290L-120 390M80 170L140 290L120 390', up: 'M-80 170L-180 90L-170-40M80 170L180 90L170-40', shrug: 'M-80 170L-170 230L-230 130M80 170L170 230L230 130', write: 'M-80 170L-120 300L-20 300M80 170L150 290L50 270'}[arms];
  return (<g>
    <path d="M-95 130Q0 90 95 130L110 520H-110Z" fill={coat} stroke={INK} strokeWidth="12" />
    <path d="M-35 118L0 250L35 118Z" fill="#f1ead8" stroke={INK} strokeWidth="8" />
    <path d={A} fill="none" stroke={INK} strokeWidth="66" strokeLinecap="round" strokeLinejoin="round" />
    <path d={A} fill="none" stroke={coat} strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" />
    {A.split('M').filter(Boolean).map((d, i) => { const [x, y] = d.split('L').pop().replace(/(\d)-/g, '$1 -').split(' ').map(Number); return <circle key={i} cx={x} cy={y} r="34" fill="#f4b892" stroke={INK} strokeWidth="9" />; })}
    <ellipse cx="0" cy="0" rx="112" ry="125" fill="#f4b892" stroke={INK} strokeWidth="11" />
    <path d="M-112-20C-130-160 130-165 112-20C80-90-70-95-112-20Z" fill={hair} stroke={INK} strokeWidth="10" />
    {wig && [-1, 1].map((s) => [0, 1, 2, 3].map((i) => <circle key={s + '' + i} cx={s * (118 + (i % 2) * 8)} cy={-40 + i * 55} r="38" fill="#e9e9ee" stroke={INK} strokeWidth="8" />))}
    {wig && <path d="M-118-40C-130-185 130-185 118-40C60-100-60-100-118-40Z" fill="#e9e9ee" stroke={INK} strokeWidth="10" />}
    {[-44, 44].map((x) => <g key={x}>
      <ellipse cx={x} cy="-5" rx="28" ry={blink || mood === 'chill' ? 6 : mood === 'shock' ? 36 : 27} fill="#fff" stroke={INK} strokeWidth="7" />
      {!blink && mood !== 'chill' && <circle cx={x + Math.sin(f / 19) * 6} cy="-3" r={mood === 'shock' ? 7 : 12} fill={INK} />}
      <path d={`M${x - 30} ${-48 - (mood === 'shock' ? 20 : 0)}Q${x} ${-64 - (mood === 'shock' ? 24 : 0)} ${x + 30} ${-48 - (mood === 'shock' ? 20 : 0)}`} fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
    </g>)}
    {glasses && [-44, 44].map((x) => <circle key={x} cx={x} cy="-5" r="40" fill="none" stroke="#c9a227" strokeWidth="10" />)}
    {glasses && <path d="M-6-5H6" stroke="#c9a227" strokeWidth="10" />}
    <circle cx="0" cy="30" r="22" fill={nose} stroke={INK} strokeWidth="6" />
    {talk ? <ellipse cx="0" cy="84" rx="30" ry={talk} fill="#4a1420" stroke={INK} strokeWidth="7" /> : <path d={mood === 'chill' ? 'M-34 78Q6 100 36 70' : 'M-30 82H30'} fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />}
    {hat && <g><rect x="-80" y="-250" width="160" height="150" rx="14" fill="#2a2430" stroke={INK} strokeWidth="10" /><rect x="-130" y="-118" width="260" height="30" rx="15" fill="#2a2430" stroke={INK} strokeWidth="10" /></g>}
  </g>);
};
const Bubble = ({f, at, y, lines, size = 66}) => f < at ? null : (
  <g transform={`translate(540 ${y}) scale(${pop(f, at)})`}>
    <path d={`M40 ${lines.length * 48}L90 ${lines.length * 48 + 130}L170 ${lines.length * 48}Z`} fill="#fff" stroke={INK} strokeWidth="14" />
    <rect x="-460" y={-lines.length * 52 - 20} width="920" height={lines.length * 104 + 40} rx="56" fill="#fff" stroke={INK} strokeWidth="14" />
    {lines.map((l, i) => <text key={l} textAnchor="middle" y={-lines.length * 52 + 74 + i * 104} fontFamily={FONT} fontWeight="900" fontSize={size} fill={INK}>{l}</text>)}
  </g>
);

// ---------- декорации ----------
const House = ({x, y, w, h, c}) => (<g>
  <rect x={x} y={y} width={w} height={h} fill={c} stroke={INK} strokeWidth="10" />
  <path d={`M${x - 20} ${y}L${x + w / 2} ${y - 150}L${x + w + 20} ${y}Z`} fill="#4a2f3f" stroke={INK} strokeWidth="10" />
  {[0, 1, 2, 3].map((r) => [0, 1].map((k) => <rect key={r + '' + k} x={x + 40 + k * (w - 150)} y={y + 60 + r * 170} width="70" height="100" fill={(r + k) % 2 ? '#ffd98a' : '#2b2340'} stroke={INK} strokeWidth="8" />))}
</g>);
const Street = ({f = 0}) => (<g>
  <rect width="1080" height="1920" fill="#5d6f96" />
  <circle cx="860" cy="260" r="90" fill="#ffe9b0" />
  {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 460 + f * 1.5) % 1500) - 200} cy={200 + i * 110} rx="180" ry="55" fill="#8a9bc0" />)}
  <House x={-60} y={620} w={360} h={900} c="#8d5a52" /><House x={790} y={700} w={360} h={820} c="#7a6a8a" /><House x={330} y={820} w={420} h={700} c="#a8704f" />
  <rect y="1500" width="1080" height="420" fill="#4d4653" />
  {Array.from({length: 40}, (_, i) => <ellipse key={i} cx={(i % 8) * 150 + (Math.floor(i / 8) % 2) * 70} cy={1540 + Math.floor(i / 8) * 80} rx="60" ry="26" fill="#635b6b" />)}
</g>);
const Hall = () => (<g>
  <rect width="1080" height="1920" fill="#3a2a30" />
  {Array.from({length: 24}, (_, r) => Array.from({length: 7}, (_, i) => <rect key={r + '-' + i} x={i * 180 - (r % 2) * 90} y={r * 62} width="172" height="54" rx="6" fill={(r + i) % 3 ? '#5a3a39' : '#684341'} />))}
  <rect y="1500" width="1080" height="420" fill="#2c2028" />
</g>);
const Vat = ({f, shake = 0, hoop = 0, crack = 0}) => {
  const sx = Math.sin(f * 2.6) * shake;
  return (<g transform={`translate(${540 + sx} 0)`}>
    <path d="M-330 330Q-440 915-330 1500H330Q440 915 330 330Z" fill="#8a5a2b" stroke={INK} strokeWidth="18" />
    {[-250, -150, -50, 50, 150, 250].map((x) => <path key={x} d={`M${x} 335Q${x * 1.3} 915 ${x} 1495`} fill="none" stroke="#5f3b1a" strokeWidth="9" />)}
    <ellipse cx="0" cy="330" rx="332" ry="62" fill="#a9560f" stroke={INK} strokeWidth="18" />
    {Array.from({length: 11}, (_, i) => <circle key={i} cx={-270 + i * 54} cy={330 + Math.sin(f / 5 + i) * 10} r="34" fill="#fff4d6" />)}
    {[[480, 360], [760, 384], [1320, 362]].map(([y, w]) => <rect key={y} x={-w} y={y} width={w * 2} height="62" rx="28" fill="#767d90" stroke={INK} strokeWidth="12" />)}
    <g transform={`translate(${hoop * 120} ${1060 + hoop * hoop * 420}) rotate(${hoop * 17})`}><rect x="-388" y="0" width="776" height="62" rx="28" fill="#767d90" stroke={INK} strokeWidth="12" /></g>
    {crack > 0 && [['M-80 620l60 90-50 70 80 110', 0], ['M150 870l-40 80 90 60-30 130', 0.35], ['M-230 1000l80 40-20 90 110 70', 0.6]].map(([d, at]) => crack > at ? <g key={d}><path d={d} fill="none" stroke={INK} strokeWidth="26" /><path d={d} fill="none" stroke="#ffb432" strokeWidth="11" /></g> : null)}
  </g>);
};

// ---------- сцены ----------
const S = {
  hook: ({f}) => {
    const rise = interpolate(f, [0, 90], [1150, 520], cl);
    return (<Svg><Street f={f} /><Beer f={f} y={rise} amp={70} />
      <g transform={`translate(540 ${1130 - pop(f) * 60}) scale(1.55)`}><Hero f={f} fear={f > 8 ? 1 : 0} pose={f > 8 ? 'panic' : 'stand'} look={f < 16 ? -1 : 0} /></g>
      {f > 36 && <Beer f={f + 9} y={interpolate(f, [36, 90], [2000, 1330], cl)} amp={50} seed="c" />}
      <g transform={`translate(540 270) scale(${pop(f, 6)}) rotate(-5)`}><T fill="#ffd166" fontSize="130">ПИВНОЕ</T><T y="140" fill="#fff" fontSize="104">ЦУНАМИ</T></g></Svg>);
  },
  london: ({f}) => (<Svg><g transform={`translate(540 960) scale(${1.15 - f * 0.0012}) translate(-540 -960)`}><Street f={f * 2} />
    <rect x="270" y="640" width="540" height="880" fill="#9a4a3a" stroke={INK} strokeWidth="14" />
    <rect x="620" y="300" width="120" height="340" fill="#7a382c" stroke={INK} strokeWidth="14" />
    {[0, 1, 2, 3].map((i) => { const t = (f + i * 22) % 88; return <circle key={i} cx={680 + t * 2.4} cy={290 - t * 3} r={40 + t} fill="#cfd4e0" opacity={0.8 - t / 110} />; })}
    <rect x="300" y="760" width="480" height="150" rx="20" fill="#ffd166" stroke={INK} strokeWidth="12" /><text x="540" y="860" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="64" fill={INK}>ПИВОВАРНЯ</text>
    <path d="M430 1520V1170Q540 1060 650 1170V1520Z" fill="#3a2422" stroke={INK} strokeWidth="12" /></g>
    <g transform={`translate(540 230) scale(${pop(f, 5)})`}><T fill="#fff" fontSize="110">ЛОНДОН</T><T y="150" fill="#ffd166" fontSize="150">1814</T></g></Svg>),
  vat: ({f}) => {
    const z = interpolate(f, [0, 100], [1.5, 0.95], cl); const n = Math.floor(interpolate(f, [15, 65], [0, 500], cl));
    return (<Svg><g transform={`translate(540 1200) scale(${z}) translate(-540 -1200)`}><Hall /><Vat f={f} />
      <g transform="translate(330 1270) scale(.55)"><Man f={f} glasses arms="up" mood="shock" /></g></g>
      <g transform={`translate(540 230) scale(${pop(f, 14)})`}><T fill="#ffd166" fontSize="140">{n} 000+</T><T y="100" fill="#fff" fontSize="80">ЛИТРОВ ПОРТЕРА</T></g></Svg>);
  },
  hoop: ({f}) => {
    const k = interpolate(f, [18, 40], [0, 1], cl); const hit = f >= 40; const sh = hit ? Math.max(0, 34 - (f - 40) * 2) : 0;
    return (<Svg><g transform={`translate(${Math.sin(f * 2) * sh} ${Math.cos(f * 2.3) * sh}) translate(540 1200) scale(1.12) translate(-540 -1200)`}><Hall /><Vat f={f} hoop={k} shake={f < 18 ? 7 : 0} /></g>
      {hit && <g transform={`translate(540 520) rotate(-8) scale(${pop(f, 40)})`}><T fill="#ffd166" fontSize="190">ДЗЫНЬ!</T></g>}</Svg>);
  },
  clerk: ({f}) => (<Svg><Hall />
    <g transform="translate(0 260) scale(1)"><rect x="-20" y="1150" width="1120" height="62" rx="28" transform="rotate(9 540 1180)" fill="#767d90" stroke={INK} strokeWidth="12" /></g>
    <g transform={`translate(540 ${880 + Math.sin(f / 8) * 8}) scale(1.6)`}><Man f={f} glasses mood={f < 30 ? 'calm' : 'chill'} arms={f < 30 ? 'down' : 'shrug'} /></g>
    <Bubble f={f} at={32} y={330} lines={['Да похуй.', 'Потом починим']} size={74} /></Svg>),
  note: ({f}) => {
    const text = ['Обруч отвалился.', 'Починим потом.', 'Всё норм :)']; let left = Math.floor(f * 1.15);
    return (<Svg bg="#4a2f22">
      {Array.from({length: 12}, (_, i) => <rect key={i} y={i * 170} width="1080" height="160" fill={i % 2 ? '#5a3a28' : '#66432d'} />)}
      <g transform={`translate(540 800) rotate(-4) scale(${1 + f * 0.0016})`}>
        <rect x="-450" y="-470" width="900" height="940" rx="16" fill="#f4e7c3" stroke={INK} strokeWidth="14" />
        {text.map((l, i) => { const v = l.slice(0, Math.max(0, left)); left -= l.length; return <text key={i} x="-380" y={-240 + i * 220} fontFamily="DejaVu Serif, serif" fontStyle="italic" fontWeight="700" fontSize="78" fill="#2a2150">{v}</text>; })}
        <g transform={`translate(${Math.sin(f * 1.3) * 60 + 180} ${150 + Math.cos(f * 1.7) * 20}) rotate(35)`}><path d="M0 0L30-80Q190-420 110-520Q0-380-20-90Z" fill="#fff" stroke={INK} strokeWidth="12" /><path d="M0 0L70-330" stroke={INK} strokeWidth="8" /></g>
      </g></Svg>);
  },
  hour: ({f}) => {
    const crack = interpolate(f, [18, 58], [0, 1], cl);
    return (<Svg><g transform={`translate(540 960) scale(${1 + crack * 0.22}) translate(-540 -960)`}><Hall /><Vat f={f} shake={crack * 26} crack={crack} /></g>
      <g transform={`translate(540 230) scale(${pop(f)})`}><circle r="130" fill="#fff" stroke={INK} strokeWidth="16" />
        <path d="M0 0V-95" stroke={INK} strokeWidth="14" strokeLinecap="round" transform={`rotate(${interpolate(f, [0, 30], [0, 360], cl)})`} />
        <path d="M0 0V-60" stroke="#e8552d" strokeWidth="20" strokeLinecap="round" transform={`rotate(${interpolate(f, [0, 30], [0, 30], cl)})`} /></g>
      {[0, 1, 2].map((i) => f > 30 + i * 9 ? <Splash key={i} f={(f - 30 - i * 9) % 20} x={[470, 660, 320][i]} y={[700, 960, 1100][i]} n={8} s={0.45} /> : null)}</Svg>);
  },
  boom: ({f}) => {
    const sh = Math.max(4, 70 - f * 2);
    return (<Svg><g transform={`translate(${Math.sin(f * 2.3) * sh} ${Math.cos(f * 1.9) * sh})`}><Hall />
      {Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; const v = 30 + random('p' + i) * 40; return <g key={i} transform={`translate(${540 + Math.cos(a) * v * f} ${960 + Math.sin(a) * v * f + f * f * 0.5}) rotate(${f * (i % 2 ? 17 : -13)})`}><rect x="-35" y="-130" width="70" height="260" rx="14" fill={i % 4 ? '#8a5a2b' : '#767d90'} stroke={INK} strokeWidth="10" /></g>; })}
      <Splash f={f} x={540} y={1000} n={90} s={1.2} />
      <Beer f={f} y={interpolate(f, [2, 34], [1900, 780], cl)} amp={90} /></g>
      <g transform={`translate(540 520) rotate(-7) scale(${pop(f, 3) * 1.1})`}><T fill="#ffd166" fontSize="200">БАБАХ!</T></g>
      <rect width="1080" height="1920" fill="#fff" opacity={interpolate(f, [0, 7], [1, 0], cl)} /></Svg>);
  },
  wave: ({f}) => (<Svg><g transform={`rotate(${Math.sin(f / 9) * 2.5} 540 960)`}><Street f={f * 3} />
    <Beer f={f * 1.2 + 11} y={interpolate(f, [0, 40], [1300, 720], cl)} amp={130} seed="w" />
    <Splash f={f % 30} x={180} y={interpolate(f, [0, 40], [1300, 760], cl)} n={30} s={0.8} />
    <Beer f={f * 1.5} y={1180} amp={80} />
    {[0, 1, 2].map((i) => { const x = ((f * (16 + i * 5) + i * 380) % 1400) - 150; return <g key={i} transform={`translate(${x} ${1200 + Math.sin(f / 4 + i * 2) * 70}) rotate(${f * (5 + i * 2)})`}>{i === 1 ? <path d="M-90-20H90V20H-90ZM-70 20V130M70 20V130" fill="#8a5a2b" stroke={INK} strokeWidth="22" /> : <g><ellipse rx="80" ry="100" fill="#8a5a2b" stroke={INK} strokeWidth="12" /><path d="M-78-35H78M-78 35H78" stroke="#767d90" strokeWidth="20" /></g>}</g>; })}</g></Svg>),
  tables: ({f}) => {
    const bob = Math.sin(f / 7) * 22;
    return (<Svg><Street f={f} />
      <g transform={`translate(0 ${bob})`}>
        <g transform="translate(300 720) scale(.85)"><Man f={f} mood="shock" arms="up" coat="#2f7d6d" hair="#c9762b" /></g>
        <g transform="translate(790 800) scale(.8)"><Man f={f + 20} mood="shock" arms="shrug" coat="#8a3b52" hat /></g>
        <rect x="70" y="1100" width="940" height="70" rx="20" fill="#8a5a2b" stroke={INK} strokeWidth="14" />
      </g>
      <Beer f={f} y={1210} amp={46} /></Svg>);
  },
  drunk: ({f}) => (<Svg><Street f={f} />
    <g transform={`translate(540 ${940 + Math.sin(f / 9) * 25}) rotate(${Math.sin(f / 11) * 9}) scale(1.5)`}><Man f={f} mood={f < 26 ? 'chill' : 'talk'} nose="#e4564f" coat="#6b5a2e" arms="down" hair="#8a6a3a" /></g>
    <Beer f={f} y={1330} amp={36} />
    <Bubble f={f} at={28} y={360} lines={['Всё, мужики.', 'Мне хватит']} size={76} /></Svg>),
  sad: ({f}) => (<Svg bg="#0d0b14">
    {Array.from({length: 8}, (_, i) => { const x = 180 + (i % 4) * 240; const y = 720 + Math.floor(i / 4) * 360; const a = interpolate(f, [i * 4, i * 4 + 10], [0, 1], cl); const fl = Math.sin(f / 3 + i * 2) * 5;
      return <g key={i} opacity={a}><circle cx={x} cy={y - 90} r="90" fill="#ffb432" opacity=".13" /><rect x={x - 30} y={y - 40} width="60" height="170" rx="10" fill="#e9e2cf" /><path d={`M${x} ${y - 130}Q${x + 34 + fl} ${y - 70} ${x} ${y - 46}Q${x - 34 + fl} ${y - 70} ${x} ${y - 130}`} fill="#ffcf6b" /></g>; })}
    <T x="540" y="380" fill="#fff" fontSize="80">8 человек</T></Svg>),
  court: ({f}) => {
    const hit = 34; const a = f < hit - 8 ? -50 : interpolate(f, [hit - 8, hit], [-50, 8], cl); const sh = f >= hit ? Math.max(0, 26 - (f - hit) * 2) : 0;
    return (<Svg bg="#3b2030"><g transform={`translate(${Math.sin(f * 2) * sh} ${Math.cos(f * 2.5) * sh})`}>
      {[60, 330, 750, 1020].map((x) => <rect key={x} x={x - 60} y="0" width="120" height="1300" fill="#52303f" />)}
      <g transform="translate(540 790) scale(1.45)"><Man f={f} wig mood={f > hit ? 'talk' : 'calm'} coat="#1c1a24" arms="down" /></g>
      <rect x="40" y="1200" width="1000" height="720" fill="#6d4327" stroke={INK} strokeWidth="16" />
      <g transform={`translate(880 1185) rotate(${a})`}><rect x="-260" y="-22" width="260" height="44" rx="20" fill="#a86b35" stroke={INK} strokeWidth="11" /><rect x="-330" y="-90" width="110" height="180" rx="26" fill="#8a5a2b" stroke={INK} strokeWidth="12" /></g></g>
      <Bubble f={f} at={hit} y={320} lines={['Это воля Божья!']} size={82} /></Svg>);
  },
  money: ({f}) => (<Svg bg="#14432f">
    {Array.from({length: 46}, (_, i) => { const y = ((f * (22 + random('m' + i) * 20) + random('n' + i) * 2200) % 2200) - 150; return <ellipse key={i} cx={random('o' + i) * 1080} cy={y} rx={14 + 40 * Math.abs(Math.cos(f / 6 + i))} ry="54" fill="#ffd166" stroke={INK} strokeWidth="9" />; })}
    <g transform={`translate(540 960) scale(${1.4 * pop(f)})`}><Man f={f} hat mood="chill" arms="up" coat="#4b2f66" /></g>
    <g transform={`translate(540 280) rotate(-4) scale(${pop(f, 8)})`}><T fill="#fff" fontSize="100">НАЛОГ</T><T y="130" fill="#ffd166" fontSize="120">ВЕРНУЛИ!</T></g></Svg>),
  end: ({f}) => (<Svg bg="#2a1b38">
    {Array.from({length: 18}, (_, i) => <path key={i} d="M540 900L500-700H580Z" fill="#3b2850" transform={`rotate(${i * 20 + f * 0.6} 540 900)`} />)}
    <g transform={`translate(540 820) scale(${1.55 + Math.sin(f / 8) * 0.03})`}><Hero f={f} look={0} pose={f < 40 ? 'stand' : 'jump'} /></g>
    <g transform={`translate(880 ${1010 + Math.sin(f / 5) * 14}) rotate(${Math.sin(f / 7) * 8}) scale(${pop(f, 10)})`}><path d="M75-60Q165-50 150 30Q135 90 70 80" fill="none" stroke={INK} strokeWidth="34" /><rect x="-90" y="-120" width="175" height="250" rx="24" fill="#e39b22" stroke={INK} strokeWidth="14" />{[-70, -20, 30, 70].map((x) => <circle key={x} cx={x} cy="-125" r="42" fill="#fff4d6" />)}</g>
    <g transform={`translate(540 300) scale(${pop(f, 30)})`}><T fill="#ffd166" fontSize="86">А ты говоришь</T><T y="120" fill="#fff" fontSize="86">«я накосячил»</T></g></Svg>),
};

const Captions = ({text, dur}) => {
  const f = useCurrentFrame();
  const w = text.split(' '); const len = w.map((x) => x.length + 3); const sum = len.reduce((a, b) => a + b);
  let acc = 0, cur = w.length - 1;
  for (let i = 0; i < w.length; i++) { acc += len[i]; if (f < (acc / sum) * (dur - 14)) { cur = i; break; } }
  const start = Math.floor(cur / 3) * 3;
  return (<div style={{position: 'absolute', left: 50, right: 50, top: 1450, textAlign: 'center', font: `900 72px/1.25 ${FONT}`, textTransform: 'uppercase', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill'}}>
    {w.slice(start, start + 3).map((x, i) => <span key={start + i} style={{display: 'inline-block', margin: '0 30px', color: start + i === cur ? '#ffd166' : '#fff', transform: `scale(${start + i === cur ? 1.1 : 1})`}}>{x}</span>)}
  </div>);
};

// переходы: card-flip, whip-pan, zoom-through + camera-shake
const Shot = ({name, text, dur, i}) => {
  const f = useCurrentFrame(); const C = S[name];
  const inn = !i ? 1 : spring({frame: f, fps: 30, config: {damping: 15, mass: 0.5}, durationInFrames: 9});
  const calm = name === 'sad';
  const amp = calm ? 0 : interpolate(f, [0, 12], [20, 0], cl);
  const move = calm ? '' : i % 3 === 0 ? `rotateY(${(1 - inn) * 80}deg)` : i % 3 === 1 ? `translateX(${(1 - inn) * 1100}px) skewX(${(1 - inn) * -20}deg)` : `scale(${1 + (1 - inn) * 1.4})`;
  return (<AbsoluteFill style={{background: '#000', perspective: 2400}}>
    <AbsoluteFill style={{filter: `blur(${(1 - inn) * 14}px)`, opacity: calm ? interpolate(f, [0, 12], [0, 1], cl) : 1, transform: `translate(${Math.sin(f * 1.9) * amp}px, ${Math.cos(f * 2.3) * amp}px) ${move} scale(${1.04 + f * 0.0007})`}}><C f={f} /></AbsoluteFill>
    <Captions text={text} dur={dur} />
  </AbsoluteFill>);
};

export const BeerStory = () => {
  let at = 0;
  return (<AbsoluteFill>
    {cues.map(([dur, name, text], i) => { const from = at; at += dur; return <Sequence key={name} from={from} durationInFrames={dur}><Shot name={name} text={text} dur={dur} i={i} /></Sequence>; })}
    <Audio src={staticFile('beer.wav')} />
  </AbsoluteFill>);
};
