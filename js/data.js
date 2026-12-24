// KalibrasiCare — data.js
// Tahap 10.1: perluasan opsi, 6 tahap asisten, logika kondisional, rekomendasi terstruktur

const DATA = {
  facilityOptions: [
    { id: 'rs_umum', label: 'Rumah Sakit Umum', info: 'Fasilitas dengan layanan rawat inap dan berbagai unit pelayanan; inventaris alat biasanya beragam.' },
    { id: 'rs_khusus', label: 'Rumah Sakit Khusus / RSIA', info: 'Rumah sakit dengan kekhususan layanan (mis. ibu dan anak); perhatikan alat pada unit khusus.' },
    { id: 'klinik_utama', label: 'Klinik Utama', info: 'Klinik dengan pelayanan lebih luas dari pratama; biasanya memiliki lebih banyak jenis alat.' },
    { id: 'klinik_pratama', label: 'Klinik Pratama', info: 'Klinik pelayanan dasar; fokus awal pada alat pengukuran dasar dan tindakan umum.' },
    { id: 'praktik_dokter', label: 'Praktik Dokter Mandiri', info: 'Praktik perorangan; inventaris alat biasanya lebih ringkas namun tetap perlu dipetakan.' },
    { id: 'klinik_gigi', label: 'Klinik Gigi', info: 'Fasilitas pelayanan gigi; perhatikan alat ukur dan peralatan tindakan yang membutuhkan verifikasi.' },
    { id: 'lab_medis', label: 'Laboratorium Medis', info: 'Laboratorium memiliki instrumen ukur khusus; kesesuaian ruang lingkup perlu dikonfirmasi ke penyedia.' },
    { id: 'other', label: 'Lainnya', info: 'Jenis fasilitas lain dapat disesuaikan konteksnya saat konsultasi awal.' }
  ],

  roleOptions: [
    { id: 'owner', label: 'Pemilik Fasilitas', info: 'Peran pemilik membantu melihat kebutuhan dari sisi keputusan dan anggaran.' },
    { id: 'dokter_pj', label: 'Dokter Penanggung Jawab', info: 'Penanggung jawab medis dapat memprioritaskan alat berdasarkan dampak klinis.' },
    { id: 'pengelola', label: 'Kepala / Pengelola Klinik', info: 'Pengelola mengoordinasikan inventaris, jadwal, dan penyedia layanan.' },
    { id: 'pj_alat', label: 'Penanggung Jawab Peralatan', info: 'Petugas peralatan menjadi kunci pendataan riwayat dan dokumen kalibrasi.' },
    { id: 'admin', label: 'Tenaga Administrasi', info: 'Administrasi membantu menyiapkan dokumen dan komunikasi dengan penyedia.' },
    { id: 'nakes', label: 'Tenaga Kesehatan', info: 'Tenaga kesehatan dapat memberi masukan frekuensi penggunaan dan kondisi alat.' },
    { id: 'other', label: 'Lainnya', info: 'Peran lain tetap dapat menggunakan ringkasan untuk bahan diskusi internal.' }
  ],

  locationOptions: [
    { id: 'x_koto', label: 'X Koto (Sepuluh Koto)', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'batipuh', label: 'Batipuh', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'batipuh_selatan', label: 'Batipuh Selatan', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'pariangan', label: 'Pariangan', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'rambatan', label: 'Rambatan', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'lima_kaum', label: 'Lima Kaum (Batusangkar)', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'tanjung_emas', label: 'Tanjung Emas', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'padang_ganting', label: 'Padang Ganting', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'lintau_buo', label: 'Lintau Buo', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'lintau_buo_utara', label: 'Lintau Buo Utara', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'sungayang', label: 'Sungayang', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'sungai_tarab', label: 'Sungai Tarab', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'salimpaung', label: 'Salimpaung', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'tanjung_baru', label: 'Tanjung Baru', info: 'Wilayah Kabupaten Tanah Datar.' },
    { id: 'luar_tanah_datar', label: 'Di luar Kabupaten Tanah Datar', info: 'Wilayah di luar fokus utama penelitian.' },
    { id: 'unknown', label: 'Tidak disebutkan', info: 'Lokasi boleh tidak disebutkan.' }
  ],

  instrumentOptions: [
    { id: 'tensimeter', label: 'Tensimeter', group: 'Pengukuran Dasar', info: 'Alat ukur tekanan darah; kesesuaian parameter dan metode perlu dikonfirmasi ke penyedia.' },
    { id: 'termometer', label: 'Termometer Klinis', group: 'Pengukuran Dasar', info: 'Alat ukur suhu; verifikasi rentang ukur dan metode yang digunakan.' },
    { id: 'timbangan_medis', label: 'Timbangan Medis', group: 'Pengukuran Dasar', info: 'Alat ukur berat badan; perhatikan kapasitas dan ketelitian.' },
    { id: 'timbangan_bayi', label: 'Timbangan Bayi', group: 'Pengukuran Dasar', info: 'Alat ukur berat bayi; kesesuaian layanan dikonfirmasi berdasarkan spesifikasi.' },

    { id: 'ecg', label: 'ECG / EKG', group: 'Pemantauan & Diagnosis', info: 'Perekam aktivitas listrik jantung; verifikasi sesuai spesifikasi alat dan metode.' },
    { id: 'patient_monitor', label: 'Patient Monitor', group: 'Pemantauan & Diagnosis', info: 'Pemantau tanda vital; parameter yang dicek dapat berbeda tiap alat.' },
    { id: 'pulse_oximeter', label: 'Pulse Oximeter', group: 'Pemantauan & Diagnosis', info: 'Pengukur saturasi oksigen; kesesuaian ruang lingkup perlu dikonfirmasi.' },

    { id: 'inkubator', label: 'Inkubator', group: 'Perawatan & Tindakan', info: 'Pengatur suhu/kelembapan bayi; verifikasi parameter pengukuran yang relevan.' },
    { id: 'ventilator', label: 'Ventilator', group: 'Perawatan & Tindakan', info: 'Bantuan pernapasan; pemeriksaan mengikuti spesifikasi pabrikan dan metode yang berlaku.' },
    { id: 'suction_pump', label: 'Suction Pump', group: 'Perawatan & Tindakan', info: 'Pengisap cairan; verifikasi tekanan dan parameter terkait.' },
    { id: 'defibrillator', label: 'Defibrillator', group: 'Perawatan & Tindakan', info: 'Kejut listrik jantung; perhatikan spesifikasi energi dan metode pemeriksaan.' },
    { id: 'blood_warmer', label: 'Blood Warmer', group: 'Perawatan & Tindakan', info: 'Penghangat darah; verifikasi pengaturan suhu dan parameter keamanan.' },
    { id: 'infusion_pump', label: 'Infusion Pump', group: 'Perawatan & Tindakan', info: 'Pengatur laju infus; kesesuaian laju/volume perlu dikonfirmasi.' },
    { id: 'operation_lamp', label: 'Operation Lamp', group: 'Perawatan & Tindakan', info: 'Lampu operasi; pemeriksaan mengikuti ketentuan yang berlaku.' },

    { id: 'timbangan_analitik', label: 'Timbangan Analitik', group: 'Laboratorium', info: 'Timbangan presisi untuk laboratorium; verifikasi sesuai spesifikasi.' },
    { id: 'mikropipet', label: 'Mikropipet', group: 'Laboratorium', info: 'Alat ukur volume mikro; kesesuaian metode dan ruang lingkup perlu dikonfirmasi.' },
    { id: 'ph_meter', label: 'pH Meter', group: 'Laboratorium', info: 'Pengukur pH; verifikasi larutan standar dan metode pengukuran.' },
    { id: 'conductivity_meter', label: 'Conductivity Meter', group: 'Laboratorium', info: 'Pengukur daya hantar; verifikasi rentang dan metode.' },
    { id: 'lab_volumetric', label: 'Alat Ukur Volumetrik Lab', group: 'Laboratorium', info: 'Alat ukur volume laboratorium; kesesuaian layanan perlu dikonfirmasi.' },

    { id: 'other', label: 'Alat tidak tersedia dalam daftar', info: 'Tuliskan nama alat tambahan (opsional) agar dapat dibahas saat konsultasi.' }
  ],

  countOptions: [
    { id: '1', label: '1 unit', info: 'Jumlah satu unit memudahkan pendataan awal.' },
    { id: '2_5', label: '2–5 unit', info: 'Kelompokkan alat sejenis untuk memudahkan pemeriksaan.' },
    { id: '6_10', label: '6–10 unit', info: 'Dengan jumlah ini, inventaris tertulis sangat membantu.' },
    { id: 'gt_10', label: 'Lebih dari 10 unit', info: 'Prioritaskan alat berdasarkan frekuensi penggunaan.' },
    { id: 'unknown', label: 'Tidak mengetahui', info: 'Tidak masalah; dapat dicek bertahap melalui catatan internal.' }
  ],

  frequencyOptions: [
    { id: 'daily', label: 'Setiap hari', info: 'Frekuensi tinggi biasanya menjadi pertimbangan prioritas pemeriksaan.' },
    { id: 'weekly', label: 'Beberapa kali seminggu', info: 'Catat pola penggunaan untuk bahan diskusi dengan penyedia.' },
    { id: 'occasionally', label: 'Sesekali', info: 'Pertimbangkan kondisi alat dan rekomendasi pabrikan.' },
    { id: 'rarely', label: 'Jarang', info: 'Pastikan alat masih berfungsi saat digunakan.' },
    { id: 'unused', label: 'Tidak digunakan saat ini', info: 'Alat tidak digunakan tetap perlu status yang jelas.' },
    { id: 'unknown', label: 'Tidak mengetahui', info: 'Dapat ditanyakan kepada petugas yang menggunakan alat.' }
  ],

  historyOptions: [
    { id: 'routine', label: 'Sudah rutin sesuai jadwal', info: 'Periksa tanggal, spesifikasi alat, parameter, dan hasil yang diterima. Jangan menyimpulkan kepatuhan hanya dari sertifikat.' },
    { id: 'partial', label: 'Sebagian alat sudah pernah', info: 'Petakan alat mana yang sudah tercakup dan mana yang belum.' },
    { id: 'never', label: 'Belum pernah', info: 'Mulai dari inventaris alat dan konsultasi awal ke penyedia/unit kompeten. Belum pernah tidak otomatis berarti melanggar hukum.' },
    { id: 'unknown', label: 'Tidak mengetahui riwayat', info: 'Periksa dokumen internal, label alat, dan catatan pemeliharaan.' }
  ],

  documentOptions: [
    { id: 'available', label: 'Tersedia lengkap', info: 'Pastikan dokumen mudah ditemukan dan mencakup identitas alat.' },
    { id: 'partial', label: 'Tersedia sebagian', info: 'Lengkapi alat yang belum memiliki dokumen.' },
    { id: 'unavailable', label: 'Tidak tersedia', info: 'Susun ulang daftar alat dan tanyakan penelusuran riwayat ke penyedia.' },
    { id: 'never_had', label: 'Belum pernah memiliki', info: 'Mulai buat catatan inventaris sederhana.' },
    { id: 'unknown', label: 'Tidak mengetahui', info: 'Tanyakan kepada pengelola atau petugas sebelumnya.' }
  ],

  scheduleOptions: [
    { id: 'manufacturer', label: 'Mengikuti rekomendasi pabrik', info: 'Simpan buku manual/spesifikasi sebagai rujukan.' },
    { id: 'regulation', label: 'Mengikuti ketentuan yang berlaku', info: 'Pastikan ketentuan yang dirujuk sesuai dengan kondisi fasilitas.' },
    { id: 'provider', label: 'Mengikuti pengingat penyedia', info: 'Catat kontak dan jadwal yang disepakati.' },
    { id: 'internal', label: 'Pencatatan internal', info: 'Rapikan pencatatan agar mudah ditelusuri.' },
    { id: 'none', label: 'Tidak memiliki jadwal khusus', info: 'KalibrasiCare tidak menetapkan interval universal; diskusikan dengan penyedia.' },
    { id: 'unknown', label: 'Tidak mengetahui', info: 'Perlu ditanyakan kepada penanggung jawab peralatan.' }
  ],

  barrierOptions: [
    { id: 'procedure', label: 'Tidak memahami prosedur', info: 'Pelajari istilah dasar di Pusat Pengetahuan dan siapkan pertanyaan awal.' },
    { id: 'provider', label: 'Tidak mengetahui penyedia jasa', info: 'Periksa kompetensi dan ruang lingkup laboratorium sebelum memilih penyedia.' },
    { id: 'which_instrument', label: 'Tidak tahu alat mana yang perlu diperiksa', info: 'Gunakan daftar inventaris dan frekuensi penggunaan untuk menyusun prioritas.' },
    { id: 'cost', label: 'Biaya', info: 'Siapkan daftar alat dan tanyakan komponen biaya saat meminta penawaran; KalibrasiCare tidak mengarang tarif.' },
    { id: 'time', label: 'Waktu', info: 'Kelompokkan alat dan tanyakan ketersediaan jadwal layanan.' },
    { id: 'location', label: 'Lokasi penyedia', info: 'Tanyakan opsi layanan di lokasi atau penjadwalan kunjungan.' },
    { id: 'documents', label: 'Sulit mengelola dokumen', info: 'Gunakan checklist dokumen dan pencatatan inventaris sederhana.' },
    { id: 'scope', label: 'Tidak memahami ruang lingkup layanan', info: 'Kesesuaian harus dikonfirmasi berdasarkan spesifikasi alat, parameter, metode, dan ruang lingkup laboratorium.' },
    { id: 'none', label: 'Tidak mengalami hambatan', info: 'Fokus pada verifikasi dokumen dan persiapan konsultasi.' },
    { id: 'other', label: 'Lainnya', info: 'Tuliskan catatan singkat bila diperlukan.' }
  ],

  needOptions: [
    { id: 'explanation', label: 'Penjelasan dasar kalibrasi', info: 'Tersedia ringkas di Pusat Pengetahuan.' },
    { id: 'which_instruments', label: 'Informasi jenis alat yang dapat dilayani', info: 'Konfirmasikan berdasarkan ruang lingkup laboratorium yang relevan.' },
    { id: 'procedure', label: 'Informasi prosedur', info: 'Siapkan daftar pertanyaan awal untuk penyedia.' },
    { id: 'documents', label: 'Panduan dokumen', info: 'Gunakan checklist persiapan pada hasil.' },
    { id: 'provider', label: 'Informasi penyedia jasa', info: 'Periksa kompetensi dan cakupan layanan laboratorium.' },
    { id: 'quotation', label: 'Cara meminta penawaran', info: 'Sertakan daftar alat, spesifikasi, parameter, dan lokasi.' },
    { id: 'inventory', label: 'Pengelolaan inventaris', info: 'Catat merek, model, nomor seri, dan penanggung jawab.' },
    { id: 'history_tracking', label: 'Pemantauan riwayat kalibrasi', info: 'Simpan dokumen dan tanggal agar mudah ditelusuri.' },
    { id: 'unsure', label: 'Belum yakin / semua informasi', info: 'Ringkasan akan menampilkan panduan umum.' }
  ],

  followUpOptions: [
    { id: 'learn_more', label: 'Ingin mempelajari lebih lanjut', info: 'Buka Pusat Pengetahuan untuk materi dasar.' },
    { id: 'check_docs', label: 'Ingin memeriksa dokumen dulu', info: 'Gunakan checklist persiapan sebelum berkonsultasi.' },
    { id: 'find_provider', label: 'Ingin mencari penyedia jasa', info: 'Siapkan daftar alat dan pertanyaan ruang lingkup.' },
    { id: 'service_info', label: 'Ingin informasi layanan', info: 'Tanyakan komponen layanan dan jadwal kepada penyedia.' },
    { id: 'consult', label: 'Ingin berkonsultasi', info: 'Bawa ringkasan ini sebagai bahan awal konsultasi.' },
    { id: 'not_yet', label: 'Belum membutuhkan layanan', info: 'Ringkasan tetap dapat disimpan untuk arsip internal.' }
  ]
};

