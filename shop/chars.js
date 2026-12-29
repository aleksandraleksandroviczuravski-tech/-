import {THREE, M, mesh, sph, box, cyl, cap, cone, tor, grp, eye, mouth, sign, plane} from './lib.js';
const SKIN = '#f5b694';
const limb = (parent, p, len, r, color, hand) => { const g = grp(parent, p); mesh(cap(r, len), M(color), [0, -len / 2, 0], g); hand && mesh(sph(1), M(hand, 0.45), [0, -len - r * 0.6, 0], g, r * 1.35); return g; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function hero() {
  const g = grp(); const body = grp(g);
  const legs = [-0.3, 0.3].map((x) => { const l = limb(body, [x, 0.85, 0], 0.55, 0.19, '#2c3a68'); mesh(sph(1), M('#fbfbff', 0.3), [0, -0.72, 0.14], l, [0.25, 0.17, 0.36]); return l; });
  mesh(cap(0.52, 0.5), M('#24a58f', 0.55), [0, 1.3, 0], body, [1.05, 1, 0.85]);
  mesh(box(0.1, 0.95, 0.1, 0.04), M('#eafff9'), [0, 1.3, 0.44], body);
  for (const y of [1.08, 1.34]) mesh(tor(0.53, 0.05), M('#ff6f91'), [0, y, 0], body, [1.05, 0.86, 1], [Math.PI / 2, 0, 0]);
  const arms = [-1, 1].map((s) => limb(body, [s * 0.58, 1.66, 0], 0.55, 0.15, '#24a58f', SKIN));
  mesh(tor(0.34, 0.14), M('#ffd03d'), [0, 1.82, 0], body, [1, 1, 1], [Math.PI / 2, 0, 0]);
  const scarf = mesh(cap(0.12, 0.5), M('#ffd03d'), [0.26, 1.55, 0.46], body, null, [0, 0, 0.25]);
  const head = grp(body, [0, 2.75, 0]);
  mesh(sph(1), M(SKIN, 0.45), [0, 0, 0], head, [1.02, 0.98, 0.96]);
  [-1, 1].forEach((s) => { mesh(sph(1), M(SKIN, 0.45), [s * 1.02, -0.05, 0], head, [0.17, 0.25, 0.14]); mesh(sph(1), M('#ff8d86', 0.6), [s * 0.66, -0.3, 0.68], head, [0.2, 0.13, 0.08], [0, s * 0.7, 0]); });
  mesh(sph(1), M('#f09a80', 0.35), [0, -0.2, 0.98], head, [0.19, 0.17, 0.19]);
  for (let i = 0; i < 90; i++) { const a = rnd(i) * Math.PI * 2; const y = 0.18 + rnd(i + 99) * 0.45; const rr = Math.sqrt(Math.max(0, 1 - y * y)); const front = Math.cos(a) > 0.45; if (front && y < 0.56) continue; mesh(cap(0.075, 0.24), M(i % 3 ? '#ffd35a' : '#f4bd34'), [Math.sin(a) * rr * 1.03, y - 0.06, Math.cos(a) * rr * 0.98], head, null, [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5 + rnd(i + 5) * 0.4]); }
  const hat = grp(head, [0, 0.55, 0]);
  mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M('#ff5a2c', 0.6), [0, 0, 0], hat, [1.02, 0.86, 1.0]);
  mesh(tor(1.0, 0.13), M('#d93d16', 0.7), [0, 0.02, 0], hat, [1.01, 0.99, 1], [Math.PI / 2, 0, 0]);
  mesh(sph(1), M('#fff1c9', 0.9), [0, 0.94, 0], hat, 0.24);
  const eyes = [-1, 1].map((s) => eye(head, [s * 0.37, 0.06, 0.78], 0.31, {red: true, lid: '#ef9f8a'}));
  [-1, 1].forEach((s) => mesh(tor(0.22, 0.018, Math.PI * 0.7), M('#c4787e', 0.6), [s * 0.37, -0.26, 0.95], head, [1, 0.5, 1], [0.25, 0, Math.PI * 1.15]));
  const brows = [-1, 1].map((s) => mesh(cap(0.05, 0.28), M('#c98a20'), [s * 0.38, 0.47, 0.92], head, null, [0, 0, Math.PI / 2]));
  const mo = mouth(head, [0, -0.55, 0.82], 0.24);
  const crown = grp(hat, [0, 0.95, 0]); crown.visible = false;
  const pel = pelmen(); pel.scale.setScalar(0.62); crown.add(pel); pel.position.y = 0.05;
  Object.assign(g, {head, body, arms, legs, eyes, mo, hat, brows, crown, scarf});
  g.pose = (t, {talk = 0, close = 0.38, lx = 0, ly = 0, arm = 'down', walk = 0, uneven = 0.14} = {}) => {
    body.position.y = Math.abs(Math.sin(t * 9)) * 0.14 * walk + Math.sin(t * 2.6) * 0.025;
    head.rotation.set(Math.sin(t * 1.7) * 0.05, Math.sin(t * 1.1) * 0.09, Math.sin(t * 1.35) * 0.09);
    const blink = (t % 2.9) < 0.14 ? 1 : 0;
    eyes[0].set(Math.max(blink, close - uneven), lx + Math.sin(t * 0.9) * 0.2, ly, 1); eyes[1].set(Math.max(blink, close + uneven), lx - Math.sin(t * 1.3) * 0.2, ly, 0.75);
    mo.set(talk);
    const A = {down: [-0.25, 0.25], up: [-2.6, 2.6], wide: [-1.6, 1.6], hold: [-0.9, 0.9], cheer: [-2.3 - Math.sin(t * 9) * 0.3, 2.3 + Math.sin(t * 9) * 0.3]}[arm];
    arms.forEach((a, i) => { a.rotation.z = A[i] + Math.sin(t * 3 + i) * 0.07; a.rotation.x = arm === 'hold' ? -1.1 : Math.sin(t * 9 + i * Math.PI) * 0.7 * walk; });
    legs.forEach((l, i) => (l.rotation.x = Math.sin(t * 9 + i * Math.PI) * 0.65 * walk));
  };
  return g;
}

