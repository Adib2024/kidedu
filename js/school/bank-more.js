// Extra items for the question banks that had the fewest distinct questions (measured by sampling each
// chapter's generator). Appended to the banks in gen-bm.js / gen-en.js, so the existing generators,
// explanations and rotation (ppl_seen) work unchanged. Same formats as the bank each list extends.

// ---------------------------------------------------------------- Bahasa Melayu
// KATA_TANYA: [kata tanya, kegunaan, ayat]
export const TANYA_MORE = [
  ["Siapa", "orang", "___ yang mengajar kamu membaca?"], ["Apa", "benda", "___ yang ada di dalam beg kamu?"], ["Bila", "masa", "___ hari jadi kamu?"],
  ["Di mana", "tempat", "___ kamu membeli kasut itu?"], ["Mengapa", "sebab", "___ langit menjadi gelap?"], ["Bagaimana", "cara", "___ kita boleh menjimatkan air?"],
  ["Berapa", "bilangan", "___ ekor kucing yang kamu ada?"], ["Siapa", "orang", "___ nama kawan baik kamu?"], ["Apa", "benda", "___ nama buah yang berduri itu?"],
  ["Bila", "masa", "___ kamu bangun tidur setiap pagi?"], ["Di mana", "tempat", "___ ayah kamu bekerja?"], ["Mengapa", "sebab", "___ kamu tidak makan sarapan?"],
  ["Bagaimana", "cara", "___ keadaan nenek kamu sekarang?"], ["Berapa", "bilangan", "___ hari dalam seminggu?"], ["Siapa", "orang", "___ yang menulis surat ini?"],
  ["Apa", "benda", "___ yang kamu lukis itu?"], ["Bila", "masa", "___ bas sekolah akan tiba?"], ["Di mana", "tempat", "___ kamu bercuti tahun lepas?"],
  ["Mengapa", "sebab", "___ pokok itu layu?"], ["Bagaimana", "cara", "___ kamu menyelesaikan teka-teki itu?"], ["Berapa", "bilangan", "___ harga sebatang pensel?"],
];
// SENDI: [ayat, jawapan, pengganggu]
export const SENDI_MORE = [
  ["Kami makan tengah hari ___ kantin.", "di", ["ke", "dari", "kepada"]], ["Ibu pergi ___ pasar pada waktu pagi.", "ke", ["di", "pada", "kepada"]],
  ["Abang pulang ___ asrama setiap hujung minggu.", "dari", ["daripada", "kepada", "pada"]], ["Adik menerima surat ___ sahabat penanya.", "daripada", ["dari", "kepada", "ke"]],
  ["Kakak menghadiahkan buku ___ adik.", "kepada", ["ke", "di", "dari"]], ["Kelas tambahan diadakan ___ waktu petang.", "pada", ["di", "ke", "kepada"]],
  ["Kerusi itu diperbuat ___ kayu jati.", "daripada", ["dari", "di", "ke"]], ["Kek ini ___ hari jadi nenek.", "untuk", ["di", "dari", "ke"]],
  ["Kucing itu tidur ___ bawah meja.", "di", ["ke", "dari", "pada"]], ["Mereka berjalan kaki ___ taman permainan.", "ke", ["di", "dari", "kepada"]],
  ["Gajah lebih berat ___ kuda.", "daripada", ["dari", "kepada", "pada"]], ["Cikgu memberikan nasihat ___ murid-murid.", "kepada", ["ke", "di", "dari"]],
  ["Hari Kebangsaan disambut ___ 31 Ogos.", "pada", ["di", "ke", "kepada"]], ["Bekas pensel itu ___ adik.", "untuk", ["di", "ke", "dari"]],
  ["Kami menunggu bas ___ perhentian.", "di", ["ke", "dari", "kepada"]], ["Ayah memandu ___ Johor Bahru.", "ke", ["di", "pada", "kepada"]],
  ["Mangga itu jatuh ___ pokok.", "dari", ["daripada", "kepada", "pada"]], ["Saya meminjam buku ___ Mei Ling.", "daripada", ["dari", "kepada", "ke"]],
  ["Bola itu ditendang ___ arah gol.", "ke", ["di", "dari", "pada"]], ["Pesawat itu berlepas ___ Kuala Lumpur.", "dari", ["daripada", "kepada", "pada"]],
];
// HUBUNG: [ayat, jawapan, pengganggu] — most use dan/tetapi/kerana/atau (also feeds the Tahun 2 chapter)
export const HUBUNG_MORE = [
  ["Saya suka makan epal ___ pisang.", "dan", ["tetapi", "kerana", "atau"]], ["Kakak pandai menyanyi ___ menari.", "dan", ["kerana", "atau", "tetapi"]],
  ["Adik mengantuk ___ tidur lewat semalam.", "kerana", ["tetapi", "atau", "dan"]], ["Baju itu cantik ___ terlalu mahal.", "tetapi", ["dan", "kerana", "atau"]],
  ["Kamu mahu duduk di depan ___ di belakang?", "atau", ["dan", "kerana", "tetapi"]], ["Ali lapar ___ belum makan sejak pagi.", "kerana", ["tetapi", "atau", "dan"]],
  ["Hari panas ___ kami tetap bermain di luar.", "tetapi", ["dan", "kerana", "atau"]], ["Ibu membeli ikan ___ sayur di pasar.", "dan", ["tetapi", "kerana", "atau"]],
  ["Kamu suka kucing ___ arnab?", "atau", ["dan", "kerana", "tetapi"]], ["Jalan raya sesak ___ ada kemalangan.", "kerana", ["tetapi", "atau", "dan"]],
  ["Kereta itu lama ___ masih elok.", "tetapi", ["dan", "kerana", "atau"]], ["Siti menyapu lantai ___ Ali mengelap tingkap.", "dan", ["kerana", "atau", "tetapi"]],
  ["Kita boleh pergi hari ini ___ esok.", "atau", ["dan", "kerana", "tetapi"]], ["Bunga itu layu ___ tidak disiram.", "kerana", ["tetapi", "atau", "dan"]],
  ["Rumah itu besar ___ tiada orang tinggal di situ.", "tetapi", ["dan", "kerana", "atau"]], ["Kami membawa bekal makanan ___ air minuman.", "dan", ["tetapi", "kerana", "atau"]],
  ["Adik menyanyi ___ mandi.", "sambil", ["kerana", "atau", "tetapi"]], ["Simpan duit ___ dapat membeli basikal.", "supaya", ["tetapi", "kerana", "atau"]],
  ["Lampu dinyalakan ___ hari mulai gelap.", "apabila", ["tetapi", "atau", "supaya"]], ["Ayah memberitahu ___ kami akan berpindah.", "bahawa", ["supaya", "atau", "sambil"]],
];
// EJAAN: [betul, salah]
export const EJAAN_MORE = [
  ["universiti", "universitas"], ["muzik", "musik"], ["kalendar", "kalender"], ["stesen", "stesyen"], ["teknologi", "teknoloji"], ["sistem", "sistim"],
  ["nombor", "nomor"], ["minit", "menit"], ["Khamis", "Kamis"], ["Jumaat", "Jumat"], ["Ogos", "Agustus"], ["biskut", "biskit"],
  ["pejabat", "pejebat"], ["ambulans", "ambulan"], ["sains", "sain"], ["ekonomi", "ikonomi"], ["makmal", "makmel"], ["hospital", "hospitel"],
];
// MAJMUK: [kata pertama, kata kedua] — first words are not reused, so each blank has one answer
export const MAJMUK_MORE = [["bola", "sepak"], ["kaki", "lima"], ["pasar", "raya"], ["batu", "bata"], ["ibu", "jari"], ["anak", "angkat"], ["hari", "raya"],
  ["jam", "tangan"], ["papan", "tanda"], ["kereta", "kebal"], ["ayam", "belanda"], ["pejabat", "pos"], ["tali", "pinggang"], ["mata", "pelajaran"], ["kuda", "laut"]];