const STEPS = [
  {
    id: 'facility',
    stage: 'Tahap 1: Profil Fasilitas',
    question: 'Fasilitas kesehatan apa yang Anda kelola?',
    hint: 'Pilih satu yang paling sesuai.',
    type: 'single',
    optionKey: 'facilityOptions',
    info: 'Jenis fasilitas membantu menyesuaikan contoh instrumen dan langkah persiapan.'
  },
  {
    id: 'role',
    stage: 'Tahap 1: Profil Fasilitas',
    question: 'Apa posisi Anda di fasilitas?',
    hint: 'Pilih satu peran yang paling mendekati.',
    type: 'single',
    optionKey: 'roleOptions',
    info: 'Peran membantu melihat kebutuhan dari sudut pandang operasional Anda.'
  },
  {
    id: 'location',
    stage: 'Tahap 1: Profil Fasilitas',
    question: 'Di wilayah kecamatan mana fasilitas berada?',
    hint: 'Pilih wilayah di Kabupaten Tanah Datar, atau "Tidak disebutkan".',
    type: 'single',
    optionKey: 'locationOptions',
    info: 'Lokasi kecamatan cukup untuk konteks wilayah; alamat lengkap tidak diminta.'
  },
  {
    id: 'instruments',
    stage: 'Tahap 2: Instrumen',
    question: 'Instrumen apa saja yang Anda gunakan?',
    hint: 'Pilih semua yang sesuai. Jika tidak ada di daftar, pilih "Alat tidak tersedia dalam daftar".',
    type: 'multi',
    optionKey: 'instrumentOptions',
    grouped: true,
    info: 'Pilihan instrumen membantu menyusun daftar awal yang perlu diperiksa.'
  },
  {
    id: 'count',
    stage: 'Tahap 3: Jumlah & Penggunaan',
    question: 'Berapa kisaran jumlah unit instrumen yang Anda miliki?',
    hint: 'Perkiraan kasar saja sudah cukup.',
    type: 'single',
    optionKey: 'countOptions',
    info: 'Rentang jumlah membantu menilai skala pendataan awal.',
    when: function (s) { return s.instruments && s.instruments.length > 0; }
  },
  {
    id: 'frequency',
    stage: 'Tahap 3: Jumlah & Penggunaan',
    question: 'Seberapa sering instrumen tersebut digunakan?',
    hint: 'Pilih yang paling menggambarkan kondisi umum.',
    type: 'single',
    optionKey: 'frequencyOptions',
    info: 'Frekuensi penggunaan dapat membantu menyusun prioritas.',
    when: function (s) { return s.instruments && s.instruments.length > 0; }
  },
  {
    id: 'history',
    stage: 'Tahap 4: Riwayat, Dokumen & Jadwal',
    question: 'Bagaimana riwayat kalibrasi alat Anda?',
    hint: 'Pilih satu kondisi yang paling mendekati.',
    type: 'single',
    optionKey: 'historyOptions',
    info: 'Status riwayat membantu menentukan apakah Anda perlu memeriksa dokumen atau mengidentifikasi riwayat alat.'
  },
  {
    id: 'documents',
    stage: 'Tahap 4: Riwayat, Dokumen & Jadwal',
    question: 'Bagaimana ketersediaan dokumen kalibrasi Anda?',
    hint: 'Pilih satu kondisi yang paling mendekati.',
    type: 'single',
    optionKey: 'documentOptions',
    info: 'Ketersediaan dokumen memudahkan penelusuran riwayat alat.',
    when: function (s) { return s.history && s.history !== 'never'; }
  },
  {
    id: 'schedule',
    stage: 'Tahap 4: Riwayat, Dokumen & Jadwal',
    question: 'Bagaimana jadwal kalibrasi dikelola saat ini?',
    hint: 'Pilih satu yang paling mendekati.',
    type: 'single',
    optionKey: 'scheduleOptions',
    info: 'KalibrasiCare tidak menetapkan interval universal; jadwal mengikuti spesifikasi alat dan ketentuan yang berlaku.'
  },
  {
    id: 'barriers',
    stage: 'Tahap 5: Hambatan & Kebutuhan',
    question: 'Apa hambatan yang Anda alami?',
    hint: 'Pilih semua yang sesuai. "Tidak mengalami hambatan" bersifat eksklusif.',
    type: 'multi',
    optionKey: 'barrierOptions',
    info: 'Hambatan membantu kami menyusun langkah persiapan yang lebih relevan untuk Anda.'
  },
  {
    id: 'needs',
    stage: 'Tahap 5: Hambatan & Kebutuhan',
    question: 'Informasi apa yang Anda butuhkan saat ini?',
    hint: 'Pilih semua yang sesuai, atau pilih "Belum yakin / semua informasi".',
    type: 'multi',
    optionKey: 'needOptions',
    exclusiveId: 'unsure',
    info: 'Kebutuhan informasi membantu menyusun ringkasan dan langkah berikutnya.'
  },
  {
    id: 'followUp',
    stage: 'Tahap 6: Tindak Lanjut',
    question: 'Apa langkah yang Anda inginkan setelah ini?',
    hint: 'Pilih satu yang paling sesuai.',
    type: 'single',
    optionKey: 'followUpOptions',
    info: 'Ketertarikan tidak mengikat sebagai keputusan pembelian; hanya membantu menyiapkan langkah berikutnya.'
  }
];

