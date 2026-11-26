/* Panel 4: komparator before-after kariotipe normal vs kelainan, dengan slider dan tombol. */
(function (KT) {
  'use strict';
  KT.relayout = KT.relayout || [];
  var $ = function (s) { return document.querySelector(s); };
  var state = { syn: 'down', sex: 'XX', pos: 50 }, tween = null;
  var DISORDERS = KT.SYNDROMES.filter(function (s) { return s.id !== 'normal'; });
  function cur() { return KT.SYNDROMES.filter(function (s) { return s.id === state.syn; })[0]; }

  function configs() {
    var syn = cur(), layout = KT.isNarrow() ? 'narrow' : 'wide', sx = state.sex;
    var normalSex = syn.sexNormal || sx.split(''), base = { layout: layout, colorBy: 'group' };
    var before = Object.assign({}, base, { sex: normalSex, counts: {}, caption: 'Kariotipe normal' });
    var after = Object.assign({}, base, { sex: normalSex, counts: {}, caption: 'Kariotipe normal' });
    if (syn.id === 'normal') return { before: before, after: after };
    before.highlight = [syn.highlight]; after.highlight = [syn.highlight];
    after.caption = 'Kariotipe ' + syn.nama;
    if (syn.counts && Object.keys(syn.counts).length) { after.counts = syn.counts; before.countTag = '2 salinan'; after.countTag = '3 salinan'; after.sex = sx.split(''); before.sex = sx.split(''); }
    else if (syn.id === 'turner') { after.sex = ['X']; after.sexGhost = 1; before.countTag = '2 kromosom X'; after.countTag = 'hanya 1 X'; }
    else if (syn.id === 'klinefelter') { after.sex = ['X', 'X', 'Y']; after.sexExtra = 1; before.countTag = 'XY'; after.countTag = 'XXY'; }
    return { before: before, after: after };
  }
  function normalLabel() { var s = cur(); return '46, ' + (s.sexNormal ? s.sexNormal.join('') : state.sex); }

  function renderCompare() {
    var c = configs(), syn = cur();
    var right = syn.id === 'normal' ? 'Normal · ' + normalLabel() : syn.nama + ' · ' + syn.fx(syn.sexCase ? '' : state.sex);
    $('#cmp').innerHTML = '<div class="layer before">' + KT.karyotypeSVG(c.before) + '</div><div class="layer after" aria-hidden="false">' + KT.karyotypeSVG(c.after) + '</div>' +
      '<div class="handle" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(state.pos) + '" aria-valuetext="" aria-label="Pembatas: sisi kiri kariotipe normal, sisi kanan kariotipe penderita"></div>' +
      '<span class="ctag l">Normal · ' + normalLabel() + '</span><span class="ctag r">' + right + '</span>';
    setPos(state.pos);
  }

  function setPos(p) {
    p = Math.max(0, Math.min(100, p)); state.pos = p;
    var cmp = $('#cmp'); cmp.style.setProperty('--pos', p + '%');
    var h = cmp.querySelector('.handle'); if (h) { h.setAttribute('aria-valuenow', Math.round(p));
      h.setAttribute('aria-valuetext', p >= 99 ? 'Hanya kariotipe normal' : p <= 1 ? 'Hanya kariotipe penderita' : Math.round(p) + ' persen normal di kiri'); }
    var l = cmp.querySelector('.ctag.l'), r = cmp.querySelector('.ctag.r'); if (l) l.style.opacity = p < 14 ? 0 : 1; if (r) r.style.opacity = p > 86 ? 0 : 1;
    document.querySelectorAll('#mode4 button').forEach(function (b) { b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.pos - p) < 1)); });
  }
  function animateTo(t) {
    if (tween) cancelAnimationFrame(tween);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setPos(t); return; }
    var s = state.pos, t0 = performance.now();
    (function step(now) { var k = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - k, 3); setPos(s + (t - s) * e); if (k < 1) tween = requestAnimationFrame(step); })(t0);
  }

  function facts() {
    var s = cur(), fx = s.id === 'normal' ? s.formula : s.formula;
    var cells = [['Formula kariotipe', s.id === 'normal' ? s.formula : s.fx(state.sex) + (s.id === 'down' || s.id === 'edwards' ? '' : '')], ['Jumlah kromosom', s.jumlah], ['Lokasi kelainan', s.lokasi], ['Ciri fenotipe utama', s.fenotipe]];
    $('#facts4').innerHTML = '<h3 class="fh">' + s.nama + '</h3><div class="fg">' + cells.map(function (c) { return '<div class="card"><div class="k">' + c[0] + '</div><div class="v">' + c[1] + '</div></div>'; }).join('') + '</div>';
    void fx;
  }

  function matrix() {
    var h = '<thead><tr><th scope="col">Kondisi / Sindrom</th><th scope="col">Formula Kariotipe</th><th scope="col">Jumlah Kromosom</th><th scope="col">Lokasi Kelainan</th><th scope="col">Ciri Fenotipe Utama</th></tr></thead><tbody>';
    KT.SYNDROMES.forEach(function (s) {
      h += '<tr data-syn="' + s.id + '"' + (s.id === state.syn ? ' aria-current="true"' : '') + '><th scope="row" style="background:none;position:static"><button type="button" class="rowbtn" data-syn="' + s.id + '">' + s.nama + '</button></th><td>' + s.formula + '</td><td>' + s.jumlah + '</td><td>' + s.lokasi + '</td><td>' + s.fenotipe + '</td></tr>';
    });
    $('#matrix').innerHTML = $('#matrix').querySelector('caption').outerHTML + h + '</tbody>';
  }

  function controls() {
    var s = cur();
    $('#syn4').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.syn === state.syn)); });
    var fixed = !!s.sexNormal;
    $('#sex4').querySelectorAll('button').forEach(function (b) {
      b.disabled = fixed; b.setAttribute('aria-pressed', String(!fixed && b.dataset.sex === state.sex));
      b.title = fixed ? 'Jenis kelamin sudah ditentukan oleh kelainan ini' : '';
    });
  }

  function render() { controls(); renderCompare(); facts(); matrix(); }
  KT.relayout.push(render);
  function select(id) { state.syn = id; if (id === 'turner') state.sex = 'XX'; if (id === 'klinefelter') state.sex = 'XY'; render(); }

  KT.initPanel4 = function () {
    $('#syn4').innerHTML = DISORDERS.map(function (s) { return '<button type="button" data-syn="' + s.id + '" aria-pressed="false">' + s.nama + '</button>'; }).join('');
    $('#sex4').innerHTML = '<button type="button" data-sex="XX" aria-pressed="true">Perempuan (XX)</button><button type="button" data-sex="XY" aria-pressed="false">Laki-laki (XY)</button>';
    $('#syn4').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) select(b.dataset.syn); });
    $('#sex4').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && !b.disabled) { state.sex = b.dataset.sex; render(); } });
    $('#matrix').addEventListener('click', function (e) { var r = e.target.closest('tr[data-syn]'); if (r) select(r.dataset.syn); });
    $('#mode4').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) animateTo(+b.dataset.pos); });
    var cmp = $('#cmp'), drag = false;
    function fromEvent(e) { var r = cmp.getBoundingClientRect(); setPos(((e.clientX - r.left) / r.width) * 100); }
    cmp.addEventListener('pointerdown', function (e) { drag = true; if (tween) cancelAnimationFrame(tween); try { cmp.setPointerCapture(e.pointerId); } catch (x) {} fromEvent(e); });
    cmp.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    // Fokus diberikan saat tombol dilepas, setelah aksi bawaan mousedown selesai, agar keyboard tetap bekerja setelah klik.
    cmp.addEventListener('pointerup', function () { drag = false; var h = cmp.querySelector('.handle'); if (h) h.focus({ preventScroll: true }); });
    cmp.addEventListener('pointercancel', function () { drag = false; });
    cmp.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 }[e.key];
      if (e.key === 'Home') { e.preventDefault(); setPos(0); } else if (e.key === 'End') { e.preventDefault(); setPos(100); } else if (d) { e.preventDefault(); setPos(state.pos + d); }
    });
    render();
  };
})(window.KT);
