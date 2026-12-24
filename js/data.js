// KalibrasiCare — data.js
// Tahap 5: konstanta pertanyaan dan urutan tahap asisten.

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