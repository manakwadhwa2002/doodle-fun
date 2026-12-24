import { layer } from '../../shared/art.js';
import { desk, crown, hand, fog, glass, words, S, C } from './art.js';
export function thumb(ctx, w, h) {
  ctx.save(); ctx.scale(w / S, w / S); ctx.translate(0, -100); ctx.drawImage(desk(), 0, 0); crown(ctx, false); hand(ctx, 2.2);
  ctx.drawImage(layer(S, S, (c) => { // fog with a soft finger wipe across the top
    c.drawImage(fog(), 0, 0); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round';
    for (let k = 0; k < 8; k++) { c.globalAlpha = 0.34; c.lineWidth = 262 - k * 11; c.beginPath(); c.moveTo(90, 330); c.quadraticCurveTo(360, 170, 640, 270); c.stroke(); }
  }), 0, 0);
  words(ctx, '7.3 s', C.y + 90, 104, { ink: '#2c4246', edge: 'rgba(240,250,250,.55)' }); ctx.drawImage(glass(), 0, 0); ctx.restore();
}
