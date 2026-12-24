// The objects. Each is drawn standing on y = 0, centred on x = 0, lit from the top-left.
import { layer, shade } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';

const lin = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };
const rad = (c, x, y, r0, X, Y, R, stops) => { const g = c.createRadialGradient(x, y, r0, X, Y, R); stops.forEach(([o, s]) => g.addColorStop(o, s)); return g; };
// Fills an SVG path as a rounded solid: lit left side, dark right side, a little bounce light on the far edge.
function solid(c, d, hex, x0, x1, y0, y1, shine = 0.35) {
  const p = new Path2D(d);
  c.fillStyle = lin(c, x0, 0, x1, 0, [[0, shade(hex, -0.12)], [0.24, shade(hex, shine)], [0.52, hex], [0.88, shade(hex, -0.5)], [1, shade(hex, -0.32)]]); c.fill(p);
  c.fillStyle = lin(c, 0, y0, 0, y1, [[0, 'rgba(255,250,225,.32)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(15,8,20,.42)']]); c.fill(p);
  c.strokeStyle = 'rgba(20,10,10,.35)'; c.lineWidth = 1; c.stroke(p);
  return p;
}
function clipped(c, p, draw) { c.save(); c.clip(p); draw(); c.restore(); }
const line = (c, d, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const glint = (c, x, y, a, b, t = 0, o = 0.75) => { c.fillStyle = `rgba(255,255,255,${o})`; c.beginPath(); c.ellipse(x, y, a, b, t, 0, 7); c.fill(); };
const speckle = (c, seed, n, x0, x1, y0, y1, s, r1 = 1.4) => { const r = rng(seed); c.fillStyle = s; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(r.range(x0, x1), r.range(y0, y1), r.range(0.4, r1), 0, 7); c.fill(); } };

