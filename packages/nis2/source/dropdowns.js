(function () {
  'use strict';
  var $$ = function (selector, root) { return Array.from((root || document).querySelectorAll(selector)); };
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* ---------- Branded dropdowns (RCA style guide); native select stays in the form for values and validation ---------- */
  var openDD = null, ddCount = 0;
  function closeDD(focusBtn) { if (!openDD) return; var d = openDD; openDD = null; d.list.hidden = true; d.btn.setAttribute('aria-expanded', 'false'); d.wrap.classList.remove('is-open'); if (focusBtn) d.btn.focus(); }
  function enhance(sel) {
    if (sel._dd) return;
    var n = ++ddCount, wrap = document.createElement('div'), btn = document.createElement('button'), list = document.createElement('ul');
    wrap.className = 'dd'; btn.type = 'button'; btn.className = 'dd-btn'; btn.id = 'dd-' + n;
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ddl-' + n);
    list.className = 'dd-list'; list.id = 'ddl-' + n; list.setAttribute('role', 'listbox'); list.hidden = true; list.tabIndex = -1;
    var lab = sel.id ? document.querySelector('label[for="' + sel.id + '"]') : null;
    if (lab) { lab.id = lab.id || 'lbl-' + n; btn.setAttribute('aria-labelledby', lab.id + ' ' + btn.id); list.setAttribute('aria-labelledby', lab.id); lab.setAttribute('for', btn.id); }
    sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); wrap.appendChild(btn); wrap.appendChild(list);
    if (sel.hasAttribute('aria-describedby')) btn.setAttribute('aria-describedby', sel.getAttribute('aria-describedby'));
    sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true'); sel.classList.add('dd-native');
    var d = { sel: sel, btn: btn, list: list, wrap: wrap, active: -1 }; sel._dd = d;
    function build() {
      var opts = Array.prototype.filter.call(sel.options, function (o) { return o.value !== ''; });
      list.innerHTML = opts.map(function (o, i) { return '<li role="option" id="' + list.id + '-' + i + '" data-v="' + esc(o.value) + '" aria-selected="' + (o.selected && o.value !== '' ? 'true' : 'false') + '">' + esc(o.text) + '</li>'; }).join('');
    }
    function sync() { var o = sel.options[sel.selectedIndex]; var has = o && o.value !== ''; btn.textContent = o ? (has ? o.text : 'Select') : 'Select'; btn.classList.toggle('is-empty', !has); build(); }
    function setActive(i) { var items = list.children; if (!items.length) return; d.active = Math.max(0, Math.min(items.length - 1, i)); Array.prototype.forEach.call(items, function (li, k) { li.classList.toggle('is-active', k === d.active); }); list.setAttribute('aria-activedescendant', items[d.active].id); items[d.active].scrollIntoView({ block: 'nearest' }); }
    function open() { if (openDD && openDD !== d) closeDD(); sync(); openDD = d; list.hidden = false; wrap.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); var cur = Array.prototype.findIndex.call(list.children, function (li) { return li.getAttribute('aria-selected') === 'true'; }); setActive(cur < 0 ? 0 : cur); list.focus({ preventScroll: true }); }
    function choose(i) { var li = list.children[i]; if (!li) return; sel.value = li.getAttribute('data-v'); sel.dispatchEvent(new Event('change', { bubbles: true })); sync(); closeDD(true); }
    d.sync = sync;
    btn.addEventListener('click', function () { if (openDD === d) closeDD(); else open(); });
    btn.addEventListener('keydown', function (e) { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) > -1) { e.preventDefault(); open(); } });
    list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) choose(Array.prototype.indexOf.call(list.children, li)); });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('li'); if (li) setActive(Array.prototype.indexOf.call(list.children, li)); });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(d.active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(d.active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(list.children.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(d.active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDD(true); }
      else if (e.key === 'Tab') { closeDD(true); }
      else if (e.key.length === 1) { var ch = e.key.toLowerCase(), items = list.children; for (var k = 1; k <= items.length; k++) { var j = (d.active + k) % items.length; if (items[j].textContent.trim().toLowerCase().indexOf(ch) === 0) { setActive(j); break; } } }
    });
    sel.addEventListener('change', sync);
    sync();
  }
  function sync() { $$('select.dd-native').forEach(function (s) { if (s._dd) s._dd.sync(); }); }
  document.addEventListener('click', function (e) { if (openDD && !openDD.wrap.contains(e.target)) closeDD(); });
  window.NIS2Dropdowns = {
    enhanceForm: function (form) { $$('.field select', form).forEach(enhance); },
    sync: sync
  };

})();