const face = (parent, {y = 0, z = 0.5, r = 0.2, dx = 0.26, my = -0.35, mw = 0.2, iris = '#7a3fd0', lid = '#e8a', brow = '#3a2030', red = true} = {}) => {
  const eyes = [-1, 1].map((s) => eye(parent, [s * dx, y, z], r, {iris, lid, red}));
  const brows = [-1, 1].map((s) => mesh(cap(r * 0.2, r * 1.3), M(brow), [s * dx, y + r * 1.4, z + r * 0.5], parent, null, [0, 0, Math.PI / 2]));
  const mo = mouth(parent, [0, y + my, z + r * 0.45], mw);
  return (t, {talk = 0, angry = 0, close = 0.15, lx = 0, ly = 0} = {}) => { const blink = (t % 3.3) < 0.12 ? 1 : 0; eyes.forEach((e) => e.set(Math.max(blink, close), lx, ly)); brows.forEach((b, i) => { b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * angry * 0.45; b.position.y = y + r * 1.4 - angry * r * 0.3; }); mo.set(talk); };
};

export function cat() {
  const g = grp(); const o = '#f59331';
  mesh(sph(1), M(o, 0.65), [0, 0.6, -0.05], g, [0.62, 0.66, 0.55]); mesh(sph(1), M('#ffe3bd', 0.7), [0, 0.5, 0.34], g, [0.38, 0.44, 0.24]);
  const head = grp(g, [0, 1.55, 0.05]);
  mesh(sph(1), M(o, 0.65), [0, 0, 0], head, [0.7, 0.6, 0.58]);
  [-1, 1].forEach((s) => { mesh(cone(0.24, 0.45), M(o, 0.65), [s * 0.42, 0.55, 0], head, null, [0, 0, -s * 0.35]); mesh(cone(0.13, 0.28), M('#ff9bb0'), [s * 0.42, 0.53, 0.14], head, null, [0, 0, -s * 0.35]); mesh(sph(1), M('#fff3df', 0.7), [s * 0.14, -0.2, 0.5], head, [0.19, 0.15, 0.13]); mesh(sph(1), M(o, 0.65), [s * 0.3, 0.12, 0.6], g, [0.16, 0.14, 0.2]);
    for (let k = 0; k < 3; k++) mesh(cap(0.008, 0.42), M('#fff'), [s * 0.5, -0.18 - k * 0.07, 0.55], head, null, [0, 0, Math.PI / 2 + s * (k - 1) * 0.18]); });
  mesh(sph(1), M('#e8637a', 0.3), [0, -0.12, 0.62], head, [0.08, 0.06, 0.06]);
  const f = face(head, {y: 0.08, z: 0.45, r: 0.18, dx: 0.27, my: -0.36, mw: 0.13, iris: '#7fbf2a', lid: o, brow: '#a4540e', red: false});
  const tail = grp(g, [0.45, 0.3, -0.35]); mesh(tor(0.55, 0.11, Math.PI * 1.1), M(o, 0.65), [0.42, 0.25, 0], tail, null, [0, 0, -0.6]);
  g.pose = (t, p = {}) => { f(t, p); tail.rotation.z = Math.sin(t * 4) * 0.25; head.rotation.z = Math.sin(t * 2.2) * 0.1; };
  return g;
}

