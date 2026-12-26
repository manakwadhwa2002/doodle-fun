import { layer, shade, grain, wood } from '../../shared/art.js';
import { MATS, ID, GW, GH, N } from './logic.js';
export const W = 720, H = 540;
// base colour, how much grains differ, opacity, look
const LOOK = {
  sand: ['#d9b06a', 34, 255], water: ['#3f9fd0', 5, 190], oil: ['#c99a1e', 6, 215], fire: ['#ff9a2e', 20, 0], seeds: ['#8a5a2a', 40, 255], ice: ['#c4e6f2', 12, 215, 'shine'],
  memos: ['#f4f0e2', 14, 255, 'lines'], coffee: ['#5a3018', 5, 240], toner: ['#2b2733', 22, 255], staples: ['#aeb8c0', 80, 255], air: ['#ffd9b0', 10, 46], policy: ['#7b6aa8', 6, 235],
  glass: ['#a5dccb', 6, 135, 'shine'], steam: ['#f3f8fa', 8, 95], smoke: ['#55565c', 14, 90], ash: ['#8d8a88', 34, 255], plant: ['#4f9a3a', 40, 255], flower: ['#ee6f9c', 30, 255], ink: ['#232a78', 5, 240], pulp: ['#cfc4a4', 22, 255], card: ['#b98a55', 10, 255, 'lines'],
  report: ['#fffbea', 6, 255, 'lines'], tape: ['#c8322e', 12, 255, 'stripe'], decaf: ['#9a7350', 5, 225], iced: ['#8e5f3c', 26, 240], rust: ['#a34d20', 44, 255], popcorn: ['#fff0b8', 26, 255],
};
const RGB = MATS.map((m) => { const h = LOOK[m.id]?.[0] || '#000000'; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }), VAR = MATS.map((m) => LOOK[m.id]?.[1] || 0), ALPHA = MATS.map((m) => LOOK[m.id]?.[2] || 0), STYLE = MATS.map((m) => LOOK[m.id]?.[3] || ''), LIQUID = MATS.map((m) => m.kind === 'l'), GAS = MATS.map((m) => m.kind === 'g');
const PETAL = [[238, 104, 150], [250, 200, 70], [214, 120, 226], [250, 244, 236]], SUB = [9, -7, -4, 6];
export function painter() { // draws the cells into a small picture, two pixels per cell, which is then stretched smoothly
  const pic = document.createElement('canvas'); pic.width = GW * 2; pic.height = GH * 2; const pc = pic.getContext('2d'), img = pc.createImageData(GW * 2, GH * 2), d = img.data, flame = document.createElement('canvas'); flame.width = GW; flame.height = GH; const fc = flame.getContext('2d'), fi = fc.createImageData(GW, GH), fd = fi.data, soft = document.createElement('canvas'); soft.width = 24; soft.height = 18; const sc = soft.getContext('2d'), glow = new Float32Array(N), aim = new Float32Array(N); let lit = false;
  const cells = (s) => {
    const m = s.m, tint = s.tint; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x, k = m[i], o = (y * GW * 4 + x * 2) * 4; if (!ALPHA[k]) { for (const q of [o, o + GW * 8]) d[q + 3] = d[q + 7] = 0; continue; }
      const up = y ? m[i - GW] : 0, le = x ? m[i - 1] : k, dn = y < GH - 1 ? m[i + GW] : k, ri = x < GW - 1 ? m[i + 1] : k, st = STYLE[k], c = k === ID.flower ? PETAL[tint[i] & 3] : RGB[k]; let v = GAS[k] ? 0 : ((tint[i] / 255) - 0.5) * VAR[k] * 1.6; if (LIQUID[k]) v = up !== k && (!up || GAS[up]) ? 46 : -((y / GH) * 16);
      for (let n = 0; n < 4; n++) { let w = v; if (!GAS[k] && !LIQUID[k]) { w += SUB[(n + tint[i]) & 3] * (VAR[k] > 12 ? 1 : 0.4); if (n < 2 && up !== k) w += 22; if (!(n & 1) && le !== k) w += 12; if (n > 1 && dn !== k) w -= 26; if (n & 1 && ri !== k) w -= 16; if (st === 'lines' && n > 1 && y % 2 && ((x * 7 + y * 3) % 11) > 2) w -= k === ID.report ? 80 : 26; if (st === 'stripe' && (x + y) % 5 === 0) w += 70; if (st === 'shine' && (x - y + 900) % 13 < 2) w += 34; }
        const q = o + (n & 1) * 4 + (n > 1 ? GW * 8 : 0); d[q] = c[0] + w; d[q + 1] = c[1] + w; d[q + 2] = c[2] + w; d[q + 3] = ALPHA[k]; }
    } pc.putImageData(img, 0, 0);
  };
  // Flames grow and fade slowly: brightness is eased, never switched, so nothing flashes.
  const flames = (s, dt, t, calm) => {
    if (!lit && !s.count[ID.fire]) return; const m = s.m, up = 1 - Math.exp(-dt * (calm ? 2 : 4)), down = 1 - Math.exp(-dt * (calm ? 1.2 : 2)), F = ID.fire; let any = 0;
    for (let y = GH - 1; y >= 0; y--) for (let x = 0; x < GW; x++) { const i = y * GW + x, k = m[i]; let a = k === F ? 1 : 0; if (!a && y < GH - 1 && (!k || GAS[k])) { const lean = calm ? 0 : Math.sin(t * 0.8 + x * 0.35 + y * 0.12) > 0.3 ? 1 : 0; a = Math.max(0, aim[i + GW + (x + lean < GW ? lean : 0)] - 0.085 - 0.05 * ((x * 13 + 5) % 7) / 7); } aim[i] = a; const g = glow[i] += (a - glow[i]) * (a > glow[i] ? up : down); any += g; const q = i * 4; if (g < 0.02) { fd[q + 3] = 0; continue; } fd[q] = 255; fd[q + 1] = 60 + 175 * g; fd[q + 2] = 20 + 110 * g * g; fd[q + 3] = Math.min(235, 330 * g); }
    lit = any > 0.5; if (!lit) glow.fill(0); fc.putImageData(fi, 0, 0);
  };
  return { busy: () => lit, update(s, dt, t, calm, moved) { if (moved) cells(s); flames(s, dt, t, calm); },
    draw(c) { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(pic, 0, 0, W, H); if (!lit) return; c.drawImage(flame, 0, 0, W, H); sc.clearRect(0, 0, 24, 18); sc.drawImage(flame, 0, 0, 24, 18); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3; c.drawImage(soft, 0, 0, W, H); c.restore(); } };
}
const kept = {}, lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
export function room(c) { // the office behind the tank, kept dim so dark and pale things both show
  c.drawImage(kept.room ||= layer(W, H, (g) => {
    g.fillStyle = lin(g, 0, 0, 0, H, '#7e9a98', '#5d7b7c', '#40595c'); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,240,205,.16)'; g.beginPath(); g.moveTo(90, 0); g.lineTo(330, 0); g.lineTo(560, H); g.lineTo(180, H); g.fill();
    g.globalAlpha = 0.5; rr(g, 34, 176, 250, 12, 3, '#5d4630'); [['#7c4a3e', 92], ['#4a6a7c', 104], ['#7c6a3e', 84], ['#50704e', 98], ['#6a4a6e', 90]].forEach(([k, h], i) => { rr(g, 52 + i * 36, 176 - h, 31, h, 3, lin(g, 52 + i * 36, 0, 83 + i * 36, 0, shade(k, 0.2), k, shade(k, -0.35))); rr(g, 59 + i * 36, 176 - h + 16, 17, 26, 2, '#e8dfc8'); });
    rr(g, 470, 60, 196, 132, 6, '#4b3a28'); rr(g, 480, 70, 176, 112, 3, lin(g, 480, 70, 656, 182, '#d8d2bd', '#b5ae97')); g.strokeStyle = '#8d4a3c'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (const [x, y] of [[496, 96], [530, 108], [556, 102], [592, 138], [638, 166]]) g.lineTo(x, y); g.stroke();
    g.globalAlpha = 0.8; g.drawImage(wood(W, 90, 5, '#6d4a30'), 0, 470); g.fillStyle = lin(g, 0, 440, 0, 480, 'rgba(0,0,0,0)', 'rgba(10,20,22,.45)'); g.fillRect(0, 430, W, 45); g.globalAlpha = 1; g.fillStyle = 'rgba(38,62,66,.2)'; g.fillRect(0, 0, W, H); grain(g, W, H, 3, 7);
  }), 0, 0);
}
export function front(c) { // the glass itself
  c.drawImage(kept.front ||= layer(W, H, (g) => {
    g.fillStyle = lin(g, 0, 0, 34, 0, 'rgba(225,250,250,.5)', 'rgba(225,250,250,.08)', 'rgba(225,250,250,0)'); g.fillRect(0, 0, 34, H); g.fillStyle = lin(g, W, 0, W - 34, 0, 'rgba(10,30,34,.45)', 'rgba(10,30,34,.08)', 'rgba(10,30,34,0)'); g.fillRect(W - 34, 0, 34, H); g.fillStyle = lin(g, 0, H, 0, H - 26, 'rgba(8,24,28,.5)', 'rgba(8,24,28,0)'); g.fillRect(0, H - 26, W, 26);
    g.fillStyle = 'rgba(255,255,255,.055)'; for (const [x, w] of [[120, 70], [214, 22], [520, 46]]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w - 150, H); g.lineTo(x - 150, H); g.fill(); }
    g.strokeStyle = 'rgba(240,252,250,.5)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(W - 14, H - i * 90); g.lineTo(W - (i % 2 ? 34 : 50), H - i * 90); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(9, 20, 4, H - 60);
  }), 0, 0);
}
export function ring(c, x, y, r, on) { c.lineWidth = 3; c.setLineDash([9, 7]); for (const [q, o] of [['rgba(10,25,28,.6)', 1.5], [on ? '#ffe08a' : 'rgba(255,255,255,.85)', 0]]) { c.strokeStyle = q; c.beginPath(); c.arc(x + o, y + o, r, 0, 7); c.stroke(); } c.setLineDash([]); }
export function swatch(c, k, w, h) { const rgb = k === ID.fire ? [255, 150, 40] : RGB[k]; for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { const n = ((x * 31 + y * 57 + x * y * 7) % 17) / 17 - 0.5, v = n * Math.max(14, VAR[k]) * 1.3 + 24 - (y / h) * 44; c.fillStyle = k === ID.fire ? `rgb(255,${Math.round(70 + 160 * y / h + n * 30)},${Math.round(20 + 60 * y / h)})` : `rgb(${rgb.map((q) => Math.max(0, Math.min(255, Math.round(q + v)))).join()})`; c.fillRect(x, y, 3, 3); } }