// KHAS: [huruf kecil, ejaan betul]
export const KHAS_MORE = [["sungai kelantan", "Sungai Kelantan"], ["tasik kenyir", "Tasik Kenyir"], ["bandar ipoh", "bandar Ipoh"], ["hari jumaat", "hari Jumaat"],
  ["bulan ogos", "bulan Ogos"], ["cikgu ravi", "Cikgu Ravi"], ["negeri sabah", "negeri Sabah"], ["pulau pinang", "Pulau Pinang"], ["gunung tahan", "Gunung Tahan"],
  ["encik ahmad", "Encik Ahmad"], ["hari sabtu", "hari Sabtu"], ["bulan disember", "bulan Disember"], ["kota kinabalu", "Kota Kinabalu"], ["selat melaka", "Selat Melaka"]];
// EMOJI_WORD: [emoji, perkataan]
export const EMOJI_MORE = [["🐄", "lembu"], ["🐐", "kambing"], ["🦆", "itik"], ["🐢", "kura-kura"], ["🐒", "monyet"], ["🐍", "ular"], ["🦋", "rama-rama"], ["🐸", "katak"],
  ["🍞", "roti"], ["🥛", "susu"], ["🚲", "basikal"], ["✈️", "kapal terbang"], ["🚌", "bas"], ["⭐", "bintang"], ["👟", "kasut"], ["🔑", "kunci"], ["🥚", "telur"], ["🍇", "anggur"], ["🌽", "jagung"]];
