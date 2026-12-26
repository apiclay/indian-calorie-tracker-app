import { ApiClay } from '@apiclay/web';
import './styles.css';

// Your public ApiClay Client App ID. Set it in .env (copy .env.example). It is not a secret.
const APP_ID = import.meta.env.VITE_APICLAY_APP_ID;
if (!APP_ID || APP_ID === 'app_YOUR_WEB_APP_ID') {
  document.getElementById('app').innerHTML =
    '<p style="font-family:sans-serif;max-width:520px;margin:80px auto;line-height:1.5">' +
    'No ApiClay App ID found. Copy <code>.env.example</code> to <code>.env</code>, ' +
    'set <code>VITE_APICLAY_APP_ID</code> to your own public App ID, then restart <code>npm run dev</code>. ' +
    'See the README for the steps.</p>';
  throw new Error('VITE_APICLAY_APP_ID is not set');
}
ApiClay.start({ appId: APP_ID });

const ROUTES = {
  dishes: 'indiandishnutritionsearch/search',
  raw: 'indianrawfoodnutritionsearch/search',
  packaged: 'indianpackagedfoodsearch/search',
  portions: 'foodportionssearch/search',
};

const state = {
  theme: localStorage.getItem('desifuel-theme') || 'dark',
  activeTab: 'today',
  source: 'all',
  query: '',
  results: [],
  searching: false,
  searchError: '',
  selected: null,
  activeMeal: 'Breakfast',
  amount: 1,
  amountUnit: 'serving',
  mealForLog: 'Breakfast',
  portionResults: [],
  portionBusy: false,
  portionQuery: '',
  showPortions: false,
  goal: Number(localStorage.getItem('desifuel-goal') || 2000),
  logs: loadTodayLogs(),
};

