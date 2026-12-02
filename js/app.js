// ASTC History Buff: quiz engine.
// Questions live in data/*.js, each pushing objects onto window.QUESTIONS:
//   { id, cat, tag, q, a: [correct, wrong, wrong, wrong], fact }
// The first answer is always the correct one; answers are shuffled at runtime.
(function () {
  'use strict';

  const ROUND_SIZE = 10;
  const SEEN_KEY = 'astc.seen.v1';
  const BEST_KEY = 'astc.best.v1';

  const FRONTS = [
    { id: 'western', chip: 'WW1 · WW2', title: 'Mud, Wire and Machine Guns: the Western Front', blurb: 'The Marne, Verdun, the Somme, Dunkirk and D-Day.', meta: 'France, Belgium, Britain', img: 'western' },
    { id: 'eastern', chip: 'WW1 · WW2', title: 'The Eastern Front: Tannenberg to Berlin', meta: 'Russia, Poland, Finland, the Balkans', img: 'eastern' },
    { id: 'pacific', chip: 'WW2', title: 'Pacific & Asia: China, Japan, Indochina', meta: '1931–1945', img: 'pacific' },
    { id: 'med', chip: 'WW1 · WW2', title: 'Italy, the Alps and the Mediterranean', meta: 'Isonzo to Monte Cassino, North Africa', img: 'italy' },
    { id: 'commonwealth', chip: 'WW1 · WW2', title: 'Australia, NZ & the Commonwealth', meta: 'Gallipoli to Kokoda', img: 'anzac' },
    { id: 'homefront', chip: 'WW1 · WW2', title: 'Home Fronts, Codebreakers and Resistance', meta: 'Bletchley Park to Vemork', img: 'homefront' },
    { id: 'sea', chip: 'WW1 · WW2', title: 'War at Sea: Dreadnoughts to U-boats', meta: 'Jutland, the Atlantic, the Pacific', img: 'sea' },
    { id: 'air', chip: 'WW1 · WW2', title: 'War in the Air: Aces, Bombers and the Blitz', meta: 'The Red Baron to the B-29', img: 'air' },
    { id: 'leaders', chip: 'WW1 · WW2', title: 'Leaders and Commanders', meta: 'Clemenceau to Chiang Kai-shek', img: 'leaders' },
    { id: 'interwar', chip: '1919–1954', title: 'Treaties, Crises and Aftermath', meta: 'Versailles to Dien Bien Phu', img: 'interwar' },
    { id: 'geo', chip: 'Geography', title: 'Then and Now: Borders, Names, Places', meta: 'Danzig, Saigon, Königsberg', img: 'map' },
    { id: 'world', chip: 'Geography', title: 'World Geography: Capitals, Rivers, Peaks', meta: 'Every continent', img: 'world' },
    { id: 'europe', chip: 'Geography', title: 'Europe: Capitals, Rivers and Borders', meta: 'Lisbon to the Urals', img: 'europe' },
    { id: 'africa', chip: 'Geography', title: 'Africa: Deserts, Rivers and Capitals', meta: 'The Nile to the Cape', img: 'africa' },
    { id: 'asia', chip: 'Geography', title: 'Asia: Mountains, Rivers and Capitals', meta: 'Everest to the Strait of Malacca', img: 'asia' },
    { id: 'americas', chip: 'Geography', title: 'The Americas: From Alaska to Cape Horn', meta: 'North, Central and South America', img: 'americas' },
    { id: 'oceania', chip: 'Geography', title: 'Oceania: Australia, NZ and the Pacific', meta: 'Uluru to Easter Island', img: 'oceania' },
  ];

  // Photos used until a category gets its own image in img/.
  const PHOTO_FALLBACK = { sea: 'anzac', air: 'results', leaders: 'interwar', world: 'map', europe: 'map', africa: 'results', asia: 'pacific', americas: 'map', oceania: 'anzac' };

  const RANKS = [
    [10, 'Field Marshal', 'A perfect round. The archive has nothing left to teach you.'],
    [9, 'General', 'Outstanding. One slip from perfection.'],
    [8, 'General', 'Excellent work across the fronts.'],
    [7, 'Colonel', 'Solid. One more right and you make General.'],
    [6, 'Captain', 'Good knowledge with a few gaps.'],
    [5, 'Captain', 'Half the battle won.'],
    [3, 'Sergeant', 'A decent start. Try a single front to sharpen up.'],
    [0, 'Private', 'Everyone starts somewhere. Read the archive notes and go again.'],
  ];

  const ALL = (window.QUESTIONS || []).slice();
  const app = document.getElementById('app');
  let state = null;

  // ---------- storage (optional; the quiz works without it) ----------
  function load(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function front(id) { return FRONTS.find(f => f.id === id); }
  function countFor(id) { return ALL.filter(q => q.cat === id).length; }
  function fmt(n) { return n.toLocaleString('en-US'); }

  function photo(name, shot, cls) {
    // Photos live in img/<name>.jpg. A missing photo falls back to a related one,
    // and if that is missing too, the grey placeholder shows.
    const fb = PHOTO_FALLBACK[name];
    const onerror = fb ? `if(this.dataset.fb){this.src='img/'+this.dataset.fb+'.jpg';this.dataset.fb=''}else{this.remove()}` : 'this.remove()';
    return `<div class="photo ${cls || ''}" data-shot="${esc(shot)}"><img src="img/${name}.jpg" alt="" loading="lazy" ${fb ? `data-fb="${fb}"` : ''} onerror="${onerror}"></div>`;
  }

  function bar(paper) {
    document.body.classList.toggle('paper', !!paper);
    return `<header class="bar">
      <button class="logo" data-go="home" style="background:none;border:0;padding:0;cursor:pointer">ASTC History Buff</button>
      <button class="menu" data-go="menu" aria-label="Open menu"><span class="lines"><span></span><span></span></span></button>
    </header>`;
  }

  function render(html) {
    app.innerHTML = html;
    window.scrollTo(0, 0);
    const focusTarget = app.querySelector('[data-autofocus]');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  // ---------- round building ----------
  function buildRound(cat) {
    const pool = cat ? ALL.filter(q => q.cat === cat) : ALL;
    let seen = new Set(load(SEEN_KEY, []));
    let fresh = pool.filter(q => !seen.has(q.id));
    if (fresh.length < ROUND_SIZE) {
      // Everything in this pool has been seen: forget this pool and start over.
      pool.forEach(q => seen.delete(q.id));
      save(SEEN_KEY, [...seen]);
      fresh = pool.slice();
    }
    return shuffle(fresh).slice(0, ROUND_SIZE).map(q => ({ ...q, options: shuffle(q.a) }));
  }

  function start(cat) {
    const questions = buildRound(cat);
    if (!questions.length) return home();
    state = { cat: cat || null, questions, i: 0, score: 0, picked: null, perCat: {} };
    question();
  }

  // ---------- screens ----------
  function home() {
    state = null;
    const total = ALL.length;
    const nations = '40+';
    render(`<main class="screen">
      ${bar(false)}
      <section class="hero" aria-label="Intro">
        <div class="film"><span class="edge">1914 · KODAK · 1945</span>${photo('hero', 'hero: soldier portrait, 1916')}</div>
        <h1 class="poster xl">War<span class="line2">Time</span></h1>
      </section>
      <p class="lede">Two world wars, six continents. From the trenches of Verdun to the jungles of Kokoda, test what you really know.</p>
      <div class="stats" aria-label="Quiz facts">
        <span><b>${fmt(total)}</b>questions</span>
        <span><b>${FRONTS.length}</b>fronts</span>
        <span><b>${nations}</b>nations</span>
      </div>
      <div class="actions">
        <button class="btn" data-go="fronts" data-autofocus>Start the quiz</button>
        <button class="btn outline" data-go="quick">Quick round · ${ROUND_SIZE} questions</button>
      </div>
      <p class="foot">astc.party</p>
    </main>`);
  }

  function fronts() {
    const [first, ...rest] = FRONTS;
    render(`<main class="screen">
      ${bar(true)}
      <div class="eyebrow">Choose a front <button class="more" data-go="quick">Mix all</button></div>
      <button class="feature" data-start="${first.id}">
        ${photo(first.img, 'Western Front trench, 1916')}
        <span class="over">
          <span class="top"><span class="chip">${esc(first.chip)}</span><span class="meta">${fmt(countFor(first.id))} questions <span class="dot"></span> ${esc(first.meta)}</span></span>
          <span><h2>${esc(first.title)}</h2><p>${esc(first.blurb)}</p></span>
        </span>
      </button>
      <div class="list">
        ${rest.map(f => `<button class="cat" data-start="${f.id}">
          ${photo(f.img, f.img)}
          <span class="txt"><span class="chip">${esc(f.chip)}</span><h3>${esc(f.title)}</h3><span class="meta">${fmt(countFor(f.id))} questions <span class="dot"></span> ${esc(f.meta)}</span></span>
        </button>`).join('')}
      </div>
    </main>`);
  }

  function progressBar() {
    const n = state.i + 1, t = state.questions.length;
    return `<div class="progress" aria-label="Question ${n} of ${t}, score ${state.score}">
      <span>${String(n).padStart(2, '0')} / ${String(t).padStart(2, '0')}</span>
      <span class="track"><i style="width:${(state.i / t) * 100}%"></i></span>
      <span>SCORE ${state.score}</span>
    </div>`;
  }

  function question() {
    const q = state.questions[state.i];
    const f = front(q.cat);
    render(`<main class="screen">
      ${bar(false)}
      ${progressBar()}
      ${photo(f.img, f.title, 'qphoto')}
      <div class="tags"><span class="chip">${esc(f.chip)}</span>${q.tag ? `<span class="chip ghost">${esc(q.tag)}</span>` : ''}</div>
      <h1 class="q">${esc(q.q)}</h1>
      <div class="answers" role="group" aria-label="Answers">
        ${q.options.map((o, k) => `<button class="answer" data-pick="${k}"><span class="key">${'ABCD'[k]}</span>${esc(o)}</button>`).join('')}
      </div>
    </main>`);
  }

  function pick(k) {
    const q = state.questions[state.i];
    const correct = q.options[k] === q.a[0];
    state.picked = k;
    if (correct) state.score++;
    const pc = state.perCat[q.cat] || (state.perCat[q.cat] = { right: 0, total: 0 });
    pc.total++; if (correct) pc.right++;
    const seen = new Set(load(SEEN_KEY, [])); seen.add(q.id); save(SEEN_KEY, [...seen]);
    reveal(correct);
  }

  function reveal(correct) {
    const q = state.questions[state.i];
    const last = state.i === state.questions.length - 1;
    const verdict = correct
      ? `<h1 class="poster lg good">Correct</h1>`
      : `<h1 class="poster lg">Not quite</h1><span class="small">You picked ${'ABCD'[state.picked]}</span>`;
    render(`<main class="screen">
      ${bar(false)}
      ${progressBar()}
      <div class="verdict">${verdict}</div>
      <p class="q small-q">${esc(q.q)}</p>
      <div class="answers">
        ${q.options.map((o, k) => {
          const isRight = o === q.a[0];
          const cls = isRight ? 'right' : (k === state.picked ? 'wrong' : 'dim');
          return `<div class="answer ${cls}"><span class="key">${isRight ? '✓' : 'ABCD'[k]}</span>${esc(o)}</div>`;
        }).join('')}
      </div>
      <div class="fact"><span class="label">From the archive</span><p>${esc(q.fact)}</p></div>
      <button class="btn next" data-go="next" data-autofocus>${last ? 'See your rank' : 'Next question'}</button>
    </main>`);
  }

  function results() {
    const s = state.score, t = state.questions.length;
    const scaled = Math.round((s / t) * 10);
    const [, rank, line] = RANKS.find(r => scaled >= r[0]);
    const best = load(BEST_KEY, 0);
    if (scaled > best) save(BEST_KEY, scaled);
    const rows = Object.entries(state.perCat).map(([id, v]) => {
      const f = front(id);
      return `<li>${esc(f.title.split(':')[0])} <b>${v.right} / ${v.total}</b><span class="bar2"><i style="width:${(v.right / v.total) * 100}%"></i></span></li>`;
    }).join('');
    render(`<main class="screen">
      ${bar(false)}
      ${photo('results', 'results: officer with binoculars, 1943', 'rphoto')}
      <div class="score"><span class="n">${s}</span><span class="of">OUT OF ${t}</span></div>
      <div class="rank">
        <span class="label">Your rank</span>
        <h1 class="poster md">${esc(rank)}</h1>
        <p class="small" style="margin:0">${esc(line)}</p>
      </div>
      <ul class="breakdown" aria-label="Score by front">${rows}</ul>
      <div class="actions">
        <button class="btn" data-go="again" data-autofocus>Play again</button>
        <button class="btn outline" data-go="fronts">Pick another front</button>
      </div>
    </main>`);
  }

  function menu() {
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = `<nav aria-label="Menu">
      <button class="close" data-close>Close</button>
      <button data-go="home">Home</button>
      <button data-go="fronts">Fronts</button>
      <button data-go="quick">Quick round</button>
      <p>${fmt(ALL.length)} questions on the First and Second World Wars and the places they changed.</p>
    </nav>`;
    sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.remove(); });
    document.body.appendChild(sheet);
    sheet.querySelector('[data-close]').focus();
  }

  // ---------- events ----------
  document.addEventListener('click', e => {
    const startBtn = e.target.closest('[data-start]');
    if (startBtn) { document.querySelector('.sheet')?.remove(); return start(startBtn.dataset.start); }
    const pickBtn = e.target.closest('[data-pick]');
    if (pickBtn && state && state.picked === null) return pick(+pickBtn.dataset.pick);
    const go = e.target.closest('[data-go]');
    if (!go) return;
    const where = go.dataset.go;
    if (where !== 'menu') document.querySelector('.sheet')?.remove();
    if (where === 'home') home();
    else if (where === 'fronts') fronts();
    else if (where === 'quick') start(null);
    else if (where === 'menu') menu();
    else if (where === 'again') start(state ? state.cat : null);
    else if (where === 'next') {
      state.i++; state.picked = null;
      state.i < state.questions.length ? question() : results();
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelector('.sheet')?.remove();
    if (!state || state.picked !== null) return;
    const k = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 }[e.key.toLowerCase()];
    if (k !== undefined && document.querySelector(`[data-pick="${k}"]`)) pick(k);
  });

  // Deep links: astc.party/#fronts opens the front list, #quick starts a mixed round.
  if (location.hash === '#fronts') fronts();
  else if (location.hash === '#quick') start(null);
  else home();
})();