// SINONIM: [perkataan, sinonim] — meanings kept apart from the existing pairs so only one option is right
export const SINONIM_MORE = [["hampir", "dekat"], ["lazat", "sedap"], ["sakit", "uzur"], ["terkenal", "masyhur"], ["hairan", "pelik"], ["benar", "betul"], ["tamat", "habis"],
  ["membantu", "menolong"], ["sombong", "angkuh"], ["miskin", "papa"], ["kotor", "cemar"], ["jemput", "undang"], ["ramai", "banyak"]];
// AYAT: [subjek, kata kerja, objek, keterangan]
export const AYAT_MORE = [["Adik", "meminum", "susu", "sebelum tidur"], ["Pak Cik", "menjual", "buah-buahan", "di pasar"], ["Kakak", "melukis", "pemandangan", "di taman"],
  ["Ali", "menulis", "surat", "kepada datuk"], ["Ibu", "membeli", "sayur", "di pasar tani"], ["Kami", "membaca", "buku cerita", "di perpustakaan"],
  ["Cikgu", "menyemak", "buku latihan", "di bilik guru"], ["Abang", "membasuh", "pinggan", "selepas makan"], ["Nenek", "menyiram", "pokok bunga", "setiap petang"],
  ["Murid-murid", "membersihkan", "kelas", "pada waktu petang"], ["Datuk", "memancing", "ikan", "di tasik"], ["Adik", "mewarna", "gambar", "dengan krayon"]];
// PEMERI: ialah + frasa nama, adalah + frasa adjektif / sendi nama
export const PEMERI_MORE = [["Johor Bahru ___ ibu negeri Johor.", "ialah", ["adalah", "dengan", "pada"]], ["Pemandangan di situ ___ sangat indah.", "adalah", ["ialah", "dengan", "kepada"]],
  ["Ayah saya ___ seorang doktor.", "ialah", ["adalah", "pada", "dengan"]], ["Kerja sekolah itu ___ untuk esok.", "adalah", ["ialah", "dengan", "pada"]],
  ["Harimau ___ haiwan liar.", "ialah", ["adalah", "kepada", "dengan"]], ["Bilik itu ___ kemas dan bersih.", "adalah", ["ialah", "kepada", "pada"]],
  ["Mei Ling ___ johan pertandingan bercerita.", "ialah", ["adalah", "dengan", "pada"]], ["Kek itu ___ untuk majlis hari jadi.", "adalah", ["ialah", "pada", "kepada"]],
  ["Ringgit ___ mata wang Malaysia.", "ialah", ["adalah", "pada", "dengan"]], ["Suara penyanyi itu ___ merdu.", "adalah", ["ialah", "dengan", "kepada"]],
  ["Sabah ___ Negeri di Bawah Bayu.", "ialah", ["adalah", "pada", "dengan"]], ["Air sungai itu ___ jernih.", "adalah", ["ialah", "kepada", "dengan"]]];