const DRAW = {
  anvil(c) {
    const p = solid(c, 'M-54-54Q-38-61-20-62H48Q51-62 51-59V-45Q51-42 47-42H28Q13-37 14-23Q16-13 33-11Q37-10 37-6V0H-37V-6Q-37-10-33-11Q-15-13-13-23Q-12-37-27-42Q-45-46-54-54Z', '#59646d', -54, 54, -62, 0, 0.3);
    clipped(c, p, () => {
      speckle(c, 3, 170, -54, 54, -62, 0, 'rgba(0,0,0,.2)'); speckle(c, 4, 60, -54, 54, -62, 0, 'rgba(255,220,190,.22)');
      c.fillStyle = lin(c, 0, -62, 0, -50, [[0, '#dfe9ee'], [0.6, 'rgba(190,205,214,.5)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(-60, -63, 112, 13);
      line(c, 'M-22-62V-44', 'rgba(0,0,0,.35)', 1.5); line(c, 'M-36-1.5H36', 'rgba(0,0,0,.4)', 3);
      c.fillStyle = '#171b1f'; c.fillRect(36, -61, 7, 5);
    });
    line(c, 'M-34-10Q-14-13-12-24', 'rgba(235,245,250,.35)', 1.6);
  },
  feather(c) {
    const r = rng(9), at = (t) => { const x = -50 + 101 * t; return [x, -4 - 22 * t * t - 3 * Math.sin(t * 3)]; };
    for (const [side, tone] of [[1, -0.18], [-1, 0.1]]) for (let i = 0; i < 74; i++) {
      const t = 0.2 + 0.8 * i / 74, [x, y] = at(t), L = 17 * Math.sin(Math.min(1, (t - 0.17) / 0.8) * Math.PI * 0.93) + 2, gap = r() < 0.05 ? 0.6 : 1;
      c.strokeStyle = shade(i % 9 < 2 ? '#7c9dba' : '#e4ecf2', tone + r.range(-0.06, 0.06)); c.lineWidth = 2.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + side * L * 0.6, x + 13, Math.min(-1, y + side * L * gap)); c.stroke();
    }
    c.beginPath(); for (let t = 0; t <= 1; t += 0.05) { const [x, y] = at(t); t ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.strokeStyle = '#a58e6a'; c.lineWidth = 3; c.stroke(); c.strokeStyle = '#fffaf0'; c.lineWidth = 1.2; c.stroke();
  },
  teapot(c) {
    line(c, 'M-27-50C-56-60-58-18-25-17', '#1d4a66', 9); line(c, 'M-28-52C-53-59-55-22-30-19', '#5d9cbd', 3);
    solid(c, 'M22-22C40-24 34-50 51-56L44-62C30-58 30-46 22-42Z', '#2f7196', 20, 52, -60, -20);
    c.fillStyle = '#0e2735'; c.beginPath(); c.ellipse(47.5, -59, 4.6, 2.4, 0.7, 0, 7); c.fill();
    const p = solid(c, 'M-15-3Q-35-13-35-33Q-34-55-14-59H14Q34-55 35-33Q35-13 15-3Z', '#2f7196', -36, 36, -60, 0, 0.45);
    clipped(c, p, () => {
      c.fillStyle = 'rgba(250,240,215,.88)'; c.beginPath(); c.ellipse(0, -31, 46, 9, 0, 0, 7); c.fill();
      for (let i = -3; i < 4; i++) { const x = i * 11; c.fillStyle = '#c65a3c'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 2.6, -31 + Math.sin(k * 1.257) * 2.6 + 6 - Math.abs(i) * 0.9, 1.9, 0, 7); c.fill(); } c.fillStyle = '#f2c14e'; c.beginPath(); c.arc(x, -25 - Math.abs(i) * 0.9, 1.5, 0, 7); c.fill(); }
      c.fillStyle = lin(c, -36, 0, 36, 0, [[0, 'rgba(0,0,0,.1)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(5,15,30,.55)']]); c.fillRect(-40, -62, 80, 62);
    });
    solid(c, 'M-17-3H17Q19 0 14 0H-14Q-19 0-17-3Z', '#27607f', -18, 18, -4, 0);
    solid(c, 'M-17-58Q-14-67 0-67Q14-67 17-58Q0-54-17-58Z', '#2f7196', -18, 18, -67, -55, 0.4);
    c.fillStyle = rad(c, -2, -72, 0, 0, -70, 6, [[0, '#ffe9b0'], [0.5, '#d19b3b'], [1, '#704b12']]); c.beginPath(); c.arc(0, -69.5, 5, 0, 7); c.fill();
    glint(c, -18, -46, 4, 8, 0.5); glint(c, -13, -57.5, 6, 1.6, -0.1, 0.4);
  },
  cactus(c) {
    const green = '#4f8f4c', parts = ['M-24-62Q-24-76-18-76Q-11-76-11-64V-56H-4V-46H-13Q-24-47-24-58Z', 'M23-72Q23-86 17-86Q11-86 11-74V-64H4V-54H13Q23-55 23-66Z', 'M-12-34V-88Q-12-103 0-103Q12-103 12-88V-34Z'];
    for (const [i, d] of parts.entries()) {
      const p = solid(c, d, green, i === 0 ? -24 : i === 1 ? 5 : -12, i === 0 ? -6 : i === 1 ? 23 : 12, -103, -34, 0.4);
      clipped(c, p, () => { for (const x of [-18, -7, -2.5, 2.5, 7, 17]) line(c, `M${x}-104V-30`, 'rgba(15,50,20,.4)', 1.3); });
    }
    const r = rng(6); for (let i = 0; i < 44; i++) { const [x0, x1, y0, y1] = i < 24 ? [-11, 11, -98, -42] : i < 34 ? [-23, -13, -72, -50] : [13, 22, -82, -58]; const x = r.range(x0, x1), y = r.range(y0, y1); line(c, `M${x} ${y}l-3-2.5M${x} ${y}l3-2.5`, 'rgba(255,250,215,.85)', 0.8); }
    for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#e35d8c' : '#f58bb0'; c.beginPath(); c.ellipse(4 + Math.cos(k * 0.9) * 4.5, -99 + Math.sin(k * 0.9) * 3.5, 4.4, 2.6, k * 0.9, 0, 7); c.fill(); } glint(c, 4, -99, 1.8, 1.8, 0, 0.9);
    const p = solid(c, 'M-25-31H25L18 0H-18Z', '#c0673a', -25, 25, -31, 0); clipped(c, p, () => { speckle(c, 7, 70, -25, 25, -31, 0, 'rgba(90,30,10,.25)'); c.fillStyle = 'rgba(50,15,5,.35)'; c.fillRect(-30, -31, 60, 5); });
    solid(c, 'M-30-42Q-30-43-28-43H28Q30-43 30-42L28-29H-28Z', '#cd7445', -30, 30, -43, -29);
    c.fillStyle = '#4a2f1d'; c.beginPath(); c.ellipse(0, -42, 26, 2.6, 0, 0, 7); c.fill();
  },
  boot(c) {
    const p = solid(c, 'M-36-86Q-14-90 5-85Q3-62 6-48Q12-37 28-33Q43-28 43-12V-8H-39Q-41-30-37-48Q-33-66-36-86Z', '#8a5230', -40, 43, -88, -8, 0.32);
    clipped(c, p, () => {
      speckle(c, 11, 110, -40, 44, -88, -8, 'rgba(45,18,5,.13)', 1.1);
      line(c, 'M-41-32Q-26-36-14-24T-10-8', 'rgba(40,15,5,.45)', 1.8); line(c, 'M-39-31Q-25-33.500-15.500-23.500', 'rgba(255,220,170,.35)', 1);
      line(c, 'M17-34Q20-22 14-8', 'rgba(40,15,5,.4)', 1.6);
      for (const [x, y] of [[-27, -52], [-24, -60], [-28, -44]]) line(c, `M${x} ${y}q9 4 17 0`, 'rgba(40,15,5,.28)', 2.4);
      line(c, 'M-36-80Q-14-84 5-79', 'rgba(255,215,160,.5)', 1.2);
    });
    for (let i = 0; i < 5; i++) { const y = -76 + i * 9.5, x = -1 + (i > 2 ? (i - 2) * 5 : 0); line(c, `M${x - 11} ${y + 2}L${x + 4} ${y - 1}`, '#2f1c10', 3.6); line(c, `M${x - 11} ${y + 1.500}L${x + 4} ${y - 1.500}`, '#e8d6b0', 2); c.fillStyle = '#d9ab55'; c.beginPath(); c.arc(x - 12, y + 2, 2.2, 0, 7); c.fill(); }
    c.fillStyle = '#2a150a'; c.beginPath(); c.ellipse(-15.5, -86, 20, 2.6, -0.02, 0, 7); c.fill();
    solid(c, 'M-41-9H44Q46-9 45-4L44 0H-9L-12-3H-20L-21 0H-40Q-42-4-41-9Z', '#3a2719', -41, 45, -9, 0, 0.2);
    line(c, 'M-39-7.500H42', 'rgba(235,205,150,.7)', 0.9); glint(c, 27, -26, 7, 2.6, 0.35, 0.45);
  },
  pumpkin(c) {
    const lobe = (x, rx, ry, d) => { c.fillStyle = rad(c, x - rx * 0.4, -36 - ry * 0.5, 1, x, -35, ry * 1.12, [[0, shade('#f0892b', 0.35 - d)], [0.4, shade('#e57a1f', -d)], [0.85, shade('#a94a0f', -d)], [1, shade('#7c330b', -d)]]); c.beginPath(); c.ellipse(x, -34.500, rx, ry, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,30,0,.4)'; c.lineWidth = 1; c.stroke(); };
    lobe(-31, 17, 29, 0.02); lobe(31, 17, 29, 0.32); lobe(-18, 17, 32, 0); lobe(18, 17, 32, 0.18); lobe(0, 15, 34, 0.04);
    speckle(c, 13, 50, -36, 30, -58, -10, 'rgba(255,225,160,.3)', 1.1);
    c.fillStyle = 'rgba(70,25,0,.45)'; c.beginPath(); c.ellipse(0, -65, 15, 4, 0, 0, 7); c.fill();
    solid(c, 'M-8-63Q-3-68-5-78L5-80Q6-70 10-63Q0-60-8-63Z', '#71803c', -8, 10, -80, -62);
    line(c, 'M-1-64Q0-70 0-78', 'rgba(30,40,10,.5)', 1.2); line(c, 'M7-66Q22-76 27-66T38-66', '#5f7a35', 2.2);
    glint(c, -25, -50, 3.5, 8, 0.4, 0.5); glint(c, -6, -54, 2.4, 7, 0.1, 0.4);
  },
  case(c) {
    const d = 'M-60 0Q-74 0-74-14V-38Q-74-53-60-53H-36Q-18-53-2-41Q8-34 24-34H64Q74-34 74-24V-10Q74 0 64 0Z', p = solid(c, d, '#3b3f55', -74, 74, -53, 0, 0.26);
    clipped(c, p, () => { speckle(c, 17, 420, -74, 74, -53, 0, 'rgba(255,255,255,.09)', 0.9); speckle(c, 18, 300, -74, 74, -53, 0, 'rgba(0,0,0,.25)', 1); line(c, 'M-76-19H76', 'rgba(0,0,0,.6)', 3); line(c, 'M-76-17.500H76', 'rgba(230,235,255,.3)', 1); });
    c.save(); c.setLineDash([3, 2.6]); line(c, 'M-60-3Q-71-3-71-14V-38Q-71-50-60-50H-36Q-19-50-4-39Q7-31 24-31H63Q71-31 71-24V-10Q71-3 64-3Z', 'rgba(238,205,140,.75)', 1); c.restore();
    line(c, 'M-24-15Q-24-6-15-6H7Q16-6 16-15', '#1a120c', 6); line(c, 'M-23-14Q-23-7-15-7H7Q15-7 15-14', '#8d5a34', 2.6);
    for (const x of [-52, -24, 16, 50]) { c.fillStyle = lin(c, x - 5, -24, x + 5, -12, [[0, '#fff0bd'], [0.5, '#cf9a3e'], [1, '#6e4814']]); c.beginPath(); c.roundRect(x - 5, -24, 10, 11, 2); c.fill(); c.strokeStyle = '#4c310c'; c.lineWidth = 0.8; c.stroke(); }
    for (const q of ['M-74-40V-38Q-74-53-60-53H-57Q-64-44-74-40Z', 'M74-22V-24Q74-34 64-34H62Q66-26 74-22Z', 'M-74-12Q-74 0-60 0Q-64-9-74-12Z', 'M74-11V-10Q74 0 64 0Q66-7 74-11Z']) solid(c, q, '#c9953c', -74, 74, -53, 0, 0.5);
  },
  bowl(c) {
    const ball = new Path2D('M-24-73Q-43-60-43-38Q-42-12-18-1H18Q42-12 43-38Q43-60 24-73Z');
    c.fillStyle = 'rgba(205,232,238,.42)'; c.fill(ball);
    clipped(c, ball, () => {
      c.fillStyle = lin(c, -40, -56, 40, 0, [[0, 'rgba(150,220,232,.8)'], [0.6, 'rgba(70,160,185,.8)'], [1, 'rgba(25,90,120,.9)']]); c.fillRect(-46, -56, 92, 58);
      const r = rng(23); for (let i = 0; i < 90; i++) { const x = r.range(-34, 34), y = r.range(-11, -1) - (1 - Math.abs(x) / 34) * 3; c.fillStyle = shade(r.pick(['#d8c39a', '#b98d5a', '#e9e2d0', '#8d7a66']), r.range(-0.2, 0.2)); c.beginPath(); c.ellipse(x, y, r.range(2, 4), r.range(1.6, 2.8), 0, 0, 7); c.fill(); }
      line(c, 'M23-9Q17-22 24-32T20-48', '#2f8a56', 3); line(c, 'M28-9Q32-20 27-28', '#4fae6e', 2.4);
    });
    c.fillStyle = lin(c, 0, -42, 0, -22, [[0, '#ffc15c'], [0.5, '#f0762a'], [1, '#b8420f']]); c.fill(new Path2D('M-23-32Q-14-43 0-40Q6-38 9-33L22-41Q18-32 22-23L9-30Q4-24-6-23.500Q-17-23-23-32Z')); c.fill(new Path2D('M-9-40Q-2-49 4-46Q1-42 3-38Z'));
    line(c, 'M-8-36Q-5-32-8-27', 'rgba(140,50,5,.6)', 1.2); c.fillStyle = '#fff'; c.beginPath(); c.arc(-15.500, -34.500, 2.6, 0, 7); c.fill(); c.fillStyle = '#17120e'; c.beginPath(); c.arc(-16, -34.500, 1.5, 0, 7); c.fill();
    for (const [x, y, q] of [[-26, -40, 1.8], [-29, -46, 2.4], [-25, -51, 1.4]]) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); }
    c.fillStyle = 'rgba(225,248,250,.6)'; c.beginPath(); c.ellipse(0, -56, 39.500, 4, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(235,250,255,.75)'; c.lineWidth = 2; c.stroke(ball); c.strokeStyle = 'rgba(20,60,80,.35)'; c.lineWidth = 0.8; c.stroke(ball);
    c.strokeStyle = 'rgba(245,253,255,.95)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -74, 25, 4.4, 0, 0, 7); c.stroke();
    glint(c, -28, -48, 3.6, 12, 0.45, 0.75); glint(c, 31, -24, 2, 8, 0.4, 0.4);
  },
  duck(c) {
    const y = '#f5c22b';
    const p = solid(c, 'M-39-34Q-41-46-35-49Q-24-36-8-36Q10-36 14-40Q36-34 37-20Q37 0 12 0H-14Q-36-2-39-34Z', y, -40, 38, -48, 0, 0.45);
    clipped(c, p, () => { c.fillStyle = 'rgba(190,90,0,.28)'; c.beginPath(); c.ellipse(2, 3, 40, 9, 0, 0, 7); c.fill(); });
    c.fillStyle = rad(c, 8, -62, 1, 15, -53, 23, [[0, '#fff3a8'], [0.4, y], [0.85, '#d08a10'], [1, '#e0a52a']]); c.beginPath(); c.arc(14, -53, 20, 0, 7); c.fill();
    solid(c, 'M-24-24Q-14-32 6-27Q12-25 8-18Q-2-8-15-12Q-25-14-24-24Z', '#efb51f', -24, 10, -30, -9, 0.4); line(c, 'M-20-20Q-8-14 5-20', 'rgba(150,80,0,.4)', 1.4);
    solid(c, 'M29-57Q40-58 41-52Q41-49 30-46Q27-51 29-57Z', '#ee7a22', 28, 42, -58, -45, 0.4); line(c, 'M30-51.500L40-52', 'rgba(110,40,0,.7)', 1.2);
    c.fillStyle = '#16110c'; c.beginPath(); c.ellipse(22, -59, 3.6, 4.6, 0, 0, 7); c.fill(); glint(c, 20.800, -61, 1.3, 1.6, 0, 1); glint(c, 5, -65, 3, 6, 0.7, 0.8); glint(c, -29, -33, 2.4, 6, -0.3, 0.55);
  },
  cake(c) {
    c.fillStyle = lin(c, -46, 0, 46, 0, [[0, '#fff'], [0.5, '#dfe5e8'], [1, '#8d979d']]); c.beginPath(); c.ellipse(0, -4, 46, 4.4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(30,40,50,.35)'; c.lineWidth = 1; c.stroke();
    const p = solid(c, 'M-37-46V-8Q0 0 37-8V-46Z', '#a7683b', -37, 37, -46, -3, 0.35);
    clipped(c, p, () => { speckle(c, 31, 160, -37, 37, -46, 0, 'rgba(70,30,8,.35)', 1.5); line(c, 'M-38-24Q0-15 38-24', '#fbeecb', 5); line(c, 'M-38-21Q0-12 38-21', '#c43b4e', 2.6); c.fillStyle = lin(c, -37, 0, 37, 0, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(30,8,0,.5)']]); c.fillRect(-38, -48, 76, 50); });
    solid(c, 'M-39-48Q-39-55 0-55Q39-55 39-48V-39Q38-33 34-34Q31-35 30-39Q27-42 24-39V-33Q23-26 18-27Q14-28 14-34Q11-38 7-35V-31Q5-26 1-28Q-3-30-3-35Q-7-38-10-35V-25Q-12-19-16-21Q-20-23-20-29V-36Q-24-40-27-37Q-29-32-33-33Q-39-34-39-41Z', '#f4a9bd', -39, 39, -56, -20, 0.6);
    c.fillStyle = rad(c, -14, -51, 2, 0, -48, 38, [[0, '#ffe9ef'], [1, '#ee9cb3']]); c.beginPath(); c.ellipse(0, -49, 38, 6.4, 0, 0, 7); c.fill();
    const r = rng(37); for (let i = 0; i < 26; i++) { const x = r.range(-32, 32), yy = -49 + r.range(-4.5, 4.5) * Math.sqrt(1 - (x / 34) ** 2); line(c, `M${x} ${yy}l${r.range(-2.500, 2.500)} ${r.range(-1, 1)}`, r.pick(['#3f8fc4', '#f2c14e', '#fffdf5', '#5aa655']), 1.5); }
    c.fillStyle = rad(c, -3, -60, 0.5, 0, -57, 9, [[0, '#ff9aa2'], [0.4, '#d3203a'], [1, '#6d0716']]); c.beginPath(); c.arc(0, -57.500, 7.500, 0, 7); c.fill(); glint(c, -2.600, -60.500, 1.8, 1.2, -0.6, 0.9); line(c, 'M1-64Q2-66 6-65.500', '#5b6b2a', 1.6);
  },
};
const PAD = 14, cache = new Map();
export function sprite(it) {
  if (!cache.has(it.type)) cache.set(it.type, layer((it.w + PAD * 2) * 2.5, (it.h + PAD * 2) * 2.5, (c) => { c.scale(2.5, 2.5); c.translate(it.w / 2 + PAD, it.h + PAD); DRAW[it.type](c); }));
  return cache.get(it.type);
}
// Draws an object standing on the current origin.
export const drawItem = (ctx, it) => ctx.drawImage(sprite(it), -it.w / 2 - PAD, -it.h - PAD, it.w + PAD * 2, it.h + PAD * 2);