function findOptionById(list, id) {
  if (!list || !id) return null;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function getActiveSteps(state) {
  return STEPS.filter(function (step) {
    if (typeof step.when === 'function') {
      try { return !!step.when(state); } catch (e) { return true; }
    }
    return true;
  });
}

function getLabel(listKey, id) {
  var list = DATA[listKey];
  var opt = findOptionById(list, id);
  return opt ? opt.label : '';
}

function getInstrumentsText(state, includeNote) {
  if (!state.instruments || state.instruments.length === 0) return '';
  var note = (state.note || '').trim();
  return state.instruments.map(function (id) {
    var opt = findOptionById(DATA.instrumentOptions, id);
    if (!opt) return '';
    if (id === 'other' && includeNote && note) return 'Lainnya: ' + note;
    return opt.label;
  }).filter(Boolean).join(', ');
}

function getBarriersText(state, includeNote) {
  if (!state.barriers || state.barriers.length === 0) return '';
  var note = (state.note || '').trim();
  return state.barriers.map(function (id) {
    var opt = findOptionById(DATA.barrierOptions, id);
    if (!opt) return '';
    if (id === 'other' && includeNote && note) return 'Lainnya: ' + note;
    return opt.label;
  }).filter(Boolean).join(', ');
}

function getNeedsText(state) {
  if (!state.needs || state.needs.length === 0) return '';
  return state.needs.map(function (id) {
    var opt = findOptionById(DATA.needOptions, id);
    return opt ? opt.label : '';
  }).filter(Boolean).join(', ');
}

function buildPreparationChecklist(state) {
  var checklist = [
    'Daftar alat: nama, merek, model, nomor seri',
    'Spesifikasi alat dan parameter pengukuran',
    'Dokumen riwayat kalibrasi (jika ada)',
    'Catatan pemeliharaan internal (jika ada)',
    'Nama dan kontak penanggung jawab internal'
  ];

  if (!state.history || state.history === 'never' || state.history === 'unknown') {
    checklist.push('Riwayat penggunaan dan catatan perbaikan alat');
  }
  if (state.documents === 'partial' || state.documents === 'unavailable' || state.documents === 'never_had') {
    checklist.push('Daftar dokumen yang perlu dilengkapi atau ditelusuri');
  }
  if (state.schedule === 'none' || state.schedule === 'unknown') {
    checklist.push('Rujukan jadwal internal / rekomendasi pabrikan untuk didiskusikan');
  }
  if (state.barriers && state.barriers.indexOf('provider') >= 0) {
    checklist.push('Daftar pertanyaan untuk penyedia jasa kalibrasi');
  }
  if (state.barriers && state.barriers.indexOf('scope') >= 0) {
    checklist.push('Pertanyaan tentang ruang lingkup layanan laboratorium yang relevan');
  }
  if (state.barriers && state.barriers.indexOf('procedure') >= 0) {
    checklist.push('Ringkasan istilah dasar dan prosedur awal kalibrasi');
  }
  if (state.barriers && state.barriers.indexOf('documents') >= 0) {
    checklist.push('Format pencatatan inventaris dan dokumen sederhana');
  }

  var note = (state.note || '').trim();
  if (note && (
    (state.instruments && state.instruments.indexOf('other') >= 0) ||
    (state.barriers && state.barriers.indexOf('other') >= 0)
  )) {
    checklist.push('Catatan khusus Anda: ' + note);
  }

  return checklist;
}

function buildRecommendations(state) {
  var recs = [];
  var facility = findOptionById(DATA.facilityOptions, state.facility);
  var role = findOptionById(DATA.roleOptions, state.role);
  var history = findOptionById(DATA.historyOptions, state.history);
  var barriers = (state.barriers || [])
    .map(function (id) { return findOptionById(DATA.barrierOptions, id); })
    .filter(Boolean);

  if (history) {
    if (history.id === 'routine') {
      recs.push('Periksa dokumen kalibrasi: catat tanggal, spesifikasi alat, parameter pengukuran, dan hasil yang diterima. Jangan menyimpulkan kepatuhan hanya dari ada atau tidaknya sertifikat.');
    } else if (history.id === 'partial') {
      recs.push('Petakan alat mana yang sudah tercakup dan mana yang belum, lalu diskusikan dengan penyedia atau unit internal.');
    } else if (history.id === 'never') {
      recs.push('Lakukan inventaris alat: catat nama alat, merek, model, dan nomor seri. Konsultasikan kebutuhan awal kepada penyedia atau unit internal yang kompeten.');
    } else if (history.id === 'unknown') {
      recs.push('Periksa dokumen internal, label alat, dan catatan pemeliharaan. Tanyakan riwayat kepada pengelola sebelumnya bila memungkinkan.');
    }
  }

  if (state.documents === 'partial' || state.documents === 'unavailable' || state.documents === 'never_had') {
    recs.push('Susun daftar dokumen yang tersedia dan yang belum, agar penelusuran riwayat lebih mudah.');
  }

  if (state.schedule === 'none' || state.schedule === 'unknown') {
    recs.push('Diskusikan jadwal pemeriksaan mengikuti rekomendasi pabrikan dan ketentuan yang berlaku; KalibrasiCare tidak menentukan interval universal.');
  }

  barriers.forEach(function (b) {
    switch (b.id) {
      case 'procedure':
        recs.push('Pelajari istilah dasar kalibrasi di Pusat Pengetahuan. Siapkan daftar pertanyaan awal untuk penyedia.');
        break;
      case 'provider':
        recs.push('Siapkan daftar alat, spesifikasi, parameter pengukuran, dan dokumen riwayat sebelum meminta konsultasi; periksa kompetensi dan ruang lingkup laboratorium.');
        break;
      case 'which_instrument':
        recs.push('Gunakan daftar inventaris dan frekuensi penggunaan untuk memprioritaskan alat yang perlu diperiksa lebih lanjut.');
        break;
      case 'cost':
        recs.push('Prioritaskan alat berdasarkan frekuensi penggunaan dan dampak klinis. Tanyakan komponen biaya kepada penyedia tanpa mengasumsikan tarif.');
        break;
      case 'time':
        recs.push('Kelompokkan alat berdasarkan jadwal penggunaan. Tanyakan ketersediaan jadwal layanan kepada penyedia.');
        break;
      case 'location':
        recs.push('Tanyakan opsi layanan di lokasi fasilitas atau penjadwalan kunjungan kepada penyedia.');
        break;
      case 'documents':
        recs.push('Gunakan format pencatatan sederhana: identitas alat, tanggal kalibrasi, parameter, dan hasil.');
        break;
      case 'scope':
        recs.push('Kesesuaian ruang lingkup harus dikonfirmasi berdasarkan spesifikasi alat, parameter pengukuran, metode, dan laboratorium yang relevan.');
        break;
      case 'none':
        recs.push('Fokus pada verifikasi dokumen kalibrasi dan persiapan konsultasi awal.');
        break;
      case 'other':
        recs.push('Catat hambatan spesifik Anda dan diskusikan dengan penyedia atau unit internal yang relevan.');
        break;
    }
  });

  if (state.instruments && state.instruments.length > 0) {
    recs.push('Identifikasi instrumen yang Anda pilih. Untuk setiap alat, catat merek, model, nomor seri, dan parameter pengukuran utama sebagai bahan konsultasi.');
  }

  if (facility) {
    recs.push('Sebagai ' + facility.label + (role ? ' (' + role.label + ')' : '') + ', siapkan daftar inventaris alat dan penanggung jawab internal sebelum menghubungi penyedia layanan.');
  }

  if (state.followUp) {
    var fu = findOptionById(DATA.followUpOptions, state.followUp);
    if (fu) recs.push('Langkah yang Anda inginkan: ' + fu.label + '. ' + fu.info);
  }

  if (recs.length === 0) {
    recs.push('Lengkapi pilihan Anda di halaman Asisten untuk mendapatkan rekomendasi awal.');
  }

  return recs;
}