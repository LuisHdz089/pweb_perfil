/* Fondo del hero: red de nodos que se aparta con suavidad del puntero. */
(() => {
  const canvas = document.getElementById('network');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;

  const LINK = 150;      // distancia máxima para unir dos nodos
  const REACH = 190;     // radio de influencia del puntero
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, power: 0, target: 0 };

  let nodes = [];
  let width = 0;
  let height = 0;
  let color = '34, 211, 238';
  let frame = 0;
  let last = 0;
  let onScreen = true;

  const readColor = () => {
    color = getComputedStyle(document.documentElement).getPropertyValue('--net').trim() || color;
  };

  const makeNode = () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 5 + Math.random() * 9; // px por segundo
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      dx: 0, // desplazamiento causado por el puntero
      dy: 0,
      r: 1.2 + Math.random() * 1.6
    };
  };

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const sx = width ? box.width / width : 1;
    const sy = height ? box.height / height : 1;
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    nodes.forEach((n) => { n.x *= sx; n.y *= sy; });
    const count = Math.max(24, Math.min(110, Math.round((width * height) / 12500)));
    while (nodes.length < count) nodes.push(makeNode());
    nodes.length = count;
    draw();
  }

  function step(dt) {
    const ease = 1 - Math.exp(-dt * 4);
    pointer.power += (pointer.target - pointer.power) * ease;

    for (const n of nodes) {
      n.x += n.vx * dt;
      n.y += n.vy * dt;
      if (n.x < 0 || n.x > width) { n.vx *= -1; n.x = Math.max(0, Math.min(width, n.x)); }
      if (n.y < 0 || n.y > height) { n.vy *= -1; n.y = Math.max(0, Math.min(height, n.y)); }

      const ox = n.x - pointer.x;
      const oy = n.y - pointer.y;
      const dist = Math.hypot(ox, oy) || 1;
      const push = dist < REACH ? (1 - dist / REACH) * 34 * pointer.power : 0;
      n.dx += ((ox / dist) * push - n.dx) * ease;
      n.dy += ((oy / dist) * push - n.dy) * ease;
    }
  }

  function line(x1, y1, x2, y2, alpha) {
    ctx.strokeStyle = `rgba(${color}, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const ax = a.x + a.dx;
      const ay = a.y + a.dy;
      for (let j = i + 1; j < nodes.length; j++) {
        const bx = nodes[j].x + nodes[j].dx;
        const by = nodes[j].y + nodes[j].dy;
        const d = Math.hypot(ax - bx, ay - by);
        if (d < LINK) line(ax, ay, bx, by, (1 - d / LINK) * 0.38);
      }
      if (pointer.power > 0.01) {
        const d = Math.hypot(ax - pointer.x, ay - pointer.y);
        if (d < REACH) line(ax, ay, pointer.x, pointer.y, (1 - d / REACH) * 0.5 * pointer.power);
      }
      ctx.fillStyle = `rgba(${color}, .8)`;
      ctx.beginPath();
      ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }

  // Solo se anima si el hero está a la vista, la pestaña activa y el usuario acepta movimiento.
  function sync() {
    const run = onScreen && !document.hidden && !reduced.matches;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
    pointer.target = 1;
  });
  hero.addEventListener('pointerleave', () => { pointer.target = 0; });

  document.addEventListener('visibilitychange', sync);
  document.addEventListener('themechange', () => { readColor(); draw(); });
  reduced.addEventListener('change', sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(canvas);

  readColor();
  resize();
  sync();
})();
