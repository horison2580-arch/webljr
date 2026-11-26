/* Navigasi antar panel (tab) dan inisialisasi. */
(function (KT) {
  'use strict';
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role=tab]'));
  function show(i, focus) {
    tabs.forEach(function (t, j) {
      var on = i === j; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus();
    try { history.replaceState(null, '', '#panel-' + (i + 1)); } catch (e) {}
    window.scrollTo({ top: 0 });
  }
  function init() {
    KT.initPanel1(); KT.initPanel2(); KT.initPanel3(); KT.initPanel4();
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? (i + 1) % tabs.length : e.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -1;
        if (n >= 0) { e.preventDefault(); show(n, true); }
      });
    });
    function fromHash() { var m = /^#panel-([1-4])$/.exec(location.hash); if (m) show(+m[1] - 1); }
    fromHash(); window.addEventListener('hashchange', fromHash);
    var mq = window.matchMedia('(max-width: 640px)'), fn = function () { KT.relayout.forEach(function (f) { f(); }); };
    if (mq.addEventListener) mq.addEventListener('change', fn); else mq.addListener(fn);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window.KT);
