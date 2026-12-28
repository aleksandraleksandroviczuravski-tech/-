import React from 'react';
// 2D-персонаж в игровом стиле: шапка, шарф, живое лицо
const INK = '#14101c';
export const Face = ({f, fear = 0, look = 0}) => {
  const blink = f % 67 < 4 ? 0.12 : 1;
  const ey = (30 + fear * 12) * blink;
  const px = look * 9 + Math.sin(f / 7) * 2 * fear;
  return (
    <g>
      <ellipse cx="-102" cy="12" rx="24" ry="34" fill="#e9a27d" stroke={INK} strokeWidth="9" />
      <ellipse cx="102" cy="12" rx="24" ry="34" fill="#e9a27d" stroke={INK} strokeWidth="9" />
      <path d="M-105-40C-112 80-60 128 0 130S112 80 105-40Z" fill="#f4b892" stroke={INK} strokeWidth="10" />
      <path d="M55-30C105 20 90 100 20 124C90 114 108 60 105-30Z" fill="#d98a6c" opacity=".55" />
      {[-44, 44].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="0" rx="30" ry={ey} fill="#fff" stroke={INK} strokeWidth="7" />
          {blink === 1 && <><circle cx={x + px} cy="3" r={14 - fear * 6} fill="#3b2a22" /><circle cx={x + px + 4} cy="-2" r="4" fill="#fff" /></>}
          <path d={`M${x - 32} ${-48 + (x < 0 ? fear * 6 : -fear * 16)}Q${x} ${-66 - fear * 8} ${x + 32} ${-48 + (x < 0 ? -fear * 16 : fear * 6)}`} fill="none" stroke="#4a2c22" strokeWidth="14" strokeLinecap="round" />
        </g>
      ))}
      <path d="M2 14Q22 50-4 54" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      {fear > 0.5
        ? <g><ellipse cx="0" cy="91" rx="27" ry={24 + Math.sin(f / 3) * 3} fill="#4a1420" stroke={INK} strokeWidth="7" /><path d="M-18 76Q0 70 18 76L14 84H-14Z" fill="#fff" /></g>
        : <path d="M-28 90Q0 78 28 90" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />}
      <path d="M-116-38C-120-175 120-175 116-38Z" fill="#e8552d" stroke={INK} strokeWidth="10" />
      <rect x="-122" y="-72" width="244" height="44" rx="20" fill="#c23a1d" stroke={INK} strokeWidth="10" />
      {[-80, -40, 0, 40, 80].map((x) => <path key={x} d={`M${x}-66V-34`} stroke="#8f2812" strokeWidth="8" strokeLinecap="round" />)}
      <circle cx="0" cy="-150" r="27" fill="#ffd166" stroke={INK} strokeWidth="9" />
      {fear > 0.3 && <path d={`M86 ${-10 + (f % 30) * 2}q18 30 0 36q-18-6 0-36`} fill="#8fe3ff" stroke={INK} strokeWidth="4" />}
    </g>
  );
};
// руки и ноги: ломаные с толстой обводкой
const Limb = ({d, c, w}) => (<g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={INK} strokeWidth={w + 18} /><path d={d} stroke={c} strokeWidth={w} /></g>);
const POSE = {
  stand: {al: 'M-70 160L-125 260L-115 355', ar: 'M70 160L125 260L115 355', ll: 'M-40 360L-55 470L-60 575', lr: 'M40 360L55 470L60 575'},
  panic: {al: 'M-70 160L-170 120L-185 15', ar: 'M70 160L170 120L185 15', ll: 'M-40 360L-100 455L-70 565', lr: 'M40 360L100 455L70 565'},
  crouch: {al: 'M-70 160L-160 235L-210 180', ar: 'M70 160L160 235L210 180', ll: 'M-40 360L-160 420L-80 520', lr: 'M40 360L160 420L80 520'},
  jump: {al: 'M-70 160L-175 90L-195 -50', ar: 'M70 160L175 90L195 -50', ll: 'M-40 360L-90 440L-40 500', lr: 'M40 360L90 440L40 500'},
  cover: {al: 'M-70 160L-185 80L-75 5', ar: 'M70 160L185 80L75 5', ll: 'M-40 360L-60 470L-62 575', lr: 'M40 360L60 470L62 575'},
};
export const Hero = ({f, pose = 'stand', fear = 0, look = 0}) => {
  const p = POSE[pose]; const br = Math.sin(f / (fear > 0.5 ? 3 : 9)) * 5;
  return (
    <g>
      <Limb d={p.ll} c="#2e3f6e" w={52} /><Limb d={p.lr} c="#2e3f6e" w={52} />
      {[p.ll, p.lr].map((d, i) => { const [x, y] = d.split('L').pop().split(' ').map(Number); return <ellipse key={i} cx={x + (i ? 16 : -16)} cy={y + 12} rx="52" ry="30" fill="#3a2a24" stroke={INK} strokeWidth="9" />; })}
      <path d={`M-88 ${130 - br}Q0 ${95 - br} 88 ${130 - br}L70 375Q0 398-70 375Z`} fill="#2f9e8f" stroke={INK} strokeWidth="10" />
      <path d="M35 125L68 135L55 370L20 380Z" fill="#1f7468" /><path d="M0 130V378" stroke={INK} strokeWidth="6" />
      <Limb d={p.al} c="#2f9e8f" w={44} /><Limb d={p.ar} c="#2f9e8f" w={44} />
      {[p.al, p.ar].map((d, i) => { const [x, y] = d.split('L').pop().split(' ').map(Number); return <circle key={i} cx={x} cy={y} r="33" fill="#f4b892" stroke={INK} strokeWidth="9" />; })}
      <g transform={`translate(0 ${-br})`}>
        <Face f={f} fear={fear} look={look} />
        <path d="M-90 112Q0 165 90 112L96 152Q0 208-96 152Z" fill="#ffd166" stroke={INK} strokeWidth="9" />
        <path d={`M55 165Q${120 + Math.sin(f / 4) * 25 * fear} ${230 - fear * 90} ${110 + fear * 90} ${300 - fear * 180}`} fill="none" stroke="#ffd166" strokeWidth="38" strokeLinecap="round" />
      </g>
    </g>
  );
};
