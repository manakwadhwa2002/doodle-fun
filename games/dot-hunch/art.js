import { layer, wood, grain, shade, vignette } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
import { W, H, TRAY } from './logic.js';
const CLOTH = { marble: '#e6dcc6', bean: '#cfd6cf', ladybird: '#7fa05a', button: '#23335e', berry: '#efcf7c' };
const R = 48, BOX = 150, TURN = Math.PI / 12;

const radial = (c, x, y, r0, r1, stops) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([p, s]) => g.addColorStop(p, s)); return g; };
const disc = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
function shadow(c, rx, ry, rot, tint = '20,12,6') {
  for (let k = 0; k < 6; k++) { disc(c, 6 + k, 9 + k * 1.5, rx + 1 + k * 1.3, ry + 1 + k * 1.3, rot); c.fillStyle = `rgba(${tint},${0.2 - k * 0.025})`; c.fill(); }
}
const PAINT = {
  marble(c, a, r) {
    const hex = r.pick(['#1f8f6b', '#2a6fc4', '#c2472f', '#d2902a', '#7a4fb0']);
    shadow(c, R, R, 0);
    disc(c, 13, 17, 22, 15, 0.8); c.fillStyle = 'rgba(255,246,210,.35)'; c.fill();
    c.save(); disc(c, 0, 0, R); c.clip();
    c.fillStyle = radial(c, 16, 20, 4, 72, [[0, '#f4fbf6'], [0.45, shade(hex, 0.62)], [0.8, shade(hex, 0.1)], [1, shade(hex, -0.45)]]); c.fillRect(-R, -R, R * 2, R * 2);
    c.rotate(a);
    for (const [w, s, o] of [[17, shade(hex, -0.3), 0], [10, hex, -3], [5, '#fff6e2', 5], [3, shade(hex, 0.5), 11]]) {
      c.beginPath(); c.moveTo(-42, o - 6); c.bezierCurveTo(-15, o - 34, 12, o + 34, 42, o + 6); c.strokeStyle = s; c.lineWidth = w; c.globalAlpha = 0.85; c.stroke();
    }
    c.globalAlpha = 1; c.rotate(-a);
    c.fillStyle = radial(c, -5, -6, 24, 55, [[0, 'rgba(0,20,20,0)'], [0.75, 'rgba(0,20,20,.18)'], [1, 'rgba(0,15,20,.7)']]); c.fillRect(-R, -R, R * 2, R * 2);
    c.fillStyle = radial(c, 20, 25, 0, 26, [[0, 'rgba(255,255,240,.75)'], [1, 'rgba(255,255,240,0)']]); c.fillRect(-R, -R, R * 2, R * 2);
    c.restore();
    c.save(); c.rotate(-0.75); disc(c, 0, -31, 15, 7); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); disc(c, 21, -27, 3, 2.4); c.fill(); c.restore();
  },
  bean(c, a, r) {
    const hex = shade(r.pick(['#6b3d20', '#5a3019', '#7a4927']), r.range(-0.12, 0.05)), n = 'rgb(38,18,8)';
    const rx = R, ry = R * 0.7; shadow(c, rx, ry, a);
    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, a, 0, 7); c.clip();
    c.fillStyle = hex; c.fillRect(-60, -60, 120, 120);
    c.fillStyle = radial(c, -15, -18, 3, 62, [[0, 'rgba(255,205,150,.5)'], [0.4, 'rgba(255,190,130,.08)'], [1, 'rgba(20,6,0,.72)']]); c.fillRect(-60, -60, 120, 120);
    c.save(); c.rotate(a);
    const crease = (dy) => { c.beginPath(); c.moveTo(-R, dy); c.bezierCurveTo(-18, dy - 15, 14, dy + 15, R, dy); };
    crease(0); c.strokeStyle = 'rgba(25,10,3,.45)'; c.lineWidth = 15; c.stroke(); c.strokeStyle = n; c.lineWidth = 7; c.stroke();
    c.restore(); c.translate(1.6, 2.6); c.rotate(a); crease(3); c.strokeStyle = 'rgba(255,200,150,.4)'; c.lineWidth = 2; c.stroke(); c.restore();
    c.save(); c.beginPath(); c.ellipse(0, 0, rx, ry, a, 0, 7); c.clip(); disc(c, -17, -20, 15, 6, -0.7); c.fillStyle = radial(c, -17, -20, 0, 15, [[0, 'rgba(255,240,220,.75)'], [1, 'rgba(255,240,220,0)']]); c.fill(); c.restore();
  },
  ladybird(c, a, r) {
    const hex = r.pick(['#cf2f1c', '#d9441d', '#b9251f']);
    c.save(); c.rotate(a); c.strokeStyle = '#17110f'; c.lineWidth = 4.5; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const s of [-1, 1]) {
      for (const [x, k] of [[-15, -9], [4, 2], [20, 10]]) { c.beginPath(); c.moveTo(x, s * 26); c.lineTo(x + k * 0.6, s * 39); c.lineTo(x + k, s * 44); c.stroke(); }
      c.lineWidth = 2.6; c.beginPath(); c.moveTo(36, s * 6); c.quadraticCurveTo(43, s * 9, 45, s * 14); c.stroke(); c.lineWidth = 4.5;
    }
    c.restore(); shadow(c, 38, 34, a);
    c.save(); c.rotate(a);
    disc(c, 32, 0, 13, 15); c.fillStyle = '#1b1412'; c.fill();
    for (const s of [-1, 1]) { disc(c, 35, s * 8, 4, 3.4); c.fillStyle = '#f3ead6'; c.fill(); }
    disc(c, 23, 0, 15, 25); c.fillStyle = '#1b1412'; c.fill();
    for (const s of [-1, 1]) { disc(c, 28, s * 16, 6, 5); c.fillStyle = '#f3ead6'; c.fill(); }
    c.beginPath(); c.ellipse(-6, 0, 36, 35, 0, 0, 7); c.fillStyle = hex; c.fill(); c.clip();
    c.fillStyle = '#17100e'; disc(c, 26, 0, 9, 10); c.fill();
    for (const s of [-1, 1]) for (const [x, y, q] of [[10, 18, 7.5], [-10, 13, 8], [-25, 17, 6.5]]) { disc(c, x, s * y, q, q * 0.95); c.fill(); }
    c.beginPath(); c.moveTo(24, 0); c.lineTo(-42, 0); c.strokeStyle = '#3a0c06'; c.lineWidth = 2.6; c.stroke();
    c.rotate(-a); const ox = -6 * Math.cos(a), oy = -6 * Math.sin(a);
    c.fillStyle = radial(c, ox - 14, oy - 16, 4, 58, [[0, 'rgba(255,220,190,.5)'], [0.35, 'rgba(255,200,170,.05)'], [1, 'rgba(50,0,0,.75)']]); c.fillRect(-60, -60, 120, 120);
    c.restore();
    c.save(); c.translate(-6 * Math.cos(a), -6 * Math.sin(a)); disc(c, -14, -17, 9, 5, -0.75); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); c.restore();
  },
  button(c, a, r) {
    const hex = r.pick(['#d2a040', '#c08f38', '#b98149']), holes = r.pick([2, 4]);
    shadow(c, R, R, 0, '0,0,10');
    const metal = (rad, flip) => {
      const g = c.createLinearGradient(-rad * 0.8 * flip, -rad * flip, rad * 0.8 * flip, rad * flip);
      g.addColorStop(0, shade(hex, 0.72)); g.addColorStop(0.35, hex); g.addColorStop(0.7, shade(hex, -0.35)); g.addColorStop(1, shade(hex, -0.62));
      disc(c, 0, 0, rad); c.fillStyle = g; c.fill();
    };
    metal(R, 1); metal(R * 0.8, -1); metal(R * 0.7, 1);
    for (let k = 0; k < 9; k++) { disc(c, 0, 0, 7 + k * 3); c.strokeStyle = k % 2 ? 'rgba(255,240,190,.16)' : 'rgba(70,40,0,.16)'; c.lineWidth = 1.2; c.stroke(); }
    for (let k = 0; k < 20; k++) { const t = a + k / 20 * Math.PI * 2; disc(c, Math.cos(t) * 43, Math.sin(t) * 43, 1.9); c.fillStyle = 'rgba(80,48,8,.6)'; c.fill(); }
    for (let k = 0; k < holes; k++) {
      const t = a + k / holes * Math.PI * 2, x = Math.cos(t) * 12.5, y = Math.sin(t) * 12.5;
      disc(c, x + 1.2, y + 1.6, 6.8); c.fillStyle = 'rgba(255,240,190,.8)'; c.fill(); disc(c, x, y, 6.4); c.fillStyle = '#1c1420'; c.fill();
    }
    disc(c, -26, -31, 11, 3.4, -0.72); c.fillStyle = 'rgba(255,255,240,.9)'; c.fill();
  },
  berry(c, a, r) {
    const hex = r.pick(['#5a72b4', '#667fc0', '#5f69a8']);
    shadow(c, R, R, 0, '40,22,10');
    c.save(); disc(c, 0, 0, R); c.clip();
    c.fillStyle = radial(c, -14, -17, 4, 68, [[0, shade(hex, 0.55)], [0.4, hex], [0.85, shade(hex, -0.55)], [1, shade(hex, -0.3)]]); c.fillRect(-R, -R, R * 2, R * 2);
    for (let k = 0; k < 26; k++) { const x = r.range(-R, R), y = r.range(-R, R), q = r.range(5, 16); c.fillStyle = radial(c, x, y, 0, q, [[0, `rgba(205,218,250,${r.range(0.08, 0.3)})`], [1, 'rgba(205,218,250,0)']]); c.fillRect(-R, -R, R * 2, R * 2); }
    c.translate(Math.cos(a) * 13, Math.sin(a) * 13); c.rotate(a);
    const star = (q, s) => { c.beginPath(); for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2, d = k % 2 ? q * 0.62 : q; c.lineTo(Math.cos(t) * d, Math.sin(t) * d); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = s; c.fill(); };
    star(22, shade(hex, 0.3)); star(18, shade(hex, -0.25)); disc(c, 0, 0, 10.5); c.fillStyle = shade(hex, 0.15); c.fill(); disc(c, 0, 0, 9); c.fillStyle = shade(hex, -0.68); c.fill(); disc(c, 1, 1, 2.6); c.fillStyle = shade(hex, 0.05); c.fill();
    c.restore();
    disc(c, -22, -25, 11, 6, -0.75); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
  },
};
export const sprites = (kind) => Array.from({ length: 24 }, (_, k) => layer(BOX, BOX, (c) => {
  c.translate(BOX / 2, BOX / 2); PAINT[kind](c, k * TURN, rng(`${kind}${k}`));
}));

