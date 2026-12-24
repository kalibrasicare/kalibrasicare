// KalibrasiCare — data.js
// Tahap 5: konstanta pertanyaan dan urutan tahap asisten.
// Tahap 7: fungsi logika rekomendasi & checklist persiapan dinamis.

const DATA = {
  facilityOptions: [
    { id: 'rs', label: 'Rumah Sakit' },
    { id: 'klinik_utama', label: 'Klinik Utama' },
    { id: 'klinik_pratama', label: 'Klinik Pratama' },
    { id: 'praktik_dokter', label: 'Praktik Dokter' },
    { id: 'klinik_gigi', label: 'Klinik Gigi' },
    { id: 'lab_medis', label: 'Laboratorium Medis' }
  ],
  instrumentOptions: [
    { id: 'tensimeter', label: 'Tensimeter', group: 'Diagnostik' },
    { id: 'termometer', label: 'Termometer', group: 'Diagnostik' },
    { id: 'timbangan', label: 'Timbangan Medis', group: 'Diagnostik' },
    { id: 'ecg', label: 'ECG/EKG', group: 'Diagnostik' },
    { id: 'patient_monitor', label: 'Patient Monitor', group: 'Monitoring' },
    { id: 'inkubator', label: 'Inkubator', group: 'Terapi' },
    { id: 'ventilator', label: 'Ventilator', group: 'Terapi' },
    { id: 'suction_pump', label: 'Suction Pump', group: 'Terapi' },
    { id: 'blood_warmer', label: 'Blood Warmer', group: 'Terapi' },
    { id: 'defibrillator', label: 'Defibrillator', group: 'Terapi' },
    { id: 'lab_instruments', label: 'Instrumen Laboratorium', group: 'Laboratorium' },
    { id: 'other', label: 'Lainnya' }
  ],
  historyOptions: [
    { id: 'done', label: 'Sudah pernah dikalibrasi' },
    { id: 'never', label: 'Belum pernah' },
    { id: 'unknown', label: 'Tidak mengetahui' },
    { id: 'no_docs', label: 'Dokumen tidak ditemukan' }
  ],
  barrierOptions: [
    { id: 'procedure', label: 'Tidak memahami prosedur' },
    { id: 'provider', label: 'Tidak mengetahui penyedia jasa' },
    { id: 'cost', label: 'Biaya' },
    { id: 'time', label: 'Waktu' },
    { id: 'location', label: 'Lokasi layanan' },
    { id: 'scope', label: 'Tidak memahami ruang lingkup layanan' },
    { id: 'none', label: 'Tidak mengalami hambatan' },
    { id: 'other', label: 'Lainnya' }
  ]
};

const STEPS = [
  {
    id: 'facility',
    question: 'Fasilitas kesehatan apa yang Anda kelola?',
    hint: 'Pilih satu yang paling sesuai.',
    type: 'single',
    optionKey: 'facilityOptions',
    info: 'Jenis fasilitas membantu kami menyesuaikan contoh instrumen dan langkah persiapan yang relevan.'
  },
  {
    id: 'instruments',
    question: 'Instrumen apa saja yang Anda gunakan?',
    hint: 'Pilih semua yang sesuai. Jika tidak yakin, pilih "Lainnya".',
    type: 'multi',
    optionKey: 'instrumentOptions',
    grouped: true,
    info: 'Pilihan instrumen membantu menyusun daftar awal yang perlu Anda periksa.'
  },
  {
    id: 'history',
    question: 'Bagaimana riwayat kalibrasi alat Anda?',
    hint: 'Pilih satu kondisi yang paling mendekati.',
    type: 'single',
    optionKey: 'historyOptions',
    info: 'Status riwayat membantu menentukan apakah Anda perlu memeriksa dokumen atau mengidentifikasi riwayat alat.'
  },
  {
    id: 'barriers',
    question: 'Apa hambatan yang Anda alami?',
    hint: 'Pilih semua yang sesuai. Pilihan "Tidak mengalami hambatan" bersifat eksklusif.',
    type: 'multi',
    optionKey: 'barrierOptions',
    info: 'Hambatan membantu kami menyusun langkah persiapan yang lebih relevan untuk Anda.'
  }
];

function findOptionById(list, id) {
  if (!list || !id) return null;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return null;
}

function buildPreparationChecklist(state) {
  var checklist = [
    'Daftar alat: nama, merek, model, nomor seri',
    'Spesifikasi alat dan parameter pengukuran',
    'Dokumen riwayat kalibrasi (jika ada)',
    'Catatan pemeliharaan internal (jika ada)',
    'Nama dan kontak penanggung jawab internal'
  ];

  if (state.history === 'never' || state.history === 'unknown' || state.history === 'no_docs') {
    checklist.push('Riwayat penggunaan dan catatan perbaikan alat');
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
  var history = findOptionById(DATA.historyOptions, state.history);
  var barriers = (state.barriers || [])
    .map(function (id) { return findOptionById(DATA.barrierOptions, id); })
    .filter(Boolean);

  if (history) {
    if (history.id === 'never') {
      recs.push('Lakukan inventaris alat: catat nama alat, merek, model, dan nomor seri. Konsultasikan kebutuhan awal kepada penyedia atau unit internal yang kompeten.');
    } else if (history.id === 'done') {
      recs.push('Periksa dokumen kalibrasi: catat tanggal, spesifikasi alat, parameter pengukuran, dan hasil yang diterima. Jangan menyimpulkan kepatuhan hanya dari ada atau tidaknya sertifikat.');
    } else if (history.id === 'unknown') {
      recs.push('Periksa dokumen internal, label alat, dan catatan pemeliharaan. Tanyakan riwayat kepada pengelola sebelumnya bila memungkinkan.');
    } else if (history.id === 'no_docs') {
      recs.push('Susun daftar alat dengan identitas lengkap (merek, model, nomor seri). Siapkan pertanyaan untuk penyedia mengenai kemungkinan penelusuran riwayat.');
    }
  }

  barriers.forEach(function (b) {
    switch (b.id) {
      case 'procedure':
        recs.push('Pelajari istilah dasar kalibrasi di Pusat Pengetahuan. Siapkan daftar pertanyaan awal untuk penyedia.');
        break;
      case 'provider':
        recs.push('Siapkan daftar alat, spesifikasi, parameter pengukuran, dan dokumen riwayat sebelum meminta konsultasi kepada penyedia jasa.');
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
    recs.push('Sebagai ' + facility.label + ', siapkan daftar inventaris alat dan penanggung jawab internal sebelum menghubungi penyedia layanan.');
  }

  if (recs.length === 0) {
    recs.push('Lengkapi pilihan Anda di halaman Asisten untuk mendapatkan rekomendasi awal.');
  }

  return recs;
}