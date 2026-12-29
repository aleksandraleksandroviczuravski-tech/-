import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {THREE, M, mesh, sph, box, cyl, cone, tor, grp, sign, plane, canvasTex} from './lib.js';
import * as C from './chars.js';
import SHOTS from './shots.json' with {type: 'json'};

const FPS = 30, W3 = 810, H3 = 1440;
const R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
R.setSize(W3, H3); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(36, W3 / H3, 0.1, 200);
const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
const hemi = new THREE.HemisphereLight('#fff4e0', '#6a4a80', 0.75); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d8', 2.0); sun.position.set(4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -8, right: 8, top: 9, bottom: -3}); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun);
const rim = new THREE.DirectionalLight('#8fd0ff', 1.1); rim.position.set(-6, 4, -3); scene.add(rim);
const rnd = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

// ---------- декорации ----------
const tiles = (a, b) => canvasTex(256, 256, (x) => { x.fillStyle = a; x.fillRect(0, 0, 256, 256); x.fillStyle = b; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); });
const floor = (a, b) => { const t = tiles(a, b); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); const o = mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshStandardMaterial({map: t, roughness: 0.3}), [0, 0, 0]); o.rotation.x = -Math.PI / 2; o.castShadow = false; return o; };

const store = grp(scene); {
  store.add(floor('#f1e2c8', '#dcc4a4'));
  mesh(box(40, 20, 0.5, 0.05), M('#7fd0c4', 0.8), [0, 10, -6], store);
  const cols = ['#ff5a5f', '#ffb400', '#3fbf6f', '#3f8cff', '#b86adf', '#ff7ac0', '#fff1d0'];
  for (const sx of [-5.2, 0, 5.2]) { for (let lv = 0; lv < 4; lv++) { const y = 0.5 + lv * 1.35; mesh(box(4.6, 0.14, 1.1, 0.04), M('#e9ecf4', 0.35), [sx, y, -5.3], store);
      for (let i = 0; i < 7; i++) { const k = i + lv * 7 + (sx + 6) * 3; const c = cols[Math.floor(rnd(k) * cols.length)]; const h = 0.55 + rnd(k + 1) * 0.45; const x = sx - 1.95 + i * 0.65;
        if (rnd(k + 2) > 0.5) mesh(box(0.5, h, 0.45, 0.07), M(c), [x, y + h / 2 + 0.07, -5.2], store); else { mesh(cyl(0.22, 0.22, h * 0.8), M(c, 0.25), [x, y + h * 0.4 + 0.07, -5.2], store); mesh(cyl(0.09, 0.09, 0.15), M('#fff'), [x, y + h * 0.8 + 0.12, -5.2], store); } } } }
  var storeSign = plane(sign(['СОН ПО АКЦИИ', 'НЕТ В НАЛИЧИИ'], {w: 768, h: 256, size: 76}), 4.2, 1.4, [0, 6.7, -5.4], store);
  for (const x of [-3, 3]) mesh(box(2.2, 0.15, 0.6, 0.05), new THREE.MeshBasicMaterial({color: '#fffbe8'}), [x, 8.4, -4], store);
}
const freezer = grp(scene); {
  freezer.add(floor('#cdeeff', '#a8d8f5'));
  mesh(box(40, 20, 0.5, 0.05), M('#3c74c8', 0.5), [0, 10, -6], freezer);
  for (let i = -2; i <= 2; i++) { mesh(box(2.4, 6.5, 0.3, 0.1), M('#dff4ff', 0.1), [i * 2.6, 3.4, -5.6], freezer); mesh(box(2.0, 6.0, 0.1, 0.05), M('#8fc6ee', 0.05), [i * 2.6, 3.4, -5.4], freezer); mesh(cyl(0.06, 0.06, 1.4), M('#eee', 0.2), [i * 2.6 + 0.8, 3.4, -5.2], freezer);
    for (let k = 0; k < 9; k++) mesh(box(0.55, 0.45, 0.1, 0.06), M(['#ffd23d', '#ff6a5a', '#fff', '#5ad18a'][(k + i + 8) % 4]), [i * 2.6 - 0.55 + (k % 3) * 0.55, 1.3 + Math.floor(k / 3) * 1.6, -5.32], freezer); }
  for (let i = 0; i < 46; i++) mesh(sph(1), M('#ffffff', 0.8), [(rnd(i) - 0.5) * 14, rnd(i + 3) * 0.12, -5 + rnd(i + 7) * 3], freezer, [0.3 + rnd(i + 2) * 0.6, 0.18 + rnd(i + 4) * 0.3, 0.3 + rnd(i + 5) * 0.4]);
  plane(sign(['ПЕЛЬМЕННОЕ', 'ЦАРСТВО'], {w: 768, h: 256, size: 82, bg: '#fff'}), 4.2, 1.4, [0, 7.3, -5.3], freezer);
}
const burst = grp(scene); const burstTex = []; {
  for (const [a, b] of [['#7b1fd0', '#4a0f8a'], ['#2fae3a', '#c8e82a'], ['#e0243a', '#8a0f28'], ['#ff8a1f', '#ffd23d']]) burstTex.push(canvasTex(1024, 1024, (x) => { x.fillStyle = b; x.fillRect(0, 0, 1024, 1024); x.fillStyle = a; for (let i = 0; i < 18; i++) { x.beginPath(); x.moveTo(512, 512); x.arc(512, 512, 900, (i / 18) * 6.283, ((i + 0.5) / 18) * 6.283); x.fill(); } }));
  var back = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({map: burstTex[0], toneMapped: false})); back.position.set(0, 3, -7); burst.add(back);
  var balls = Array.from({length: 14}, (_, i) => mesh(sph(1), M(['#c8f03a', '#3ad8e8', '#ff5ab0', '#ffd23d'][i % 4], 0.15), [(i % 2 ? 1 : -1) * (2 + rnd(i) * 1.6), rnd(i + 9) * 7, -3 - rnd(i + 4) * 2], burst, 0.18 + rnd(i + 1) * 0.35));
}
// конфетти
const confetti = grp(scene); const bits = Array.from({length: 120}, (_, i) => mesh(box(0.1, 0.16, 0.02, 0.008), M(['#ff5a5f', '#ffd23d', '#3fbf6f', '#3f8cff', '#ff7ac0'][i % 5]), [0, 0, 0], confetti));

