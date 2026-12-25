// Live dust background. Settings are in CONFIG.DUST (config.js)
(() => {
  const S = CONFIG.DUST;
  if (!S.ON || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas');
  c.id = 'dust'; c.setAttribute('aria-hidden', 'true');
  document.body.prepend(c);
  const x = c.getContext('2d');
  // one soft round sprite per colour, so drawing stays fast
  const sprites = S.COLORS.map(col => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, col); r.addColorStop(1, col + '00');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return s;
  });
  let W, H, P = [], last = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const make = (px = rnd(0, W), py = rnd(0, H), vx = 0, vy = 0, life = Infinity) => ({
    x: px, y: py, vx, vy, life, r: rnd(4, 34), fall: rnd(.12, .45),
    s: sprites[Math.random() * sprites.length | 0]
  });
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    P = Array.from({ length: Math.min(S.AMOUNT, W / 8 | 0) }, () => make());
  }
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => {
    const p = { x: e.clientX, y: e.clientY };
    if (last) {
      const dx = p.x - last.x, dy = p.y - last.y;
      for (const d of P) {
        const f = 1 - Math.hypot(d.x - p.x, d.y - p.y) / 160;
        if (f > 0) { d.vx += dx * f * .08; d.vy += dy * f * .08; }
      }
      if (P.length < S.AMOUNT + 120 && Math.hypot(dx, dy) > 3)
        P.push(make(p.x + rnd(-12, 12), p.y + rnd(-12, 12), dx * .06, dy * .06, 260));
    }
    last = p;
  }, { passive: true });
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(n => document.documentElement.addEventListener(n, () => last = null));
  (function frame(t = 0) {
    x.clearRect(0, 0, W, H);
    P = P.filter(d => d.life-- > 0);
    for (const d of P) {
      d.vx = d.vx * .96 + Math.sin(d.y * .012 + t * .0005) * .012;
      d.vy *= .96;
      d.x += d.vx; d.y += d.vy + d.fall;
      if (d.y > H + 40) { d.y = -40; d.x = rnd(0, W); }
      d.x = (d.x + W) % W;
      x.globalAlpha = S.STRENGTH * Math.min(1, d.life / 90);
      x.drawImage(d.s, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
    }
    requestAnimationFrame(frame);
  })();
})();
