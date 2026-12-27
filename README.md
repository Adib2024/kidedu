# 🐼 Ilmora

Platform pembelajaran kanak-kanak Prasekolah hingga Darjah 6 (BM/English) — **belajar sambil bermain** — dengan zon khas untuk ibu.
Web app statik (PWA) tanpa build step: HTML + CSS + JavaScript ES modules. Boleh dipasang ke skrin utama telefon.

## Kandungan

### 🎒 Sekolah Tahun 1–6 (173 bab ikut topik KSSR)

| Subjek | Bab | Contoh |
|---|---|---|
| 🧮 Matematik | 45 | nombor & nilai tempat, operasi, pecahan, perpuluhan, peratus, wang, masa (jam SVG), ukuran, bentuk, koordinat, statistik — termasuk 🎧 dengar nombor |
| 📝 Bahasa Melayu | 46 | imbuhan, penjodoh bilangan, kata sendi/hubung, simpulan bahasa, peribahasa, ejaan, 🎧 dengar & pilih / eja / ayat, petikan pemahaman bertahap |
| 🔤 English | 46 | vocabulary, tenses, plurals, prepositions, comparatives, 🎧 listen & choose / spell / sentences, levelled reading passages |
| 🔬 Sains | 36 | pancaindera, haiwan, tumbuhan, magnet, gigi, kelas makanan, asid & alkali, sistem suria, litar elektrik, keadaan jirim, mikroorganisma, daya, kelajuan, pemuliharaan |

Setiap bab ada 3 peringkat (Latihan dengan bantuan, ⏱️ Cabaran Masa, ⚔️ Lawan Bos), 6 jenis soalan (aneka pilihan, betul/salah, taip jawapan, isi tempat kosong, susun, padankan) + soalan dengar (suara peranti; versi bertulis untuk cetakan / peranti tanpa suara), Ulang Kaji Pintar (Leitner), Cabaran Harian dan lembaran latihan boleh cetak dengan skema. **Belajar daripada kesilapan:** setiap jawapan salah diberi sebab (peraturan tatabahasa, maksud perkataan, ayat bukti dalam petikan, fakta Sains yang betul) dan Matematik menunjukkan **langkah demi langkah** (bentuk lazim dengan bawa/pinjam, bahagi panjang, pecahan, peratus, purata…). **Latihan menyesuaikan tahap** (🌱 Mudah · 🌿 Sederhana · 🌳 Mencabar): 2 betul berturut-turut → lebih mencabar, salah → lebih mudah. **Kedai Pipi** — tukar bintang dengan aksesori Pipi Panda (kosmetik sahaja). **Laporan Sekolah** untuk ibu bapa: bab dikuasai, ketepatan, masa belajar, bab yang perlu bantuan.

**Latihan Pintar Pipi** (`#/sekolah/pintar`, `js/school/smart.js`) — pusingan 10 soalan yang dirancang daripada data anak sendiri: soalan ulang kaji yang tiba masanya, bab yang lemah (< 70 % betul), bab seterusnya bagi setiap subjek dan bab lama yang perlu disegarkan; tahap mula ikut ketepatan 14 hari lepas. Halaman ini menerangkan *kenapa* setiap soalan dipilih. Dashboard ibu bapa ada kad **Profil pembelajaran** (ketepatan setiap subjek, rentak saat/soalan, masa paling aktif, trend mingguan) — semuanya data sebenar. **Kepelbagaian soalan:** bank tambahan dalam `js/school/bank-more.js` dan `remix()` (soalan isi tempat kosong kadang-kadang ditanya sebagai betul/salah) — ujian unit memastikan setiap bab mempunyai cukup soalan berbeza.

Topik baharu: tambah penjana dalam `js/school/gen-*.js`, kemudian `node scripts/gen-school-seed.mjs <YYYYMMDDhhmmss_nama>.sql` untuk migrasi katalog baharu (jangan ubah migrasi yang sudah dijalankan).

### Prasekolah & Zon Ibu (70 topik)