// ---------- персонажи ----------
const H = C.hero(), K = C.kassa(), CAT = C.cat(), BR = C.bread(), BG = C.bag(), CT = C.cart(), GA = C.galya();
const PL = Array.from({length: 14}, () => C.pelmen(true));
[H, K, CAT, BR, BG, CT, GA, ...PL].forEach((o) => scene.add(o));
const throne = grp(scene); mesh(box(2.6, 0.9, 1.8, 0.15), M('#c22a3a'), [0, 0.45, 0], throne); mesh(box(2.4, 3.6, 0.4, 0.3), M('#c22a3a'), [0, 2.2, -0.9], throne); [-1.25, 1.25].forEach((x) => { mesh(box(0.35, 1.5, 1.8, 0.12), M('#ffc22d', 0.2, {metalness: 0.7}), [x, 0.95, 0], throne); mesh(sph(1), M('#ffc22d', 0.2, {metalness: 0.7}), [x, 4.0, -0.9], throne, 0.3); });
const scanner = grp(scene); mesh(box(2.4, 1.1, 1.1, 0.15), M('#d9dde8', 0.3), [0, 0.55, 0], scanner); mesh(box(1.4, 0.06, 0.6, 0.02), M('#30354a'), [0, 1.12, 0], scanner); const laser = mesh(box(1.5, 0.03, 0.03, 0.01), new THREE.MeshBasicMaterial({color: '#ff2030'}), [0, 1.18, 0.2], scanner);

