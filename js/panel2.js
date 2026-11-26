/* Panel 2: anatomi kromosom metafase dan pembanding 4 tipe letak sentromer. */
(function (KT) {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var state = { type: 'meta', part: null };
  var BODY = '#5B49B0';

  var PARTS = [
    { id: 'kromatid', nama: 'Kromatid saudara', teks: 'Dua salinan identik DNA hasil replikasi pada fase S (sister chromatids). Keduanya menempel di sentromer dan baru berpisah saat anafase mitosis atau anafase II meiosis.' },
    { id: 'sentromer', nama: 'Sentromer', teks: 'Daerah penyempitan primer tempat kedua kromatid saudara bertaut. Letaknya membagi kromosom menjadi lengan p dan q dan menentukan tipe kromosom.' },
    { id: 'kinetokor', nama: 'Kinetokor', teks: 'Kompleks protein pada sentromer, satu untuk setiap kromatid. Mikrotubulus gelendong melekat di sini sehingga kromosom dapat ditarik ke kutub sel.' },
    { id: 'p', nama: 'Lengan pendek (p)', teks: 'Lengan yang lebih pendek, di atas sentromer. Huruf p berasal dari kata Prancis petit (kecil).' },
    { id: 'q', nama: 'Lengan panjang (q)', teks: 'Lengan yang lebih panjang, di bawah sentromer. Huruf q mengikuti p dalam abjad.' },
    { id: 'telomer', nama: 'Telomer', teks: 'Ujung kromosom berupa DNA berulang bersama protein. Telomer melindungi ujung kromosom dari kerusakan dan dari bergabung dengan kromosom lain.' }
  ];

  // Menggambar satu kromosom metafase. Mengembalikan potongan SVG per bagian.
  function build(cx, a, T, h, type) {
    var pf = KT.TYPES[type].pFrac, B = T + h, k = a * .7, bo = a * .55, xl = cx - a, xr = cx + a, C, d1, d2;
    if (pf === 0) { C = T + a + 8; d1 = KT.capsulePath(xl, a, T, B); d2 = KT.capsulePath(xr, a, T, B); }
    else {
      C = Math.min(Math.max(T + h * pf, T + a + k + 1), B - a - k - 1);
      d1 = KT.chromatidPath(xl, a, bo, a, T, B, C, k); d2 = KT.chromatidPath(xr, a, a, bo, T, B, C, k);
    }
    var o = { C: C, B: B, T: T, xl: xl, xr: xr, a: a };
    var sat = type === 'acro' ? [xl, xr].map(function (x) {
      return '<path d="M' + x + ',' + T + ' V' + (T - a * .55) + '" stroke="' + BODY + '" stroke-width="3" fill="none"/><circle class="sat2" cx="' + x + '" cy="' + (T - a * .55 - a * .75) + '" r="' + (a * .75) + '"/>';
    }).join('') : '';
    o.kromatid = [d1, d2].map(function (d) { return '<path class="chromatid" d="' + d + '" fill="' + BODY + '"/><path d="' + d + '" fill="url(#bands0)"/>'; }).join('') + sat;
    o.sentromer = '<circle class="dot" cx="' + cx + '" cy="' + C + '" r="' + a * .16 + '"/><ellipse class="ring" cx="' + cx + '" cy="' + C + '" rx="' + (a * 2.3) + '" ry="' + (a * .75) + '"/>';
    o.kinetokor = '<rect class="kin" x="' + (cx - a - bo - 4) + '" y="' + (C - a * .5) + '" width="8" height="' + a + '" rx="3"/><rect class="kin" x="' + (cx + a + bo - 4) + '" y="' + (C - a * .5) + '" width="8" height="' + a + '" rx="3"/>';
    var tl = function (x, yTop) { return 'M' + (x - a) + ',' + (yTop + a + 4) + ' L' + (x - a) + ',' + (yTop + a) + ' A' + a + ',' + a + ' 0 0 1 ' + (x + a) + ',' + (yTop + a) + ' L' + (x + a) + ',' + (yTop + a + 4) + ' Z'; };
    var bl = function (x) { return 'M' + (x + a) + ',' + (B - a - 4) + ' L' + (x + a) + ',' + (B - a) + ' A' + a + ',' + a + ' 0 0 1 ' + (x - a) + ',' + (B - a) + ' L' + (x - a) + ',' + (B - a - 4) + ' Z'; };
    o.telomer = [tl(xl, T), tl(xr, T), bl(xl), bl(xr)].map(function (d) { return '<path class="telo" d="' + d + '"/>'; }).join('');
    return o;
  }
  KT.buildChromosome = build;

  function lead(x1, y1, x2, y2) { return '<path class="lead" d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '"/><circle cx="' + x2 + '" cy="' + y2 + '" r="2.5" fill="#566079"/>'; }
  function txt(x, y, t, anchor) { return '<text class="lbl" x="' + x + '" y="' + (y + 4) + '" text-anchor="' + (anchor || 'start') + '">' + t + '</text>'; }
  function grp(id, inner, base) { return '<g class="part' + (base ? ' base' : '') + (state.part === id ? ' on' : '') + '" data-part="' + id + '">' + inner + '</g>'; }

  function single() {
    var cx = 300, a = 21, T = 64, h = 360, o = build(cx, a, T, h, state.type), pf = KT.TYPES[state.type].pFrac, bx = cx + 2 * a + 120;
    var s = '<svg class="anat" viewBox="0 0 620 480" role="img" aria-label="Kromosom metafase tipe ' + KT.TYPES[state.type].label + '"' + (state.part ? ' data-sel="' + state.part + '"' : '') + '>';
    s += grp('q', '<rect class="arm" x="' + (cx - 2 * a - 12) + '" y="' + o.C + '" width="' + (4 * a + 24) + '" height="' + (o.B - o.C) + '" rx="12"/>' +
      '<path class="tick" d="M' + (bx - 6) + ',' + (o.C + 3) + ' H' + bx + ' V' + o.B + ' H' + (bx - 6) + '"/>' + txt(bx + 10, (o.C + o.B) / 2, 'Lengan panjang (q)'));
    if (pf > 0) s += grp('p', '<rect class="arm" x="' + (cx - 2 * a - 12) + '" y="' + (o.T - 4) + '" width="' + (4 * a + 24) + '" height="' + (o.C - o.T + 4) + '" rx="12"/>' +
      '<path class="tick" d="M' + (bx - 6) + ',' + o.T + ' H' + bx + ' V' + (o.C - 3) + ' H' + (bx - 6) + '"/>' + txt(bx + 10, (o.T + o.C) / 2, 'Lengan pendek (p)'));
    else s += grp('p', txt(bx - 6, o.T + 6, 'Lengan p: tidak ada'));
    s += grp('kromatid', o.kromatid + lead(150, o.C + (o.B - o.C) * .5, o.xl - 4, o.C + (o.B - o.C) * .5) + txt(12, o.C + (o.B - o.C) * .5, 'Kromatid saudara'), true);
    s += grp('sentromer', o.sentromer + lead(cx + 2 * a + 16, o.C, cx + 4, o.C) + txt(cx + 2 * a + 22, o.C, 'Sentromer'));
    s += grp('kinetokor', o.kinetokor + lead(112, o.C, o.xl - a * .55 - 4, o.C) + txt(12, o.C, 'Kinetokor'));
    s += grp('telomer', o.telomer + lead(100, o.T + 8, o.xl - 8, o.T + 8) + lead(100, o.B - 8, o.xl - 8, o.B - 8) + txt(12, o.T + 8, 'Telomer') + txt(12, o.B - 8, 'Telomer'));
    if (state.type === 'acro') s += '<g>' + lead(cx + 2 * a + 70, o.T - 22, o.xr + a * .75, o.T - 22) + txt(cx + 2 * a + 76, o.T - 22, 'Satelit') + '</g>';
    s += '<text class="smalllbl" x="310" y="472" text-anchor="middle">Skema satu kromosom metafase (gambar tidak berskala)</text></svg>';
    return s;
  }

  function allTypes() {
    var s = '<svg class="anat" viewBox="0 0 760 420" role="img" aria-label="Perbandingan empat tipe kromosom berdasarkan letak sentromer">', i = 0;
    ['meta', 'sub', 'acro', 'telo'].forEach(function (t) {
      var cx = 95 + i * 190, o = build(cx, 14, 80, 240, t), ty = KT.TYPES[t];
      s += '<g class="part">' + o.kromatid + o.sentromer.replace('class="ring"', 'class="ring" style="stroke:#E11D48"') + o.kinetokor + o.telomer + '</g>';
      s += '<path d="M' + (cx - 44) + ',' + o.C + ' H' + (cx + 44) + '" stroke="#E11D48" stroke-width="1.2" stroke-dasharray="4 3"/>';
      if (ty.pFrac > 0) s += '<text class="lbl" x="' + (cx + 40) + '" y="' + ((o.T + o.C) / 2 + 4) + '">p</text>';
      s += '<text class="lbl" x="' + (cx + 40) + '" y="' + ((o.C + o.B) / 2 + 4) + '">q</text>';
      s += '<text class="lbl" x="' + cx + '" y="352" text-anchor="middle" font-size="15" style="font-weight:700">' + ty.label + '</text>';
      s += '<text class="smalllbl" x="' + cx + '" y="372" text-anchor="middle">' + ty.rumus + '</text>';
      i++;
    });
    return s + '</svg>';
  }

  function typeInfo() {
    var el = $('#typeinfo');
    if (state.type === 'all') {
      el.innerHTML = '<h4>Perbandingan empat tipe</h4><ul class="rlist">' + ['meta', 'sub', 'acro', 'telo'].map(function (t) {
        var ty = KT.TYPES[t]; return '<li><strong style="color:' + KT.TYPE_COLOR[t] + '">' + ty.label + '</strong>' + ty.desc + '.<br><small>Contoh: ' + ty.contoh + '.</small></li>'; }).join('') + '</ul>' +
        '<p class="note warn">' + KT.TYPES.telo.catatan + '</p>';
      return;
    }
    var ty = KT.TYPES[state.type];
    el.innerHTML = '<h4>Tipe ' + ty.label + '</h4><p>' + ty.desc + '.</p><p><b>Contoh:</b> ' + ty.contoh + '.</p>' +
      (ty.catatan ? '<p class="note' + (state.type === 'telo' ? ' warn' : '') + '">' + ty.catatan + '</p>' : '');
  }
  function partInfo() {
    var p = PARTS.filter(function (x) { return x.id === state.part; })[0];
    $('#partinfo').innerHTML = p ? '<h4>' + p.nama + '</h4><p>' + p.teks + '</p>' : '<p class="sub" style="color:var(--muted)">Pilih satu bagian untuk menyorotnya pada gambar.</p>';
  }

  function render() {
    $('#anat').innerHTML = state.type === 'all' ? allTypes() : single();
    $('#types2').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.type === state.type)); });
    $('#parts2').style.display = state.type === 'all' ? 'none' : '';
    $('#partinfo').style.display = state.type === 'all' ? 'none' : '';
    $('#parts2').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.part === state.part)); });
    typeInfo(); partInfo();
  }

  KT.initPanel2 = function () {
    $('#types2').innerHTML = ['meta', 'sub', 'acro', 'telo'].map(function (t) { return '<button type="button" data-type="' + t + '" aria-pressed="false">' + KT.TYPES[t].label + '</button>'; }).join('') +
      '<button type="button" data-type="all" aria-pressed="false">Bandingkan keempatnya</button>';
    $('#parts2').innerHTML = PARTS.map(function (p) { return '<button type="button" data-part="' + p.id + '" aria-pressed="false">' + p.nama + '</button>'; }).join('');
    $('#types2').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.type = b.dataset.type; render(); });
    $('#parts2').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.part = state.part === b.dataset.part ? null : b.dataset.part; render(); });
    $('#anat').addEventListener('click', function (e) { var g = e.target.closest('.part[data-part]'); if (!g) return; var id = g.dataset.part; state.part = state.part === id ? null : id; render(); });
    render();
  };
})(window.KT);
