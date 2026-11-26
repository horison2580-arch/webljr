/* Mesin gambar kromosom (SVG). Dipakai oleh Panel 1, 2, dan 4. */
(function (KT) {
  'use strict';
  var f = function (n) { return (Math.round(n * 100) / 100).toString(); };

  // Satu kromatid: kapsul dengan penyempitan (konstriksi) di sentromer.
  // bL/bR = setengah lebar di sentromer sisi kiri/kanan. C = posisi y sentromer. k = panjang penyempitan.
  KT.chromatidPath = function (cx, a, bL, bR, T, B, C, k) {
    C = Math.min(Math.max(C, T + a + k + 1), B - a - k - 1);
    return 'M' + f(cx - a) + ',' + f(T + a) + ' A' + f(a) + ',' + f(a) + ' 0 0 1 ' + f(cx + a) + ',' + f(T + a) +
      ' L' + f(cx + a) + ',' + f(C - k) + ' C' + f(cx + a) + ',' + f(C - k * .4) + ' ' + f(cx + bR) + ',' + f(C - k * .4) + ' ' + f(cx + bR) + ',' + f(C) +
      ' C' + f(cx + bR) + ',' + f(C + k * .4) + ' ' + f(cx + a) + ',' + f(C + k * .4) + ' ' + f(cx + a) + ',' + f(C + k) +
      ' L' + f(cx + a) + ',' + f(B - a) + ' A' + f(a) + ',' + f(a) + ' 0 0 1 ' + f(cx - a) + ',' + f(B - a) +
      ' L' + f(cx - a) + ',' + f(C + k) + ' C' + f(cx - a) + ',' + f(C + k * .4) + ' ' + f(cx - bL) + ',' + f(C + k * .4) + ' ' + f(cx - bL) + ',' + f(C) +
      ' C' + f(cx - bL) + ',' + f(C - k * .4) + ' ' + f(cx - a) + ',' + f(C - k * .4) + ' ' + f(cx - a) + ',' + f(C - k) + ' Z';
  };
  // Kapsul polos (untuk kromosom telosentrik yang tidak punya lengan p).
  KT.capsulePath = function (cx, a, T, B) {
    return 'M' + f(cx - a) + ',' + f(T + a) + ' A' + f(a) + ',' + f(a) + ' 0 0 1 ' + f(cx + a) + ',' + f(T + a) +
      ' L' + f(cx + a) + ',' + f(B - a) + ' A' + f(a) + ',' + f(a) + ' 0 0 1 ' + f(cx - a) + ',' + f(B - a) + ' Z';
  };

  // Tinggi kromosom pada kariotipe, sebanding dengan ukuran DNA (Mbp).
  KT.heightOf = function (ch, scale) { return (20 + (ch.mbp / 249) * 68) * (scale || 1); };

  // Satu kromosom metafase pada kariotipe: dua kromatid saudara yang menempel.
  // o: {cx, T, h, pFrac, color, band (0-2), sat (bool), ghost (bool), extra (bool)}
  KT.homologSVG = function (o) {
    var a = o.a || 6.4, k = 4.2, B = o.T + o.h, C = o.T + o.h * o.pFrac, b = a * .55;
    var d = KT.chromatidPath(o.cx, a, b, b, o.T, B, C, k);
    var cls = 'hom' + (o.ghost ? ' ghost' : '') + (o.extra ? ' extra' : '');
    var s = '<g class="' + cls + '"' + (o.color ? ' style="--c:' + o.color + '"' : '') + '>';
    s += '<path class="body" d="' + d + '"/>';
    if (!o.ghost) {
      s += '<path class="bands" d="' + d + '" fill="url(#bands' + (o.band || 0) + ')"/>';
      var Cc = Math.min(Math.max(C, o.T + a + k + 1), B - a - k - 1);
      s += '<path class="seam" d="M' + f(o.cx) + ',' + f(o.T + a) + ' V' + f(Cc - k) + ' M' + f(o.cx) + ',' + f(Cc + k) + ' V' + f(B - a) + '"/>';
      if (o.sat) {
        s += '<path class="stalk" d="M' + f(o.cx) + ',' + f(o.T) + ' V' + f(o.T - 3.5) + '"/><circle class="sat" cx="' + f(o.cx) + '" cy="' + f(o.T - 6) + '" r="3"/>';
      }
    }
    return s + '</g>';
  };

  // Tata letak: posisi setiap sel (pasangan kromosom) pada kanvas SVG.
  KT.layout = function (mode) {
    var cells = [], labels = [], w, h, i;
    if (mode === 'narrow') {
      var cw = 88, rh = 134, ox = 4;
      for (i = 0; i < 23; i++) cells.push({ key: i < 22 ? String(i + 1) : 'sex', x: ox + (i % 4) * cw + cw / 2, y: Math.floor(i / 4) * rh + 8 });
      return { cells: cells, labels: [], w: 4 + 4 * cw, h: 6 * rh + 16, scale: .8, mode: mode };
    }
    var rows = [[['A', [1, 2, 3]], ['B', [4, 5]]], [['C', [6, 7, 8, 9, 10, 11, 12]]], [['D', [13, 14, 15]], ['E', [16, 17, 18]]],
                [['F', [19, 20]], ['G', [21, 22]], ['XY', ['sex']]]];
    var cw2 = 100, gap = 26, rh2 = 158; w = 780;
    rows.forEach(function (row, r) {
      var n = 0; row.forEach(function (g) { n += g[1].length; });
      var x = (w - (n * cw2 + (row.length - 1) * gap)) / 2, y = r * rh2 + 6;
      row.forEach(function (g) {
        var x0 = x;
        g[1].forEach(function (k) { cells.push({ key: String(k), x: x + cw2 / 2, y: y + 24 }); x += cw2; });
        labels.push({ text: g[0] === 'XY' ? 'Gonosom' : 'Grup ' + g[0], x1: x0 + 6, x2: x - 6, y: y + 8, group: g[0] });
        x += gap;
      });
    });
    return { cells: cells, labels: labels, w: w, h: 4 * rh2 + 16, scale: 1, mode: mode };
  };

  // Daftar kromosom pada satu sel kariotipe. cfg.counts: {21:3}; cfg.sex: ['X','Y']; cfg.extra: kunci sel yang punya salinan ekstra
  function cellChroms(key, cfg) {
    var out = [], i;
    if (key === 'sex') {
      var ghosts = cfg.sexGhost || 0;
      (cfg.sex || ['X', 'X']).forEach(function (s, idx) { out.push({ ch: KT.CHROMS[s], extra: cfg.sexExtra === idx }); });
      for (i = 0; i < ghosts; i++) out.push({ ch: KT.CHROMS.X, ghost: true });
      return out;
    }
    var n = (cfg.counts && cfg.counts[key] != null) ? cfg.counts[key] : 2;
    for (i = 0; i < n; i++) out.push({ ch: KT.CHROMS[key], extra: i >= 2 });
    return out;
  }
  KT.cellChroms = cellChroms;

  function colorFor(ch, by) {
    if (by === 'type') return KT.TYPE_COLOR[ch.type];
    return KT.GROUP_COLOR[ch.group];
  }

  // Bangun seluruh kariotipe sebagai satu SVG (viewBox tetap agar dua lapisan pada slider selalu sejajar).
  // cfg: {layout:'wide'|'narrow', colorBy, counts, sex, sexGhost, sexExtra, highlight:[keys], interactive, selected, caption, countTag}
  KT.karyotypeSVG = function (cfg) {
    var L = KT.layout(cfg.layout), s = L.scale, out = [];
    out.push('<svg class="karyo" viewBox="0 0 ' + L.w + ' ' + L.h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (cfg.caption || 'Kariotipe manusia') + '">');
    L.labels.forEach(function (lb) {
      var col = KT.GROUP_COLOR[lb.group] || '#5B6479';
      out.push('<g class="glabel" style="--c:' + col + '"><line x1="' + lb.x1 + '" x2="' + lb.x2 + '" y1="' + (lb.y + 4) + '" y2="' + (lb.y + 4) + '"/><text x="' + (lb.x1 + lb.x2) / 2 + '" y="' + (lb.y - 1) + '" text-anchor="middle">' + lb.text + '</text></g>');
    });
    L.cells.forEach(function (c) {
      var key = c.key, list = cellChroms(key, cfg), hl = (cfg.highlight || []).indexOf(key) >= 0, sel = cfg.selected === key;
      var cellW = L.mode === 'narrow' ? 84 : 96, cellH = L.mode === 'narrow' ? 130 : 148;
      var gx = list.length > 1 ? 22 : 0, startX = c.x - (list.length - 1) * gx / 2;
      var label = key === 'sex' ? (cfg.sexLabel || list.filter(function (q) { return !q.ghost; }).map(function (q) { return q.ch.name; }).join('')) : key;
      var inter = cfg.interactive;
      out.push('<g class="kcell' + (hl ? ' hl' : '') + (sel ? ' sel' : '') + '" data-key="' + key + '"' +
        (inter ? ' tabindex="0" role="button" aria-pressed="' + (sel ? 'true' : 'false') + '" aria-label="' + (key === 'sex' ? 'Pasangan ke-23, gonosom ' + label : 'Pasangan kromosom ' + key) + '"' : '') + '>');
      out.push('<rect class="cellbg" x="' + f(c.x - cellW / 2) + '" y="' + f(c.y - 14) + '" width="' + cellW + '" height="' + cellH + '" rx="10"/>');
      list.forEach(function (q, i) {
        var h = KT.heightOf(q.ch, s), by = cfg.colorBy || 'group';
        out.push(KT.homologSVG({ cx: startX + i * gx, T: c.y + 4, h: h, pFrac: KT.TYPES[q.ch.type].pFrac, a: 3.2 * (s < 1 ? .95 : 1) * 2,
          color: q.extra ? '#E11D48' : colorFor(q.ch, by), band: (parseInt(q.ch.key, 10) || 1) % 3, sat: q.ch.satelit, ghost: q.ghost, extra: q.extra }));
      });
      var ly = c.y + (L.mode === 'narrow' ? 96 : 114);
      out.push('<text class="knum" x="' + f(c.x) + '" y="' + f(ly) + '" text-anchor="middle">' + label + '</text>');
      if (cfg.countTag && hl) out.push('<text class="ktag" x="' + f(c.x) + '" y="' + f(ly + 13) + '" text-anchor="middle">' + cfg.countTag + '</text>');
      out.push('</g>');
    });
    out.push('</svg>');
    return out.join('');
  };

  KT.isNarrow = function () { return window.matchMedia('(max-width: 640px)').matches; };
})(window.KT);
