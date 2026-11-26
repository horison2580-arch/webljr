/* Panel 1: peta kariotipe manusia normal (2n = 46) dengan kartu informasi per pasangan. */
(function (KT) {
  'use strict';
  KT.relayout = KT.relayout || [];
  var state = { sex: 'XX', color: 'group', sel: null };
  var $ = function (s) { return document.querySelector(s); };

  // Gambar satu kromosom beserta label p dan q (dipakai pada kartu).
  KT.cardFigure = function (ch) {
    var h = KT.heightOf(ch, 1), T = 14, pf = KT.TYPES[ch.type].pFrac, C = T + h * pf, vbH = Math.round(T + h + 10);
    var col = KT.GROUP_COLOR[ch.group];
    var pLen = Math.max(C - T, 17), qLen = h - pLen;
    var svg = '<svg viewBox="0 0 64 ' + vbH + '" style="height:' + Math.round(vbH * 1.75) + 'px" role="img" aria-label="Kromosom ' + ch.name + '">' +
      KT.homologSVG({ cx: 22, T: T, h: h, pFrac: pf, color: col, band: (parseInt(ch.key, 10) || 1) % 3, sat: ch.satelit }) +
      '<text x="40" y="' + (T + pLen / 2 + 4) + '" class="pq" font-size="11" font-weight="700" fill="#566079">p</text>' +
      '<text x="40" y="' + (T + pLen + qLen / 2 + 4) + '" class="pq" font-size="11" font-weight="700" fill="#566079">q</text>' +
      '<path d="M32,' + (T + pLen) + ' h6" stroke="#E11D48" stroke-width="1.5"/></svg>';
    return '<figure>' + svg + '<figcaption>' + ch.name + '</figcaption></figure>';
  };

  function sizeText(ch) {
    var t = '≈ ' + KT.fmtMbp(ch.mbp) + ' Mbp (juta pasang basa)';
    if (ch.kind === 'autosom') {
      t += '<br><small>Peringkat ' + ch.rank + ' dari 22 autosom' + (ch.rank === 1 ? ' (terbesar)' : ch.rank === 22 ? ' (terkecil)' : '') + '</small>';
    } else if (ch.key === 'X') t += '<br><small>Di antara ukuran kromosom nomor 7 dan 8</small>';
    else t += '<br><small>Di antara ukuran kromosom nomor 19 dan 22</small>';
    return t;
  }
  function block(ch) {
    var ty = KT.TYPES[ch.type], g = KT.GROUPS[ch.group];
    var s = '<dl><dt>Ukuran</dt><dd>' + sizeText(ch) + '</dd>' +
      '<dt>Kelompok Denver</dt><dd><span class="pill" style="--c:' + KT.GROUP_COLOR[ch.group] + '">Grup ' + ch.group + '</span> <small>(' + g.range + ')</small><br><small>' + g.ket + '</small></dd>' +
      '<dt>Letak sentromer</dt><dd><span class="pill" style="--c:' + KT.TYPE_COLOR[ch.type] + '">' + ty.label + '</span><br>' + ty.desc + '</dd>' +
      '<dt>Satelit</dt><dd>' + (ch.satelit ? 'Ada, pada lengan p' : 'Tidak ada') + '</dd></dl>';
    if (ch.catatan) s += '<p class="note">' + ch.catatan + '</p>';
    return s;
  }

  function card() {
    var el = $('#card1'), k = state.sel;
    if (!k) {
      el.innerHTML = '<h3>Kartu informasi</h3><p class="sub">Belum ada pasangan dipilih.</p>' +
        '<p>Klik salah satu pasangan pada peta, misalnya <b>21</b> atau pasangan <b>gonosom</b> di pojok kanan bawah.</p>' +
        '<p class="note">Manusia normal punya <b>46 kromosom</b> (2n = 46), yaitu 22 pasang autosom ditambah 1 pasang gonosom (XX pada perempuan, XY pada laki-laki).</p>';
      return;
    }
    if (k === 'sex') {
      var uniq = state.sex === 'XX' ? ['X'] : ['X', 'Y'];
      el.innerHTML = '<div class="big">23</div><h3>Pasangan ke-23: gonosom ' + state.sex + '</h3><p class="sub">Penentu jenis kelamin · ' + (state.sex === 'XX' ? 'dua kromosom X' : 'satu X dan satu Y') + '</p>' +
        '<div class="cardviz">' + state.sex.split('').map(function (c) { return KT.cardFigure(KT.CHROMS[c]); }).join('') + '</div>' +
        uniq.map(function (c) { return '<h4>Kromosom ' + c + '</h4>' + block(KT.CHROMS[c]); }).join('');
      return;
    }
    var ch = KT.CHROMS[k];
    el.innerHTML = '<div class="big">' + k + '</div><h3>Pasangan kromosom ' + k + '</h3><p class="sub">Autosom · dua kromosom homolog</p>' +
      '<div class="cardviz">' + KT.cardFigure(ch) + KT.cardFigure(ch) + '</div>' + block(ch);
  }

  function legend() {
    var el = $('#legend1'), h = '';
    if (state.color === 'group') {
      Object.keys(KT.GROUP_COLOR).forEach(function (g) { h += '<li><i style="--c:' + KT.GROUP_COLOR[g] + '"></i>Grup ' + g + ' (' + KT.GROUPS[g].range + ')</li>'; });
    } else {
      ['meta', 'sub', 'acro'].forEach(function (t) { h += '<li><i style="--c:' + KT.TYPE_COLOR[t] + '"></i>' + KT.TYPES[t].label + ' (' + KT.TYPES[t].rumus + ')</li>'; });
      h += '<li>Telosentrik tidak ditemukan pada manusia normal</li>';
    }
    el.innerHTML = h;
  }

  function render() {
    $('#k1').innerHTML = KT.karyotypeSVG({ layout: KT.isNarrow() ? 'narrow' : 'wide', colorBy: state.color, sex: state.sex.split(''),
      interactive: true, selected: state.sel, caption: 'Kariotipe manusia normal 46, ' + state.sex });
    legend(); card();
  }
  KT.relayout.push(render);

  KT.initPanel1 = function () {
    var root = $('#panel-1');
    $('#k1').addEventListener('click', function (e) {
      var c = e.target.closest('.kcell'); if (!c) return;
      state.sel = c.dataset.key; render();
      var again = $('#k1 .kcell.sel'); if (again) again.focus({ preventScroll: true });
    });
    $('#k1').addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('kcell')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    });
    root.querySelectorAll('[data-sex]').forEach(function (b) {
      b.addEventListener('click', function () { state.sex = b.dataset.sex;
        root.querySelectorAll('[data-sex]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); render(); });
    });
    root.querySelectorAll('[data-color]').forEach(function (b) {
      b.addEventListener('click', function () { state.color = b.dataset.color;
        root.querySelectorAll('[data-color]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); render(); });
    });
    render();
  };
})(window.KT);