// PERBANDINGAN: [ayat, jawapan, pengganggu]
export const PERBANDINGAN_MORE = [["Kura-kura bergerak ___ perlahan daripada arnab.", "lebih", ["paling", "ter", "se"]],
  ["Menara itu ialah bangunan yang ___ tinggi di bandar ini.", "paling", ["lebih", "kurang", "se"]], ["Beg saya sama ___ dengan beg Ali.", "berat", ["seberat", "terberat", "lebih berat"]],
  ["Tembikai ___ besar daripada epal.", "lebih", ["paling", "ter", "se"]], ["Siti ialah pelari yang ___ pantas di sekolah kami.", "paling", ["lebih", "kurang", "se"]],
  ["Kakak sama ___ dengan ibu.", "cantik", ["secantik", "tercantik", "lebih cantik"]], ["Malam ini ___ sejuk daripada malam semalam.", "lebih", ["paling", "ter", "se"]],
  ["Lautan Pasifik ialah lautan yang ___ luas di dunia.", "paling", ["lebih", "kurang", "se"]]];

// ---------------------------------------------------------------- English
export const PLURAL_IRR_MORE = [["half", "halves"], ["wife", "wives"], ["loaf", "loaves"], ["shelf", "shelves"], ["wolf", "wolves"], ["potato", "potatoes"],
  ["tomato", "tomatoes"], ["hero", "heroes"], ["fisherman", "fishermen"], ["grandchild", "grandchildren"], ["policewoman", "policewomen"]];
export const SYN_MORE = [["shut", "close"], ["strong", "powerful"], ["rock", "stone"], ["choose", "pick"], ["help", "assist"], ["jump", "leap"], ["noisy", "loud"],
  ["fix", "repair"], ["below", "under"], ["tired", "sleepy"], ["shop", "store"], ["talk", "speak"]];
export const PREP_MORE = [["The fish swim ___ the pond. (inside)", "in"], ["The cat is sitting ___ the mat. (on top)", "on"], ["The plane flies ___ the clouds. (higher than)", "above"],
  ["The dog is hiding ___ the tree. (at the back)", "behind"], ["The bus stop is ___ the school. (at the front)", "in front of"], ["The pencil is ___ the ruler and the eraser.", "between"],
  ["My bag is ___ my desk. (beside)", "next to"], ["The keys are ___ the drawer. (inside)", "in"], ["The lamp is ___ the bed. (beside)", "next to"],
  ["The ball rolled ___ the sofa. (below)", "under"], ["The moon is ___ the house. (higher than)", "above"], ["The flowers are ___ the vase. (inside)", "in"],
  ["There is a cap ___ his head.", "on"], ["The car is parked ___ the shop. (at the front)", "in front of"]];
export const FUT_MORE = [["I promise I ___ tidy my room.", "will"], ["Look at the dark sky! It is ___ to storm.", "going"], ["My brother is ___ to buy a new bicycle.", "going"],
  ["Perhaps she ___ come to the party.", "will"], ["I ___ call you tonight.", "will"], ["Ali is ___ to join the football club.", "going"],
  ["Mum is ___ to cook chicken curry tonight.", "going"], ["One day, people ___ live on the Moon.", "will"], ["We are ___ to move to a new house next month.", "going"], ["I think our team ___ win.", "will"]];
export const ADV_MORE = [["silent", "silently", "The pupils read ___."], ["angry", "angrily", "The man shouted ___."], ["patient", "patiently", "We waited ___ for the bus."],
  ["beautiful", "beautifully", "Mei Ling sings ___."], ["hungry", "hungrily", "The puppy ate its food ___."], ["honest", "honestly", "Please answer ___."],
  ["noisy", "noisily", "The children played ___ in the hall."], ["calm", "calmly", "Breathe ___ and relax."], ["good", "well", "Siti plays the piano very ___."],
  ["heavy", "heavily", "It rained ___ last night."], ["correct", "correctly", "He spelled the word ___."], ["tidy", "tidily", "Fold your clothes ___."]];
