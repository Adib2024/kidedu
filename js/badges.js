// Achievement badges — each is earned from the child's real progress rows (best stars per activity).
export const BADGES = [
  { id: "first", progress: (r) => [Math.min(1, r.length), 1], e: "🥇", name: "Langkah Pertama", desc: "Selesaikan 1 aktiviti", test: (r) => r.length >= 1 },
  { id: "s10", progress: (_r, s) => [Math.min(s, 10), 10], e: "🌟", name: "10 Bintang", desc: "Kumpul 10 bintang", test: (_r, s) => s >= 10 },
  { id: "s50", progress: (_r, s) => [Math.min(s, 50), 50], e: "💫", name: "50 Bintang", desc: "Kumpul 50 bintang", test: (_r, s) => s >= 50 },
  { id: "s100", progress: (_r, s) => [Math.min(s, 100), 100], e: "🏆", name: "Juara 100", desc: "Kumpul 100 bintang", test: (_r, s) => s >= 100 },
  { id: "math", progress: (r) => [Math.min(5, r.filter((x) => x.activity_id.startsWith("game:bijak-sifir") && x.stars === 3).length), 5], e: "🧮", name: "Pakar Sifir", desc: "3 bintang dalam 5 tahap Bijak Sifir", test: (r) => r.filter((x) => x.activity_id.startsWith("game:bijak-sifir") && x.stars === 3).length >= 5 },
  { id: "reader", progress: (r) => [Math.min(5, r.filter((x) => x.category === "buku").length), 5], e: "📚", name: "Ulat Buku", desc: "Baca & jawab 5 buku cerita", test: (r) => r.filter((x) => x.category === "buku").length >= 5 },
  { id: "explorer", progress: (r) => [Math.min(10, r.filter((x) => x.category === "peta" && x.stars > 0).length), 10], e: "🗺️", name: "Pengembara", desc: "Selesaikan 10 stesen peta", test: (r) => r.filter((x) => x.category === "peta" && x.stars > 0).length >= 10 },
  { id: "artist", progress: (r) => [Math.min(5, r.filter((x) => x.category === "pensel").length), 5], e: "🎨", name: "Pelukis Cilik", desc: "Selesaikan 5 aktiviti pensel warna", test: (r) => r.filter((x) => x.category === "pensel").length >= 5 },
  { id: "perfect", e: "💯", name: "Sempurna", desc: "Dapat markah penuh 10/10", test: (r) => r.some((x) => x.total >= 10 && x.best_score === x.total) },
  { id: "rajin", progress: (r) => [Math.min(10, new Set(r.filter((x) => x.category === "sekolah" && x.stars > 0 && /-(latihan|masa|bos)$/.test(x.activity_id)).map((x) => x.activity_id.replace(/-(latihan|masa|bos)$/, ""))).size), 10], e: "🎒", name: "Murid Rajin", desc: "Dapatkan bintang dalam 10 bab Sekolah", test: (r) => new Set(r.filter((x) => x.category === "sekolah" && x.stars > 0 && /-(latihan|masa|bos)$/.test(x.activity_id)).map((x) => x.activity_id.replace(/-(latihan|masa|bos)$/, ""))).size >= 10 },
  { id: "bos", progress: (r) => [Math.min(3, r.filter((x) => x.activity_id.endsWith("-bos") && x.stars >= 2).length), 3], e: "⚔️", name: "Pemburu Bos", desc: "Kalahkan 3 bos dengan 2⭐ atau lebih", test: (r) => r.filter((x) => x.activity_id.endsWith("-bos") && x.stars >= 2).length >= 3 },
  { id: "raja", e: "👑", name: "Raja Bab", desc: "Kuasai satu bab Sekolah (9⭐)", test: (r) => { const by = {}; for (const x of r) if (x.category === "sekolah" && /-(latihan|masa|bos)$/.test(x.activity_id)) { const k = x.activity_id.replace(/-(latihan|masa|bos)$/, ""); by[k] = (by[k] || 0) + x.stars; } return Object.values(by).some((v) => v >= 9); } },
  { id: "allgames", progress: (r) => [Math.min(9, new Set(r.filter((x) => x.category === "games").map((x) => x.activity_id.split(":")[1])).size), 9], e: "🎮", name: "Pemain Serba Boleh", desc: "Main 9 games online yang berbeza", test: (r) => new Set(r.filter((x) => x.category === "games").map((x) => x.activity_id.split(":")[1])).size >= 9 },
];

/** Badges earned from progress rows and total stars. */
export const earnedBadges = (rows, stars) => BADGES.filter((b) => b.test(rows, stars));

/** [have, need] towards a badge, or null when it has no countable steps. */
export const badgeProgress = (b, rows, stars) => (b.progress ? b.progress(rows, stars) : null);
