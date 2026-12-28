import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, spring, interpolate, random} from 'remotion';
import {Hero, Face} from './Hero.jsx';

const FONT = '"DejaVu Sans", sans-serif';
const INK = '#14101c';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

// [кадры, сцена, субтитр]
const SHOTS = [
  [48, 'hook', 'Пиздец! Трос лопнул!'],
  [66, 'shaft', 'Двенадцатый этаж. Летишь, как мешок говна'],
  [45, 'phone', 'Первая мысль: удалить историю браузера'],
  [60, 'button', 'Долбишь «СТОП». Да стой ты, сука!'],
  [66, 'call', 'Диспетчер: «Ваш звонок очень важен для нас»'],
  [78, 'granny', 'А это бабка с пятого. Ей вообще похуй'],
  [63, 'jump', 'Прыгнуть? Ты чё, блядь, Марио?'],
  [72, 'lie', 'Ложись на спину и не выёбывайся'],
  [66, 'brake', 'Ловители! Красавчики, нахуй!'],
  [66, 'after', '«Милок, ты мне на ногу лёг»'],
  [120, 'choice', 'Свет погас. Ну и чё делать будешь?'],
];
export const TOTAL = SHOTS.reduce((a, s) => a + s[0], 0);

const Svg = ({children, bg}) => <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', background: bg}}>{children}</svg>;
const T = (p) => <text textAnchor="middle" fontFamily={FONT} fontWeight="900" stroke={INK} strokeWidth="18" paintOrder="stroke" {...p} />;

