import { layer, grain, wood, vignette } from '../../shared/art.js';
import { SIZE, REACH, LIMIT } from './logic.js';
import { drawItem } from './items.js';
export const PIVOT = { x: SIZE / 2, y: 540 }, THICK = 24, RAIL = 34, HANG = 74;
const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };
const BRASS = [[0, '#fff0bd'], [0.3, '#dcae58'], [0.65, '#a8742a'], [1, '#5f3d10']];

export function backdrop() {
  return layer(SIZE * 2, SIZE * 2, (c) => {
    c.scale(2, 2);
    c.fillStyle = '#9fb3a6'; c.fillRect(0, 0, SIZE, SIZE);
    for (let x = -10; x < SIZE; x += 72) { // striped wallpaper with a small sprig
      c.fillStyle = 'rgba(60,95,86,.2)'; c.fillRect(x, 0, 36, SIZE);
      for (let y = 30 + ((x / 72) % 2) * 45; y < 620; y += 90) { c.save(); c.translate(x + 18, y); c.fillStyle = 'rgba(240,244,225,.34)'; for (const a of [-0.9, 0, 0.9]) { c.save(); c.rotate(a); c.beginPath(); c.ellipse(0, -10, 3.4, 9, 0, 0, 7); c.fill(); c.restore(); } c.strokeStyle = 'rgba(240,244,225,.34)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 13); c.stroke(); c.restore(); }
    }
    c.save(); c.transform(1, 0.14, -0.32, 1, 215, 70); // window light on the wall
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(255,240,200,.085)'; c.fillRect(i * 168 - k * 2, j * 136 - k * 2, 150 + k * 4, 118 + k * 4); }
    c.restore();
    grain(c, SIZE * 2, SIZE * 2, 9, 11);
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.shadowOffsetY = -8; c.drawImage(wood(SIZE, 110, 14, '#5c3820'), 0, 640, SIZE, 110); c.restore(); // table
    c.fillStyle = lin(c, 0, 640, 0, 720, [[0, 'rgba(255,225,180,.3)'], [0.12, 'rgba(255,225,180,0)'], [1, 'rgba(0,0,0,.45)']]); c.fillRect(0, 640, SIZE, 80);
    vignette(c, SIZE, SIZE, 0.45);
    rail(c); stand(c);
  });
}
function rail(c) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10; c.shadowOffsetX = 8; c.shadowOffsetY = 18;
  c.fillStyle = lin(c, 0, RAIL - 7, 0, RAIL + 7, [[0, '#8a5c18'], [0.25, '#fff0bd'], [0.5, '#cf9a3e'], [1, '#5f3d10']]); c.fillRect(0, RAIL - 7, SIZE, 14); c.restore();
}
function stand(c) {
  const { x, y } = PIVOT;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetX = 14; c.shadowOffsetY = 10;
  c.fillStyle = '#2b1a0e'; c.beginPath(); c.roundRect(x - 120, 644, 240, 22, 8); c.fill(); c.restore();
  c.fillStyle = lin(c, 0, 642, 0, 666, [[0, '#9a653a'], [0.3, '#6b4022'], [1, '#331c0c']]); c.beginPath(); c.roundRect(x - 120, 642, 240, 22, 8); c.fill();
  // The dial: cream enamel in a brass frame, with striped danger zones past the limit.
  const wedge = (r) => { c.beginPath(); c.moveTo(x, y + 2); c.arc(x, y, r, 0.2 * Math.PI, 0.8 * Math.PI); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetX = 8; c.shadowOffsetY = 10; wedge(110); c.fillStyle = lin(c, x - 80, y, x + 80, y + 100, BRASS); c.fill(); c.restore();
  wedge(101); c.fillStyle = lin(c, x - 70, y, x + 70, y + 100, [[0, '#fffaf0'], [1, '#d9ccb0']]); c.fill();
  const turn = (deg) => (90 + deg) * Math.PI / 180, L = LIMIT * 2; // the needle is geared 2:1 so small leans are easy to see
  for (const s of [-1, 1]) {
    c.save(); c.beginPath(); c.arc(x, y, 98, Math.min(turn(s * L), turn(s * 52)), Math.max(turn(s * L), turn(s * 52))); c.arc(x, y, 70, Math.max(turn(s * L), turn(s * 52)), Math.min(turn(s * L), turn(s * 52)), true); c.closePath(); c.clip();
    c.fillStyle = '#c33a26'; c.fillRect(x - 110, y, 220, 110); c.strokeStyle = '#fff1dc'; c.lineWidth = 5; for (let k = -120; k < 220; k += 15) { c.beginPath(); c.moveTo(x - 110 + k, y + 110); c.lineTo(x - 50 + k, y); c.stroke(); } c.restore();
  }
  for (let d = -LIMIT; d <= LIMIT; d += 4) { const a = turn(d * 2), r = d % 8 ? 86 : 78; c.strokeStyle = '#3a2716'; c.lineWidth = d ? 2.4 : 4; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * 96, y + Math.sin(a) * 96); c.stroke(); }
}
export function needle(c, lean) {
  c.save(); c.translate(PIVOT.x, PIVOT.y); c.rotate(-lean * 2 * Math.PI / 180);
  c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 4; c.shadowOffsetX = 3; c.shadowOffsetY = 4;
  c.fillStyle = '#9c2417'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, 92); c.lineTo(6, 0); c.fill(); c.restore();
}
export function shelfSprite() {
  const w = REACH * 2 + 24;
  return layer(w * 2, 56 * 2, (c) => {
    c.scale(2, 2); c.translate(0, 8);
    c.beginPath(); c.roundRect(0, 0, w, THICK, 6); c.save(); c.clip();
    c.drawImage(wood(w, 60, 33, '#925b31'), 0, -20);
    c.fillStyle = lin(c, 0, 0, 0, THICK, [[0, 'rgba(255,238,200,.75)'], [0.16, 'rgba(255,235,200,.18)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(25,8,0,.6)']]); c.fillRect(0, 0, w, THICK); c.restore();
    for (const s of [0, w - 20]) { c.fillStyle = lin(c, 0, -2, 0, THICK + 2, BRASS); c.beginPath(); c.roundRect(s, -2, 20, THICK + 4, 5); c.fill(); c.strokeStyle = 'rgba(60,35,5,.6)'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#6e4814'; c.beginPath(); c.arc(s + 10, THICK / 2, 3.4, 0, 7); c.fill(); }
  });
}
// Everything after this call is drawn in shelf space: x along the shelf, y = 0 on its top.
export function onShelf(c, lean) { c.translate(PIVOT.x, PIVOT.y); c.rotate(lean * Math.PI / 180); c.translate(0, -THICK); }
export function shelf(c, sprite, lean) {
  // Only the shadow lands on the wall: the shape that casts it is drawn off the canvas.
  const k = c.getTransform().a; c.save(); c.translate(0, -2000); onShelf(c, lean); c.shadowColor = 'rgba(16,30,28,.5)'; c.shadowBlur = 26 * k; c.shadowOffsetX = 26 * k; c.shadowOffsetY = 2044 * k; c.fillRect(-REACH, 0, REACH * 2, THICK); c.restore();
  c.save(); onShelf(c, lean); c.drawImage(sprite, -REACH - 12, -8, REACH * 2 + 24, 56); c.restore();
  const { x, y } = PIVOT, g = c.createRadialGradient(x - 5, y - 6, 1, x, y, 17); BRASS.forEach(([o, s]) => g.addColorStop(o, s));
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 6; c.shadowOffsetY = 3; c.fillStyle = g; c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); c.restore();
  c.strokeStyle = '#5a3a0e'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 8, y + 5); c.lineTo(x + 8, y - 5); c.stroke();
}
export function contact(c, w) {
  const g = c.createRadialGradient(0, 0, 2, 0, 0, w * 0.6); g.addColorStop(0, 'rgba(20,8,0,.6)'); g.addColorStop(1, 'rgba(20,8,0,0)');
  c.save(); c.translate(5, 1); c.scale(1, 0.1); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 0.6, 0, 7); c.fill(); c.restore();
}
// Paper weight tag. The next object to leave gets a red-edged tag with an arrow.
export function tag(c, y, kg, leaving, pop = 1) {
  c.save(); c.translate(0, y); c.rotate(-0.05); c.scale(pop, pop);
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 5; c.shadowOffsetX = 2; c.shadowOffsetY = 3;
  c.fillStyle = leaving ? '#b52e1c' : '#8b6a3c'; c.beginPath(); c.roundRect(-19, -20, 38, 40, 6); c.fill(); c.shadowColor = 'transparent';
  c.fillStyle = lin(c, -16, -17, 16, 17, [[0, '#fffdf3'], [1, '#ecdcb8']]); c.beginPath(); c.roundRect(-16, -17, 32, 34, 4); c.fill();
  if (leaving) { c.fillStyle = '#b52e1c'; c.strokeStyle = '#fff6e4'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -45); c.lineTo(15, -27); c.lineTo(-15, -27); c.closePath(); c.stroke(); c.fill(); }
  c.fillStyle = '#2b1a0c'; c.font = '800 36px ui-rounded,system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(kg, 0, 2); c.restore();
}
export function hook(c, x, y) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.shadowOffsetX = 6; c.shadowOffsetY = 10;
  c.strokeStyle = '#e9dcc0'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, RAIL); c.lineTo(x, y); c.stroke();
  c.fillStyle = lin(c, 0, RAIL - 16, 0, RAIL + 16, [[0, '#8f9aa1'], [0.3, '#f4f8fa'], [1, '#4b555c']]); c.beginPath(); c.roundRect(x - 28, RAIL - 15, 56, 30, 9); c.fill(); c.restore();
  for (const s of [-15, 15]) { c.fillStyle = '#39434a'; c.beginPath(); c.arc(x + s, RAIL, 5, 0, 7); c.fill(); }
  c.fillStyle = lin(c, x - 24, y - 8, x + 24, y + 6, BRASS); c.beginPath(); c.roundRect(x - 24, y - 7, 48, 10, 5); c.fill();
}
// Where the held object will land: a pale copy of it, or a red cross if the pile is too tall.
export function ghost(c, s, ok) {
  c.save(); c.translate(s.u, -s.y);
  if (ok) { c.globalAlpha = 0.58; drawItem(c, s); c.globalAlpha = 1; }
  c.strokeStyle = ok ? '#fffdf0' : '#c33a26'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath();
  const x = s.w / 2 + 3, h = s.h + 3;
  for (const a of [-1, 1]) { c.moveTo(a * x, -h + 14); c.lineTo(a * x, -h); c.lineTo(a * (x - 14), -h); c.moveTo(a * x, -18); c.lineTo(a * x, -4); c.lineTo(a * (x - 14), -4); }
  if (!ok) { c.moveTo(-18, -h / 2 - 18); c.lineTo(18, -h / 2 + 18); c.moveTo(18, -h / 2 - 18); c.lineTo(-18, -h / 2 + 18); }
  c.stroke(); c.restore();
}
export function plate(c, text) {
  c.save(); c.font = '800 36px ui-rounded,system-ui,sans-serif'; const w = Math.min(690, c.measureText(text).width + 44);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 10; c.shadowOffsetY = 5; c.fillStyle = lin(c, 0, 668, 0, 714, [[0, '#f8e2a8'], [0.5, '#d6a64e'], [1, '#ad7a2b']]); c.beginPath(); c.roundRect(SIZE / 2 - w / 2, 667, w, 48, 8); c.fill(); c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(90,55,10,.6)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(SIZE / 2 - w / 2 + 4, 671, w - 8, 40, 5); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,248,215,.8)'; c.fillText(text, SIZE / 2, 693.500, w - 24); c.fillStyle = '#301c06'; c.fillText(text, SIZE / 2, 692, w - 24); c.restore();
}