export function kassa() {
  const g = grp();
  mesh(box(2.2, 1.5, 1.2, 0.18), M('#d9dde8', 0.3), [0, 0.75, 0], g);
  mesh(box(1.9, 0.1, 1.0, 0.04), M('#30354a', 0.2), [0, 1.52, 0], g);
  mesh(cyl(0.12, 0.12, 0.6), M('#7a8098', 0.3), [0, 1.75, -0.35], g);
  const head = grp(g, [0, 2.75, -0.3]);
  mesh(box(2.1, 1.65, 0.5, 0.2), M('#e8334a', 0.3), [0, 0, 0], head);
  mesh(box(1.8, 1.35, 0.1, 0.05), M('#163247', 0.15), [0, 0, 0.25], head);
  const f = face(head, {y: 0.2, z: 0.3, r: 0.25, dx: 0.38, my: -0.58, mw: 0.34, iris: '#19c4d8', lid: '#163247', brow: '#ffd03d', red: true});
  const lamp = mesh(sph(1), new THREE.MeshStandardMaterial({color: '#3f3', emissive: '#0c0'}), [0.8, 1.05, 0], head, 0.17);
  mesh(cyl(0.05, 0.05, 0.4), M('#7a8098'), [0.8, 0.85, 0], head);
  plane(sign(['КАССА', 'САМООБСЛУЖИВАНИЯ'], {size: 56, w: 640, h: 200}), 1.7, 0.53, [0, 0.8, 0.615], g);
  g.pose = (t, p = {}) => { f(t, p); const bad = p.angry > 0.5; lamp.material.color.set(bad ? '#f33' : '#3f3'); lamp.material.emissive.set(bad && Math.sin(t * 18) > 0 ? '#f00' : bad ? '#300' : '#0a0'); head.rotation.z = Math.sin(t * (bad ? 24 : 2)) * (bad ? 0.07 : 0.03); head.position.y = 2.75 + (p.talk || 0) * 0.1; };
  return g;
}

export function bread() {
  const g = grp(); const b = grp(g, [0, 1.25, 0]);
  mesh(cap(0.55, 1.0), M('#e59a3c', 0.55), [0, 0, 0], b, [1.15, 1, 0.8]);
  for (let i = 0; i < 3; i++) mesh(cap(0.07, 0.5), M('#ffd795'), [0, 0.72 - i * 0.26, 0.42 - (i === 0 ? 0.1 : 0)], b, null, [0, 0, Math.PI / 2 - 0.45]);
  const f = face(b, {y: -0.02, z: 0.42, r: 0.19, dx: 0.25, my: -0.36, mw: 0.18, iris: '#7a4a1a', lid: '#e59a3c', brow: '#7a4010'});
  mesh(cone(0.12, 0.5), M('#2540b8'), [0, -0.78, 0.45], b, null, [Math.PI, 0, 0]);
  const arms = [-1, 1].map((s) => limb(b, [s * 0.66, -0.1, 0], 0.45, 0.09, '#c47d28', '#e59a3c'));
  [-0.28, 0.28].forEach((x) => { mesh(cap(0.09, 0.35), M('#c47d28'), [x, 0.22, 0], g); mesh(sph(1), M('#3a2030'), [x, 0.05, 0.1], g, [0.17, 0.1, 0.25]); });
  const phone = mesh(box(0.22, 0.42, 0.08, 0.04), M('#1d1730', 0.2), [0, -0.66, 0.05], arms[1]);
  g.pose = (t, p = {}) => { f(t, p); b.position.y = 1.25 + Math.abs(Math.sin(t * 6)) * (p.talk ? 0.08 : 0.02); b.rotation.z = Math.sin(t * 3) * 0.06; arms[0].rotation.z = -0.7 - Math.sin(t * 7) * 0.4; arms[1].rotation.z = p.call ? 2.45 : 0.5; phone.visible = !!p.call; };
  return g;
}

