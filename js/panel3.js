/* Panel 3: animasi nondisjunction. Satu pasang kromosom homolog diamati; 22 pasang lain dianggap berpisah normal. */
(function (KT) {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var NS = 'http://www.w3.org/2000/svg';
  var C1 = '#4B3C9A', C2 = '#0F7C7C';
  var STAGES = ['Metafase I', 'Anafase I', 'Telofase I', 'Anafase II', 'Gamet'];
  var GAM = [[250, 100], [250, 300], [630, 100], [630, 300]];

  function X(x, y) { return [{ x: x, y: y, r: -12 }, { x: x, y: y, r: 12 }]; }   // kromosom 2 kromatid (bentuk X)
  function R(x, y) { return { x: x, y: y, r: 0 }; }                              // kromatid tunggal
  function cat() { var o = []; for (var i = 0; i < arguments.length; i++) o = o.concat(arguments[i]); return o; }
  // Urutan: [a1, b1, a2, b2] = kromatid homolog 1 (a1, b1) dan homolog 2 (a2, b2)
  var P0 = cat(X(440, 150), X(440, 250)), P1 = cat(X(300, 200), X(580, 200)), P2 = cat(X(250, 200), X(630, 200));
  var SC = {
    normal: { nama: 'Normal Meiosis', copies: [1, 1, 1, 1],
      pos: [P0, P1, P2, [R(250, 115), R(250, 285), R(630, 115), R(630, 285)], [R(250, 100), R(250, 300), R(630, 100), R(630, 300)]],
      judul: ['Metafase I', 'Anafase I', 'Telofase I', 'Anafase II', 'Terbentuk 4 gamet haploid'],
      teks: ['Sepasang kromosom homolog, masing-masing terdiri atas 2 kromatid saudara, berjejer di bidang ekuator sel.',
        'Kromosom homolog berpisah dan bergerak ke kutub yang berlawanan. Kromatid saudara masih menempel.',
        'Terbentuk 2 sel anak. Masing-masing membawa satu kromosom homolog (masih berkromatid ganda).',
        'Kromatid saudara berpisah dan bergerak ke kutub yang berlawanan pada kedua sel.',
        'Menghasilkan 4 gamet haploid normal (n = 23).'], warn: {} },
    ndj1: { nama: 'Nondisjunction Meiosis I', copies: [2, 2, 0, 0],
      pos: [P0, cat(X(235, 200), X(305, 200)), cat(X(215, 200), X(285, 200)),
        [R(215, 115), R(215, 285), R(285, 115), R(285, 285)], [R(215, 100), R(215, 300), R(285, 100), R(285, 300)]],
      judul: ['Metafase I', 'Anafase I: homolog gagal berpisah', 'Telofase I', 'Anafase II', 'Terbentuk 4 gamet abnormal'],
      teks: ['Sepasang kromosom homolog berjejer di bidang ekuator sel.',
        'Kromosom homolog gagal memisah: keduanya tertarik ke kutub yang sama.',
        'Satu sel anak membawa kedua homolog, sel anak yang lain tidak membawa satu pun.',
        'Anafase II berjalan normal, tetapi sel kiri sudah membawa pasangan homolog lengkap sehingga kedua hasilnya membawa dua kromosom.',
        'Menghasilkan 2 gamet (n+1 = 24) dan 2 gamet (n-1 = 22). Tidak ada gamet normal.'],
      warn: { 1: { x: 270, y: 200, rx: 82, ry: 46, t: 'Homolog tidak berpisah' }, 2: { x: 250, y: 200, rx: 82, ry: 46, t: 'Homolog tidak berpisah' } } },
    ndj2: { nama: 'Nondisjunction Meiosis II', copies: [1, 1, 2, 0],
      pos: [P0, P1, P2, cat([R(250, 115), R(250, 285)], X(630, 115)), [R(250, 100), R(250, 300), R(615, 100), R(645, 100)]],
      judul: ['Metafase I', 'Anafase I', 'Telofase I', 'Anafase II: kromatid gagal berpisah', 'Terbentuk 4 gamet'],
      teks: ['Sepasang kromosom homolog berjejer di bidang ekuator sel.',
        'Meiosis I normal: kromosom homolog berpisah ke kutub yang berlawanan.',
        'Terbentuk 2 sel anak dengan satu homolog masing-masing. Sampai di sini semuanya normal.',
        'Pada sel kanan, kromatid saudara gagal memisah dan tertarik ke kutub yang sama. Sel kiri berpisah normal.',
        'Menghasilkan 2 gamet normal (n = 23), 1 gamet (n+1 = 24), dan 1 gamet (n-1 = 22).'],
      warn: { 3: { x: 630, y: 115, rx: 40, ry: 46, t: 'Kromatid tidak berpisah' }, 4: { x: 630, y: 100, rx: 50, ry: 37, t: 'Kromatid tidak berpisah' } } }
  };
  var CELLS = [
    { id: 'c0', cx: 440, cy: 200, rx: 330, ry: 175, st: [0] }, { id: 'c1', cx: 440, cy: 200, rx: 400, ry: 150, st: [1] },
    { id: 'c2a', cx: 250, cy: 200, rx: 185, ry: 170, st: [2, 3] }, { id: 'c2b', cx: 630, cy: 200, rx: 185, ry: 170, st: [2, 3] }
  ].concat(GAM.map(function (g, i) { return { id: 'g' + i, cx: g[0], cy: g[1], rx: 165, ry: 85, st: [4], gam: i }; }));

  var state = { sc: 'normal', st: 0, chr: '21', timer: null };
  var els = {};
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function typeOf(c) { return c === 1 ? 'n' : c === 2 ? 'p' : 'm'; }
  function label(c) { return c === 1 ? 'n = 23' : c === 2 ? 'n+1 = 24' : 'n-1 = 22'; }

  function build() {
    var svg = $('#sim3'); els.cells = {};
    var gC = mk('g', {}, svg);
    CELLS.forEach(function (c) { els.cells[c.id] = mk('ellipse', { class: 'cell fade', cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry }, gC); });
    els.eq = mk('line', { class: 'eq fade', x1: 440, x2: 440, y1: 40, y2: 360 }, svg);
    els.chm = [C1, C1, C2, C2].map(function (col, i) {
      var g = mk('g', { class: 'chm', 'data-id': ['a1', 'b1', 'a2', 'b2'][i] }, svg);
      mk('rect', { x: -4.6, y: -25, width: 9.2, height: 50, rx: 4.6, fill: col, stroke: 'rgba(10,10,30,.45)', 'stroke-width': 1 }, g);
      mk('circle', { class: 'kdot', r: 3 }, g);
      return g;
    });
    els.warn = mk('g', { class: 'fade' }, svg);
    els.wr = mk('ellipse', { class: 'warnring' }, els.warn); els.wt = mk('text', { class: 'warntxt', 'text-anchor': 'middle' }, els.warn);
    els.gt = GAM.map(function (g) {
      var t = mk('g', { class: 'fade' }, svg);
      mk('text', { class: 'gtxt', x: g[0], y: g[1] + 54, 'text-anchor': 'middle' }, t);
      mk('text', { class: 'stxt', x: g[0], y: g[1] + 70, 'text-anchor': 'middle' }, t);
      return t;
    });
  }

  function apply() {
    var sc = SC[state.sc], st = state.st, pos = sc.pos[st];
    CELLS.forEach(function (c) {
      var e = els.cells[c.id], on = c.st.indexOf(st) >= 0;
      e.style.opacity = on ? 1 : 0;
      var cls = 'cell fade'; if (c.gam != null && on) cls += ' ' + typeOf(sc.copies[c.gam]); e.setAttribute('class', cls);
    });
    els.eq.style.opacity = st === 0 ? 1 : 0;
    els.chm.forEach(function (g, i) { var p = pos[i]; g.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + p.r + 'deg) scale(1.3)'; });
    var w = sc.warn[st];
    els.warn.style.opacity = w ? 1 : 0;
    if (w) { els.wr.setAttribute('cx', w.x); els.wr.setAttribute('cy', w.y); els.wr.setAttribute('rx', w.rx); els.wr.setAttribute('ry', w.ry);
      els.wt.setAttribute('x', w.x); els.wt.setAttribute('y', w.y - w.ry - 7); els.wt.textContent = w.t; }
    els.gt.forEach(function (g, i) {
      var c = sc.copies[i], t = g.querySelectorAll('text');
      g.style.opacity = st === 4 ? 1 : 0;
      t[0].textContent = label(c); t[0].setAttribute('fill', c === 1 ? '#0F7C7C' : c === 2 ? '#B26A00' : '#E11D48');
      t[1].textContent = '22 + ' + c + ' kromosom';
    });
    $('#sim3-title').textContent = 'Simulasi ' + sc.nama + ', tahap ' + STAGES[st];
    chrome();
  }

  function chrome() {
    var sc = SC[state.sc], st = state.st;
    $('#stepper3').innerHTML = STAGES.map(function (n, i) {
      return '<li class="' + (i === st ? 'on' : i < st ? 'done' : '') + (i === 1 || i === 3 ? ' key' : '') + '"' + (i === st ? ' aria-current="step"' : '') + '><button type="button" data-st="' + i + '">' + n + '</button></li>'; }).join('');
    $('#cap3').innerHTML = '<div class="cap-title">' + sc.judul[st] + '</div><p>' + sc.teks[st] + '</p>' +
      '<div class="legend3"><span><i style="--c:' + C1 + '"></i>Homolog 1 (kromosom ' + state.chr + ')</span><span><i style="--c:' + C2 + '"></i>Homolog 2 (kromosom ' + state.chr + ')</span></div>' +
      '<p class="stxt" style="color:var(--muted);font-size:.85rem;margin-top:10px">Hanya satu pasang yang digambarkan. Jumlah kromosom gamet = 22 kromosom lain + salinan kromosom yang diamati.</p>';
    $('#prev3').disabled = st === 0; $('#next3').disabled = st === 4;
    $('#play3').textContent = state.timer ? 'Jeda' : (st === 4 ? 'Putar ulang' : 'Putar');
    $('#scen3').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sc === state.sc)); });
    $('#chr3').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.chr === state.chr)); });
    result();
  }

  function result() {
    var sc = SC[state.sc], el = $('#res3');
    if (state.st < 4) { el.innerHTML = '<h3>Hasil akhir</h3><p class="sub" style="color:var(--muted)">Lanjutkan sampai tahap Gamet untuk melihat jumlah kromosom tiap gamet.</p>'; return; }
    var n = { 1: 0, 2: 0, 0: 0 }; sc.copies.forEach(function (c) { n[c]++; });
    var f = KT.FERT[state.chr], chips = '';
    if (n[1]) chips += '<span class="chip n">' + n[1] + ' gamet normal, n = 23</span>';
    if (n[2]) chips += '<span class="chip p">' + n[2] + ' gamet n+1 = 24</span>';
    if (n[0]) chips += '<span class="chip m">' + n[0] + ' gamet n-1 = 22</span>';
    var li = '';
    if (n[2]) li += '<li><strong>Gamet n+1 + gamet normal (n = 23) → zigot 47 kromosom (2n+1)</strong>' + f.plus.map(function (r) { return r[0] + ': ' + r[1]; }).join('<br>') + '</li>';
    if (n[0]) li += '<li><strong>Gamet n-1 + gamet normal (n = 23) → zigot 45 kromosom (2n-1)</strong>' + f.minus.map(function (r) { return r[0] + ': ' + r[1]; }).join('<br>') + '</li>';
    if (!li) li = '<li><strong>Gamet normal (n = 23) + gamet normal → zigot 46 kromosom (2n)</strong>Kariotipe normal: 46, XX atau 46, XY.</li>';
    el.innerHTML = '<h3>Hasil akhir: ' + sc.nama + '</h3><div class="chips">' + chips + '</div><ul class="rlist">' + li + '</ul>';
  }

  function go(st) { state.st = Math.max(0, Math.min(4, st)); apply(); }
  function stop() { if (state.timer) { clearInterval(state.timer); state.timer = null; } }
  function play() {
    if (state.timer) { stop(); chrome(); return; }
    if (state.st === 4) go(0);
    state.timer = setInterval(function () { if (state.st >= 4) { stop(); chrome(); return; } go(state.st + 1); if (state.st >= 4) { stop(); chrome(); } }, 2300);
    chrome();
  }

  // Untuk verifikasi: hitung salinan kromosom per gamet dari posisi gambar (bukan dari data "copies").
  KT.sim3 = { SC: SC, GAM: GAM, countByPosition: function (key) {
    var pos = SC[key].pos[4], out = [0, 0, 0, 0];
    pos.forEach(function (p) { var best = 0, bd = 1e9; GAM.forEach(function (g, i) { var d = Math.hypot(p.x - g[0], p.y - g[1]); if (d < bd) { bd = d; best = i; } }); out[best]++; });
    return out.map(function (n, i) { return n; }); }, go: go };

  KT.initPanel3 = function () {
    $('#scen3').innerHTML = Object.keys(SC).map(function (k) { return '<button type="button" data-sc="' + k + '" aria-pressed="false">' + SC[k].nama + '</button>'; }).join('');
    $('#chr3').innerHTML = ['21', '18', 'X'].map(function (k) { return '<button type="button" data-chr="' + k + '" aria-pressed="false">Kromosom ' + k + '</button>'; }).join('');
    build();
    $('#scen3').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.sc = b.dataset.sc; stop(); go(0); });
    $('#chr3').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.chr = b.dataset.chr; chrome(); });
    $('#stepper3').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; stop(); go(+b.dataset.st); });
    $('#prev3').addEventListener('click', function () { stop(); go(state.st - 1); });
    $('#next3').addEventListener('click', function () { stop(); go(state.st + 1); });
    $('#reset3').addEventListener('click', function () { stop(); go(0); });
    $('#play3').addEventListener('click', play);
    apply();
  };
})(window.KT);
