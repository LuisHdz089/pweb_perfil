/*
 * Fondo del hero en pixel art: un héroe programa en su laptop, agazapado en la cornisa
 * de un edificio, con la ciudad detrás.
 * Se dibuja en baja resolución y CSS lo amplía sin suavizar. Las capas se mueven a distinta
 * velocidad con el puntero para dar profundidad. El tema oscuro es un atardecer; el claro, de día.
 */
(() => {
  const canvas = document.getElementById('scene');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  const hero = canvas.parentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const MARGIN = 14;        // píxeles extra a cada lado para que el movimiento no descubra bordes
  const FRAME_MS = 1000 / 20;

  const THEMES = {
    dark: {
      sky: ['#10142f', '#1a1c45', '#2d2759', '#4a3169', '#703c6c', '#9f4a63', '#cf6350', '#ee8b4a', '#ffbf6b'],
      stars: true,
      sun: '#ffe9a8', halo: '#ffd27d',
      cloud: ['#3a2f63', '#6b3f6c', '#b8605f'],
      hills: ['#6d4066', '#54345f'],
      far: { walls: ['#6b4069', '#5c3963', '#78486b'], lit: '#ffb978', dark: '#4e3058', chance: 0.3 },
      mid: { walls: ['#3f2f5c', '#372b55', '#4a3462'], lit: '#ffc875', dark: '#2a2145', chance: 0.34 },
      near: { walls: ['#211d40', '#1b1936', '#282247'], lit: '#ffd98a', dark: '#131229', chance: 0.3 },
      wall: { base: '#2c1f3d', brick: '#382748', edge: '#a5506a', frame: '#17122a', glass: '#4a3a68', lit: '#ffcf7d' },
      metal: ['#8f86ad', '#5f5880', '#3a3558'],
      ledge: ['#c27a78', '#6b4a68', '#3b2b4c']
    },
    light: {
      sky: ['#7db4ee', '#8fc0f1', '#a2ccf4', '#b6d8f6', '#c9e3f8', '#dbecfa', '#eaf3fb', '#f8f6ee', '#fff0d2'],
      stars: false,
      sun: '#fffdf0', halo: '#fff3c4',
      cloud: ['#ffffff', '#ffffff', '#ffffff'],
      hills: ['#a9c3e2', '#96b4d8'],
      far: { walls: ['#a5bcdb', '#97b1d4', '#b3c7e2'], lit: '#d5e4f5', dark: '#87a2c8', chance: 0.5 },
      mid: { walls: ['#7e98c4', '#728dbb', '#8ba4cc'], lit: '#bfd6f2', dark: '#5f79a8', chance: 0.45 },
      near: { walls: ['#50699c', '#486092', '#5a74a7'], lit: '#a9c7ee', dark: '#374c7a', chance: 0.4 },
      wall: { base: '#b5685c', brick: '#a35a50', edge: '#e09a86', frame: '#5b3440', glass: '#8fb7e0', lit: '#cfe5fa' },
      metal: ['#eef2fa', '#b9c4da', '#7b88a6'],
      ledge: ['#f0dccb', '#c3a598', '#8a6d6c']
    }
  };

  /* Personaje: un carácter por píxel. */
  const HERO_COLORS = {
    k: '#0a0d1f', r: '#d8232f', d: '#8f1320', b: '#2c55d4', n: '#1b2f78',
    w: '#ffffff', o: '#ff7a55', c: '#6a8cf2', l: '#9fe6ff',
    m: '#c9d1ea', t: '#7c86ab', q: '#14204a', e: '#5fe0a0', y: '#ffcf5a', u: '#f4f8ff'
  };
  const HERO = [
    '........................kkkkkk............................',
    '.......................klrrrrrk...........................',
    '......................klrrrddrrk..........................',
    '.....................kldrrdrrrrdk.........................',
    '....................klrrdrrrdrrdk.........................',
    '....................kldrdrrrrdrddk........................',
    '...................klrkkrrrdrdrddk........................',
    '...................klkwwkdrrrrrddk........................',
    '..kkk..............kkwwwwkrrrrdddk........................',
    '.kmmmkkkkk.........kkwwwkkdrdrrddk........................',
    '.kmmmmmmmmkkk......kkkwwkrdrrrrddk........................',
    '..kmqqqqmmmmmk.....klkkkdrrdrrrdkk........................',
    '..kmqeeqqqqqmmk.....klddrrrrrdrdkrkkk................kkk..',
    '..kmqqqqqqqqmmk.....klrrrrrddrrkrrdrrk..............klrdk.',
    '...kmqllllqqqmk......klrddrrrrkrddrrrrk.............kdrrk.',
    '...kmqqqqqqqqmk.......klrrrrrkdrrkkkkddk...........kkrrrk.',
    '...kmqqyqlllqmk........kkkkkkrrrkrddrkkk.........kkrdrrrk.',
    '...kmqqqqqqqqmmk...........klrdkrdrrrrrk........klrrrrdrk.',
    '....kmqeeeqqqqmk..........klrrrkrrrdrrdrk.....kkrrrrddrk..',
    '....kmqqqqqqqqmkkkkkkkkk...kldrkrrrrdrrrdkk..klrrddrrkk...',
    '....kmqqyyquqqmkmmmmkdddk..klrrrkrdrdrrrrdrkkdrrdrrrk.....',
    '.....kmmmqqqqqmkmtmtkddddkkkrrrrdkbbbbbbrdrrrrdrrrkk......',
    '......kkmmmmqqmmkmtmkdddddkmkkkrrrkkbbbbrrrrdrdrrk........',
    '........kkkmmmmmktmtmkkddddkkmmkrdrdkkbbrrdrrrrrk.........',
    '...........kkkmmkmmmmmkddddddkkrrdrrrbkkdrrrrrkk..........',
    '..............kkkkkkkkkkddddddkdrrdrrrbbkrrdrk............',
    '.................kcbbbbbkdddddkrrrrrdrbbbkkkk.............',
    '................kcbbbbbbbkddddkrrrddrrrbbbnk..............',
    '.................kcbbbbbbbkdddkddrrrrrrbbbnk..............',
    '.................knbbbbbbbbkkkbkrrrrddrbbbnnk.............',
    '.................knnbbbbbbbbbbbbkkrdrrrrbbbnk.............',
    '.................knnnnbbbbbbbbbbbbkkrdrrbbbnk.............',
    '.................knnnnnnbbbbbbbbbbbbkkdrrbbbnk............',
    '.................knnnnnknbbbbbbbbbbbbbkkrbbbnk............',
    '.................kordrrkkdnbbbbbbbbbbbbbkkbbnk............',
    '.................korrdrknkknnbbbbbbbbbbbbbkbbnk...........',
    '..................korrrdkddknnbbbbbbbbbbbbbkbnk...........',
    '..................korddrkdddkknnbbbbbbbbbbbbknk...........',
    '..................korrrrkdddddknnnbbbbbbbbbbbkk...........',
    '..................korrrdkdddddkkknnbbbbbbbbbbkk...........',
    '..................korrdrkkddddk..knnnbbbbbbbbkk...........',
    '..................kodrrrkkddddk...kknnnbbbbbbk............',
    '..................kodrrrkkdddddk....knnnbbbbk.............',
    '..................korrrdk.kodddk.....kknnnbk..............',
    '...............kkkkrrdrrk.kodddk.......kkkk...............',
    '..............kordrdrrrkdddddddk..........................',
    '.............korrdrrrrdkddddddd...........................',
    '.............kodrrdrrrdkddddddd...........................',
    '..............kkkkkkkkk...................................'
  ];
  // Cursor de la laptop (la letra "u"), que parpadea.
  const cursorY = HERO.findIndex((row) => row.includes('u'));
  const cursorX = HERO[cursorY].indexOf('u');

  const makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  // Azar con semilla: la ciudad es la misma en cada visita.
  const seeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  function paintSprite(blinking) {
    const image = makeCanvas(HERO[0].length, HERO.length);
    const c = image.getContext('2d');
    HERO.forEach((row, y) => [...row].forEach((key, x) => {
      if (key === '.') return;
      c.fillStyle = HERO_COLORS[blinking && key === 'w' ? 'k' : key];
      c.fillRect(x, y, 1, 1);
    }));
    return image;
  }
  const sprite = paintSprite(false);
  const spriteBlink = paintSprite(true);

  let W = 0;               // tamaño de la escena en píxeles "gordos"
  let H = 0;
  let theme = THEMES.dark;
  let layers = null;
  let clouds = [];
  let flicker = [];
  let perch = { x: 0, y: 0 };
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let time = 0;
  let last = 0;
  let frame = 0;
  let onScreen = true;

  /* ---------- Capas ---------- */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function paintSky(horizon, sunX) {
    const image = makeCanvas(W, H);
    const c = image.getContext('2d');
    const { sky } = theme;
    for (let y = 0; y < H; y++) {
      const t = Math.min(y / horizon, 1) * (sky.length - 1);
      const band = Math.min(Math.floor(t), sky.length - 2);
      const mix = (t - band - 0.5) * 1.9 + 0.5;
      c.fillStyle = sky[band];
      c.fillRect(0, y, W, 1);
      c.fillStyle = sky[band + 1];
      for (let x = 0; x < W; x++) {
        if (mix > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) c.fillRect(x, y, 1, 1);
      }
    }
    if (theme.stars) {
      const rnd = seeded(7);
      for (let i = 0; i < (W * H) / 1500; i++) {
        const x = Math.floor(rnd() * W);
        // Más tenues detrás del texto, para no restarle contraste.
        c.fillStyle = `rgba(255, 255, 255, ${(0.35 + rnd() * 0.6) * (x < W * 0.68 ? 0.3 : 1)})`;
        c.fillRect(x, Math.floor(rnd() * horizon * 0.5), 1, 1);
      }
    }
    // Sol con halo tramado
    const sunY = horizon - 24;
    for (let y = -26; y <= 26; y++) {
      for (let x = -26; x <= 26; x++) {
        const d = Math.hypot(x, y);
        if (d < 11) c.fillStyle = theme.sun;
        else if (d < 26 && (26 - d) / 15 > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) c.fillStyle = theme.halo;
        else continue;
        c.fillRect(sunX + x, sunY + y, 1, 1);
      }
    }
    return image;
  }

  function paintCloud(rnd, w, colors) {
    const h = Math.round(5 + w / 7);
    const image = makeCanvas(w, h);
    const c = image.getContext('2d');
    // Varios bultos sobre una base plana; el color cambia con la altura.
    const puffs = Array.from({ length: 5 }, (_, i) => ({
      x: w * (0.16 + i * 0.17), rx: w * (0.13 + rnd() * 0.07), ry: h * (0.35 + rnd() * 0.6) * (i === 0 || i === 4 ? 0.5 : 1)
    }));
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const inside = puffs.some((p) => ((x - p.x) / p.rx) ** 2 + ((h - y) / p.ry) ** 2 <= 1);
        if (!inside) continue;
        c.fillStyle = y > h * 0.72 ? colors[2] : y > h * 0.45 ? colors[1] : colors[0];
        c.fillRect(x, y, 1, 1);
      }
    }
    return image;
  }

  function paintHills(horizon) {
    const image = makeCanvas(W + MARGIN * 2, H);
    const c = image.getContext('2d');
    theme.hills.forEach((color, i) => {
      c.fillStyle = color;
      for (let x = 0; x < image.width; x++) {
        const u = x / image.width;
        const peak = 24 * Math.exp(-(((u - 0.38 - i * 0.24) / 0.17) ** 2));
        const y = horizon - 3 + i * 5 - peak - Math.sin(u * 23 + i * 2) * 2 - Math.sin(u * 61) * 1.2;
        c.fillRect(x, Math.round(y), 1, H);
      }
    });
    return image;
  }

  function paintCity(seed, { top, spread, widths, colors, window: win, roofs, parallax }) {
    const rnd = seeded(seed);
    const image = makeCanvas(W + MARGIN * 2, H);
    const c = image.getContext('2d');
    let x = -4;
    while (x < image.width) {
      const w = widths[0] + Math.floor(rnd() * (widths[1] - widths[0]));
      const y = Math.round(top + spread * (1 - rnd() ** 2.2));
      const wall = colors.walls[Math.floor(rnd() * colors.walls.length)];
      c.fillStyle = wall;
      c.fillRect(x, y, w, H - y);
      // Sombra del lado contrario al sol y borde de azotea
      c.fillStyle = colors.dark;
      c.globalAlpha = 0.55;
      c.fillRect(x + w - Math.max(1, Math.floor(w / 6)), y, Math.max(1, Math.floor(w / 6)), H - y);
      c.globalAlpha = 1;
      c.fillStyle = colors.lit;
      c.globalAlpha = 0.28;
      c.fillRect(x, y, w, 1);
      c.globalAlpha = 1;

      if (roofs && rnd() > 0.35) {
        c.fillStyle = wall;
        const rx = x + 2 + Math.floor(rnd() * Math.max(1, w - 9));
        if (rnd() > 0.5) {
          c.fillRect(rx, y - 5, 6, 4); // tinaco
          c.fillRect(rx + 1, y - 6, 4, 1);
          c.fillRect(rx + 1, y - 1, 1, 1);
          c.fillRect(rx + 4, y - 1, 1, 1);
        } else {
          c.fillRect(rx, y - 3, 5, 3); // caseta con antena
          c.fillRect(rx + 2, y - 10, 1, 7);
          c.fillRect(rx + 1, y - 8, 3, 1);
        }
      }

      const [ww, wh, gx, gy] = win;
      for (let wy = y + 3; wy < H; wy += wh + gy) {
        for (let wx = x + 2; wx + ww < x + w - 1; wx += ww + gx) {
          const lit = rnd() < colors.chance;
          c.fillStyle = lit ? colors.lit : colors.dark;
          c.fillRect(wx, wy, ww, wh);
          if (lit && rnd() < 0.05) flicker.push({ x: wx, y: wy, w: ww, h: wh, parallax, phase: rnd() * 9, color: colors.dark });
        }
      }
      x += w + (rnd() > 0.7 ? 1 : 0);
    }
    return image;
  }

  function paintTower(wallX, ledgeY, ledgeW) {
    const image = makeCanvas(W + MARGIN * 2, H);
    const c = image.getContext('2d');
    const { base, brick, edge, frame: frameColor, glass, lit } = theme.wall;
    const [light, mid, dark] = theme.metal;
    const x0 = wallX + MARGIN;
    const width = image.width - x0;
    const box = (color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };

    box(base, x0, 0, width, H);
    for (let y = 0; y < H; y += 3) {
      for (let x = (y / 3) % 2 ? 0 : 4; x < width; x += 8) box(brick, x0 + x, y, 6, 2);
    }
    box(edge, x0, 0, 1, H);

    // Ventanas, con un aparato de aire acondicionado bajo algunas
    const rnd = seeded(21);
    for (let y = (ledgeY % 58) - 58; y < H; y += 58) {
      for (let x = 12; x < width; x += 32) {
        const isLit = rnd() > 0.5;
        box(frameColor, x0 + x, y + 14, 20, 28);
        box(isLit ? lit : glass, x0 + x + 2, y + 16, 7, 24);
        box(isLit ? lit : glass, x0 + x + 11, y + 16, 7, 24);
        box(edge, x0 + x - 1, y + 42, 22, 2);
      }
      const ay = y + 46;
      if (ay + 14 < ledgeY - HERO.length || ay > ledgeY + 30) { // libre alrededor del personaje
        box(dark, x0 - 9, ay, 13, 10);
        box(mid, x0 - 9, ay, 12, 9);
        box(light, x0 - 9, ay, 12, 1);
        for (let i = 0; i < 3; i++) box(dark, x0 - 7, ay + 3 + i * 2, 8, 1);
        box(dark, x0 - 5, ay + 10, 1, 3);
        box(dark, x0 + 1, ay + 10, 1, 3);
      }
    }
    box(mid, x0 + 6, 0, 2, H); // tubería
    for (let y = 12; y < H; y += 34) box(dark, x0 + 5, y, 4, 2);

    // Cornisa con su soporte de metal
    const [top, front, under] = theme.ledge;
    const lx = x0 - ledgeW;
    box(front, lx, ledgeY, ledgeW + 5, 7);
    box(top, lx, ledgeY, ledgeW + 5, 2);
    box(under, lx, ledgeY + 6, ledgeW + 5, 1);
    for (let i = 0; i <= ledgeW - 6; i++) {
      const drop = Math.round((i / (ledgeW - 6)) * 20);
      box(under, lx + 6 + i, ledgeY + 7 + drop, 1, 2);
      if (i % 9 === 4) box(under, lx + 6 + i, ledgeY + 7, 1, drop);
    }
    return image;
  }

  /* ---------- Composición ---------- */
  function build() {
    const box = hero.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const small = box.width < 704; // 44rem, igual que en styles.css
    const size = small ? 2 : Math.max(2, Math.round(box.width / 480));
    W = Math.ceil(box.width / size);
    H = Math.ceil(box.height / size);
    canvas.width = W;
    canvas.height = H;
    canvas.style.width = `${W * size}px`;
    canvas.style.height = `${H * size}px`;
    theme = THEMES[document.documentElement.dataset.theme] || THEMES.dark;

    let ledgeY = Math.round(H * 0.6);
    let horizon = Math.round(H * 0.58);
    const wallX = Math.round(W * (small ? 0.88 : 0.87));
    if (small) {
      // En pantallas chicas la cornisa queda debajo de los íconos sociales, para no tapar el texto.
      const row = hero.querySelector('.social').getBoundingClientRect();
      ledgeY = Math.round((row.bottom - box.top) / size) + sprite.height - 6;
      horizon = ledgeY - 14;
    }
    perch = { x: wallX - sprite.width + 1, y: ledgeY - sprite.height + 1 };

    flicker = [];
    const rnd = seeded(3);
    clouds = Array.from({ length: small ? 4 : 9 }, () => {
      const w = 18 + Math.floor(rnd() * 46);
      return { image: paintCloud(rnd, w, theme.cloud), x: rnd() * (W + 80), y: horizon * (0.25 + rnd() * 0.6), speed: 0.6 + rnd() * 1.4 };
    });
    layers = [
      { image: paintHills(horizon), parallax: 1.5 },
      { image: paintCity(11, { top: horizon - 46, spread: 50, widths: [7, 17], colors: theme.far, window: [1, 1, 2, 2], roofs: false, parallax: 3 }), parallax: 3 },
      { image: paintCity(29, { top: horizon - 6, spread: 34, widths: [16, 34], colors: theme.mid, window: [1, 2, 2, 2], roofs: true, parallax: 5.5 }), parallax: 5.5 },
      { image: paintCity(47, { top: horizon + 30, spread: 34, widths: [30, 58], colors: theme.near, window: [2, 3, 3, 3], roofs: true, parallax: 8 }), parallax: 8 }
    ];
    layers.sky = paintSky(horizon, Math.round(W * (small ? 0.42 : 0.7)));
    layers.tower = paintTower(wallX, ledgeY, 52);
    draw();
  }

  function draw() {
    if (!layers) return;
    ctx.drawImage(layers.sky, 0, 0);
    for (const cloud of clouds) {
      const span = W + 80;
      const x = ((cloud.x + time * cloud.speed) % span) - 70;
      ctx.globalAlpha = 0.75;
      ctx.drawImage(cloud.image, Math.round(x - look.x), Math.round(cloud.y));
    }
    ctx.globalAlpha = 1;
    for (const { image, parallax } of layers) {
      ctx.drawImage(image, Math.round(-MARGIN - look.x * parallax), Math.round(-look.y * parallax * 0.35));
    }
    for (const f of flicker) {
      if (Math.sin(time * 0.35 + f.phase) < 0.55) continue; // algunas luces se apagan y se encienden
      ctx.fillStyle = f.color;
      ctx.fillRect(Math.round(-MARGIN - look.x * f.parallax) + f.x, Math.round(-look.y * f.parallax * 0.35) + f.y, f.w, f.h);
    }
    const tx = Math.round(-look.x * 10);
    ctx.drawImage(layers.tower, tx - MARGIN, 0);
    ctx.drawImage(time % 5.2 > 5.02 ? spriteBlink : sprite, perch.x + tx, perch.y);
    if (time % 1.1 > 0.6) {
      ctx.fillStyle = HERO_COLORS.q;
      ctx.fillRect(perch.x + tx + cursorX, perch.y + cursorY, 1, 1);
    }
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += dt;
    const ease = 1 - Math.exp(-dt * 4);
    look.x += (look.tx - look.x) * ease;
    look.y += (look.ty - look.y) * ease;
    draw();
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
    const box = hero.getBoundingClientRect();
    look.tx = ((e.clientX - box.left) / box.width) * 2 - 1;
    look.ty = ((e.clientY - box.top) / box.height) * 2 - 1;
  });
  hero.addEventListener('pointerleave', () => { look.tx = 0; look.ty = 0; });

  document.addEventListener('visibilitychange', sync);
  document.addEventListener('themechange', build);
  document.fonts.ready.then(build); // la fuente mueve los íconos sociales
  reduced.addEventListener('change', sync);
  new ResizeObserver(build).observe(hero);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(hero);
  sync();
})();