export function bag() {
  const g = grp(); const b = grp(g, [0, 1.15, 0]);
  const m = M('#f4f8ff', 0.18);
  mesh(box(1.35, 1.5, 0.75, 0.3), m, [0, 0, 0], b);
  [-0.38, 0.38].forEach((x) => mesh(tor(0.27, 0.085, Math.PI), m, [x, 0.74, 0], b));
  const f = face(b, {y: 0.15, z: 0.34, r: 0.2, dx: 0.27, my: -0.42, mw: 0.22, iris: '#2a70d8', lid: '#dfe6f5', brow: '#39507a'});
  const price = plane(sign(['8 ₽'], {w: 256, h: 128, size: 80}), 0.55, 0.28, [0, -0.55, 0.385], b);
  const tie = mesh(cone(0.11, 0.38), M('#d5202a'), [0, -0.6, 0.45], b, null, [Math.PI, 0, 0]);
  const arms = [-1, 1].map((s) => limb(b, [s * 0.68, -0.05, 0], 0.4, 0.085, '#cfd8ee', '#f4f8ff'));
  [-0.3, 0.3].forEach((x) => { mesh(cap(0.08, 0.3), M('#cfd8ee'), [x, 0.22, 0], g); mesh(sph(1), M('#2a3560'), [x, 0.06, 0.1], g, [0.17, 0.09, 0.24]); });
  g.pose = (t, p = {}) => { f(t, p); price.visible = !p.tie; tie.visible = !!p.tie; b.rotation.z = Math.sin(t * 3.4) * 0.05; arms[0].rotation.z = p.speech ? -2.3 - Math.sin(t * 8) * 0.35 : -0.6; arms[1].rotation.z = p.speech ? 0.9 + Math.sin(t * 6) * 0.3 : 0.6; };
  return g;
}

export function cart() {
  const g = grp(); const b = grp(g, [0, 1.15, 0]); const m = M('#c4ccdc', 0.22, {metalness: 0.7});
  const bar = (a, c) => { const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c); const o = mesh(cyl(0.045, 0.045, 1), m, [0, 0, 0], b); o.position.copy(A).add(C).multiplyScalar(0.5); o.scale.y = A.distanceTo(C); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), C.sub(A).normalize()); };
  const W = 1.05, D = 0.8;
  for (const y of [-0.5, 0, 0.55]) { const k = 0.82 + (y + 0.5) * 0.18; bar([-W * k, y, D * k], [W * k, y, D * k]); bar([-W * k, y, -D * k], [W * k, y, -D * k]); bar([-W * k, y, -D * k], [-W * k, y, D * k]); bar([W * k, y, -D * k], [W * k, y, D * k]); }
  for (let i = 0; i <= 6; i++) { const u = -1 + i / 3; bar([u * W * 0.82, -0.5, D * 0.82], [u * W * 1.01, 0.55, D * 1.01]); bar([u * W * 0.82, -0.5, -D * 0.82], [u * W * 1.01, 0.55, -D * 1.01]); }
  bar([-1.2, 0.75, -0.95], [1.2, 0.75, -0.95]); mesh(box(1.6, 0.14, 0.14, 0.06), M('#e8334a'), [0, 0.75, -0.95], b);
  const f = face(b, {y: 0.12, z: 0.85, r: 0.23, dx: 0.36, my: -0.46, mw: 0.3, iris: '#d86a1a', lid: '#aab4c8', brow: '#39405a'});
  const wheels = [[-0.8, 0.55], [0.8, 0.55], [-0.8, -0.55], [0.8, -0.55]].map(([x, z]) => { bar([x * 0.95, -0.5, z], [x, -0.85, z]); const w = grp(g, [x, 0.2, z]); mesh(tor(0.14, 0.08), M('#252030'), [0, 0, 0], w, null, [0, Math.PI / 2, 0]); return w; });
  g.pose = (t, p = {}) => { f(t, p); wheels[1].rotation.y = Math.sin(t * 31) * 0.8 * (p.roll || 0); wheels[1].position.y = 0.2 + Math.abs(Math.sin(t * 17)) * 0.18 * (p.roll || 0); wheels.forEach((w) => (w.rotation.x = t * 12 * (p.roll || 0))); b.rotation.z = Math.sin(t * 17) * 0.05 * (p.roll || 0); };
  return g;
}