| Seksyen | Topik | Apa yang berfungsi |
|---|---|---|
| 🎮 Games Online | 19 | 121 tahap dalam 7 kategori (Prasekolah, Minda & Logik, Arcade, Kreatif & Muzik, Matematik, Bahasa, Sains & Dunia). Kuiz: Bijak Sifir, Matematik 1 & 2, Buah, Warna, Cuaca, Learn English, Simpulan Bahasa, Kira Bersama, Bentuk & Saiz, Huruf & Bunyi, Dunia Haiwan, Corak Bijak. Interaktif (`js/arcade.js`): Ingat & Padan, Labirin Pipi, Sudoku Mini (satu penyelesaian), Balon Pantas (60 saat), Ikut Rentak (zilofon + main bebas), Puzzle Gelongsor. |
| 🗺️ Peta Kartun | 7 | Peta SVG berliku dengan stesen berkunci: membaca, objek tersembunyi (6 babak), duit Malaysia (syiling/wang kertas/baki), warna, matematik, jam & kalendar, sifir. |
| 📚 Buku Cerita | 11 | Cerita asli BM, baca automatik (TTS) dengan sorotan perkataan, swipe, pengajaran + kuiz kefahaman. |
| 🖍️ Pensel Warna Digital | 8 | Surih nombor/huruf/perkataan dengan **semakan automatik** (liputan & ketepatan → bintang), mewarna ikut nombor (disemak), arahan bentuk-warna, lukis bebas dengan cop, galeri. |
| 🖨️ Worksheet | 7 | Lembaran A4 dijana tanpa had: warna ikut nombor, kira & lukis, bentuk, surih perkataan (termasuk perkataan sendiri), colour the objects, meet the letter, latihan matematik + skema jawapan. |
| 💖 Games Ibu | 8 | Jurnal emosi + corak 7/30 hari, Bahasa Cinta, Karakter Ibu, Gaya Keibubapaan, vision board, jurnal luahan, cabaran Glow Up 30 hari, semakan "Ibu Okay Ke?" + talian bantuan. |
| 📒 Planner | 8 | Harian, penjejak tabiat bulanan, rutin anak (beri ⭐), jurnal syukur, matlamat, mood/tidur bulanan, jadual mingguan anak, menu & senarai belanja (dengan jumlah RM). |
| 🎧 Tips Keibubapaan | 12 | Masa skrin, membaca bersama, tidur, tantrum, emosi, dwibahasa, keselamatan digital, rehat ibu — dengan pemain audio (TTS, kelajuan, sorotan). |

Juga: **Cuba Terus** tanpa daftar (data dalam peranti; *Simpan ke akaun* memindahkannya), butang **Pasang Ilmora** (PWA), akaun ibu/bapa, **berbilang profil anak**, bintang → 30 pelekat + 10 lencana, laporan kemajuan (boleh cetak), tetapan bunyi/suara, mod luar talian (service worker).

## Dua mod: Anak & Ibu Bapa

- **Mod Anak** — tema langit & laut; laman utama bermula dengan **Peta Pulau** (Pulau Nombor, Kata, Cerita, Arena Kuiz, Permainan, Sains) dilukis dalam SVG (`js/art.js`) bersama Pipi Panda & watak kawan. Navigasi besar *Utama · Main · Belajar · Ganjaran · Saya* (bar bawah di telefon/tablet, rel sisi di desktop). Navigasi disembunyikan semasa bermain (mod fokus). Tiada pautan luar, iklan atau pembelian. Bab Sekolah dan tahap games dipaparkan sebagai **laluan pasir berliku** (`js/trail.js`); skrin main mendapat latar pulau masing-masing. **Ganjaran** = Pulau Harta Karun (kemajuan ke pelekat seterusnya, kemajuan sebenar setiap lencana) dan sambutan pingat apabila lencana baharu diperoleh (`js/celebrate.js`) — hanya untuk usaha sebenar, tiada hadiah rawak.
- **Mod Ibu Bapa** (`#/ibubapa`, butang 🔒 Ibu Bapa) — di belakang soalan dewasa; papan pemuka neutral dengan sidebar (menu lipat di telefon): Ringkasan, Laporan (mingguan/bulanan + CSV), Profil Anak, Kawalan, Zon Ibu, Akaun.
- Semua angka papan pemuka dikira daripada percubaan & kemajuan yang benar-benar direkod (`js/analytics.js`); masa belajar hanya daripada aktiviti yang mempunyai tempoh.
- **Had masa skrin** (`js/screentime.js`) — pilihan, mati secara lalai, per anak, dikira pada setiap peranti; amaran 5 minit sebelum tamat, skrin rehat, ibu bapa boleh tambah 15 minit selepas pengesahan. Had yang ditetapkan ibu bapa turut dihantar ke peranti anak yang disambung.
- **Peranti anak** (migrasi 0011–0012, Kawalan → 📱 Peranti anak) — anak guna telefon/tablet sendiri **tanpa emel & kata laluan ibu bapa**:
  - **Kod Keluarga** — kod 6 aksara (sah 10 minit, sekali guna); peranti kekal tersambung, semua anak boleh main.
  - **Nama keluarga + PIN** — PIN 4 nombor per anak; masuk di mana-mana peranti, hanya profil anak itu. 5 kali salah → dikunci 15 minit; cubaan berulang dari satu sumber disekat.
  - Peranti anak hanya ada Mod Anak (tiada laporan, tetapan, Zon Ibu). Ia tidak memegang sesi Supabase — hanya token rawak (pelayan simpan hash SHA-256) yang disemak oleh fungsi `device_*` setiap kali, dan hanya data anak (kemajuan, Ulang Kaji, Kedai Pipi, lukisan) boleh dibaca/ditulis. Ibu bapa boleh lihat senarai peranti & putuskan bila-bila masa.
  - Kod Keluarga juga dipaparkan sebagai **kod QR** (pengekod sendiri `js/qr.js`, tiada library) — imbas dengan kamera peranti anak.
