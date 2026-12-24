/*
 * Personaje del hero en pixel art, articulado.
 * Llega balanceándose con su telaraña de izquierda a derecha, con la mochila al hombro; suelta la
 * telaraña, cae sentado en la tabla, saca la laptop de la mochila, la abre y se queda programando.
 *
 * Cada parte del cuerpo se describe una sola vez, en la postura final (sentado y tecleando).
 * Una postura es una lista de giros, en grados, respecto a esa postura final.
 */
const createHero = (() => { // eslint-disable-line no-unused-vars
  const COLORS = {
    k: '#0a0d1f', r: '#d8232f', d: '#8f1320', b: '#2c55d4', n: '#1b2f78',
    w: '#ffffff', o: '#ff7a55', l: '#9fe6ff', m: '#c9d1ea', t: '#7c86ab', u: '#f4f8ff', e: '#5fe0a0',
    a: '#f2ae3d', s: '#a9601f', p: '#ffd98a'
  };
  const KEYS = Object.keys(COLORS);
  const CODE = Object.fromEntries(KEYS.map((key, i) => [key, i + 1])); // 0 = vacío
  const RGB = KEYS.map((key) => [1, 3, 5].map((i) => parseInt(COLORS[key].slice(i, i + 2), 16)));

  const HIP = [33.5, 35.6];
  const SEAT = [19, 40];    // punto del dibujo que coincide con la esquina de la tabla
  const REACH = 62;         // radio del lienzo del personaje, alrededor de la cadera
  const SIZE = REACH * 2;
  const LEFT = Math.round(HIP[0]) - REACH;
  const TOP = Math.round(HIP[1]) - REACH;

  /* ---------- Formas ---------- */
  const capsule = (x1, y1, x2, y2, r1, r2 = r1) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = dx * dx + dy * dy;
    const r = Math.max(r1, r2);
    return {
      box: [Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r],
      has: (x, y) => {
        const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len));
        return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) <= r1 + (r2 - r1) * t;
      }
    };
  };
  const ellipse = (cx, cy, rx, ry, turn = 0) => {
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const r = Math.max(rx, ry);
    return {
      box: [cx - r, cy - r, cx + r, cy + r],
      has: (x, y) => (((x - cx) * c + (y - cy) * s) / rx) ** 2 + (((y - cy) * c - (x - cx) * s) / ry) ** 2 <= 1
    };
  };
  const polygon = (...points) => ({
    box: [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1])),
      Math.max(...points.map((p) => p[0])), Math.max(...points.map((p) => p[1]))],
    has: (x, y) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[j];
        if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      }
      return inside;
    }
  });

  /* ---------- Colores del traje ---------- */
  const suit = (x, y) => {
    const i = Math.floor(x);
    const j = Math.floor(y);
    return (i + j * 2 + 700) % 7 === 0 || (i * 2 - j + 970) % 9 === 0 ? 'd' : 'r';
  };
  const torsoColor = (x, y) => {
    const back = (x - 28.5) * 0.945 - (y - 21.5) * 0.327;
    if (back > 1.6 && y > 20) return back > 4.2 ? 'n' : 'b';
    return y > 32 ? 'b' : suit(x, y);
  };

  /* ---------- Partes: [hueso, forma, color] ---------- */
  // La mochila se mide a lo largo de la espalda: u hacia atrás, w hacia abajo.
  const onBack = (u, w) => [31 + u * 0.945 + w * 0.327, 28 - u * 0.327 + w * 0.945];
  const packColor = (x, y) => {
    const u = (x - 31) * 0.945 - (y - 28) * 0.327;
    const w = (x - 31) * 0.327 + (y - 28) * 0.945;
    if (w > 0.5 && w < 1.6 && u > 6.5) return 's';
    if (w > 1.6 && w < 3.6 && u > 9 && u < 11) return 'p';
    return u > 12 || w > 6.4 ? 's' : 'a';
  };
  const FLAP = onBack(13, -8);
  const PARTS = {
    farThigh: ['farThigh', capsule(30, 35, 11, 34.4, 3.6, 3.1), 'n'],
    farShin: ['farShin', capsule(11, 34.4, 11, 49.6, 2.7, 2.1), (x, y) => (y > 42 ? 'd' : 'n')],
    farFoot: ['farShin', capsule(10.6, 51.8, 5.4, 52.2, 2, 1.5), 'd'],
    farUpper: ['farUpper', capsule(25, 22.5, 20, 29, 2.5, 2.1), 'd'],
    farFore: ['farFore', capsule(20, 29, 9, 28.6, 2.1, 1.7), 'd'],
    farHand: ['farFore', ellipse(8.4, 28.6, 2, 1.9), 'd'],
    pack: ['torso', capsule(...onBack(8.6, -3.6), ...onBack(8.6, 3.6), 5), packColor],
    flap: ['flap', capsule(...FLAP, ...onBack(5, -8), 1.3), 's'],
    torso: ['torso', capsule(33, 34.5, 28.5, 21.5, 5, 5.8), torsoColor],
    hips: ['hips', ellipse(33.4, 35, 5, 5), torsoColor],
    strap: ['torso', capsule(24.4, 18.5, 26.5, 30, 0.9), 's'],
    nearThigh: ['nearThigh', capsule(33.5, 35.6, 14, 35.7, 4.3, 3.7), (x, y) => (y < 37 ? 'b' : 'n')],
    nearShin: ['nearShin', capsule(14, 35.7, 14, 51, 3.2, 2.3), (x, y) => (y > 42 ? suit(x, y) : x < 15.2 ? 'b' : 'n')],
    nearFoot: ['nearShin', capsule(13.6, 53.4, 7.8, 53.8, 2.1, 1.6), suit],
    head: ['head', ellipse(21.5, 11.3, 6.6, 7.8, 0.14), (x, y) => (x > 25 ? 'd' : suit(x, y))],
    eyeRim: ['head', ellipse(17.8, 12, 2.9, 2.7, -0.55), 'k'],
    eye: ['head', ellipse(17.7, 12, 1.9, 1.7, -0.55), 'w'],
    lid: ['lid', polygon([-3, 12], [0, 12], [5, 28], [2, 28]), 'm'],
    base: ['laptop', polygon([2, 28], [22, 28], [22, 30], [2, 30]), (x, y) => (y >= 29 ? 't' : 'm')],
    nearUpper: ['nearUpper', capsule(29.5, 22, 29, 30, 2.9, 2.4), suit],
    nearFore: ['nearFore', capsule(29, 30.2, 20, 29.6, 2.3, 1.8), suit],
    nearHand: ['nearFore', ellipse(18.4, 29.2, 2.4, 2.3), suit],
    fingers: ['nearFore', polygon([16, 28.9], [18.9, 28.9], [18.9, 30], [16, 30]), 'k']
  };
  const SCREEN = polygon([-1.2, 13], [0, 13], [4.8, 28], [3.6, 28]);
  const HAND = [18.4, 29.2]; // mano cercana: sujeta la telaraña y la laptop

  /* ---------- Posturas ---------- */
  const TYPING = {
    torso: 0, head: 0, nearUpper: 0, nearFore: 0, farUpper: 0, farFore: 0,
    nearThigh: 0, nearShin: 0, farThigh: 0, farShin: 32, flap: 0, laptop: 0, lid: 0
  };
  const POSES = {
    typing: TYPING,
    swingBack: { ...TYPING, torso: 22, head: 12, nearUpper: 172, nearFore: 100, farUpper: -50, farFore: -95, nearThigh: -62, nearShin: -75, farThigh: -100, farShin: -112 },
    swingFront: { ...TYPING, torso: 14, head: 10, nearUpper: 168, nearFore: 98, farUpper: 20, farFore: -10, nearThigh: -12, nearShin: -8, farThigh: -48, farShin: -20 },
    tuck: { ...TYPING, torso: -12, head: -12, nearUpper: 25, nearFore: -30, farUpper: 25, farFore: -30, nearThigh: 28, nearShin: -30, farThigh: 24, farShin: -34 },
    land: { ...TYPING, torso: -14, head: -4, nearUpper: -30, nearFore: -62, farUpper: 15, farFore: -14, nearShin: 24, farShin: 30 },
    rest: { ...TYPING, torso: 5, head: 6, nearUpper: -8, nearFore: -18, farUpper: 6, farFore: -14, nearShin: 6, farShin: 26 },
    reach: { ...TYPING, torso: 3, head: 14, nearUpper: 202, nearFore: 200, farUpper: 6, farFore: -14, nearShin: 0, farShin: 32, laptop: -72, flap: 95 },
    pull: { ...TYPING, torso: 3, head: 8, nearUpper: 190, nearFore: 118, farUpper: 6, farFore: -14, nearShin: 4, farShin: 28, laptop: -72, flap: 95 },
    lower: { ...TYPING, torso: 2, head: -2, nearUpper: 62, nearFore: 40, farUpper: 10, farFore: 4, nearShin: 8, farShin: 22, laptop: -18, flap: 60 }
  };
  const CLOSED = 107; // giro de la pantalla cuando la laptop está cerrada
  Object.entries(POSES).forEach(([name, pose]) => { if (name !== 'typing') pose.lid = CLOSED; });

  // Desde que cae en la tabla: [segundo, postura]
  const SEATED = [
    [0, POSES.land], [0.35, POSES.rest], [0.85, POSES.rest], [1.35, POSES.reach], [1.6, POSES.reach],
    [2.15, POSES.pull], [2.6, POSES.lower], [2.95, { ...TYPING, nearShin: 6, farShin: 26, lid: CLOSED }],
    [3.15, { ...TYPING, nearShin: 4, farShin: 28, lid: CLOSED }], [3.7, TYPING]
  ];
  const PULL_OUT = 1.35;    // la laptop aparece dentro de la mochila
  const PULLED = 2.2;       // y ya está fuera
  const SETTLED = 3.7;

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const smooth = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((key) => [key, lerp(a[key], b[key], t)]));
  function seatedPose(t) {
    const i = SEATED.findIndex(([at]) => at > t);
    if (i < 0) return TYPING;
    const [from, a] = SEATED[i - 1];
    const [to, b] = SEATED[i];
    return mix(a, b, smooth((t - from) / (to - from)));
  }

  /* ---------- Huesos ---------- */
  // Cada hueso gira sobre su articulación, que a su vez se mueve con el hueso del que cuelga.
  const JOINTS = {
    hips: [null, HIP], torso: [null, HIP], head: ['torso', [26, 18]], flap: ['torso', FLAP],
    nearUpper: ['torso', [29.5, 22]], nearFore: ['nearUpper', [29, 30.2]],
    farUpper: ['torso', [25, 22.5]], farFore: ['farUpper', [20, 29]],
    nearThigh: [null, HIP], nearShin: ['nearThigh', [14, 35.7]],
    farThigh: [null, [30, 35]], farShin: ['farThigh', [11, 34.4]],
    laptop: ['nearFore', HAND], lid: ['laptop', [3.5, 28]]
  };
  const place = (bone, [x, y]) => [
    bone.at[0] + (x - bone.from[0]) * bone.cos - (y - bone.from[1]) * bone.sin,
    bone.at[1] + (x - bone.from[0]) * bone.sin + (y - bone.from[1]) * bone.cos
  ];
  function pose2bones(pose) {
    const bones = {};
    for (const [name, [parent, joint]] of Object.entries(JOINTS)) {
      let angle = pose[name] || 0;
      if (name === 'flap') angle += pose.torso;
      if (name === 'lid') angle += pose.laptop;
      const rad = (angle * Math.PI) / 180;
      bones[name] = { from: joint, at: parent ? place(bones[parent], joint) : joint, cos: Math.cos(rad), sin: Math.sin(rad) };
    }
    return bones;
  }

  /* ---------- Dibujo ---------- */
  const image = document.createElement('canvas');
  image.width = SIZE;
  image.height = SIZE;
  const pen = image.getContext('2d');
  const data = pen.createImageData(SIZE, SIZE);
  const grid = new Uint8Array(SIZE * SIZE);
  const mask = new Uint8Array(SIZE * SIZE);

  /**
   * view: { spin, mirror, sway, seated, laptop: 'none' | 'pack' | 'hand', holding, blink, glint }
   */
  function paint(pose, view) {
    const bones = pose2bones(pose);
    const cos = Math.cos(view.spin);
    const sin = Math.sin(view.spin);
    grid.fill(0);

    // Dibuja varias piezas como una sola, con un contorno común.
    const part = (names, { outline = true, warm = false, color: forced } = {}) => {
      let x0 = SIZE;
      let y0 = SIZE;
      let x1 = 0;
      let y1 = 0;
      const pieces = names.map((name) => {
        const [boneName, shape, color] = Array.isArray(name) ? name : PARTS[name];
        const bone = bones[boneName];
        const [ax, ay, bx, by] = shape.box;
        let [px0, py0, px1, py1] = [SIZE, SIZE, 0, 0];
        for (const corner of [[ax, ay], [bx, ay], [ax, by], [bx, by]]) {
          const [fx, fy] = place(bone, corner);
          const dx = (fx - HIP[0]) * view.mirror;
          const dy = fy - HIP[1];
          const px = HIP[0] + dx * cos - dy * sin - LEFT;
          const py = HIP[1] + dx * sin + dy * cos - TOP;
          px0 = Math.min(px0, px); px1 = Math.max(px1, px);
          py0 = Math.min(py0, py); py1 = Math.max(py1, py);
        }
        const area = [Math.max(1, Math.floor(px0) - 3), Math.max(1, Math.floor(py0) - 1), Math.min(SIZE - 2, Math.ceil(px1) + 3), Math.min(SIZE - 2, Math.ceil(py1) + 1)];
        x0 = Math.min(x0, area[0]); y0 = Math.min(y0, area[1]);
        x1 = Math.max(x1, area[2]); y1 = Math.max(y1, area[3]);
        return { bone, shape, color: forced || color, area, flat: /Thigh|hips|torso/.test(boneName) };
      });
      for (let py = y0 - 1; py <= y1 + 1; py++) mask.fill(0, py * SIZE + x0 - 1, py * SIZE + x1 + 2);
      for (const { bone, shape, color, area, flat } of pieces) {
        for (let py = area[1]; py <= area[3]; py++) {
          if (view.seated && flat && py + TOP >= SEAT[1]) break; // se aplana contra la tabla
          const lean = Math.round(view.sway * (1 - (py + TOP - 3) / 37));
          for (let px = area[0]; px <= area[2]; px++) {
            const wx = px + LEFT + 0.5 - HIP[0] - (py + TOP < SEAT[1] - 10 ? lean : 0);
            const wy = py + TOP + 0.5 - HIP[1];
            const fx = HIP[0] + (wx * cos + wy * sin) * view.mirror - bone.at[0];
            const fy = HIP[1] - wx * sin + wy * cos - bone.at[1];
            const x = bone.from[0] + fx * bone.cos + fy * bone.sin;
            const y = bone.from[1] - fx * bone.sin + fy * bone.cos;
            if (shape.has(x, y)) mask[py * SIZE + px] = CODE[typeof color === 'function' ? color(x, y) : color];
          }
        }
      }
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * SIZE + px;
          let key = mask[i];
          if (key) {
            if (warm && !mask[i - 1] && (key === CODE.r || key === CODE.d)) key = CODE.o;
            grid[i] = key;
          } else if (outline && (mask[i - 1] || mask[i + 1] || mask[i - SIZE] || mask[i + SIZE])) grid[i] = CODE.k;
        }
      }
    };

    const laptop = () => {
      part(['lid']);
      if (pose.lid < 80) part([['lid', SCREEN, (x, y) => (Math.floor(y) % 5 === 2 ? view.glint(Math.floor(y / 5)) : 'l')]], { outline: false });
      part(['base']);
    };
    const hip = ['hips', polygon([33, 34], [38.5, 34], [38.5, 38], [36.5, 40], [33, 40]), (x, y) => (y < 37 ? 'b' : 'n')];

    part(['farThigh', 'farShin', 'farFoot'], { warm: true });
    part(view.holding ? ['farUpper', 'farFore'] : ['farUpper', 'farFore', 'farHand']);
    if (view.laptop === 'pack') laptop();
    part(['flap']);
    part(['pack']);
    part(['torso', 'hips']);
    part(['strap'], { outline: false });
    part(view.seated ? ['nearThigh', 'nearShin', 'nearFoot', hip] : ['nearThigh', 'nearShin', 'nearFoot'], { warm: true });
    part(['head']);
    part(['eyeRim'], { outline: false });
    part(['eye'], { outline: false, color: view.blink ? 'k' : 'w' });
    if (view.laptop === 'hand') laptop();
    if (view.holding) part(['farHand']);
    part(['nearUpper', 'nearFore', 'nearHand']);
    if (view.laptop === 'hand') part(['fingers'], { outline: false });

    // Luz en los bordes que miran a la izquierda: del atardecer, o de la pantalla si está abierta.
    const lit = view.laptop === 'hand' && pose.lid < 60;
    const pixels = data.data;
    for (let i = 0; i < grid.length; i++) {
      let key = grid[i];
      if ((key === CODE.r || (key === CODE.d && i % SIZE + LEFT < 20)) && grid[i - 1] === CODE.k && !grid[i - 2]) {
        key = lit && Math.floor(i / SIZE) + TOP < 27 ? CODE.l : CODE.o;
      }
      const rgb = key && RGB[key - 1];
      pixels[i * 4] = rgb ? rgb[0] : 0;
      pixels[i * 4 + 1] = rgb ? rgb[1] : 0;
      pixels[i * 4 + 2] = rgb ? rgb[2] : 0;
      pixels[i * 4 + 3] = rgb ? 255 : 0;
    }
    pen.putImageData(data, 0, 0);
    return bones;
  }

  /* ---------- Recorrido ---------- */
  const START = 0.5;        // pausa antes de aparecer
  const ARC = 1.25;         // duración de cada balanceo
  const HOP = 0.85;         // salto de la telaraña a la tabla
  const PIVOT_Y = -14;      // las telarañas cuelgan de más arriba de la pantalla

  /** seatX, seatY: esquina izquierda de la tabla, en píxeles de la escena. */
  return function createHero(seatX, seatY) {
    const origin = [seatX - SEAT[0], seatY - SEAT[1]];
    const end = [seatX - 26, Math.max(30, seatY - 78)];
    const first = [-46, end[1] - Math.min(60, end[1] * 0.4)];
    const count = Math.max(1, Math.round((end[0] - first[0]) / 210));
    const stops = Array.from({ length: count + 1 }, (_, i) => [lerp(first[0], end[0], i / count), i ? end[1] : first[1]]);
    const arcs = stops.slice(1).map(([x1, y1], i) => {
      const [x0, y0] = stops[i];
      const h0 = y0 - PIVOT_Y;
      const h1 = y1 - PIVOT_Y;
      const px = (x1 * x1 - x0 * x0 + h1 * h1 - h0 * h0) / (2 * (x1 - x0)); // a la misma distancia de ambos
      return { px, length: Math.hypot(x1 - px, h1), from: Math.atan2(x0 - px, h0), to: Math.atan2(x1 - px, h1) };
    });
    const landing = START + count * ARC + HOP;
    const lastTurn = arcs[count - 1].to * 0.8;
    let hopFrom = null;

    const line = (ctx, x0, y0, x1, y1, color) => {
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      ctx.fillStyle = color;
      for (let i = 0; i <= steps; i++) ctx.fillRect(Math.round(lerp(x0, x1, i / steps)), Math.round(lerp(y0, y1, i / steps)), 1, 1);
    };
    // Dónde quedan la mano y la cadera cuando el cuerpo cuelga de la telaraña.
    const hang = (i, p) => {
      const arc = arcs[i];
      const angle = lerp(arc.from, arc.to, p * 0.4 + ((1 - Math.cos(Math.PI * p)) / 2) * 0.6);
      const hand = [arc.px + Math.sin(angle) * arc.length, PIVOT_Y + Math.cos(angle) * arc.length];
      const before = i ? arcs[i - 1].to : arc.from;
      const spin = -0.8 * lerp(before, angle, smooth(clamp(p / 0.3)));
      const kick = i ? 1 - smooth(clamp(p / 0.3)) + smooth(clamp((p - 0.3) / 0.6)) : smooth(clamp((p - 0.3) / 0.6));
      const pose = mix(POSES.swingBack, POSES.swingFront, kick);
      const grip = place(pose2bones(pose).nearFore, HAND);
      const dx = -(grip[0] - HIP[0]);
      const dy = grip[1] - HIP[1];
      const hip = [hand[0] - dx * Math.cos(spin) + dy * Math.sin(spin), hand[1] - dx * Math.sin(spin) - dy * Math.cos(spin)];
      return { arc, hand, hip, spin, pose };
    };

    return {
      /** Segundo a partir del cual solo queda el balanceo de piernas mientras programa. */
      settled: landing + SETTLED,

      draw(ctx, t, shift, webColor) {
        const blink = t % 5.2 > 5.02;
        const glint = (i) => ((t * 1.6 + i * 0.37) % 1 < 0.5 ? 'u' : 'e');
        const view = { spin: 0, mirror: 1, sway: 0, seated: false, laptop: 'none', holding: false, blink, glint };
        const put = (x, y) => ctx.drawImage(image, Math.round(x) + LEFT + shift, Math.round(y) + TOP);
        const swinging = t - START;
        if (swinging < 0) return;

        // Telaraña que acaba de soltar: se recoge hacia arriba.
        const drop = (i, age) => {
          if (i < 0 || age > 0.35) return;
          const { arc, hand } = hang(i, 1);
          const p = age / 0.35;
          line(ctx, arc.px + shift, PIVOT_Y, lerp(hand[0], arc.px, p) + shift, lerp(hand[1], PIVOT_Y, p), webColor);
        };

        if (swinging < count * ARC) {
          const i = Math.floor(swinging / ARC);
          const local = swinging - i * ARC;
          const { arc, hand, hip, spin, pose } = hang(i, local / ARC);
          drop(i - 1, local);
          const shot = i ? clamp(local / 0.12) : 1; // la telaraña nueva sale disparada
          line(ctx, hand[0] + shift, hand[1], lerp(hand[0], arc.px, shot) + shift, lerp(hand[1], PIVOT_Y, shot), webColor);
          paint(pose, { ...view, spin, mirror: -1 });
          put(hip[0] - HIP[0], hip[1] - HIP[1]);
          return;
        }

        if (t < landing) {
          const age = swinging - count * ARC;
          const p = age / HOP;
          hopFrom ??= hang(count - 1, 1);
          drop(count - 1, age);
          // Una voltereta hacia adelante; a la mitad ya mira hacia la ciudad.
          const pose = p < 0.35 ? mix(hopFrom.pose, POSES.tuck, smooth(p / 0.35)) : mix(POSES.tuck, POSES.land, smooth(clamp((p - 0.6) / 0.4)));
          const x = lerp(hopFrom.hip[0], origin[0] + HIP[0], p);
          const y = lerp(hopFrom.hip[1], origin[1] + HIP[1], p * p) - 4 * 34 * p * (1 - p);
          paint(pose, { ...view, spin: lerp(-lastTurn, Math.PI * 2, smooth(p)), mirror: p < 0.5 ? -1 : 1 });
          put(x - HIP[0], y - HIP[1]);
          return;
        }

        const seated = t - landing;
        const pose = { ...seatedPose(seated) };
        const idle = Math.max(0, seated - SETTLED);
        const swing = (1 - Math.cos(idle * 2.3)) / 2; // las piernas se alternan
        if (idle) {
          pose.nearShin = 30 * swing;
          pose.farShin = 32 - 28 * swing;
        }
        paint(pose, {
          ...view,
          seated: true,
          sway: idle ? Math.sin(idle * 2.3) * 1.6 : 0, // el cuerpo se mece apenas
          laptop: seated < PULL_OUT ? 'none' : seated < PULLED ? 'pack' : 'hand',
          holding: seated > 3
        });
        put(origin[0], origin[1]);
      }
    };
  };
})();