function cloth(kind, w, h) {
  return layer(w, h, (c) => {
    c.fillStyle = CLOTH[kind]; c.fillRect(0, 0, w, h);
    const r = rng(kind), felt = kind === 'ladybird' || kind === 'button';
    c.lineWidth = 1.4;
    if (felt) for (let k = 0; k < 9000; k++) {
      const x = r.range(0, w), y = r.range(0, h), t = r.range(0, 6.3), L = r.range(4, 12);
      c.strokeStyle = r() < 0.5 ? `rgba(255,255,255,${r.range(0.02, 0.09)})` : `rgba(0,0,0,${r.range(0.03, 0.12)})`;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * L, y + Math.sin(t) * L); c.stroke();
    } else for (let v = 0; v < Math.max(w, h); v += 3) {
      c.fillStyle = `rgba(70,45,20,${r.range(0.02, 0.13)})`; c.fillRect(v, 0, 1.3, h); c.fillStyle = `rgba(70,45,20,${r.range(0.02, 0.13)})`; c.fillRect(0, v, w, 1.3);
    }
    grain(c, w, h, 9, 12); vignette(c, w, h, 0.28);
  });
}
function bevel(c, x, y, w, h, rad, light, dark) {
  const g = c.createLinearGradient(x, y, x + w * 0.6, y + h); g.addColorStop(0, light); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, dark);
  c.strokeStyle = g; c.lineWidth = 4; c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, rad); c.stroke();
}
export function tray(kind) {
  return layer(W, H, (c) => {
    const { x, y, w, h } = TRAY;
    c.drawImage(wood(W, H, 21, '#6f4527'), 0, 0); vignette(c, W, H, 0.4); bevel(c, 0, 0, W, H, 14, 'rgba(255,220,170,.6)', 'rgba(0,0,0,.6)');
    c.save(); c.beginPath(); c.roundRect(x - 8, y - 8, w + 16, h + 16, 18); c.clip();
    c.drawImage(cloth(kind, w + 16, h + 16), x - 8, y - 8);
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 24; c.shadowOffsetX = 9; c.shadowOffsetY = 13;
    c.beginPath(); c.rect(-90, -90, W + 180, H + 180); c.roundRect(x - 8, y - 8, w + 16, h + 16, 18); c.fillStyle = '#3a2010'; c.fill('evenodd');
    c.restore();
    c.strokeStyle = 'rgba(255,215,160,.4)'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 9, y - 9, w + 18, h + 18, 19); c.stroke();
    plate(c);
  });
}
const PLATE = { x: 150, y: 566, w: 420, h: 62 };
function plate(c) {
  const { x, y, w, h } = PLATE, g = c.createLinearGradient(x, y, x + w * 0.5, y + h * 2);
  g.addColorStop(0, '#fbe5ac'); g.addColorStop(0.45, '#d8a850'); g.addColorStop(1, '#a87629');
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 9; c.shadowOffsetX = 3; c.shadowOffsetY = 5; c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill(); c.restore();
  bevel(c, x, y, w, h, 8, 'rgba(255,255,235,.95)', 'rgba(90,50,0,.7)');
  for (const px of [x + 20, x + w - 20]) { disc(c, px, y + h / 2, 7); c.fillStyle = radial(c, px - 2, y + h / 2 - 3, 0, 9, [[0, '#fff3c8'], [1, '#7e5416']]); c.fill(); c.strokeStyle = '#6b430c'; c.lineWidth = 2; c.beginPath(); c.moveTo(px - 4, y + h / 2 + 4); c.lineTo(px + 4, y + h / 2 - 4); c.stroke(); }
}
export function engrave(c, text) {
  c.save(); c.font = '800 38px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,248,215,.8)'; c.fillText(text, W / 2 + 1, PLATE.y + 34.5, 350); c.fillStyle = '#3a2204'; c.fillText(text, W / 2, PLATE.y + 33, 350); c.restore();
}
export const lid = () => layer(TRAY.w + 16, TRAY.h + 16, (c, w, h) => {
  c.beginPath(); c.roundRect(0, 0, w, h, 16); c.clip();
  c.drawImage(wood(w, h, 5, '#b5824d'), 0, 0); vignette(c, w, h, 0.35);
  for (const [k, a] of [[10, 0.5], [44, 0.35]]) { bevel(c, k, k, w - k * 2, h - k * 2, 14, `rgba(50,25,5,${a})`, `rgba(255,225,180,${a})`); bevel(c, k + 4, k + 4, w - k * 2 - 8, h - k * 2 - 8, 11, `rgba(255,235,200,${a})`, `rgba(50,25,5,${a})`); }
  const x = w / 2, y = h / 2;
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24; c.shadowOffsetX = 12; c.shadowOffsetY = 20;
  disc(c, x, y, 46); c.fillStyle = '#9a6a24'; c.fill(); c.restore();
  disc(c, x, y, 46); c.fillStyle = radial(c, x - 16, y - 19, 3, 64, [[0, '#fff4cd'], [0.3, '#e6b75c'], [0.75, '#9a6722'], [1, '#5f3a0c']]); c.fill();
  disc(c, x, y, 30); c.strokeStyle = 'rgba(80,45,5,.45)'; c.lineWidth = 3; c.stroke(); disc(c, x + 1, y + 1.5, 30); c.strokeStyle = 'rgba(255,240,190,.5)'; c.lineWidth = 1.5; c.stroke();
  disc(c, x - 17, y - 20, 11, 6, -0.75); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
});
export function crowd(c, items, set) {
  for (const o of items) { const s = BOX * o.r / R; c.drawImage(set[o.look], o.x - s / 2, o.y - s / 2, s, s); }
}
