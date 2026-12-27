# Suara Ilmora dengan Gemini

Rakam suara semula jadi menggunakan **Google AI Studio → Generate speech**. Penggunaan dalam AI Studio adalah percuma, dan tiada kunci API diperlukan.

Kandungan pakej ini ialah 25 kumpulan, berjumlah 507 baris. Ia hanya meliputi apa yang anak dengar tanpa menekan butang:

| Kumpulan | Isi | Bahasa |
|---|---|---|
| 01–02 `teras` | Pujian Pipi & "Tahniah! Naik ke tahap N" | BM |
| 03–11 `dengar` | Soalan dengar (nombor, perkataan) | BM |
| 12–16 `dengar` | Listening questions | EN |
| 17–25 `buku` | Buku cerita (dibaca halaman demi halaman) | BM |

Soalan biasa tidak dibacakan secara automatik lagi; ia hanya dibaca apabila anak menekan 🔊. Jadi soalan biasa tidak perlu dirakam, dan ia terus menggunakan suara peranti.

## Langkah

1. Buka <https://aistudio.google.com> → **Generate speech** (mod *Single-speaker audio*).
2. Pilih suara **Leda**. Gunakan suara yang sama untuk semua kumpulan supaya bunyinya konsisten.
3. Buka satu fail dalam `batches/`, contohnya `01-teras-ms.txt`:
   - Salin bahagian **1. ARAHAN GAYA** ke kotak *Style instructions*.
   - Salin bahagian **2. SKRIP** ke kotak teks utama.
4. Tekan **Run**, dengar hasilnya, kemudian **muat turun** audio.
5. Namakan fail **sama seperti kumpulan**, contohnya `01-teras-ms.wav`.
6. Muat naik fail ke GitHub, dalam folder **`audio-src/gemini/`**:
   repo `kidedu` → *Add file* → *Upload files* → taip `audio-src/gemini/` di hadapan nama fail.
7. Beritahu Claude. Claude akan menjalankan `node scripts/import-gemini-audio.mjs audio-src/gemini/*.wav`, yang memotong setiap rakaman pada jeda antara baris kepada `audio/<kunci>.mp3`, dan kemudian push.

## Tips supaya potongan tepat

- Setiap baris mesti dibaca sekali dengan **jeda yang jelas, kira-kira 2 saat**. Skrip memeriksa bahawa bilangan potongan sama dengan bilangan baris. Jika tidak sama, kumpulan itu tidak diimport dan Claude akan memberitahu kumpulan mana yang perlu dirakam semula.
- Jika Gemini menggabungkan dua baris atau tertinggal satu baris, tekan **Run** sekali lagi.
- Jangan ubah teks skrip. Setiap baris dipadankan dengan ayat dalam app mengikut tulisannya yang tepat.
- Jika teks dalam app berubah kemudian, jana semula senarai dengan `node scripts/gemini-script.mjs`. Hanya baris yang belum ada klip akan disenaraikan.
