/* Пасічник — довідник. Ванільний JS без залежностей. */
(function () {
  'use strict';

  /* ================= Дані ================= */
  var B = window.BEES || {};
  var ARTICLES = [];
  var BY_ID = Object.create(null);
  (Array.isArray(B.articles) ? B.articles : []).forEach(function (a) {
    if (!a || typeof a !== 'object' || a.id == null || a.id === '') return;
    a.id = String(a.id);
    if (BY_ID[a.id]) return;
    a.title = a.title ? String(a.title) : a.id;
    a.tags = Array.isArray(a.tags) ? a.tags.filter(function (t) { return t != null && t !== ''; }).map(String) : (typeof a.tags === 'string' && a.tags ? [a.tags] : []);
    a.summary = a.summary ? String(a.summary) : '';
    a.body = a.body ? String(a.body) : '';
    BY_ID[a.id] = a;
    ARTICLES.push(a);
  });
  var GLOSSARY = (Array.isArray(B.glossary) ? B.glossary : []).filter(function (g) { return g && g.term != null && String(g.term).trim(); })
    .map(function (g) { return { term: String(g.term).trim(), def: g.def == null ? '' : String(g.def), link: g.link ? String(g.link) : '' }; });
  var MONTHS = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
  var MONTHS_GEN = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  var CAL = {};
  (function () {
    var raw = (Array.isArray(B.calendar) ? B.calendar : []).filter(function (c) { return c; });
    var zeroBased = raw.some(function (c) { return parseInt(c.month, 10) === 0; });
    raw.forEach(function (c, i) {
      var m = parseInt(c.month, 10);
      if (isNaN(m)) m = i + (zeroBased ? 0 : 1);
      if (zeroBased) m += 1;
      if (m < 1 || m > 12 || CAL[m]) return;
      c.tasks = Array.isArray(c.tasks) ? c.tasks.filter(function (t) { return t && (typeof t === 'string' || t.text); }) : [];
      c.plants = Array.isArray(c.plants) ? c.plants.filter(function (p) { return p; }).map(function (p) { return typeof p === 'string' ? p : (p.name || p.title || ''); }).filter(Boolean) : [];
      c.avoid = Array.isArray(c.avoid) ? c.avoid.filter(function (x) { return typeof x === 'string' && x; }) : [];
      CAL[m] = c;
    });
  })();

  var SECTIONS = [
    { id: 'start', title: 'Перші кроки', icon: 'sprout' },
    { id: 'biology', title: 'Біологія бджіл', icon: 'hexagon' },
    { id: 'hives', title: 'Вулики та інвентар', icon: 'archive' },
    { id: 'season', title: 'Сезонні роботи', icon: 'sun' },
    { id: 'swarm', title: 'Роїння, відводки, матки', icon: 'gitFork' },
    { id: 'winter', title: 'Осінь і зимівля', icon: 'snowflake' },
    { id: 'health', title: 'Хвороби та шкідники', icon: 'shieldPlus' },
    { id: 'honey', title: 'Мед і продукти', icon: 'droplet' },
    { id: 'plants', title: 'Медоноси', icon: 'leaf' },
    { id: 'faq', title: 'Питання й відповіді', icon: 'help' }
  ];
  var SECTION_BY_ID = Object.create(null);
  SECTIONS.forEach(function (s) { SECTION_BY_ID[s.id] = s; });
  function sectionArticles(sid) { return ARTICLES.filter(function (a) { return a.section === sid; }); }

  /* ================= Іконки (lucide) ================= */
  var ICONS = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    bookmarkFill: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" fill="currentColor"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    notebook: '<path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M16 2v20"/>',
    droplets: '<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>',
    bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
    crown: '<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
    flask: '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    package: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"/><path d="m7.5 4.27 9 5.15"/>',
    sprout: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    snowflake: '<path d="M2 12h20"/><path d="M12 2v20"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    hexagon: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
    calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    gitFork: '<circle cx="12" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9v2c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1V9"/><path d="M12 12v3"/>',
    shieldPlus: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h6"/><path d="M12 9v6"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    circleCheck: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
    star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.hexagon) + '</svg>';
  }

  /* ================= Утиліти ================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function store(key, val) {
    try {
      if (val === undefined) { var v = localStorage.getItem(key); return v == null ? null : JSON.parse(v); }
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) { return null; }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmt(n, d) {
    if (!isFinite(n)) return '—';
    var p = Math.pow(10, d == null ? 1 : d);
    var r = Math.round(n * p) / p;
    return r.toLocaleString('uk-UA', { maximumFractionDigits: d == null ? 1 : d });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseIso(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function fmtDate(d, withYear) {
    if (!d) return '';
    var s = d.getDate() + ' ' + MONTHS_GEN[d.getMonth()];
    if (withYear) s += ' ' + d.getFullYear();
    return s;
  }
  function weekday(d) { return ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][d.getDay()]; }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function articleCountLabel(n) { return n + ' ' + plural(n, 'стаття', 'статті', 'статей'); }

  function emptyState(title, desc, actionHtml, ico) {
    return '<div class="empty"><div class="empty-media">' + icon(ico || 'hexagon') + '</div>' +
      '<div class="empty-title">' + esc(title) + '</div>' +
      (desc ? '<p class="empty-description">' + esc(desc) + '</p>' : '') + (actionHtml || '') + '</div>';
  }
  function alertHtml(kind, title, descHtml) {
    var ico = kind === 'destructive' ? 'alert' : (kind === 'tip' ? 'bulb' : 'info');
    return '<div class="alert' + (kind === 'destructive' ? ' alert-destructive' : '') + '" role="note">' + icon(ico) +
      (title ? '<div class="alert-title">' + esc(title) + '</div>' : '') +
      '<div class="alert-description">' + descHtml + '</div></div>';
  }
  function articleLink(id, text) {
    if (!BY_ID[id]) return '';
    return '<a href="#/a/' + esc(id) + '">' + esc(text || BY_ID[id].title) + '</a>';
  }
  function listItemArticle(a) {
    var s = SECTION_BY_ID[a.section];
    return '<a href="#/a/' + esc(a.id) + '"><span class="li-ico">' + icon(s ? s.icon : 'book') + '</span>' +
      '<span class="grow"><span class="li-title">' + esc(a.title) + '</span>' +
      (a.summary ? '<span class="li-sub">' + esc(a.summary) + '</span>' : '') + '</span>' + icon('chevronRight', 'chev') + '</a>';
  }

  /* ================= Тема ================= */
  // Світла тема завжди за замовчуванням; темна — лише вручну (кнопка місяць/сонце).
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function applyThemeUi() {
    var t = currentTheme();
    var btn = $('#theme-toggle');
    if (btn) {
      btn.innerHTML = icon(t === 'dark' ? 'sun' : 'moon');
      btn.setAttribute('aria-label', t === 'dark' ? 'Світла тема' : 'Темна тема');
    }
    $$('meta[name="theme-color"]').forEach(function (m) { m.setAttribute('content', t === 'dark' ? '#09090b' : '#ffffff'); });
  }
  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    store('bees.theme', next);
    applyThemeUi();
  }

  /* ================= Toast ================= */
  function toast(msg, opts) {
    opts = opts || {};
    var host = $('#toaster');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = '<div class="grow">' + esc(msg) + '</div>' +
      (opts.action ? '<button type="button" class="btn btn-sm">' + esc(opts.action.label) + '</button>' : '') +
      '<button type="button" class="btn btn-ghost btn-sm btn-icon" aria-label="Закрити" style="width:36px;height:36px">' + icon('x') + '</button>';
    var btns = el.querySelectorAll('button');
    function close() { if (el.parentNode) el.parentNode.removeChild(el); }
    if (opts.action) btns[0].addEventListener('click', function () { close(); opts.action.fn(); });
    btns[btns.length - 1].addEventListener('click', close);
    host.appendChild(el);
    var dur = opts.duration == null ? 3500 : opts.duration;
    if (dur > 0) setTimeout(close, dur);
  }

  /* ================= Dialog / Sheet ================= */
  var openDialogs = [];
  function openDialog(opts) {
    var prevFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.className = 'dialog-overlay';
    var tid = 'dlg-' + uid();
    overlay.innerHTML = '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="' + tid + '">' +
      '<div class="dialog-handle" aria-hidden="true"></div>' +
      '<div class="dialog-header"><h2 class="dialog-title" id="' + tid + '">' + esc(opts.title) + '</h2>' +
      (opts.description ? '<p class="dialog-description">' + esc(opts.description) + '</p>' : '') + '</div>' +
      '<div class="dialog-body">' + (opts.body || '') + '</div>' +
      '<div class="dialog-footer"></div>' +
      '<button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Закрити">' + icon('x') + '</button></div>';
    var dlg = overlay.firstChild;
    var footer = $('.dialog-footer', dlg);
    function close() {
      if (!overlay.parentNode) return;
      overlay.parentNode.removeChild(overlay);
      openDialogs.splice(openDialogs.indexOf(api), 1);
      document.body.style.overflow = openDialogs.length ? 'hidden' : '';
      if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    var api = { close: close, root: dlg };
    (opts.actions || [{ label: 'Закрити', variant: 'outline' }]).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn' + (a.variant ? ' btn-' + a.variant : '');
      b.textContent = a.label;
      b.addEventListener('click', function () {
        var keep = a.onClick ? a.onClick(api) === false : false;
        if (!keep) close();
      });
      footer.appendChild(b);
    });
    $('.dialog-close', dlg).addEventListener('click', close);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') {
        var f = $$('button, [href], input, select, textarea', dlg).filter(function (x) { return !x.disabled; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    openDialogs.push(api);
    var first = $('input, select, textarea', dlg) || $('.dialog-footer .btn:last-child', dlg);
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, 30);
    if (opts.onOpen) opts.onOpen(api);
    return api;
  }
  function confirmDialog(title, desc, confirmLabel, onConfirm) {
    openDialog({
      title: title, description: desc,
      actions: [
        { label: 'Скасувати', variant: 'outline' },
        { label: confirmLabel || 'Видалити', variant: 'destructive', onClick: function () { onConfirm(); } }
      ]
    });
  }
  function closeAllDialogs() { openDialogs.slice().forEach(function (d) { d.close(); }); }

  /* ================= Закладки й нещодавні ================= */
  function getBookmarks() { var b = store('bees.bookmarks'); return Array.isArray(b) ? b : []; }
  function isBookmarked(id) { return getBookmarks().indexOf(id) >= 0; }
  function toggleBookmark(id) {
    var b = getBookmarks(), i = b.indexOf(id);
    if (i >= 0) b.splice(i, 1); else b.unshift(id);
    store('bees.bookmarks', b);
    return i < 0;
  }
  function pushRecent(id) {
    var r = store('bees.recent');
    r = Array.isArray(r) ? r.filter(function (x) { return x !== id; }) : [];
    r.unshift(id);
    store('bees.recent', r.slice(0, 8));
  }
  function getRecent() { var r = store('bees.recent'); return Array.isArray(r) ? r : []; }

  /* ================= Пошук ================= */
  var ENDINGS = ['ування', 'ювання', 'ання', 'ення', 'іння', 'ують', 'ються', 'ами', 'ями', 'ові', 'еві', 'ого', 'ому', 'ими', 'ною', 'ати', 'ити', 'ах', 'ях', 'ою', 'ею', 'ий', 'ій', 'им', 'их', 'ів', 'ям', 'ам', 'ом', 'ем', 'ої', 'ня', 'ть', 'а', 'я', 'у', 'ю', 'і', 'и', 'о', 'е', 'ї', 'є'];
  function normChars(s) {
    return String(s || '').toLowerCase().replace(/[’ʼ‘`´]/g, "'").replace(/ґ/g, 'г').replace(/ё/g, 'е');
  }
  function stem(t) {
    if (t.length <= 4) return t;
    for (var i = 0; i < ENDINGS.length; i++) {
      var e = ENDINGS[i];
      if (t.length - e.length >= 3 && t.slice(-e.length) === e) return t.slice(0, -e.length);
    }
    return t;
  }
  function tokenize(s) {
    return normChars(s).replace(/'/g, '').split(/[^0-9a-zа-яіїє]+/).filter(function (t) { return t.length > 1 || /\d/.test(t); });
  }
  function fieldIndex(text) {
    var seen = Object.create(null), out = [];
    tokenize(text).forEach(function (t) {
      if (!seen[t]) { seen[t] = 1; out.push(t); }
      var s = stem(t);
      if (!seen[s]) { seen[s] = 1; out.push(s); }
    });
    return ' ' + out.join(' ') + ' ';
  }
  var ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", mdash: '—', ndash: '–', laquo: '«', raquo: '»', hellip: '…', deg: '°', times: '×', minus: '−', plusmn: '±', le: '≤', ge: '≥', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', thinsp: ' ', middot: '·' };
  function stripHtml(html) {
    return String(html || '')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, function (m, e) {
        if (e[0] === '#') { var c = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return isFinite(c) ? String.fromCharCode(c) : ' '; }
        return ENT[e.toLowerCase()] || ' ';
      })
      .replace(/\s+/g, ' ').trim();
  }
  var INDEX = [];
  (function buildIndex() {
    ARTICLES.forEach(function (a) {
      var body = stripHtml(a.body);
      var sec = SECTION_BY_ID[a.section];
      INDEX.push({
        kind: 'a', url: '#/a/' + a.id, title: a.title, label: sec ? sec.title : 'Стаття',
        summary: a.summary, body: body,
        fT: fieldIndex(a.title), fG: fieldIndex(a.tags.join(' ')), fS: fieldIndex(a.summary), fB: fieldIndex(body)
      });
    });
    GLOSSARY.forEach(function (g) {
      var def = stripHtml(g.def);
      INDEX.push({
        kind: 'g', url: '#/glossary?q=' + encodeURIComponent(g.term), title: g.term, label: 'Глосарій',
        summary: def, body: '', fT: fieldIndex(g.term), fG: ' ', fS: fieldIndex(def), fB: ' '
      });
    });
    Object.keys(CAL).forEach(function (m) {
      var c = CAL[m];
      var tasks = c.tasks.map(function (t) { return stripHtml(t && (t.text || t)); }).join(' · ');
      var name = c.name ? stripHtml(c.name) : MONTHS[m - 1];
      INDEX.push({
        kind: 'c', url: '#/calendar/' + m, title: 'Календар: ' + name + (c.title ? ' — ' + stripHtml(c.title) : ''), label: 'Календар',
        summary: stripHtml(c.summary), body: tasks,
        fT: fieldIndex(name + ' ' + (c.title || '')), fG: ' ', fS: fieldIndex(c.summary), fB: fieldIndex(tasks + ' ' + c.plants.join(' '))
      });
    });
  })();

  function queryTerms(q) {
    var toks = tokenize(q);
    return toks.map(function (t) { return { raw: t, st: stem(t) }; });
  }
  function search(q) {
    var terms = queryTerms(q);
    if (!terms.length) return { terms: terms, results: [] };
    var res = [];
    for (var i = 0; i < INDEX.length; i++) {
      var d = INDEX[i], score = 0, ok = true;
      for (var j = 0; j < terms.length; j++) {
        var p = ' ' + terms[j].st, ex = ' ' + terms[j].raw + ' ', s = 0;
        if (d.fT.indexOf(p) >= 0) s += d.fT.indexOf(ex) >= 0 ? 14 : 10;
        if (d.fG.indexOf(p) >= 0) s += 6;
        if (d.fS.indexOf(p) >= 0) s += 4;
        if (d.fB.indexOf(p) >= 0) s += 1;
        if (!s) { ok = false; break; }
        score += s;
      }
      if (ok) {
        if (d.kind === 'g') score *= 0.9;
        if (d.kind === 'c') score *= 0.8;
        res.push({ d: d, score: score });
      }
    }
    res.sort(function (a, b) { return b.score - a.score || a.d.title.localeCompare(b.d.title, 'uk'); });
    return { terms: terms, results: res.slice(0, 60) };
  }
  function isWordChar(ch) { return !!ch && /[0-9a-zа-яіїєґ]/i.test(ch); }
  // Нормалізований текст без апострофів + карта позицій у вихідний текст,
  // щоб «зявиться» підсвічувало «з'явиться».
  function normMap(text) {
    var src = String(text || ''), s = '', map = [];
    for (var i = 0; i < src.length; i++) {
      var ch = normChars(src[i]);
      if (ch.length !== 1) ch = src[i].toLowerCase().charAt(0) || ' ';
      if (ch === "'") continue;
      s += ch; map.push(i);
    }
    map.push(src.length);
    return { s: s, map: map };
  }
  function highlight(text, terms) {
    text = String(text || '');
    var nm = normMap(text), norm = nm.s, marks = [];
    terms.forEach(function (t) {
      var from = 0, idx;
      while ((idx = norm.indexOf(t.st, from)) >= 0) {
        from = idx + 1;
        if (idx > 0 && isWordChar(norm[idx - 1])) continue;
        var end = idx + t.st.length;
        while (end < norm.length && isWordChar(norm[end])) end++;
        marks.push([nm.map[idx], nm.map[end]]);
      }
    });
    if (!marks.length) return esc(text);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      out += esc(text.slice(pos, m[0])) + '<mark>' + esc(text.slice(m[0], m[1])) + '</mark>';
      pos = m[1];
    });
    return out + esc(text.slice(pos));
  }
  function snippet(d, terms) {
    var sources = [d.summary, d.body];
    for (var k = 0; k < sources.length; k++) {
      var txt = sources[k];
      if (!txt) continue;
      var nm = normMap(txt), norm = nm.s, best = -1;
      for (var j = 0; j < terms.length && best < 0; j++) {
        var from = 0, idx;
        while ((idx = norm.indexOf(terms[j].st, from)) >= 0) {
          if (idx === 0 || !isWordChar(norm[idx - 1])) { best = nm.map[idx]; break; }
          from = idx + 1;
        }
      }
      if (best >= 0 || k === sources.length - 1) {
        if (best < 0) best = 0;
        var start = Math.max(0, best - 60), end = Math.min(txt.length, best + 140);
        if (start > 0) { var sp = txt.indexOf(' ', start); if (sp > 0 && sp < best) start = sp + 1; }
        var piece = txt.slice(start, end);
        return (start > 0 ? '… ' : '') + highlight(piece, terms) + (end < txt.length ? ' …' : '');
      }
    }
    return esc(d.summary || '');
  }

  /* ================= Роутер ================= */
  var app = $('#app');
  var NAV = [
    { href: '#/', label: 'Головна', icon: 'home', match: /^#\/?$/ },
    { href: '#/sections', label: 'Розділи', icon: 'grid', match: /^#\/(sections|s\/|a\/|glossary|bookmarks)/ },
    { href: '#/search', label: 'Пошук', icon: 'search', match: /^#\/search/ },
    { href: '#/calendar', label: 'Календар', icon: 'calendar', match: /^#\/calendar/ },
    { href: '#/tools', label: 'Інструменти', icon: 'wrench', match: /^#\/(tools|journal)/ }
  ];
  function renderNav() {
    var h = location.hash || '#/';
    $('#bottom-nav').innerHTML = NAV.map(function (n) {
      var active = n.match.test(h);
      return '<li><a href="' + n.href + '"' + (active ? ' aria-current="page"' : '') + '><span class="nav-ico">' + icon(n.icon) + '</span>' + n.label + '</a></li>';
    }).join('');
  }
  function parseRoute() {
    var h = location.hash.replace(/^#\/?/, '');
    var qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var query = {};
    if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) {
      var p = kv.split('=');
      try { query[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); } catch (e) {}
    });
    var parts = path.split('/').filter(Boolean).map(function (p) { try { return decodeURIComponent(p); } catch (e) { return p; } });
    return { parts: parts, query: query };
  }

  var positions = {};
  var curIdx = 0;
  var idxSeed = Date.now();
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  window.addEventListener('scroll', function () { positions[curIdx] = window.scrollY; }, { passive: true });

  var firstRoute = true;
  function onRoute() {
    // Внутрішні якорі (#app, #gl-0) — не маршрути: не перемальовуємо сторінку.
    var hh = location.hash;
    if (hh && hh.charAt(1) !== '/' && hh.length > 1) {
      var anchor = null;
      try { anchor = document.getElementById(decodeURIComponent(hh.slice(1))); } catch (e) {}
      if (anchor && !firstRoute) return;
      try { history.replaceState(null, '', '#/'); } catch (e) {}
    }
    closeAllDialogs();
    var st = history.state, restore = false;
    if (st && typeof st.idx === 'number') { curIdx = st.idx; restore = positions[curIdx] != null; }
    else {
      curIdx = ++idxSeed;
      try { history.replaceState({ idx: curIdx }, '', location.href); } catch (e) {}
    }
    var y = positions[curIdx];
    render();
    renderNav();
    if (restore) window.scrollTo(0, y);
    else window.scrollTo(0, 0);
    updateReadProgress(false);
    // Після переходу переносимо фокус на вміст, щоб читач екрана почав з нової сторінки.
    if (!firstRoute && !app.contains(document.activeElement)) {
      try { app.focus({ preventScroll: true }); } catch (e) {}
    }
    firstRoute = false;
  }
  function setTitle(t) { document.title = t ? t + ' · Пасічник' : 'Пасічник — довідник'; }

  function render() {
    var r = parseRoute();
    HDR = null;
    readCtx = null;
    try {
      renderView(r);
    } catch (err) {
      console.error(err);
      HDR = null;
      readCtx = null;
      app.innerHTML = emptyState('Щось пішло не так', 'Спробуй перезавантажити сторінку.', '<a class="btn btn-outline" href="#/">На головну</a>', 'alert');
    }
    renderHeader(r.parts);
    var bar = $('#read-progress');
    if (bar) {
      bar.hidden = !readCtx;
      bar.firstChild.style.width = '0%';
    }
  }
  function renderView(r) {
    var p = r.parts;
    {
      if (!p.length) return viewHome();
      switch (p[0]) {
        case 'sections': return viewSections();
        case 's': return viewSection(p[1]);
        case 'a': return viewArticle(p[1]);
        case 'search': return viewSearch(r.query.q || '');
        case 'calendar': return viewCalendar(p[1]);
        case 'tools': return p[1] ? viewTool(p[1]) : viewTools();
        case 'journal':
          if (!p[1]) return viewJournal();
          if (p[2] === 'new') return viewInspectionForm(p[1], null);
          if (p[2] === 'i' && p[3]) return viewInspectionForm(p[1], p[3]);
          return viewHive(p[1]);
        case 'glossary': return viewGlossary(r.query.q || '');
        case 'bookmarks': return viewBookmarks();
      }
      viewNotFound();
    }
  }
  function viewNotFound(msg) {
    setTitle('Не знайдено');
    app.innerHTML = emptyState('Сторінку не знайдено', msg || 'Такої сторінки чи статті немає в довіднику. Можливо, її ще не додали.',
      '<div class="row" style="justify-content:center"><a class="btn" href="#/">На головну</a><a class="btn btn-outline" href="#/search">Пошук</a></div>', 'search');
  }

  /* ================= Прочитане й тривалість ================= */
  function getRead() { var r = store('bees.read'); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; }
  function markRead(id) {
    var r = getRead();
    if (!id || r[id]) return false;
    r[id] = Date.now();
    store('bees.read', r);
    return true;
  }
  var WPM = 180;
  function readMinutes(a) {
    if (a._min == null) {
      var words = stripHtml(a.body).split(/\s+/).filter(Boolean).length;
      a._min = Math.max(1, Math.round(words / WPM));
    }
    return a._min;
  }
  function hasDiagram(a) { return /class\s*=\s*["'][^"']*\bdiagram\b/.test(a.body); }
  function illusList(a) {
    return Array.isArray(a.illus) ? a.illus.filter(function (x) { return x && typeof x.src === 'string' && x.src && !/^\s*javascript:/i.test(x.src); }) : [];
  }
  function sectionProgress(sid) {
    var list = sectionArticles(sid), r = getRead(), k = 0, next = null;
    list.forEach(function (a) { if (r[a.id]) k++; else if (!next) next = a; });
    return { list: list, done: k, next: next };
  }
  function countLabel(sid, n) {
    return sid === 'faq' ? n + ' ' + plural(n, 'питання', 'питання', 'питань') : articleCountLabel(n);
  }
  function durationLabel(min) {
    if (min < 60) return '≈ ' + min + ' хв читання';
    return '≈ ' + fmt(Math.round(min / 30) / 2, 1) + ' год читання';
  }

  /* ================= Шапка ================= */
  var HDR = null;
  function setBack(href, label) { HDR = HDR || {}; HDR.back = { href: href, label: label }; }
  function renderHeader(parts) {
    var el = $('#hdr');
    if (!el) return;
    var h;
    if (HDR && HDR.back) {
      h = '<a class="back-link" href="' + esc(HDR.back.href) + '">' + icon('arrowLeft') + '<span>' + esc(HDR.back.label) + '</span></a>' +
        '<a class="btn btn-ghost btn-icon" href="#/search" aria-label="Пошук">' + icon('search') + '</a>';
      if (HDR.bookmark) {
        var on = isBookmarked(HDR.bookmark);
        h += '<button type="button" class="btn btn-outline btn-icon" id="bm-btn" aria-pressed="' + on + '" aria-label="' + (on ? 'Прибрати із закладок' : 'Додати в закладки') + '">' + icon(on ? 'bookmarkFill' : 'bookmark') + '</button>';
      }
    } else {
      var p0 = parts && parts[0];
      h = '<a class="brand" href="#/" aria-label="Пасічник — на головну"><span class="brand-mark" aria-hidden="true">' + icon('hexagon') + '</span><span class="brand-name">Пасічник</span></a>' +
        '<span class="grow"></span>' +
        (p0 && p0 !== 'search' ? '<a class="btn btn-ghost btn-icon" href="#/search" aria-label="Пошук">' + icon('search') + '</a>' : '') +
        '<button type="button" class="btn btn-ghost btn-icon hdr-theme" id="theme-toggle" aria-label="Змінити тему"></button>';
    }
    el.innerHTML = h;
    applyThemeUi();
  }

  /* ================= Прогрес читання ================= */
  var readCtx = null, rpTick = false;
  function updateReadProgress(fromScroll) {
    rpTick = false;
    var bar = $('#read-progress');
    if (!readCtx || !bar) return;
    var rect = readCtx.el.getBoundingClientRect(), vh = window.innerHeight || 1;
    var span = rect.height - vh;
    var pct = span > 0 ? Math.max(0, Math.min(1, -rect.top / span)) : (rect.bottom <= vh ? 1 : 0);
    bar.firstChild.style.width = (pct * 100).toFixed(1) + '%';
    var seen = rect.height > 0 ? (vh - rect.top) / rect.height : 0;
    if (fromScroll && !readCtx.done && seen >= 0.8) { readCtx.done = true; markRead(readCtx.id); }
  }
  window.addEventListener('scroll', function () {
    if (readCtx && !rpTick) { rpTick = true; (window.requestAnimationFrame || setTimeout)(function () { updateReadProgress(true); }); }
  }, { passive: true });

  /* ================= Головна ================= */
  function greeting() {
    var h = new Date().getHours();
    if (h < 5) return 'Доброї ночі';
    if (h < 11) return 'Доброго ранку';
    if (h < 18) return 'Добрий день';
    return 'Добрий вечір';
  }
  function priorityBadge(p) {
    var s = String(p || '').toLowerCase();
    if (!s) return '';
    if (/high|висок|важл|терм|обов/.test(s)) return '<span class="badge badge-destructive">Важливо</span>';
    if (/med|серед|бажан/.test(s)) return '<span class="badge badge-secondary">Бажано</span>';
    if (/low|низ|можн/.test(s)) return '<span class="badge badge-outline">За нагоди</span>';
    if (/[a-z]/.test(s)) return ''; // «normal» та інші службові значення не показуємо англійською
    return '<span class="badge badge-outline">' + esc(p) + '</span>';
  }
  // Курс для картки «Продовжити навчання»: останній відкритий розділ, а якщо він дочитаний — наступний з непрочитаним.
  function continueCourse() {
    var last = store('bees.lastSection');
    var start = 0;
    SECTIONS.forEach(function (s, i) { if (s.id === last) start = i; });
    for (var i = 0; i < SECTIONS.length; i++) {
      var s = SECTIONS[(start + i) % SECTIONS.length], pr = sectionProgress(s.id);
      if (pr.next) return { s: s, pr: pr };
    }
    return null;
  }
  function viewHome() {
    setTitle('');
    var now = new Date(), m = now.getMonth() + 1, year = now.getFullYear(), c = CAL[m];
    var h = '<div class="greeting"><h1>' + greeting() + '!</h1><p class="muted">Довідник пасічника для Придністров\'я</p></div>';

    h += '<form class="hero-search" id="home-search" role="search" action="#/search"><label class="hero-search-field">' + icon('search') +
      '<input type="search" id="home-q" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Що шукаєш? кліщ, сироп, рамка…" aria-label="Пошук у довіднику"></label></form>';

    // Продовжити навчання
    var cc = continueCourse();
    if (cc) {
      var n = cc.pr.list.length, pct = Math.round(cc.pr.done / n * 100);
      h += '<section class="continue-card" aria-label="Продовжити навчання">' +
        '<div class="row-between continue-top"><span>Курс «' + esc(cc.s.title) + '»</span><span>' + cc.pr.done + ' з ' + n + '</span></div>' +
        '<div class="continue-bar" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
        '<div class="continue-title">Далі: ' + esc(cc.pr.next.title) + '</div>' +
        '<a class="continue-btn" href="#/a/' + esc(cc.pr.next.id) + '">' + (cc.pr.done ? 'Продовжити читати' : 'Почати читати') + icon('chevronRight') + '</a></section>';
    }

    // Цього місяця
    if (c) {
      var tasks = c.tasks.slice(0, 3), done = getCalDone(year, m);
      h += '<section class="card month-card" aria-label="Цього місяця"><div class="month-head"><span class="icon-box">' + icon('calendar') + '</span>' +
        '<div class="grow"><div class="small muted">Цього місяця · ' + esc(MONTHS[m - 1]) + '</div><div class="month-title">' + esc(stripHtml(c.title || c.name || MONTHS[m - 1])) + '</div></div></div>' +
        (tasks.length ? '<div class="month-tasks">' + tasks.map(function (t, i) {
          return '<div class="task' + (done[i] ? ' done' : '') + '"><label><input type="checkbox" class="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '>' +
            '<span class="task-text">' + esc(stripHtml(t.text || t)) + '</span></label></div>';
        }).join('') + '</div>' : '') +
        '<a class="btn btn-outline btn-block" href="#/calendar/' + m + '">Весь календар</a></section>';
    } else {
      h += '<section class="card month-card" aria-label="Цього місяця"><div class="month-head"><span class="icon-box">' + icon('calendar') + '</span>' +
        '<div class="grow"><div class="small muted">Цього місяця · ' + esc(MONTHS[m - 1]) + '</div><div class="month-title">Календар ще не завантажено</div></div></div>' +
        '<a class="btn btn-outline btn-block" href="#/calendar">Відкрити календар</a></section>';
    }

    // Розділи
    h += '<section aria-label="Розділи"><h2 class="h2">Розділи</h2>' + sectionGrid() + '</section>';

    // Закладки й нещодавні — лише якщо є
    var bm = getBookmarks().filter(function (id) { return BY_ID[id]; });
    if (bm.length) {
      h += '<section aria-label="Закладки"><div class="row-between"><h2 class="h2">Закладки</h2>' + (bm.length > 5 ? '<a class="btn btn-ghost btn-sm" href="#/bookmarks">Усі</a>' : '') + '</div>' +
        '<div class="list-links">' + bm.slice(0, 5).map(function (id) { return listItemArticle(BY_ID[id]); }).join('') + '</div></section>';
    }
    var recent = getRecent().filter(function (id) { return BY_ID[id]; }).slice(0, 5);
    if (recent.length) {
      h += '<section aria-label="Нещодавно переглянуті"><h2 class="h2">Нещодавно переглянуті</h2><div class="list-links">' + recent.map(function (id) { return listItemArticle(BY_ID[id]); }).join('') + '</div></section>';
    }
    app.innerHTML = '<div class="home">' + h + '</div>';

    $('#home-search').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = $('#home-q').value.trim();
      location.hash = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
    });
    $$('.month-card .checkbox', app).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var d = getCalDone(year, m), i = cb.getAttribute('data-i');
        if (cb.checked) d[i] = true; else delete d[i];
        store('bees.cal.' + year + '-' + m, d);
        cb.closest('.task').classList.toggle('done', cb.checked);
      });
    });
  }
  function sectionGrid() {
    var r = getRead();
    return '<div class="section-grid">' + SECTIONS.map(function (s, i) {
      var list = sectionArticles(s.id), n = list.length;
      var k = list.filter(function (a) { return r[a.id]; }).length;
      return '<a class="section-tile" href="#/s/' + s.id + '"><span class="icon-box' + (i === 0 ? ' icon-box-amber' : '') + '">' + icon(s.icon) + '</span>' +
        '<span class="tile-text"><span class="t">' + esc(s.title) + '</span><span class="c">' + (n ? countLabel(s.id, n) + (k ? ' · ' + k + ' прочитано' : '') : 'скоро') + '</span></span></a>';
    }).join('') + '</div>';
  }

  /* ================= Розділи ================= */
  function viewSections() {
    setTitle('Розділи');
    var bmN = getBookmarks().filter(function (id) { return BY_ID[id]; }).length;
    function more(href, ic, t, sub) {
      return '<a href="' + href + '"><span class="li-ico">' + icon(ic) + '</span><span class="grow"><span class="li-title">' + t + '</span><span class="li-sub">' + sub + '</span></span>' + icon('chevronRight', 'chev') + '</a>';
    }
    app.innerHTML = '<h1 class="page-title">Розділи</h1><p class="page-lead">Усе, що потрібно в перший сезон: від вибору вулика до відкачки меду.</p>' +
      sectionGrid() +
      '<h2 class="h2" style="margin-top:24px">Ще</h2><div class="list-links">' +
      more('#/glossary', 'book', 'Глосарій', GLOSSARY.length ? GLOSSARY.length + ' ' + plural(GLOSSARY.length, 'термін', 'терміни', 'термінів') : 'скоро') +
      more('#/bookmarks', 'bookmark', 'Закладки', bmN ? bmN + ' ' + plural(bmN, 'стаття', 'статті', 'статей') : 'поки порожньо') +
      more('#/calendar', 'calendar', 'Календар пасічника', 'Справи на кожен місяць') +
      more('#/journal', 'notebook', 'Журнал пасіки', 'Вулики й огляди, зберігаються на телефоні') +
      '</div>';
  }
  function viewSection(sid) {
    var s = SECTION_BY_ID[sid];
    if (!s) return viewNotFound('Такого розділу немає.');
    setTitle(s.title);
    setBack('#/sections', 'Усі розділи');
    store('bees.lastSection', sid);
    var pr = sectionProgress(sid), list = pr.list, n = list.length, r = getRead();
    var total = list.reduce(function (t, a) { return t + readMinutes(a); }, 0);
    var h = '<div class="course-head"><span class="icon-box icon-box-lg">' + icon(s.icon) + '</span><div class="grow">' +
      '<h1 class="page-title">' + esc(s.title) + '</h1>' + (n ? '<p class="muted">' + countLabel(sid, n) + ' · ' + durationLabel(total) + '</p>' : '') + '</div></div>';
    if (!n) {
      app.innerHTML = h + emptyState('Тут поки порожньо', 'Статті цього розділу ще не додані.', '<a class="btn btn-outline" href="#/sections">До розділів</a>', s.icon);
      return;
    }
    var pct = Math.round(pr.done / n * 100), nextIdx = pr.next ? list.indexOf(pr.next) : -1;
    h += '<div class="course-progress"><div class="row-between"><span class="strong">Прочитано ' + pr.done + ' з ' + n + '</span><span class="muted">' + pct + '%</span></div>' +
      '<div class="progress" role="progressbar" aria-label="Прочитано статей" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + pr.done + '"><span style="width:' + pct + '%"></span></div></div>';
    if (pr.next) {
      h += '<a class="btn btn-lg btn-block" href="#/a/' + esc(pr.next.id) + '">' + (pr.done ? 'Продовжити: стаття ' + (nextIdx + 1) : 'Почати') + icon('chevronRight') + '</a>';
    } else {
      h += '<p class="course-done">' + icon('circleCheck') + 'Розділ прочитано повністю. Можна повертатися до будь-якої статті.</p>';
    }
    h += '<ol class="course-list" aria-label="Статті розділу">' + list.map(function (a, i) {
      var read = !!r[a.id], isNext = a === pr.next;
      var meta = read ? '' : '<span class="ci-meta">' + (hasDiagram(a) ? '<span class="ci-badge">схема</span>' : '') +
        (illusList(a).length ? '<span class="ci-badge">ілюстрація</span>' : '') + '<span>' + readMinutes(a) + ' хв</span></span>';
      return '<li class="course-item' + (read ? ' is-read' : '') + (isNext ? ' is-next' : '') + '"><a href="#/a/' + esc(a.id) + '"' + (isNext ? ' aria-current="step"' : '') + '>' +
        (read ? '<span class="ci-num ci-done">' + icon('check') + '<span class="sr-only">Прочитано: </span></span>' : '<span class="ci-num">' + (i + 1) + '</span>') +
        '<span class="ci-body"><span class="ci-title">' + esc(a.title) + '</span>' + meta + '</span></a></li>';
    }).join('') + '</ol>';
    app.innerHTML = h;
  }

  /* ================= Стаття ================= */
  function keyCard(a) {
    var k = a.key;
    if (!k || typeof k !== 'object') return '';
    var stats = (Array.isArray(k.stats) ? k.stats : []).filter(function (x) { return x && x.value != null && String(x.value).trim(); }).slice(0, 3);
    var pts = (Array.isArray(k.points) ? k.points : []).filter(function (x) { return x != null && String(x).trim(); });
    if (!stats.length && !pts.length) return '';
    return '<section class="key-card" aria-label="Головне"><div class="key-head">' + icon('star') + 'Головне</div>' +
      (stats.length ? '<div class="key-stats key-stats-' + stats.length + '">' + stats.map(function (x) {
        return '<div class="key-stat"><span class="v">' + esc(x.value) + '</span>' + (x.label ? '<span class="l">' + esc(x.label) + '</span>' : '') + '</div>';
      }).join('') + '</div>' : '') +
      (pts.length ? '<ul class="key-points">' + pts.map(function (p) { return '<li>' + icon('circleCheck') + '<span>' + esc(p) + '</span></li>'; }).join('') + '</ul>' : '') +
      '</section>';
  }
  function illusHtml(a) {
    return illusList(a).map(function (x) {
      return '<figure class="illus"><img src="' + esc(x.src) + '" alt="' + esc(x.alt || '') + '" loading="lazy" decoding="async"></figure>';
    }).join('');
  }
  function viewArticle(id) {
    var a = BY_ID[id];
    if (!a) return viewNotFound('Статтю «' + (id || '') + '» не знайдено. Можливо, її ще не додали в довідник.');
    setTitle(a.title);
    pushRecent(id);
    var s = SECTION_BY_ID[a.section];
    if (s) { setBack('#/s/' + s.id, s.title); store('bees.lastSection', s.id); }
    else setBack('#/sections', 'Усі розділи');
    HDR.bookmark = id;
    var sib = s ? sectionArticles(a.section) : [], pos = sib.indexOf(a), n = sib.length;
    var prev = pos > 0 ? sib[pos - 1] : null, next = pos >= 0 && pos < n - 1 ? sib[pos + 1] : null;

    var h = '<div class="article-meta">' + (pos >= 0 ? '<span class="badge badge-secondary">Стаття ' + (pos + 1) + ' з ' + n + '</span>' : '') +
      '<span class="meta-time">' + icon('clock') + readMinutes(a) + ' хв читання</span></div>' +
      '<h1 class="page-title article-title">' + esc(a.title) + '</h1>' +
      keyCard(a) + illusHtml(a) + '<div id="toc-slot"></div>' +
      '<article class="article" id="article-body">' + a.body + '</article>' +
      '<div class="separator" role="separator"></div><nav class="next-prev" aria-label="Статті розділу">';
    if (next) {
      h += '<a class="np-card np-next" id="np-next" href="#/a/' + esc(next.id) + '"><span class="grow"><span class="np-label">Наступна · ' + (pos + 2) + ' з ' + n + '</span>' +
        '<span class="np-title">' + esc(next.title) + '</span></span>' + icon('chevronRight') + '</a>';
    } else if (s) {
      h += '<a class="np-card np-next" id="np-next" href="#/s/' + s.id + '"><span class="grow"><span class="np-label">Остання стаття розділу</span>' +
        '<span class="np-title">Повернутися до розділу «' + esc(s.title) + '»</span></span>' + icon('chevronRight') + '</a>';
    }
    if (prev) {
      h += '<a class="np-card np-prev" href="#/a/' + esc(prev.id) + '">' + icon('chevronLeft') + '<span class="grow"><span class="np-label">Попередня · ' + pos + ' з ' + n + '</span>' +
        '<span class="np-title">' + esc(prev.title) + '</span></span></a>';
    }
    h += '<a class="btn btn-ghost btn-block np-all" href="' + (s ? '#/s/' + s.id : '#/sections') + '">' + icon('list') + (s ? 'Усі статті розділу' : 'Усі розділи') + '</a></nav>';
    app.innerHTML = h;

    var body = $('#article-body');
    $$('a[href]', body).forEach(function (el) {
      var href = el.getAttribute('href') || '';
      var m = /^#\/a\/([^?#\/]+)\/?$/.exec(href);
      var target = null;
      if (m) { try { target = decodeURIComponent(m[1]); } catch (e) { target = m[1]; } }
      if (m) {
        if (!BY_ID[target]) {
          var span = document.createElement('span');
          span.className = 'dead-link';
          span.textContent = el.textContent;
          el.parentNode.replaceChild(span, el);
        }
      } else if (/^https?:/i.test(href)) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      }
    });
    $$('table', body).forEach(function (t) {
      if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('table-wrap')) return;
      var w = document.createElement('div');
      w.className = 'table-wrap';
      w.setAttribute('tabindex', '0');
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
    $$('svg', body).forEach(function (svg) { svg.removeAttribute('width'); svg.removeAttribute('height'); });

    // Ілюстрації: якщо файлу ще немає — прибираємо фігуру, щоб не було порожнього місця.
    $$('figure.illus img', app).forEach(function (img) {
      var fig = img.parentNode;
      img.addEventListener('error', function () { if (fig.parentNode) fig.parentNode.removeChild(fig); });
    });

    // Зміст статті з підзаголовків h3 (лише коли їх щонайменше 3).
    var slot = $('#toc-slot');
    var heads = $$('h3', body).filter(function (h3) { return !h3.closest('details, .callout') && h3.textContent.trim(); });
    if (heads.length >= 3) {
      heads.forEach(function (h3, i) { if (!h3.id) h3.id = 'sec-' + (i + 1); });
      var toc = document.createElement('details');
      toc.className = 'toc';
      toc.innerHTML = '<summary>' + icon('list') + '<span class="grow">Зміст статті</span>' + icon('chevronDown', 'chev') + '</summary><ol>' +
        heads.map(function (h3) { return '<li><a href="#/a/' + esc(id) + '" data-target="' + esc(h3.id) + '">' + esc(h3.textContent.trim()) + '</a></li>'; }).join('') + '</ol>';
      slot.parentNode.replaceChild(toc, slot);
      toc.addEventListener('click', function (e) {
        var l = e.target.closest('a[data-target]');
        if (!l) return;
        e.preventDefault();
        var t = document.getElementById(l.getAttribute('data-target'));
        if (!t) return;
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    } else if (slot) {
      slot.parentNode.removeChild(slot);
    }

    var nx = $('#np-next');
    if (nx) nx.addEventListener('click', function () { markRead(id); });
    readCtx = { id: id, el: body, done: false };
  }

  function viewBookmarks() {
    setTitle('Закладки');
    setBack('#/sections', 'Усі розділи');
    var bm = getBookmarks().filter(function (id) { return BY_ID[id]; });
    app.innerHTML = '<h1 class="page-title">Закладки</h1><p class="page-lead">Статті, які ти позначив. Зберігаються на цьому телефоні.</p>' +
      (bm.length ? '<div class="list-links">' + bm.map(function (id) { return listItemArticle(BY_ID[id]); }).join('') + '</div>'
        : emptyState('Закладок поки немає', 'Відкрий статтю й натисни значок закладки вгорі праворуч.', '<a class="btn btn-outline" href="#/sections">До розділів</a>', 'bookmark'));
  }

  /* ================= Пошук ================= */
  var searchTimer = null;
  function viewSearch(q) {
    setTitle('Пошук');
    app.innerHTML = '<h1 class="page-title">Пошук</h1>' +
      '<div class="input-group" style="margin:8px 0 4px">' + icon('search') +
      '<input class="input" id="q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Наприклад: щавлева кислота, роїння, вощина" aria-label="Пошуковий запит" value="' + esc(q) + '"></div>' +
      '<p class="sr-only" id="res-status" role="status" aria-live="polite"></p><div id="results"></div>';
    var input = $('#q');
    function run() {
      var val = input.value.trim();
      try { history.replaceState({ idx: curIdx }, '', '#/search' + (val ? '?q=' + encodeURIComponent(val) : '')); } catch (e) {}
      renderResults(val);
    }
    input.addEventListener('input', function () { clearTimeout(searchTimer); searchTimer = setTimeout(run, 140); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(searchTimer); run(); input.blur(); } });
    renderResults(q);
    if (!q) setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function renderResults(q) {
    var box = $('#results'), status = $('#res-status');
    if (!box) return;
    function announce(t) { if (status) status.textContent = t; }
    if (!q) {
      announce('');
      var sugg = ['кліщ варроа', 'роїння', 'сироп', 'зимівля', 'акація', 'вощина', 'матка', 'відводок'];
      box.innerHTML = '<p class="small muted" style="margin:12px 0 8px">Популярні запити</p><div class="row">' +
        sugg.map(function (s) { return '<a class="badge badge-secondary" style="text-decoration:none;padding:6px 10px;font-size:13px" href="#/search?q=' + encodeURIComponent(s) + '">' + esc(s) + '</a>'; }).join('') + '</div>' +
        (INDEX.length ? '' : '<div style="margin-top:16px">' + alertHtml('info', 'Довідник ще порожній', 'Дані статей не завантажилися. Перевір з\'єднання й перезавантаж сторінку.') + '</div>');
      return;
    }
    var r = search(q);
    announce(r.results.length ? 'Знайдено: ' + r.results.length : 'Нічого не знайдено');
    if (!r.results.length) {
      box.innerHTML = '<div style="margin-top:16px">' + emptyState('Нічого не знайдено', 'Спробуй інше слово або коротший запит: «кліщ» замість «кліщами».', '', 'search') + '</div>';
      return;
    }
    box.innerHTML = '<p class="small muted" style="margin:12px 0 0">Знайдено: ' + r.results.length + '</p>' + r.results.map(function (x) {
      var d = x.d;
      return '<a class="result" href="' + esc(d.url) + '"><div class="result-title">' + highlight(d.title, r.terms) + '</div>' +
        '<div class="result-snippet">' + snippet(d, r.terms) + '</div>' +
        '<div class="row"><span class="badge badge-outline">' + esc(d.label) + '</span></div></a>';
    }).join('');
  }

  /* ================= Календар ================= */
  function prioRank(t) {
    var s = String(t && t.priority || '').toLowerCase();
    if (/high|висок|важл|терм|обов/.test(s)) return 0;
    if (/med|серед|бажан/.test(s)) return 1;
    if (/low|низ|можн/.test(s)) return 2;
    return 1;
  }
  function getCalDone(y, m) { var v = store('bees.cal.' + y + '-' + m); return v && typeof v === 'object' ? v : {}; }
  function viewCalendar(mParam) {
    var now = new Date(), cm = now.getMonth() + 1, year = now.getFullYear();
    var m = cm;
    if (mParam != null && mParam !== '') {
      m = /^\d{1,2}$/.test(mParam) ? parseInt(mParam, 10) : NaN;
      if (!(m >= 1 && m <= 12)) return viewNotFound('Такого місяця немає. Відкрий календар і вибери місяць.');
    }
    var c = CAL[m], name = (c && c.name) ? stripHtml(c.name) : MONTHS[m - 1];
    setTitle('Календар — ' + name);
    var chips = '<nav class="chips" id="chips" aria-label="Місяці">' + MONTHS.map(function (mn, i) {
      var n = i + 1;
      return '<a class="chip" href="#/calendar/' + n + '"' + (n === m ? ' aria-current="page"' : '') + '>' +
        (n === cm ? '<span class="dot" aria-hidden="true"></span>' : '') + esc(mn) + (n === cm ? '<span class="sr-only"> (зараз)</span>' : '') + '</a>';
    }).join('') + '</nav>';
    var h = '<h1 class="page-title">Календар пасічника</h1>' + chips;
    if (!c) {
      h += emptyState('Немає даних на ' + name.toLowerCase(), 'Календар на цей місяць ще не додано.', '', 'calendar');
      app.innerHTML = h;
      centerChip();
      return;
    }
    h += '<div class="row" style="margin:8px 0 4px"><h2 style="font-size:20px;margin:0;font-weight:600">' + esc(name) + '</h2>' +
      (m === cm ? '<span class="badge">Зараз</span>' : '') + '</div>';
    if (c.title) h += '<p style="margin:0 0 6px;font-weight:500">' + esc(stripHtml(c.title)) + '</p>';
    if (c.summary) h += '<p class="muted" style="margin:0 0 12px">' + esc(stripHtml(c.summary)) + '</p>';
    if (c.weather) h += '<div class="row small muted" style="flex-wrap:nowrap;align-items:flex-start;margin-bottom:12px"><span style="margin-top:2px">' + icon('cloud') + '</span><span>' + esc(stripHtml(c.weather)) + '</span></div>';
    if (c.firstYear) h += alertHtml('tip', 'Якщо це твій перший рік', esc(stripHtml(c.firstYear)));

    var done = getCalDone(year, m);
    var total = c.tasks.length, nDone = c.tasks.filter(function (t, i) { return done[i]; }).length;
    h += '<div class="card" style="margin-top:16px"><div class="card-header"><div class="row-between"><h3 class="card-title">Справи</h3><span class="small muted" id="cal-count">' + nDone + ' з ' + total + '</span></div>' +
      '<div class="progress" aria-hidden="true"><span id="cal-bar" style="width:' + (total ? Math.round(nDone / total * 100) : 0) + '%"></span></div>' +
      '<p class="card-description">Позначки зберігаються на телефоні для ' + year + ' року.</p></div><div class="card-content" style="padding-top:4px">';
    h += total ? c.tasks.map(function (t, i) {
      var text = stripHtml(t && (t.text || t));
      var link = t && t.link && BY_ID[t.link] ? '<a href="#/a/' + esc(t.link) + '">' + esc(BY_ID[t.link].title) + ' →</a>' : '';
      var badge = priorityBadge(t && t.priority);
      return '<div class="task' + (done[i] ? ' done' : '') + '"><label><input type="checkbox" class="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '>' +
        '<span class="grow"><span class="task-text">' + esc(text) + '</span>' + (badge || link ? '<span class="task-meta">' + badge + link + '</span>' : '') + '</span></label></div>';
    }).join('') : '<p class="small muted">Справ на цей місяць немає.</p>';
    h += '</div>' + (total ? '<div class="card-footer"><button type="button" class="btn btn-ghost btn-sm" id="cal-reset">' + icon('rotate') + ' Скинути позначки</button></div>' : '') + '</div>';

    if (c.plants.length) {
      h += '<h3 class="section-heading">Що цвіте</h3><div class="row">' + c.plants.map(function (p) { return '<span class="badge badge-secondary">' + esc(stripHtml(p)) + '</span>'; }).join('') + '</div>';
    }
    if (c.avoid.length) {
      h += '<div style="margin-top:16px">' + alertHtml('destructive', 'Чого не робити', '<ul style="margin:0;padding-left:18px">' + c.avoid.map(function (x) { return '<li>' + esc(stripHtml(x)) + '</li>'; }).join('') + '</ul>') + '</div>';
    }
    h += '<div class="pager">' +
      '<a href="#/calendar/' + (m === 1 ? 12 : m - 1) + '"><span class="pager-label">' + icon('chevronLeft') + ' Попередній</span><span class="pager-title">' + MONTHS[(m + 10) % 12] + '</span></a>' +
      '<a class="next" href="#/calendar/' + (m === 12 ? 1 : m + 1) + '"><span class="pager-label">Наступний ' + icon('chevronRight') + '</span><span class="pager-title">' + MONTHS[m % 12] + '</span></a></div>';
    app.innerHTML = h;
    centerChip();

    function save() {
      var d = {};
      $$('.task .checkbox', app).forEach(function (cb) { if (cb.checked) d[cb.getAttribute('data-i')] = true; });
      store('bees.cal.' + year + '-' + m, d);
      var n = Object.keys(d).length;
      $('#cal-count').textContent = n + ' з ' + total;
      $('#cal-bar').style.width = (total ? Math.round(n / total * 100) : 0) + '%';
    }
    $$('.task .checkbox', app).forEach(function (cb) {
      cb.addEventListener('change', function () {
        cb.closest('.task').classList.toggle('done', cb.checked);
        save();
      });
    });
    var reset = $('#cal-reset');
    if (reset) reset.addEventListener('click', function () {
      $$('.task .checkbox', app).forEach(function (cb) { cb.checked = false; cb.closest('.task').classList.remove('done'); });
      save();
      toast('Позначки скинуто');
    });
  }
  function centerChip() {
    var chips = $('#chips'), cur = chips && $('[aria-current="page"]', chips);
    if (cur) chips.scrollLeft = cur.offsetLeft - chips.clientWidth / 2 + cur.offsetWidth / 2;
  }

  /* ================= Глосарій ================= */
  function viewGlossary(q) {
    setTitle('Глосарій');
    setBack('#/sections', 'Усі розділи');
    var items = GLOSSARY.slice().sort(function (a, b) { return a.term.localeCompare(b.term, 'uk'); });
    app.innerHTML = '<h1 class="page-title">Глосарій</h1><p class="page-lead">Пасічницькі терміни простими словами.</p>' +
      (items.length ? '<div class="input-group">' + icon('search') + '<input class="input" id="gl-q" type="search" autocomplete="off" placeholder="Фільтр термінів" aria-label="Фільтр термінів" value="' + esc(q) + '"></div>' +
        '<div class="letter-bar" id="gl-letters"></div><div id="gl-list"></div>'
        : emptyState('Глосарій ще порожній', 'Терміни ще не додані.', '', 'book'));
    if (!items.length) return;
    var input = $('#gl-q');
    function letterOf(t) { var ch = t.trim().charAt(0).toUpperCase(); return ch === 'Ґ' ? 'Г' : ch; }
    function draw() {
      var terms = queryTerms(input.value);
      var list = !terms.length ? items : items.filter(function (g) {
        var f = fieldIndex(g.term + ' ' + stripHtml(g.def));
        return terms.every(function (t) { return f.indexOf(' ' + t.st) >= 0; });
      });
      var groups = [], cur = null;
      list.forEach(function (g) {
        var L = letterOf(g.term);
        if (!cur || cur.L !== L) { cur = { L: L, items: [] }; groups.push(cur); }
        cur.items.push(g);
      });
      $('#gl-letters').innerHTML = groups.map(function (gr, i) { return '<a href="#gl-' + i + '" data-target="gl-' + i + '">' + esc(gr.L) + '</a>'; }).join('');
      $('#gl-list').innerHTML = groups.length ? groups.map(function (gr, i) {
        return '<h2 class="gl-letter" id="gl-' + i + '">' + esc(gr.L) + '</h2>' + gr.items.map(function (g) {
          var more = g.link && BY_ID[g.link] ? '<div><a class="gl-more" href="#/a/' + esc(g.link) + '">Докладніше: ' + esc(BY_ID[g.link].title) + '</a></div>' : '';
          return '<div class="gl-item"><div class="gl-term">' + (terms.length ? highlight(g.term, terms) : esc(g.term)) + '</div><div class="gl-def">' + esc(stripHtml(g.def)) + '</div>' + more + '</div>';
        }).join('');
      }).join('') : emptyState('Нічого не знайдено', 'Спробуй коротше слово.', '', 'search');
    }
    $('#gl-letters').addEventListener('click', function (e) {
      var a = e.target.closest('a[data-target]');
      if (!a) return;
      e.preventDefault();
      var t = document.getElementById(a.getAttribute('data-target'));
      if (t) t.scrollIntoView({ block: 'start' });
    });
    var tm;
    input.addEventListener('input', function () {
      clearTimeout(tm);
      tm = setTimeout(function () {
        try { history.replaceState({ idx: curIdx }, '', '#/glossary' + (input.value.trim() ? '?q=' + encodeURIComponent(input.value.trim()) : '')); } catch (e) {}
        draw();
      }, 120);
    });
    draw();
  }

  /* ================= Інструменти ================= */
  var TOOLS = [
    { id: 'syrup', title: 'Цукровий сироп', desc: 'Скільки цукру й води на потрібний об\'єм сиропу.', icon: 'droplets' },
    { id: 'stores', title: 'Корм на зиму', desc: 'Скільки корму бракує і скільки цукру докупити.', icon: 'package' },
    { id: 'varroa', title: 'Кліщ варроа', desc: 'Відсоток ураження за пробою та природний осип.', icon: 'bug' },
    { id: 'oxalic', title: 'Щавлева кислота', desc: 'Розчин для зрошування та доза для випаровування.', icon: 'flask' },
    { id: 'queen', title: 'Календар матки', desc: 'Дати від закладки маточників до засіву, колір мітки.', icon: 'crown' }
  ];
  function viewTools() {
    setTitle('Інструменти');
    app.innerHTML = '<h1 class="page-title">Інструменти</h1><p class="page-lead">Калькулятори працюють без інтернету. Результати орієнтовні — перевіряй за статтями.</p>' +
      '<div class="list-links">' + TOOLS.map(function (t) {
        return '<a href="#/tools/' + t.id + '"><span class="li-ico">' + icon(t.icon) + '</span><span class="grow"><span class="li-title">' + esc(t.title) + '</span><span class="li-sub">' + esc(t.desc) + '</span></span>' + icon('chevronRight', 'chev') + '</a>';
      }).join('') + '</div>' +
      '<h2 class="section-heading">Записи</h2><div class="list-links"><a href="#/journal"><span class="li-ico">' + icon('notebook') + '</span><span class="grow"><span class="li-title">Журнал пасіки</span><span class="li-sub">Вулики, огляди, обробки й підгодівлі</span></span>' + icon('chevronRight', 'chev') + '</a></div>';
  }
  function toolShell(t, inner) {
    setBack('#/tools', 'Інструменти');
    return '<h1 class="page-title">' + esc(t.title) + '</h1><p class="page-lead">' + esc(t.desc) + '</p>' + inner;
  }
  function inputField(id, label, value, attrs, hint) {
    return '<div class="field"><label class="label" for="' + id + '">' + label + '</label>' +
      '<input class="input" id="' + id + '" type="number" inputmode="decimal" value="' + esc(value) + '" ' + (attrs || 'min="0" step="any"') + '>' +
      (hint ? '<p class="field-description">' + hint + '</p>' : '') + '</div>';
  }
  function selectField(id, label, options, value, hint) {
    return '<div class="field"><label class="label" for="' + id + '">' + label + '</label><select class="select" id="' + id + '">' +
      options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') +
      '</select>' + (hint ? '<p class="field-description">' + hint + '</p>' : '') + '</div>';
  }
  function stat(k, v, unit, wide) {
    return '<div class="stat' + (wide ? ' wide' : '') + '"><div class="k">' + k + '</div><div class="v">' + v + (unit ? ' <small>' + unit + '</small>' : '') + '</div></div>';
  }
  function val(id) {
    var el = document.getElementById(id);
    if (!el) return NaN;
    var v = parseFloat(String(el.value).replace(',', '.'));
    return isFinite(v) ? v : NaN;
  }
  function readMore(ids) {
    var links = ids.map(function (id) { return articleLink(id); }).filter(Boolean);
    return links.length ? '<p class="small" style="margin:12px 0 0">Докладніше: ' + links.join(', ') + '</p>' : '';
  }
  function bindLive(compute) {
    $$('input, select', app).forEach(function (el) { el.addEventListener('input', compute); el.addEventListener('change', compute); });
    compute();
  }

  function viewTool(id) {
    var t = TOOLS.filter(function (x) { return x.id === id; })[0];
    if (!t) return viewNotFound('Такого інструмента немає.');
    setTitle(t.title);
    ({ syrup: toolSyrup, stores: toolStores, varroa: toolVarroa, oxalic: toolOxalic, queen: toolQueen })[id](t);
  }

  var RATIOS = { '1:1': [1, 1], '3:2': [3, 2], '2:1': [2, 1] };
  var STORE_FACTOR = { '1:1': 0.7, '3:2': 0.8, '2:1': 0.8 };
  function toolSyrup(t) {
    app.innerHTML = toolShell(t,
      '<div class="card"><div class="card-header"><h2 class="card-title">Розрахунок</h2><p class="card-description">Пропорції — за вагою: цукор : вода.</p></div><div class="card-content"><div class="field-group">' +
      '<div class="tabs-list" role="group" aria-label="Що відомо"><button type="button" class="tabs-trigger" data-mode="vol" aria-pressed="true">Знаю об\'єм</button><button type="button" class="tabs-trigger" data-mode="sugar" aria-pressed="false">Знаю цукор</button></div>' +
      '<div id="sy-vol-f">' + inputField('sy-vol', 'Потрібно сиропу, л', 10) + '</div>' +
      '<div id="sy-sug-f" class="hidden">' + inputField('sy-sug', 'Є цукру, кг', 10) + '</div>' +
      selectField('sy-ratio', 'Пропорція', [['1:1', '1:1 — рідкий, стимулювальна підгодівля навесні'], ['3:2', '3:2 — осіннє поповнення запасів'], ['2:1', '2:1 — густий, швидке поповнення восени']], '3:2') +
      '</div><div class="separator"></div><div class="result-grid" id="sy-out"></div></div></div>' +
      alertHtml('info', 'Як готувати', '<p>Воду нагрій до кипіння й зніми з вогню, всип цукор і розмішай до повного розчинення. Не кип\'яти сироп з цукром і не дай йому пригоріти — карамелізований цукор шкодить бджолам. Давай теплим (30–35 °C), увечері.</p><p>Об\'єм: 1 кг розчиненого цукру додає ≈ 0,63 л. Корм із сиропу — орієнтовно: частину цукру бджоли витрачають на переробку.</p>') +
      readMore(['feeding-syrup', 'winter-stores', 'autumn-preparation']));
    var mode = 'vol';
    $$('.tabs-trigger', app).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        $$('.tabs-trigger', app).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        $('#sy-vol-f').classList.toggle('hidden', mode !== 'vol');
        $('#sy-sug-f').classList.toggle('hidden', mode !== 'sugar');
        compute();
      });
    });
    function compute() {
      var r = $('#sy-ratio').value, rr = RATIOS[r], wPerS = rr[1] / rr[0];
      var sugar = mode === 'vol' ? val('sy-vol') / (wPerS + 0.63) : val('sy-sug');
      if (!(sugar >= 0)) { $('#sy-out').innerHTML = '<p class="small muted">Введи число.</p>'; return; }
      var water = sugar * wPerS, vol = water + sugar * 0.63, mass = sugar + water;
      $('#sy-out').innerHTML = stat('Цукор', fmt(sugar, 1), 'кг') + stat('Вода', fmt(water, 1), 'л') +
        stat('Вийде сиропу', fmt(vol, 1), 'л') + stat('Маса сиропу', fmt(mass, 1), 'кг') +
        stat('Орієнтовно корму в стільниках', '≈ ' + fmt(sugar * STORE_FACTOR[r], 1), 'кг', true);
    }
    bindLive(compute);
  }

  function toolStores(t) {
    app.innerHTML = toolShell(t,
      '<div class="card"><div class="card-header"><h2 class="card-title">Запаси на зиму</h2><p class="card-description">Порахуй рамки з медом під час осіннього огляду.</p></div><div class="card-content"><div class="field-group">' +
      '<div class="field-row">' + inputField('st-n', 'Сімей', 3, 'min="1" step="1"') + inputField('st-target', 'Ціль на сім\'ю, кг', 22, 'min="0" step="0.5"', '18–25 кг') + '</div>' +
      selectField('st-type', 'Тип рамки', [['dadan', 'Дадан 435×300 (≈ 3,5–4 кг)'], ['rut', 'Рут / Лангстрот 435×230 (≈ 2,5 кг)']], 'dadan') +
      '<div class="field-row">' + inputField('st-frames', 'Повних рамок з медом', 5, 'min="0" step="0.5"', 'на сім\'ю; дві половинки = одна') + inputField('st-kg', 'Кг на повну рамку', 3.75, 'min="0" step="0.05"') + '</div>' +
      selectField('st-ratio', 'Сироп для докорму', [['3:2', '3:2'], ['2:1', '2:1'], ['1:1', '1:1']], '3:2') +
      '</div><div class="separator"></div><div class="result-grid" id="st-out"></div></div></div>' +
      alertHtml('info', 'Як оцінювати', '<p>Повна запечатана рамка Дадан — 3,5–4 кг меду, рамка Рут/Лангстрот — близько 2,5 кг. Медові «шапки» над розплодом рахуй частками рамки.</p><p>Докорм закінчуй до кінця вересня, щоб бджоли встигли переробити й запечатати сироп. Пізній рідкий сироп зношує бджіл, які мають зимувати.</p>') +
      readMore(['winter-stores', 'feeding-syrup', 'autumn-preparation', 'wintering']));
    $('#st-type').addEventListener('change', function () { $('#st-kg').value = this.value === 'dadan' ? 3.75 : 2.5; });
    function compute() {
      var n = Math.max(0, Math.round(val('st-n'))), target = val('st-target'), frames = val('st-frames'), kg = val('st-kg');
      if (!(n >= 0 && target >= 0 && frames >= 0 && kg >= 0)) { $('#st-out').innerHTML = '<p class="small muted">Введи числа.</p>'; return; }
      var have = frames * kg, shortOne = Math.max(0, target - have), shortAll = shortOne * n;
      var r = $('#st-ratio').value, rr = RATIOS[r], f = STORE_FACTOR[r];
      var sugar = shortAll / f, water = sugar * rr[1] / rr[0], vol = water + sugar * 0.63;
      $('#st-out').innerHTML = stat('Є в сім\'ї', fmt(have, 1), 'кг') + stat('Бракує на сім\'ю', fmt(shortOne, 1), 'кг') +
        stat('Бракує всім', fmt(shortAll, 1), 'кг', true) +
        (shortAll > 0 ? stat('Цукру купити', '≈ ' + fmt(sugar, 1), 'кг') + stat('Води', fmt(water, 1), 'л') + stat('Сиропу ' + r + ' вийде', '≈ ' + fmt(vol, 1), 'л', true)
          : '<div class="stat wide"><div class="k">Висновок</div><div class="v" style="font-size:16px">Запасів достатньо</div></div>');
    }
    bindLive(compute);
  }

  function toolVarroa(t) {
    var month = new Date().getMonth() + 1;
    var season = month >= 3 && month <= 5 ? 'spring' : month <= 7 && month >= 6 ? 'summer' : month >= 8 && month <= 9 ? 'late' : 'winter';
    app.innerHTML = toolShell(t,
      '<div class="tabs-list" role="tablist" aria-label="Метод підрахунку" style="margin-bottom:12px"><button type="button" class="tabs-trigger" role="tab" id="tab-wash" aria-controls="panel-wash" data-tab="wash" aria-selected="true">Проба бджіл</button><button type="button" class="tabs-trigger" role="tab" id="tab-drop" aria-controls="panel-drop" data-tab="drop" aria-selected="false" tabindex="-1">Осип на вкладиш</button></div>' +
      '<div class="tabs-panel" role="tabpanel" id="panel-wash" aria-labelledby="tab-wash" data-panel="wash"><div class="card"><div class="card-header"><h2 class="card-title">Спиртова проба або цукрова пудра</h2><p class="card-description">Бджіл бери з рамки з відкритим розплодом, без матки.</p></div><div class="card-content"><div class="field-group">' +
      selectField('va-method', 'Метод', [['alc', 'Спирт / мийний розчин'], ['sugar', 'Цукрова пудра (струшування)']], 'alc') +
      '<div class="field-row">' + inputField('va-mites', 'Кліщів нараховано', 3, 'min="0" step="1"') + inputField('va-bees', 'Бджіл у пробі', 300, 'min="1" step="1"', '300 ≈ 100 мл') + '</div>' +
      '</div><div class="separator"></div><div id="va-out"></div></div></div></div>' +
      '<div class="tabs-panel" role="tabpanel" id="panel-drop" aria-labelledby="tab-drop" data-panel="drop" hidden><div class="card"><div class="card-header"><h2 class="card-title">Природний осип</h2><p class="card-description">Сітчасте дно, під ним білий вкладиш, змащений олією чи вазеліном. Рахуй за 3–7 днів.</p></div><div class="card-content"><div class="field-group">' +
      '<div class="field-row">' + inputField('vd-mites', 'Кліщів на вкладиші', 12, 'min="0" step="1"') + inputField('vd-days', 'За скільки діб', 3, 'min="1" step="1"') + '</div>' +
      selectField('vd-season', 'Пора року', [['spring', 'Квітень–травень'], ['summer', 'Червень–липень'], ['late', 'Серпень–вересень'], ['winter', 'Жовтень–грудень (без розплоду)']], season) +
      '</div><div class="separator"></div><div id="vd-out"></div></div></div></div>' +
      alertHtml('info', 'Пороги — лише орієнтир', '<p>Різні джерела дають різні пороги, вони залежать від сезону й сили сім\'ї. Навесні та на початку літа навіть 1–2 % — тривожно: кліщ множиться разом із розплодом. У серпні, коли виводяться зимові бджоли, 3 % і більше — критично.</p><p>Препарат обирай зареєстрований в Україні й <strong>дотримуйся інструкції препарату</strong>.</p>') +
      readMore(['varroa-monitoring', 'varroa', 'autumn-preparation']));
    var vTabs = $$('.tabs-trigger', app);
    function selectTab(b, focus) {
      var tab = b.getAttribute('data-tab');
      vTabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
      $$('.tabs-panel', app).forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== tab; });
      if (focus) b.focus();
    }
    vTabs.forEach(function (b, i) {
      b.addEventListener('click', function () { selectTab(b); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          selectTab(vTabs[(i + (e.key === 'ArrowRight' ? 1 : vTabs.length - 1)) % vTabs.length], true);
        }
      });
    });
    var DROP = { spring: [0.5, 3], summer: [3, 10], late: [3, 10], winter: [0.5, 1] };
    function level(kind, title, text) {
      var badge = kind === 'ok' ? 'badge-ok' : kind === 'warn' ? 'badge-warn' : 'badge-destructive';
      return '<div class="stack-sm"><div><span class="badge ' + badge + '">' + esc(title) + '</span></div><p class="small" style="margin:0">' + text + '</p></div>';
    }
    function compute() {
      var mites = val('va-mites'), bees = val('va-bees');
      if (mites >= 0 && bees > 0) {
        var p = mites / bees * 100, sugarNote = $('#va-method').value === 'sugar' ? '<p class="small muted" style="margin:8px 0 0">Пудра вимиває не всіх кліщів (≈ 70–90 %), тож реальне ураження трохи вище.</p>' : '';
        var lv = p < 1 ? level('ok', 'Низьке ураження', 'Менше 1 %. Повтори перевірку через 2–4 тижні.')
          : p <= 3 ? level('warn', 'Помірне — плануй обробку', 'Від 1 до 3 %. Готуй обробку найближчим часом (після відкачки меду або відразу, якщо це кінець літа).')
            : level('bad', 'Високе — обробляй зараз', 'Понад 3 %. Сім\'я під загрозою, особливо перед зимою. Обробляй без зволікань.');
        $('#va-out').innerHTML = '<div class="result-grid" style="margin-bottom:12px">' + stat('Ураження', fmt(p, 1), '%', true) + '</div>' + lv + sugarNote;
      } else $('#va-out').innerHTML = '<p class="small muted">Введи кількість кліщів і бджіл.</p>';

      var dm = val('vd-mites'), dd = val('vd-days');
      if (dm >= 0 && dd > 0) {
        var perDay = dm / dd, th = DROP[$('#vd-season').value];
        var lv2 = perDay <= th[0] ? level('ok', 'Нижче порогу', 'Продовжуй стежити: перевіряй осип щомісяця.')
          : perDay <= th[1] ? level('warn', 'Підвищений осип', 'Плануй обробку й перевір спиртовою пробою.')
            : level('bad', 'Високий осип — обробляй', 'Кліщів багато. Обробку не відкладай.');
        $('#vd-out').innerHTML = '<div class="result-grid" style="margin-bottom:12px">' + stat('Кліщів на добу', fmt(perDay, 1), '') +
          stat('Пороги сезону', '&gt;' + fmt(th[0], 1) + ' / &gt;' + fmt(th[1], 1), '') + '</div>' + lv2 +
          '<p class="small muted" style="margin:8px 0 0">Грубо: 1 кліщ осипу на добу влітку ≈ 300–500 кліщів у сім\'ї. Після обробки осип показує дію препарату, а не зараженість.</p>';
      } else $('#vd-out').innerHTML = '<p class="small muted">Введи кількість кліщів і діб.</p>';
    }
    bindLive(compute);
  }

  function toolOxalic(t) {
    app.innerHTML = toolShell(t,
      alertHtml('destructive', 'Безпека — обов\'язково', '<p>Щавлева кислота отруйна й роз\'їдає слизові. Працюй у кислотостійких рукавичках, захисних окулярах, а при випаровуванні — у респіраторі з фільтром від кислотних парів (клас FFP3 або ABEK). Стань з навітряного боку, тримай поруч чисту воду.</p><p>Найкращий ефект — у безрозплідний період (пізня осінь, початок зими або після штучного обезрозплоднення). <strong>Дотримуйся інструкції твого препарату й випарника.</strong></p>') +
      '<div class="card" style="margin-top:16px"><div class="card-header"><h2 class="card-title">Зрошування (капання) 3,5 % розчином</h2><p class="card-description">5 мл теплого розчину на кожну вуличку, обсіджену бджолами, не більше ≈ 50 мл на сім\'ю. Одноразово за сезон.</p></div><div class="card-content"><div class="field-group">' +
      '<div class="field-row">' + inputField('ox-n', 'Сімей', 3, 'min="1" step="1"') + inputField('ox-st', 'Вуличок у сім\'ї', 8, 'min="1" step="1"', 'простори між рамками з бджолами') + '</div>' +
      inputField('ox-res', 'Запас на втрати, %', 10, 'min="0" step="5"') +
      '</div><div class="separator"></div><div class="result-grid" id="ox-out"></div><div id="ox-recipe" class="prose-sm" style="margin-top:12px"></div></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-header"><h2 class="card-title">Випаровування (сублімація)</h2><p class="card-description">Поширена доза — 2 г дигідрату щавлевої кислоти на один корпус. Доза твого препарату може відрізнятися.</p></div><div class="card-content"><div class="field-group">' +
      '<div class="field-row">' + inputField('sb-boxes', 'Корпусів усього', 3, 'min="1" step="1"', 'на всіх сім\'ях') + inputField('sb-g', 'Грамів на корпус', 2, 'min="0" step="0.1"') + '</div>' +
      '</div><div class="separator"></div><div class="result-grid" id="sb-out"></div></div></div>' +
      '<p class="small muted" style="margin-top:12px">Розчин готуй у день обробки, залишки не зберігай. Дозу на вуличку зменш для слабких сімей.</p>' +
      readMore(['varroa', 'varroa-monitoring']));
    function compute() {
      var n = Math.max(0, Math.round(val('ox-n'))), st = Math.max(0, Math.round(val('ox-st'))), res = Math.max(0, val('ox-res') || 0);
      if (n > 0 && st > 0) {
        var per = Math.min(st * 5, 50), total = per * n * (1 + res / 100);
        var acid = total * 0.035, sugar = total / 1.63, water = total / 1.63;
        $('#ox-out').innerHTML = stat('На сім\'ю', fmt(per, 0), 'мл') + stat('Розчину всього', fmt(total, 0), 'мл') +
          stat('Щавлева кислота (дигідрат)', fmt(acid, 1), 'г', true) + stat('Цукор', fmt(sugar, 0), 'г') + stat('Вода', fmt(water, 0), 'мл');
        $('#ox-recipe').innerHTML = '<p><strong>Як змішати:</strong> у ' + fmt(water, 0) + ' мл теплої води розчини ' + fmt(sugar, 0) + ' г цукру (сироп 1:1 за вагою, ≈ ' + fmt(total, 0) + ' мл). Потім розчини ' + fmt(acid, 1) + ' г кислоти (35 г на 1 л готового сиропу). Розчин має бути теплим — близько 30–35 °C.</p>' +
          (st * 5 > 50 ? '<p>Вуличок багато — доза обмежена 50 мл на сім\'ю.</p>' : '');
      } else { $('#ox-out').innerHTML = '<p class="small muted">Введи кількість сімей і вуличок.</p>'; $('#ox-recipe').innerHTML = ''; }
      var b = val('sb-boxes'), g = val('sb-g');
      $('#sb-out').innerHTML = b > 0 && g >= 0 ? stat('Кислоти всього', fmt(b * g, 1), 'г', true) : '<p class="small muted">Введи кількість корпусів.</p>';
    }
    bindLive(compute);
  }

  function toolQueen(t) {
    var today = isoDate(new Date());
    app.innerHTML = toolShell(t,
      '<div class="card"><div class="card-header"><h2 class="card-title">Від чого рахувати</h2><p class="card-description">Матка розвивається 16 діб від яйця: 3 доби яйце, личинка, на 8-й добі маточник запечатують, на 16-ту матка виходить.</p></div><div class="card-content"><div class="field-group">' +
      selectField('qu-mode', 'Початок', [['graft', 'Перенесення личинок (щеплення), личинка до 1 доби'], ['queenless', 'Сім\'ю зробили безматковою (забрали матку)'], ['egg', 'Яйце відкладене цього дня']], 'graft') +
      '<div class="field"><label class="label" for="qu-date">Дата</label><input class="input" id="qu-date" type="date" value="' + today + '"></div>' +
      '</div></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-header"><h2 class="card-title">Дати</h2><p class="card-description" id="qu-note"></p></div><div class="card-content"><ul class="timeline" id="qu-out"></ul></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-header"><h2 class="card-title">Колір мітки</h2><p class="card-description">Міжнародна схема за останньою цифрою року виходу матки.</p></div><div class="card-content" id="qu-color"></div></div>' +
      alertHtml('info', 'Поки матка не почала сіяти', '<p>Від виходу матки до появи яєць не відкривай гніздо без потреби: шлюбні вильоти бувають лише в теплі (від ≈ 20 °C) безвітряні дні, а зайвий огляд може зіпсувати обліт. Якщо через 3–4 тижні після виходу яєць немає — матка, ймовірно, загинула або неплідна.</p>') +
      readMore(['queen-rearing', 'queen', 'splits', 'bee-development']));
    var COLORS = [['Блакитний', '#2563eb'], ['Білий', '#ffffff'], ['Жовтий', '#facc15'], ['Червоний', '#dc2626'], ['Зелений', '#16a34a']];
    function row(d1, d2, text) {
      var same = !d2 || d1.getTime() === d2.getTime();
      var a = d1 <= (d2 || d1) ? d1 : d2, b = d1 <= (d2 || d1) ? (d2 || d1) : d1;
      return '<li><span class="d">' + (same ? fmtDate(a) : fmtDate(a) + ' –<br>' + fmtDate(b)) + '<small>' + weekday(a) + (same ? '' : ' – ' + weekday(b)) + '</small></span><span class="t">' + text + '</span></li>';
    }
    function compute() {
      var start = parseIso($('#qu-date').value), mode = $('#qu-mode').value;
      if (!start) { $('#qu-out').innerHTML = '<li><span class="t muted">Вибери дату.</span></li>'; return; }
      // d0 — день розвитку (від відкладення яйця) на дату старту: ранній і пізній варіант
      var early, late, note;
      if (mode === 'graft') { early = late = 4; note = 'Личинка до 1 доби ≈ 4-й день розвитку.'; }
      else if (mode === 'egg') { early = late = 0; note = 'День 0 — відкладення яйця.'; }
      else { early = 6; late = 3; note = 'Бджоли закладають маточники на личинках віком до 3 діб, тому дати — діапазоном. Якщо взяли яйце, усе зсунеться ще на 1–3 дні пізніше.'; }
      function at(dev) { return addDays(start, dev - early); }
      function atL(dev) { return addDays(start, dev - late); }
      var h = '';
      if (mode === 'graft') h += row(addDays(start, 1), addDays(start, 2), 'Перевір прийняття личинок: прийняті маточники витягнуті, з молочком.');
      if (mode === 'queenless') h += row(addDays(start, 4), null, 'Огляд: знайди закладені маточники. Не струшуй рамки з маточниками.');
      h += row(at(8), atL(9), 'Маточники запечатані.');
      if (mode === 'queenless') h += row(addDays(start, 9), null, 'Залиш 1–2 найкращі запечатані маточники, решту зламай (інакше сім\'я може відроїтися).');
      h += row(at(14), atL(14), 'Зрілі маточники: розподіли по нуклеусах/відводках не пізніше цього дня. Маточник не трусити й не перевертати.');
      h += row(at(16), atL(16), '<strong>Вихід матки</strong> (±1 доба).');
      h += row(at(21), atL(28), 'Шлюбні вильоти — у теплу безвітряну погоду. Гніздо не турбуй.');
      h += row(at(25), atL(30), 'Початок засіву.');
      h += row(at(30), atL(30), 'Перевір наявність яєць і відкритого розплоду (швидкий огляд, 1–2 рамки в центрі).');
      $('#qu-out').innerHTML = h;
      $('#qu-note').textContent = note;
      var em = at(16), y = em.getFullYear(), c = COLORS[y % 5];
      $('#qu-color').innerHTML = '<div class="row"><span class="swatch" style="background:' + c[1] + '"></span><strong>' + c[0] + '</strong><span class="muted small">— матки ' + y + ' року</span></div>' +
        '<p class="small muted" style="margin:10px 0 0">Білий — роки на 1 і 6, жовтий — 2 і 7, червоний — 3 і 8, зелений — 4 і 9, блакитний — 5 і 0.</p>';
    }
    bindLive(compute);
  }

  /* ================= Журнал ================= */
  var HIVE_TYPES = ['Дадан (12 рамок)', 'Дадан (10 рамок)', 'Рут / Лангстрот', 'Багатокорпусний', 'Лежак', 'Нуклеус', 'Інший'];
  var BREEDS = ['Українська степова', 'Карпатська', 'Карніка', 'Бакфаст', 'Помісь / невідомо', 'Інша'];
  var HIVE_FIELDS = [
    { name: 'name', label: 'Назва або номер', type: 'text', required: true, placeholder: 'Наприклад: №1 біля груші' },
    { name: 'type', label: 'Тип вулика', type: 'select', options: HIVE_TYPES },
    [{ name: 'queenYear', label: 'Рік матки', type: 'number', placeholder: String(new Date().getFullYear()) },
     { name: 'breed', label: 'Порода', type: 'select', options: BREEDS }],
    { name: 'source', label: 'Звідки сім\'я', type: 'text', placeholder: 'Бджолопакет, рій, відводок, купив сім\'ю…' },
    { name: 'notes', label: 'Нотатки', type: 'textarea' }
  ];
  var YESNO = [['', '—'], ['yes', 'Так'], ['no', 'Ні']];
  var INSP_FIELDS = [
    [{ name: 'date', label: 'Дата', type: 'date', required: true }, { name: 'weather', label: 'Погода', type: 'text', placeholder: '+22 °C, сонце' }],
    [{ name: 'queenSeen', label: 'Бачив матку', type: 'select', options: YESNO }, { name: 'eggsSeen', label: 'Бачив яйця', type: 'select', options: YESNO }],
    [{ name: 'broodFrames', label: 'Рамок розплоду', type: 'number' }, { name: 'beeFrames', label: 'Вуличок бджіл', type: 'number', hint: 'обсіджених бджолою' }],
    [{ name: 'stores', label: 'Запаси, кг', type: 'number', hint: 'орієнтовно' }, { name: 'temper', label: 'Норов', type: 'select', options: [['', '—'], ['1', '1 — дуже спокійні'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5 — дуже злі']] }],
    { name: 'swarmCells', label: 'Ройові маточники', type: 'select', options: YESNO },
    { name: 'varroa', label: 'Перевірка на кліща', type: 'text', placeholder: 'Напр.: спиртова проба 300 бджіл — 4 кліщі (1,3 %)' },
    { name: 'treatment', label: 'Обробка', type: 'text', placeholder: 'Препарат, доза' },
    { name: 'feeding', label: 'Підгодівля', type: 'text', placeholder: 'Напр.: 2 л сиропу 3:2' },
    { name: 'frames', label: 'Додано / забрано рамок', type: 'text', placeholder: 'Напр.: +2 вощини, −1 медова' },
    { name: 'notes', label: 'Нотатки', type: 'textarea' }
  ];
  function flat(defs) { var out = []; defs.forEach(function (d) { if (Array.isArray(d)) out.push.apply(out, d); else out.push(d); }); return out; }
  function loadJournal() {
    var j = store('bees.journal');
    if (!j || typeof j !== 'object') j = {};
    if (!Array.isArray(j.hives)) j.hives = [];
    if (!Array.isArray(j.inspections)) j.inspections = [];
    return j;
  }
  function saveJournal(j) {
    j.v = 1;
    if (store('bees.journal', j) !== true) toast('Не вдалося зберегти: сховище браузера недоступне або переповнене.');
  }
  function fieldControl(f, v) {
    var id = 'f-' + f.name, val0 = v == null ? '' : v;
    var c;
    if (f.type === 'select') {
      c = '<select class="select" id="' + id + '" name="' + f.name + '">' + f.options.map(function (o) {
        var ov = Array.isArray(o) ? o[0] : o, ol = Array.isArray(o) ? o[1] : o;
        return '<option value="' + esc(ov) + '"' + (String(ov) === String(val0) ? ' selected' : '') + '>' + esc(ol) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      c = '<textarea class="textarea" id="' + id + '" name="' + f.name + '" rows="3">' + esc(val0) + '</textarea>';
    } else {
      var num = f.type === 'number';
      c = '<input class="input" id="' + id + '" name="' + f.name + '" type="' + (num ? 'number' : f.type) + '"' + (num ? ' inputmode="decimal" step="any" min="0"' : '') +
        (f.required ? ' required' : '') + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : '') + ' value="' + esc(val0) + '">';
    }
    return '<div class="field"><label class="label" for="' + id + '">' + esc(f.label) + '</label>' + c + (f.hint ? '<p class="field-description">' + esc(f.hint) + '</p>' : '') + '</div>';
  }
  function formFields(defs, data) {
    data = data || {};
    return '<div class="field-group">' + defs.map(function (d) {
      return Array.isArray(d) ? '<div class="field-row">' + d.map(function (x) { return fieldControl(x, data[x.name]); }).join('') + '</div>' : fieldControl(d, data[d.name]);
    }).join('') + '</div>';
  }
  function readFields(root, defs) {
    var out = {};
    flat(defs).forEach(function (f) {
      var el = root.querySelector('[name="' + f.name + '"]');
      if (!el) return;
      var v = String(el.value || '').trim();
      if (f.type === 'number') { var n = parseFloat(v.replace(',', '.')); out[f.name] = isFinite(n) ? n : ''; }
      else out[f.name] = v.slice(0, 2000);
    });
    return out;
  }
  function hiveDialog(hive) {
    openDialog({
      title: hive ? 'Редагувати вулик' : 'Новий вулик',
      description: 'Дані зберігаються лише на цьому телефоні.',
      body: '<form id="hive-form" novalidate>' + formFields(HIVE_FIELDS, hive || { type: HIVE_TYPES[0], breed: BREEDS[0] }) + '</form>',
      actions: [
        { label: 'Скасувати', variant: 'outline' },
        {
          label: 'Зберегти', onClick: function (d) {
            var data = readFields(d.root, HIVE_FIELDS);
            if (!data.name) {
              var inp = d.root.querySelector('[name="name"]');
              inp.setAttribute('aria-invalid', 'true'); inp.focus();
              toast('Вкажи назву або номер вулика');
              return false;
            }
            var j = loadJournal();
            if (hive) {
              j.hives = j.hives.map(function (h) { return h.id === hive.id ? Object.assign({}, h, data) : h; });
            } else {
              data.id = uid(); data.created = Date.now();
              j.hives.push(data);
            }
            saveJournal(j);
            toast(hive ? 'Збережено' : 'Вулик додано');
            render();
          }
        }
      ],
      onOpen: function (d) {
        d.root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });
      }
    });
  }
  function latestInspection(j, hiveId) {
    var list = j.inspections.filter(function (i) { return i.hiveId === hiveId; });
    list.sort(function (a, b) { return (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0); });
    return list;
  }
  function inspBadges(i) {
    var b = [];
    if (i.queenSeen === 'yes') b.push('<span class="badge badge-secondary">Матка є</span>');
    if (i.eggsSeen === 'yes') b.push('<span class="badge badge-secondary">Яйця є</span>');
    if (i.eggsSeen === 'no' && i.queenSeen !== 'yes') b.push('<span class="badge badge-warn">Яєць немає</span>');
    if (i.broodFrames !== '' && i.broodFrames != null) b.push('<span class="badge badge-outline">Розплід: ' + esc(i.broodFrames) + '</span>');
    if (i.beeFrames !== '' && i.beeFrames != null) b.push('<span class="badge badge-outline">Вуличок: ' + esc(i.beeFrames) + '</span>');
    if (i.stores !== '' && i.stores != null) b.push('<span class="badge badge-outline">Корм: ≈' + esc(i.stores) + ' кг</span>');
    if (i.temper) b.push('<span class="badge badge-outline">Норов: ' + esc(i.temper) + '/5</span>');
    if (i.swarmCells === 'yes') b.push('<span class="badge badge-destructive">Ройові маточники</span>');
    return b.join('');
  }
  function viewJournal() {
    setTitle('Журнал пасіки');
    var j = loadJournal();
    setBack('#/tools', 'Інструменти');
    var h = '<div class="row-between"><h1 class="page-title">Журнал пасіки</h1><button type="button" class="btn btn-sm" id="add-hive">' + icon('plus') + ' Вулик</button></div>' +
      '<p class="page-lead">Записи зберігаються лише в цьому браузері. Роби резервну копію — кнопка «Експорт».</p>';
    if (!j.hives.length) {
      h += emptyState('Вуликів ще немає', 'Додай перший вулик, а після кожного огляду — запис. За сезон побачиш, як розвивається сім\'я.', '<button type="button" class="btn" id="add-hive-2">' + icon('plus') + ' Додати вулик</button>', 'notebook');
    } else {
      h += '<div class="stack">' + j.hives.map(function (hv) {
        var ins = latestInspection(j, hv.id), last = ins[0];
        return '<a class="card" href="#/journal/' + esc(encodeURIComponent(hv.id)) + '"><div class="card-header"><div class="row-between"><h2 class="card-title">' + esc(hv.name) + '</h2>' + icon('chevronRight', 'muted') + '</div>' +
          '<p class="card-description">' + esc([hv.type, hv.breed, hv.queenYear ? 'матка ' + hv.queenYear : ''].filter(Boolean).join(' · ')) + '</p></div>' +
          '<div class="card-content stack-sm">' + (last
            ? '<div class="small muted">Останній огляд: ' + esc(fmtDate(parseIso(last.date), true)) + ' · усього ' + ins.length + '</div><div class="row">' + inspBadges(last) + '</div>'
            : '<div class="small muted">Оглядів ще немає</div>') + '</div></a>';
      }).join('') + '</div>';
    }
    h += '<div class="separator"></div><h2 class="section-heading" style="margin-top:0">Резервна копія</h2><div class="row">' +
      '<button type="button" class="btn btn-outline btn-sm" id="j-export"' + (j.hives.length ? '' : ' disabled') + '>' + icon('download') + ' Експорт JSON</button>' +
      '<button type="button" class="btn btn-outline btn-sm" id="j-import">' + icon('upload') + ' Імпорт</button>' +
      '<input type="file" id="j-file" accept="application/json,.json" class="hidden"></div>';
    app.innerHTML = h;
    ['add-hive', 'add-hive-2'].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener('click', function () { hiveDialog(null); }); });
    $('#j-export').addEventListener('click', exportJournal);
    $('#j-import').addEventListener('click', function () { $('#j-file').click(); });
    $('#j-file').addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (f) importJournal(f);
    });
  }
  function exportJournal() {
    var j = loadJournal();
    var data = JSON.stringify({ app: 'pasichnyk', v: 1, exported: new Date().toISOString(), hives: j.hives, inspections: j.inspections }, null, 2);
    var blob = new Blob([data], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'pasichnyk-zhurnal-' + isoDate(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
    toast('Файл збережено в завантаження');
  }
  function cleanRecord(o, defs) {
    var out = {};
    flat(defs).forEach(function (f) {
      var v = o[f.name];
      if (v == null) return;
      out[f.name] = f.type === 'number' ? (isFinite(parseFloat(v)) ? parseFloat(v) : '') : String(v).slice(0, 2000);
    });
    return out;
  }
  function importJournal(file) {
    var reader = new FileReader();
    reader.onload = function () {
      var data;
      try { data = JSON.parse(reader.result); } catch (e) { toast('Це не JSON-файл журналу'); return; }
      if (!data || !Array.isArray(data.hives)) { toast('У файлі немає даних журналу'); return; }
      var hives = data.hives.filter(function (h) { return h && h.id && h.name; }).map(function (h) {
        var r = cleanRecord(h, HIVE_FIELDS); r.id = String(h.id).slice(0, 40); r.created = +h.created || Date.now(); return r;
      });
      var ids = {}; hives.forEach(function (h) { ids[h.id] = 1; });
      var insps = (Array.isArray(data.inspections) ? data.inspections : []).filter(function (i) { return i && i.id && ids[i.hiveId]; }).map(function (i) {
        var r = cleanRecord(i, INSP_FIELDS); r.id = String(i.id).slice(0, 40); r.hiveId = String(i.hiveId).slice(0, 40); r.created = +i.created || Date.now(); return r;
      });
      openDialog({
        title: 'Імпорт журналу',
        description: 'У файлі: ' + hives.length + ' ' + plural(hives.length, 'вулик', 'вулики', 'вуликів') + ', ' + insps.length + ' ' + plural(insps.length, 'огляд', 'огляди', 'оглядів') + '. Об\'єднати з наявними записами чи замінити їх?',
        actions: [
          { label: 'Скасувати', variant: 'outline' },
          { label: 'Замінити все', variant: 'destructive', onClick: function () { saveJournal({ hives: hives, inspections: insps }); toast('Журнал замінено'); render(); } },
          {
            label: 'Об\'єднати', onClick: function () {
              var j = loadJournal();
              function merge(arr, add) { var m = {}; arr.forEach(function (x) { m[x.id] = x; }); add.forEach(function (x) { m[x.id] = x; }); return Object.keys(m).map(function (k) { return m[k]; }); }
              j.hives = merge(j.hives, hives); j.inspections = merge(j.inspections, insps);
              saveJournal(j); toast('Записи об\'єднано'); render();
            }
          }
        ]
      });
    };
    reader.readAsText(file);
  }
  function viewHive(hiveId) {
    var j = loadJournal();
    var hv = j.hives.filter(function (h) { return h.id === hiveId; })[0];
    if (!hv) return viewNotFound('Такого вулика в журналі немає.');
    setTitle(hv.name);
    var ins = latestInspection(j, hiveId);
    setBack('#/journal', 'Журнал');
    var h = '<h1 class="page-title">' + esc(hv.name) + '</h1>' +
      '<div class="card"><div class="card-content" style="padding-top:16px"><dl class="kv">' +
      [['Вулик', hv.type], ['Порода', hv.breed], ['Рік матки', hv.queenYear], ['Звідки', hv.source]].filter(function (r) { return r[1] !== '' && r[1] != null; })
        .map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' +
      (hv.notes ? '<p class="small" style="margin:12px 0 0;white-space:pre-wrap">' + esc(hv.notes) + '</p>' : '') + '</div>' +
      '<div class="card-footer"><button type="button" class="btn btn-outline btn-sm" id="edit-hive">' + icon('pencil') + ' Змінити</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="del-hive">' + icon('trash') + ' Видалити</button></div></div>' +
      '<div class="row-between" style="margin-top:8px"><h2 class="section-heading">Огляди (' + ins.length + ')</h2><a class="btn btn-sm" href="#/journal/' + esc(encodeURIComponent(hiveId)) + '/new">' + icon('plus') + ' Огляд</a></div>';
    if (!ins.length) {
      h += emptyState('Оглядів ще немає', 'Після кожного огляду запиши головне: матка, розплід, корм, маточники.', '<a class="btn" href="#/journal/' + esc(encodeURIComponent(hiveId)) + '/new">Записати огляд</a>', 'notebook');
    } else {
      h += '<div class="stack">' + ins.map(function (i) {
        var lines = [['Перевірка на кліща', i.varroa], ['Обробка', i.treatment], ['Підгодівля', i.feeding], ['Рамки', i.frames]].filter(function (r) { return r[1]; });
        return '<div class="card"><div class="card-header"><div class="insp-head"><h3 class="card-title">' + esc(fmtDate(parseIso(i.date), true) || 'Без дати') + '</h3>' +
          '<div class="row" style="flex-wrap:nowrap;gap:0"><a class="btn btn-ghost btn-icon" href="#/journal/' + esc(encodeURIComponent(hiveId)) + '/i/' + esc(encodeURIComponent(i.id)) + '" aria-label="Редагувати огляд">' + icon('pencil') + '</a>' +
          '<button type="button" class="btn btn-ghost btn-icon" data-del="' + esc(i.id) + '" aria-label="Видалити огляд">' + icon('trash') + '</button></div></div>' +
          (i.weather ? '<p class="card-description">' + esc(i.weather) + '</p>' : '') + '</div>' +
          '<div class="card-content stack-sm"><div class="row">' + (inspBadges(i) || '<span class="small muted">Без позначок</span>') + '</div>' +
          (lines.length ? '<dl class="kv">' + lines.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' : '') +
          (i.notes ? '<p class="small" style="margin:0;white-space:pre-wrap">' + esc(i.notes) + '</p>' : '') + '</div></div>';
      }).join('') + '</div>';
    }
    app.innerHTML = h;
    $('#edit-hive').addEventListener('click', function () { hiveDialog(hv); });
    $('#del-hive').addEventListener('click', function () {
      confirmDialog('Видалити вулик «' + hv.name + '»?', 'Буде видалено вулик і всі його огляди (' + ins.length + '). Скасувати це не можна — спершу зроби експорт, якщо записи потрібні.', 'Видалити', function () {
        var jj = loadJournal();
        jj.hives = jj.hives.filter(function (x) { return x.id !== hiveId; });
        jj.inspections = jj.inspections.filter(function (x) { return x.hiveId !== hiveId; });
        saveJournal(jj);
        toast('Вулик видалено');
        location.replace('#/journal');
      });
    });
    $$('[data-del]', app).forEach(function (b) {
      b.addEventListener('click', function () {
        var iid = b.getAttribute('data-del');
        confirmDialog('Видалити огляд?', 'Запис огляду буде видалено назавжди.', 'Видалити', function () {
          var jj = loadJournal();
          jj.inspections = jj.inspections.filter(function (x) { return x.id !== iid; });
          saveJournal(jj);
          toast('Огляд видалено');
          render();
        });
      });
    });
  }
  function viewInspectionForm(hiveId, inspId) {
    var j = loadJournal();
    var hv = j.hives.filter(function (h) { return h.id === hiveId; })[0];
    if (!hv) return viewNotFound('Такого вулика в журналі немає.');
    var insp = inspId ? j.inspections.filter(function (i) { return i.id === inspId && i.hiveId === hiveId; })[0] : null;
    if (inspId && !insp) return viewNotFound('Такого огляду немає.');
    setTitle(insp ? 'Редагувати огляд' : 'Новий огляд');
    var data = insp || { date: isoDate(new Date()) };
    setBack('#/journal/' + encodeURIComponent(hiveId), hv.name);
    app.innerHTML = '<h1 class="page-title">' + (insp ? 'Редагувати огляд' : 'Новий огляд') + '</h1><p class="page-lead">Заповнюй лише те, що бачив. Порожні поля — нормально.</p>' +
      '<form id="insp-form" class="card" novalidate><div class="card-content" style="padding-top:20px">' + formFields(INSP_FIELDS, data) + '</div>' +
      '<div class="card-footer"><button type="submit" class="btn">' + icon('check') + ' Зберегти</button><a class="btn btn-outline" href="#/journal/' + esc(encodeURIComponent(hiveId)) + '">Скасувати</a></div></form>';
    $('#insp-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var d = readFields(this, INSP_FIELDS);
      if (!parseIso(d.date)) { var di = $('#f-date'); di.setAttribute('aria-invalid', 'true'); di.focus(); toast('Вкажи дату огляду'); return; }
      var jj = loadJournal();
      if (insp) jj.inspections = jj.inspections.map(function (x) { return x.id === insp.id ? Object.assign({}, x, d) : x; });
      else { d.id = uid(); d.hiveId = hiveId; d.created = Date.now(); jj.inspections.push(d); }
      saveJournal(jj);
      toast('Огляд збережено');
      location.replace('#/journal/' + encodeURIComponent(hiveId));
    });
  }

  /* ================= Старт ================= */
  $('#hdr').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'theme-toggle') toggleTheme();
    else if (b.id === 'bm-btn' && HDR && HDR.bookmark) {
      var on = toggleBookmark(HDR.bookmark);
      b.setAttribute('aria-pressed', on);
      b.setAttribute('aria-label', on ? 'Прибрати із закладок' : 'Додати в закладки');
      b.innerHTML = icon(on ? 'bookmarkFill' : 'bookmark');
      toast(on ? 'Додано в закладки' : 'Прибрано із закладок');
    }
  });
  var skip = $('.skip-link');
  if (skip) skip.addEventListener('click', function (e) {
    e.preventDefault();
    try { app.focus(); } catch (err) {}
  });
  window.addEventListener('hashchange', onRoute);
  onRoute();

  /* ================= Service worker ================= */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    var hadController = !!navigator.serviceWorker.controller;
    var reloadOffered = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController) { hadController = true; return; }
      if (reloadOffered) return;
      reloadOffered = true;
      toast('Оновлено — перезавантаж', { duration: 0, action: { label: 'Перезавантажити', fn: function () { location.reload(); } } });
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
    });
  }
})();
