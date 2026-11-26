# Kariotipe Interaktif dan Simulator Nondisjunction

Alat peraga genetika dengan 4 panel interaktif (situs statis: HTML, CSS, dan JavaScript murni, tanpa proses build).

1. **Peta kariotipe manusia normal (2n = 46)**: klik tiap pasangan untuk melihat ukuran, kelompok Denver (A–G), dan letak sentromer.
2. **Anatomi dan klasifikasi bentuk kromosom**: kromatid saudara, sentromer, kinetokor, lengan p dan q, telomer, serta pembanding 4 tipe sentromer.
3. **Simulasi nondisjunction**: Normal Meiosis, Nondisjunction Meiosis I, dan Nondisjunction Meiosis II (Anafase I dan Anafase II).
4. **Komparator before-after**: slider kariotipe normal vs Sindrom Down, Edwards, Turner, atau Klinefelter, lengkap dengan matriks data.

## Deploy ke Vercel

**Lewat dashboard (paling mudah)**
1. Unggah folder ini ke repositori GitHub baru.
2. Di vercel.com pilih **Add New → Project**, impor repositori tersebut.
3. Biarkan **Framework Preset = Other**, kosongkan Build Command dan Output Directory, lalu klik **Deploy**.

**Lewat CLI**
```bash
npm i -g vercel
cd kariotipe-interaktif
vercel --prod
```
Saat ditanya, jawab bawaan (tanpa build command, direktori output `./`).

## Menjalankan lokal
```bash
npx serve .        # atau: python3 -m http.server 8080
```