const cl = (v) => Math.max(0, Math.min(1, v)); const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => 1 - Math.pow(1 - cl(k), 3); const back_ = (k) => { k = cl(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const talkAt = (t, from, to) => (t >= from && t < to) ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17) * Math.sin(t * 6.3 + 1)) : 0;
const put = (o, x, y, z, s = 1, ry = 0) => { o.visible = true; o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(0, ry, 0); };
const view = (from, to, look, k) => { cam.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k), lerp(from[2], to[2], k)); cam.lookAt(...look); };
const set = (s, i = 0) => { s.visible = true; if (s === burst) back.material.map = burstTex[i]; };

// каждая сцена: t — секунды от начала сцены, d — длительность, T — общее время
const S = {
  enter(t, d, T) { set(store); storeSign.visible = false; const k = ease(t / 2.4); put(H, lerp(-3.6, 0, k), 0, lerp(-1, 1, k), 1, (1 - k) * 1.2); H.pose(T, {walk: 1 - ease((t - 1.8) / 0.6), close: 0.55, talk: 0}); view([1.2, 4, 14], [0, 3.1, 11], [0, 2.7, 0], ease(t / d)); },
  eyes(t, d, T) { set(burst, 0); put(H, 0, 0, 0); H.pose(T, {close: t < 1.4 ? 0.75 - t * 0.15 : 0.12, arm: 'down', uneven: 0.2}); view([0.6, 3, 9.5], [0, 2.9, 5.6], [0, 2.8, 0], ease(t / d)); cam.rotation.z += Math.sin(t * 2) * 0.04; },
  atkassa(t, d, T) { set(store); put(K, 1.3, 0, -0.6, 1, -0.3); K.pose(T, {close: 0.1}); put(H, -1.15, 0, 0.4, 0.95, 0.45); H.pose(T, {arm: 'hold', close: 0.5, lx: 0.8}); put(CAT, -0.55, 1.35, 1.35, 0.7, 0.2); CAT.pose(T, {close: 0.55}); view([0, 3.6, 13.5], [0.3, 3.2, 11.5], [0, 2.4, 0], ease(t / d)); },
  scan(t, d, T) { set(store); put(scanner, 0, 0, 0.4); const sw = Math.sin(t * 7); put(CAT, sw * 0.55, 1.5 + Math.abs(sw) * 0.25, 0.4, 0.95, sw * 0.5); CAT.rotation.z = -sw * 0.25; CAT.pose(T, {close: 0, angry: cl(t - 1), talk: talkAt(t, 1.1, 2.4)}); laser.visible = Math.sin(t * 20) > -0.3; put(H, -1.25, 0, -1.2); H.pose(T, {arm: 'hold', close: 0.45}); view([0, 3.4, 9.5], [0, 3.1, 8], [0, 2.3, 0], ease(t / d)); },
  unknown(t, d, T) { set(store); put(K, 0, 0, 0); K.pose(T, {angry: 1, talk: talkAt(t, 0.1, d - 0.4), close: 0}); put(CAT, -0.95, 1.55, 0.4, 0.5, 0.3); CAT.pose(T, {close: 0.6, lx: -0.5}); const sh = Math.max(0, 0.25 - t * 0.2); view([0, 3.2, 10], [0, 3.1, 7.6], [0, 2.7, 0], ease(t / 1.2)); cam.position.x += Math.sin(T * 60) * sh; },
  call(t, d, T) { set(burst, 2); put(H, 0, 0, 0, 1); H.pose(T, {talk: talkAt(t, 0.2, 1.8), close: 0.15, arm: 'up', ly: 0.4}); view([-1.5, 3.4, 8], [0.4, 3.0, 7], [0, 2.8, 0], ease(t / d)); cam.position.y += Math.sin(T * 40) * 0.03; },
  galya(t, d, T) { set(store); const k = ease(t / 1.6); put(GA, lerp(4.5, 0.9, k), 0, lerp(-1.5, 0.4, k), 1, lerp(-1.3, -0.15, k)); GA.pose(T, {walk: 1 - ease((t - 1.3) / 0.5), key: t > 1.8, close: 0.55, talk: talkAt(t, 2.0, 3)}); put(H, -1.5, 0, 0, 0.95, 0.4); H.pose(T, {close: 0.3, lx: 1}); view([-0.5, 3.6, 13], [0.3, 3.1, 11], [0, 2.3, 0], ease(t / d)); },
  galya98(t, d, T) { set(burst, 0); put(GA, 0, 0, 0); GA.pose(T, {close: t < 1.6 ? 0.62 : 1.0 - cl((t - 2.4) * 4) * 0.95, talk: talkAt(t, 1.8, 2.6), key: true}); if (t > 1.6 && t < 2.4) GA.rotation.z = -ease((t - 1.6) / 0.8) * 0.12; view([0.8, 2.8, 8.5], [0, 2.9, 5.8], [0, 2.7, 0], ease(t / d)); },
  catdemand(t, d, T) { set(burst, 3); put(CAT, 0, 0.4, 0.5, 1.5); CAT.pose(T, {talk: talkAt(t, 0.1, d - 0.5), angry: 0.8, close: 0.25}); view([1.2, 2.6, 9.5], [-0.3, 2.5, 7.2], [0, 2.2, 0], ease(t / d)); },
  bread(t, d, T) { set(store); const k = back_(t / 0.5); put(BR, 0, 0, 0.8, 1.35 * k); BR.pose(T, {call: true, angry: 0.8, talk: talkAt(t, 0.3, d - 0.3), close: 0.2}); put(H, -1.7, 0, -1.6, 0.9, 0.5); H.pose(T, {close: 0.4, lx: 0.8, talk: 0.3}); view([0.9, 3, 10.5], [-0.2, 2.5, 8.2], [0, 2.0, 0], ease(t / d)); },
  bagrise(t, d, T) { set(burst, 1); const k = ease(t / 1.3); put(BG, 0, lerp(-2.5, 0.5, k), 0.4, 1.35, Math.sin(k * 6.28) * 0.6); BG.pose(T, {tie: t > 1.5, talk: talkAt(t, 1.6, d), angry: 0.3}); view([0, 3, 9.5], [0, 2.8, 8], [0, 2.5, 0], ease(t / d)); },
  vote(t, d, T) { set(burst, 2); put(BG, 0, 0.9, 0.6, 1.25); BG.pose(T, {tie: true, speech: true, angry: 1, talk: talkAt(t, 0.05, d - 0.3)}); put(scanner, 0, -0.55, 0.6, 1.1); laser.visible = false; put(CAT, -1.75, 0, -0.6, 0.8, 0.4); CAT.pose(T, {close: 0.1, talk: talkAt(t, 1.8, 3)}); put(BR, 1.8, 0, -0.6, 0.85, -0.4); BR.pose(T, {angry: 0.2}); view([-1.2, 3.6, 12.5], [0.5, 3.0, 10], [0, 2.2, 0], ease(t / d)); },
  cart(t, d, T) { set(store); const k = ease(t / 1.0); const go = ease((t - 2.7) / 0.9); put(CT, lerp(-6, 0, k) + go * 6, 0, 0.6, 1.05, -0.15 + go * 0.5); CT.pose(T, {roll: (t < 1 || t > 2.7) ? 1 : 0.15, angry: 1, talk: talkAt(t, 1.0, 2.2)}); const inside = t > 1.2; put(H, inside ? CT.position.x : 2.0 - 0, inside ? 0.7 : 0, inside ? 0.45 : 0, inside ? 0.8 : 1); H.pose(T, {arm: inside ? 'up' : 'down', close: inside ? 0.05 : 0.4, talk: go > 0 ? 0.9 : 0}); view([0, 4, 13], [0.8, 3.4, 11.5], [go * 1.5, 2.2, 0], ease(t / d)); },
  ride(t, d, T) { set(freezer); put(CT, Math.sin(t * 5) * 0.5, 0, 0.6 + lerp(-3, 1.2, ease(t / d)), 1.05, Math.sin(t * 5 + 1) * 0.3); CT.pose(T, {roll: 1, angry: 0.6, talk: 0.7}); put(H, CT.position.x, 0.7, CT.position.z - 0.15, 0.8, CT.rotation.y); H.pose(T, {arm: 'cheer', close: 0.02, talk: 0.9, uneven: 0.05}); view([2.5, 4, 11], [-1.5, 3.2, 9], [0, 2.3, 0], ease(t / d)); cam.rotation.z += Math.sin(t * 6) * 0.06; },
  king(t, d, T) { set(freezer); put(H, 0, 0.35, -0.3, 0.9); throne.visible = true; throne.position.set(0, 0, -0.7); H.pose(T, {close: 0.45, lx: Math.sin(t * 1.5), talk: 0}); H.crown.visible = t > 2.2; PL.forEach((p, i) => { const row = i % 2, col = Math.floor(i / 2) - 3; const k = back_((t - 0.15 - i * 0.07) / 0.5); put(p, col * 0.82 + row * 0.35 + (col >= 0 ? 0.35 : -0.35), 0, 1.0 + row * 1.1, Math.max(0.001, k * 0.95), -col * 0.12); p.pose(T, {hop: 0.3, ph: i * 1.7, talk: talkAt(t + i * 0.13, 0.8, d), close: 0.1}); }); view([0, 6.5, 15], [0, 3.6, 11], [0, 2.1, 0], ease(t / d)); },
  hail(t, d, T) { set(burst, 3); put(H, 0, 0.9, -0.2, 1); throne.visible = true; throne.position.set(0, 0.55, -0.9); H.crown.visible = true; H.pose(T, {close: 0.55, arm: 'wide', talk: talkAt(t, 1.6, 2.8)}); PL.slice(0, 6).forEach((p, i) => { put(p, (i - 2.5) * 0.85, 0.1, 1.5 + (i % 2) * 0.3, 0.95); p.pose(T, {hop: 0.7, ph: i * 1.1, talk: talkAt(t, 0, 1.6)}); }); confetti.visible = true; view([-1, 2.6, 12.5], [0.3, 3.4, 11], [0, 2.6, 0], ease(t / d)); },
  wake(t, d, T) { set(store); put(K, 0.5, 0, -1.2, 1, -0.2); K.pose(T, {angry: t < 2.6 ? 0.2 : 0, talk: talkAt(t, 0.5, 2.6), close: 0.35, ly: -0.5}); put(scanner, -0.4, 0, 1.1); laser.visible = true; const up = back_((t - 2.4) / 0.4); put(H, -0.6, lerp(-1.15, -0.15, up), 0.2, 1); H.pose(T, {close: t < 2.4 ? 1 : 0.0, uneven: 0, talk: talkAt(t, 2.8, 3.3), arm: t > 2.4 ? 'up' : 'hold'}); H.crown.visible = true; if (t < 2.4) { H.head.rotation.set(0.55, 0, 0.35); } view([0, 3.6, 11.5], [-0.3, 3.1, 9], [-0.2, 2.2, 0], ease(t / d)); },
  finale(t, d, T) { set(burst, 1); const pop = (i) => Math.max(0.001, back_((t - i * 0.12) / 0.45)); put(H, 0, 0, 0.9, 0.92 * pop(0)); H.crown.visible = true; H.pose(T, {arm: 'cheer', close: 0.4, talk: talkAt(t, 0.3, 1.8)}); put(K, 0, 0.9, -2.8, 0.95 * pop(1)); K.pose(T, {talk: talkAt(t, 0.3, 1.8)}); put(GA, -1.9, 0, -0.5, 0.85 * pop(2), 0.25); GA.pose(T, {key: true, close: 0.6}); put(BG, 1.6, 0.0, -0.3, 0.85 * pop(3), -0.25); BG.pose(T, {tie: true, speech: true, talk: talkAt(t, 0.5, 2)}); put(CAT, -1.35, 0, 1.6, 0.75 * pop(4), 0.25); CAT.pose(T, {talk: talkAt(t, 0.4, 1.4), close: 0.3}); put(BR, 1.35, 0, 1.6, 0.7 * pop(5), -0.25); BR.pose(T, {talk: talkAt(t, 0.7, 1.7)}); confetti.visible = true; view([0, 4, 15.5], [0, 3.4, 13], [0, 2.5, 0], ease(t / d)); },
};