- **Simpan offline** (Supabase): jika tiada internet, aktiviti yang selesai disimpan dalam peranti (`ppl_outbox:*`) dan dihantar sendiri bila sambungan kembali; app juga boleh dibuka tanpa internet dengan salinan terakhir (`ppl_snap:*`).
- **Masa skrin semua peranti** (migrasi 0013): setiap peranti menghantar masa skrinnya sendiri (`screen-use:<anak>:<peranti>`); laporan ibu bapa menjumlahkan semuanya.
- **Statistik admin** (`admin_stats()`, halaman /admin): bilangan keluarga, anak, peranti & aktiviti sehari — tiada nama, emel atau jawapan.
- **Supabase tidak dijeda**: `.github/workflows/keep-alive.yml` membaca satu baris katalog setiap 3 hari (percuma, kunci awam sahaja).
- **Bacaan soalan** mati secara lalai (butang 🔊 sentiasa ada; soalan *dengar* tetap dimainkan). Anak boleh hidupkan di halaman **Saya → Bunyi & suara**.

## Jalankan secara lokal

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Tanpa konfigurasi, app berjalan dalam **Mod Demo**: akaun & data disimpan dalam pelayar (localStorage). Sesuai untuk cuba/demo.

## Sambung Supabase (data sebenar merentas peranti)

1. Cipta projek Supabase (projek dev semasa: `playora-dev`, rantau Singapura).
2. Jalankan migrasi **mengikut turutan** dalam `supabase/migrations/` (SQL Editor, atau `supabase db push`).
   Semuanya idempoten dan **tiada `DROP`/padam data** — selamat dijalankan semula.
   | Fail | Isi |
   |---|---|
   | `…0001_baseline` | anak, kemajuan, data kunci/nilai, maklum balas + RLS |
   | `…0002_learning_platform` | profil, admin, katalog aktiviti + audit, `learning_attempts`, RPC `record_attempt` (skor disahkan pelayan), `child_stats`, kegemaran, matlamat mingguan, had 10 anak |
   | `…0003_seed_activities` | 36 keluarga aktiviti asal |
   | `…0010_games_more` | 10 games baharu (dijana: `node scripts/gen-activities-seed.mjs <fail-baharu.sql>`; sentiasa tulis fail BAHARU) |
   | `…0004_feedback_hardening` | maklum balas: tulis sahaja melalui API |
   | `…0005_advisor_fixes` | pembetulan advisor Supabase (fungsi pencetus tidak boleh dipanggil, indeks FK) |
   | `…0006_delete_account` | RPC `delete_my_account()` — ibu/bapa padam akaun sendiri; semua data keluarga dipadam secara cascade |
   | `…0007_sekolah` | kategori `sekolah`, katalog bab Tahun 1–6, `children.grade` |
   | `…0008_sekolah_sains` | katalog Sains + bab dengar/bacaan baharu (tambahan sahaja) |
   | `…0009_trial_import` | RPC `import_trial_attempts()` — pindah kemajuan **Cuba Terus** ke akaun baharu sekali sahaja (setiap jawapan dinilai semula); `record_attempt` kini pembalut nipis `attempt_core` |