// only "How ___" questions here: they have exactly one right answer
export const MUCH_MORE = [["How ___ milk is in the bottle?", "much"], ["How ___ legs does a spider have?", "many"], ["How ___ salt should I add?", "much"],
  ["How ___ people came to the party?", "many"], ["How ___ juice is left?", "much"], ["How ___ days are there in a week?", "many"],
  ["How ___ flour do you need for the cake?", "much"], ["How ___ pencils are in your box?", "many"]];
export const COND_MORE = [["If you mix blue and yellow, you ___ green.", "get", ["got", "gets", "getting"]], ["If I see Ali, I ___ tell him.", "will", ["would", "did", "am"]],
  ["If you freeze water, it ___ ice.", "becomes", ["become", "became", "becoming"]], ["If she ___ her homework, she can play.", "finishes", ["finish", "finished", "will finish"]],
  ["If we hurry, we ___ catch the train.", "will", ["would", "did", "were"]], ["If you are hungry, I ___ make you a sandwich.", "will", ["would", "did", "was"]],
  ["If it ___ cold, wear a jacket.", "is", ["was", "be", "were"]], ["Ice melts if you ___ it.", "heat", ["heats", "heated", "will heat"]]];
export const PUNC_MORE = [["Mr Tan is our new teacher.", ["mr Tan is our new teacher.", "Mr tan is our new teacher.", "Mr Tan is our new teacher"]],
  ["Is today Tuesday?", ["Is today tuesday?", "is today Tuesday?", "Is today Tuesday."]], ["Wow, what a big cake!", ["wow, what a big cake!", "Wow, what a big cake?", "Wow what a big cake."]],
  ["I have a cat, a dog and a rabbit.", ["I have a cat a dog and a rabbit.", "I have, a cat, a dog, and, a rabbit.", "i have a cat, a dog and a rabbit."]],
  ["Aminah's shoes are under the bed.", ["Aminahs shoes are under the bed.", "Aminah's Shoes are under the bed.", "aminah's shoes are under the bed."]],
  ["Christmas is on 25 December.", ["christmas is on 25 December.", "Christmas is on 25 december.", "Christmas is on 25 December"]],
  ["Don't run in the classroom!", ["Dont run in the classroom!", "don't run in the classroom!", "Don't run in the classroom?"]],
  ["Where is my red pencil?", ["Where is my red pencil.", "where is my red pencil?", "Where is my red pencil!"]],
  ["Dr Kumar works at Penang Hospital.", ["dr Kumar works at Penang Hospital.", "Dr Kumar works at penang hospital.", "Dr kumar works at Penang Hospital."]],
  ["They can't come to the party.", ["They cant come to the party.", "They can't come to the Party.", "they can't come to the party."]]];
// PASS: [active, passive, past participle, wrong form]
export const PASS_MORE = [["Ahmad kicked the ball.", "The ball was kicked by Ahmad.", "kicked", "kick"], ["The girls sang the song.", "The song was sung by the girls.", "sung", "sang"],
  ["My father fixed the car.", "The car was fixed by my father.", "fixed", "fix"], ["The farmer grew the vegetables.", "The vegetables were grown by the farmer.", "grown", "grew"],
  ["Mei Ling drew the picture.", "The picture was drawn by Mei Ling.", "drawn", "drew"], ["The wind blew the leaves.", "The leaves were blown by the wind.", "blown", "blew"],
  ["Uncle Raju built the house.", "The house was built by Uncle Raju.", "built", "build"], ["The children ate the cookies.", "The cookies were eaten by the children.", "eaten", "ate"],
  ["Nurul found the keys.", "The keys were found by Nurul.", "found", "find"], ["The chef cooked the rice.", "The rice was cooked by the chef.", "cooked", "cook"]];
