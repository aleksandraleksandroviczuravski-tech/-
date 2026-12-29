import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
const mats = new Map();
export const M = (c, r = 0.42, extra) => { if (extra) return new THREE.MeshStandardMaterial({color: c, roughness: r, ...extra}); const k = c + '|' + r; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({color: c, roughness: r})); return mats.get(k); };
export const mesh = (g, m, p = [0, 0, 0], parent, s, rot) => { const o = new THREE.Mesh(g, m); o.position.set(...p); if (s) o.scale.set(...(Array.isArray(s) ? s : [s, s, s])); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; parent && parent.add(o); return o; };
const geo = new Map(); const G = (k, f) => { if (!geo.has(k)) geo.set(k, f()); return geo.get(k); };
export const sph = (r = 1) => G('s' + r, () => new THREE.SphereGeometry(r, 40, 28));
export const box = (w, h, d, r = 0.1) => G(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 4, r));
export const cyl = (a, b, h) => G(`c${a},${b},${h}`, () => new THREE.CylinderGeometry(a, b, h, 32));
export const cap = (r, l) => G(`k${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 8, 20));
export const cone = (r, h) => G(`o${r},${h}`, () => new THREE.ConeGeometry(r, h, 24));
export const tor = (r, t, a = Math.PI * 2) => G(`t${r},${t},${a}`, () => new THREE.TorusGeometry(r, t, 16, 40, a));
export const grp = (parent, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); parent && parent.add(g); return g; };

export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const sign = (lines, {w = 512, h = 256, bg = '#ffe24a', colors = ['#d5202a', '#1d1730'], size = 80} = {}) => canvasTex(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = '#1d1730'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => { x.font = `900 ${size}px "DejaVu Sans"`; x.fillStyle = colors[i % colors.length]; x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15, w - 40); }); });
export const plane = (tex, w, h, p, parent) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.7})); o.position.set(...p); parent && parent.add(o); return o; };

// глаз с веком и прожилками
const veins = canvasTex(256, 256, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(214,40,50,.75)'; x.lineWidth = 3; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { let px = R() * 256, py = R() * 256; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (R() - .5) * 46; py += (R() - .5) * 46; x.lineTo(px, py); } x.stroke(); } });
export const eye = (parent, p, r, {iris = '#3f9a55', lid = '#f3b291', red = false} = {}) => {
  const g = grp(parent, p);
  mesh(sph(1), red ? new THREE.MeshStandardMaterial({map: veins, roughness: 0.15}) : M('#ffffff', 0.15), [0, 0, 0], g, r);
  const look = grp(g);
  mesh(sph(1), M(iris, 0.2), [0, 0, r * 0.82], look, [r * 0.5, r * 0.5, r * 0.24]);
  const pup = mesh(sph(1), M('#0d0a12', 0.1), [0, 0, r * 1.0], look, [r * 0.24, r * 0.24, r * 0.12]);
  mesh(sph(1), new THREE.MeshBasicMaterial({color: '#fff'}), [r * 0.15, r * 0.18, r * 1.1], look, r * 0.09);
  const half = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const top = mesh(half, M(lid, 0.45, {side: THREE.DoubleSide}), [0, 0, 0], g, r * 1.07);
  const bot = mesh(half, M(lid, 0.45, {side: THREE.DoubleSide}), [0, 0, 0], g, r * 1.06);
  // close: 0 открыт, 1 закрыт
  g.scale.z = 0.82; g.set = (close, lx = 0, ly = 0) => { const pupil = 1; top.rotation.x = -0.92 + Math.min(1, close) * 2.49; bot.rotation.x = Math.PI + 0.78 - Math.max(0, close - 0.5) * 1.46; look.rotation.set(-ly * 0.4, lx * 0.4, 0); pup.scale.setScalar(r * 0.24 * pupil); pup.scale.z = r * 0.12; };
  g.set(0.1); return g;
};
export const mouth = (parent, p, w) => { const g = grp(parent, p); const hole = mesh(sph(1), M('#5a1523', 0.6), [0, 0, 0], g, [w, w * 0.2, w * 0.35]); const tongue = mesh(sph(1), M('#e8637a', 0.35), [0, -w * 0.1, w * 0.12], g, [w * 0.62, w * 0.14, w * 0.3]); const lip = mesh(tor(1, 0.17), M('#c9566a', 0.3), [0, 0, w * 0.12], g, [w, w * 0.2, w * 0.6]);
  g.set = (o) => { const h = w * (0.1 + o * 0.62); hole.scale.y = h; lip.scale.y = h; tongue.position.y = -h * 0.5; tongue.scale.y = h * 0.35; tongue.visible = o > 0.15; }; g.set(0); return g; };
