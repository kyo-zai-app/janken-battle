/* Read-only scenery: no game state, input events, asset registry or round clock.
   The complete painting underlies every bit of motion, including the still setting. */
(() => {
  'use strict';
  const stage = document.getElementById('arena');
  if (!stage) return;
  const child = (parent, className) => {
    const node = document.createElement('span');
    node.className = className;
    parent.append(node);
    return node;
  };
  const root = document.createElement('div');
  root.id = 'wind-scene';
  root.setAttribute('aria-hidden', 'true');
  root.dataset.breeze = 'on';
  stage.prepend(root);
  const plate = child(root, 'wind-painting');
  const breeze = child(plate, 'wind-breeze');

  // Soft windows on the same painting, registered in its own coordinates.
  // Only a fern tip or hanging sprig moves, not the tree or the camera.
  const pct = n => n * 100 + '%';
  for (const [name, x, y, w, h, tx, ty, mask] of [
    ['crosier', 0, 475, 337, 437, 55, 840, 'ellipse 71% 52% at 16% 51%'],
    ['ivy', 1327, 45, 187, 311, 1411, 75, 'ellipse 48% 56% at 50% 48%'],
    ['sedge', 1293, 475, 243, 349, 1527, 735, 'ellipse 74% 52% at 80% 52%']
  ]) {
    const patch = child(breeze, 'wind-sprig wind-' + name);
    const fade = 'radial-gradient(' + mask + ', black 0%, black 64%, transparent 99%)';
    Object.assign(patch.style, {
      left: pct(x / 1536), top: pct(y / 1024),
      width: pct(w / 1536), height: pct(h / 1024),
      transformOrigin: pct((tx - x) / w) + ' ' + pct((ty - y) / h),
      // Paint only this bounded patch. The background's internal origin is
      // pinned to the parent drawing before applying any gentle sway.
      backgroundSize: pct(1536 / w) + ' ' + pct(1024 / h),
      backgroundPosition: pct(x / (1536 - w)) + ' ' + pct(y / (1024 - h)),
      webkitMaskImage: fade, maskImage: fade
    });
  }
  // Keep the little sun pools local so the whole backdrop need not be repainted.
  for (const [x, y, w, h, phase] of [
    [45, 48, 21, 16, -2.6], [59, 58, 21, 11, -7.3],
    [27, 31, 11, 13, -3.1]
  ]) {
    const pool = child(breeze, 'wind-light');
    Object.assign(pool.style, {
      left: (x - w / 2) + '%', top: (y - h / 2) + '%',
      width: w + '%', height: h + '%', animationDelay: phase + 's'
    });
  }
  for (const [x, y, s, delay, duration] of [
    [41, 20, 4, 6, 9], [42.5, 30, 2.5, 3, 6.8],
    [47, 36, 3, 5, 7.4], [49.5, 40, 4, 1.5, 10.3],
    [24.8, 33, 2.8, 0, 10], [85, 23, 2.7, 2.8, 9.6]
  ]) {
    const speck = child(breeze, 'wind-dust');
    Object.assign(speck.style, {
      left: x + '%', top: y + '%', width: s + 'px', height: s + 'px',
      animationDelay: -delay + 's', animationDuration: duration + 's'
    });
  }
  for (const name of ['amber', 'copper']) {
    const fall = child(breeze, 'wind-fall wind-' + name);
    const drift = child(fall, 'wind-drift');
    child(drift, 'wind-leaf');
  }
  const size = () => {
    const box = plate.getBoundingClientRect();
    if (box.width && box.height) {
      root.style.setProperty('--wx', box.width / 100 + 'px');
      root.style.setProperty('--wy', box.height / 100 + 'px');
    }
  };
  if (typeof ResizeObserver === 'function') new ResizeObserver(size).observe(plate);
  else window.addEventListener('resize', size, { passive: true });
  size();
  document.addEventListener('visibilitychange', () => {
    root.toggleAttribute('data-rest', document.hidden);
  });
})();
