/* The full NIS2 assessment: working prototype.
   Copy comes from window.FULL (generated from the approved copy files).
   Lists and scope rules reuse window.NIS2 from the readiness check (logic.js).
   Motion follows page 8 of the Figma file (Emil Kowalski principles). */
(function () {
  'use strict';
  var F = window.FULL, N = window.NIS2;
  document.body.classList.toggle('show-review-controls', new URLSearchParams(location.search).get('review') !== '0');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(id, cls) { return '<svg class="' + (cls || 'icon') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  /* ---------- Answers and levels (Vodafone Excel, detailed assessment) ---------- */
  var ANS = [
    { id: 'impl', label: 'Implemented', pts: 3, tone: 'good' },
    { id: 'part', label: 'Partially Implemented', pts: 2, tone: 'mid' },
    { id: 'not', label: 'Not Implemented', pts: 0, tone: 'bad' },
    { id: 'unk', label: 'Not Known', pts: 1, tone: 'unsure' },
    { id: 'na', label: 'Not Applicable', pts: null, tone: 'na' }
  ];
  function ansById(id) { for (var i = 0; i < ANS.length; i++) if (ANS[i].id === id) return ANS[i]; return null; }
  var LEVELS = ['Cyber Explorer', 'Cyber Defender', 'Cyber Guardian'];
  var LV_CLASS = { 'Cyber Explorer': 'lv-ex', 'Cyber Defender': 'lv-de', 'Cyber Guardian': 'lv-gu' };
  function levelFor(pctRounded) { return pctRounded >= 80 ? 'Cyber Guardian' : pctRounded >= 50 ? 'Cyber Defender' : 'Cyber Explorer'; }
  var SUPPORT = { 'Assess': 'Assess and manage risk', 'Recover': 'Recover and improve', 'Protect': 'Protect', 'Detect and respond': 'Detect and respond' };
  var PHOTO = { S1: 'cube-engineer', S2: 'server-tablet', S3: 'laptop-woman', S4: 'field-tablet', S5: 'server-tablet', S6: 'factory-robot', S7: 'server-tablet', S8: 'field-tablet', S9: 'handshake', S10: 'laptop-woman', S11: 'server-tablet', S12: 'cube-engineer', S13: 'factory-robot' };
  var PHOTO_POOL = ['handshake', 'monitoring-laptop', 'cube-engineer', 'server-tablet', 'field-tablet', 'factory-robot', 'laptop-woman'];
  function priorityPhotos(level, print) {
    if (level === 'Cyber Defender') return print
      ? ['pdf-priority-one', 'pdf-priority-two', 'pdf-priority-three']
      : ['field-tablet', 'cube-engineer', 'priority-systems'];
    var used = F.stages[level].why.map(function (w) { return PHOTO[w[0]]; }); return PHOTO_POOL.filter(function (p) { return used.indexOf(p) < 0; }).slice(0, 3);
  }
  function photo(name, alt) { return '<img src="assets/' + name + '.jpg" alt="' + esc(alt || '') + '" loading="lazy">'; }

  /* ---------- Steps ---------- */
  var QS = []; // flat list of the 42 questions with their area index
  F.sections.forEach(function (s, ai) { s.qs.forEach(function (q) { QS.push({ q: q, ai: ai }); }); });
  function steps() {
    var out = [];
    F.scope.forEach(function (s) { if (s.id === 'S5' && state.scope.S4 !== 'Yes') return; out.push({ kind: 'scope', s: s }); });
    QS.forEach(function (x) { out.push({ kind: 'q', q: x.q, ai: x.ai }); });
    out.push({ kind: 'last' });
    return out;
  }

  /* ---------- State ---------- */
  var KEY = 'nis2-full-v1';
  var state = { lead: null, scope: {}, answers: {}, follow: {}, spend: null, idx: 0, result: null, view: 'landing' };
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function go(view, opts) {
    state.view = view; save();
    $$('.view').forEach(function (v) { v.classList.remove('is-active'); });
    var el = $('#v-' + view); el.classList.add('is-active');
    if (!(opts && opts.keepScroll)) window.scrollTo(0, 0);
    var h1 = el.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    if (view === 'results') revealResults();
    if (view === 'report') revealReport();
    if (view === 'email') renderPlanEmail();
  }

  /* ---------- Landing ---------- */
  $$('[data-k]').forEach(function (el) { var v = F.landing[el.getAttribute('data-k')]; if (v != null) el.textContent = v; });
  var LV_BODY = { explorer: F.landing['stages.explorer.body'], defender: F.landing['stages.defender.body'], guardian: F.landing['stages.guardian.body'] };
  function setTab(btn, focus) {
    $$('.tabs [role=tab]').forEach(function (t) { var on = t === btn; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    var tp = $('#tp'); tp.setAttribute('aria-labelledby', btn.id);
    tp.classList.remove('is-in'); void tp.offsetWidth; tp.textContent = LV_BODY[btn.getAttribute('data-lv')]; tp.classList.add('is-in');
    var ink = $('.tab-ink'); ink.style.width = btn.offsetWidth + 'px'; ink.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    if (focus) btn.focus();
  }
  $$('.tabs [role=tab]').forEach(function (t, i, all) {
    t.addEventListener('click', function () { setTab(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = i;
      if (k === 'ArrowRight') j = (i + 1) % all.length; else if (k === 'ArrowLeft') j = (i + all.length - 1) % all.length; else if (k === 'Home') j = 0; else if (k === 'End') j = all.length - 1; else return;
      e.preventDefault(); setTab(all[j], true);
    });
  });
  requestAnimationFrame(function () { setTab($('#tab-ex')); });
  window.addEventListener('resize', function () { var s = $('.tabs [aria-selected=true]'); if (s) setTab(s); });

  /* ---------- Form ---------- */
  function fillSelect(sel, list) { sel.innerHTML = '<option value="">Select</option>' + list.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>'; }).join(''); }
  fillSelect($('#f-emp'), N.EMPLOYEES); fillSelect($('#f-turn'), N.TURNOVER); fillSelect($('#f-sector'), N.SECTORS);
  var form = $('#lead-form');
  window.NIS2Dropdowns.enhanceForm(form);
  function setField(name, value) {
    var field = form.elements[name];
    if (!field || value == null) return;
    if (field.type === 'checkbox') field.checked = Boolean(value);
    else field.value = value;
  }
  function clearFormError(field) {
    field.closest('.field').classList.remove('has-error');
    field.closest('.field').querySelector('.err').textContent = '';
    (field._dd ? field._dd.btn : field).setAttribute('aria-invalid', 'false');
  }
  function fillSampleForm() {
    Object.keys(SAMPLE_LEAD).forEach(function (key) { setField(key, SAMPLE_LEAD[key]); });
    $$('[required]', form).forEach(clearFormError);
    window.NIS2Dropdowns.sync();
    $('#prefill').hidden = true;
    go('form');
  }
  function prefillFromCheck() {
    var s = null; try { s = JSON.parse(sessionStorage.getItem('nis2-short-v1') || 'null'); } catch (e) {}
    if (!s || !s.lead) return;
    var l = s.lead;
    ['firstName', 'lastName', 'emailAddress', 'phone', 'jobFunction', 'existingCustomer', 'company', 'employees', 'turnover', 'sector'].forEach(function (k) { setField(k, l[k]); });
    setField('country', 'ro');
    window.NIS2Dropdowns.sync();
    $('#prefill').hidden = false;
  }
  function validate() {
    var ok = true, first = null;
    $$('[required]', form).forEach(function (el) {
      var f = el.closest('.field'), err = f.querySelector('.err'), msg = '';
      if (!el.value.trim()) msg = el.tagName === 'SELECT' ? 'Choose an option.' : 'Enter your ' + f.querySelector('label').textContent.toLowerCase() + '.';
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value)) msg = 'Enter an email address like name@company.com.';
      f.classList.toggle('has-error', !!msg); err.textContent = msg;
      (el._dd ? el._dd.btn : el).setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first) (first._dd ? first._dd.btn : first).focus();
    return ok;
  }
  function handleFieldEdit(event) {
    if (event.target.required && event.target.value) clearFormError(event.target);
  }
  form.addEventListener('input', handleFieldEdit);
  form.addEventListener('change', handleFieldEdit);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (!validate()) return;
    var d = {}; Array.prototype.forEach.call(form.elements, function (el) { if (el.name) d[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
    state.lead = d; state.idx = 0; save(); go('quiz'); renderStep(0);
  });
  form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f && f.classList.contains('has-error') && e.target.value) { f.classList.remove('has-error'); f.querySelector('.err').textContent = ''; } });

  /* ---------- Questions ---------- */
  var segs = $('#segs');
  segs.innerHTML = Array.apply(null, Array(11)).map(function () { return '<li><i></i></li>'; }).join('');
  function sectionIndex(st) { return st.kind === 'scope' ? 0 : st.kind === 'q' ? st.ai + 1 : 10; }
  function setProgress(st) {
    var si = sectionIndex(st), all = steps(), pos = state.idx;
    var inSec = all.filter(function (x) { return sectionIndex(x) === si; });
    var done = inSec.indexOf(st) / Math.max(inSec.length, 1);
    $$('#segs li').forEach(function (li, i) { var v = i < si ? 1 : i === si ? 1 : 0; li.style.setProperty('--v', v); });
    var name, sub;
    if (st.kind === 'last') { $('#fq-sec-n').textContent = 'Last step'; name = 'One last thing'; sub = 'Optional. It helps us time any support to suit you.'; }
    else { $('#fq-sec-n').textContent = 'Section ' + (si + 1) + ' of 11'; name = si === 0 ? 'Does NIS2 apply to you?' : F.sections[si - 1].name; sub = si === 0 ? F.scopeIntro : F.sections[si - 1].intro; }
    var h = $('#h-quiz');
    if (h.textContent !== name) {
      h.textContent = name; $('#fq-sub').textContent = sub;
      var box = $('#fq-sec'); box.classList.remove('is-new'); void box.offsetWidth; if (!reduce) box.classList.add('is-new');
    }
    $('#fq-progress-sr').textContent = 'Step ' + (pos + 1) + ' of ' + all.length;
  }
  function chosen(st) { return st.kind === 'scope' ? state.scope[st.s.id] : st.kind === 'q' ? state.answers[st.q.id] : state.spend; }
  function hasFollow(st) { return st.kind === 'q' && st.q.follow.length > 0; }
  function followVisible(st, f, fi) {
    if (f.type === 'slider') return true; // headcount, sites, suppliers and devices always appear
    var a = state.answers[st.q.id]; return a === 'impl' || a === 'part';
  }
  function renderFollow(st) {
    var box = $('#fq-more');
    if (!hasFollow(st)) { box.hidden = true; box.innerHTML = ''; return; }
    var vals = state.follow[st.q.id] || {};
    var html = '<p class="fm-k">Tell us a bit more (optional)</p>';
    var any = false;
    st.q.follow.forEach(function (f, fi) {
      if (!followVisible(st, f, fi)) return; any = true;
      var id = st.q.id + '-f' + fi;
      if (f.type === 'slider') {
        var v = vals[fi] != null ? vals[fi] : Math.round(f.min + (f.max - f.min) * 0.1);
        html += '<div class="fm-q"><label for="' + id + '">' + esc(f.q) + '</label><div class="slider"><input type="range" id="' + id + '" min="' + f.min + '" max="' + f.max + '" step="1" value="' + v + '" data-fi="' + fi + '"><output for="' + id + '">' + Number(v).toLocaleString('en-GB') + '</output></div></div>';
      } else {
        var sel = vals[fi] || [];
        html += '<div class="fm-q" role="group" aria-labelledby="' + id + '-l"><p class="fm-l" id="' + id + '-l">' + esc(f.q) + '</p><div class="chips">' + f.options.map(function (o) {
          return '<button type="button" class="chip chip--check" aria-pressed="' + (sel.indexOf(o) > -1) + '" data-fi="' + fi + '" data-v="' + esc(o) + '">' + esc(o) + '</button>';
        }).join('') + '</div></div>';
      }
    });
    box.innerHTML = html; box.hidden = !any;
  }
  $('#fq-more').addEventListener('input', function (e) {
    if (e.target.type !== 'range') return;
    var st = steps()[state.idx], fi = +e.target.getAttribute('data-fi');
    (state.follow[st.q.id] = state.follow[st.q.id] || {})[fi] = +e.target.value;
    e.target.nextElementSibling.textContent = Number(e.target.value).toLocaleString('en-GB'); save();
  });
  $('#fq-more').addEventListener('click', function (e) {
    var b = e.target.closest('.chip--check'); if (!b) return;
    var st = steps()[state.idx], fi = +b.getAttribute('data-fi'), v = b.getAttribute('data-v');
    var o = (state.follow[st.q.id] = state.follow[st.q.id] || {}), arr = o[fi] = o[fi] || [];
    var on = b.getAttribute('aria-pressed') !== 'true';
    var exclusive = /^(None|Not sure)$/.test(v);
    if (on) { if (exclusive) arr.length = 0; else for (var i = arr.length - 1; i >= 0; i--) if (/^(None|Not sure)$/.test(arr[i])) arr.splice(i, 1); arr.push(v); }
    else arr.splice(arr.indexOf(v), 1);
    $$('.chip--check[data-fi="' + fi + '"]', b.parentNode).forEach(function (c) { c.setAttribute('aria-pressed', arr.indexOf(c.getAttribute('data-v')) > -1); });
    save();
  });

  function renderStep(i, dir) {
    var all = steps(); state.idx = Math.max(0, Math.min(i, all.length - 1)); save();
    var st = all[state.idx], card = $('#fq-card');
    function paint() {
      setProgress(st);
      var intro = '', num = '', text = '', tip = '', opts = [], panel = null, cur = chosen(st);
      if (st.kind === 'scope') { intro = F.scopeIntro; num = st.s.id + '.'; text = st.s.text; opts = st.s.options.map(function (o) { return { id: o, label: o }; }); panel = st.s.panel; }
      else if (st.kind === 'q') { var sec = F.sections[st.ai]; intro = sec.intro; num = st.q.n + '.'; text = st.q.text; tip = st.q.tip; opts = ANS; panel = st.q.panel; }
      else { intro = ''; num = ''; text = 'When are you next planning security spend or renewals?'; opts = ['Next 3 months', '3–6 months', '6–12 months', 'Not planned yet'].map(function (o) { return { id: o, label: o }; }); }
      $('#fq-num').textContent = num; $('#fq-text').textContent = text;
      var tipEl = $('#fq-tip');
      if (tip) { var c = tip.indexOf(':'); tipEl.innerHTML = '<b>' + esc(tip.slice(0, c + 1)) + '</b>' + esc(tip.slice(c + 1)); tipEl.hidden = false; } else tipEl.hidden = true;
      $('#fq-answers').innerHTML = opts.map(function (o) {
        return '<button type="button" class="answer" role="radio" aria-checked="' + (cur === o.id) + '" data-v="' + esc(o.id) + '"><span class="radio" aria-hidden="true"></span><span>' + esc(o.label) + '</span></button>';
      }).join('');
      var side = $('#fq-side');
      if (panel) { $('#fq-side-h').textContent = panel.type; $('#fq-side-t').textContent = panel.copy; $('#fq-side-s').textContent = panel.source && panel.source !== '—' ? panel.source : ''; side.hidden = false; } else side.hidden = true;
      renderFollow(st);
      var isLast = st.kind === 'last';
      $('#fq-prev').hidden = state.idx === 0 || isLast;
      $('#fq-skip').hidden = !isLast;
      var nx = $('#fq-next');
      nx.innerHTML = isLast ? 'See my results' : 'Next<img class="arrow" src="assets/arrow-circle-white.svg" alt="">';
      nx.hidden = !isLast && !(hasFollow(st) && cur);
      card.classList.toggle('is-last', isLast);
      card.classList.toggle('no-side', !panel);
    }
    if (reduce || !dir) { paint(); return; }
    card.classList.add(dir < 0 ? 'is-leaving-back' : 'is-leaving');
    setTimeout(function () {
      card.classList.remove('is-leaving', 'is-leaving-back'); paint();
      card.classList.add(dir < 0 ? 'is-entering-back' : 'is-entering'); void card.offsetWidth;
      requestAnimationFrame(function () { card.classList.remove('is-entering', 'is-entering-back'); $('#fq-text').focus({ preventScroll: true }); });
    }, 160);
  }
  var advancing = null;
  $('#fq-answers').addEventListener('click', function (e) {
    var b = e.target.closest('.answer'); if (!b) return;
    var all = steps(), st = all[state.idx], v = b.getAttribute('data-v');
    if (st.kind === 'scope') state.scope[st.s.id] = v; else if (st.kind === 'q') state.answers[st.q.id] = v; else state.spend = v;
    $$('.answer', this).forEach(function (x) { x.setAttribute('aria-checked', x === b); });
    save();
    if (st.kind === 'last') return;
    if (hasFollow(st)) { renderFollow(st); $('#fq-next').hidden = false; return; }
    clearTimeout(advancing);
    advancing = setTimeout(function () { renderStep(state.idx + 1, 1); }, reduce ? 0 : 350);
  });
  $('#fq-answers').addEventListener('keydown', function (e) {
    var items = $$('.answer', this), i = items.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); items[(i + items.length - 1) % items.length].focus(); }
  });
  $('#fq-prev').addEventListener('click', function () { clearTimeout(advancing); renderStep(state.idx - 1, -1); });
  $('#fq-next').addEventListener('click', function () {
    var all = steps();
    if (all[state.idx].kind === 'last') { finish(); return; }
    renderStep(state.idx + 1, 1);
  });

  $('#fq-skip').addEventListener('click', function () {
    state.spend = null;
    finish();
  });

  /* ---------- Scoring and scope ---------- */
  function compute() {
    var areas = F.sections.map(function (s, ai) {
      var pts = 0, max = 0;
      s.qs.forEach(function (q) { var a = ansById(state.answers[q.id]); if (a && a.pts != null) { pts += a.pts; max += 3; } });
      var pct = max ? Math.round(100 * pts / max) : null;
      return { ai: ai, s: s, pts: pts, max: max, pct: pct, level: pct == null ? null : levelFor(pct) };
    });
    var P = 0, M = 0; areas.forEach(function (a) { P += a.pts; M += a.max; });
    var pct = M ? Math.round(100 * P / M) : 0;
    var level = levelFor(pct);
    var pri = areas.filter(function (a) { return a.pct != null; }).slice().sort(function (a, b) { return a.pct - b.pct || a.ai - b.ai; }).slice(0, 3);
    return { areas: areas, pct: pct, level: level, priorities: pri, scope: scopeFor() };
  }
  var SCOPE_SHORT = { essential: 'Likely in scope as an essential entity', important: 'Likely in scope as an important entity', supply: 'Not directly in scope, but your customers may expect it', outside: 'Unlikely to be in scope', review: 'Scope to be confirmed' };
  function scopeFor() {
    var l = state.lead || {}, sc = state.scope;
    var special = sc.S1 && sc.S1 !== 'None' && sc.S1 !== 'Not sure';
    if (special) return N.SCOPES.essential;
    var supplier = sc.S4 === 'Yes' && sc.S5 !== 'No' ? 'yes' : 'no';
    if (l.country === 'non-eu' || sc.S2 === 'No') return supplier === 'yes' ? N.SCOPES.supply : N.SCOPES.outside;
    var emp = l.employees, turn = l.turnover, bal = l.balance;
    var biz = { employees: emp, turnover: turn, sector: l.sector, supplier: supplier };
    // Balance sheet refines the size test (NIS2 / SME definition): large needs turnover over €50m and balance over €43m
    if (emp !== '250+' && turn === 'gt50' && bal !== 'gt43') biz.turnover = '10-50';
    var s = N.scope(biz);
    if (s.id === 'outside' && (sc.S1 === 'Not sure' || sc.S2 === 'Not sure')) return N.SCOPES.review;
    return s;
  }
  function finish() { state.result = compute(); save(); go('results'); }
  function fill(s) { return String(s || '').replace(/\{Company\}/g, (state.lead && state.lead.company) || 'your business').replace(/\{First name\}/g, (state.lead && state.lead.firstName) || ''); }

  /* ---------- Spider chart ---------- */
  function spider(areas, size) {
    var W = size || 520, H = Math.round(W * 0.77), cx = W / 2, cy = H / 2 + 4, R = Math.round(H * 0.33), n = areas.length;
    function pt(k, r) { var a = k * 2 * Math.PI / n; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }
    var rings = [1, 0.8, 0.5].map(function (f) { return '<polygon class="sp-ring" points="' + areas.map(function (_, k) { return pt(k, R * f).map(function (v) { return v.toFixed(1); }).join(','); }).join(' ') + '"/>'; }).join('');
    var axes = areas.map(function (_, k) { var p = pt(k, R); return '<line class="sp-axis" x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '"/>'; }).join('');
    var pts = areas.map(function (a, k) { return pt(k, R * (a.pct == null ? 0 : a.pct) / 100); });
    var poly = '<polygon class="sp-poly" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" style="transform-origin:' + cx + 'px ' + cy + 'px"/>';
    var dots = pts.map(function (p, k) { return '<circle class="sp-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" style="--i:' + k + ';transform-origin:' + p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px"/>'; }).join('');
    var labels = areas.map(function (a, k) {
      var p = pt(k, R + 26), anchor = Math.abs(p[0] - cx) < 4 ? 'middle' : p[0] > cx ? 'start' : 'end';
      return '<text class="sp-label" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 5).toFixed(1) + '" text-anchor="' + anchor + '">' + esc(a.s.short) + '</text>';
    }).join('');
    var desc = areas.map(function (a) { return a.s.name + ' ' + (a.pct == null ? 'not applicable' : a.pct + '%'); }).join(', ');
    return '<svg class="spider" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Readiness by area: ' + esc(desc) + '">' + rings + axes + poly + dots + labels + '</svg>';
  }

  /* ---------- Results ---------- */
  var SUM_TAIL = { 'Cyber Explorer': ' Your plan shows where to start, the three areas to work on first, and the support that fits each one.', 'Cyber Defender': ' Your plan shows where you’re strong, the three gaps to close first, and the support that fits each one.', 'Cyber Guardian': ' Your plan shows where to keep improving, and how to show your security is working.' };
  var SUM_HEAD = { 'Cyber Explorer': F.stagelines['Cyber Explorer'], 'Cyber Defender': 'You’ve built strong foundations.', 'Cyber Guardian': F.stagelines['Cyber Guardian'] };
  function renderResults() {
    var r = state.result, l = state.lead;
    $('#h-results').innerHTML = '<span class="red">' + esc(l.firstName) + ',</span> ' + esc(l.company) + ' is a <span class="lvq ' + LV_CLASS[r.level] + '">‘' + esc(r.level) + '’</span>';
    $('#fr-scope').textContent = r.scope.line;
    $('#fr-sum').textContent = SUM_HEAD[r.level] + SUM_TAIL[r.level];
    $('#fr-chart').innerHTML = '<div class="fr-card">' + spider(r.areas, 560) + '</div>';
  }
  function revealResults() {
    if (!state.result) return; renderResults();
    var c = $('#fr-chart');
    if (reduce || state.revealedResults) { c.classList.add('is-shown'); return; }
    state.revealedResults = true; save();
    c.classList.remove('is-shown'); void c.offsetWidth; c.classList.add('is-revealing');
  }

  function renderPlanEmail() {
    var r = state.result, l = state.lead;
    $('#email-name').textContent = l.firstName;
    $('#email-intro').textContent = l.company + ' is a ' + r.level + ', at ' + r.pct + '% overall. ' + (r.level === 'Cyber Defender' ? 'You’ve built strong foundations. A few focused changes will close the gaps NIS2 expects you to close.' : F.stagelines[r.level]);
    $('#email-priorities').innerHTML = r.priorities.map(function (area, i) {
      return '<li><span class="email-number" aria-hidden="true">' + (i + 1) + '</span><span>' + esc(area.s.name) +
        '</span><strong class="' + LV_CLASS[area.level] + '-t">' + esc(area.level) + '</strong></li>';
    }).join('');
  }

  /* ---------- Report ---------- */
  function chip(level, pct) { return '<span class="lvchip ' + LV_CLASS[level] + '">' + esc(level) + (pct != null ? ' · ' + pct + '%' : '') + '</span>'; }
  function solutionFor(a) { var cell = F.amap[a.ai][a.level]; return { id: cell.ids[0], type: SUPPORT[cell.type] || cell.type }; }
  function qRange(ai) { var qs = F.sections[ai].qs; return qs[0].n + '–' + qs[qs.length - 1].n; }
  function renderReport() {
    var r = state.result, l = state.lead, o = F.overall[r.level];
    $('#h-report').innerHTML = '<span class="red">' + esc(l.firstName) + ',</span> here’s your NIS2 plan';
    $('#rp-meta').textContent = l.company + ' · ' + SCOPE_SHORT[r.scope.id];
    $('#rp-intro').textContent = fill(o.Intro);
    $('#rp-panel').innerHTML = '<div class="rp-panel-top"><div><p>Overall readiness</p><b class="' + LV_CLASS[r.level] + '-t">' + esc(r.level) + '</b></div><span class="rp-pct"><span id="rp-count" data-to="' + r.pct + '">' + r.pct + '</span>%</span></div><div class="rp-panel-chart">' + spider(r.areas, 480) + '</div>';
    $('#rp-start-intro').textContent = fill(o['Start here intro']);
    $('#rp-pcards').innerHTML = r.priorities.map(function (a, i) {
      var L = a.s.levels[a.level];
      return '<article class="pcard" style="--i:' + i + '"><div class="pcard-media">' + photo(priorityPhotos(r.level)[i]) + '</div><div class="pcard-body"><div class="pcard-top"><span class="pn">' + (i + 1) + '</span>' + chip(a.level, a.pct) + '</div><p class="pcard-area">' + esc(a.s.name) + '</p><h3>' + esc(L.headline) + '</h3><p class="pcard-k">Start with</p><p>' + esc(L.recs[0][0]) + '</p><button class="go-link" data-area="' + a.ai + '">See recommendations' + '<img class="arrow" src="assets/arrow-circle-red.svg" alt="">' + '</button></div></article>';
    }).join('');
    $('#rp-areas').innerHTML = r.areas.map(function (a) {
      if (a.pct == null) return '<div class="area is-na"><div class="area-row"><div class="area-name"><h3>' + esc(a.s.name) + '</h3><p>Not applicable to your business, based on your answers.</p></div></div></div>';
      var L = a.s.levels[a.level], so = solutionFor(a), S = F.lib[so.id];
      return '<div class="area" id="area-' + a.ai + '"><h3 class="area-h"><button class="area-row" aria-expanded="false" aria-controls="ap-' + a.ai + '" id="ab-' + a.ai + '">' +
        '<span class="area-name"><span class="area-t">' + esc(a.s.name) + chip(a.level) + '</span><span class="area-hl">' + esc(L.headline) + '</span></span>' +
        '<span class="area-bar"><i class="' + LV_CLASS[a.level] + '-bg" style="--v:' + (a.pct / 100) + ';--i:' + a.ai + '"></i></span><span class="area-pct">' + a.pct + '%</span>' + icon('i-chev', 'chev') + '</button></h3>' +
        '<div class="area-panel" id="ap-' + a.ai + '" role="region" aria-labelledby="ab-' + a.ai + '" hidden><div class="area-in"><div class="area-text">' +
        '<h4>Where you are</h4><p>' + esc(L.where) + '</p><h4>Recommendations</h4><ol class="recs">' + L.recs.map(function (x) { return '<li><span><b>' + esc(x[0]) + '</b> ' + esc(x[1]) + '</span></li>'; }).join('') + '</ol>' +
        '<h4>What good looks like</h4><p>' + esc(a.s.good) + '</p><h4>What NIS2 asks</h4><p>' + esc(a.s.nis2) + '</p><p class="area-ref">Your answers: questions ' + qRange(a.ai) + '</p></div>' +
        '<aside class="area-help"><div class="ah-media">' + photo(a.ai === 2 && r.level === 'Cyber Defender' ? 'area-recovery' : PHOTO[so.id]) + '</div><div class="ah-body"><p class="ah-k">How Vodafone Business can help · ' + esc(so.type) + '</p><h4>' + esc(S.name) + '</h4><p>' + esc(S.overview) + '</p><button class="go-link" data-sol="' + so.id + '" data-why="">View full details' + '<img class="arrow" src="assets/arrow-circle-red.svg" alt="">' + '</button></div></aside></div></div></div>';
    }).join('');
    var st = F.stages[r.level];
    $('#rp-help-h').textContent = st.headline; $('#rp-help-intro').textContent = st.intro;
    $('#rp-scards').innerHTML = st.why.map(function (w, i) {
      var S = F.lib[w[0]];
      return '<article class="scard"><div class="scard-media">' + photo(PHOTO[w[0]]) + '</div><div class="scard-body"><p class="sc-k' + (i === 0 ? ' red' : '') + '">' + (i === 0 ? 'Recommended first · ' : '') + esc(S.type) + '</p><h3>' + esc(S.name) + '</h3><p>' + esc(w[1]) + '</p><button class="go-link" data-sol="' + w[0] + '" data-why="' + esc(w[1]) + '">View full details' + '<img class="arrow" src="assets/arrow-circle-red.svg" alt="">' + '</button></div></article>';
    }).join('');
    $('#rp-agroups').innerHTML = r.areas.map(function (a) {
      return '<div class="ag"><h3><button class="ag-row" aria-expanded="false" aria-controls="ag-' + a.ai + '"><span><b>' + esc(a.s.name) + '</b><small>' + a.s.qs.length + ' answers</small></span>' + icon('i-chev', 'chev') + '</button></h3><ul class="ag-list" id="ag-' + a.ai + '" hidden>' +
        a.s.qs.map(function (q) { var an = ansById(state.answers[q.id]); return '<li><span>' + q.n + '. ' + esc(q.text) + '</span><span class="ans ans--' + (an ? an.tone : 'na') + '"><i></i>' + esc(an ? an.label : 'Not answered') + '</span></li>'; }).join('') + '</ul></div>';
    }).join('');
    var cl = fill(o['Closing line']), q = cl.indexOf('?');
    $('.rp-talk h2').textContent = q > -1 ? cl.slice(0, q + 1) : 'Want to move faster?';
    $('#rp-closing').textContent = q > -1 ? cl.slice(q + 1).trim() : cl;
    $('#rp-note').textContent = F.footer;
  }
  function countUp(el, to) {
    if (reduce) { el.textContent = to; return; }
    var t0 = null, d = 750;
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(ts) { if (!t0) t0 = ts; var t = Math.min(1, (ts - t0) / d); el.textContent = Math.round(to * ease(t)); if (t < 1) requestAnimationFrame(step); }
    el.textContent = 0; setTimeout(function () { requestAnimationFrame(step); }, 150);
  }
  function revealReport() {
    if (!state.result) return; renderReport();
    var root = $('#v-report');
    if (reduce || state.revealedReport) { root.classList.add('is-shown'); return; }
    state.revealedReport = true; save();
    root.classList.remove('is-shown', 'is-revealing'); void root.offsetWidth; root.classList.add('is-revealing');
    countUp($('#rp-count'), state.result.pct);
  }
  function setAccordion(btn, open) {
    var p = document.getElementById(btn.getAttribute('aria-controls'));
    btn.setAttribute('aria-expanded', open);
    if (open) { p.hidden = false; if (!reduce) { p.classList.remove('is-open'); void p.offsetWidth; p.classList.add('is-open'); } }
    else p.hidden = true;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.area-row[aria-controls], .ag-row');
    if (b) { setAccordion(b, b.getAttribute('aria-expanded') !== 'true'); return; }
    var pa = e.target.closest('[data-area]');
    if (pa) { var ab = $('#ab-' + pa.getAttribute('data-area')); setAccordion(ab, true); ab.closest('.area').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); ab.focus({ preventScroll: true }); return; }
    var sb = e.target.closest('[data-sol]');
    if (sb) { openSolution(sb.getAttribute('data-sol'), sb.getAttribute('data-why')); return; }
  });

  /* ---------- Dialogs ---------- */
  var lastOpener = null;
  function openDlg(id) { var d = document.getElementById(id); lastOpener = document.activeElement; if (!d.open) d.showModal(); }
  function closeDlg(d) { d.close(); }
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) closeDlg(d); });
    d.addEventListener('close', function () { if (lastOpener && lastOpener.focus) lastOpener.focus(); });
  });
  function openSolution(id, why) {
    var S = F.lib[id];
    $('#sd-content').innerHTML = '<div class="sd-media">' + photo(PHOTO[id]) + '<span class="shade"></span><h2 id="sd-name">' + esc(S.name) + '</h2><button class="x" data-close aria-label="Close"><img src="assets/close-icon.svg" alt=""></button></div><div class="sd-body"><p class="sd-k">' + esc(S.type) + '</p><h3>Overview</h3><p>' + esc(S.overview) + '</p>' + (why ? '<h3>Why this fits you</h3><p class="fit">' + esc(why) + '</p>' : '') + '<h3>Key benefits</h3><ul class="ticks ticks--sm">' + S.benefits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul><div class="sd-foot"><button class="btn" data-learn="' + esc(S.name) + '">Learn more about this solution</button></div></div>';
    openDlg('dlg-solution');
  }
  function methodHTML(forPrint) {
    var lv = [['Cyber Explorer', 'Under 50%'], ['Cyber Defender', '50–79%'], ['Cyber Guardian', '80% and over']];
    var overview = '<h3>What we look at</h3><p>' + (forPrint
      ? 'The ten cyber security areas in Article 21 of NIS2, with 42 questions across them.'
      : 'The ten cyber security areas NIS2 asks businesses to manage (Article 21), with 42 questions across them.') +
      '</p><dl class="m-areas">' + F.sections.map(function (section) {
        return '<dt>' + esc(section.name) + '</dt><dd>' + esc(section.intro) + '</dd>';
      }).join('') + '</dl>';
    var scoring = '<h3>How your answers count</h3><div class="m-pts">' +
      [['3', 'Implemented'], ['2', 'Partially Implemented'], ['1', 'Not Known'], ['0', 'Not Implemented'], ['–', 'Not Applicable']].map(function (answer) {
        return '<div><b>' + answer[0] + '</b><span>' + answer[1] + '</span></div>';
      }).join('') + '</div><p>Each area’s points are compared with the most it could score. “Not Known” counts as a gap: you can’t rely on a measure you can’t confirm. “Not Applicable” is left out, so it doesn’t count against you.</p>';
    var summary = '<p>Your overall level uses all your answers. Each area gets its own level the same way.</p>';
    var levels = '<h3>What your level means</h3>';
    var priority = '<h3>How we pick your priorities</h3><p>Your three priorities are the areas with the lowest scores, so you start where a few changes make the biggest difference.</p>';
    var scope = '<h3>Does NIS2 apply to you?</h3><p>We use your size, turnover, balance sheet, sector, any special category, where you’re based and whether you supply organisations in scope. This follows the NIS2 Directive (Articles 2 and 3, Annexes I and II). National rules can differ, so treat it as a first view.</p>';
    if (forPrint) {
      levels += lv.map(function (band) {
        var level = band[0], tone = LV_CLASS[level];
        return '<div class="fp-band ' + tone + '-t"><div class="fp-band-bar ' + tone + '-bg"></div><div class="fp-band-label"><b>' +
          level + '</b><span>' + band[1] + '</span></div><p>' + esc(F.stagelines[level]) + '</p></div>';
      }).join('') + summary;
      return '<div>' + overview + '</div><div>' + scoring + priority + scope + '</div><div>' + levels +
        '<div class="m-note"><b>Please note</b><p>This report gives an indicative view of your NIS2 readiness, based on your answers. It isn’t legal advice.</p></div></div>';
    }
    levels += '<div class="m-scale"><i class="lv-ex-bg"></i><i class="lv-de-bg"></i><i class="lv-gu-bg"></i></div><div class="m-scale-l">' +
      lv.map(function (band) { return '<span>' + band[1] + '</span>'; }).join('') + '</div>' +
      lv.map(function (band) {
        return '<p class="m-lv"><b class="' + LV_CLASS[band[0]] + '-t">' + band[0] + '</b> <span class="m-band">' + band[1] +
          '.</span> ' + esc(F.stagelines[band[0]]) + '</p>';
      }).join('') + summary;
    return overview + scoring + levels + priority + scope +
      '<div class="m-note"><b>Please note</b><p>This is an indicative readiness assessment, based only on your answers. It isn’t legal advice, an audit or a certification of NIS2 compliance.</p></div>';
  }
  $('#method-body').innerHTML = methodHTML();
  $('#how-chips').addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; $$('.chip', this).forEach(function (x) { x.setAttribute('aria-checked', x === c); }); });
  $('#expert-form').addEventListener('submit', function (e) {
    e.preventDefault(); closeDlg($('#dlg-expert'));
    showThanks();
  });
  function showThanks() {
    var l = state.lead || {};
    $('#h-thanks').innerHTML = 'Thanks, <span class="red">' + esc(l.firstName || 'there') + '</span>.<br>We’ll be in touch soon.';
    $('#ty-text').textContent = 'A Vodafone Business security expert will contact you within 2 working days to go through your plan. Your report is on its way to ' + (l.emailAddress || 'you') + ', ready to share with your leadership team.';
    go('thanks');
  }

  /* ---------- Report PDF (print) ---------- */
  function navHTML(active) {
    var items = ['Introduction', 'How we assess', 'Your result', 'Your plan by area', 'How Vodafone Business can help', 'Your answers'];
    return '<nav class="fp-nav">' + items.map(function (n, i) { return '<span' + (i === active ? ' class="on"' : '') + '><b>0' + (i + 1) + '</b>' + n + '</span>'; }).join('') + '</nav><img class="fp-logo" src="assets/vodafone-red.svg" alt="Vodafone Business">';
  }
  function pg(n, cls, inner, active) { return '<section class="pr-page fp ' + (cls || '') + '">' + inner + (active != null ? navHTML(active) + '<span class="fp-n">' + n + '</span>' : '') + '</section>'; }
  function buildPrint() {
    var r = state.result, l = state.lead, o = F.overall[r.level], pages = [], n = 1;
    var date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    pages.push(pg(n++, 'fp-cover', '<img src="assets/long-cover.jpg" alt=""><div class="fp-cover-in"><h1>Your NIS2 plan</h1><p>The full NIS2 assessment for ' + esc(l.company) + '</p><small>Prepared for ' + esc(l.firstName + ' ' + l.lastName) + ', ' + date + '</small></div><img class="fp-logo fp-logo--w" src="assets/vodafone-white.svg" alt="Vodafone Business">'));
    var areaPage = 7;
    pages.push(pg(n++, 'fp-toc', '<h2>Contents</h2><div class="fp-cols"><ol class="fp-toc-l">' + [['01', 'Introduction', 3], ['02', 'How we assess', 4], ['03', 'Your result', 5], ['sub', 'Where to start', 6], ['04', 'Your plan, area by area', 7], ['05', 'How Vodafone Business can help', 17], ['06', 'Your answers', 18]].map(function (x) { return '<li' + (x[0] === 'sub' ? ' class="sub"' : '') + '><b>' + x[0] + '</b><span>' + x[1] + '</span><i>' + x[2] + '</i></li>'; }).join('') + '</ol><div><h3>Your plan, area by area</h3><ol class="fp-toc-r">' + F.sections.map(function (s, i) { return '<li><span>' + esc(s.name) + '</span><i>' + (areaPage + i) + '</i></li>'; }).join('') + '</ol></div></div>' + '<img class="fp-logo" src="assets/vodafone-red.svg" alt="Vodafone Business">'));
    pages.push(pg(n++, 'fp-intro', '<h2>Introduction</h2><div class="fp-cols"><div><p class="fp-lead">Thank you for completing the full NIS2 assessment. This report turns your answers into a plan: where ' + esc(l.company) + ' stands today, the three areas to work on first, and the support that fits.</p><h3>How to use this report</h3><ul class="ticks ticks--sm"><li>Start with your result and your three priorities.</li><li>Each area page shows where you are, our recommendations, what good looks like and what NIS2 asks.</li><li>Share it with your leadership team. NIS2 expects management to approve and oversee your cyber security measures.</li></ul></div><div class="fp-box"><h3>About NIS2</h3><p>NIS2 is the EU’s updated law on cyber security. It covers more sectors and more businesses than before, and asks them to manage cyber risk across ten areas, set out in Article 21.</p><h3>After a significant incident</h3><div class="fp-stats"><div><b>24 hours</b>Early warning</div><div><b>72 hours</b>Incident notification</div><div><b>1 month</b>Final report</div></div><p class="fp-src">NIS2 Directive (EU) 2022/2555, Articles 21 and 23. National rules can add detail, so check how Romania applies them.</p><p class="fp-src">' + esc(F.footer) + '</p></div></div>', 0));
    pages.push(pg(n++, 'fp-method', '<h2>How we assess</h2><div class="fp-m">' + methodHTML(true) + '</div>', 1));
    pages.push(pg(n++, 'fp-result', '<div class="fp-cols"><div><h2><span class="red">' + esc(l.firstName) + ',</span> here’s your NIS2 plan</h2><p class="fp-meta">' + esc(l.company + ' · ' + SCOPE_SHORT[r.scope.id]) + '</p><p>' + esc(fill(o.Intro)) + '</p><table class="fp-tbl">' + r.areas.map(function (a) { return '<tr><td>' + esc(a.s.name) + '</td><td class="' + (a.level ? LV_CLASS[a.level] + '-t' : '') + '">' + esc(a.level || 'Not applicable') + '</td><td><span class="fp-bar"><i class="' + (a.level ? LV_CLASS[a.level] + '-bg' : '') + '" style="width:' + (a.pct || 0) + '%"></i></span></td><td><b>' + (a.pct == null ? '–' : a.pct + '%') + '</b></td></tr>'; }).join('') + '</table></div><div class="fp-panel"><div class="rp-panel-top"><div><p>Overall readiness</p><b>' + esc(r.level) + '</b></div><span class="rp-pct">' + r.pct + '%</span></div>' + spider(r.areas, 460) + '</div></div>', 2));
    pages.push(pg(n++, 'fp-start', '<h2>Where to start: your three priorities</h2><p class="fp-meta">' + esc(fill(o['Start here intro'])) + '</p><div class="fp-pcards">' + r.priorities.map(function (a, i) { var L = a.s.levels[a.level]; return '<div class="fp-pcard"><div class="fp-pimg">' + photo(priorityPhotos(r.level, true)[i]) + '</div><div class="fp-pbody"><p><span class="pn">' + (i + 1) + '</span>' + chip(a.level, a.pct) + '</p><small>' + esc(a.s.name) + '</small><h3>' + esc(L.headline) + '</h3><small>Start with</small><p>' + esc(L.recs[0][0]) + '</p><b class="fp-see">See page ' + (areaPage + a.ai) + '<svg aria-hidden="true"><use href="#i-arrow"/></svg></b></div></div>'; }).join('') + '</div>', 2));
    r.areas.forEach(function (a) {
      if (a.pct == null) { pages.push(pg(n++, 'fp-area', '<h2>' + esc(a.s.name) + '</h2><p>Not applicable to your business, based on your answers.</p>', 3)); return; }
      var L = a.s.levels[a.level], so = solutionFor(a), S = F.lib[so.id];
      pages.push(pg(n++, 'fp-area', '<div class="fp-cols"><div><h2 class="sm">' + esc(a.s.name) + '</h2><p class="fp-lv"><b class="' + LV_CLASS[a.level] + '-t">' + a.level + '</b><span class="fp-bar"><i class="' + LV_CLASS[a.level] + '-bg" style="width:' + a.pct + '%"></i></span><b>' + a.pct + '%</b></p><h3 class="fp-hl">' + esc(L.headline) + '</h3><h4>Where you are</h4><p>' + esc(L.where) + '</p><h4>Recommendations</h4><ol class="recs">' + L.recs.map(function (x) { return '<li><span><b>' + esc(x[0]) + '</b> ' + esc(x[1]) + '</span></li>'; }).join('') + '</ol><p class="fp-src">Your answers: questions ' + qRange(a.ai) + ' (page ' + (a.ai < 4 ? 18 : 19) + ')</p></div><div class="fp-box"><h4>What good looks like</h4><p>' + esc(a.s.good) + '</p><h4>What NIS2 asks</h4><p>' + esc(a.s.nis2) + '</p><hr><p class="ah-k">How Vodafone Business can help · ' + esc(so.type) + '</p><h4>' + esc(S.name) + '</h4><p>' + esc(S.overview) + '</p></div></div>', 3));
    });
    var st = F.stages[r.level];
    pages.push(pg(n++, 'fp-help', '<span class="btn fp-help-btn">Talk to a security expert</span><h2>' + esc(st.headline) + '</h2><p class="fp-meta">' + esc(st.intro) + '</p><div class="fp-scards">' + st.why.map(function (w, i) { var S = F.lib[w[0]]; return '<div class="fp-scard"><small class="' + (i === 0 ? 'red' : '') + '">' + (i === 0 ? 'Recommended first · ' : '') + esc(S.type) + '</small><h3>' + esc(S.name) + '</h3><p>' + esc(S.overview) + '</p><div class="fp-why"><b>Why this fits you</b><p>' + esc(w[1]) + '</p></div><ul class="ticks ticks--sm">' + S.benefits.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>', 4));
    function printAnswers(area) {
      var level = area.level ? '<span class="' + LV_CLASS[area.level] + '-t">' + area.level + '</span>' : '';
      return '<div class="fp-ag"><p class="fp-ag-h"><b>' + esc(area.s.name) + '</b>' + level + '</p>' +
        area.s.qs.map(function (question) {
          var answer = ansById(state.answers[question.id]);
          return '<p class="fp-q"><span>' + question.n + '. ' + esc(question.text) + '</span><span class="ans ans--' +
            (answer ? answer.tone : 'na') + '"><i></i>' + esc(answer ? answer.label : 'Not answered') + '</span></p>';
        }).join('') + '</div>';
    }
    [[[0], [1], [2, 3]], [[4, 5], [6, 7, 8], [9]]].forEach(function (columns, index) {
      var title = index ? 'Your answers (continued)' : 'Your answers';
      var groups = columns.map(function (indices) {
        return '<div>' + indices.map(function (i) { return printAnswers(r.areas[i]); }).join('') + '</div>';
      }).join('');
      pages.push(pg(n++, 'fp-ans', '<h2 class="sm">' + title + '</h2><div class="fp-ans-cols">' + groups + '</div>', 5));
    });
    pages.push(pg(n++, 'fp-back', '<div><img class="fp-backlogo" src="assets/vodafone-white.svg" alt="Vodafone Business"><p>Together we can</p></div>'));
    $('#print-report').innerHTML = '<div class="pr">' + pages.join('') + '</div>';
  }
  function previewReport() {
    buildPrint(); document.body.classList.add('show-report');
    var z = Math.min(1, (window.innerWidth - 32) / 1280); $('#print-report').style.setProperty('--prz', z.toFixed(3));
    $('#print-report').scrollTop = 0; var b = $('#report-bar .btn'); if (b) b.focus();
  }
  function closeReport() { document.body.classList.remove('show-report'); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('show-report')) closeReport(); });

  /* ---------- Global actions ---------- */
  var tt;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('is-on'); }, 3200); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go],[data-open],[data-action],[data-learn]'); if (!t) return;
    if (t.hasAttribute('data-go')) { var v = t.getAttribute('data-go'); if (v === 'form' && !state.lead) prefillFromCheck(); go(v); return; }
    if (t.hasAttribute('data-open')) { openDlg(t.getAttribute('data-open')); return; }
    if (t.hasAttribute('data-learn')) { toast('Links to the ' + t.getAttribute('data-learn') + ' page on the local Vodafone Business site.'); return; }
    var a = t.getAttribute('data-action');
    if (a === 'pdf') { if (!state.result) return; buildPrint(); if (window.self !== window.top) previewReport(); else window.print(); }
    if (a === 'close-report') closeReport();
  });

  /* ---------- Prototype controls ---------- */
  var SAMPLE_LEAD = { firstName: 'Ana', lastName: 'Popescu', emailAddress: 'ana@acme.ro', phoneCode: '+40', phone: '721 555 203', jobFunction: 'IT or security', existingCustomer: 'Yes', company: 'Acme Logistics', country: 'ro', employees: '50-249', sector: 'transport', turnover: '10-50', balance: '10-43', optIn: false };
  var SAMPLE_SCOPE = { S1: 'None', S2: 'Yes', S3: 'Yes', S4: 'No' };
  // Cyber Defender sample matches the Figma file: 62% overall, every area score recalculates from these answers.
  var SAMPLES = {
    'Cyber Defender': [[3, 3, 3, 2, 2, 1], [3, 2, 2, 1, 1, 0], [2, 0, 2, 1, 1], [3, 2, 1, 1], [3, 2, 2, 2, 'na'], [2, 1, 1], [3, 3, 2], [2, 2], [3, 2, 2, 2], [3, 2, 1, 0]],
    'Cyber Explorer': [[2, 1, 0, 1, 0, 1], [2, 1, 0, 0, 1, 0], [1, 0, 2, 0, 0], [1, 0, 0, 1], [2, 1, 1, 2, 0], [1, 0, 0], [2, 2, 1], [1, 2], [2, 1, 0, 1], [2, 1, 0, 0]],
    'Cyber Guardian': [[3, 3, 3, 3, 2, 3], [3, 3, 2, 3, 2, 2], [3, 2, 3, 2, 2], [3, 3, 2, 3], [3, 3, 2, 3, 3], [2, 3, 2], [3, 3, 3], [3, 2], [3, 3, 2, 3], [3, 2, 3, 2]]
  };
  var PTS = { 3: 'impl', 2: 'part', 1: 'unk', 0: 'not', na: 'na' };
  function useSample(level) {
    state.lead = SAMPLE_LEAD; state.scope = SAMPLE_SCOPE; state.answers = {}; state.revealedResults = false; state.revealedReport = false;
    F.sections.forEach(function (s, ai) { s.qs.forEach(function (q, qi) { state.answers[q.id] = PTS[SAMPLES[level][ai][qi]]; }); });
    state.result = compute(); save(); go('results');
  }
  $('#proto-btn').addEventListener('click', function () { var p = $('#proto'), o = !p.classList.contains('is-open'); p.classList.toggle('is-open', o); this.setAttribute('aria-expanded', o); });
  $('#proto-menu').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    $('#proto').classList.remove('is-open'); $('#proto-btn').setAttribute('aria-expanded', 'false');
    if (b.hasAttribute('data-sample')) useSample(b.getAttribute('data-sample'));
    if (b.hasAttribute('data-fill')) fillSampleForm();
    if (b.hasAttribute('data-restart')) { state = { lead: null, scope: {}, answers: {}, follow: {}, spend: null, idx: 0, result: null, view: 'landing' }; form.reset(); $$('[required]', form).forEach(clearFormError); window.NIS2Dropdowns.sync(); $('#prefill').hidden = true; try { sessionStorage.removeItem(KEY); } catch (e2) {} go('landing'); }
  });

  /* ---------- Deep links: #sample-defender etc. for reviewers, #from-check from the readiness check ---------- */
  function handleHash() {
    var hash = (location.hash || '').replace('#', '');
    if (!hash) return false;
    var lv = { explorer: 'Cyber Explorer', defender: 'Cyber Defender', guardian: 'Cyber Guardian' };
    var m = hash.match(/^(sample|results|report|pdf|method|expert|thanks|email)-(explorer|defender|guardian)$/);
    var clear = function () { history.replaceState(null, '', location.pathname + location.search); };
    $$('dialog[open]').forEach(function (d) { d.close(); }); closeReport();
    if (hash === 'from-check') { clear(); prefillFromCheck(); go('form'); return true; }
    if (hash === 'landing') { clear(); go('landing'); return true; }
    if (hash === 'form') { clear(); fillSampleForm(); return true; }
    if (hash === 'questions' || hash === 'questions-mid') {
      clear(); state.lead = SAMPLE_LEAD; state.scope = SAMPLE_SCOPE; state.answers = {};
      var mid = hash === 'questions-mid', idx = mid ? 4 : 0;
      if (mid) F.sections.slice(0, idx).forEach(function (sec, ai) { sec.qs.forEach(function (q, qi) { state.answers[q.id] = PTS[SAMPLES['Cyber Defender'][ai][qi]]; }); });
      state.idx = idx; go('quiz'); renderStep(idx); return true;
    }
    if (!m) return false;
    clear(); useSample(lv[m[2]]);
    if (m[1] === 'report' || m[1] === 'pdf' || m[1] === 'expert' || m[1] === 'thanks') go('report');
    if (m[1] === 'pdf') previewReport();
    if (m[1] === 'email') go('email');
    if (m[1] === 'method') openDlg('dlg-method');
    if (m[1] === 'expert') openDlg('dlg-expert');
    if (m[1] === 'thanks') showThanks();
    return true;
  }
  window.addEventListener('hashchange', handleHash);

  /* ---------- Restore ---------- */
  (function restore() {
    var s = null; try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (handleHash()) return;
    if (!s) return;
    state = s;
    if (state.lead) Object.keys(state.lead).forEach(function (k) { setField(k, state.lead[k]); });
    window.NIS2Dropdowns.sync();
    if (state.view === 'quiz') { go('quiz'); renderStep(state.idx); }
    else if (state.view && state.view !== 'landing' && (state.result || state.view === 'form')) go(state.view);
  })();
})();
