import React from 'react';
import {AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, spring, interpolate, random} from 'remotion';
import {Hero, Face} from './Hero.jsx';

const FONT = '"DejaVu Sans", sans-serif';
const INK = '#14101c';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};

// [кадры, сцена, субтитр]
const SHOTS = [
  [75, 'hook', 'Трос лифта только что лопнул'],
  [105, 'shaft', 'Ты на двенадцатом этаже и летишь вниз'],
  [90, 'button', 'Жмёшь «СТОП»… ничего не происходит'],
  [105, 'jump', 'Прыгнуть перед ударом? Это не спасёт'],
  [120, 'lie', 'Советуют лечь на спину и закрыть голову'],
  [105, 'brake', 'И тут срабатывают ловители! Лифт встал'],
  [120, 'choice', 'Свет погас. Что ты сделаешь?'],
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

const Scene = {
  hook: ({f}) => {
    const z = interpolate(f, [0, 9, 75], [2.6, 1.9, 2.25], cl);
    return (<Svg><Cabin f={f} red={1}><Streaks f={f} /></Cabin>
      <g transform={`translate(540 1000) scale(${z * 1.25})`}><Hero f={f} fear={1} pose="panic" look={f < 40 ? 0 : -1} /></g>
      <Sparks f={f} x={540} y={160} />
      <g transform={`translate(540 330) scale(${spring({frame: f, fps: 30, config: {damping: 9}})})`}><T fill="#ffd166" fontSize="112">ТРОС</T><T y="125" fill="#fff" fontSize="112">ЛОПНУЛ!</T></g></Svg>);
  },
  // разрез шахты, вид как в 2D-игре
  shaft: ({f}) => {
    const sc = f * f * 0.22 + f * 14; const floor = Math.max(3, 12 - Math.floor(f / 12));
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
    const press = [18, 34, 46, 56, 64, 71].some((t) => f >= t && f < t + 5);
    const hy = press ? 0 : 130;
    return (<Svg bg="#1b2238">
      <rect x="170" y="180" width="740" height="1420" rx="50" fill="#8d97b8" stroke={INK} strokeWidth="18" />
      <rect x="260" y="260" width="560" height="220" rx="24" fill={INK} /><text x="540" y="415" textAnchor="middle" fill="#ff4d4d" fontFamily="monospace" fontWeight="900" fontSize="140">▼ {Math.max(2, 6 - Math.floor(f / 22))}</text>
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
    const y = f < 25 ? 0 : -Math.max(0, Math.sin(Math.min(1, (f - 25) / 45) * Math.PI)) * 300;
    const x = spring({frame: f - 58, fps: 30, config: {damping: 8}});
    return (<Svg><Cabin f={f} red={1}><Floor n={f < 50 ? 3 : 2} /><Streaks f={f} n={14} />
      <ellipse cx="540" cy="1600" rx={190 + y * 0.3} ry="40" fill="#000" opacity=".4" />
      <g transform={`translate(540 ${f < 25 ? 1110 : 1000 + y}) scale(1.02)`}><Hero f={f} fear={0.9} pose={f < 25 ? 'crouch' : 'jump'} /></g></Cabin>
      {f >= 58 && <g transform={`translate(540 760) scale(${x}) rotate(-6)`}><path d="M-270-270L270 270M270-270L-270 270" stroke={INK} strokeWidth="110" strokeLinecap="round" /><path d="M-270-270L270 270M270-270L-270 270" stroke="#ff2e3f" strokeWidth="70" strokeLinecap="round" /></g>}</Svg>);
  },
  lie: ({f}) => {
    const k = spring({frame: f - 8, fps: 30, config: {damping: 14}});
    const z = interpolate(f, [55, 119], [1, 1.12], cl);
    return (<Svg><g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
      <rect width="1080" height="1920" fill="#4b4358" />
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M0 ${i * 270}H1080M${i * 270} 0V1920`} stroke="#332d40" strokeWidth="8" />)}
      {/* вид сверху */}
      <ellipse cx="540" cy="1010" rx="260" ry="560" fill="#000" opacity={0.25 * k} />
      <g transform={`translate(540 ${interpolate(k, [0, 1], [1100, 640])}) scale(${interpolate(k, [0, 1], [1.7, 1.3])}) rotate(${k * 18 - (1 - k) * 25})`}><Hero f={f} fear={0.6} pose={f > 40 ? 'cover' : 'stand'} /></g>
      </g>
      {f > 55 && <g transform={`translate(890 330) scale(${spring({frame: f - 55, fps: 30, config: {damping: 9}})})`}><circle r="130" fill="#2fbf71" stroke={INK} strokeWidth="16" /><path d="M-62 5L-18 50L66-45" fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round" /></g>}
      <rect width="1080" height="1920" fill="#ff1e2d" opacity={0.08 + 0.08 * Math.sin(f / 3)} /></Svg>);
  },
  brake: ({f}) => {
    const hit = 34; const close = interpolate(f, [8, hit], [0, 1], cl);
    const sh = f >= hit ? Math.max(0, 45 - (f - hit) * 2.2) : 5;
    const drop = f < hit ? f * f * 0.5 + f * 30 : hit * hit * 0.5 + hit * 30;
    return (<Svg bg="#120f1f"><g transform={`translate(${Math.sin(f * 2.4) * sh} ${Math.cos(f * 1.9) * sh})`}>
      {Array.from({length: 12}, (_, i) => <rect key={i} x="0" y={((i * 200 - drop) % 2400 + 2400) % 2400 - 200} width="1080" height="24" fill="#332c4d" />)}
      <rect x="470" y="-100" width="140" height="2200" fill="#8a90a8" stroke={INK} strokeWidth="14" />
      {[-1, 1].map((s) => <g key={s} transform={`translate(${540 + s * (330 - close * 200)} 960) scale(${-s} 1)`}>
        <path d="M-300-260H20L90-170V170L20 260H-300Z" fill="#c23a1d" stroke={INK} strokeWidth="18" />
        {[-150, -75, 0, 75, 150].map((y) => <path key={y} d={`M55 ${y - 30}L95 ${y}L55 ${y + 30}`} fill="#ffd166" stroke={INK} strokeWidth="8" />)}
        <circle cx="-190" cy="0" r="50" fill="#8d97b8" stroke={INK} strokeWidth="14" /></g>)}
      {f >= hit && f < 75 && <><Sparks f={f} x={470} y={960} n={60} s={1.5} /><Sparks f={f + 5} x={610} y={960} n={60} s={1.5} /></>}
      </g>
      {f >= hit && <g transform={`translate(540 480) scale(${spring({frame: f - hit, fps: 30, config: {damping: 8}})})`}><T fill="#ffd166" fontSize="170">СТОП!</T></g>}
      <rect width="1080" height="1920" fill="#fff" opacity={interpolate(f, [hit - 1, hit, hit + 8], [0, 0.9, 0], cl)} /></Svg>);
  },
  choice: ({f}) => {
    const card = (i) => spring({frame: f - 30 - i * 14, fps: 30, config: {damping: 13, mass: 0.7}});
    return (<AbsoluteFill>
      <Svg><Cabin f={f} dark={0.62}><Floor n={2} /></Cabin>
        <g transform={`translate(540 ${650}) scale(1.75)`}><Face f={f} fear={0.45} look={Math.floor(f / 24) % 2 ? 1 : -1} /></g></Svg>
      {[['А', 'Лезть через люк', '#e8552d'], ['Б', 'Нажать вызов и ждать', '#2f9e8f']].map(([l, t, c], i) => (
        <div key={l} style={{position: 'absolute', left: 90, top: 990 + i * 215, width: 900, height: 180, perspective: 1200}}>
          <div style={{height: '100%', boxSizing: 'border-box', borderRadius: 34, border: `12px solid ${INK}`, background: c, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', font: `900 52px ${FONT}`, color: '#fff', transform: `rotateY(${(1 - card(i)) * 90}deg) scale(${1 + 0.02 * Math.sin(f / 5 + i * 3)})`}}>
            <span style={{fontSize: 100, color: '#ffd166'}}>{l}</span>{t}
          </div>
        </div>))}
      {f > 70 && <Svg><T x="540" y="230" fill="#ffd166" fontSize="66">Пиши А или Б</T></Svg>}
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

// 3D-переход из шаблона card-flip + встряска из camera-shake + зерно
const Shot = ({name, text, dur, first}) => {
  const f = useCurrentFrame(); const S = Scene[name];
  const inn = first ? 1 : spring({frame: f, fps: 30, config: {damping: 15, mass: 0.5}, durationInFrames: 14});
  const amp = first || name === 'jump' ? interpolate(f, [0, 30], [22, 4], cl) : 0;
  return (<AbsoluteFill style={{background: '#000', perspective: 2400}}>
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 0.8) * amp}px, ${Math.cos(f * 1.1) * amp}px) rotateY(${(1 - inn) * 70}deg) scale(${1.04 - 0.3 * (1 - inn)})`}}><S f={f} /></AbsoluteFill>
    <Captions text={text} dur={dur} />
  </AbsoluteFill>);
};

export const Story = () => {
  let at = 0;
  return (<AbsoluteFill>
    {SHOTS.map(([dur, name, text], i) => { const from = at; at += dur; return <Sequence key={name} from={from} durationInFrames={dur}><Shot name={name} text={text} dur={dur} first={!i} /></Sequence>; })}
    <Audio src={staticFile('sound.wav')} />
  </AbsoluteFill>);
};
