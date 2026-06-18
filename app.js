(function () {
  const FAV_KEY = 'calchub.favorites.v1';
  const main = document.getElementById('main');
  const searchEl = document.getElementById('search');
  const catsEl = document.getElementById('categories');

  const state = {
    query: '',
    category: 'All',
    favorites: loadFavorites(),
  };

  function loadFavorites() {
    try { return new Set(JSON.parse(localStorage.getItem(FAV_KEY) || '[]')); }
    catch { return new Set(); }
  }

  function saveFavorites() {
    localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveFavorites();
    render();
  }

  function getCategories() {
    return ['All', 'Favorites', ...Array.from(new Set(CALCULATORS.map(c => c.category)))];
  }

  function filterCalculators() {
    const q = state.query.trim().toLowerCase();
    return CALCULATORS.filter(c => {
      if (state.category === 'Favorites' && !state.favorites.has(c.id)) return false;
      if (state.category !== 'All' && state.category !== 'Favorites' && c.category !== state.category) return false;
      if (!q) return true;
      const hay = (c.name + ' ' + c.category + ' ' + (c.keywords || []).join(' ') + ' ' + c.description).toLowerCase();
      return hay.includes(q);
    });
  }

  function renderCategories() {
    catsEl.innerHTML = '';
    getCategories().forEach(cat => {
      const chip = document.createElement('button');
      chip.className = 'category-chip' + (cat === state.category ? ' active' : '');
      chip.textContent = cat === 'Favorites' ? `★ ${cat} (${state.favorites.size})` : cat;
      chip.onclick = () => { state.category = cat; render(); };
      catsEl.appendChild(chip);
    });
  }

  function renderList() {
    const calcs = filterCalculators();
    let html = '';

    if (state.category === 'All' && !state.query && state.favorites.size > 0) {
      const favs = CALCULATORS.filter(c => state.favorites.has(c.id));
      html += `<h2 class="section-title">★ Favorites</h2><div class="grid">${favs.map(cardHTML).join('')}</div>`;
      html += `<h2 class="section-title">All Calculators</h2>`;
    }

    if (calcs.length === 0) {
      html += `<div class="empty">No calculators match "${escapeHtml(state.query)}".</div>`;
    } else {
      html += `<div class="grid">${calcs.map(cardHTML).join('')}</div>`;
    }
    main.innerHTML = html;
    main.querySelectorAll('.card').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('.pin-btn')) return;
        location.hash = '#/calc/' + el.dataset.id;
      });
    });
    main.querySelectorAll('.pin-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.id);
      });
    });
  }

  function cardHTML(c) {
    const pinned = state.favorites.has(c.id);
    return `
      <div class="card" data-id="${c.id}">
        <button class="pin-btn ${pinned ? 'pinned' : ''}" data-id="${c.id}" title="${pinned ? 'Unpin' : 'Pin'}">${pinned ? '★' : '☆'}</button>
        <h3>${escapeHtml(c.name)}</h3>
        <span class="cat-tag">${escapeHtml(c.category)}</span>
      </div>`;
  }

  function renderCalc(id) {
    const c = CALCULATORS.find(x => x.id === id);
    if (!c) { location.hash = '#/'; return; }
    const pinned = state.favorites.has(c.id);

    main.innerHTML = `
      <div class="calc-page">
        <a href="#/" class="back-link">← All calculators</a>
        <div class="calc-header">
          <h1>${escapeHtml(c.name)}</h1>
          <button class="pin-btn ${pinned ? 'pinned' : ''}" id="pinBtn" title="${pinned ? 'Unpin' : 'Pin'}">${pinned ? '★ Pinned' : '☆ Pin'}</button>
        </div>
        <p class="calc-desc">${escapeHtml(c.description)}</p>
        <form class="calc-form" id="calcForm">
          ${c.inputs.map(inputHTML).join('')}
          <div class="result" id="result"></div>
        </form>
      </div>`;

    document.getElementById('pinBtn').onclick = () => {
      toggleFavorite(c.id);
      renderCalc(id);
    };

    const form = document.getElementById('calcForm');
    const result = document.getElementById('result');

    const update = () => {
      const values = {};
      c.inputs.forEach(inp => {
        const el = form.querySelector(`[name="${inp.id}"]`);
        if (!el) return;
        values[inp.id] = inp.type === 'number' ? parseFloat(el.value) : el.value;
      });
      try {
        const out = c.compute(values);
        if (out && typeof out === 'object' && out.error) {
          result.textContent = out.error;
          result.classList.add('error');
        } else {
          result.textContent = out;
          result.classList.remove('error');
        }
      } catch (err) {
        result.textContent = 'Error: ' + err.message;
        result.classList.add('error');
      }
    };

    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', (e) => e.preventDefault());

    form.querySelectorAll('.num-spin').forEach(spin => {
      const targetId = spin.dataset.target;
      const stepStr = spin.dataset.step;
      const step = stepStr === 'any' ? 1 : parseFloat(stepStr) || 1;
      const target = form.querySelector(`#${CSS.escape(targetId)}`);
      if (!target) return;
      const decimals = (stepStr.split('.')[1] || '').length;
      spin.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          const cur = parseFloat(target.value);
          const base = isFinite(cur) ? cur : 0;
          const delta = btn.dataset.dir === 'up' ? step : -step;
          const next = base + delta;
          target.value = decimals > 0 ? next.toFixed(decimals) : String(next);
          target.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
    });

    update();
  }

  function shouldShowStepper(inp) {
    if (inp.type !== 'number') return false;
    if (inp.spinner === false) return false;
    if (inp.spinner === true) return true;
    const def = Number(inp.default);
    if (!isFinite(def)) return false;
    // Open-ended / large values (thousands+) — clicking arrows is impractical
    return Math.abs(def) < 1000;
  }

  function inputHTML(inp) {
    if (inp.type === 'select') {
      return `<div class="field">
        <label for="${inp.id}">${escapeHtml(inp.label)}</label>
        <select name="${inp.id}" id="${inp.id}">
          ${inp.options.map(o => `<option value="${escapeAttr(o.value)}" ${String(o.value) === String(inp.default) ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
        </select>
      </div>`;
    }
    const step = inp.step ? ` step="${inp.step}"` : (inp.type === 'number' ? ' step="any"' : '');
    const inputEl = `<input name="${inp.id}" id="${inp.id}" type="${inp.type}"${step} value="${escapeAttr(inp.default)}" />`;

    if (shouldShowStepper(inp)) {
      const stepVal = inp.step ? inp.step : 1;
      return `<div class="field">
        <label for="${inp.id}">${escapeHtml(inp.label)}</label>
        <div class="num-wrap">
          ${inputEl}
          <div class="num-spin" data-target="${inp.id}" data-step="${escapeAttr(stepVal)}">
            <button type="button" data-dir="up" aria-label="Increase"><svg viewBox="0 0 24 24"><polyline points="6 15 12 9 18 15"/></svg></button>
            <button type="button" data-dir="down" aria-label="Decrease"><svg viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg></button>
          </div>
        </div>
      </div>`;
    }

    return `<div class="field">
      <label for="${inp.id}">${escapeHtml(inp.label)}</label>
      ${inputEl}
    </div>`;
  }

  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }

  function render() {
    const hash = location.hash || '#/';
    renderCategories();
    const m = /^#\/calc\/(.+)$/.exec(hash);
    if (m) renderCalc(m[1]);
    else renderList();
  }

  let searchTimer = 0;
  searchEl.addEventListener('input', (e) => {
    state.query = e.target.value;
    if (location.hash.startsWith('#/calc/')) { location.hash = '#/'; return; }
    clearTimeout(searchTimer);
    searchTimer = setTimeout(render, 80);
  });

  window.addEventListener('hashchange', render);
  render();
})();
