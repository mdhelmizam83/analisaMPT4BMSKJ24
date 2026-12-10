// Pustaka pengetahuan: punca (RCA), 5 Mengapa dan cadangan intervensi bagi setiap topik DSKP BM Tahun 4
const ITEM_ORDER = ['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','B11a','B11b','B11c','B11d','B11e','B12','C13','D14'];
const KEMAHIRAN = ['Membaca','Menulis','Tatabahasa'];

const TOPIK = {
 'Kata Nama': {
  kemahiran:'Tatabahasa', sp:'5.1.1 (iii)(iv)',
  punca:{
   murid:['Keliru antara kata ganti nama diri pertama, kedua dan ketiga (saya/kami/kita/beta).','Tidak menghafal penjodoh bilangan lazim (buah, keping, helai, ekor, batang).','Mudah terpengaruh dengan bahasa basahan di rumah.'],
   guru:['PdP tatabahasa diajar secara terasing, kurang dalam konteks dialog.','Latih tubi tidak berulang dan kurang pengukuhan.'],
   bahan:['Kurang bahan maujud/gambar untuk padanan penjodoh bilangan.','Tiada carta rujukan di kelas.'],
   persekitaran:['Pendedahan bahan bacaan bahasa baku di rumah terhad.']
  },
  why:['Murid salah memilih kata ganti nama / penjodoh bilangan.','Murid tidak memahami fungsi setiap kata mengikut konteks siapa bercakap dan kepada siapa.','Konsep diajar melalui senarai hafalan, bukan situasi sebenar.','Masa latihan berkonteks (dialog, gambar) terhad dalam PdP.','Tiada aktiviti pengukuhan berkala yang dirancang untuk aspek tatabahasa asas.'],
  program:{nama:'Klinik Golongan Kata: Kata Nama', objektif:'Murid dapat memilih kata ganti nama diri dan penjodoh bilangan yang betul mengikut konteks.',
   aktiviti:['Main peranan dialog guru–murid untuk kata ganti nama diri pertama/kedua/ketiga.','Permainan "Padankan Saya": objek maujud/gambar dengan kad penjodoh bilangan.','Peta minda penjodoh bilangan + carta dinding kelas.','Latih tubi 5 soalan objektif setiap hari selama 2 minggu.'],
   bahan:'Kad imbas, objek maujud, carta penjodoh bilangan, lembaran kerja', kekerapan:'3 kali seminggu × 30 minit', kpi:'80% murid sasaran menguasai item kata nama dalam ujian pasca'}
 },
 'Kata Tugas': {
  kemahiran:'Tatabahasa', sp:'5.1.4 (i)',
  punca:{murid:['Tidak memahami makna dan fungsi kata hubung (sambil, supaya, malahan, manakala, tanpa).','Memilih jawapan berdasarkan bunyi, bukan maksud ayat.'],guru:['Kurang latihan menggabungkan dua ayat menggunakan kata hubung.'],bahan:['Bahan latihan berbentuk objektif sahaja, kurang pembinaan ayat.'],persekitaran:['Kurang membaca bahan berayat majmuk.']},
  why:['Murid salah memilih kata hubung.','Murid tidak tahu hubungan makna antara dua klausa.','Murid jarang membina ayat majmuk sendiri.','Latihan lebih tertumpu pada menjawab objektif.','Tiada aktiviti pembinaan ayat berstruktur.'],
  program:{nama:'Sambung Ayat Ceria (Kata Hubung)', objektif:'Murid dapat menggunakan kata hubung yang tepat untuk menggabungkan dua ayat.',
   aktiviti:['Jalur ayat: cantum dua ayat tunggal menggunakan kad kata hubung.','Jadual makna kata hubung (masa, tujuan, sebab, pertentangan).','Permainan "Kata Hubung Hilang" secara berkumpulan.','Tulis 5 ayat majmuk tentang aktiviti harian.'],
   bahan:'Jalur ayat, kad kata hubung, lembaran kerja', kekerapan:'2 kali seminggu × 30 minit', kpi:'75% murid sasaran betul pada item kata hubung'}
 },
 'Kata Berimbuhan': {
  kemahiran:'Tatabahasa', sp:'5.2.1 (iii)',
  punca:{murid:['Menambah akhiran -kan/-i tanpa memahami makna (memotongkan, menghirisi).','Keliru antara kata kerja transitif dan tak transitif (menaiki vs menaikkan).'],guru:['Imbuhan apitan diajar sebagai senarai, bukan melalui kesalahan lazim.'],bahan:['Kurang contoh ayat salah–betul untuk perbandingan.'],persekitaran:['Pengaruh dialek dan bahasa lisan.']},
  why:['Murid gagal mengenal pasti ayat yang betul.','Murid tidak peka pada kesalahan imbuhan apitan.','Murid tidak faham fungsi -kan (menyebabkan) dan -i (lokasi/berulang).','Latihan analisis kesalahan bahasa jarang dibuat.','PdP belum memasukkan aktiviti "kesan dan betulkan" secara berkala.'],
  program:{nama:'Bengkel Imbuhan Ajaib (meN-...-kan / meN-...-i)', objektif:'Murid dapat mengenal pasti dan membetulkan penggunaan imbuhan apitan dalam ayat.',
   aktiviti:['Roda imbuhan: bina kata kerja daripada kata dasar.','Aktiviti "Detektif Bahasa": cari dan betulkan 10 ayat salah imbuhan.','Kad perbandingan: menaiki/menaikkan, membasahi/membasahkan.','Kuiz pantas Kahoot/Quizizz imbuhan.'],
   bahan:'Roda imbuhan, kad ayat salah-betul, kuiz digital', kekerapan:'2 kali seminggu × 30 minit', kpi:'70% murid sasaran betul pada item imbuhan'}
 },
 'Kata Adjektif': {
  kemahiran:'Tatabahasa', sp:'5.1.3',
  punca:{murid:['Tidak dapat membezakan kata adjektif dengan kata kerja/kata nama dalam ayat.','Tidak kenal adjektif jarak/cara (jauh, dekat, laju).'],guru:['Pengajaran tertumpu adjektif warna dan rupa sahaja.'],bahan:['Kurang petikan untuk aktiviti mengecam adjektif.'],persekitaran:['Kurang bahan bacaan deskriptif.']},
  why:['Murid tidak menggariskan kata adjektif yang betul.','Murid tidak tahu ciri kata adjektif (boleh didahului "sangat/amat").','Ujian "sangat" tidak diajar sebagai strategi.','Fokus PdP pada definisi, bukan strategi mengecam.','Tiada senarai semak strategi tatabahasa untuk murid.'],
  program:{nama:'Detektif Adjektif', objektif:'Murid dapat mengecam dan menggunakan kata adjektif (cara, perasaan, pancaindera, waktu, jarak).',
   aktiviti:['Strategi "Ujian Sangat": jika boleh ditambah "sangat", ia adjektif.','Garis adjektif dalam petikan pendek setiap hari.','Kategorikan adjektif ke dalam 5 kotak jenis.','Bina ayat deskriptif daripada gambar.'],
   bahan:'Petikan pendek, kad kategori, gambar', kekerapan:'2 kali seminggu × 30 minit', kpi:'80% murid sasaran betul item adjektif'}
 },
 'Kata Kerja & Ragam Ayat': {
  kemahiran:'Tatabahasa', sp:'5.1.2 (ii) / 5.3.3',
  punca:{murid:['Tidak memahami perubahan pelaku/penerima dalam ayat pasif.','Terkeliru apabila susunan subjek–objek bertukar.'],guru:['Ayat pasif kurang diberi pendedahan kerana fokus DSKP Tahun 4 pada ayat aktif.'],bahan:['Kurang kad ayat berpasangan aktif–pasif.'],persekitaran:['Jarang membaca ayat pasif dalam bahan harian.']},
  why:['Murid salah memilih ayat yang sama maksud.','Murid tidak mengenal pasti siapa pelaku dalam ayat.','Murid tidak memahami fungsi imbuhan di- dan kata "oleh".','PdP jarang membandingkan ayat aktif dan pasif secara visual.','Tiada bahan visual pelaku–tindakan–penerima.'],
  program:{nama:'Tukar Ragam: Aktif ↔ Pasif', objektif:'Murid dapat mengenal pasti ayat pasif yang sama maksud dengan ayat aktif.',
   aktiviti:['Lakonan pelaku–penerima (siapa buat, siapa terima).','Kad ayat berpasangan: padankan ayat aktif dengan pasif.','Rajah anak panah pelaku → perbuatan → penerima.','Latihan "Betul/Salah sama maksud" 5 soalan sehari.'],
   bahan:'Kad ayat, rajah anak panah, lembaran kerja', kekerapan:'2 kali seminggu × 30 minit', kpi:'75% murid sasaran betul item ragam ayat'}
 },
 'Pemahaman Karya Sastera': {
  kemahiran:'Membaca', sp:'2.3.1',
  punca:{murid:['Membaca tanpa memahami turutan peristiwa.','Tidak dapat membezakan fakta tersurat dan tersirat (nilai, sifat watak).','Kurang stamina membaca petikan panjang.'],guru:['Soalan pemahaman banyak di aras pengetahuan, kurang KBAT.','Kurang bimbingan teknik mencari bukti ayat.'],bahan:['Bahan bacaan cerita rakyat terhad di sudut bacaan kelas.'],persekitaran:['Budaya membaca di rumah lemah; masa skrin tinggi.']},
  why:['Murid salah menjawab soalan watak/nilai/bukti.','Murid tidak dapat mengaitkan tindakan watak dengan sifatnya.','Murid tidak dilatih mencari "bukti ayat" dalam petikan.','PdP membaca lebih fokus pada bacaan mekanis.','Program bacaan berpandu berstruktur belum dilaksanakan.'],
  program:{nama:'Bacaan Berpandu Sastera (Cerita Rakyat)', objektif:'Murid dapat mengenal pasti fakta, nilai dan sifat watak serta memberi bukti ayat daripada cerita.',
   aktiviti:['Bacaan berpandu berkumpulan ikut aras (cerita rakyat pendek).','Teknik 5W1H dan peta cerita (watak–masalah–penyelesaian).','Aktiviti "Cari Bukti": garis ayat yang membuktikan sifat watak.','Bacaan 15 minit setiap pagi + rekod bacaan NILAM.'],
   bahan:'Buku cerita rakyat, peta cerita, penanda buku 5W1H', kekerapan:'3 kali seminggu × 30 minit', kpi:'Purata penguasaan item sastera meningkat 20%'}
 },
 'Bahan Grafik & Menaakul': {
  kemahiran:'Membaca', sp:'2.2.1',
  punca:{murid:['Tidak biasa membaca bahan bukan linear (poster, risalah, jadual).','Sukar membanding dan membuat kesimpulan daripada dua bahan.'],guru:['Kurang pendedahan soalan berasaskan dua bahan (KBAT).'],bahan:['Kurang koleksi bahan grafik autentik.'],persekitaran:['Kurang perbincangan berasaskan maklumat di rumah.']},
  why:['Murid salah menjawab soalan berdasarkan bahan grafik.','Murid tidak tahu bahagian penting dalam bahan grafik.','Murid tidak diajar strategi membanding (rajah Venn).','Soalan KBAT dua bahan jarang digunakan dalam latihan.','Bank soalan KBAT berasaskan bahan grafik belum dibina.'],
  program:{nama:'Baca Grafik, Fikir Kritis', objektif:'Murid dapat mentafsir bahan grafik dan membanding dua bahan untuk membuat kesimpulan.',
   aktiviti:['Analisis poster/risalah autentik (tajuk, maklumat utama, tujuan).','Rajah Venn: persamaan dan perbezaan dua bahan.','Soalan "Berdasarkan kedua-dua bahan..." secara berpasangan.','Galeri bahan grafik di kelas setiap minggu.'],
   bahan:'Poster, risalah, jadual, rajah Venn', kekerapan:'2 kali seminggu × 30 minit', kpi:'70% murid sasaran betul item bahan grafik'}
 },
 'Kosa Kata': {
  kemahiran:'Membaca', sp:'2.3.1',
  punca:{murid:['Perbendaharaan kata terhad; tidak tahu sinonim.','Tidak menggunakan konteks ayat untuk meneka makna.'],guru:['Kurang aktiviti bank kata dan penggunaan kamus.'],bahan:['Kamus bergambar/kamus mini tidak disediakan.'],persekitaran:['Kurang membaca bahan berbahasa Melayu baku.']},
  why:['Murid salah memilih sinonim.','Murid tidak tahu makna perkataan dalam konteks.','Murid jarang berjumpa perkataan baharu.','Tiada rutin mempelajari kata baharu.','Program bank kata kelas tidak berjalan.'],
  program:{nama:'Bank Kata Seerti', objektif:'Murid dapat menyatakan sinonim dan makna perkataan mengikut konteks.',
   aktiviti:['"Satu Hari Tiga Kata": dinding kata baharu.','Permainan padanan sinonim (kad).','Latihan kamus: cari makna dan bina ayat.','Teka makna berdasarkan ayat sekitar (konteks).'],
   bahan:'Kamus Dewan Pelajar, kad sinonim, dinding kata', kekerapan:'Setiap hari × 10 minit', kpi:'80% murid sasaran betul item kosa kata'}
 },
 'Pemahaman Bertumpu': {
  kemahiran:'Menulis', sp:'3.2.2 / 3.2.3',
  punca:{murid:['Tidak membaca soalan dengan teliti / tidak kenal kata kunci soalan.','Menyalin jawapan tidak lengkap atau tersalah ayat.','Jawapan tidak dalam ayat lengkap; ejaan salah.'],guru:['Kurang latihan teknik menjawab soalan subjektif.'],bahan:['Kurang petikan pendek dengan soalan bertumpu berperingkat.'],persekitaran:['Kurang latihan menulis di rumah.']},
  why:['Murid hilang markah pada soalan pemahaman subjektif.','Jawapan tidak tepat atau tidak lengkap.','Murid tidak mencari jawapan berdasarkan kata kunci dalam petikan.','Teknik menggaris kata kunci belum menjadi amalan.','Tiada rutin latihan menjawab soalan pemahaman berstruktur.'],
  program:{nama:'Jawab Tepat, Ayat Lengkap', objektif:'Murid dapat menjawab soalan pemahaman bertumpu dengan tepat dan lengkap.',
   aktiviti:['Teknik GARIS: garis kata kunci soalan, cari dalam petikan, salin dengan tepat.','Latihan "salin ayat bukti" dengan semakan rakan.','Petikan pendek harian dengan 3 soalan bertumpu.','Senarai semak: huruf besar, noktah, ejaan.'],
   bahan:'Petikan pendek, senarai semak menjawab', kekerapan:'3 kali seminggu × 30 minit', kpi:'80% murid sasaran dapat sekurang-kurangnya 3/4 item pemahaman bertumpu'}
 },
 'Respons Bercapah (KBAT)': {
  kemahiran:'Menulis', sp:'3.2.2',
  punca:{murid:['Memberi pendapat tanpa sebab / tidak menjawab "tindakan + sebab".','Menyalin ayat petikan bulat-bulat.','Melebihi atau terlalu kurang patah perkataan.'],guru:['Kurang pendedahan format jawapan KBAT berskema.'],bahan:['Tiada templat/formula jawapan pendapat.'],persekitaran:['Kurang peluang berbincang dan memberi pendapat.']},
  why:['Murid mendapat markah rendah bagi soalan pendapat.','Jawapan tidak lengkap (tiada sebab/huraian).','Murid tidak tahu struktur jawapan pendapat.','Latihan soalan bercapah kurang dibuat secara bimbingan.','Formula jawapan KBAT belum diajar secara eksplisit.'],
  program:{nama:'Formula Pendapat 2T (Tindakan + Tujuan)', objektif:'Murid dapat memberi dua pendapat beserta sebab dalam ≤30 patah perkataan.',
   aktiviti:['Formula: "Saya akan … supaya/kerana …" × 2.','Perbincangan Think-Pair-Share sebelum menulis.','Latihan berskema: murid menyemak jawapan sendiri dengan rubrik.','Galeri jawapan terbaik.'],
   bahan:'Kad formula, rubrik ringkas, situasi KBAT', kekerapan:'2 kali seminggu × 40 minit', kpi:'Purata skor item KBAT ≥ 3/5'}
 },
 'Penulisan Perenggan': {
  kemahiran:'Menulis', sp:'3.2.1',
  punca:{murid:['Tidak dapat menukar gambar kepada isi/ayat.','Ayat tidak gramatis; tiada penanda wacana.','Tidak menulis dalam satu perenggan seperti diminta.'],guru:['Kurang bimbingan berperingkat (gambar → kata kunci → ayat → perenggan).'],bahan:['Kurang gambar bersiri dan bank frasa.'],persekitaran:['Murid kurang menulis secara kerap.']},
  why:['Markah Bahagian C rendah.','Isi tidak jelas dan ayat tidak gramatis.','Murid tidak tahu langkah membina perenggan daripada grafik.','Latihan penulisan kurang dibimbing secara berperingkat.','Tiada modul penulisan perenggan yang khusus.'],
  program:{nama:'Perenggan Bijak: Gambar → Isi → Huraian', objektif:'Murid dapat menulis satu perenggan berdasarkan grafik dengan dua isi yang jelas.',
   aktiviti:['Peta kata kunci daripada gambar (siapa, buat apa, di mana).','Bina ayat topik + 2 isi + huraian ringkas.','Bank penanda wacana: Selain itu, Di samping itu, Akhir sekali.','Penulisan terkawal → berpandu → bebas.'],
   bahan:'Gambar bersiri, bank frasa, kertas berpetak', kekerapan:'2 kali seminggu × 40 minit', kpi:'Purata markah Bahagian C ≥ 6/10'}
 },
 'Penulisan Karangan': {
  kemahiran:'Menulis', sp:'3.3.1 / 3.3.2',
  punca:{murid:['Karangan pendek, isi tidak berkembang, tiada pendahuluan/penutup.','Banyak kesalahan ejaan, tanda baca dan imbuhan.','Kurang kosa kata deskriptif.'],guru:['Masa membimbing penulisan individu terhad.'],bahan:['Kurang contoh karangan model dan bank frasa menarik.'],persekitaran:['Kurang membaca, maka idea terhad.']},
  why:['Markah Bahagian D rendah.','Karangan tidak lengkap/isi tidak berkembang.','Murid tidak merancang karangan sebelum menulis.','Tiada rangka/templat karangan berasaskan grafik.','PdP penulisan kurang latihan bimbingan dan pengeditan.'],
  program:{nama:'Karangan Grafik 5 Langkah', objektif:'Murid dapat menghasilkan karangan 80–100 patah perkataan yang lengkap dan gramatis.',
   aktiviti:['Rangka 5 langkah: Pendahuluan – Isi 1 – Isi 2 – Isi 3 – Penutup.','Teknik 5W1H berdasarkan grafik.','Bank frasa menarik dan penanda wacana.','Semakan kendiri: ejaan, tanda baca, imbuhan (3.3.2).','Klinik karangan individu bersama guru.'],
   bahan:'Templat rangka, karangan model, bank frasa, senarai semak', kekerapan:'2 kali seminggu × 60 minit', kpi:'Purata markah Bahagian D ≥ 12/20'}
 }
};

