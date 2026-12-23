/* Fondo del hero: una telaraña elástica que vibra con el puntero y una araña que cuelga de ella. */
(() => {
  const canvas = document.getElementById('web');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;

  const SPOKES = 18;
  const RINGS = 11;
  const REACH = 170;     // radio de influencia del puntero
  const PUSH = 1500;     // fuerza del puntero
  const STIFF = 26;      // qué tanto vuelve cada nodo a su sitio
  const SPREAD = 55;     // qué tanto se contagia la vibración a los nodos vecinos
  const DAMP = 4.5;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, active: false };
  // Irregularidad fija, para que la tela se vea tejida a mano y no cambie al redimensionar.
  const jitter = Array.from({ length: SPOKES }, (_, i) => Math.sin(i * 12.9898) * 0.07);

  let width = 0;
  let height = 0;
  let center = { x: 0, y: 0 };
  let nodes = [];        // nodes[anillo][hilo]
  let spider = { rest: 0, length: 0, size: 1, x: 0, y: 0 };
  let webColor = '';
  let spiderColor = '';
  let frame = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;

  function readColors() {
    const css = getComputedStyle(document.documentElement);
    webColor = css.getPropertyValue('--web').trim();
    spiderColor = css.getPropertyValue('--spider').trim();
  }

  function build() {
    const small = width < 700;
    center = small ? { x: width * 0.86, y: 96 } : { x: width * 0.79, y: height * 0.32 };
    const radius = small ? Math.max(width, 420) : Math.max(width * 0.52, height * 0.75);
    nodes = Array.from({ length: RINGS }, (_, r) => Array.from({ length: SPOKES }, (_, s) => {
      const angle = (s / SPOKES) * Math.PI * 2 + jitter[s];
      const dist = radius * ((r + 1) / RINGS) ** 1.35;
      return { x: center.x + Math.cos(angle) * dist, y: center.y + Math.sin(angle) * dist, dx: 0, dy: 0, vx: 0, vy: 0 };
    }));
    const rest = small ? 62 : height * 0.27;
    spider = { rest, length: rest, size: small ? 0.72 : 1.15, x: center.x, y: center.y + rest };
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    draw();
  }

  function step(dt) {
    time += dt;
    for (let r = 0; r < RINGS; r++) {
      for (let s = 0; s < SPOKES; s++) {
        const n = nodes[r][s];
        const left = nodes[r][(s + SPOKES - 1) % SPOKES];
        const right = nodes[r][(s + 1) % SPOKES];
        const inner = r ? nodes[r - 1][s] : null;
        const outer = nodes[Math.min(r + 1, RINGS - 1)][s];
        const avgX = (left.dx + right.dx + outer.dx + (inner ? inner.dx : 0)) / 4;
        const avgY = (left.dy + right.dy + outer.dy + (inner ? inner.dy : 0)) / 4;
        // Brisa: ondula suavemente toda la tela.
        let ax = Math.sin(time * 0.9 + n.y * 0.006) * 70 - n.dx * STIFF + (avgX - n.dx) * SPREAD - n.vx * DAMP;
        let ay = Math.cos(time * 0.7 + n.x * 0.006) * 70 - n.dy * STIFF + (avgY - n.dy) * SPREAD - n.vy * DAMP;
        if (pointer.active) {
          const ox = n.x + n.dx - pointer.x;
          const oy = n.y + n.dy - pointer.y;
          const dist = Math.hypot(ox, oy) || 1;
          if (dist < REACH) {
            const push = (1 - dist / REACH) * PUSH;
            ax += (ox / dist) * push;
            ay += (oy / dist) * push;
          }
        }
        n.vx += ax * dt;
        n.vy += ay * dt;
      }
    }
    for (const ring of nodes) for (const n of ring) { n.dx += n.vx * dt; n.dy += n.vy * dt; }

    // La araña trepa por su hilo cuando el puntero se acerca y vuelve a bajar cuando se aleja.
    const scared = pointer.active && Math.hypot(pointer.x - spider.x, pointer.y - spider.y) < 130;
    const target = scared ? spider.rest * 0.3 : spider.rest + Math.sin(time * 0.6) * 7;
    spider.length += (target - spider.length) * (1 - Math.exp(-dt * (scared ? 5 : 1.1)));
    const swing = Math.sin(time * 1.1) * 0.05;
    spider.x = center.x + Math.sin(swing) * spider.length;
    spider.y = center.y + Math.cos(swing) * spider.length;
  }

  function drawWeb() {
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${webColor}, .34)`;
    ctx.beginPath();
    for (let s = 0; s < SPOKES; s++) {
      ctx.moveTo(center.x, center.y);
      for (const ring of nodes) ctx.lineTo(ring[s].x + ring[s].dx, ring[s].y + ring[s].dy);
    }
    ctx.stroke();

    nodes.forEach((ring, r) => {
      ctx.strokeStyle = `rgba(${webColor}, ${0.42 - (r / RINGS) * 0.22})`;
      ctx.beginPath();
      ctx.moveTo(ring[0].x + ring[0].dx, ring[0].y + ring[0].dy);
      for (let s = 0; s < SPOKES; s++) {
        const a = ring[s];
        const b = ring[(s + 1) % SPOKES];
        const bx = b.x + b.dx;
        const by = b.y + b.dy;
        const mx = (a.x + a.dx + bx) / 2;
        const my = (a.y + a.dy + by) / 2;
        // El hilo entre dos radios se curva hacia el centro.
        ctx.quadraticCurveTo(mx + (center.x - mx) * 0.13, my + (center.y - my) * 0.13, bx, by);
      }
      ctx.stroke();
    });

    ctx.fillStyle = `rgba(${webColor}, .6)`;
    ctx.beginPath();
    for (const ring of nodes) {
      for (const n of ring) {
        ctx.moveTo(n.x + n.dx + 1.4, n.y + n.dy);
        ctx.arc(n.x + n.dx, n.y + n.dy, 1.4, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }

  // Patas de un lado: [rodilla x, y, punta x, y]; el otro lado es su reflejo.
  const LEGS = [[11, -15, 9, -30], [17, -9, 23, -21], [17, 6, 24, 17], [11, 12, 12, 29]];

  function drawSpider() {
    ctx.strokeStyle = `rgba(${webColor}, .75)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(spider.x, spider.y);
    ctx.stroke();

    ctx.save();
    ctx.translate(spider.x, spider.y);
    ctx.rotate(Math.atan2(center.x - spider.x, spider.y - center.y));
    ctx.scale(spider.size, spider.size);
    ctx.translate(0, 12);
    ctx.fillStyle = ctx.strokeStyle = spiderColor;
    ctx.lineWidth = 2;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    LEGS.forEach(([kx, ky, tx, ty], i) => {
      const twitch = Math.sin(time * 2.2 + i * 1.7) * 1.3;
      for (const side of [-1, 1]) {
        ctx.moveTo(side * 3, 3 + i);
        ctx.lineTo(side * kx, ky + twitch);
        ctx.lineTo(side * tx, ty + twitch);
      }
    });
    ctx.stroke();
    // Cuelga cabeza abajo: abdomen arriba, cabeza abajo.
    ctx.beginPath();
    ctx.ellipse(0, -5, 6.5, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 7, 4.6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawWeb();
    drawSpider();
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    // Dos pasos por cuadro mantienen estables los resortes aunque bajen los FPS.
    step(dt / 2);
    step(dt / 2);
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
    pointer.active = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.active = false; });

  document.addEventListener('visibilitychange', sync);
  document.addEventListener('themechange', () => { readColors(); draw(); });
  reduced.addEventListener('change', sync);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(canvas);

  readColors();
  resize();
  sync();
})();