// ---------- титры ----------
const out = document.getElementById('o'), x = out.getContext('2d');
const COL = {w: '#ffffff', y: '#ffd93d', r: '#ff4a55', g: '#8cff4a', c: '#7fe4ff', p: '#ff8ad0'};
const text = (s, cx, cy, size, color, rot = 0, scale = 1, max = 1000) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.font = `900 ${size}px "Comic Relief","DejaVu Sans"`; const w = x.measureText(s).width; const k = scale * Math.min(1, max / (w * 1.04)); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#160c22'; x.lineWidth = size * 0.26; x.strokeText(s, 0, size * 0.06); x.strokeText(s, 0, 0); x.fillStyle = color; x.fillText(s, 0, 0); x.restore(); };
const caption = (shot, t) => {
  const d = shot.d;
  if (shot.words) { // слова крупными порциями
    const chunks = shot.words; const len = chunks.map((c) => c[0].length + 5); const sum = len.reduce((a, b) => a + b); let acc = 0, i = 0, start = 0; const span = d - 0.35;
    for (; i < chunks.length - 1; i++) { const nx = acc + len[i]; if (t < nx / sum * span) break; acc = nx; }
    start = acc / sum * span; const k = back_((t - start) / 0.18);
    text(chunks[i][0], 540, 1520, 104, COL[chunks[i][1]], 0, 0.6 + 0.4 * k, 960);
  }
  (shot.top || []).forEach(([at, to, s, c, size, y, rot]) => { if (t >= at && t < to) text(s, 540, y, size, COL[c], rot + Math.sin(t * 30) * 0.01, back_((t - at) / 0.25), 980); });
};

