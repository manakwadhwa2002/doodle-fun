// Pictures are built from short words: "mug teal", "house red book" (a red house with a small book in front).
import { layer, shade, grain, vignette, wood } from '../../shared/art.js';
import { rng } from '../../shared/rng.js';
export const C = { teal: '#3f9296', red: '#c8402f', blue: '#3f74ad', grey: '#8b9298', gold: '#dda233', cream: '#f0dfb8', pink: '#e08a9c', green: '#5a9a4b', brown: '#8d5a34', white: '#f6f2e8', yellow: '#f0c63c', black: '#3a3842', silver: '#c3ccd3', orange: '#e2853a', purple: '#7a55a0' };
let x; // the canvas being drawn on
const INK = '#2b2230', SKIN = '#e2ae88', TAU = Math.PI * 2;
const E = (x, y, a, b = a) => { const p = a * 0.5523, q = b * 0.5523; return `M${x - a} ${y}C${x - a} ${y - q} ${x - p} ${y - b} ${x} ${y - b}C${x + p} ${y - b} ${x + a} ${y - q} ${x + a} ${y}C${x + a} ${y + q} ${x + p} ${y + b} ${x} ${y + b}C${x - p} ${y + b} ${x - a} ${y + q} ${x - a} ${y}Z`; };
const B = (x, y, w, h) => `M${x} ${y}L${x + w} ${y}L${x + w} ${y + h}L${x} ${y + h}Z`;
const R = (x, y, w, h, r = 6) => `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const mix = (hex, k) => '#' + shade(hex, k).match(/\d+/g).map((v) => (+v).toString(16).padStart(2, '0')).join('');
// One lit solid. Paths use absolute M L Q C Z only, so number pairs give the bounding box.
function S(d, c, gloss = 0.45) {
  const p = new Path2D(d), n = d.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, m = Math.max(3, Math.min(w, h));
  x.save(); const g = x.createLinearGradient(x0, y0, x0 + w * 0.75, y0 + h); g.addColorStop(0, shade(c, 0.32)); g.addColorStop(0.45, c); g.addColorStop(1, shade(c, -0.42)); x.fillStyle = g; x.fill(p); x.clip(p);
  for (let k = 1; k < 5; k++) for (const [s, q, l] of [[-0.04 * k, 'rgba(30,10,30,.055)', 0.09], [0.025 * k, 'rgba(255,255,255,.11)', 0.05]]) { x.save(); x.translate(s * m, s * m); x.strokeStyle = q; x.lineWidth = m * l * k; x.stroke(p); x.restore(); }
  if (gloss) { const s = x.createRadialGradient(x0 + w * 0.3, y0 + h * 0.2, 0, x0 + w * 0.3, y0 + h * 0.2, m * 0.45); s.addColorStop(0, `rgba(255,255,255,${gloss})`); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(x0, y0, w, h); }
  x.restore();
}
const F = (d, c) => { x.fillStyle = c; x.fill(new Path2D(d)); }, L = (d, c, w = 2.4) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); };
const eyes = (a, b, gap, r = 2.6) => { for (const s of [-1, 1]) { F(E(a + s * gap, b, r), INK); F(E(a + s * gap - r * 0.3, b - r * 0.4, r * 0.35), '#fff'); } };
const poly = (n, a, b, r, k = 1, o = -Math.PI / 2) => Array.from({ length: k === 1 ? n : n * 2 }, (_, i) => { const t = o + i / (k === 1 ? n : n * 2) * TAU, q = i % 2 && k !== 1 ? r * k : r; return `${i ? 'L' : 'M'}${(a + Math.cos(t) * q).toFixed(1)} ${(b + Math.sin(t) * q).toFixed(1)}`; }).join('') + 'Z';
const lines = (a, b, w, n, gap = 7, c = 'rgba(70,50,50,.55)') => { for (let i = 0; i < n; i++) L(`M${a} ${b + i * gap}L${a + w * (i === n - 1 ? 0.6 : 1)} ${b + i * gap}`, c, 2); };
const wheels = (l, r = 9) => l.forEach(([a, b]) => { S(E(a, b, r), '#2c2a30'); S(E(a, b, r * 0.5), '#c9ced4', 0.8); });
const four = (c, l = 16) => { for (const a of [30, 40, 62, 72]) S(B(a - 3, 90 - l - 6, 7, l + 6), mix(c, -0.12)); };
const DRAW = {
  mug(c){ L('M68 46C88 44 88 74 66 70',mix(c,-0.15),7);S('M22 36L70 36L67 84Q46 94 25 84Z',c,0.7);S(E(46,36,24,7),mix(c,0.25));F(E(46,37,20,5),'#6e3f1d');L('M38 24C32 18 44 14 38 6M54 24C48 18 60 14 54 6','rgba(150,145,155,.5)',3);},
  cup(c){ S(E(48,84,36,7),C.white);L('M70 56C88 54 86 74 66 72',C.white,5);S('M24 50L72 50Q70 80 48 82Q26 80 24 50Z',C.white,0.8);F(E(48,51,21,5),c);L('M42 38C36 32 48 28 42 20M56 38C50 32 62 28 56 20','rgba(150,145,155,.5)',3);},
  egg(c){ S('M50 16C72 18 82 48 78 66C74 84 62 90 50 90C38 90 26 84 22 66C18 48 28 18 50 16Z',c,0.7);},
  yarn(c){ L('M66 78Q92 74 88 90',c,4);S(E(48,54,35),c);for(let i=0;i<5;i++){ L(`M${22+i*5} ${36+i*9}Q${50+i*2} ${18+i*11} ${76} ${40+i*8}`,'rgba(255,255,255,.35)',2.4);L(`M${26+i*10} 80Q${20+i*9} 50 ${44+i*8} 24`,'rgba(40,10,20,.22)',2.4);} },
  stone(c){ S('M14 74C10 54 28 34 50 32C74 30 92 52 88 72C84 90 20 92 14 74Z',c,0.6);},
  calendar(c){ S(R(16,18,68,72),C.white,0.2);S(B(16,22,68,18),c);for(const a of [32,68]) L(`M${a} 12L${a} 26`,'#777',5);for(let i=0;i<12;i++) F(B(23+(i%4)*14.5,47+(i/4|0)*13,10,9),i===5?c:'#d6cdbc');},
  bubble(c){ S('M50 16C78 16 90 30 90 46C90 64 74 76 50 76L30 90L32 73C16 69 10 58 10 46C10 30 22 16 50 16Z',c,0.7);for(const a of [32,50,68]) F(E(a,46,5),'#fff');},
  pot(c){ L('M24 46C6 46 8 74 28 72',mix(c,-0.2),6);S('M70 60L94 40L98 46L78 76Z',c);S('M22 58C22 34 78 34 78 58C82 78 70 90 50 90C30 90 18 78 22 58Z',c,0.8);S(E(50,41,20,6),mix(c,0.15));S(E(50,31,6),mix(c,-0.1));L('M94 32C88 26 100 22 94 14','rgba(150,145,155,.5)',3);},
  plate(c){ S(E(50,66,44,22),C.white,0.5);S(E(50,64,32,14),'#e4ddcd',0.2);if(c===C.white){ S(E(50,61,6,3),C.green);return;} S('M24 60C24 44 44 42 52 46C66 40 80 50 76 62C70 74 28 74 24 60Z',c);S(E(48,54,9,6),mix(c,0.35),0.8);S(E(66,62,5),C.green);},
  bag(c){ S('M22 28L78 28L82 90L18 90Z',c,0.3);F('M22 28L31 20L40 27L50 19L60 27L69 20L78 28Z',shade(c,0.35));L('M30 38L28 82M70 38L73 82','rgba(60,30,20,.2)',2);S(E(50,58,13),mix(c,-0.25));},
  cookie(c){ S(E(50,54,36),c===C.brown?'#c98f4e':c);for(const [a,b] of [[36,42],[58,36],[66,58],[44,66],[30,58],[54,52]]) S(E(a,b,4.6),'#54301a');},
  person(c){ S('M14 90C14 64 28 56 50 56C72 56 86 64 86 90Z',c);S(B(43,46,14,14),mix(SKIN,-0.1));S(E(50,34,17,19),SKIN);S('M32 34C28 6 72 6 68 34C62 22 42 22 32 34Z',c===C.silver || c===C.grey?'#d8d4cc':'#5b3a26');eyes(50,36,6.5,2.4);L('M44 44Q50 48 56 44','#93503c',2);},
  bowl(c){ S(E(50,50,40,12),mix(c,-0.35));for(let i=0;i<9;i++) S(E(22+i*7,46+(i%3)*3,7,5),mix(c,i%2?0.35:0.1));S('M10 50Q50 66 90 50Q88 88 50 90Q12 88 10 50Z',c,0.6);},
  spiral(c){ let d='M50 54';for(let t=0;t<14;t += 0.4) d += `L${(50+Math.cos(t)*t*2.5).toFixed(1)} ${(54+Math.sin(t)*t*2.4).toFixed(1)}`;L(d,mix(c,-0.35),7);},
  bird(c){ L('M44 78L42 91M54 78L56 91',C.orange,3);S('M70 56L96 46L88 68Z',mix(c,-0.15));S('M20 40C20 18 48 14 54 34C76 36 86 56 74 70C62 84 30 84 24 64C20 56 20 48 20 40Z',c);S('M20 34L6 40L20 45Z',C.orange);S('M44 48C60 44 76 52 74 64C62 70 46 64 44 48Z',mix(c,-0.22));eyes(31,34,0,3.2);if(c===C.white) S('M28 22C26 10 34 12 36 18C40 10 46 14 43 23Z',C.red);},
  clock(c){ S(E(50,52,38),c,0.7);S(E(50,52,30),'#fdf9ee',0.3);for(let i=0;i<12;i++){ const t=i*TAU/12;L(`M${50+Math.cos(t)*26} ${52+Math.sin(t)*26}L${50+Math.cos(t)*22} ${52+Math.sin(t)*22}`,INK,i%3?1.5:3);} L('M50 52L50 33M50 52L63 60',INK,4);F(E(50,52,3.4),C.red);},
  tie(c){ S('M40 10L60 10L56 26L68 74L50 92L32 74L44 26Z',c);S('M38 8L62 8L56 26L44 26Z',mix(c,-0.12));for(let i=0;i<4;i++) L(`M${42-i*2} ${44+i*11}L${58+i*2} ${36+i*11}`,'rgba(255,240,210,.6)',3);},
  phone(c){ if(c===C.red){ S('M22 58L78 58L88 90L12 90Z',c);S(E(50,74,13),C.white);F(E(50,74,5),INK);S('M8 46C8 26 30 22 50 22C70 22 92 26 92 46C92 56 74 56 72 44Q50 36 28 44C26 56 8 56 8 46Z',c,0.8);return;} S(R(28,8,44,84,8),INK,0.6);S(B(32,16,36,64),c===C.black?'#5c86a8':c,0.5);for(let i=0;i<6;i++) F(R(36+(i%3)*10.4,24+(i/3|0)*12,8,8,2),['#ffffffcc','#ffd98acc'][i%2]);F(E(50,86,2.6),'#999');},
  heap(c){ S('M6 88C12 64 28 66 34 48C42 30 60 32 66 50C74 64 88 66 94 88Q50 96 6 88Z',c,0.3);const r=rng(c);for(let i=0;i<34;i++){ const b=44+r()*42,w=(b-34)*0.8;F(E(50+r.range(-w,w),b,r.range(1,3.4),r.range(1,2.4)),shade(c,r.range(-0.4,0.4)));} },
  train(c){ S(R(14,14,72,66,14),c,0.6);S(R(22,24,24,24,4),'#cfe6ee',0.8);S(R(54,24,24,24,4),'#cfe6ee',0.8);S(B(14,54,72,7),C.cream);for(const a of [27,73]) S(E(a,70,5),'#fff3bd',1);L('M26 84L16 92M74 84L84 92M10 92L90 92','#555',4);},
  bust(c){ S(B(26,78,48,12),mix(c,-0.2));S('M24 78C26 60 38 58 50 58C62 58 74 60 76 78Z',c);S(B(42,48,16,14),c);S(E(50,34,17,20),c,0.6);S('M31 32C28 6 72 6 69 32C60 22 40 22 31 32Z',mix(c,-0.14));for(const a of [43,57]) F(E(a,35,3.4,2),shade(c,-0.4));L('M50 36L48 43L52 43M44 48L56 48',shade(c,-0.4),1.8);},
  crowd(c){ for(const [a,b,s,k] of [[24,70,0.62,-0.2],[76,70,0.62,0.2],[50,90,0.78,0]]){ x.save();x.translate(a-50*s,b-90*s+(s<0.7?8:0));x.scale(s,s);DRAW.person(mix(c,k));x.restore();} },
  paper(c){ S('M22 10L66 10L80 24L80 90L22 90Z',c===C.cream?'#fbf3dc':mix(c,c===C.white?0:0.35),0.2);F('M66 10L66 24L80 24Z','rgba(60,40,40,.25)');if(c !== C.white) S(B(30,22,28,8),c);else S(B(30,20,40,14),'#6b7680');lines(30,42,40,6);},
  loaf(c){ S('M14 48C8 30 30 22 50 24C72 22 94 30 86 48L86 84Q50 92 14 84Z',c===C.gold?'#dda55c':c,0.4);for(const a of [34,52,70]) L(`M${a-6} 34Q${a+2} 40 ${a} 52`,'rgba(255,240,205,.75)',4);},
  cake(c){ S(E(50,86,42,6),C.silver);S(R(16,48,68,36,5),c);S(B(16,62,68,6),C.cream);let d='M14 50';for(let i=0;i<6;i++) d += `Q${20+i*12} ${i%2?70:62} ${26+i*12} 50`;F(d+'Q88 40 50 40Q12 40 14 50Z','#fff7ea');S(E(50,36,6),C.red,0.9);},
  candle(c){ S(E(50,86,26,6),C.gold);S(B(38,42,24,44),c);L('M50 42L50 34',INK,2.4);S('M50 8C62 22 60 34 50 36C40 34 38 22 50 8Z','#ffb83d',0.9);},
  pan(c){ S('M64 46L96 24L99 31L70 58Z',C.brown);S(E(42,60,36,20),c);S(E(42,58,29,14),mix(c,0.12),0.7);},
  sandwich(){ S('M10 74L50 48L90 74L88 88L12 88Z','#dba765');F('M8 72Q20 64 30 72Q42 82 52 71Q64 62 74 72Q84 80 92 71L88 80L12 80Z',C.green);S(B(14,63,72,7),C.yellow);S(B(15,57,70,7),'#dc7466');S('M10 58L50 22L90 58Z','#eac38a');L('M10 58L50 22L90 58','#a5662c',4);},
  cheese(c){ S('M8 60L64 26L92 48L92 86L8 86Z',c===C.brown?'#c98f4e':c);S('M8 60L64 26L92 48Z',mix(c,0.3));for(const [a,b,r] of [[28,74,6],[52,70,8],[76,76,6],[72,58,4]]) S(E(a,b,r),mix(c,-0.3),0);},
  bottle(c){ S('M40 8L60 8L60 28C60 36 72 38 72 50L72 86Q50 94 28 86L28 50C28 38 40 36 40 28Z',c,0.9);S(B(38,6,24,8),mix(c,-0.35));S(B(29,54,42,22),'#fbf3dc',0.2);lines(36,62,28,2);},
  cow(c){ four(c);S('M22 44Q50 34 82 44C88 60 84 74 76 76L30 76C22 70 20 56 22 44Z',c);for(const [a,b,r] of [[54,52,9],[72,62,7],[40,66,6]]) S(E(a,b,r,r*0.8),'#4a3a34');S(E(20,42,13,15),c);S(E(17,51,10,7),C.pink);L('M10 30L6 22M30 30L34 22','#d8c79b',4);eyes(20,38,5,2.2);},
  sheep(c){ four('#554a4a',14);for(let i=0;i<12;i++) S(E(54+Math.cos(i/12*TAU)*22,54+Math.sin(i/12*TAU)*14,12),c,0.3);S(E(54,54,24,17),c,0.2);S(E(22,46,11,14),'#554a4a');S(E(22,34,10,6),c);for(const a of [18,26]){ F(E(a,44,2.6),'#fff');F(E(a,44,1.3),INK);} },
  grass(c){ S('M8 88Q50 74 92 88Q50 96 8 88Z','#7a5233');for(let i=0;i<17;i++){ const a=14+i*4.5,h=34+(i*17)%34;S(`M${a} 86Q${a+(i%5-2)*3} ${86-h*0.6} ${a+(i%5-2)*7} ${86-h}Q${a+6} ${86-h*0.4} ${a+6} 86Z`,mix(c,(i%3)*0.14-0.14),0);} },
  hill(c){ S(E(76,24,9),'#ffd95e',0.9);S('M2 90C14 46 46 40 58 60C74 48 92 62 98 90Z',mix(c,-0.15),0.2);S('M2 90Q30 58 98 90Z',c,0.2);for(let i=0;i<4;i++) L(`M${26+i*14} 90Q${36+i*7} 80 ${40+i*5} 76`,'rgba(255,255,255,.3)',2);},
  peak(c){ S('M4 90L40 22L58 52L68 38L96 90Z','#76828c');S('M40 22L54 46L46 44L40 52L33 42L28 45Z',c,0.8);S('M68 38L78 57L68 54L61 50Z',c,0.8);},
  cloud(c){ S('M22 72C4 70 6 48 24 48C24 26 52 22 58 38C74 30 88 44 82 56C98 58 94 74 80 72Z',c===C.white?'#eef3f8':c===C.blue?'#8fb0cc':c,0.8);if(c===C.blue) for(const a of [30,50,70]) L(`M${a} 78L${a-4} 90`,'#3f74ad',4);},
  drop(c){ S('M50 12C66 38 76 52 74 66C72 82 60 90 50 90C40 90 28 82 26 66C24 52 34 38 50 12Z',c,0.9);},
  bar(c){ S('M12 56L30 38L92 38L76 56Z',mix(c,0.2));S('M76 56L92 38L92 64L76 84Z',mix(c,-0.3));S(B(12,56,64,28),c,0.6);if(c===C.brown) for(const b of [62,70,78]) L(`M16 ${b}Q40 ${b-5} 72 ${b}`,'rgba(60,30,10,.4)',1.8);if(c===C.black) for(const a of [33,54]) L(`M${a} 57L${a} 83`,'rgba(0,0,0,.5)',2.4);},
  flame(){ S('M50 6C58 26 84 38 80 64C78 82 64 90 50 90C36 90 20 82 20 62C20 50 28 46 32 34C38 42 40 44 42 40C48 30 44 18 50 6Z','#e2541f',0.2);S('M52 36C54 50 68 54 66 70C64 82 58 88 50 88C40 88 34 80 35 70C36 60 46 56 52 36Z','#ffb83d',0.2);S('M50 62C56 70 58 76 54 84C52 88 46 88 45 83C43 76 48 72 50 62Z','#fff0b0',0);},
  jar(c){ S(R(22,24,56,66,12),c,0.8);S(R(26,12,48,14,4),c===C.teal?C.gold:C.red);F(R(28,32,7,48,3),'rgba(255,255,255,.4)');S(B(34,48,32,22),'#fbf3dc',0.1);},
  bee(c){ S(E(42,32,13,19),'#dcebf2',0.8);S(E(62,32,13,19),'#dcebf2',0.8);S(E(52,62,32,22),c);for(const a of [46,60,73]) L(`M${a} 43Q${a+5} 62 ${a} 81`,INK,7);eyes(32,58,5,2.8);L('M26 44Q18 32 12 36M34 42Q30 28 24 28',INK,2);},
  flower(c){ L('M50 50Q46 70 50 90',C.green,5);S('M50 76Q70 62 80 72Q68 86 50 80Z',C.green);for(let i=0;i<7;i++) S(E(50+Math.cos(i/7*TAU)*18,36+Math.sin(i/7*TAU)*18,12),c);S(E(50,36,10),C.yellow);},
  tree(c){ S('M43 90L45 52L55 52L58 90Z',C.brown);for(const [a,b,r] of [[32,48,19],[68,48,19],[50,30,22],[50,52,18]]) S(E(a,b,r,r*0.9),c);},
  book(c){ S('M20 18L74 12L82 82L28 90Z',c);S('M28 90L82 82L84 88L32 96Z',C.cream);L('M28 18L36 88','rgba(0,0,0,.3)',3);F('M42 30L68 27L70 44L44 47Z','rgba(255,240,200,.8)');},
  house(c){ S(B(66,14,9,24),'#8a5a44');S(B(18,46,64,44),c===C.red?'#f0dfc0':mix(c,0.35),0.2);S('M8 48L50 12L92 48Z',c);S(B(43,62,15,28),C.brown);for(const a of [24,64]){ S(B(a,58,12,12),'#ffe39a',0.6);L(`M${a+6} 58L${a+6} 70`,'#fff',1.6);} },
  feather(c){ S('M22 84C16 50 40 16 80 12C84 46 62 76 30 80Z',c);L('M16 92Q40 54 78 16','#a99',2.6);for(let i=0;i<6;i++) L(`M${34+i*7} ${66-i*8}L${36+i*8} ${76-i*9}M${34+i*7} ${66-i*8}L${27+i*7} ${58-i*7}`,'rgba(120,110,120,.4)',1.4);},
  pillow(c){ S('M12 36Q50 44 88 34Q82 58 90 80Q50 72 10 82Q18 58 12 36Z',c,0.5);L('M24 48Q50 54 74 46','rgba(80,60,80,.25)',2.4);},
  bed(c){ S(B(6,26,8,62),C.brown);S(B(86,48,8,40),C.brown);S(B(12,58,76,18),C.white);S(R(15,44,24,16),C.white);S('M36 50Q62 44 88 52L88 78L36 78Z',c);},
  moon(c){ S('M62 10C30 14 16 44 30 68C44 92 76 90 90 70C62 76 42 42 62 10Z',c===C.white?'#efe9d2':c,0.6);F(poly(5,74,32,7,0.45),C.yellow);F(poly(5,86,50,4,0.45),C.yellow);},
  star(c){ S(poly(5,50,52,42,0.46),c,0.7);},
  hourglass(c){ S('M26 16L74 16C74 40 56 44 56 52C56 60 74 64 74 86L26 86C26 64 44 60 44 52C44 44 26 40 26 16Z','#dbeaf0',0.8);F('M34 30L66 30Q60 42 50 48Q40 42 34 30ZM30 84Q36 66 50 64Q64 66 70 84Z','#e8b04a');S(B(20,8,60,9),c);S(B(20,84,60,9),c);},
  flag(c){ S(B(20,8,6,84),C.brown);S('M26 14Q46 4 60 16Q74 26 90 16L90 54Q74 64 60 54Q46 42 26 52Z',c);},
  bolt(c){ S('M58 6L20 56L46 54L36 94L82 40L54 42Z',c,0.7);},
  wall(c){ for(let j=0;j<5;j++) for(let i=0;i<4;i++){ const a=8+i*24-(j%2)*12,l=Math.max(8,a),w=Math.min(92,a+22)-l;if(w > 2) S(B(l,22+j*14,w,12),mix(c,((i*7+j*3)%4)*0.08-0.12),0.2);} },
  coin(c){ S(E(54,56,36),mix(c,-0.3));S(E(48,52,36),c,0.9);L(E(48,52,28),shade(c,-0.3),2);L('M58 40C50 32 38 38 42 46C46 52 58 50 58 60C56 68 42 68 38 60M48 32L48 72',shade(c,-0.45),4);},
  note(c){ S('M6 40L82 26L94 66L18 82Z',mix(c,-0.15));S('M6 32L84 24L92 62L14 72Z',mix(c,0.25),0.3);L('M14 38L79 31L85 57L20 65Z',c,2.4);S(E(49,48,12),c);},
  temple(c){ S(B(8,80,84,10),mix(c,-0.12));for(const a of [16,34,56,74]) S(B(a,44,10,36),c);S(B(10,36,80,9),c);S('M8 37L50 10L92 37Z',c);S(E(50,27,6),C.gold);},
  tower(c){ S(B(24,10,40,80),c,0.4);S('M64 10L80 20L80 90L64 90Z',mix(c,-0.3));for(let i=0;i<18;i++) F(B(29+(i%3)*11.5,18+(i/3|0)*11,8,7),i%5===1?'#ffd976':'#dcebf2');},
  desk(c){ S(B(6,42,88,9),c);S(B(60,51,28,40),mix(c,-0.1));S(B(10,51,7,40),mix(c,-0.2));if(c !== C.cream) for(const b of [54,66,78]){ S(B(63,b,22,10),mix(c,0.1));F(E(74,b+5,1.8),C.gold);} else F(B(60,51,28,40),'rgba(0,0,0,0)');S(B(22,32,20,10),C.white,0.2);},
  chair(c){ S(R(28,8,42,44,8),c);S(R(24,52,52,13,5),c);for(const a of [28,67]) S(B(a,64,6,28),C.brown);},
  sofa(c){ S(R(14,28,72,40,10),c);S(R(8,48,18,38,8),mix(c,0.1));S(R(74,48,18,38,8),mix(c,0.1));S(R(24,56,26,18,5),mix(c,0.18));S(R(50,56,26,18,5),mix(c,0.18));S(B(22,74,56,12),c);},
  envelope(c){ S(B(8,24,84,58),mix(c,c===C.white?0:0.2),0.3);L('M10 26L50 58L90 26M10 80L38 48M90 80L62 48','rgba(70,40,40,.5)',2.4);},
  stamp(c){ S(poly(22,50,52,42,0.92),C.white,0.1);S(B(26,28,48,48),c);S(E(50,48,11,13),C.cream);S('M32 76C34 62 66 62 68 76Z',C.cream);},
  screen(c){ S(R(8,14,84,58,6),INK,0.6);S(B(14,20,72,45),c===C.black?'#4b5b69':c,0.5);F('M14 65L44 20L62 20L32 65Z','rgba(255,255,255,.18)');S(B(44,72,12,10),'#666666');S(E(50,86,22,5),'#777777');},
  remote(c){ S(R(32,6,36,86,8),c,0.6);S(B(38,14,24,12),'#a9c7b0');for(let i=0;i<12;i++) S(E(41+(i%3)*9,38+(i/3|0)*12,3.4),i===0?C.red:C.cream);},
  printer(c){ S(B(28,10,44,30),C.white,0.2);S(R(10,36,80,38,6),mix(c,0.2));S(B(24,62,52,28),C.white,0.2);lines(32,70,36,2);F(E(78,46,3),c===C.red?C.red:'#7ddc82');if(c===C.red) S('M26 40L38 20L48 40L58 16L72 40Z',C.white,0);},
  lock(c){ L('M32 48L32 32C32 10 68 10 68 32L68 48',C.silver,9);S(R(20,44,60,46,8),c,0.8);F(E(50,62,6),INK);F('M47 64L53 64L56 78L44 78Z',INK);},
  key(c){ L(E(30,34,17),mix(c,-0.1),9);S('M40 42L46 36L88 78L88 88L78 88L76 80L68 80L66 70L58 68Z',c,0.8);},
  door(c){ S(B(20,6,60,86),C.brown);S(B(26,12,48,80),c);for(const b of [20,54]) S(B(33,b,34,26),mix(c,0.12));S(E(68,54,3.4),C.gold,0.9);},
  hammer(c){ S('M44 34L56 34L60 92L42 92Z',c);S('M18 14L66 14Q86 18 90 38Q76 30 66 36L18 36Z','#8f9aa3',0.8);},
  saw(c){ let d='M6 34L66 22L68 46';for(let i=0;i<9;i++) d += `L${64-i*6.4} ${56+i*0.6}L${61-i*6.4} ${48+i*0.4}`;S(d+'Z',c,0.8);S('M62 18Q92 12 94 36Q92 62 66 52Z',C.brown);F(E(79,36,7,9),'#f0e2c6');},
  shelf(c){ for(const b of [40,84]) S(B(6,b,88,8),c);for(const [a,h,q] of [[14,24,C.red],[23,28,C.teal],[33,20,C.gold],[60,26,C.blue]]) S(B(a,40-h,9,h),q);S(E(46,74,10),C.pink);S(B(66,60,9,24),C.green);S(B(76,56,9,28),C.purple);},
  box(c){ S('M8 40L50 28L92 40L50 54Z',mix(c,0.25));S('M8 40L50 54L50 94L8 78Z',c===C.gold?'#c99b5e':c);S('M50 54L92 40L92 78L50 94Z',mix(c===C.gold?'#c99b5e':c,-0.22));F('M26 34L34 32L74 46L74 58L66 60L66 48Z','rgba(255,240,205,.6)');},
  couple(){ for(const [a,c] of [[-13,C.blue],[21,C.pink]]){ x.save();x.translate(a+12,14);x.scale(0.68,0.85);DRAW.person(c);x.restore();} x.save();x.translate(37,0);x.scale(0.26,0.26);DRAW.heart(C.red);x.restore();},
  heart(c){ S('M50 88C16 62 6 46 10 30C16 10 42 12 50 30C58 12 84 10 90 30C94 46 84 62 50 88Z',c,0.8);},
  ring(c){ L(E(50,62,26),mix(c,-0.25),9);L(E(49,61,26),mix(c,0.2),5);S('M34 20L66 20L74 30L50 50L26 30Z','#bfe6f2',1);L('M26 30L74 30M42 20L40 30L50 50L60 30L58 20','#6fa9bd',1.6);},
  baby(c){ S('M20 90C18 64 30 58 50 58C70 58 82 64 80 90Z',c);S(E(50,40,27,25),SKIN);eyes(50,40,10,3);L(c===C.pink?'M46 16Q50 6 56 14':'M36 20Q40 8 48 16Q52 6 58 16','#8a5a34',3);S(E(50,53,7,5),c===C.pink?C.teal:C.red);},
  glasses(){ for(const a of [28,72]){ S(E(a,52,20),'#d6e8ee',0.8);L(E(a,52,20),INK,6);} L('M46 48Q50 44 54 48',INK,5);},
  bone(c){ S('M28 60L62 28C56 10 76 6 78 20C94 22 90 42 74 38L40 72C44 90 26 94 22 80C6 78 10 58 28 60Z',c,0.6);},
  weight(){ L('M24 52L76 52','#aab',7);for(const [a,h] of [[10,34],[21,48],[70,48],[81,34]]) S(R(a,52-h/2,9,h,3),INK,0.7);},
  shoe(c){ S('M12 34L44 32C50 50 66 54 84 60C94 64 94 76 92 82L10 82Z',c);S(R(8,78,86,11,5),C.white);for(const a of [46,54,62]) L(`M${a-4} ${a*0.5+22}L${a+5} ${a*0.5+15}`,'#fff',3);},
  medal(c){ S('M26 4L44 4L56 44L42 46Z',C.blue);S('M74 4L56 4L44 44L58 46Z',C.red);S(E(50,66,25),c,0.9);F(poly(5,50,66,14,0.45),shade(c,-0.4));},
  sock(c){ S('M34 8L66 8L64 48C64 56 82 62 84 74C84 88 66 92 54 86L36 72C32 66 36 50 34 8Z',c);S(B(33,8,34,11),mix(c,0.4));L('M36 30L65 30M36 40L65 40','rgba(255,255,255,.6)',4);},
  shirt(c){ S('M34 14L42 18Q50 24 58 18L66 14L94 34L82 52L74 46L74 90L26 90L26 46L18 52L6 34Z',c);if(c===C.white) for(const b of [36,52,68]) F(E(50,b,2.4),'#9aa');else L('M28 56L36 48L44 56L52 48L60 56L72 48M28 70L36 62L44 70L52 62L60 70L72 62','rgba(255,245,220,.8)',3.4);},
  basket(c){ S('M18 50C16 26 34 30 38 38C44 18 60 22 62 36C76 24 86 38 82 50Z',C.white);S(E(66,40,11),C.pink);S('M8 46L92 46L82 90L18 90Z',c);for(let i=0;i<6;i++) F(R(20+i*11,56,5,26,2),'rgba(0,0,40,.28)');},
  washer(c){ S(R(14,8,72,84,5),c);S(B(14,8,72,15),mix(c,-0.12));F(E(26,15,4),C.red);S(E(50,56,26),C.silver,0.8);S(E(50,56,19),'#4f86a8',0.8);L('M36 60Q44 52 50 60Q58 68 65 58','#dff',4);},
  ghost(c){ S('M18 90C14 30 28 8 50 8C72 8 86 30 82 90L70 80L60 91L50 80L40 91L30 80Z',c===C.white?'#edf0f6':c,0.7);eyes(50,38,11,4.6);S(E(50,54,5,7),INK,0);},
  iron(c){ L('M34 42Q34 22 60 24L80 26L80 46',C.black,8);S('M4 78C12 54 30 46 54 46L88 46L92 78Z',c,0.8);S(B(4,78,90,8),C.silver,0.8);},
  cat(c){ L('M76 80C98 78 94 52 84 50',c,8);S('M28 90C22 62 36 52 50 52C66 52 82 64 76 90Z',c);S('M20 14L36 24Q48 20 60 24L76 12L76 42C76 60 62 66 48 66C34 66 20 58 20 42Z',c);eyes(48,42,11,3.8);F('M44 50L52 50L48 54Z','#d36b72');L('M36 52L16 48M36 56L18 58M60 52L82 48M60 56L80 58','#fff',1.6);},
  dog(c){ S('M28 90C24 66 34 58 50 58C66 58 78 66 74 90Z',c);S(E(50,38,25,25),mix(c,0.12));S('M28 20C8 20 8 54 20 58C28 52 28 36 34 26Z',mix(c,-0.3));S('M72 20C92 20 92 54 80 58C72 52 72 36 66 26Z',mix(c,-0.3));S(E(50,48,13,10),C.cream);S(E(50,43,5,4),INK);eyes(50,32,10,3.2);S('M46 56L54 56L53 66Q50 70 47 66Z',C.pink);},
  bug(c){ for(const b of [46,58,70]) L(`M30 ${b}L12 ${b+8}M70 ${b}L88 ${b+8}`,INK,3);S(E(50,60,24,28),c,0.7);S(E(50,30,13,11),mix(c,-0.3));L('M44 22L36 10M56 22L64 10M50 40L50 86',INK,2.4);},
  mouse(c){ L('M80 76C96 74 92 54 98 50',C.pink,4);S('M12 70C18 50 40 42 60 46C82 50 88 72 80 84L22 84C14 82 10 76 12 70Z',c);S(E(44,40,13),c);S(E(44,40,8),C.pink);eyes(28,62,0,3.4);S(E(12,72,4),C.pink);},
  card(c){ S(R(8,24,84,54,7),c,0.6);S(B(8,34,84,10),mix(c,-0.45),0);S(R(16,52,18,14,3),C.gold);lines(42,58,38,2,9,'rgba(255,255,255,.8)');},
  bell(c){ S(E(50,82,9),mix(c,-0.35));S('M50 12C74 14 74 40 76 58L88 76L12 76L24 58C26 40 26 14 50 12Z',c,0.9);S(E(50,11,5),c);},
  battery(c){ S(R(6,30,78,42,7),INK,0.5);S(B(84,42,10,18),INK);F(B(13,37,64,28),'#ddd');S(B(13,37,12,28),c);},
  plug(c){ L('M50 66C50 86 78 74 80 94','#99a',6);for(const a of [38,62]) S(B(a-3,10,7,24),C.gold);S('M24 32L76 32L74 52Q70 72 50 72Q30 72 26 52Z',c,0.7);},
  bulb(c){ for(let i=0;i<7;i++){ const t=Math.PI+i*Math.PI/6;L(`M${50+Math.cos(t)*36} ${38+Math.sin(t)*36}L${50+Math.cos(t)*44} ${38+Math.sin(t)*44}`,c,4);} S('M50 12C74 12 80 38 68 52C62 60 62 64 62 70L38 70C38 64 38 60 32 52C20 38 26 12 50 12Z',mix(c,0.3),0.9);L('M42 66L44 44L50 50L56 44L58 66',mix(c,-0.45),2.4);for(const b of [74,81,88]) S(R(39,b-2,22,6,2),'#9aa3aa');},
  rocket(c){ S('M36 58L16 84L38 78Z',mix(c,-0.2));S('M64 58L84 84L62 78Z',mix(c,-0.2));S('M50 4C70 22 72 56 64 78L36 78C28 56 30 22 50 4Z',C.white,0.8);S('M50 4C58 10 63 20 65 28L35 28C37 20 42 10 50 4Z',c);S(E(50,42,8),'#5fb0cc',1);S('M42 79L58 79L50 98Z','#ffb83d');},
  chart(){ S(B(8,12,84,74),'#fdf9ee',0.2);for(const [a,h,c] of [[18,20,C.teal],[34,32,C.gold],[50,26,C.teal],[66,50,C.red]]) S(B(a,80-h,12,h),c);L('M16 50L38 36L54 44L82 18',INK,3.4);},
  grid(c){ S(B(8,14,84,74),'#fdf9ee',0.2);S(B(8,14,84,13),c);for(let i=0;i<4;i++) L(`M8 ${41+i*13}L92 ${41+i*13}M${26+i*17} 27L${26+i*17} 88`,'rgba(60,90,60,.4)',1.8);F(B(43,54,17,13),C.yellow);},
  robot(c){ L('M50 18L50 8','#889',4);S(E(50,7,5),C.red,0.9);S(R(24,18,52,38,10),C.white,0.7);S(R(30,26,40,22,8),INK,0.4);for(const a of [41,59]) F(E(a,37,5),'#7ff0e0');S(R(28,60,44,30,6),c);L('M26 66L14 80M74 66L86 80',mix(c,-0.2),7);},
  rug(c){ S('M20 34L92 34L80 82L6 82Z',c,0.2);L('M28 42L82 42L73 74L17 74Z',C.cream,3.4);S('M50 48L62 58L48 68L38 58Z',C.gold);for(let i=0;i<9;i++) L(`M${8+i*9} 83L${7+i*9} 90`,C.cream,2.4);},
  broom(c){ S('M70 2L78 6L48 58L40 54Z',C.brown);S('M36 48L58 60L50 92L8 76Z',c);L('M36 58L20 80M44 62L32 86M50 65L44 90',shade(c,-0.35),2);L('M34 50L58 63',C.red,5);},
  bucket(c){ L('M18 40C20 8 80 8 82 40','#889',4);for(const [a,b,r] of [[34,34,10],[52,28,12],[68,35,9]]) S(E(a,b,r),'#e6f3f8',0.9);S('M14 38L86 38L76 90L24 90Z',c,0.7);},
  hat(c){ S('M50 4L78 84Q50 94 22 84Z',c);for(const [a,b] of [[48,36],[40,58],[58,62],[50,78],[34,76],[66,80]]) S(E(a,b,4.6),C.yellow);S(E(50,7,7),C.yellow);},
  brain(c){ S('M50 18C60 8 80 14 82 30C96 38 94 60 82 66C80 82 60 88 50 78C40 88 20 82 18 66C6 60 4 38 18 30C20 14 40 8 50 18Z',c===C.red?'#e0848a':c);L('M50 20L50 78M32 28Q42 34 34 44M20 48Q32 46 34 58M68 28Q58 34 66 44M80 48Q68 46 66 58M40 70Q42 60 34 66M60 70Q58 60 66 66','rgba(130,30,50,.55)',3);},
  grapes(c){ L('M50 30L54 8',C.brown,4);S('M54 16C66 4 84 10 84 22C72 28 60 26 54 16Z',C.green);for(const [a,b] of [[28,38],[44,36],[60,36],[74,40],[36,52],[52,52],[67,54],[44,67],[59,68],[51,82]]) S(E(a,b,9.6),c,0.9);},
  glass(c){ S('M24 14L76 14L68 90L32 90Z','#dcebf0',0.8);S('M27 38L73 38L67.5 87L32.5 87Z',c,0.6);F('M31 20L38 20L42 82L37 82Z','rgba(255,255,255,.55)');},
  window(c){ S(B(12,10,76,80),C.white);S(B(20,18,60,64),mix(c,0.45),0.8);L('M50 18L50 82M20 50L80 50',C.white,6);S(B(8,86,84,7),C.brown);},
  mirror(c){ S(E(50,46,32,40),C.gold,0.8);S(E(50,46,25,33),mix(c,0.35),0.4);F('M36 62L56 20L64 24L44 68Z','rgba(255,255,255,.6)');S(R(44,84,12,10,3),C.gold);},
  car(c){ S('M4 70C4 56 14 54 24 52C34 34 42 32 54 32C68 32 74 42 82 52C94 54 97 62 96 76L4 78Z',c,0.8);S('M32 52C38 40 42 38 50 38L50 52ZM54 38C64 38 68 44 73 52L54 52Z','#cfe3ea',0.7);S(E(92,62,4),'#fff2b8',1);wheels([[25,78],[75,78]],12);},
  drum(c){ S('M12 40L88 40L88 78Q50 94 12 78Z',c);S(E(50,40,38,13),C.cream);L('M14 48L28 84L44 52L60 86L74 50L86 80',C.gold,3);L('M28 30L4 8M68 32L94 6',C.brown,5);},
  music(c){ L('M34 74L34 22L80 12L80 64',mix(c,-0.25),7);S('M34 18L80 8L80 24L34 34Z',c);S(E(24,76,13,10),c);S(E(70,66,13,10),c);},
  wheel(){ S(E(50,52,40),'#2c2a30',0.5);S(E(50,52,26),'#c9ced4',0.8);for(let i=0;i<5;i++){ const t=i/5*TAU;F(E(50+Math.cos(t)*14,52+Math.sin(t)*14,5),'#555c66');} S(E(50,52,5),'#888888');},
  bike(c){ for(const a of [24,76]){ L(E(a,68,20),INK,4.5);for(let i=0;i<4;i++){ const t=i*Math.PI/4;L(`M${a-Math.cos(t)*18} ${68-Math.sin(t)*18}L${a+Math.cos(t)*18} ${68+Math.sin(t)*18}`,'rgba(120,120,130,.6)',1);} } L('M24 68L38 38L66 38L50 68L24 68M50 68L36 32M76 68L64 28L74 24',c,5);L('M28 31L44 31',INK,6);},
  sign(c){ S(B(46,50,8,42),'#8b9298');S(R(14,8,72,52,8),c,0.5);L(R(20,14,60,40,5),'#fff',3);L('M42 48L42 20L54 20C66 20 66 36 54 36L42 36','#fff',6);},
  map(c){ S('M6 24L34 14L34 80L6 90Z',mix(c,0.35),0.2);S('M34 14L66 24L66 90L34 80Z',mix(c,0.15),0.2);S('M66 24L94 14L94 80L66 90Z',mix(c,0.35),0.2);L('M14 74Q30 40 48 56Q64 72 80 36',C.red,3.4);L('M76 24L88 36M88 24L76 36',C.red,4.5);},
  plane(c){ S('M70 42L82 12L92 12L90 44Z',C.blue);S('M4 54C10 40 24 38 44 38L90 40C98 44 98 52 90 54L30 66C14 68 2 62 4 54Z',c,0.8);S('M42 54L62 52L82 88L68 88Z',C.silver);for(let i=0;i<6;i++) F(E(32+i*8,47,2.6,3.2),'#4b6a7c');F('M10 49C14 44 18 43 23 43L22 50Z','#33434f');},
  case(c){ L('M36 28L36 14L64 14L64 28',INK,6);S(R(10,26,80,62,9),c);for(const a of [26,68]) S(B(a,26,7,62),mix(c,-0.35));S(R(44,50,14,10,3),C.gold);},
  sun(c){ for(let i=0;i<12;i++){ const t=i/12*TAU;L(`M${50+Math.cos(t)*32} ${50+Math.sin(t)*32}L${50+Math.cos(t)*44} ${50+Math.sin(t)*44}`,c,5);} S(E(50,50,26),c===C.red?C.orange:'#ffcb45',0.9);},
  umbrella(c){ L('M50 12L50 80C50 94 34 92 34 82',C.brown,5);S('M6 52C8 8 92 8 94 52Q84 42 72 52Q62 42 50 52Q38 42 28 52Q16 42 6 52Z',c,0.7);L('M50 14Q30 28 28 50M50 14Q70 28 72 50','rgba(255,255,255,.4)',2.4);},
  wave(c){ if(c===C.gold){ S('M4 60Q50 46 96 60L96 90L4 90Z','#ecd193',0.2);S('M4 40Q30 30 52 42Q74 54 96 40L96 62Q60 74 40 62Q20 52 4 62Z',C.blue);S(E(30,78,6),C.pink);return;} S('M4 62C20 20 62 14 76 40C64 34 54 42 58 54C70 66 84 58 96 54L96 90L4 90Z',c,0.7);L('M10 66C26 34 56 24 72 38M14 78Q40 66 92 74','rgba(255,255,255,.65)',3.4);},
  fish(c){ S('M68 50L94 28L90 52L96 74Z',mix(c,-0.15));S('M6 52C18 26 54 24 74 50C54 78 18 78 6 52Z',c,0.7);S('M38 32Q50 14 60 36Z',mix(c,-0.15));eyes(22,48,0,4);for(const a of [40,50,60]) L(`M${a} 40Q${a+6} 51 ${a} 62`,'rgba(255,255,255,.45)',2.4);},
  hook(){ L('M58 6L58 62C58 86 26 86 26 62L36 70','#98a3ab',7);},
  boat(c){ S(B(48,8,5,54),C.brown);S('M55 10L88 56L55 56Z',C.white);S('M45 18L18 56L45 56Z',C.cream);S('M8 62L92 62L78 88L24 88Z',c,0.6);},
  ice(c){ S('M14 36L54 22L90 34L50 50Z','#e6f5fa',0.9);S('M14 36L50 50L50 92L16 76Z',mix(c,0.55),0.8);S('M50 50L90 34L86 76L50 92Z',mix(c,0.3),0.6);L('M24 48L30 66M60 60L74 54','#fff',3);},
  fridge(c){ S(R(22,4,56,88,6),c);L('M22 36L78 36','rgba(60,60,80,.4)',2.4);for(const [b,h] of [[16,12],[44,22]]) S(R(28,b,5,h,2),'#8b9298');S(B(52,46,15,13),C.yellow,0.1);S(E(60,45,3),C.red);},
  cone(c){ S('M28 48L72 48L50 96Z','#d99a50',0.2);L('M36 50L56 82M64 50L44 82M50 50L60 70M50 50L40 70','#a5662c',2);for(const [a,b,q] of [[36,40,C.cream],[64,40,'#8a5a3a'],[50,24,c]]) S(E(a,b,17),q,0.7);S(E(52,6,5),C.red,0.9);},
  snow(){ for(let i=0;i<6;i++){ const t=i*Math.PI/3,p=(r,o=0)=>`${(50+Math.cos(t+o)*r).toFixed(1)} ${(50+Math.sin(t+o)*r).toFixed(1)}`;L(`M50 50L${p(42)}M${p(26)}L${p(36,0.35)}M${p(26)}L${p(36,-0.35)}`,'#8fc1dc',7);L(`M50 50L${p(42)}`,'#e6f5fc',2.6);} },
  snowman(c){ S(E(50,72,26,20),c);S(E(50,38,18),c);S(B(34,8,32,16),INK);S(B(26,22,48,5),INK);eyes(50,34,7,2.6);S('M50 38L74 43L50 45Z',C.orange);S(B(32,52,36,7),C.red);L('M26 66L8 52M74 66L92 52',C.brown,3.4);},
  glove(c){ S('M30 58C22 50 10 40 18 34C24 30 32 38 36 42L34 18C36 8 46 10 48 18C52 6 62 8 62 20C70 14 78 20 76 30L74 66L34 68Z',c);S(B(32,68,44,20),C.white);L('M42 70L42 87M52 70L52 87M62 70L62 87','#ccc',2);},
  mushroom(c){ S('M36 50L64 50L68 88Q50 94 32 88Z',C.cream);S('M6 54C10 8 90 8 94 54Q50 66 6 54Z',c,0.7);for(const [a,b,r] of [[32,34,7],[56,26,8],[74,44,6],[48,48,5]]) S(E(a,b,r,r*0.8),'#fff4dc');},
  carrot(c){ for(const d of ['M56 34Q40 6 50 2Q62 14 60 34Z','M60 36Q74 4 84 10Q80 28 64 40Z','M62 40Q88 24 92 34Q82 46 66 44Z']) S(d,C.green);S('M46 32Q66 30 70 52Q44 82 10 94Q18 58 46 32Z',c);L('M40 46L50 54M28 62L38 70','rgba(130,50,10,.5)',2.6);},
  mower(c){ L('M56 56L92 10L98 14',INK,5);S(R(10,54,62,24,8),c,0.6);S(R(28,40,26,16,4),INK);wheels([[22,80],[64,80]],11);},
  gnome(c){ S('M24 90C22 66 34 58 50 58C66 58 78 66 76 90Z',C.blue);S(E(50,48,15),SKIN);S('M32 50Q34 84 50 88Q66 84 68 50Q50 64 32 50Z',C.white);S('M28 42Q40 34 52 2Q60 34 72 42Q50 34 28 42Z',c);eyes(50,44,6,2.2);S(E(50,50,4),'#d98a72');},
  grill(c){ L('M34 66L22 94M66 66L78 94M50 68L50 94','#667',5);S('M10 44L90 44Q84 72 50 72Q16 72 10 44Z',c);S(E(50,44,40,8),'#c8532a');for(const a of [30,48,66]) S(E(a,40,9,4),'#8a4a2a');L('M36 28C30 20 42 16 36 8M58 28C52 20 64 16 58 8','rgba(120,115,125,.6)',4);},
  alarm(c){ S(E(50,52,38),c,0.6);L(E(50,52,26),'#c9c4ba',3);for(let i=0;i<8;i++) F(E(50+Math.cos(i*TAU/8)*18,52+Math.sin(i*TAU/8)*18,2.6),'#99a');F(E(50,52,5),C.red);},
  oven(c){ S(R(12,8,76,84,4),c);S(B(20,34,60,40),INK,0.5);S(B(26,40,48,28),'#e08a35',0.6);S(B(22,28,56,4),C.silver);for(const a of [26,42,58,74]) S(E(a,18,4.5),C.white);},
  toaster(c){ S(R(30,12,18,34,5),'#c98f4e');S(R(54,16,18,30,5),'#c98f4e');S(R(10,38,78,48,14),c,0.9);S(B(88,52,8,7),INK);S(E(28,74,5),INK);},
  pizza(){ S('M8 26Q50 2 92 26L50 94Z','#d39a4c');F('M16 32Q50 14 84 32L50 88Z','#f0c454');for(const [a,b] of [[36,38],[60,36],[50,56],[48,72]]) S(E(a,b,7),C.red);for(const [a,b] of [[48,30],[62,52],[38,54]]) F(E(a,b,4,2),C.green);},
  shop(c){ S(B(12,34,76,56),C.cream,0.2);for(let i=0;i<6;i++) S(`M${8+i*14} 20L${22+i*14} 20L${22+i*14} 40Q${15+i*14} 50 ${8+i*14} 40Z`,i%2?C.white:c);S(B(20,54,34,24),'#a9cbd6',0.7);S(B(62,54,18,36),C.brown);},
  laptop(c){ S(R(18,16,64,48,5),INK,0.4);S(B(23,21,54,37),c===C.gold?'#e9b456':'#7fa9c9',0.6);S('M18 66L82 66L96 86L4 86Z',C.silver);F('M24 69L76 69L82 77L18 77Z','#77828c');},
  fence(c){ for(const b of [44,68]) S(B(4,b,92,7),mix(c,-0.1));for(let i=0;i<5;i++) S(`M${8+i*18} 28L${15+i*18} 16L${22+i*18} 28L${22+i*18} 90L${8+i*18} 90Z`,c,0.3);},
  ball(c){ S(E(50,52,38),c,0.8);if(c===C.black) for(let i=0;i<16;i++) F(E(24+(i*37)%54,28+(i*23)%50,1+i%3*0.5),'#fff');else L('M14 46Q50 64 86 46M50 14Q36 50 50 90','rgba(255,255,255,.45)',4);},
  eye(c){ S('M4 52Q50 8 96 52Q50 96 4 52Z',C.white);S(E(50,52,20),c);F(E(50,52,9),INK);F(E(43,44,5),'#fff');},
  string(c){ L('M4 20Q40 50 20 70Q10 90 50 80Q96 70 60 40Q50 20 96 14',c,5);},
  drawer(c){ S(B(8,30,84,58),c);S(B(14,48,72,32),mix(c,0.12));S(E(50,64,6),C.gold,0.9);for(const [d,q] of [['M18 34L30 10L37 13L28 34Z',C.silver],[R(42,14,16,20,3),C.red],['M66 34L74 8L82 12L76 34Z',C.yellow]]) S(d,q);},
  bath(c){ for(const [a,b,r] of [[34,36,10],[50,30,12],[66,38,9]]) S(E(a,b,r),'#e4f1f7',0.9);L('M12 46L12 14Q22 4 28 16','#98a3ab',5);S('M6 44L94 44Q92 80 74 82L26 82Q8 80 6 44Z',c,0.8);L('M28 84L24 93M72 84L76 93',C.gold,6);},
  alien(c){ S('M30 90C30 72 38 66 50 66C62 66 70 72 70 90Z',C.silver);S('M50 74C24 70 8 34 22 18C36 4 64 4 78 18C92 34 76 70 50 74Z',c,0.7);for(const s of [-1,1]){ x.save();x.translate(50+s*16,40);x.rotate(s*-0.6);S(E(0,0,8,13),INK,0.9);x.restore();} L('M44 62L56 62',INK,2.4);},
  scissors(c){ S('M44 54L74 4L80 10L54 60Z',C.silver,0.8);S('M56 54L26 4L20 10L46 60Z','#dbe2e7',0.8);for(const a of [32,68]) L(E(a,76,13),c===C.silver?C.red:c,7);L('M46 58L38 66M54 58L62 66',c===C.silver?C.red:c,6);F(E(50,56,3),INK);},
  bin(c){ S('M20 30L80 30L74 92L26 92Z',c);S(R(14,20,72,11,4),mix(c,0.15));S(R(40,12,20,8,3),mix(c,-0.1));for(const a of [36,50,64]) L(`M${a} 40L${50+(a-50)*0.8} 84`,'rgba(0,0,0,.3)',3.4);},
  mask(){ S('M4 40Q28 26 50 42Q72 26 96 40Q92 72 68 66Q56 62 50 54Q44 62 32 66Q8 72 4 40Z',INK);for(const a of [30,70]) F(E(a,49,9,7),'#fff');},
  butterfly(c){ for(const s of [-1,1]){ x.save();x.translate(50,0);x.scale(s,1);S('M2 48C8 10 46 6 44 32C44 48 24 54 2 52Z',c);S('M2 52C26 54 40 66 32 80C22 92 6 78 2 58Z',mix(c,-0.2));F(E(28,28,6),'#fff4dc');F(E(20,70,4),'#fff4dc');x.restore();} S(E(50,52,4,24),INK);L('M48 30Q42 16 34 14M52 30Q58 16 66 14',INK,2.4);},
  spider(c){ L('M50 0L50 40','#aaa',2);for(const s of [-1,1]) for(let i=0;i<4;i++) L(`M50 58Q${50+s*26} ${30+i*14} ${50+s*(34+i*3)} ${56+i*12}`,INK,3.4);S(E(50,62,19,20),c);S(E(50,42,11),c);eyes(50,41,4.5,3);F(E(45,40,1.6),'#fff');F(E(54,40,1.6),'#fff');},
  web(c){ const q=c===C.blue?C.blue:'#a9b2ba';for(let i=0;i<8;i++){ const t=i*TAU/8+0.2;L(`M50 50L${50+Math.cos(t)*44} ${50+Math.sin(t)*44}`,q,2.4);} for(const r of [14,27,40]){ let d='';for(let i=0;i<9;i++){ const t=i*TAU/8+0.2,m=t-TAU/16;d += i?`Q${50+Math.cos(m)*r*0.78} ${50+Math.sin(m)*r*0.78} ${50+Math.cos(t)*r} ${50+Math.sin(t)*r}`:`M${50+Math.cos(t)*r} ${50+Math.sin(t)*r}`;} L(d,q,2.4);} },
};
const EXTRA = { tie: 'red', mug: 'teal', candle: 'cream', drop: 'blue', coin: 'gold', heart: 'red', paper: 'white', phone: 'blue', star: 'yellow', note: 'green', bolt: 'yellow', flag: 'red', person: 'teal', crowd: 'gold', flower: 'pink', bug: 'green', umbrella: 'red', book: 'blue', sign: 'red', bird: 'yellow', clock: 'white', cow: 'white', tree: 'green', hat: 'white', house: 'red', moon: 'gold', sofa: 'green', cloud: 'white', string: 'red', bone: 'cream', chair: 'red', sun: 'gold', lock: 'gold', jar: 'gold', spiral: 'brown', ghost: 'white', bag: 'red', drum: 'red', plane: 'white' };
export const shapes = Object.keys(DRAW), extras = Object.keys(EXTRA).concat('glasses', 'weight', 'chart', 'hook', 'mask');
const cache = new Map();
export function sprite(pic, size = 132) {
  const key = pic + size; if (cache.has(key)) return cache.get(key);
  const img = layer(size, size, (ctx) => { x = ctx;
    const [shape, color, extra] = pic.split(' '), k = size / 100; x.scale(k, k); x.save(); x.translate(56, 91); x.scale(1, 0.15); const g = x.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, 'rgba(50,25,15,.45)'); g.addColorStop(1, 'rgba(50,25,15,0)'); x.fillStyle = g; x.fillRect(-50, -50, 100, 100); x.restore();
    x.save(); x.translate(5, 4); x.scale(0.9, 0.9); DRAW[shape](C[color]); x.restore();
    if (extra === 'mask') { x.save(); x.translate(20, 16); x.scale(0.5, 0.5); DRAW.mask(); x.restore(); } else if (extra) { x.save(); x.translate(50, 48); x.scale(0.5, 0.5); x.shadowColor = 'rgba(40,20,10,.55)'; x.shadowBlur = 5 * k; x.shadowOffsetX = x.shadowOffsetY = 1.5 * k; F(E(50, 52, 47), '#fff8e8'); x.shadowColor = 'transparent'; x.translate(11, 11); x.scale(0.78, 0.78); DRAW[extra](C[EXTRA[extra]] || C.gold); x.restore(); }
    x.setTransform(1, 0, 0, 1, 0, 0); grain(x, size, size, pic.length * 7 + pic.charCodeAt(1), 7);
  });
  cache.set(key, img); return img;
}

// The kitchen counter: saucers on the left, the kettle on its ring on the right.
export const W = 720, H = 300, SLOTS = [{ x: 106, y: 176 }, { x: 266, y: 176 }], KETTLE = { x: 520, y: 236 };
const lin = (x, a, b, c, d, ...s) => { const g = x.createLinearGradient(a, b, c, d); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
const glow = (x, a, b, r, rgb, k) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${rgb},${k})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
export const counter = () => layer(W * 2, H * 2, (ctx) => { x = ctx;
  x.scale(2, 2); const r = rng('tiles');
  x.fillStyle = '#c9bda3'; x.fillRect(0, 0, W, H); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = i * 61 - 6, b = j * 49 - 8, c = r() < 0.14 ? '#5f9c94' : '#efe6d2'; x.fillStyle = lin(x, a, b, a + 50, b + 46, shade(c, 0.25), c, shade(c, -0.14)); x.beginPath(); x.roundRect(a, b, 58, 46, 4); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(a + 4, b + 42); x.lineTo(a + 4, b + 4); x.lineTo(a + 54, b + 4); x.stroke(); }
  x.drawImage(wood(720, 150, 12, '#9c6538'), 0, 166, W, 140); x.fillStyle = 'rgba(255,236,200,.5)'; x.fillRect(0, 166, W, 2); x.fillStyle = 'rgba(30,12,5,.3)'; x.fillRect(0, 160, W, 6);
  S(R(392, 238, 262, 30, 10), '#30343d', 0.5); S(E(520, 240, 96, 14), '#4a505c', 0.3); S(E(622, 254, 8), C.silver, 0.8);
  for (const s of SLOTS) { x.save(); x.translate(s.x + 8, s.y + 66); x.scale(1, 0.24); glow(x, 0, 0, 82, '30,10,5', 0.55); x.restore(); S(E(s.x, s.y + 54, 68, 19), '#f7f1e4', 0.7); S(E(s.x, s.y + 52, 50, 12), '#e6dcc8', 0.3); L(E(s.x, s.y + 53, 60, 16), '#5f9c94', 2.4); }
  L('M178 214L194 214M186 206L186 222', '#f7f1e4', 6); L('M344 214Q366 206 386 214M376 206L387 214L376 222', '#f7f1e4', 5);
  glow(x, 180, 0, 380, '255,240,205', 0.42); vignette(x, W, H, 0.34); grain(x, W * 2, H * 2, 5, 8);
});
// Face: -1 cross, 0 calm, 1 pleased. boil: 0..1.
export function kettle(ctx, t, face, boil, blink) { x = ctx;
  const { x: a, y: b } = KETTLE, j = boil * Math.sin(t * 8) * 1.4; x.save(); x.translate(a - 4, b + 5); x.scale(1, 0.18); glow(x, 0, 0, 118, '255,110,40', 0.35 + boil * 0.4); x.restore();
  x.save(); x.translate(a + j, b); const c = '#c65a3c';
  L('M-58 -116C-62 -196 62 -196 58 -116', '#3b2a24', 15); L('M-56 -122C-58 -186 40 -190 52 -132', 'rgba(255,230,200,.35)', 3); S('M62 -62C92 -66 92 -112 116 -122L128 -112C112 -96 116 -40 66 -28Z', c, 0.6); S(E(121, -118, 11, 6), '#5c2415', 0);
  S('M-84 -46C-84 -104 -46 -126 0 -126C46 -126 84 -104 84 -46C84 -14 62 0 0 0C-62 0 -84 -14 -84 -46Z', c, 0.75); S(E(0, -124 - boil * 5 * Math.sin(t * 6) ** 2, 44, 11), mix(c, 0.12), 0.7); S(E(0, -139 - boil * 5 * Math.sin(t * 6) ** 2, 10), '#3b2a24', 0.9);
  for (const s of [-1, 1]) { F(E(s * 27, -66, 13, 14), '#fffaf0'); F(E(s * 27 - 3, -64, 5.4, 6), INK); F(E(s * 27 - 5, -67, 1.9), '#fff'); if (blink > 0) { x.save(); x.beginPath(); x.rect(s * 27 - 15, -82, 30, 30 * blink); x.clip(); F(E(s * 27, -66, 13.6, 14.6), '#b34c31'); x.restore(); } L(`M${s * 14} ${-88 - face * 4 + (face < 0 ? 6 : 0)}Q${s * 27} ${-96 - face * 3} ${s * 40} ${-88 - (face < 0 ? 5 : 0)}`, '#5c2415', 5); }
  L(face >= 0 ? `M-14 -38Q0 ${-34 + face * 14} 14 -38` : 'M-14 -32Q0 -42 14 -32', '#5c2415', 4.5); for (const s of [-1, 1]) { x.globalAlpha = 0.35; F(E(s * 50, -46, 10, 6), '#ff9c7a'); x.globalAlpha = 1; } x.restore();
}
export function steam(x, t, n) { for (let i = 0; i < n; i++) { const u = (t * 0.5 + i / n) % 1; glow(x, KETTLE.x + 126 + Math.sin(u * 5 + i) * 16 + u * 24, KETTLE.y - 128 - u * 104, 16 + u * 30, '255,255,255', 0.5 * (1 - u)); } }
// Customers are drawn from three numbers.
export const customer = (n) => layer(120, 120, (ctx) => { x = ctx;
  x.scale(1.2, 1.2); const r = rng(`guest${n}`), skin = r.pick([SKIN, '#b87c55', '#8a5638', '#f0c8a4']), hair = r.pick(['#3a2a22', '#8b5a30', '#d9b46a', '#b9b4ac', '#6d2f22']), coat = r.pick([C.teal, C.red, C.blue, C.green, C.purple, C.gold]); x.beginPath(); x.arc(50, 50, 48, 0, 7); x.clip(); x.fillStyle = lin(x, 0, 0, 100, 100, '#f7e6bf', '#c99a5c'); x.fillRect(0, 0, 100, 100);
  if (n % 3 === 1) S('M22 40C14 0 86 0 78 40L82 76L18 76Z', hair); S('M6 104C6 74 28 70 50 70C72 70 94 74 94 104Z', coat); S('M38 70L50 84L62 70Z', '#f7f1e4'); S(B(42, 58, 16, 16), mix(skin, -0.12)); S(E(50, 42, 21, 24), skin);
  if (n % 3 === 0) S('M28 40C22 6 78 6 72 40C66 24 36 22 28 40Z', hair); if (n % 3 === 1) S('M29 38C30 12 70 12 71 38C62 24 46 22 29 38Z', hair); if (n % 3 === 2) { S('M28 32C30 8 70 8 72 32Z', coat); S(R(22, 29, 56, 7, 3), mix(coat, -0.2)); }
  eyes(50, 43, 8.5, 2.8); if (n % 4 === 1) for (const a of [41, 59]) L(E(a, 43, 7), INK, 2); L(n % 5 === 0 ? 'M42 56L58 56' : n % 5 === 1 ? 'M42 57Q50 52 58 57' : 'M42 54Q50 61 58 54', '#93503c', 2.6); L(`M36 ${33 - n % 3}L46 ${34 - n % 2 * 3}M54 ${34 - n % 2 * 3}L64 ${33 - n % 3}`, mix(hair, -0.2), 3); if (n % 4 === 3) S('M36 52Q50 46 64 52Q58 58 50 54Q42 58 36 52Z', hair);
});