// Panduan ikut band markah (digunakan apabila markah item belum diisi)
const BAND = [
 {min:80, nama:'Pengayaan', fokus:['Penulisan Karangan','Respons Bercapah (KBAT)'], teks:'Murid menguasai hampir semua kemahiran. Fokus pengayaan: karangan berkualiti tinggi (kosa kata menarik, peribahasa) dan soalan KBAT.'},
 {min:65, nama:'Pengukuhan', fokus:['Penulisan Karangan','Penulisan Perenggan','Respons Bercapah (KBAT)'], teks:'Kemahiran asas dikuasai. Kelemahan lazim pada penulisan (Bahagian C & D) dan soalan KBAT. Fokus kepada pengembangan isi dan ketepatan bahasa.'},
 {min:50, nama:'Pemulihan Sasaran', fokus:['Penulisan Perenggan','Respons Bercapah (KBAT)','Pemahaman Bertumpu','Kata Berimbuhan'], teks:'Murid menguasai sebahagian kemahiran. Kelemahan lazim: penulisan perenggan, jawapan pendapat dan imbuhan.'},
 {min:35, nama:'Intervensi Intensif', fokus:['Pemahaman Bertumpu','Pemahaman Karya Sastera','Penulisan Perenggan','Kata Nama'], teks:'Penguasaan terhad. Fokus kepada pemahaman asas, menjawab dengan ayat lengkap dan membina perenggan berpandu.'},
 {min:0, nama:'Intervensi Asas', fokus:['Pemahaman Bertumpu','Kata Nama','Kata Tugas','Penulisan Perenggan'], teks:'Penguasaan sangat terhad. Semak kemahiran membaca asas (bacaan mekanis & kefahaman) dan bina ayat mudah sebelum penulisan.'}
];
