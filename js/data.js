/* Data biologis. Istilah, simbol, dan pengelompokan mengikuti dokumen spesifikasi. */
window.KT = window.KT || {};
(function (KT) {
  'use strict';

  // Warna dikelompokkan agar tetap terbaca tanpa bergantung pada warna saja (ada label teks di UI).
  KT.GROUP_COLOR = { A: '#4B3C9A', B: '#2C6FB7', C: '#158A8A', D: '#5B9A2E', E: '#C98A12', F: '#D4551E', G: '#9B3F8F' };
  KT.TYPE_COLOR = { meta: '#4B3C9A', sub: '#158A8A', acro: '#D4551E', telo: '#B5306E' };

  KT.GROUPS = {
    A: { range: '1–3', ket: 'Kromosom terbesar. Nomor 1 dan 3 metasentrik, nomor 2 submetasentrik.' },
    B: { range: '4–5', ket: 'Besar, submetasentrik.' },
    C: { range: '6–12 dan X', ket: 'Ukuran sedang, submetasentrik. Kromosom X dikelompokkan di sini.' },
    D: { range: '13–15', ket: 'Ukuran sedang, akrosentrik, lengan p membawa satelit.' },
    E: { range: '16–18', ket: 'Relatif kecil. Nomor 16 metasentrik; nomor 17 dan 18 submetasentrik.' },
    F: { range: '19–20', ket: 'Kecil, metasentrik.' },
    G: { range: '21–22 dan Y', ket: 'Paling kecil, akrosentrik. Nomor 21 dan 22 bersatelit; Y umumnya tanpa satelit.' }
  };

  // Empat tipe letak sentromer, sesuai dokumen. pFrac = proporsi lengan p terhadap panjang total (ilustrasi).
  KT.TYPES = {
    meta: { label: 'Metasentrik', rumus: 'p = q', desc: 'Sentromer tepat di tengah (p = q)', contoh: 'kromosom nomor 1, 3, 16, 19, dan 20', pFrac: 0.5 },
    sub:  { label: 'Submetasentrik', rumus: 'p < q', desc: 'Sentromer sedikit bergeser dari tengah (p < q)', contoh: 'kromosom nomor 2, 4–12, dan kromosom X', pFrac: 0.33 },
    acro: { label: 'Akrosentrik', rumus: 'p sangat pendek', desc: 'Sentromer dekat ujung (p sangat pendek, memiliki satelit)', contoh: 'kromosom nomor 13, 14, 15, 21, 22, dan kromosom Y', pFrac: 0.12,
            catatan: 'Satelit ada pada lengan p kromosom 13, 14, 15, 21, dan 22. Kromosom Y juga akrosentrik, tetapi umumnya tidak bersatelit.' },
    telo: { label: 'Telosentrik', rumus: 'tanpa lengan p', desc: 'Sentromer tepat di ujung kromosom', contoh: 'tidak ada pada manusia normal', pFrac: 0,
            catatan: 'Tipe ini tidak ditemukan pada manusia normal, melainkan pada spesies lain seperti mencit (Mus musculus).' }
  };

  // Ukuran DNA (juta pasang basa, Mbp) dari rakitan genom referensi manusia GRCh38, dibulatkan.
  var MBP = [248.96, 242.19, 198.30, 190.21, 181.54, 170.81, 159.35, 145.14, 138.39, 133.80, 135.09, 133.28,
             114.36, 107.04, 101.99, 90.34, 83.26, 80.37, 58.62, 64.44, 46.71, 50.82];
  var META = [1, 3, 16, 19, 20], ACRO = [13, 14, 15, 21, 22];
  function groupOf(n) { return n <= 3 ? 'A' : n <= 5 ? 'B' : n <= 12 ? 'C' : n <= 15 ? 'D' : n <= 18 ? 'E' : n <= 20 ? 'F' : 'G'; }

  KT.CHROMS = {};
  var ranked = MBP.map(function (s, i) { return { n: i + 1, s: s }; }).sort(function (a, b) { return b.s - a.s; });
  MBP.forEach(function (s, i) {
    var n = i + 1;
    KT.CHROMS[n] = {
      key: String(n), name: String(n), kind: 'autosom', mbp: s, group: groupOf(n),
      type: META.indexOf(n) >= 0 ? 'meta' : ACRO.indexOf(n) >= 0 ? 'acro' : 'sub',
      rank: ranked.findIndex(function (r) { return r.n === n; }) + 1,
      satelit: ACRO.indexOf(n) >= 0
    };
  });
  KT.CHROMS[1].catatan = 'Kromosom terbesar pada manusia.';
  KT.CHROMS[17].catatan = 'Submetasentrik, meski tidak termasuk daftar contoh pada dokumen.';
  KT.CHROMS[18].catatan = 'Trisomi 18 (47, XX, +18 atau 47, XY, +18) menyebabkan Sindrom Edwards. Submetasentrik.';
  KT.CHROMS[21].catatan = 'Trisomi 21 (47, XX, +21 atau 47, XY, +21) menyebabkan Sindrom Down. Berdasarkan jumlah DNA, nomor 21 justru kromosom manusia terkecil, sedikit lebih kecil dari nomor 22.';
  KT.CHROMS[22].catatan = 'Nomor 22 sedikit lebih besar dari nomor 21 berdasarkan jumlah DNA.';
  KT.CHROMS.X = { key: 'X', name: 'X', kind: 'gonosom', mbp: 156.04, group: 'C', type: 'sub', satelit: false,
    catatan: 'Hilangnya satu X (45, X) menyebabkan Sindrom Turner; satu X tambahan pada laki-laki (47, XXY) menyebabkan Sindrom Klinefelter.' };
  KT.CHROMS.Y = { key: 'Y', name: 'Y', kind: 'gonosom', mbp: 57.23, group: 'G', type: 'acro', satelit: false,
    catatan: 'Membawa gen penentu jenis kelamin laki-laki (SRY) pada lengan pendek (Yp).' };

  KT.fmtMbp = function (v) { return v.toFixed(2).replace('.', ','); };

  // Panel 4: matriks data kelainan kromosom (kata-kata mengikuti dokumen).
  KT.SYNDROMES = [
    { id: 'normal', nama: 'Normal (Laki-laki / Perempuan)', formula: '46, XY atau 46, XX', jumlah: '46 (2n)', lokasi: 'Tidak ada',
      fenotipe: 'Perkembangan fisik dan reproduksi normal' },
    { id: 'down', nama: 'Sindrom Down', formula: '47, XX, +21 atau 47, XY, +21', jumlah: '47 (2n+1)', lokasi: 'Trisomi pada autosom no. 21',
      fenotipe: 'Lipatan epikantus, hipotonia otot, keterlambatan kognitif', highlight: '21', counts: { 21: 3 }, sexFixed: null,
      fx: function (s) { return '47, ' + s + ', +21'; } },
    { id: 'edwards', nama: 'Sindrom Edwards', formula: '47, XX, +18 atau 47, XY, +18', jumlah: '47 (2n+1)', lokasi: 'Trisomi pada autosom no. 18',
      fenotipe: 'Mikrosefali, telinga letak rendah, kelainan jantung bawaan', highlight: '18', counts: { 18: 3 }, sexFixed: null,
      fx: function (s) { return '47, ' + s + ', +18'; } },
    { id: 'turner', nama: 'Sindrom Turner', formula: '45, X', jumlah: '45 (2n-1)', lokasi: 'Monosomi pada gonosom (hilang 1 X)',
      fenotipe: 'Perempuan bertubuh pendek, webbed neck, ovarium tidak berkembang', highlight: 'sex', counts: {},
      sexNormal: ['X', 'X'], sexCase: ['X'], fx: function () { return '45, X'; } },
    { id: 'klinefelter', nama: 'Sindrom Klinefelter', formula: '47, XXY', jumlah: '47 (2n+1)', lokasi: 'Trisomi pada gonosom (ekstra X)',
      fenotipe: 'Laki-laki bertubuh tinggi, ginekomastia, infertilitas', highlight: 'sex', counts: {},
      sexNormal: ['X', 'Y'], sexCase: ['X', 'X', 'Y'], fx: function () { return '47, XXY'; } }
  ];

  // Panel 3: nasib gamet bila dibuahi gamet normal (n = 23) dari pasangan.
  KT.FERT = {
    '21': { label: 'kromosom 21',
      plus: [['47, XX, +21 atau 47, XY, +21', 'Trisomi 21: Sindrom Down']],
      minus: [['45, XX, -21 atau 45, XY, -21', 'Monosomi autosom 21: umumnya letal pada masa embrio']] },
    '18': { label: 'kromosom 18',
      plus: [['47, XX, +18 atau 47, XY, +18', 'Trisomi 18: Sindrom Edwards']],
      minus: [['45, XX, -18 atau 45, XY, -18', 'Monosomi autosom 18: umumnya letal pada masa embrio']] },
    'X': { label: 'kromosom X (gamet dari ibu)',
      plus: [['47, XXY (bila bertemu sperma Y)', 'Sindrom Klinefelter'], ['47, XXX (bila bertemu sperma X)', 'Trisomi X (triple X)']],
      minus: [['45, X (bila bertemu sperma X)', 'Sindrom Turner'], ['45, Y (bila bertemu sperma Y)', 'Tanpa kromosom X: tidak bertahan']] }
  };
})(window.KT);