const Cabin = ({f, red = 0, dark = 0, children}) => (
  <g>
    <rect width="1080" height="1920" fill="#27304a" />
    <path d="M0 0L150 260V1400L0 1920Z" fill="#1b2238" /><path d="M1080 0L930 260V1400L1080 1920Z" fill="#1b2238" />
    <path d="M0 1920L150 1400H930L1080 1920Z" fill="#4b4358" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${150 + i * 195} 1400L${i * 270} 1920`} stroke="#332d40" strokeWidth="6" />)}
    <path d="M0 0H1080L930 260H150Z" fill="#141a2b" />
    <rect x="360" y="80" width="360" height="100" rx="20" fill={f % 17 < 3 ? '#667' : '#fff3c4'} opacity={1 - dark} />
    <rect x="260" y="420" width="560" height="980" fill="#3a466b" stroke={INK} strokeWidth="14" />
    <path d="M540 420V1400" stroke={INK} strokeWidth="14" />
    <path d="M300 460L470 460L330 1360L300 1360Z" fill="#fff" opacity=".06" />
    <rect x="170" y="940" width="740" height="22" rx="11" fill="#8d97b8" stroke={INK} strokeWidth="6" />
    <rect x="440" y="300" width="200" height="90" rx="14" fill={INK} />
    {children}
    <rect width="1080" height="1920" fill="#ff1e2d" opacity={red * (0.18 + 0.14 * Math.sin(f / 3))} />
    <rect width="1080" height="1920" fill="#000" opacity={dark} />
  </g>
);
const Floor = ({n}) => <text x="540" y="368" textAnchor="middle" fill="#ff4d4d" fontFamily="monospace" fontWeight="900" fontSize="70">▼ {n}</text>;
const Streaks = ({f, n = 26}) => <g>{Array.from({length: n}, (_, i) => { const x = random('x' + i) * 1080; const y = 2200 - ((f * 130 + random('y' + i) * 2400) % 2400); return <path key={i} d={`M${x} ${y}v${120 + random('l' + i) * 180}`} stroke="#fff" strokeWidth="6" opacity=".35" strokeLinecap="round" />; })}</g>;
const Sparks = ({f, x, y, n = 40, s = 1}) => <g>{Array.from({length: n}, (_, i) => { const t = (f + random('t' + i) * 20) % 20; const a = random('a' + i) * Math.PI * 2; const v = (8 + random('v' + i) * 22) * s; return <path key={i} d={`M${x + Math.cos(a) * v * t} ${y + Math.sin(a) * v * t + t * t * 0.6}l${Math.cos(a) * 30} ${Math.sin(a) * 30}`} stroke={i % 3 ? '#ffd166' : '#ff7b2d'} strokeWidth="9" strokeLinecap="round" opacity={1 - t / 20} />; })}</g>;

const Granny = ({f, angry = 0}) => (
  <g>
    <path d="M-110 120Q0 70 110 120L170 560H-170Z" fill="#7b4fa0" stroke={INK} strokeWidth="12" />
    {[[-70,220],[50,260],[-20,360],[90,430],[-100,460],[10,500]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="16" fill="#ffd166" />)}
    <path d="M-60 575V620M60 575V620" stroke={INK} strokeWidth="44" strokeLinecap="round" />
    <circle cx="0" cy="-125" r="62" fill="#cfd4e0" stroke={INK} strokeWidth="10" />
    <circle cx="0" cy="0" r="118" fill="#f0b9a0" stroke={INK} strokeWidth="10" />
    <path d="M-120-10C-130-150 130-150 120-10C70-80-70-80-120-10Z" fill="#cfd4e0" stroke={INK} strokeWidth="10" />
    {[-48,48].map((x) => <g key={x}><circle cx={x} cy="0" r="38" fill="#fff" fillOpacity=".75" stroke={INK} strokeWidth="11" />{f % 90 < 5 ? null : <circle cx={x} cy="4" r="8" fill={INK} />}<path d={`M${x-30} ${-52+(x<0?-angry*14:angry*14)}L${x+30} ${-52+(x<0?angry*14:-angry*14)}`} stroke="#8a90a8" strokeWidth="14" strokeLinecap="round" /></g>)}
    <path d="M-12 0H12" stroke={INK} strokeWidth="9" />
    <ellipse cx="0" cy={66} rx="30" ry={7 + Math.abs(Math.sin(f / 3)) * 7} fill="#7a2433" stroke={INK} strokeWidth="6" />
    <path d="M-105 170L-150 300L-20 330M105 170L160 300L150 390" fill="none" stroke="#7b4fa0" strokeWidth="46" strokeLinecap="round" />
    <path d="M90 420Q150 350 210 420" fill="none" stroke={INK} strokeWidth="16" />
    <path d="M70 420H230L250 570H50Z" fill="#c9833f" stroke={INK} strokeWidth="10" />
    <path d="M110 420L90 300M150 420L170 290M185 420L215 320" stroke="#3fae5a" strokeWidth="26" strokeLinecap="round" />
  </g>
);
const pop = (f, at = 0) => spring({frame: f - at, fps: 30, config: {damping: 9, mass: 0.6}});

const Scene = {
  phone: ({f}) => {
    const pr = Math.min(100, Math.floor(f * 3.2));
    return (<Svg bg="#201833"><Streaks f={f} />
      <g transform={`translate(540 430) scale(1.5)`}><Face f={f} fear={1} look={Math.sin(f / 3) > 0 ? 0.6 : -0.6} /></g>
      <g transform={`translate(${540 + Math.sin(f * 2) * 7} ${1080 + (1 - pop(f, 3)) * 900}) rotate(-4)`}>
        <rect x="-300" y="-350" width="600" height="720" rx="60" fill={INK} /><rect x="-270" y="-315" width="540" height="650" rx="36" fill="#eef1fa" />
        <T y="-190" fill="#fff" fontSize="58">Удаление</T><T y="-115" fill="#fff" fontSize="58">истории…</T>
        <rect x="-220" y="-20" width="440" height="60" rx="30" fill="#c5cbe0" /><rect x="-220" y="-20" width={4.4 * pr} height="60" rx="30" fill="#2fbf71" />
        <T y="180" fill="#ffd166" fontSize="110">{pr}%</T>
        {[-250, 250].map((x) => <ellipse key={x} cx={x} cy="250" rx="80" ry="120" fill="#f4b892" stroke={INK} strokeWidth="12" />)}
      </g></Svg>);
  },
  call: ({f}) => (<Svg bg="#173a3a">
      <circle cx="540" cy="640" r="390" fill="#8d97b8" stroke={INK} strokeWidth="18" />
      {Array.from({length: 7}, (_, i) => <rect key={i} x="300" y={450 + i * 60} width="480" height="26" rx="13" fill={INK} />)}
      {[0, 1, 2, 3, 4].map((i) => { const t = (f + i * 13) % 65; return <text key={i} x={130 + i * 190 + Math.sin(t / 6) * 40} y={1150 - t * 13} fontSize="120" fill="#ffd166" stroke={INK} strokeWidth="6" opacity={1 - t / 65}>{i % 2 ? '♪' : '♫'}</text>; })}
      <g transform={`translate(540 ${1270 + (1 - pop(f, 8)) * 700}) scale(1.35)`}><Face f={f} fear={f > 30 ? 0 : 1} look={0} /></g>
      <g transform={`translate(540 230) scale(${pop(f, 2)})`}><T fill="#fff" fontSize="84">Вы 48-й в очереди</T></g></Svg>),
  granny: ({f}) => {
    const z = f < 24 ? 1 : interpolate(f, [24, 30], [1, 1.55], cl);
    return (<Svg><g transform={`translate(540 800) scale(${z}) translate(-540 -800)`}>
      <Cabin f={f} red={f < 24 ? 0.8 : 0}><Floor n={5} />
        <g transform={`translate(330 1040) scale(.9)`}><Hero f={f} fear={1} pose="panic" look={1} /></g>
        <g transform={`translate(${760 + (1 - pop(f, 6)) * 600} 1045)`}><Granny f={f} /></g>
      </Cabin></g>
      {f > 30 && <g transform={`translate(540 300) scale(${pop(f, 30)})`}><rect x="-440" y="-110" width="880" height="200" rx="60" fill="#fff" stroke={INK} strokeWidth="14" /><path d="M120 90L220 220L250 90Z" fill="#fff" stroke={INK} strokeWidth="14" /><text textAnchor="middle" y="20" fontFamily={FONT} fontWeight="900" fontSize="54" fill={INK}>Вы на каком выходите?</text></g>}
    </Svg>);
  },
  after: ({f}) => (<Svg><Cabin f={f}><Floor n={5} />
      <g transform={`translate(420 1290) rotate(-90) scale(.8)`}><Hero f={f} pose="cover" fear={0.4} look={1} /></g>
      <g transform={`translate(${720 + Math.sin(f * 2) * (f > 30 ? 6 : 0)} 960)`}><Granny f={f} angry={1} /></g>
    </Cabin>
    {f > 30 && <g transform={`translate(840 ${620 + Math.sin(f) * 8}) scale(${pop(f, 30) * 2.4})`}><path d="M-40-10H-10V-40M40-10H10V-40M-40 10H-10V40M40 10H10V40" fill="none" stroke="#ff2e3f" strokeWidth="11" strokeLinecap="round" /></g>}
  </Svg>),
  hook: ({f}) => {
    const z = interpolate(f, [0, 9, 75], [2.6, 1.9, 2.25], cl);
    return (<Svg><Cabin f={f} red={1}><Streaks f={f} /></Cabin>
      <g transform={`translate(540 1000) scale(${z * 1.25})`}><Hero f={f} fear={1} pose="panic" look={f < 40 ? 0 : -1} /></g>
      <Sparks f={f} x={540} y={160} />
      <g transform={`translate(540 330) scale(${spring({frame: f, fps: 30, config: {damping: 9}})})`}><T fill="#ffd166" fontSize="112">ТРОС</T><T y="125" fill="#fff" fontSize="112">ЛОПНУЛ!</T></g></Svg>);
  },
  // разрез шахты, вид как в 2D-игре
  shaft: ({f}) => {
    const sc = f * f * 0.22 + f * 14; const floor = Math.max(3, 12 - Math.floor(f / 7));
    return (<Svg bg="#120f1f">
      {Array.from({length: 9}, (_, i) => { const y = ((i * 300 - sc) % 2700 + 2700) % 2700 - 300; return (<g key={i}>
        <rect x="0" y={y} width="250" height="270" fill="#6b4c5e" /><rect x="830" y={y} width="250" height="270" fill="#6b4c5e" />
        <rect x="50" y={y + 50} width="130" height="220" fill="#ffd98a" opacity=".75" /><rect x="900" y={y + 50} width="130" height="220" fill="#2b2340" />
        <rect x="0" y={y + 270} width="250" height="30" fill="#9d7a86" /><rect x="830" y={y + 270} width="250" height="30" fill="#9d7a86" />
        <path d={`M270 ${y}L810 ${y + 300}M810 ${y}L270 ${y + 300}`} stroke="#2a2442" strokeWidth="14" /></g>); })}
      <path d="M270 0V1920M810 0V1920" stroke="#8a90a8" strokeWidth="22" />
      <path d={`M540 0V${260}q${Math.sin(f / 3) * 90} 120 ${Math.sin(f / 4) * 60} 300`} stroke="#c9cede" strokeWidth="18" fill="none" />
      <g transform={`translate(${Math.sin(f * 2.1) * 6} ${Math.cos(f * 1.7) * 8})`}>
        <rect x="285" y="760" width="510" height="640" rx="24" fill="#3a466b" stroke={INK} strokeWidth="16" />
        <rect x="325" y="800" width="430" height="560" fill="#55658f" />
        <g transform={`translate(540 ${975 + Math.sin(f / 6) * 25}) scale(.62)`}><Hero f={f} fear={1} pose="panic" /></g>
        <Sparks f={f} x={285} y={820} n={18} s={0.6} /><Sparks f={f + 7} x={795} y={1340} n={18} s={0.6} />
      </g>
      <Streaks f={f} />
      <T x="540" y="330" fill="#fff" fontSize="90">ЭТАЖ</T><T x="540" y="560" fill="#ff4d4d" fontSize="240">{floor}</T></Svg>);
  },
  button: ({f}) => {
    const press = [6, 14, 21, 27, 32, 37, 42, 46, 50, 54].some((t) => f >= t && f < t + 5);
    const hy = press ? 0 : 130;
    return (<Svg bg="#1b2238">
      <rect x="170" y="180" width="740" height="1420" rx="50" fill="#8d97b8" stroke={INK} strokeWidth="18" />
      <rect x="260" y="260" width="560" height="220" rx="24" fill={INK} /><text x="540" y="415" textAnchor="middle" fill="#ff4d4d" fontFamily="monospace" fontWeight="900" fontSize="140">▼ {Math.max(2, 6 - Math.floor(f / 14))}</text>
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><circle cx={400 + (i % 2) * 280} cy={620 + Math.floor(i / 2) * 170} r="62" fill="#dfe3f0" stroke={INK} strokeWidth="10" /><T x={400 + (i % 2) * 280} y={645 + Math.floor(i / 2) * 170} fill="#fff" fontSize="66" strokeWidth="12">{6 - i}</T></g>)}
      <circle cx="540" cy="1280" r={press ? 150 : 175} fill={press ? '#a3121f' : '#ff2e3f'} stroke={INK} strokeWidth="18" />
      <T x="540" y="1308" fill="#fff" fontSize="80">СТОП</T>
      <g transform={`translate(600 ${1340 + hy})`}>
        <path d="M0 0L150 190L330 700H60L10 330Q-60 250-20 200L40 230L-55 40Q-60-15 0 0Z" fill="#f4b892" stroke={INK} strokeWidth="16" strokeLinejoin="round" />
        <path d="M60 700L40 560L300 540L360 700Z" fill="#2f9e8f" stroke={INK} strokeWidth="16" />
      </g>
      <rect width="1080" height="1920" fill="#ff1e2d" opacity={0.1 + 0.1 * Math.sin(f / 3)} /></Svg>);
  },
  jump: ({f}) => {
    const y = f < 14 ? 0 : -Math.max(0, Math.sin(Math.min(1, (f - 14) / 40) * Math.PI)) * 300;
    const x = spring({frame: f - 46, fps: 30, config: {damping: 8}});
    return (<Svg><Cabin f={f} red={1}><Floor n={f < 40 ? 3 : 2} /><Streaks f={f} n={14} />
      <ellipse cx="540" cy="1600" rx={190 + y * 0.3} ry="40" fill="#000" opacity=".4" />
      <g transform={`translate(540 ${f < 14 ? 1110 : 1000 + y}) scale(1.02)`}><Hero f={f} fear={0.9} pose={f < 14 ? 'crouch' : 'jump'} /></g></Cabin>
      {f > 30 && f < 52 && <g transform={`translate(540 ${430 - (f - 30) * 6})`}><ellipse rx={70 * Math.abs(Math.cos(f / 3)) + 8} ry="80" fill="#ffd166" stroke={INK} strokeWidth="14" /></g>}
      {f >= 46 && <g transform={`translate(540 760) scale(${x}) rotate(-6)`}><path d="M-270-270L270 270M270-270L-270 270" stroke={INK} strokeWidth="110" strokeLinecap="round" /><path d="M-270-270L270 270M270-270L-270 270" stroke="#ff2e3f" strokeWidth="70" strokeLinecap="round" /></g>}</Svg>);
  },
  lie: ({f}) => {
    const k = spring({frame: f - 8, fps: 30, config: {damping: 14}});
    const z = interpolate(f, [36, 72], [1, 1.12], cl);
    return (<Svg><g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
      <rect width="1080" height="1920" fill="#4b4358" />
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M0 ${i * 270}H1080M${i * 270} 0V1920`} stroke="#332d40" strokeWidth="8" />)}
      {/* вид сверху */}
      <ellipse cx="540" cy="1010" rx="260" ry="560" fill="#000" opacity={0.25 * k} />
      <g transform={`translate(540 ${interpolate(k, [0, 1], [1100, 640])}) scale(${interpolate(k, [0, 1], [1.7, 1.3])}) rotate(${k * 18 - (1 - k) * 25})`}><Hero f={f} fear={0.6} pose={f > 24 ? 'cover' : 'stand'} /></g>
      </g>
      {f > 36 && <g transform={`translate(890 330) scale(${spring({frame: f - 36, fps: 30, config: {damping: 9}})})`}><circle r="130" fill="#2fbf71" stroke={INK} strokeWidth="16" /><path d="M-62 5L-18 50L66-45" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" /></g>}
      <rect width="1080" height="1920" fill="#ff1e2d" opacity={0.08 + 0.08 * Math.sin(f / 3)} /></Svg>);
  },
  brake: ({f}) => {
    const hit = 24; const close = interpolate(f, [4, hit], [0, 1], cl);
    const sh = f >= hit ? Math.max(0, 45 - (f - hit) * 2.2) : 5;
    const drop = f < hit ? f * f * 0.5 + f * 30 : hit * hit * 0.5 + hit * 30;
    return (<Svg bg="#120f1f"><g transform={`translate(${Math.sin(f * 2.4) * sh} ${Math.cos(f * 1.9) * sh})`}>
      {Array.from({length: 12}, (_, i) => <rect key={i} x="0" y={((i * 200 - drop) % 2400 + 2400) % 2400 - 200} width="1080" height="24" fill="#332c4d" />)}
      <rect x="470" y="-100" width="140" height="2200" fill="#8a90a8" stroke={INK} strokeWidth="14" />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${540 + s * (330 - close * 200)} 960) scale(${-s} 1)`}>
        <path d="M-300-260H20L90-170V170L20 260H-300Z" fill="#c23a1d" stroke={INK} strokeWidth="18" />
        {[-150, -75, 0, 75, 150].map((y) => <path key={y} d={`M55 ${y - 30}L95 ${y}L55 ${y + 30}`} fill="#ffd166" stroke={INK} strokeWidth="8" />)}
        <circle cx="-190" cy="0" r="50" fill="#8d97b8" stroke={INK} strokeWidth="14" /></g>)}
      {f >= hit && f < 60 && <><Sparks f={f} x={470} y={960} n={60} s={1.5} /><Sparks f={f + 5} x={610} y={960} n={60} s={1.5} /></>}
      </g>
      {f >= hit && <g transform={`translate(540 480) scale(${spring({frame: f - hit, fps: 30, config: {damping: 8}})})`}><T fill="#ffd166" fontSize="170">ЕБАТЬ!</T></g>}
      <rect width="1080" height="1920" fill="#fff" opacity={interpolate(f, [hit - 1, hit, hit + 8], [0, 0.9, 0], cl)} /></Svg>);
  },
  choice: ({f}) => {
    const card = (i) => spring({frame: f - 24 - i * 14, fps: 30, config: {damping: 13, mass: 0.7}});
    return (<AbsoluteFill>
      <Svg><Cabin f={f} dark={0.62}><Floor n={2} /></Cabin>
        <g transform={`translate(540 ${650}) scale(1.75)`}><Face f={f} fear={0.45} look={Math.floor(f / 24) % 2 ? 1 : -1} /></g></Svg>
      {[['А', 'Лезть в люк, как Рэмбо', '#e8552d'], ['Б', 'Три часа сидеть с бабкой', '#2f9e8f']].map(([l, t, c], i) => (
        <div key={l} style={{position: 'absolute', left: 90, top: 990 + i * 215, width: 900, height: 180, perspective: 1200}}>
          <div style={{height: '100%', boxSizing: 'border-box', borderRadius: 34, border: `12px solid ${INK}`, background: c, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', font: `900 46px ${FONT}`, color: '#fff', transform: `rotateY(${(1 - card(i)) * 90}deg) scale(${1 + 0.02 * Math.sin(f / 5 + i * 3)})`}}>
            <span style={{fontSize: 100, color: '#ffd166'}}>{l}</span>{t}
          </div>
        </div>))}
      {f > 60 && <Svg><T x="540" y="230" fill="#ffd166" fontSize="66">Пиши А или Б, блядь</T></Svg>}
    </AbsoluteFill>);
  },
};

// субтитры в стиле template-tiktok: по 3 слова, активное слово подсвечено
const Captions = ({text, dur}) => {
  const f = useCurrentFrame();
  const w = text.split(' '); const len = w.map((x) => x.length + 3); const sum = len.reduce((a, b) => a + b);
  let acc = 0, cur = w.length - 1;
  for (let i = 0; i < w.length; i++) { acc += len[i]; if (f < (acc / sum) * (dur - 12)) { cur = i; break; } }
  const start = Math.floor(cur / 3) * 3;
  return (<div style={{position: 'absolute', left: 60, right: 60, top: 1450, textAlign: 'center', font: `900 74px/1.25 ${FONT}`, textTransform: 'uppercase', WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill'}}>
    {w.slice(start, start + 3).map((x, i) => <span key={start + i} style={{display: 'inline-block', margin: '0 22px', color: start + i === cur ? '#ffd166' : '#fff', transform: `scale(${start + i === cur ? 1.1 : 1})`}}>{x}</span>)}
  </div>);
};

// 3D-переход (card-flip), встряска (camera-shake), зум-удар и вспышка
const Shot = ({name, text, dur, i}) => {
  const f = useCurrentFrame(); const S = Scene[name];
  const inn = !i ? 1 : spring({frame: f, fps: 30, config: {damping: 14, mass: 0.5}, durationInFrames: 9});
  const kind = i % 3;
  const amp = interpolate(f, [0, 12], [28, 2], cl);
  const punch = 1.04 + interpolate(f, [0, 7], [0.16, 0], cl) + f * 0.0009;
  const move = kind === 0 ? `rotateY(${(1 - inn) * 80}deg)` : kind === 1 ? `translateX(${(1 - inn) * 1080}px) skewX(${(1 - inn) * -18}deg)` : `rotate(${(1 - inn) * 14}deg) scale(${1 + (1 - inn) * 0.6})`;
  return (<AbsoluteFill style={{background: '#000', perspective: 2400}}>
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 1.9) * amp}px, ${Math.cos(f * 2.3) * amp}px) ${move} scale(${punch})`}}><S f={f} /></AbsoluteFill>
    <AbsoluteFill style={{background: '#fff', opacity: i ? interpolate(f, [0, 4], [0.7, 0], cl) : 0}} />
    <Captions text={text} dur={dur} />
  </AbsoluteFill>);
};

export const Story = () => {
  let at = 0;
  return (<AbsoluteFill>
    {SHOTS.map(([dur, name, text], i) => { const from = at; at += dur; return <Sequence key={name} from={from} durationInFrames={dur}><Shot name={name} text={text} dur={dur} i={i} /></Sequence>; })}
    <Audio src={staticFile('sound.wav')} />
  </AbsoluteFill>);
};