3. **Authentication → URL Configuration**: *Site URL* = alamat app (cth. `https://adib2024.github.io/kidedu/`), dan tambah URL yang sama dalam *Redirect URLs* (pengesahan emel & reset kata laluan).
4. Beri peranan admin (tiada laluan API untuk ini — sengaja):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'emel-anda@contoh.com';
   ```
5. Uji RLS pada projek sebenar: tampal `tests/db/live-smoke.sql` dalam SQL Editor. Ia berjalan dalam satu transaksi yang **digulung balik** — tiada data ujian tertinggal.

**Bagaimana kemajuan dilindungi:** klien tidak boleh menulis jadual `progress`/`learning_attempts` secara terus. Setiap keputusan dihantar ke `record_attempt()` yang menyemak pemilikan anak, aktiviti diterbitkan, tahap sah, had skor, **mengira semula skor daripada log jawapan**, mengira bintang & XP sendiri (XP hanya untuk bintang *baharu*; 5 XP penyertaan untuk 30 percubaan pertama sehari) dan mengehadkan kadar (5 s / aktiviti, 40 percubaan / 10 minit). Had: aktiviti surih/mewarna dinilai di peranti (kanvas), jadi bintangnya (0–3) diterima seadanya dalam had tersebut.

## Log masuk dengan Google (pilihan, percuma)

Butang **Teruskan dengan Google** (Log Masuk & Daftar) muncul sendiri apabila penyedia Google dihidupkan di Supabase (`/auth/v1/settings`); tiada perubahan kod diperlukan.

1. [Google Cloud Console](https://console.cloud.google.com/) → projek baharu `ilmora` (tiada Billing diperlukan).
2. *Google Auth Platform / OAuth consent screen* → **External** → nama app `Ilmora`, emel sokongan, logo (pilihan) → *Publish app*.
3. *Clients / Credentials → Create OAuth client ID* → **Web application** → *Authorized redirect URIs*: `https://menmgnescedqpqomdzrq.supabase.co/auth/v1/callback`.
4. Salin **Client ID** & **Client secret** → Supabase → *Authentication → Sign In / Providers → Google* → hidupkan, tampal, *Save*. (Secret hanya disimpan dalam Supabase — jangan letak dalam repo.)
5. Supabase → *Authentication → URL Configuration* → *Redirect URLs*: `https://adib2024.github.io/kidedu/` dan `https://ilmora-my.pages.dev/`.

## Deploy (GitHub Pages)

Workflow `.github/workflows/deploy.yml` menjalankan semakan + ujian unit + ujian pangkalan data, kemudian membina `_site` (`scripts/build-site.mjs`) dan deploy.

Sekali sahaja:
1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. Nilai Supabase (awam) untuk projek `playora-dev` sudah ditetapkan sebagai lalai dalam `.github/workflows/deploy.yml`. Untuk projek lain, tetapkan `SUPABASE_URL` dan `SUPABASE_PUBLISHABLE_KEY` dalam **Settings → Secrets and variables → Actions → Variables** (atau Secrets) — ia mengatasi nilai lalai.
3. Push ke cawangan, atau jalankan workflow secara manual (Actions → Deploy to GitHub Pages → Run workflow).

`build-site.mjs` **menolak** kunci `sb_secret_…` atau JWT selain `anon`, jadi kunci rahsia tidak boleh terdedah secara tidak sengaja.

**Rollback:** Actions → pilih larian deploy terdahulu yang berjaya → *Re-run jobs* (atau `git revert` commit bermasalah dan push). Migrasi pangkalan data hanya menambah objek; jika perlu berpatah balik, nyahterbit aktiviti melalui halaman admin atau tulis migrasi pembetulan baharu — jangan sunting migrasi yang telah digunakan.

## Deploy (Cloudflare Pages — percuma)