export function galya() {
  const g = grp(); const body = grp(g);
  [-0.3, 0.3].forEach((x) => { mesh(cap(0.17, 0.4), M('#f0a98a'), [x, 0.45, 0], body); mesh(sph(1), M('#7a2b55'), [x, 0.14, 0.14], body, [0.24, 0.15, 0.36]); });
  mesh(cyl(0.5, 0.85, 1.4), M('#2f54c9', 0.5), [0, 1.35, 0], body);
  mesh(box(0.75, 0.95, 0.12, 0.05), M('#e8334a'), [0, 1.3, 0.62], body, null, [-0.22, 0, 0]);
  plane(sign(['ГАЛЯ'], {w: 256, h: 120, size: 70, bg: '#fff'}), 0.52, 0.24, [0, 1.56, 0.66], body).rotation.x = -0.22;
  const arms = [-1, 1].map((s) => limb(body, [s * 0.6, 1.9, 0], 0.65, 0.16, '#2f54c9', SKIN));
  const head = grp(body, [0, 2.75, 0]);
  mesh(sph(1), M(SKIN, 0.45), [0, 0, 0], head, [0.82, 0.8, 0.78]);
  for (let i = 0; i < 46; i++) { const a = rnd(i) * Math.PI * 2, y = 0.3 + rnd(i + 40) * 0.6, rr = Math.sqrt(1 - y * y); if (Math.cos(a) > 0.3 && y < 0.62) continue; mesh(sph(1), M(i % 2 ? '#9a3a1e' : '#b84a22'), [Math.sin(a) * rr * 0.85, y * 0.84, Math.cos(a) * rr * 0.8], head, 0.2); }
  mesh(sph(1), M('#b84a22'), [0, 1.05, -0.1], head, 0.36);
  const f = face(head, {y: 0.02, z: 0.62, r: 0.2, dx: 0.3, my: -0.42, mw: 0.2, iris: '#4a7a3a', lid: '#d99a9a', brow: '#7a2b18'});
  [-1, 1].forEach((s) => mesh(tor(0.25, 0.028), M('#1d1730', 0.2), [s * 0.3, 0.02, 0.86], head)); mesh(cyl(0.02, 0.02, 0.12), M('#1d1730'), [0, 0.02, 0.87], head, null, [0, 0, Math.PI / 2]);
  mesh(sph(1), M('#f09a80'), [0, -0.18, 0.79], head, [0.11, 0.1, 0.1]);
  const key = mesh(box(0.14, 0.45, 0.06, 0.03), M('#ffd03d', 0.2, {metalness: 0.8}), [0, -0.98, 0.1], arms[1]);
  g.pose = (t, p = {}) => { f(t, {close: 0.45, ...p}); head.rotation.z = Math.sin(t * 1.6) * 0.07; arms[0].rotation.z = -0.3; arms[1].rotation.z = p.key ? 2.4 + Math.sin(t * 10) * 0.12 : 0.3; key.visible = !!p.key; body.position.y = Math.abs(Math.sin(t * 9)) * 0.12 * (p.walk || 0); body.rotation.z = Math.sin(t * 9) * 0.08 * (p.walk || 0); };
  return g;
}

export function pelmen(withFace = false) {
  const g = grp(); const b = grp(g, [0, 0.42, 0]); const m = M('#ffe9bd', 0.3);
  mesh(sph(1), m, [0, 0, 0], b, [0.58, 0.42, 0.36]);
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; mesh(sph(1), m, [Math.cos(a) * 0.55, Math.sin(a) * 0.43, -0.02], b, 0.13); }
  let f = null;
  if (withFace) f = face(b, {y: 0.02, z: 0.3, r: 0.12, dx: 0.18, my: -0.22, mw: 0.11, iris: '#3a2030', lid: '#ffe9bd', brow: '#a8732a', red: false});
  g.pose = (t, p = {}) => { f && f(t, p); b.position.y = 0.42 + Math.abs(Math.sin(t * 7 + (p.ph || 0))) * (p.hop || 0); b.rotation.z = Math.sin(t * 7 + (p.ph || 0)) * 0.12 * (p.hop ? 1 : 0.2); };
  return g;
}
