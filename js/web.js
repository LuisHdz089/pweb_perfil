/* Fondo del hero: una telaraña elástica que vibra con el puntero y un héroe en pixel art que cuelga de ella. */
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

  /*
   * Pixel art original: cuelga de cabeza y programa en su laptop.
   * Cada fila es la mitad izquierda; la derecha es su reflejo. Cada letra es un color de PALETTE.
   */
  const PALETTE = {
    k: '#0a0d1f', r: '#e0202f', d: '#9c1220', b: '#2f5be0', n: '#1c3687',
    w: '#ffffff', g: '#c3cbe6', s: '#c3cbe6', t: '#7d88ab'
  };
  const SPRITE = [
    '..............k.',
    '............kkrk',
    '...........krrrr',
    '.........kkrrrrr',
    '........krrrrrrd',
    '.......krrrrrrdk',
    '.....kkbrrrrrkk.',
    '....kbbbrrrrk...',
    '...kbbbbrrdk....',
    '..kbbbbbrdk.....',
    '.kbbbbbbdk......',
    'kbbbbbbbkk......',
    'knbbbbbbbbk.....',
    '.knbbbbbbbbkk...',
    '..knbbbbbbbbbk..',
    '...knnbbbbbbbbk.',
    '....knnbbbbbbbbk',
    '.....kknbbbbbbbb',
    '.......knnbbbbbb',
    '........knnbbbbb',
    '.......ktttttttt',
    '.....kkktsssssss',
    '...kkrbbbsssssss',
    '..krrrbbbsssssss',
    '.krrrrbbbsssssss',
    'krrrrrrbtsssssss',
    'krrrrrrrtsssssss',
    'krrrrrrrrrtttttt',
    '.krrrrrrrrrrrrbb',
    '..kkkddddddbbbbb',
    '.....kkdddbbnnnr',
    '.......kbbnrrrrr',
    '......kbbnrrrrrr',
    '.....kbbnrrrrrrr',
    '....knbndrrrrrrr',
    '....kbbnrrkkkkrr',
    '...knbbdrkwwwwkr',
    '...knbndkwwwwwkr',
    '...knbndkwwwwwkr',
    '...knbbdkggggkkr',
    '...knbbdkkggkkrr',
    '...knbbndrrrrrrr',
    '...knnbbddrrrrrr',
    '....knbbnddrrrrr',
    '....knnbbndddrrr',
    '.....knnbbbndddd',
    '.....knnnbbbbnnn',
    '......knnnbbbbbb',
    '.......kknnnbbbb',
    '.........knnnnnn',
    '..........kkknnn',
    '.............kkk'
  ];

  function paintSprite(blinking) {
    const image = document.createElement('canvas');
    const half = SPRITE[0].length;
    image.width = half * 2;
    image.height = SPRITE.length;
    const c = image.getContext('2d');
    const dot = (color, x, y) => { c.fillStyle = color; c.fillRect(x, y, 1, 1); };
    SPRITE.forEach((row, y) => [...row].forEach((key, x) => {
      if (key === '.') return;
      let color = PALETTE[key];
      // Al parpadear, los ojos quedan como una línea.
      if (blinking && 'wg'.includes(key)) color = y === 38 ? PALETTE.k : PALETTE.r;
      dot(color, x, y);
      dot(color, half * 2 - 1 - x, y);
    }));
    // "</>" en la tapa de la laptop: se lee igual de cabeza.
    [[13, 16, 18], [12, 16, 19], [12, 15, 19], [13, 15, 18]].forEach((xs, i) => xs.forEach((x) => dot(PALETTE.k, x, 22 + i)));
    return image;
  }
  const sprite = paintSprite(false);
  const spriteBlink = paintSprite(true);

  const hero = canvas.parentElement;
  let width = 0;
  let height = 0;
  let center = { x: 0, y: 0 };
  let nodes = [];        // nodes[anillo][hilo]
  let hanger = { rest: 0, length: 0, scale: 1, x: 0, y: 0 };
  let webColor = '';
  let frame = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;

  function readColors() {
    webColor = getComputedStyle(document.documentElement).getPropertyValue('--web').trim();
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
    const scale = small ? 1.5 : height < 700 ? 2 : 3;
    let rest = height * 0.2;
    if (small) {
      // En pantallas chicas cuelga a la altura de los íconos sociales, donde no hay texto.
      const row = hero.querySelector('.social').getBoundingClientRect();
      rest = row.top - canvas.getBoundingClientRect().top - center.y;
    }
    hanger = { rest, length: rest, scale, x: center.x, y: center.y + rest };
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

    // El héroe trepa por su hilo cuando el puntero se acerca y vuelve a bajar cuando se aleja.
    const middle = hanger.y + (SPRITE.length * hanger.scale) / 2;
    const near = pointer.active && Math.hypot(pointer.x - hanger.x, pointer.y - middle) < 120;
    const target = near ? hanger.rest * 0.35 : hanger.rest + Math.sin(time * 0.6) * 6;
    hanger.length += (target - hanger.length) * (1 - Math.exp(-dt * (near ? 5 : 1.1)));
    const swing = Math.sin(time * 1.1) * 0.045;
    hanger.x = center.x + Math.sin(swing) * hanger.length;
    hanger.y = center.y + Math.cos(swing) * hanger.length;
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

  function drawHanger() {
    const { scale } = hanger;
    // Posición entera: los píxeles del dibujo se mantienen nítidos.
    const x = Math.round(hanger.x);
    const y = Math.round(hanger.y);
    ctx.strokeStyle = `rgba(${webColor}, .75)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(center.x, center.y);
    ctx.lineTo(x, y + scale);
    ctx.stroke();

    const blink = time % 4.6 > 4.45;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(blink ? spriteBlink : sprite, x - (sprite.width * scale) / 2, y, sprite.width * scale, sprite.height * scale);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawWeb();
    drawHanger();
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
  document.fonts.ready.then(resize); // la fuente mueve los íconos sociales
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(canvas);

  readColors();
  resize();
  sync();
})();
