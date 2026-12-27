import { store } from "../store.js";
import { esc, uid, toast } from "../util.js";
import { SECTIONS } from "../sections.js";
import { GAMES } from "../data/games.js";
import { GAME_CATS } from "../data/games-more.js";
import { SUBJECTS, YEARS, topics } from "../school/curriculum.js";
import { BOOKS } from "../data/books.js";
import { mascot } from "../mascot.js";
import { buddy } from "../art.js";
import { installCard, bindInstall } from "../install.js";

/** Real numbers from the catalogue: the landing page never shows a figure the app does not have. */
export function landingStats() {
  const chapters = SUBJECTS.reduce((n, s) => n + YEARS.reduce((m, y) => m + topics(s.id, y).length, 0), 0);
  const levels = GAMES.reduce((n, g) => n + g.levels.length, 0);
  return { chapters, subjects: SUBJECTS.length, games: GAMES.length, levels, books: BOOKS.length, worksheets: SECTIONS.find((s) => s.key === "worksheet")?.count || 0 };
}

export function landing(el) {
  const logged = !!store.user;
  const S = landingStats();
  const cta = logged
    ? `<a class="btn big" href="#/app">Masuk ke App 🎈</a>`
    : `<button class="btn big sun" data-guest>▶️ Cuba Percuma Sekarang</button><a class="btn big glass" href="#/daftar">Daftar Akaun Ibu Bapa</a>`;
  const catCount = (k) => GAMES.filter((g) => g.cat === k).length;

  el.innerHTML = `
  <header class="topbar"><div class="wrap">
    <a class="brand" href="#/" aria-label="Ilmora"><span class="logo">🐼</span><span class="txt">Ilmora</span></a><span class="spacer"></span>
    <nav class="lp-nav" aria-label="Halaman"><a href="#ciri">Ciri</a><a href="#sekolah">Sekolah</a><a href="#games">Games</a><a href="#ibubapa">Ibu Bapa</a><a href="#soalan">Soalan</a></nav>
    ${logged ? `<a class="btn sm" href="#/app">Buka App</a>` : `<a class="btn sm ghost" href="#/masuk">Log Masuk</a>`}
  </div></header>
  <main class="lp2">
    <section class="lp2-hero"><div class="wrap lp2-hero-in">
      <div class="lp2-copy">
        <span class="lp2-pill">🇲🇾 Dibina untuk anak-anak Malaysia · BM & English</span>
        <h1>Anak belajar sambil bermain — dari <span class="hl">Prasekolah</span> hingga <span class="hl">Tahun 6</span>.</h1>
        <p class="lp2-lead">${S.chapters} bab ikut topik KSSR, ${S.games} games pendidikan dan laporan kemajuan untuk ibu bapa. Bila anak salah, Ilmora terangkan sebabnya, langkah demi langkah.</p>
        <div class="lp2-cta">${cta}</div>
        <p class="lp2-note">✅ Tiada kad kredit &nbsp; ✅ Tiada iklan &nbsp; ✅ Cuba terus tanpa daftar</p>
      </div>
      <div class="lp2-art" aria-hidden="true">
        <div class="lp2-sea"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><ellipse cx="200" cy="112" rx="190" ry="44" fill="#fde8b8" stroke="#e9c98f" stroke-width="3"/><ellipse cx="200" cy="104" rx="160" ry="30" fill="#86efac"/></svg></div>
        <div class="lp2-kids"><span class="k1">${buddy("girl", 96)}</span><span class="k2">${buddy("boy", 90)}</span></div>
        <div class="lp2-phone">
          <div class="ph-top">${mascot("cheer", 38, "", { outfit: null })}<b>Hai, Adik!</b><span class="star-pill">⭐ 128</span></div>
          <div class="ph-q"><small>🧠 Latihan Pintar Pipi · 🌿 Sederhana</small><b>486 + 237 = ?</b>
            <div class="ph-opts"><span>713</span><span class="ok">723 ✓</span><span>623</span><span>733</span></div>
            <div class="ph-why">💡 6 + 7 = 13, tulis 3 bawa 1 …</div></div>
          <div class="ph-row"><span style="--c:#dcfce7">🔢<b>Pulau Nombor</b></span><span style="--c:#fef9c3">📖<b>Pulau Kata</b></span><span style="--c:#e0e7ff">🎮<b>Pulau Main</b></span></div>
        </div>
        <span class="float f1">☁️</span><span class="float f2">⭐</span><span class="float f3">🏝️</span><span class="float f4">🏅</span>
      </div>
    </div>
    <div class="wrap"><div class="lp2-stats" aria-label="Kandungan Ilmora">
      <div><b>${S.chapters}</b><span>bab KSSR</span></div>
      <div><b>${S.subjects}</b><span>subjek: Mat · BM · English · Sains</span></div>
      <div><b>${S.games}</b><span>games · ${S.levels} tahap</span></div>
      <div><b>∞</b><span>soalan dijana baharu setiap kali</span></div>
    </div></div></section>

    <div class="wrap">
      <section id="ciri">
        <div class="lp2-head"><span class="kick">Bukan sekadar games</span><h2>Belajar betul-betul, bukan sekadar tekan-tekan</h2>
          <p>Kebanyakan app hanya memberi markah. Ilmora mengajar semasa anak bermain.</p></div>
        <div class="lp2-feat">
          ${[
            ["💡", "#fff1c9", "Penerangan bila salah", "Setiap jawapan salah disertakan sebab, contohnya ayat bukti daripada petikan atau fakta Sains yang betul."],
            ["🧮", "#ddf3ff", "Langkah demi langkah", "Matematik ditunjukkan cara kira lajur: tambah, tolak dengan pinjam, darab dan bahagi panjang."],
            ["🧠", "#dcfce7", "Latihan Pintar Pipi", "Pipi memilih soalan ikut data anak sendiri: bab yang lemah, ulang kaji yang tiba masanya dan bab seterusnya, dengan tahap 🌱 → 🌿 → 🌳 yang menyesuaikan."],
            ["🔁", "#fce7f3", "Ulang Kaji Pintar", "Soalan yang salah diulang semula pada hari 1, 3, 7 dan 14 supaya anak betul-betul ingat."],
            ["🎧", "#efe7ff", "Soalan bersuara", "Soalan boleh dibacakan dalam BM & English, sesuai untuk anak yang belum lancar membaca."],
            ["🏝️", "#e0f2fe", "Peta pulau & lencana", "Anak meneroka pulau demi pulau, mengikut laluan tahap dan mengumpul lencana. Soalan dijana baharu setiap kali, jadi tak boleh dihafal."],
          ].map(([e, c, t, d]) => `<article class="lp2-card" style="--c:${c}"><span class="ic">${e}</span><h3>${t}</h3><p>${d}</p></article>`).join("")}
        </div>
      </section>

      <section class="lp2-ages">
        <div class="lp2-head"><span class="kick">Membesar bersama anak</span><h2>Satu app, tiga peringkat</h2></div>
        <div class="lp2-age-grid">
          <article style="--a:#c2410c"><span class="badge">3–6 tahun</span><h3>🧸 Prasekolah</h3><ul><li>Kira, bentuk, huruf & bunyi</li><li>${S.books} buku cerita bersuara</li><li>Surih huruf & mewarna digital</li><li>Games ingatan, labirin & muzik</li></ul></article>
          <article style="--a:#d1137a"><span class="badge">Tahun 1–3</span><h3>🎒 Sekolah Rendah Tahap 1</h3><ul><li>Bab Matematik, BM, English & Sains</li><li>Soalan dengar & bergambar</li><li>Cabaran masa & lawan bos</li><li>Balon Pantas untuk sifir</li></ul></article>
          <article style="--a:#6d3fd9"><span class="badge">Tahun 4–6</span><h3>🏫 Sekolah Rendah Tahap 2</h3><ul><li>Pecahan, peratus, perpuluhan, statistik</li><li>Pemahaman petikan, peribahasa</li><li>Langkah demi langkah Matematik</li><li>Sudoku & teka-teki logik</li></ul></article>
        </div>
      </section>

      <section id="sekolah">
        <div class="lp2-head"><span class="kick">Sekolah Pipi</span><h2>${S.chapters} bab ikut topik KSSR, Tahun 1 hingga 6</h2>
          <p>Setiap bab ada 3 peringkat: Latihan, Cabaran Masa & Lawan Bos. Bab seterusnya dibuka apabila anak mendapat bintang.</p></div>
        <div class="lp2-subj">
          ${SUBJECTS.map((s) => {
            const n = YEARS.reduce((m, y) => m + topics(s.id, y).length, 0);
            const sample = YEARS.slice(0, 6).map((y) => topics(s.id, y)[1]?.title).filter(Boolean).slice(0, 3);
            return `<article style="--c:${s.color}"><span class="ic">${s.emoji}</span><h3>${esc(s.title)}</h3><b>${n} bab</b><p>${sample.map(esc).join(" · ")} …</p></article>`;
          }).join("")}
        </div>
      </section>

      <section id="games">
        <div class="lp2-head"><span class="kick">Games Online</span><h2>${S.games} games, ${S.levels} tahap, semuanya mendidik</h2>
          <p>Dari kuiz prasekolah hingga arcade pantas, teka-teki logik dan muzik. Anak membuka tahap demi tahap dan mengumpul bintang.</p></div>
        <div class="lp2-cats">
          ${GAME_CATS.filter(([k]) => k !== "semua" && catCount(k)).map(([k, label]) => `<span>${label} <b>${catCount(k)}</b></span>`).join("")}
        </div>
        <div class="lp2-games">
          ${GAMES.filter((g) => ["balon-pantas", "labirin-pipi", "ikut-rentak", "sudoku-mini", "kira-bersama", "corak-bijak", "bijak-sifir", "dunia-haiwan"].includes(g.id))
            .map((g) => `<div class="lp2-g" style="--c:${g.color}"><span>${g.emoji}</span><b>${esc(g.title)}</b><small>${esc(g.age)} thn · ${g.levels.length} tahap</small></div>`).join("")}
        </div>
      </section>

      <section id="ibubapa" class="lp2-parent">
        <div>
          <span class="kick">Untuk ibu bapa</span>
          <h2>Tahu apa anak belajar, bukan sekadar berapa lama dia main</h2>
          <ul class="lp2-ticks">
            <li><b>Laporan Sekolah:</b> bab yang dikuasai, bab yang lemah dan soalan yang sering salah</li>
            <li><b>Profil pembelajaran:</b> ketepatan setiap subjek, rentak menjawab, masa paling aktif & trend mingguan</li>
            <li><b>Mod Ibu Bapa berkunci:</b> dashboard berasingan, eksport CSV & had masa skrin (pilihan)</li>
            <li><b>Ramai anak, satu akaun:</b> profil & Darjah berasingan untuk setiap anak</li>
            <li><b>Zon Ibu:</b> planner, tips keibubapaan bersuara & semakan kesejahteraan ibu</li>
            <li><b>Lembaran cetak:</b> ${S.worksheets} jenis worksheet A4 tanpa had untuk latihan luar skrin</li>
            <li><b>Privasi dahulu:</b> hanya nama panggilan & umur, tiada iklan, tiada jualan data</li>
          </ul>
        </div>
        <div class="lp2-report" aria-hidden="true">
          <div class="rp-h">📊 Laporan Sekolah · Adik</div>
          ${[["Matematik", 82, "#3db6ff"], ["Bahasa Melayu", 74, "#ff4fa3"], ["English", 66, "#7ccf2e"], ["Sains", 58, "#ffb020"]].map(([t, p, c]) => `<div class="rp-row"><span>${t}</span><div class="rp-bar"><i style="width:${p}%;background:${c}"></i></div><b>${p}%</b></div>`).join("")}
          <div class="rp-tip">💡 Perlu ulang kaji: <b>Pecahan setara</b> · <b>Kata hubung</b></div>
          <small class="muted">Contoh paparan</small>
        </div>
      </section>

      <section>
        <div class="lp2-head"><span class="kick">Bandingkan</span><h2>Kenapa pilih Ilmora?</h2></div>
        <div class="lp2-compare" role="table" aria-label="Perbandingan">
          <div class="r h" role="row"><span role="columnheader"><span class="sr-only">Perkara</span></span><span role="columnheader">App games biasa</span><span role="columnheader" class="us">🐼 Ilmora</span></div>
          ${[
            ["Umur", "Biasanya 3–7 tahun", "Prasekolah hingga Tahun 6"],
            ["Ikut sukatan sekolah", "Jarang", `${S.chapters} bab KSSR, 4 subjek`],
            ["Terangkan bila salah", "✖", "✔ Sebab + langkah demi langkah"],
            ["Tahap ikut kemampuan anak", "✖", "✔ Menyesuaikan secara automatik"],
            ["Ulang kaji soalan yang salah", "✖", "✔ Ulang Kaji Pintar"],
            ["Latihan peribadi ikut data anak", "✖", "✔ Latihan Pintar Pipi"],
            ["Laporan untuk ibu bapa", "Masa bermain sahaja", "✔ Kekuatan & kelemahan setiap bab"],
            ["Iklan", "Selalunya ada", "✔ Tiada iklan"],
          ].map(([a, b, c]) => `<div class="r" role="row"><span role="cell">${a}</span><span role="cell">${b}</span><span role="cell" class="us">${c}</span></div>`).join("")}
        </div>
      </section>

      <section>
        <div class="lp2-head"><span class="kick">Mudah bermula</span><h2>Mula dalam 1 minit</h2></div>
        <ol class="lp2-steps">
          ${[["▶️", "Cuba terus", "Tekan “Cuba Percuma”. Tak perlu daftar pun."], ["🧒", "Tambah profil anak", "Nama panggilan & Darjah sahaja."], ["🏆", "Main, belajar, kumpul bintang", "Ibu bapa pantau melalui laporan."]]
            .map(([e, t, d], i) => `<li><span class="n">${i + 1}</span><span class="em">${e}</span><h3>${t}</h3><p>${d}</p></li>`).join("")}
        </ol>
      </section>

      <section class="lp2-price">
        <div class="lp2-head"><span class="kick">Harga</span><h2>Percuma sepenuhnya semasa beta</h2><p>Semua ciri dibuka. Tiada kad kredit. Kemajuan anak kekal dalam akaun anda.</p></div>
        <div class="price-card">
          <span class="tag">AKSES BETA</span>
          <div class="amt">RM0</div>
          <ul class="lp2-ticks"><li>${S.chapters} bab Sekolah Tahun 1–6</li><li>${S.games} games & ${S.books} buku cerita</li><li>Laporan ibu bapa & Ulang Kaji Pintar</li><li>Profil berasingan untuk setiap anak</li></ul>
          <div class="lp2-cta center-x">${logged ? `<a class="btn big" href="#/app">Masuk ke App 🎈</a>` : `<button class="btn big" data-guest>▶️ Cuba Percuma</button>`}</div>
        </div>
      </section>

      <section id="soalan">
        <div class="lp2-head"><h2>Soalan lazim</h2></div>
        <div class="faq">
          ${[
            ["Untuk umur berapa?", "Prasekolah (3–6 tahun) hingga Tahun 6. Tetapkan Darjah anak dalam profil dan Ilmora akan mencadangkan bab yang sesuai."],
            ["Adakah ia ikut silibus sekolah?", `Bahagian Sekolah disusun mengikut topik KSSR Matematik, Bahasa Melayu, English dan Sains Tahun 1–6 (${S.chapters} bab). Ilmora ialah bahan latihan tambahan, bukan pengganti guru.`],
            ["Perlu daftar untuk mencuba?", "Tidak. Tekan “Cuba Percuma” dan terus main. Jika suka, daftar akaun dan kemajuan percubaan boleh dipindahkan ke akaun."],
            ["Perlu internet?", "Selepas dibuka sekali, kebanyakan aktiviti boleh digunakan walaupun sambungan lemah. Untuk menyegerakkan data akaun, internet diperlukan."],
            ["Boleh guna di telefon & tablet?", "Boleh. Ilmora berfungsi dalam pelayar dan boleh dipasang ke skrin utama seperti app biasa (Android, iPhone, PC)."],
            ["Adakah data anak selamat?", "Kami hanya menyimpan nama panggilan, umur/Darjah (pilihan), avatar & kemajuan. Tiada iklan dan tiada perkongsian data. Baca <a href='#/privasi'>Polisi Privasi</a>."],
          ].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}
        </div>
      </section>

      <section class="lp2-final">
        <div class="mz">${mascot("cheer", 110, "bob", { outfit: null })}</div>
        <h2>Jom, beri anak permulaan terbaik hari ini!</h2>
        <p>Percuma semasa beta. Tiada kad kredit diperlukan.</p>
        <div class="lp2-cta center-x">${cta}</div>
        <div class="lp-install">${installCard()}</div>
      </section>
    </div>
  </main>
  <footer class="footer">🐼 <b>Ilmora</b> · Belajar sambil bermain · <a href="#/privasi">Polisi Privasi</a><br>© ${new Date().getFullYear()} · Dibina dengan 💖 untuk anak-anak Malaysia</footer>`;

  bindInstall(el);
  el.querySelectorAll(".lp-nav a").forEach((a) => (a.onclick = (e) => { e.preventDefault(); el.querySelector(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" }); }));
  el.querySelectorAll("[data-guest]").forEach((b) => (b.onclick = async () => {
    b.disabled = true;
    try {
      if (store.mode === "cloud") {
        await store.startTrial({ name: "Adik", age: 7 }); // device-only until they sign up (Simpan ke akaun)
        toast("Selamat mencuba! 🎉 Tiada pendaftaran diperlukan.");
      } else {
        await store.signUp({ name: "Tetamu", email: `tetamu-${uid()}@demo.local`, password: uid() + uid() });
        await store.addChild({ name: "Adik", age: 5, avatar: "🐼" });
        toast("Selamat datang! 🎉 (akaun tetamu)");
      }
      location.hash = "/app";
    } catch (e) { toast(e.message); b.disabled = false; }
  }));
}
