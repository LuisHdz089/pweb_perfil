(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const SVG = 'http://www.w3.org/2000/svg';

  /* ---------- Utilidades de DOM ---------- */
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key in node) node[key] = value;
      else node.setAttribute(key, value);
    }
    node.append(...children.filter(Boolean));
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS(SVG, 'svg');
    const use = document.createElementNS(SVG, 'use');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#i-${name}`);
    svg.append(use);
    return svg;
  }

  function pixelIcon(name) {
    const canvas = el('canvas', { className: 'pixel', width: 16, height: 16, 'aria-hidden': 'true' });
    const ctx = canvas.getContext('2d');
    PIXEL_ICONS[name].forEach((row, y) => [...row].forEach((key, x) => {
      if (key === '.') return;
      ctx.fillStyle = PIXEL_COLORS[key];
      ctx.fillRect(x, y, 1, 1);
    }));
    return canvas;
  }

  /* ---------- Tecnologías ---------- */
  function skillGlyph(ico) {
    return ico.startsWith('#')
      ? icon(ico.slice(1))
      : el('img', { src: `assets/icons/${ico}.svg`, alt: '', width: 20, height: 20 });
  }

  // Solo una etiqueta abierta a la vez en toda la sección.
  let closeOpenSkill = null;

  function skillRow({ grupo, items }, index) {
    const detail = el('p', { className: 'stack__detail', id: `uso-${index}`, hidden: true });
    const chips = items.map(([nombre, ico]) => {
      const usos = PROYECTOS.filter((p) => p.tags.includes(nombre));
      if (!usos.length) return el('li', { className: 'chip' }, skillGlyph(ico), nombre);

      const button = el('button', { type: 'button', className: 'chip chip--link', 'aria-expanded': 'false', 'aria-controls': detail.id },
        skillGlyph(ico), nombre,
        el('span', { className: 'chip__count', 'aria-hidden': 'true' }, String(usos.length)),
        el('span', { className: 'sr-only' }, `, usado en ${usos.length} ${usos.length === 1 ? 'proyecto' : 'proyectos'}`));
      const close = () => {
        button.setAttribute('aria-expanded', 'false');
        detail.hidden = true;
        closeOpenSkill = null;
      };
      button.addEventListener('click', () => {
        const wasOpen = button.getAttribute('aria-expanded') === 'true';
        closeOpenSkill?.();
        if (wasOpen) return;
        const enlaces = usos.flatMap((p, i) => [
          i === 0 ? '' : i === usos.length - 1 ? ' y ' : ', ',
          el('a', { href: `#proyecto-${p.id}` }, p.titulo)
        ]);
        detail.replaceChildren(el('strong', {}, nombre), ' en ', ...enlaces);
        detail.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        closeOpenSkill = close;
      });
      return el('li', {}, button);
    });
    return el('div', { className: 'stack__row', 'data-reveal': '' },
      el('h3', {}, grupo),
      el('div', {}, el('ul', { className: 'chips' }, ...chips), detail));
  }
  $('skills').append(...TECNOLOGIAS.map(skillRow));

  /* ---------- Proyectos ---------- */
  function projectLink(p, url, texto, clase) {
    return el('a', { className: `btn btn--small ${clase}`, href: url, target: '_blank', rel: 'noopener' },
      texto,
      el('span', { className: 'sr-only' }, ` de ${p.titulo} (se abre en otra pestaña)`),
      icon('arrow-up-right'));
  }

  function projectFooter(p) {
    if (p.privado) {
      const nota = p.notaPrivado ? ` (${p.notaPrivado})` : '';
      return el('p', { className: 'project__private' }, icon('lock'), `Repositorio privado${nota}`);
    }
    if (!p.repo && !p.demo) return null;
    return el('div', { className: 'project__actions' },
      p.demo && projectLink(p, p.demo, 'Abrir app', 'btn--primary'),
      p.repo && projectLink(p, p.repo, 'Ver repositorio', ''));
  }

  function projectCard(p) {
    const glyph = PIXEL_ICONS[p.icono] ? pixelIcon(p.icono) : el('span', { 'aria-hidden': 'true' }, p.icono);
    return el('li', { id: `proyecto-${p.id}`, className: p.imagen ? 'is-wide' : '', 'data-reveal': '' },
      el('article', { className: 'card project' },
        el('div', { className: 'project__body' },
          el('div', { className: 'project__top' },
            el('span', { className: 'project__icon' }, glyph),
            el('h3', {}, p.titulo)),
          p.premio && el('p', { className: 'project__award' }, icon('trophy'), p.premio),
          el('p', {}, p.descripcion),
          p.rol && el('p', { className: 'project__role' }, el('strong', {}, 'Rol: '), p.rol),
          el('ul', { className: 'tags', 'aria-label': 'Tecnologías' }, ...p.tags.map((t) => el('li', {}, t))),
          projectFooter(p)),
        p.imagen && el('img', { className: 'project__shot', loading: 'lazy', width: 1200, height: 700, alt: p.imagenAlt || '', src: `assets/img/${p.imagen}` })));
  }

  const cards = PROYECTOS.map((p) => ({ categorias: p.categorias, node: projectCard(p) }));
  $('projects').append(...cards.map((c) => c.node));

  const filterButtons = CATEGORIAS.map(({ clave, nombre }) => {
    const button = el('button', { type: 'button', className: 'filter', 'aria-pressed': String(clave === 'todos') }, nombre);
    button.dataset.filter = clave;
    button.addEventListener('click', () => applyFilter(clave));
    return button;
  });
  $('filters').append(...filterButtons);

  function applyFilter(clave) {
    let visibles = 0;
    for (const { categorias, node } of cards) {
      const show = clave === 'todos' || categorias.includes(clave);
      node.hidden = !show;
      if (show) visibles++;
    }
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === clave)));
    $('filter-status').textContent = `${visibles} ${visibles === 1 ? 'proyecto' : 'proyectos'}`;
  }

  // Un enlace a una tarjeta oculta por el filtro no tendría destino: se restablece antes de saltar.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#proyecto-"]');
    if (link && $(link.hash.slice(1))?.hidden) applyFilter('todos');
  });

  /* ---------- Aparición al hacer scroll ---------- */
  const revealer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--delay', `${Math.min(i, 4) * 70}ms`);
      e.target.classList.add('is-visible');
      revealer.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((n) => revealer.observe(n));

  /* ---------- Navegación ---------- */
  const nav = $('nav');
  const toggle = $('menu-toggle');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  const menuOpen = () => nav.classList.contains('is-open');

  toggle.addEventListener('click', () => setMenu(!menuOpen()));
  $('menu').addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('pointerdown', (e) => { if (menuOpen() && !nav.contains(e.target)) setMenu(false); });
  nav.addEventListener('focusout', (e) => {
    if (menuOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });

  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Marca en el menú la sección que cruza el centro de la pantalla.
  const links = new Map([...$('menu').querySelectorAll('a')].map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = links.get(target.id);
      if (!link) continue;
      if (isIntersecting) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach((s) => spy.observe(s));

  /* ---------- Tema ---------- */
  const themeButton = $('theme-toggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function paintThemeControls() {
    const light = root.dataset.theme === 'light';
    themeButton.setAttribute('aria-label', light ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    themeMeta.content = light ? '#f6f7fc' : '#0b0e1a';
  }
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('tema', root.dataset.theme); } catch (e) { /* sin persistencia */ }
    paintThemeControls();
    document.dispatchEvent(new Event('themechange'));
  });
  paintThemeControls();

  /* ---------- Copiar correo ---------- */
  const toast = $('toast');
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      toast.textContent = '';
    }, 2400);
  }

  function selectEmail() {
    const range = document.createRange();
    range.selectNodeContents($('email'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
  }

  $('copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('email').textContent);
      notify('¡Copiado!');
    } catch (e) {
      // Sin permiso o sin HTTPS: se intenta el método clásico y, si falla, el correo queda seleccionado.
      selectEmail();
      if (document.execCommand('copy')) {
        getSelection().removeAllRanges();
        notify('¡Copiado!');
      } else {
        notify('Correo seleccionado: cópialo con Ctrl+C');
      }
    }
  });

  /* ---------- Formulario de contacto (Netlify Forms) ---------- */
  const form = $('contact-form');
  const formStatus = $('form-status');
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submit.disabled = true;
    formStatus.className = 'form__status';
    formStatus.textContent = 'Enviando…';
    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      formStatus.textContent = '¡Mensaje enviado! Te responderé por correo.';
    } catch (err) {
      formStatus.classList.add('is-error');
      formStatus.textContent = `No se pudo enviar. Tu mensaje sigue aquí; también puedes escribirme a ${$('email').textContent}.`;
    } finally {
      submit.disabled = false;
    }
  });
})();