**Sekarang:** <https://ilmora-my.pages.dev> ialah projek Pages `ilmora-my` (akaun Cloudflare pemilik) yang mengandungi satu `_worker.js` kecil: ia menghidangkan laman GitHub Pages di atas (yang dibina & diuji setiap push), jadi ia sentiasa terkini tanpa token. Supabase → *Authentication → URL Configuration*: tambah `https://ilmora-my.pages.dev` dalam *Redirect URLs*.

**Pilihan (deploy terus):** workflow yang sama turut menyiarkan `_site` ke Cloudflare Pages apabila dua *repository secret* ditetapkan (tanpa secret, langkah ini dilangkau):

1. Cloudflare → **My Profile → API Tokens → Create Token** → templat **Edit Cloudflare Workers** *atau* token khusus dengan kebenaran **Account → Cloudflare Pages → Edit** sahaja.
2. GitHub → **Settings → Secrets and variables → Actions → New repository secret**: `CLOUDFLARE_API_TOKEN` (token tadi) dan `CLOUDFLARE_ACCOUNT_ID` (Cloudflare dashboard → Workers & Pages → *Account ID* di sebelah kanan).
3. Push (atau *Actions → Run workflow*). Projek `ilmora` dicipta secara automatik; tukar nama dengan *repository variable* `CF_PAGES_PROJECT` jika `ilmora` sudah diambil.
4. Supabase → **Authentication → URL Configuration**: tetapkan *Site URL* `https://ilmora.pages.dev` dan tambah URL yang sama dalam *Redirect URLs* (pautan sahkan emel & reset kata laluan).

Token hanya digunakan dalam GitHub Actions — tidak pernah dihantar ke pelayar. Plan percuma Cloudflare Pages tidak memerlukan kad kredit untuk laman statik ini.

## Suara semula jadi (Google Cloud Text-to-Speech)

Suara peranti (Web Speech) selalunya berbunyi seperti robot, terutama apabila telefon tiada suara Bahasa Melayu. Ilmora boleh memainkan **rakaman suara neural** untuk ~5,000 ayat tetap (cerita, tips, perkataan & ayat dengar, nombor, bank soalan). Ayat tanpa rakaman (cth. soalan tambah rawak) masih guna suara peranti.