function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function loadTodayLogs() {
  try {
    return JSON.parse(localStorage.getItem(`desifuel-logs-${localDateKey()}`) || '[]');
  } catch {
    return [];
  }
}
function saveLogs() {
  localStorage.setItem(`desifuel-logs-${localDateKey()}`, JSON.stringify(state.logs));
}
function num(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}
function round(value, digits = 0) {
  const p = 10 ** digits;
  return Math.round(num(value) * p) / p;
}
function esc(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
function icon(name, size = 18) {
  const paths = {
    flame: '<path d="M8.5 14.5c0-2.5 2-3.5 2-6.5 2 1.5 4 4 4 7a4.5 4.5 0 0 1-9 0c0-1.7.8-3.2 2-4.4-.1 1.7.2 3 1 3.9Z"/><path d="M10 18a2.2 2.2 0 0 0 2.2-2.2c0-.8-.4-1.5-1.1-2-.1 1.1-1.1 1.3-1.1 2.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon: '<path d="M20.8 13A8.5 8.5 0 0 1 11 3.2 8.5 8.5 0 1 0 20.8 13Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    chart: '<path d="M3 3v18h18M8 16v-5m5 5V6m5 10v-8"/>',
    bowl: '<path d="M3 11h18a8 8 0 0 1-18 0Z"/><path d="M5 7c1-1 2-1 3 0m3-2c1-1 2-1 3 0m3 2c1-1 2-1 3 0"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    leaf: '<path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 8-8 8-16Z"/><path d="M4 21c2-5 6-8 12-11"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.leaf}</svg>`;
}
function totals() {
  return state.logs.reduce((sum, item) => {
    sum.kcal += num(item.kcal);
    sum.protein += num(item.protein);
    sum.carbs += num(item.carbs);
    sum.fat += num(item.fat);
    return sum;
  }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
}
function macroPercent(value, target) {
  return Math.min(100, Math.max(0, (value / target) * 100));
}
function formatDate() {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}
function normalizeResults(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data?.results)) return data.data.results;
  if (Array.isArray(data?.body?.results)) return data.body.results;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}
function toFood(item, type) {
  if (type === 'dish') {
    return {
      id: item.food_code,
      name: item.food_name,
      kind: 'Indian dish',
      source: 'Indian Nutrient Databank',
      kcal100: num(item.energy_kcal),
      protein100: num(item.protein_g),
      carbs100: num(item.carb_g),
      fat100: num(item.fat_g),
      fibre100: num(item.fibre_g),
      servingName: item.servings_unit || 'serving',
      servingKcal: num(item.unit_serving_energy_kcal),
      servingProtein: num(item.unit_serving_protein_g),
      servingCarbs: num(item.unit_serving_carb_g),
      servingFat: num(item.unit_serving_fat_g),
      servingFibre: num(item.unit_serving_fibre_g),
      hasServing: Number.isFinite(Number(item.unit_serving_energy_kcal)) && !!item.servings_unit,
      raw: item,
    };
  }
  if (type === 'raw') {
    return {
      id: item.code,
      name: item.name,
      kind: 'Raw Indian food',
      source: 'Indian Food Composition Tables',
      kcal100: num(item.enerc) / 4.184,
      protein100: num(item.protcnt),
      carbs100: num(item.choavldf),
      fat100: num(item.fatce),
      fibre100: num(item.fibtg),
      lang: item.lang,
      raw: item,
    };
  }
  return {
    id: item.barcode || item.id || `${item.brand || ''}-${item.name}`,
    name: item.name,
    brand: item.brand,
    kind: 'Packaged food',
    source: 'Indian packaged food labels',
    kcal100: num(item.energy_kcal),
    protein100: num(item.protein_g),
    carbs100: num(item.carbs_g),
    fat100: num(item.fat_g),
    fibre100: num(item.fibre_g),
    servingSize: num(item.serving_g),
    image: item.image_url,
    veg: item.veg_status,
    raw: item,
  };
}
function render() {
  document.documentElement.dataset.theme = state.theme;
  const sum = totals();
  const remaining = Math.max(0, state.goal - sum.kcal);
  const pct = Math.min(100, (sum.kcal / state.goal) * 100);
  const mealNames = ['Breakfast', 'Lunch', 'Snacks', 'Dinner'];
  const mealIcons = { Breakfast: '☀', Lunch: '◒', Snacks: '✦', Dinner: '☾' };
  const mealGroups = mealNames.map((meal) => ({ meal, items: state.logs.filter((x) => x.meal === meal) }));

  document.querySelector('#app').innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand-lockup"><div class="brand-mark">${icon('leaf', 21)}</div><div><div class="brand-name">desi<span>fuel</span></div><div class="brand-caption">YOUR DAILY NOURISHMENT</div></div></div>
        <div class="side-label">WORKSPACE</div>
        <nav class="side-nav" aria-label="Main navigation">
          <button class="nav-item ${state.activeTab === 'today' ? 'active' : ''}" data-tab="today">${icon('chart', 18)}<span>Overview</span><kbd>01</kbd></button>
          <button class="nav-item ${state.activeTab === 'diary' ? 'active' : ''}" data-tab="diary">${icon('calendar', 18)}<span>Food diary</span><kbd>02</kbd></button>
        </nav>
        <div class="sidebar-bottom">
          <div class="coach-card"><div class="coach-top"><span class="coach-spark">✳</span><span class="tiny-pill">A LITTLE REMINDER</span></div><p>Good habits are built one meal at a time.</p><span class="coach-foot">Keep showing up. You're doing great.</span></div>
          <div class="profile-row"><div class="avatar">R</div><div class="profile-copy"><strong>Your space</strong><span>Personal tracker</span></div><button class="icon-button small" id="theme-toggle" title="Toggle colour theme">${icon(state.theme === 'dark' ? 'sun' : 'moon', 17)}</button></div>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar"><div class="breadcrumb"><span>MY TRACKER</span>${icon('chevron', 13)}<strong>${state.activeTab === 'diary' ? 'FOOD DIARY' : 'OVERVIEW'}</strong></div><div class="top-actions"><div class="date-chip">${icon('calendar', 15)}<span>${formatDate()}</span></div><button class="icon-button mobile-theme" id="theme-toggle-mobile" title="Toggle colour theme">${icon(state.theme === 'dark' ? 'sun' : 'moon', 17)}</button><div class="status-dot"><i></i> API CONNECTED</div></div></header>

        <section class="welcome-row"><div><div class="eyebrow">${state.activeTab === 'diary' ? 'YOUR FOOD JOURNAL' : 'YOUR HEALTH, IN HARMONY'}</div><h1>${state.activeTab === 'diary' ? 'Food diary' : 'A better day starts <em>here.</em>'}</h1><p>${state.activeTab === 'diary' ? 'Every bite tells a story. Keep track of yours.' : 'Small choices. Real progress. Let’s make today count.'}</p></div><button class="primary-button" id="open-search">${icon('plus', 17)} Log food</button></section>

        <div class="dashboard-grid">
          <section class="left-column">
            <article class="card calorie-card">
              <div class="card-heading"><div><div class="section-kicker">DAILY ENERGY</div><h2>Calorie balance</h2></div><button class="subtle-button" id="edit-goal">${icon('target', 15)} Edit goal</button></div>
              <div class="calorie-content">
                <div class="ring-wrap"><div class="calorie-ring" style="--progress:${pct}%"><div class="ring-inner"><span class="ring-label">EATEN TODAY</span><strong>${Math.round(sum.kcal).toLocaleString('en-IN')}</strong><span class="ring-unit">kcal</span></div></div><div class="ring-caption"><span class="ring-dot"></span>${round(pct)}% of daily goal</div></div>
                <div class="calorie-stats"><div class="stat-block"><span class="stat-label">DAILY TARGET</span><strong>${state.goal.toLocaleString('en-IN')} <small>kcal</small></strong><span class="stat-note">Your daily energy goal</span></div><div class="stat-divider"></div><div class="stat-block"><span class="stat-label">REMAINING</span><strong class="remaining-value">${Math.round(remaining).toLocaleString('en-IN')} <small>kcal</small></strong><span class="stat-note">${sum.kcal > state.goal ? `${Math.round(sum.kcal - state.goal)} kcal over target` : 'Room for a nourishing meal'}</span></div><div class="calorie-tip">${icon('leaf', 17)}<span>${sum.kcal === 0 ? 'Start with a meal you love. We’ll take it from there.' : 'You’re building awareness with every entry.'}</span></div></div>
              </div>
            </article>

            <article class="card macros-card"><div class="card-heading"><div><div class="section-kicker">NUTRIENT BREAKDOWN</div><h2>Macros today</h2></div><span class="muted-tag">Daily estimate</span></div>
              <div class="macro-list">
                ${macroRow('Protein', sum.protein, 110, 'g', 'protein')}
                ${macroRow('Carbs', sum.carbs, 220, 'g', 'carbs')}
                ${macroRow('Fat', sum.fat, 65, 'g', 'fat')}
              </div>
              <div class="macro-footnote">Targets are editable starting points, not medical advice.</div>
            </article>

            <article class="card diary-card"><div class="card-heading"><div><div class="section-kicker">MEALS & MOMENTS</div><h2>Today’s food diary</h2></div><button class="text-link" id="open-search-bottom">Add entry ${icon('arrow', 14)}</button></div>
              <div class="meal-list">${mealGroups.map(({ meal, items }) => mealGroup(meal, items, mealIcons[meal])).join('')}</div>
            </article>
          </section>

          <aside class="right-column">
            <article class="card search-card"><div class="search-card-top"><div><div class="section-kicker">FOOD DATABASE</div><h2>What did you eat?</h2></div><div class="search-icon-orb">${icon('search', 19)}</div></div><p class="search-intro">Find Indian dishes, everyday ingredients and packaged favourites.</p>
              <div class="search-box">${icon('search', 17)}<input id="food-search" type="search" value="${esc(state.query)}" placeholder="Try ‘masala dosa’ or ‘Amul’…" autocomplete="off"/><kbd>↵</kbd></div>
              <div class="source-tabs"><button data-source="all" class="${state.source === 'all' ? 'selected' : ''}">All</button><button data-source="dishes" class="${state.source === 'dishes' ? 'selected' : ''}">Indian dishes</button><button data-source="raw" class="${state.source === 'raw' ? 'selected' : ''}">Ingredients</button><button data-source="packaged" class="${state.source === 'packaged' ? 'selected' : ''}">Packaged</button></div>
              <div id="search-results" class="search-results">${searchResultsMarkup()}</div>
              <div class="database-note"><span class="database-check">${icon('check', 12)}</span>Powered by Indian food composition data</div>
            </article>

            <article class="card quick-card"><div class="card-heading"><div><div class="section-kicker">QUICK INSPIRATION</div><h2>Popular searches</h2></div></div><div class="quick-chips">${['Roti','Dal tadka','Masala dosa','Poha','Paneer','Idli'].map((q) => `<button class="quick-chip" data-query="${q}">${q}<span>↗</span></button>`).join('')}</div></article>

            <article class="card measure-card"><div class="measure-illustration"><span class="measure-sun">✳</span><div class="measure-bowl">🥣</div></div><div class="section-kicker">PORTION SMARTER</div><h2>Not sure about the quantity?</h2><p>Look up common cups, spoons and serving sizes to make logging easier.</p><button class="outline-button" id="open-portions">Explore food measures ${icon('arrow', 14)}</button></article>
            <div class="source-foot"><span class="source-mark">✳</span><span>Nutrition values are estimates from published food composition and product label data. Actual recipes and portions vary.</span></div>
          </aside>
        </div>
        <footer class="footer"><span>DESIFUEL © ${new Date().getFullYear()}</span><span>Made for the way India eats <b>✳</b></span></footer>
      </main>
    </div>
    ${state.selected ? modalMarkup() : ''}
    ${state.showPortions ? portionsModalMarkup() : ''}
    <div id="toast" class="toast" role="status" aria-live="polite"></div>
  `;
  bindEvents();
}
function macroRow(label, value, goal, unit, type) {
  return `<div class="macro-row"><div class="macro-label-line"><div class="macro-name"><span class="macro-symbol ${type}">${type === 'protein' ? 'P' : type === 'carbs' ? 'C' : 'F'}</span><strong>${label}</strong></div><div class="macro-value"><strong>${round(value, 1)}${unit}</strong><span> / ${goal}${unit}</span></div></div><div class="macro-track"><span class="macro-fill ${type}" style="width:${macroPercent(value, goal)}%"></span></div></div>`;
}
function mealGroup(meal, items, symbol) {
  return `<div class="meal-group"><div class="meal-group-head"><div class="meal-title"><span class="meal-symbol">${symbol}</span><strong>${meal}</strong><span class="meal-count">${items.length ? `${items.length} ${items.length === 1 ? 'item' : 'items'}` : 'Nothing logged yet'}</span></div><button class="add-meal" data-add-meal="${meal}" title="Add ${meal.toLowerCase()}">${icon('plus', 15)}</button></div>
    ${items.length ? items.map((item) => `<div class="logged-food"><div class="food-mini-icon">${item.kind === 'Packaged food' ? '▤' : item.kind === 'Raw Indian food' ? '◈' : '◉'}</div><div class="logged-food-copy"><strong>${esc(item.name)}</strong><span>${esc(item.amountLabel || '')}${item.brand ? ` · ${esc(item.brand)}` : ''}</span></div><div class="logged-kcal"><strong>${Math.round(item.kcal)}</strong><span>kcal</span></div><button class="remove-entry" data-remove="${item.id}" title="Remove entry">${icon('close', 14)}</button></div>`).join('') : `<div class="meal-empty"><span>Nothing here yet</span><button data-add-meal="${meal}">Add food ${icon('arrow', 12)}</button></div>`}</div>`;
}
function searchResultsMarkup() {
  if (state.searching) return `<div class="results-state"><span class="spinner"></span><span>Searching Indian food data…</span></div>`;
  if (state.searchError) return `<div class="results-state error-state">${esc(state.searchError)}<button id="retry-search">Try again</button></div>`;
  if (!state.query.trim()) return `<div class="results-empty"><div class="empty-search">${icon('bowl', 20)}</div><strong>Your next meal, found.</strong><span>Search by dish, ingredient or brand to see its nutrition.</span></div>`;
  if (!state.results.length) return `<div class="results-empty"><strong>No matches just yet</strong><span>Try another spelling or switch the food category.</span></div>`;
  return `<div class="results-count">${state.results.length} MATCH${state.results.length === 1 ? '' : 'ES'} FOUND</div>${state.results.map((food, index) => `<button class="result-item" data-result-index="${index}"><div class="result-thumb ${food.kind === 'Packaged food' ? 'packaged-thumb' : food.kind === 'Raw Indian food' ? 'raw-thumb' : 'dish-thumb'}">${food.kind === 'Packaged food' ? '▤' : food.kind === 'Raw Indian food' ? '◈' : '◉'}</div><div class="result-copy"><strong>${esc(food.name)}</strong><span>${esc(food.brand ? `${food.brand} · ` : '')}${esc(food.kind)}${food.servingName ? ` · per ${esc(food.servingName)}` : ''}</span></div><div class="result-nutrition"><strong>${Math.round(food.kcal100)}</strong><span>kcal / 100${food.basisUnit === 'ml' ? 'ml' : 'g'}</span></div><span class="result-add">${icon('plus', 15)}</span></button>`).join('')}`;
}
function modalMarkup() {
  const food = state.selected;
  const isDish = food.kind === 'Indian dish';
  const unit = state.amountUnit;
  const multiplier = unit === 'serving' ? state.amount : state.amount / 100;
  const kcal = (unit === 'serving' && isDish ? food.servingKcal : food.kcal100 * (unit === 'serving' ? 1 : multiplier)) * (unit === 'serving' && !isDish ? state.amount : 1);
  const protein = (unit === 'serving' && isDish ? food.servingProtein : food.protein100 * (unit === 'serving' ? 1 : multiplier)) * (unit === 'serving' && !isDish ? state.amount : 1);
  const carbs = (unit === 'serving' && isDish ? food.servingCarbs : food.carbs100 * (unit === 'serving' ? 1 : multiplier)) * (unit === 'serving' && !isDish ? state.amount : 1);
  const fat = (unit === 'serving' && isDish ? food.servingFat : food.fat100 * (unit === 'serving' ? 1 : multiplier)) * (unit === 'serving' && !isDish ? state.amount : 1);
  return `<div class="modal-backdrop" id="food-modal-backdrop"><section class="food-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-top"><div><div class="section-kicker">ADD TO YOUR FOOD DIARY</div><h2 id="modal-title">Log this food</h2></div><button class="icon-button" id="close-food-modal" aria-label="Close">${icon('close', 18)}</button></div>
    <div class="selected-food"><div class="selected-food-icon">${food.kind === 'Packaged food' ? '▤' : food.kind === 'Raw Indian food' ? '◈' : '◉'}</div><div><strong>${esc(food.name)}</strong><span>${esc(food.brand ? `${food.brand} · ` : '')}${esc(food.kind)} · ${esc(food.source)}</span></div></div>
    <div class="field-label">MEAL</div><div class="meal-picker">${['Breakfast','Lunch','Snacks','Dinner'].map((m) => `<button data-modal-meal="${m}" class="${state.mealForLog === m ? 'active' : ''}">${m}</button>`).join('')}</div>
    <div class="field-label">QUANTITY</div><div class="quantity-row"><input id="amount-input" type="number" min="0.1" step="${unit === 'serving' ? '0.5' : '5'}" value="${state.amount}"/><select id="amount-unit">${isDish ? `<option value="serving" ${unit === 'serving' ? 'selected' : ''}>${esc(food.servingName || 'serving')}${food.servingName && !food.servingName.endsWith('s') ? '' : ''}</option>` : ''}<option value="grams" ${unit === 'grams' ? 'selected' : ''}>grams</option>${food.kind === 'Packaged food' && food.basisUnit === 'ml' ? `<option value="ml" ${unit === 'ml' ? 'selected' : ''}>ml</option>` : ''}</select></div>
    ${isDish && unit === 'serving' ? `<div class="serving-hint">One ${esc(food.servingName)} · ${round(food.servingKcal)} kcal, as listed in the Indian dish database.</div>` : `<div class="serving-hint">Nutrition is calculated from values per 100 ${food.kind === 'Packaged food' ? food.basisUnit || 'g' : 'g'}${food.kind === 'Packaged food' ? ' on the product label' : ' in the food composition table'}.</div>`}
    <div class="nutrition-preview"><div><span>CALORIES</span><strong>${Math.round(kcal)} <small>kcal</small></strong></div><div><span>PROTEIN</span><strong>${round(protein,1)}<small>g</small></strong></div><div><span>CARBS</span><strong>${round(carbs,1)}<small>g</small></strong></div><div><span>FAT</span><strong>${round(fat,1)}<small>g</small></strong></div></div>
    <button class="primary-button full-width" id="confirm-add">${icon('plus', 17)} Add to ${state.mealForLog}</button><p class="modal-disclaimer">Nutrition is an estimate. Home recipes and serving sizes can differ.</p>
  </section></div>`;
}
function portionsModalMarkup() {
  return `<div class="modal-backdrop" id="portion-modal-backdrop"><section class="food-modal portions-modal" role="dialog" aria-modal="true" aria-labelledby="portion-title"><div class="modal-top"><div><div class="section-kicker">HOUSEHOLD MEASURES</div><h2 id="portion-title">Find a food measure</h2></div><button class="icon-button" id="close-portions" aria-label="Close">${icon('close', 18)}</button></div><p class="portion-desc">Search common cups, spoons and serving sizes. These are reference measures and may vary by food and preparation.</p><div class="portion-search"><div class="search-box">${icon('search', 17)}<input id="portion-search-input" type="search" value="${esc(state.portionQuery)}" placeholder="Try banana, rice or milk…"/><button id="run-portion-search">Search</button></div></div><div class="portion-results">${state.portionBusy ? '<div class="results-state"><span class="spinner"></span>Finding measures…</div>' : state.portionResults.length ? state.portionResults.map((r) => `<div class="portion-result"><div><strong>${esc(r.food_name)}</strong><span>${esc(r.measure)} · ${esc(r.country)}</span></div><b>${round(r.grams,1)} <small>g</small></b></div>`).join('') : `<div class="results-empty"><strong>Common measures, made clearer.</strong><span>Search a food to see reference weights.</span></div>`}</div><p class="modal-disclaimer">Portion weights are sourced independently from the nutrition values. Use a kitchen scale for the most accurate log.</p></section></div>`;
}

let searchTimer;
async function performSearch() {
  const q = state.query.trim();
  if (!q) { state.results = []; state.searching = false; state.searchError = ''; render(); return; }
  state.searching = true;
  state.searchError = '';
  render();
  const sources = state.source === 'all' ? ['dishes','raw','packaged'] : [state.source];
  try {
    const responses = await Promise.all(sources.map(async (source) => {
      const data = await ApiClay.call(ROUTES[source], { q }, { method: 'POST' });
      return { source, items: normalizeResults(data) };
    }));
    state.results = responses.flatMap(({ source, items }) => items.map((item) => toFood(item, source === 'dishes' ? 'dish' : source === 'raw' ? 'raw' : 'packaged')))
      .filter((food) => food.name)
      .sort((a,b) => (a.kind === 'Indian dish' ? -1 : 0) - (b.kind === 'Indian dish' ? -1 : 0));
    state.searchError = '';
  } catch (error) {
    state.results = [];
    state.searchError = error?.message || 'Could not reach the food database. Please try again.';
  } finally {
    state.searching = false;
    render();
  }
}
async function performPortionSearch() {
  const q = state.portionQuery.trim();
  if (!q) return;
  state.portionBusy = true;
  render();
  try {
    const data = await ApiClay.call(ROUTES.portions, { q }, { method: 'POST' });
    state.portionResults = normalizeResults(data).slice(0, 18);
  } catch (error) {
    state.portionResults = [];
    toast(error?.message || 'Measure lookup failed. Try again.');
  } finally {
    state.portionBusy = false;
    render();
  }
}
function openFood(food) {
  state.selected = food;
  state.mealForLog = state.activeMeal || 'Breakfast';
  if (food.kind === 'Indian dish' && food.hasServing) {
    state.amountUnit = 'serving';
    state.amount = 1;
  } else {
    state.amountUnit = food.kind === 'Packaged food' && food.basisUnit === 'ml' ? 'ml' : 'grams';
    state.amount = food.kind === 'Packaged food' && food.servingSize > 0 ? food.servingSize : 100;
  }
  render();
}
function calculateSelected() {
  const food = state.selected;
  const amount = Math.max(0, num(state.amount));
  if (!food) return null;
  if (state.amountUnit === 'serving' && food.kind === 'Indian dish') {
    return { kcal: food.servingKcal * amount, protein: food.servingProtein * amount, carbs: food.servingCarbs * amount, fat: food.servingFat * amount };
  }
  const mult = state.amountUnit === 'serving' ? amount : amount / 100;
  return { kcal: food.kcal100 * mult, protein: food.protein100 * mult, carbs: food.carbs100 * mult, fat: food.fat100 * mult };
}
function addSelectedFood() {
  const food = state.selected;
  const values = calculateSelected();
  if (!food || !values || num(state.amount) <= 0) return toast('Enter a quantity greater than zero.');
  const amountLabel = state.amountUnit === 'serving' ? `${state.amount} × ${food.servingName}` : `${state.amount} ${state.amountUnit}`;
  state.logs.push({
    id: crypto.randomUUID(), meal: state.mealForLog, name: food.name, brand: food.brand || '', kind: food.kind,
    amountLabel, amount: num(state.amount), unit: state.amountUnit,
    kcal: values.kcal, protein: values.protein, carbs: values.carbs, fat: values.fat,
  });
  state.activeMeal = state.mealForLog;
  state.selected = null;
  saveLogs();
  render();
  toast(`${food.name} added to ${state.mealForLog.toLowerCase()}.`);
}
let toastTimer;
function toast(message) {
  const node = document.querySelector('#toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.classList.remove('visible'), 2600);
}
function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach((button) => button.addEventListener('click', () => { state.activeTab = button.dataset.tab; render(); }));
  document.querySelectorAll('#theme-toggle, #theme-toggle-mobile').forEach((button) => button?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('desifuel-theme', state.theme);
    render();
  }));
  ['open-search','open-search-bottom'].forEach((id) => document.querySelector(`#${id}`)?.addEventListener('click', () => { document.querySelector('#food-search')?.focus(); document.querySelector('.search-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  document.querySelector('#food-search')?.addEventListener('input', (event) => {
    state.query = event.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(performSearch, 380);
  });
  document.querySelectorAll('[data-source]').forEach((button) => button.addEventListener('click', () => { state.source = button.dataset.source; performSearch(); }));
  document.querySelectorAll('[data-query]').forEach((button) => button.addEventListener('click', () => { state.query = button.dataset.query; state.source = 'all'; performSearch(); }));
  document.querySelectorAll('[data-result-index]').forEach((button) => button.addEventListener('click', () => openFood(state.results[Number(button.dataset.resultIndex)])));
  document.querySelector('#retry-search')?.addEventListener('click', performSearch);
  document.querySelectorAll('[data-add-meal]').forEach((button) => button.addEventListener('click', () => {
    state.activeMeal = button.dataset.addMeal;
    document.querySelector('#food-search')?.focus();
    document.querySelector('.search-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(`Choose a food for ${state.activeMeal.toLowerCase()}.`);
  }));
  document.querySelectorAll('[data-remove]').forEach((button) => button.addEventListener('click', () => {
    state.logs = state.logs.filter((item) => item.id !== button.dataset.remove);
    saveLogs(); render(); toast('Food entry removed.');
  }));
  document.querySelector('#edit-goal')?.addEventListener('click', () => {
    const next = window.prompt('Set your daily calorie target (kcal):', String(state.goal));
    if (next === null) return;
    const goal = Math.round(Number(next));
    if (!Number.isFinite(goal) || goal < 500 || goal > 10000) return toast('Choose a target between 500 and 10,000 kcal.');
    state.goal = goal; localStorage.setItem('desifuel-goal', String(goal)); render();
  });
  document.querySelector('#food-modal-backdrop')?.addEventListener('click', (event) => { if (event.target.id === 'food-modal-backdrop') { state.selected = null; render(); } });
  document.querySelector('#close-food-modal')?.addEventListener('click', () => { state.selected = null; render(); });
  document.querySelectorAll('[data-modal-meal]').forEach((button) => button.addEventListener('click', () => { state.mealForLog = button.dataset.modalMeal; render(); }));
  document.querySelector('#amount-input')?.addEventListener('input', (event) => { state.amount = Math.max(0, num(event.target.value)); refreshNutritionPreview(); });
  document.querySelector('#amount-unit')?.addEventListener('change', (event) => {
    state.amountUnit = event.target.value;
    state.amount = state.amountUnit === 'serving' ? 1 : 100;
    render();
  });
  document.querySelector('#confirm-add')?.addEventListener('click', addSelectedFood);
  document.querySelector('#open-portions')?.addEventListener('click', () => { state.showPortions = true; state.portionQuery = ''; state.portionResults = []; render(); });
  document.querySelector('#close-portions')?.addEventListener('click', () => { state.showPortions = false; render(); });
  document.querySelector('#portion-modal-backdrop')?.addEventListener('click', (event) => { if (event.target.id === 'portion-modal-backdrop') { state.showPortions = false; render(); } });
  document.querySelector('#run-portion-search')?.addEventListener('click', () => { state.portionQuery = document.querySelector('#portion-search-input')?.value || ''; performPortionSearch(); });
  document.querySelector('#portion-search-input')?.addEventListener('keydown', (event) => { if (event.key === 'Enter') { state.portionQuery = event.target.value; performPortionSearch(); } });
  document.querySelector('#food-search')?.addEventListener('keydown', (event) => { if (event.key === 'Enter') { clearTimeout(searchTimer); state.query = event.target.value; performSearch(); } });
}
function refreshNutritionPreview() {
  const oldModal = document.querySelector('.food-modal');
  if (!oldModal) return;
  const food = state.selected;
  const values = calculateSelected();
  const nodes = oldModal.querySelectorAll('.nutrition-preview > div strong');
  if (nodes.length) {
    nodes[0].innerHTML = `${Math.round(values.kcal)} <small>kcal</small>`;
    nodes[1].innerHTML = `${round(values.protein,1)}<small>g</small>`;
    nodes[2].innerHTML = `${round(values.carbs,1)}<small>g</small>`;
    nodes[3].innerHTML = `${round(values.fat,1)}<small>g</small>`;
  }
}

render();
