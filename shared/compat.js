// Safari before 16 has no roundRect.
const P = globalThis.CanvasRenderingContext2D?.prototype;
if (P && !P.roundRect) P.roundRect = function (x, y, w, h, r = 0) {
  const q = Math.min(Array.isArray(r) ? r[0] : r, Math.abs(w) / 2, Math.abs(h) / 2);
  this.moveTo(x + q, y); this.arcTo(x + w, y, x + w, y + h, q); this.arcTo(x + w, y + h, x, y + h, q);
  this.arcTo(x, y + h, x, y, q); this.arcTo(x, y, x + w, y, q); this.closePath();
};