1. [Google Cloud Console](https://console.cloud.google.com/) → cipta projek (cth. `ilmora`) → aktifkan **Billing** (diperlukan walaupun dalam kuota percuma).
2. *APIs & Services → Library* → aktifkan **Cloud Text-to-Speech API**.
3. *APIs & Services → Credentials → Create credentials → API key* → *Edit* → **API restrictions: Cloud Text-to-Speech API sahaja**.
4. GitHub repo → *Settings → Secrets and variables → Actions → New repository secret*: `GOOGLE_TTS_API_KEY` = kunci tadi. (Jangan sesekali letak kunci ini dalam `config.js` atau kod pelayar.)
5. *Actions → Deploy to GitHub Pages → Run workflow*. Larian pertama menjana ~5,000 klip (~173k aksara — dalam kuota percuma WaveNet ~1 juta aksara/bulan; semak harga terkini). Klip disimpan dalam cache Actions, jadi deploy seterusnya hanya menjana ayat baharu.

**Tanpa Google Cloud — rakam dengan Gemini (AI Studio, percuma):** ikut [`docs/audio-gemini/README.md`](docs/audio-gemini/README.md). 25 kumpulan skrip (507 baris: pujian Pipi, soalan dengar, buku cerita) + arahan gaya suara; muat naik rakaman ke `audio-src/gemini/`, kemudian `node scripts/import-gemini-audio.mjs audio-src/gemini/*.wav` memotongnya pada jeda kepada `audio/<kunci>.mp3`.

Suara: `ms-MY-Wavenet-A` (perempuan) & `en-US-Neural2-F` (perempuan). Tukar melalui *Variables* `TTS_VOICE_MS` / `TTS_VOICE_EN`. Senarai ayat penuh: `npm run audio:dry -- --csv skrip-audio.csv`. Jana secara lokal: `GOOGLE_TTS_API_KEY=… npm run audio`.

## Ujian & semakan

Tiada dependency npm (Node 20+; E2E perlukan Chrome/Chromium; ujian DB perlukan binari PostgreSQL).

```bash
npm run check      # sintaks, import, fail luar talian, CSP, imbasan rahsia ("build")
npm test           # ujian unit: penjana soalan, storan, auth, ganjaran/XP, misi, cadangan
npm run test:db    # migrasi + 36 semakan RLS/RPC (dibenarkan & ditolak) pada PostgreSQL sementara
npm run test:e2e   # 32 senario E2E Chromium, termasuk mod Supabase (pelayan tiruan meniru peraturan SQL)
npm run verify     # semua di atas
```

## Keselamatan & privasi

- **RLS Supabase** pada setiap jadual: ibu/bapa hanya membaca/menulis data sendiri; kemajuan hanya melalui `record_attempt()`; admin dalam jadual yang tidak boleh ditulis melalui API; perubahan kandungan diaudit.
- **CSP** dalam `index.html`: skrip hanya dari domain sendiri, API hanya ke `*.supabase.co`, tiada pengendali inline.
- Semua teks pengguna dipaparkan selepas diloloskan (`esc()`) atau melalui `textContent`.
- Data anak yang disimpan: **nama panggilan, umur (pilihan), avatar & kemajuan** sahaja.
- Mod Demo: kata laluan disimpan sebagai hash PBKDF2 bergaram, dalam pelayar itu sahaja.
- Kunci *anon/publishable* Supabase memang untuk frontend; **jangan sekali-kali** letak kunci `service_role` dalam `config.js`.

## Struktur

```
index.html, config.js, manifest.webmanifest, sw.js
css/style.css            — design system
js/main.js               — router, shell, auth, hub (+carian), anak, ganjaran, laporan, tetapan, 404
js/feedback.js           — borang maklum balas penguji (db artifact claude.ai / Supabase)
js/store.js              — lapisan data: Mod Demo (localStorage) / Supabase REST
js/engine.js             — enjin kuiz, keputusan, memory, objek tersembunyi
js/data/*                — kosa kata, penjana soalan, games (games.js + games-more.js), peta, buku, gambar, tips
js/arcade.js             — enjin games interaktif: labirin, sudoku, balon pantas, ikut rentak, puzzle gelongsor
js/pages/kids.js         — Mod Anak: Perjalanan Belajar & profil "Saya"
js/pages/parent.js       — Mod Ibu Bapa: Ringkasan & Kawalan
js/analytics.js          — metrik ibu bapa (fungsi tulen atas data sebenar)
js/screentime.js         — had masa skrin pilihan (peranti ini)
js/labels.js, js/badges.js — nama aktiviti & lencana dikongsi
scripts/poster.mjs       — jana poster promosi (marketing/poster.html + PNG 1080×1350) daripada angka katalog sebenar
js/pages/*               — setiap seksyen
js/progression.js        — XP/tahap, misi, matlamat mingguan, titik lemah, cadangan (fungsi tulen)
js/school/*              — Sekolah: kurikulum, penjana soalan (gen-math/bm/en/sains), langkah penyelesaian (steps.js), pemain pusingan + tahap menyesuaikan, ulang kaji, laporan
js/shop.js               — Kedai Pipi (aksesori maskot dibeli dengan bintang)
js/voice.js, js/voicekey.js — suara semula jadi: main klip MP3, sandaran suara peranti
scripts/gen-audio.mjs, scripts/tts-texts.mjs — senarai ayat & penjana klip Google TTS
supabase/migrations/     — migrasi berversi (tanpa DROP, idempoten)
scripts/check.mjs        — semakan statik ("build")
scripts/build-site.mjs   — bina _site untuk deploy (config.js dari pembolehubah persekitaran)
scripts/gen-activities-seed.mjs, scripts/activity-catalog.mjs — benih katalog aktiviti
tests/unit, tests/db, tests/e2e — ujian
```

## Nota

- Bacaan suara guna Web Speech API pelayar; kualiti suara BM bergantung pada peranti (Android/Chrome biasanya ada suara Bahasa Melayu/Indonesia).
- Pembayaran/premium & affiliate **tidak dilaksanakan** (keputusan produk). Untuk menambahnya kelak: gateway (cth: ToyyibPay/Billplz) + webhook pelayan (Supabase Edge Function) yang mengesahkan bayaran sebelum memberi hak akses — jangan sekali-kali bergantung pada mesej "berjaya" di pihak klien.
- Kunci `localStorage` bermula dengan `ppl_` (warisan nama lama) sengaja dikekalkan supaya data pengguna sedia ada tidak hilang.
