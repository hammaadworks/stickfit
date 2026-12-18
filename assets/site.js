// stickfit gallery: filtering, the detail view with live customising, copy and download.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const DATA = JSON.parse($('#data').textContent);
  const byId = Object.fromEntries(DATA.moves.map((m) => [m.id, m]));
  const DEFAULTS = { color: 'ffd43b', prop: '8ec5ff', bg: '', size: 320, speed: 1, glow: true };

  // ---------- toast ----------
  const toast = $('#toast');
  let toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); say(msg); } catch { say('Copy failed: select and copy by hand'); }
  }

  // ---------- hero colour swatches ----------
  const hero = $('#hero');
  $$('.swatch').forEach((b) => b.addEventListener('click', () => {
    $$('.swatch').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    hero.data = `animations/svg/burpees.svg${b.dataset.c === DEFAULTS.color ? '' : '?color=' + b.dataset.c}`;
  }));

  // ---------- filters ----------
  const tiles = $$('#grid .tile');
  const state = { q: '', group: '', area: '', equip: '' };
  function applyFilters() {
    const q = state.q.trim().toLowerCase();
    let shown = 0;
    for (const t of tiles) {
      const m = byId[t.dataset.id];
      const ok = (!q || (m.name + ' ' + m.cue + ' ' + m.area + ' ' + m.equipment.join(' ')).toLowerCase().includes(q))
        && (!state.group || m.group === state.group)
        && (!state.area || m.area === state.area)
        && (!state.equip || m.equipment.includes(state.equip));
      t.hidden = !ok;
      if (ok) shown++;
    }
    $('#count').textContent = `${shown} ${shown === 1 ? 'move' : 'moves'}`;
    $('#empty').hidden = shown > 0;
  }
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; applyFilters(); });
  $$('[data-group]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-group]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    state.group = b.dataset.group;
    applyFilters();
  }));
  $('#area').addEventListener('change', (e) => { state.area = e.target.value; applyFilters(); });
  $('#equip').addEventListener('change', (e) => { state.equip = e.target.value; applyFilters(); });

  // ---------- detail ----------
  const dlg = $('#detail');
  const obj = $('#d-obj');
  let move = null;
  const opts = { ...DEFAULTS };

  function query(o, withSize) {
    const p = new URLSearchParams();
    if (o.color !== DEFAULTS.color) p.set('color', o.color);
    if (o.prop !== DEFAULTS.prop) p.set('prop', o.prop);
    if (o.bg) p.set('bg', o.bg);
    if (withSize && o.size !== DEFAULTS.size) p.set('size', o.size);
    if (o.speed !== 1) p.set('speed', o.speed);
    if (!o.glow) p.set('glow', '0');
    const s = p.toString();
    return s ? '?' + s : '';
  }
  const siteUrl = () => new URL('.', location.href).href;
  const playerUrl = () => `${siteUrl()}play.html?move=${move.id}${query(opts, true).replace('?', '&')}`;

  let reloadTimer;
  function refresh() {
    const url = `animations/svg/${move.id}.svg${query(opts, false)}`;
    clearTimeout(reloadTimer);
    if (obj.getAttribute('data') !== url) reloadTimer = setTimeout(() => { obj.data = url; }, obj.getAttribute('data') ? 150 : 0);
    $('#d-preview').style.setProperty('--size', opts.size + 'px');
    $('#c-color-v').textContent = '#' + opts.color;
    $('#c-prop-v').textContent = '#' + opts.prop;
    $('#c-size-v').textContent = opts.size + ' px';
    $('#c-speed-v').textContent = opts.speed + '×';
  }

  function open(id) {
    move = byId[id];
    if (!move) return;
    $('#d-name').textContent = move.name;
    $('#d-cue').textContent = move.cue;
    obj.setAttribute('aria-label', move.name + ' animation');
    $('#d-tags').innerHTML = '';
    for (const t of [move.groupName, move.area, ...move.equipment]) {
      const s = document.createElement('span');
      s.className = 'tag';
      s.textContent = t;
      $('#d-tags').append(s);
    }
    $('#a-gif').href = `animations/gif/${move.id}.gif`;
    $('#a-webp').href = `animations/webp/${move.id}.webp`;
    refresh();
    if (!dlg.open) dlg.showModal();
  }
  function close() {
    if (dlg.open) dlg.close();
  }
  dlg.addEventListener('close', () => {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  $('#d-close').addEventListener('click', close);

  function fromHash() {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep the raw hash */ }
    if (byId[id]) open(id); else close();
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  // controls
  $('#c-color').addEventListener('input', (e) => { opts.color = e.target.value.slice(1); refresh(); });
  $('#c-prop').addEventListener('input', (e) => { opts.prop = e.target.value.slice(1); refresh(); });
  $$('#c-bg button').forEach((b) => b.addEventListener('click', () => {
    $$('#c-bg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    opts.bg = b.dataset.bg;
    refresh();
  }));
  $('#c-size').addEventListener('input', (e) => { opts.size = +e.target.value; refresh(); });
  $('#c-speed').addEventListener('input', (e) => { opts.speed = +e.target.value; refresh(); });
  $('#c-glow').addEventListener('change', (e) => { opts.glow = e.target.checked; refresh(); });

  // Bake the chosen options into the SVG file itself, so it keeps them inside a plain <img>.
  function darken(hex) {
    return [0, 2, 4].map((i) => Math.round(parseInt(hex.substr(i, 2), 16) * 0.78).toString(16).padStart(2, '0')).join('');
  }
  async function bakedSvg() {
    let svg = await (await fetch(`animations/svg/${move.id}.svg`)).text();
    const set = (name, value) => { svg = svg.replace(new RegExp(`${name}:[^;}]+`), `${name}:${value}`); };
    set('--figure', '#' + opts.color);
    set('--figure-far', '#' + darken(opts.color));
    set('--prop', '#' + opts.prop);
    set('--prop-far', '#' + darken(opts.prop));
    if (opts.bg === 'transparent') set('--bg-opacity', '0');
    if (opts.bg === 'light') { set('--bg-top', '#f7f5ef'); set('--bg-bottom', '#e9e6dc'); set('--floor', '#c9c5b8'); }
    if (!opts.glow) set('--fx', 'none');
    svg = svg.replace('width="320" height="320"', `width="${opts.size}" height="${opts.size}"`);
    if (opts.speed !== 1) svg = svg.replace(/dur="([\d.]+)s"/g, (_, d) => `dur="${(+d / opts.speed).toFixed(3)}s"`);
    return svg;
  }
  $('#a-svg').addEventListener('click', async () => {
    try {
      const url = URL.createObjectURL(new Blob([await bakedSvg()], { type: 'image/svg+xml' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${move.id}.svg` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      say('Download failed: open the page from the website, not a local file');
    }
  });
  $('#a-link').addEventListener('click', () => copy(playerUrl(), 'Link copied'));
  $('#a-embed').addEventListener('click', () => copy(
    `<iframe src="${playerUrl()}&embed=1" width="${opts.size}" height="${opts.size}" title="${move.name}" style="border:0"></iframe>`,
    'Embed code copied'));
})();