const starts = []; let acc = 0; for (const s of SHOTS) { starts.push(acc); acc += Math.round(s.d * FPS); }
window.TOTAL = acc;
window.frame = (n, q = 0.93) => {
  let i = SHOTS.length - 1; while (starts[i] > n) i--;
  const shot = SHOTS[i], t = (n - starts[i]) / FPS, T = n / FPS;
  scene.children.forEach((o) => { if (!o.isLight) o.visible = false; }); storeSign.visible = true; H.crown.visible = false;
  hemi.color.set(['ride', 'king'].includes(shot.id) ? '#dff2ff' : '#fff4e0');
  balls.forEach((b, k) => (b.position.y = ((rnd(k + 9) * 8 + T * (0.4 + rnd(k) * 0.6)) % 9) - 0.5));
  bits.forEach((b, k) => { b.position.set((rnd(k) - 0.5) * 8 + Math.sin(T * 3 + k) * 0.2, 8 - ((T * (1.5 + rnd(k + 1) * 2) + rnd(k + 2) * 9) % 9), rnd(k + 3) * 4 - 1); b.rotation.set(T * 5 + k, T * 3, k); });
  S[shot.id](t, shot.d, T);
  if (i > 0) { const z = 1 - ease(t / 0.22); cam.fov = 36 - z * 9; } else cam.fov = 36;
  cam.updateProjectionMatrix(); R.render(scene, cam);
  x.drawImage(R.domElement, 0, 0, 1080, 1920);
  const v = x.createRadialGradient(540, 900, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(20,0,30,0)'); v.addColorStop(1, 'rgba(20,0,30,.45)'); x.fillStyle = v; x.fillRect(0, 0, 1080, 1920);
  if (i > 0 && t < 0.13) { x.fillStyle = `rgba(255,250,235,${0.75 * (1 - t / 0.13)})`; x.fillRect(0, 0, 1080, 1920); }
  caption(shot, t);
  return out.toDataURL('image/jpeg', q);
};
document.fonts.load('900 100px "Comic Relief"').finally(() => (window.ready = true));
