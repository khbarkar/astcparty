// Animated film grain on a canvas overlay (the "canvas layer" of the hybrid design).
(function () {
  const c = document.createElement('canvas');
  c.id = 'grain';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, frames = [], i = 0;

  function makeFrame() {
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let p = 0; p < d.length; p += 4) {
      const v = Math.random() * 255;
      d[p] = d[p + 1] = d[p + 2] = v;
      d[p + 3] = 255;
    }
    return img;
  }
  function resize() {
    // Low-res grain scaled up keeps it cheap on phones
    w = c.width = Math.ceil(window.innerWidth / 2);
    h = c.height = Math.ceil(window.innerHeight / 2);
    frames = [makeFrame(), makeFrame(), makeFrame(), makeFrame()];
  }
  let last = 0;
  function tick(t) {
    if (t - last > 90) { ctx.putImageData(frames[i++ % frames.length], 0, 0); last = t; }
    if (!reduce) requestAnimationFrame(tick);
  }
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(tick);
})();
