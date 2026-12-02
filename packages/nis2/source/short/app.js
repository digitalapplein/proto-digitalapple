(function () {
  'use strict';
  var N = window.NIS2;
  document.body.classList.toggle('show-review-controls', new URLSearchParams(location.search).get('review') !== '0');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { lead: null, answers: {}, idx: 0, busy: false, result: null };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function icon(id, cls) { return '<svg class="' + (cls || 'icon') + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function toneClass(t) { return t === 'good' ? 'good' : t === 'mid' ? 'mid' : 'bad'; }

  /* ---------- Views ---------- */
  var KEY = 'nis2-short-v1';
  function save(view) {
    try { sessionStorage.setItem(KEY, JSON.stringify({ view: view || state.view, lead: state.lead, answers: state.answers, idx: state.idx })); } catch (e) {}
  }
  function go(view) {
    state.view = view; save(view);
    $$('.view').forEach(function (v) { v.classList.remove('is-active'); });
    var el = $('#v-' + view);
    el.classList.add('is-active');
    window.scrollTo(0, 0);
    if (view === 'landing') { var h = $('#hero'); h.classList.remove('is-in'); void h.offsetWidth; h.classList.add('is-in'); }
    if (view === 'quiz') playOrbit();
    var h1 = el.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
  }
  var orbitPlayed = false;
  function playOrbit() {
    if (orbitPlayed || reduce) return;
    orbitPlayed = true;
    $('#orbit').classList.add('is-playing');
  }

  /* ---------- Form ---------- */
  function fillSelect(sel, list) {
    sel.innerHTML = '<option value="">Select</option>' + list.map(function (o) { return '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>'; }).join('');
  }
  fillSelect($('#f-emp'), N.EMPLOYEES);
  fillSelect($('#f-turn'), N.TURNOVER);
  fillSelect($('#f-sup'), N.SUPPLIER);
  (function () {
    var s = $('#f-sector'), g1 = N.SECTORS.filter(function (x) { return x.annex === 'I'; }), g2 = N.SECTORS.filter(function (x) { return x.annex === 'II'; }), g3 = N.SECTORS.filter(function (x) { return x.annex === 'none' || x.annex === 'notsure'; });
    var opt = function (o) { return '<option value="' + o.id + '">' + esc(o.label) + '</option>'; };
    s.innerHTML = '<option value="">Select</option>' + g1.concat(g2).sort(function (a, b) { return a.label.localeCompare(b.label); }).map(opt).join('') + g3.map(opt).join('');
  })();

  var MSG = {
    firstName: 'Enter your first name', lastName: 'Enter your last name', emailAddress: 'Enter a work email, like name@company.ro',
    phone: 'Enter a contact number', jobFunction: 'Choose your job function', existingCustomer: 'Tell us if you’re a Vodafone customer',
    company: 'Enter your company name', postcode: 'Enter your postcode', employees: 'Choose a number of employees',
    turnover: 'Choose your annual turnover', sector: 'Choose your sector', supplier: 'Choose Yes, No or Not sure'
  };
  function validate(form) {
    var ok = true, first = null;
    $$('[required]', form).forEach(function (inp) {
      var field = inp.closest('.field'), err = field.querySelector('.err'), v = inp.value.trim(), bad = !v;
      if (!bad && inp.type === 'email') bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (!bad && inp.type === 'tel') bad = v.replace(/\D/g, '').length < 6;
      field.classList.toggle('has-error', bad);
      (inp._dd ? inp._dd.btn : inp).setAttribute('aria-invalid', bad ? 'true' : 'false');
      err.textContent = bad ? MSG[inp.name] : '';
      if (bad) { ok = false; if (!first) first = inp; }
    });
    if (first) (first._dd ? first._dd.btn : first).focus();
    return ok;
  }
  $('#lead-form').addEventListener('input', function (e) {
    var f = e.target.closest('.field');
    if (f && f.classList.contains('has-error') && e.target.value.trim()) { f.classList.remove('has-error'); f.querySelector('.err').textContent = ''; e.target.setAttribute('aria-invalid', 'false'); }
  });
  $('#lead-form').addEventListener('change', function (e) {
    var f = e.target.closest('.field');
    if (f && e.target.value) { (e.target._dd ? e.target._dd.btn : e.target).setAttribute('aria-invalid', 'false'); f.classList.remove('has-error'); var er = f.querySelector('.err'); if (er) er.textContent = ''; }
  });
  $('#lead-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(e.target)) return;
    var d = {}; new FormData(e.target).forEach(function (v, k) { d[k] = typeof v === 'string' ? v.trim() : v; });
    d.crmBusinessSize = N.crmBusinessSize(d.employees);
    state.lead = d; state.answers = {}; state.idx = 0;
    renderQuestion(true);
    go('quiz');
  });

  /* ---------- Questions ---------- */
  function renderStepper() {
    var q = N.QUESTIONS[state.idx], cur = N.SECTIONS.map(function (s) { return s.id; }).indexOf(q.section);
    $('#stepper').innerHTML = N.SECTIONS.map(function (s, i) {
      var cls = i < cur ? 'is-done' : i === cur ? 'is-current' : '';
      return '<li class="' + cls + ' area-' + s.id + '"' + (i === cur ? ' aria-current="step"' : '') + '><span class="dot">' + '<img src="assets/' + (i === cur ? 'step-dot' : 'step-check') + '.svg" alt="">' + '</span>' + esc(s.name) + '</li>';
    }).join('');
  }
  function renderQuestion() {
    var q = N.QUESTIONS[state.idx], sec = N.SECTIONS.filter(function (s) { return s.id === q.section; })[0];
    renderStepper();
    $('#q-num').textContent = (state.idx + 1) + '.';
    $('#q-text').textContent = q.text;
    $('#answers').innerHTML = N.ANSWERS.map(function (a) {
      var on = state.answers[q.id] === a.id;
      return '<button type="button" class="answer" role="radio" aria-checked="' + on + '" data-a="' + a.id + '"><span class="radio" aria-hidden="true"></span>' + esc(a.label) + '</button>';
    }).join('');
    $('#why-text').textContent = q.why;
    $('#why-src').textContent = q.source ? 'Source: ' + q.source : '';
    $('#why-src').hidden = !q.source;
    $('#q-prev').hidden = state.idx === 0;
    save();
  }
  function swap(next) {
    var card = $('#q-card');
    if (reduce) { next(); return; }
    card.classList.add('is-leaving');
    setTimeout(function () {
      next();
      card.classList.remove('is-leaving'); card.classList.add('is-entering');
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.remove('is-entering'); }); });
    }, 200);
  }
  $('#answers').addEventListener('click', function (e) {
    var b = e.target.closest('.answer'); if (!b || state.busy) return;
    var q = N.QUESTIONS[state.idx];
    state.answers[q.id] = b.getAttribute('data-a'); save();
    $$('.answer').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
    state.busy = true;
    setTimeout(function () {
      if (state.idx < N.QUESTIONS.length - 1) {
        swap(function () { state.idx++; renderQuestion(); state.busy = false; var f = $('.answer'); if (f && e.detail === 0) f.focus(); });
      } else { state.busy = false; showResults(); }
    }, reduce ? 0 : 260);
  });
  $('#q-prev').addEventListener('click', function () {
    if (state.idx === 0 || state.busy) return;
    swap(function () { state.idx--; renderQuestion(); });
  });

  /* ---------- Results ---------- */
  function scopeHTML(sc) {
    if (!sc.term) return esc(sc.line);
    var words = sc.line.split(' '), last = words.pop();
    return esc(words.join(' ')) + ' <span class="nw">' + esc(last) + '<button type="button" class="info" aria-label="What does ' + esc(sc.term) + ' mean?"><svg><use href="#i-info"/></svg><span class="tipbox" role="tooltip">' + esc(N.ENTITY_TIP) + '</span></button></span>';
  }
  function scaleHTML(pct) {
    var pos = Math.max(0.5, Math.min(99.5, pct * 100)).toFixed(1);
    return '<div class="scale" role="img" aria-label="Overall readiness ' + Math.round(pct * 100) + ' percent"><span></span><span></span><span></span><span class="mk" style="--pos:' + pos + '%"><i></i></span></div><div class="scale-labels"><span>Not ready yet</span><span>Partly ready</span><span>Largely ready</span></div>';
  }
  function scoreCardHTML(r) {
    var st = r.stage;
    var areas = r.sections.map(function (s) {
      var t = toneClass(s.stage.tone);
      return '<div class="area-row"><span class="a-name">' + esc(s.name) + '</span><div class="a-track" role="img" aria-label="' + esc(s.name) + ': ' + esc(s.stage.name) + '"><div class="a-fill fill-' + t + '" style="--v:' + Math.max(0.04, s.pct).toFixed(3) + '"></div></div><span class="a-stage tone-' + t + '">' + esc(s.stage.name) + '</span></div>';
    }).join('');
    return '<div class="sc-overall"><p class="sc-label">Overall readiness</p><p class="sc-stage tone-' + toneClass(st.tone) + '">' + esc(st.name) + '</p>' + scaleHTML(r.pct) + '<p class="sc-one">' + esc(st.oneLiner) + '</p></div>' +
      '<div class="sc-areas"><p class="sc-label">By area</p><div class="areas">' + areas + '</div></div>';
  }
  var AREA_ICON = { gov: 'ico-gov', prot: 'ico-prot', resp: 'ico-resp' };
  function panelHTML(r) {
    var st = r.stage, pos = Math.max(1, Math.min(99, r.pct * 100)).toFixed(1);
    var areas = r.sections.map(function (s) {
      return '<div class="p-area area-' + s.id + '"><span class="p-ico">' + icon(AREA_ICON[s.id], '') + '</span><b>' + esc(s.name) + '</b><span class="st">' + esc(s.stage.name) + '</span>' +
        '<span class="bar" role="img" aria-label="' + esc(s.name) + ': ' + esc(s.stage.name) + '"><i style="--v:' + Math.max(4, s.pct * 100).toFixed(1) + '%"></i></span></div>';
    }).join('');
    return '<div class="p-top"><p class="p-label">Overall readiness</p><p class="p-stage">' + esc(st.name) + '</p>' +
      '<div class="pscale" role="img" aria-label="Overall readiness: ' + esc(st.name) + '"><span></span><span></span><span></span><span class="pfill" style="--pos:' + pos + '%"></span><span class="mk" style="--pos:' + pos + '%"><i></i></span></div>' +
      '<div class="pscale-labels" aria-hidden="true"><span>Not ready yet</span><span>Partly ready</span><span>Largely ready</span></div></div>' +
      '<div class="p-areas"><p class="p-sub">By area</p>' + areas + '</div>';
  }
  function imgTag(src) { return '<img src="' + src + '" alt="" loading="lazy">'; }
  function ticksHTML(list, sm) { return '<ul class="ticks' + (sm ? ' ticks--sm' : '') + '">' + list.map(function (b) { return '<li><span class="tk" aria-hidden="true">' + '<img src="assets/tick-circle.svg" alt="">' + '</span><span>' + esc(b) + '</span></li>'; }).join('') + '</ul>'; }
  function mediaHTML(s, cls) {
    return '<div class="' + cls + '"><img src="' + s.img + '" alt="" loading="lazy"></div>';
  }
  function benefitsHTML(list) { return '<ul class="ben">' + list.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>'; }
  function renderSolutions(stageId) {
    var s = N.solutionsFor(stageId), L = s.lead;
    $('#sol-lead').innerHTML = '<div class="rec-media">' + imgTag(L.img) + '<span class="rec-wash"></span><div class="rec-title"><h3>' + esc(L.name) + '</h3>' + (L.sub ? '<p>' + esc(L.sub) + '</p>' : '') + '</div></div>' +
      '<div class="rec-body"><p class="one">' + esc(L.oneLiner) + '</p><hr><h4>Why this fits you</h4><p class="fit">' + esc(L.why) + '</p>' + ticksHTML(L.benefits) +
      '<div class="rec-foot"><button type="button" class="more-link" data-sol="' + L.key + '">View full details' + '<img class="arrow" src="assets/arrow-circle-red.svg" alt="">' + '</button></div></div>';
    $('#sol-more').innerHTML = s.more.map(function (m) {
      return '<article class="mini"><div class="mini-media">' + imgTag(m.img) + '</div><div class="mini-body"><h3>' + esc(m.name) + '</h3>' + (m.sub ? '<p class="sol-sub">' + esc(m.sub) + '</p>' : '') +
        '<p class="one">' + esc(m.oneLiner) + '</p><p class="fit">' + esc(m.why) + '</p>' + ticksHTML(m.benefits.slice(0, 2), true) +
        '<button type="button" class="more-link" data-sol="' + m.key + '">View full details' + '<img class="arrow" src="assets/arrow-circle-red.svg" alt="">' + '</button></div></article>';
    }).join('');
  }
  function showResults() {
    var lead = state.lead, r = N.score(state.answers), sc = N.scope(lead);
    state.result = { r: r, sc: sc };
    $('#h-results').innerHTML = '<span class="red">' + esc(lead.firstName) + '</span>, here’s where ' + esc(lead.company) + ' stands on NIS2';
    $('#r-scope').innerHTML = scopeHTML(sc);
    var card = $('#panel');
    card.innerHTML = panelHTML(r);
    card.classList.remove('reveal');
    $('#r-one').textContent = r.stage.oneLiner;
    $('#r-para').textContent = r.stage.paragraph;
    renderSolutions(r.stage.id);
    renderAnswers(); renderMethod(); buildPrint();
    go('results');
    if (!reduce) { void card.offsetWidth; card.classList.add('reveal'); }
    observeDeeper();
  }
  var deeperObs;
  function observeDeeper() {
    var d = $('#deeper'); d.classList.remove('is-in');
    if (reduce || !('IntersectionObserver' in window)) { d.classList.add('is-in'); return; }
    if (deeperObs) deeperObs.disconnect();
    deeperObs = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { d.classList.add('is-in'); deeperObs.disconnect(); } }, { rootMargin: '-80px' });
    deeperObs.observe(d);
  }

  /* ---------- Your answers + How we score ---------- */
  function answersHTML() {
    var lead = state.lead, a = state.answers, r = state.result.r;
    var label = function (list, id) { var o = N.findIn(list, id); return o ? o.label : '—'; };
    var html = '<div class="key"><span><i class="dot good"></i>In place</span><span><i class="dot mid"></i>Partly</span><span><i class="dot bad"></i>Not in place</span><span><i class="dot unsure"></i>Not sure (counts as a gap)</span></div>';
    N.SECTIONS.forEach(function (s, i) {
      var st = r.sections[i].stage;
      html += '<div class="ans-group"><h3><i class="adot adot-' + s.id + '"></i>' + esc(s.name) + ' <small>' + esc(st.name) + '</small></h3>';
      N.QUESTIONS.filter(function (q) { return q.section === s.id; }).forEach(function (q) {
        var ans = N.answerById(a[q.id]), tone = ans ? (ans.tone === 'good' ? 'good' : ans.tone === 'mid' ? 'mid' : ans.tone === 'bad' ? 'bad' : 'unsure') : 'unsure';
        var qn = N.QUESTIONS.indexOf(q) + 1;
        html += '<div class="ans-row"><span class="qn num">' + qn + '</span><span class="lbl"><b>' + esc(q.short) + '</b>' + esc(q.text) + '</span><span class="val"><i class="dot ' + tone + '" aria-hidden="true"></i>' + esc(ans ? ans.short : '—') + '</span></div>';
      });
      html += '</div>';
    });
    return html;
  }
  function renderAnswers() { $('#answers-body').innerHTML = answersHTML(); }
  function methodHTML() {
    return '<div class="m-sec" style="margin-top:4px"><h3>What we look at</h3><p>Ten questions, one for each cyber security measure NIS2 asks businesses to take (Article 21). We group them into three areas.</p><div class="m-areas">' +
      N.SECTIONS.map(function (s) { return '<div><b>' + esc(s.name) + '</b><span>' + esc(s.summary) + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="m-sec"><h3>How your answers count</h3><div class="pts num"><div><b>3</b><span>Yes</span></div><div><b>2</b><span>Partly</span></div><div><b>1</b><span>Not sure</span></div><div><b>0</b><span>No</span></div></div><p style="margin-top:10px">Your points are added up and compared with the maximum. “Not sure” counts as a gap: you can’t rely on a measure you can’t confirm.</p></div>' +
      '<div class="m-sec"><h3>What your stage means</h3><div class="scale" aria-hidden="true"><span></span><span></span><span></span></div><div class="scale-labels num"><span>0–49%</span><span>50–79%</span><span>80–100%</span></div><div class="m-stages">' +
      N.STAGE_ORDER.map(function (k) { var s = N.STAGES[k]; return '<p><b class="tone-' + toneClass(s.tone) + '">' + esc(s.name) + '.</b>' + esc(s.method) + '</p>'; }).join('') +
      '<p>Each area gets its own stage the same way.</p></div></div>' +
      '<div class="m-sec m-scope"><h3>Does NIS2 apply to you?</h3><p>We use your size, turnover and sector, and whether you supply organisations NIS2 applies to. This follows the scope rules in the NIS2 Directive (Articles 2 and 3, Annexes I and II). National rules can differ, so treat it as a first view.</p></div>' +
      '<div class="note"><b>Please note</b>This is an indicative readiness check, based only on your answers. It isn’t legal advice, an audit or a certification of NIS2 compliance.</div>';
  }
  function renderMethod() { $('#method-body').innerHTML = methodHTML(); }

  /* ---------- Dialogs ---------- */
  var lastFocus = null;
  function openDlg(id) { var d = $('#' + id); lastFocus = document.activeElement; if (!d.open) d.showModal(); }
  function closeDlg(d) { d.close(); }
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) {
      if (e.target === d) closeDlg(d);
      if (e.target.closest('[data-close]')) closeDlg(d);
    });
    d.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  });
  function openSolution(key) {
    var stageId = state.result ? state.result.r.stage.id : 'partly';
    var all = N.solutionsFor(stageId), s = [all.lead].concat(all.more).filter(function (x) { return x.key === key; })[0] || N.SOLUTIONS[key];
    $('#sd-content').innerHTML = '<div class="sd-media">' + imgTag(s.img) + '<span class="rec-wash"></span><h2 id="sd-name">' + esc(s.name) + '</h2><button class="x" data-close aria-label="Close">' + '<img src="assets/close-icon.svg" alt="">' + '</button></div>' +
      '<div class="sd-body">' + (s.sub ? '<p class="sd-partner">' + esc(s.sub) + '</p>' : '') + '<h3>Overview</h3><p>' + esc(s.overview) + '</p><h3>Why this fits you</h3><p class="fit">' + esc(s.why) + '</p><h3>Key benefits</h3>' + ticksHTML(s.benefits) +
      '<div style="margin-top:28px"><button class="btn" data-action="learn" data-name="' + esc(s.name) + '">Learn more about this solution</button></div></div>';
    openDlg('dlg-solution');
  }

  /* ---------- Expert request + thanks ---------- */
  $('#how-chips').addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    $$('.chip', this).forEach(function (x) { x.setAttribute('aria-checked', x === c ? 'true' : 'false'); });
  });
  $('#expert-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var lead = state.lead || {};
    state.expert = { method: ($('.chip[aria-checked="true"]') || {}).getAttribute ? $('.chip[aria-checked="true"]').getAttribute('data-v') : 'Phone', time: $('[name=contact-time]:checked').value, note: $('#e-note').value.trim() };
    closeDlg($('#dlg-expert'));
    showThanks();
  });
  function showThanks() {
    var lead = state.lead || {};
    $('#h-thanks').innerHTML = 'Thanks, <span class="red">' + esc(lead.firstName || 'there') + '</span>.<br>We’ll be in touch soon.';
    $('#ty-text').textContent = 'A Vodafone Business security expert will contact you within 2 working days to talk through your results. Your report is on its way to ' + (lead.emailAddress || 'your inbox') + ', ready to share with your team.';
    go('thanks');
  }

  /* ---------- Print / PDF report: RCA customer-report format, 16:9 pages ---------- */
  var AREA_PHOTO = { gov: 'assets/handshake.jpg', prot: 'assets/server-tablet.jpg', resp: 'assets/monitoring-laptop.jpg' };
  function logoSVG(white, h) { return '<img class="print-brand" src="assets/vodafone-' + (white ? 'white' : 'red') + '.svg" alt="Vodafone Business" style="--logo-height:' + h + 'px">'; }
  function navHTML(active, white) {
    var items = [['01', 'Your result'], ['02', 'How Vodafone Business can help'], ['03', 'Your answers'], ['04', 'How we score'], ['05', 'The full NIS2 assessment']];
    return '<nav class="pr-nav' + (white ? ' is-white' : '') + '">' + items.map(function (it) { return '<span class="' + (it[0] === active ? 'on' : '') + '"><b>' + it[0] + '</b>' + it[1] + '</span>'; }).join('') + '</nav>';
  }
  function corner(white) { return '<div class="pr-logo">' + logoSVG(white, 40) + '</div>'; }
  function buildPrint() {
    var lead = state.lead, r = state.result.r, sc = state.result.sc, s = N.solutionsFor(r.stage.id);
    var date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    var head = '<span class="red">' + esc(lead.firstName) + '</span>, here’s where ' + esc(lead.company) + ' stands on NIS2';
    var pages = [];
    // 1 cover (the only full photo)
    pages.push('<section class="pr-page pr-cover"><img src="assets/short-cover.jpg" alt=""><div class="pr-cover-shade"></div><div class="pr-cover-txt"><h1>NIS2 readiness report</h1><p class="who">' + esc(lead.firstName) + ', here’s where ' + esc(lead.company) + ' stands on NIS2</p><p class="dt">Prepared for ' + esc(lead.firstName + ' ' + lead.lastName) + ', ' + esc(date) + '</p></div>' + corner(true) + '</section>');
    // 2 result: same content and panel as the results page
    pages.push('<section class="pr-page pr-result"><div class="pr-l"><h2 class="pr-h">' + head + '</h2><p class="r-scope">' + esc(sc.line) + '</p>' + (sc.term ? '<p class="pr-tip">' + esc(N.ENTITY_TIP) + '</p>' : '') + '<p class="r-one">' + esc(r.stage.oneLiner) + '</p><p class="r-para">' + esc(r.stage.paragraph) + '</p></div><div class="pr-r"><div class="panel">' + panelHTML(r) + '</div></div>' + navHTML('01') + corner(false) + '</section>');
    // 3 recommended solution: card as online, with the pop-up content (a PDF can't open pop-ups)
    var L = s.lead;
    pages.push('<section class="pr-page pr-sol"><h2 class="pr-h">How Vodafone Business can help</h2><h3 class="sol-h">Recommended solution</h3>' +
      '<div class="rec pr-rec"><div class="rec-media">' + imgTag(L.img) + '<span class="rec-wash"></span><div class="rec-title"><h3>' + esc(L.name) + '</h3>' + (L.sub ? '<p>' + esc(L.sub) + '</p>' : '') + '</div></div>' +
      '<div class="rec-body"><p class="one">' + esc(L.oneLiner) + '</p><h4>Overview</h4><p class="ov">' + esc(L.overview) + '</p><h4>Why this fits you</h4><p class="fit">' + esc(L.why) + '</p><h4>Key benefits</h4>' + ticksHTML(L.benefits, true) + '</div></div>' + navHTML('02') + corner(false) + '</section>');
    // 4 more solutions
    pages.push('<section class="pr-page pr-sol"><h2 class="pr-h">How Vodafone Business can help</h2><h3 class="sol-h">More solutions for you</h3><div class="more pr-more">' + s.more.map(function (m) {
      return '<article class="mini"><div class="mini-media">' + imgTag(m.img) + '</div><div class="mini-body"><h3>' + esc(m.name) + '</h3>' + (m.sub ? '<p class="sol-sub">' + esc(m.sub) + '</p>' : '') + '<p class="one">' + esc(m.oneLiner) + '</p><h4>Overview</h4><p class="ov">' + esc(m.overview) + '</p><p class="fit">' + esc(m.why) + '</p>' + ticksHTML(m.benefits, true) + '</div></article>';
    }).join('') + '</div>' + navHTML('02') + corner(false) + '</section>');
    // 5 your answers (approved pop-up content)
    pages.push('<section class="pr-page pr-ans-page"><h2 class="pr-h">Your answers</h2><p class="pr-sub">Every answer you gave, and how it counts.</p><div class="pr-ans">' + answersHTML() + '</div>' + navHTML('03') + corner(false) + '</section>');
    // 6 how we score (approved pop-up content, includes Please note)
    pages.push('<section class="pr-page pr-method"><h2 class="pr-h">How we score</h2><p class="pr-sub">How your answers become your result.</p><div class="pr-m">' + methodHTML() + '</div>' + navHTML('04') + corner(false) + '</section>');
    // 7 go deeper (approved block)
    pages.push('<section class="pr-page pr-deeper"><div class="pr-deeper-in"><p class="eyebrow">The full NIS2 assessment</p><h2>Turn this result into a clear NIS2 plan</h2><p class="body">The full NIS2 assessment looks closer at every area and shows you what to fix first, why it matters under NIS2, and what it’ll take. You get a detailed report to share with your board. Do it yourself, or with one of our security experts.</p><ul><li>See exactly where your gaps are, question by question</li><li>Fix what matters most first, with clear priorities</li><li>Show your board and your customers you’re on top of NIS2</li></ul><div class="ctas"><span class="btn">Start full assessment</span><span class="btn btn--outline-light">Talk to a security expert</span></div></div><div class="pr-deeper-img"><img src="assets/server-tablet.jpg" alt=""></div>' + navHTML('05', true) + corner(true) + '</section>');
    // 8 back cover
    pages.push('<section class="pr-page pr-back"><div>' + logoSVG(true, 72) + '<p>Together we can</p></div></section>');
    $('#print-report').innerHTML = '<div class="pr">' + pages.join('') + '</div>';
  }

  var reportReturn = null;
  function previewReport() {
    if (!$('#print-report').innerHTML) buildPrint();
    reportReturn = document.activeElement;
    document.body.classList.add('show-report');
    var z = Math.min(1, (window.innerWidth - 32) / 1280); $('#print-report').style.setProperty('--prz', z.toFixed(3));
    $('#print-report').scrollTop = 0;
    var b = $('#report-bar .btn'); if (b) b.focus();
  }
  function closeReport() {
    document.body.classList.remove('show-report');
    if (reportReturn && reportReturn.focus) reportReturn.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('show-report')) closeReport(); });

  /* ---------- Toast ---------- */
  var tt;
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('is-on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('is-on'); }, 3200); }

  /* ---------- Global clicks ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go],[data-open],[data-action],[data-sol]'); if (!t) return;
    if (t.hasAttribute('data-go')) go(t.getAttribute('data-go'));
    if (t.hasAttribute('data-open')) openDlg(t.getAttribute('data-open'));
    if (t.hasAttribute('data-sol')) openSolution(t.getAttribute('data-sol'));
    var a = t.getAttribute('data-action');
    if (a === 'pdf') { if (!state.result) return; buildPrint(); if (window.self !== window.top) previewReport(); else window.print(); }
    if (a === 'close-report') closeReport();
    if (a === 'full') { save(); location.href = 'full.html#from-check'; }
    if (a === 'learn') toast('Links to the ' + t.getAttribute('data-name') + ' page on the local Vodafone Business site.');
  });

  /* ---------- Prototype controls ---------- */
  var SAMPLES = {
    not: { lead: { firstName: 'Elena', lastName: 'Marin', emailAddress: 'elena.marin@daciafood.ro', phoneCode: '+40', phone: '721 555 014', jobFunction: 'Owner or managing director', existingCustomer: 'No', company: 'Dacia Food Supplies', postcode: '400001', employees: '10-49', turnover: 'le10', sector: 'food', supplier: 'yes' },
      answers: { gov: 'partly', sup: 'no', eff: 'no', sys: 'partly', hyg: 'notsure', cry: 'no', acc: 'partly', com: 'no', inc: 'notsure', bc: 'no' } },
    partly: { lead: { firstName: 'Ana', lastName: 'Popescu', emailAddress: 'ana@acme.ro', phoneCode: '+40', phone: '721555203', jobFunction: 'IT or security', existingCustomer: 'Yes', company: 'Acme Logistics', postcode: '010011', employees: '50-249', turnover: '10-50', sector: 'transport', supplier: 'yes' },
      answers: { gov: 'yes', sup: 'yes', eff: 'partly', sys: 'yes', hyg: 'partly', cry: 'partly', acc: 'yes', com: 'no', inc: 'notsure', bc: 'no' } },
    largely: { lead: { firstName: 'Mihai', lastName: 'Ionescu', emailAddress: 'mihai.ionescu@carpathia-energy.ro', phoneCode: '+40', phone: '721 555 377', jobFunction: 'IT or security', existingCustomer: 'Yes', company: 'Carpathia Energy', postcode: '300011', employees: '250+', turnover: 'gt50', sector: 'energy', supplier: 'no' },
      answers: { gov: 'yes', sup: 'yes', eff: 'partly', sys: 'yes', hyg: 'yes', cry: 'yes', acc: 'yes', com: 'partly', inc: 'yes', bc: 'yes' } }
  };
  function fillForm(lead) {
    var f = $('#lead-form');
    Object.keys(lead).forEach(function (k) { var el = f.elements[k]; if (el) el.value = lead[k]; });
    window.NIS2Dropdowns.sync();
    $$('.field', f).forEach(function (x) { x.classList.remove('has-error'); var er = x.querySelector('.err'); if (er) er.textContent = ''; });
  }
  var proto = $('#proto'), pbtn = $('#proto-btn');
  pbtn.addEventListener('click', function () { var o = proto.classList.toggle('is-open'); pbtn.setAttribute('aria-expanded', o); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && proto.classList.contains('is-open')) { proto.classList.remove('is-open'); pbtn.setAttribute('aria-expanded', 'false'); } });
  $('#proto-menu').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    proto.classList.remove('is-open'); pbtn.setAttribute('aria-expanded', 'false');
    if (b.hasAttribute('data-sample')) {
      var s = SAMPLES[b.getAttribute('data-sample')];
      fillForm(s.lead);
      state.lead = Object.assign({}, s.lead, { crmBusinessSize: N.crmBusinessSize(s.lead.employees) });
      state.answers = Object.assign({}, s.answers); state.idx = N.QUESTIONS.length - 1;
      showResults();
    }
    if (b.hasAttribute('data-fill')) { fillForm(SAMPLES.partly.lead); go('form'); }
    if (b.hasAttribute('data-restart')) { state = { lead: null, answers: {}, idx: 0, busy: false, result: null }; $('#lead-form').reset(); window.NIS2Dropdowns.sync(); try { sessionStorage.removeItem(KEY); } catch (e) {} go('landing'); }
  });

  /* expose for QA */
  window.__nis2 = { state: function () { return state; }, go: go, samples: SAMPLES, previewReport: function () { buildPrint(); previewReport(); } };
  window.NIS2Dropdowns.enhanceForm($('#lead-form'));

  /* ---------- Deep links from the prototype cover (hub.html) ---------- */
  function handleHash() {
    var hash = (location.hash || '').replace('#', ''); if (!hash) return false;
    var clear = function () { history.replaceState(null, '', location.pathname + location.search); };
    $$('dialog[open]').forEach(function (d) { d.close(); }); closeReport();
    if (hash === 'landing') { clear(); go('landing'); return true; }
    if (hash === 'form' || hash === 'questions') {
      clear(); fillForm(SAMPLES.partly.lead);
      if (hash === 'form') { go('form'); return true; }
      state.lead = Object.assign({}, SAMPLES.partly.lead, { crmBusinessSize: N.crmBusinessSize(SAMPLES.partly.lead.employees) }); state.answers = {}; state.idx = 0; renderQuestion(); go('quiz'); return true;
    }
    var m = hash.match(/^(results|report|expert|thanks|answers|method)-(not|partly|largely)$/);
    if (!m) return false;
    clear(); var smp = SAMPLES[m[2]];
    fillForm(smp.lead); state.lead = Object.assign({}, smp.lead, { crmBusinessSize: N.crmBusinessSize(smp.lead.employees) });
    state.answers = Object.assign({}, smp.answers); state.idx = N.QUESTIONS.length - 1; showResults();
    if (m[1] === 'report') { buildPrint(); previewReport(); }
    if (m[1] === 'expert') openDlg('dlg-expert');
    if (m[1] === 'answers') openDlg('dlg-answers');
    if (m[1] === 'method') openDlg('dlg-method');
    if (m[1] === 'thanks') showThanks();
    return true;
  }
  window.addEventListener('hashchange', handleHash);

  /* ---------- Restore after a reload (e.g. when a new version is published) ---------- */
  (function restore() {
    var s = null; try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (handleHash()) return;
    if (!s || !s.view || s.view === 'landing') { go('landing'); return; }
    state.lead = s.lead; state.answers = s.answers || {}; state.idx = s.idx || 0;
    if (state.lead) fillForm(state.lead);
    if (s.view === 'form' || !state.lead) { go('form'); return; }
    if (s.view === 'quiz') { renderQuestion(); go('quiz'); return; }
    showResults();
    if (s.view === 'thanks') {
      $('#h-thanks').innerHTML = 'Thanks, <span class="red">' + esc(state.lead.firstName || 'there') + '</span>.<br>We’ll be in touch soon.';
      $('#ty-text').textContent = 'A Vodafone Business security expert will contact you within 2 working days to talk through your results. Your report is on its way to ' + (state.lead.emailAddress || 'your inbox') + ', ready to share with your team.';
      go('thanks');
    }
  })();
})();
