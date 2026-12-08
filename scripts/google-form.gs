/**
 * Mewing Academy: membuat Google Form untuk kritik & saran.
 *
 * Cara pakai (sekali saja):
 * 1. Buka https://script.google.com dan login dengan akun Google tim.
 * 2. Klik "Proyek baru", hapus isi Code.gs, lalu tempel seluruh file ini.
 * 3. Pilih fungsi "buatSemua" di toolbar, klik "Jalankan", lalu izinkan akses.
 * 4. Buka "Log eksekusi". Salin blok "SALIN KE KODE WEBSITE" untuk dimasukkan
 *    ke frontend/src/lib/feedback.ts.
 *
 * Yang dibuat:
 * - Form "Kuesioner Mewing Academy": 16 pertanyaan tentang website.
 * - Form "Kritik & Saran dari Website": tempat kotak Kritik & Saran di website
 *   mengirim tulisan pengguna. Form ini tidak perlu dibuka manusia.
 * - Spreadsheet "Data Masukan Mewing Academy": jawaban kedua form masuk ke sini,
 *   ditambah tab "Ringkasan" berisi jumlah jawaban dan rata-rata nilai.
 */

var NAMA_SPREADSHEET = 'Data Masukan Mewing Academy';
var TAB_KUESIONER = 'Kuesioner';
var TAB_WEBSITE = 'Kritik & Saran Website';
var TAB_RINGKASAN = 'Ringkasan';

/** Pertanyaan skala 1-5 yang dirata-rata di tab Ringkasan. */
var SKALA = [
  ['Seberapa mudah website Mewing Academy digunakan?', 'Sangat sulit', 'Sangat mudah'],
  ['Seberapa menarik tampilan website untuk anak?', 'Tidak menarik', 'Sangat menarik'],
  ['Seberapa sesuai materi pelajaran dengan usia anak?', 'Tidak sesuai', 'Sangat sesuai'],
  ['Seberapa membantu Tanya Mewy dalam menjawab pertanyaan?', 'Tidak membantu', 'Sangat membantu'],
  ['Seberapa cepat website terbuka dan berjalan?', 'Sangat lambat', 'Sangat cepat'],
];
var REKOMENDASI = 'Seberapa mungkin kamu merekomendasikan Mewing Academy ke orang lain?';

function buatSemua() {
  var ss = SpreadsheetApp.create(NAMA_SPREADSHEET);
  var kuesioner = buatKuesioner_();
  var kotak = buatFormWebsite_();

  kuesioner.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  kotak.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();

  // Buka ulang supaya tab jawaban yang baru dibuat ikut terbaca.
  ss = SpreadsheetApp.openById(ss.getId());
  gantiNamaTabJawaban_(ss, kuesioner, TAB_KUESIONER);
  gantiNamaTabJawaban_(ss, kotak, TAB_WEBSITE);
  buatRingkasan_(ss);

  var config = ambilConfigWebsite_(kotak);
  var linkKuesioner = kuesioner.getPublishedUrl();
  try {
    linkKuesioner = kuesioner.shortenFormUrl(linkKuesioner);
  } catch (e) {
    // Link panjang tetap bisa dipakai.
  }

  Logger.log(
    [
      '',
      '=== SALIN KE KODE WEBSITE ===',
      'FORM_RESPONSE_URL=' + config.formResponseUrl,
      'ENTRY_KRITIK=' + config.kritik,
      'ENTRY_SARAN=' + config.saran,
      'ENTRY_SUMBER=' + config.sumber,
      'ENTRY_BAHASA=' + config.bahasa,
      'KUESIONER_URL=' + linkKuesioner,
      '=== SELESAI ===',
      '',
      'Spreadsheet (semua jawaban): ' + ss.getUrl(),
      'Edit kuesioner: ' + kuesioner.getEditUrl(),
      'Edit form website: ' + kotak.getEditUrl(),
    ].join('\n'),
  );
}

function aturUmum_(form) {
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setAcceptingResponses(true);
  try {
    form.setRequireLogin(false); // Hanya ada di akun Google Workspace.
  } catch (e) {}
  try {
    form.setPublished(true); // Form baru kadang belum terbit secara bawaan.
  } catch (e) {}
}

function buatKuesioner_() {
  var form = FormApp.create('Kuesioner Mewing Academy');
  aturUmum_(form);
  form.setProgressBar(true);
  form.setDescription(
    'Terima kasih sudah mencoba Mewing Academy! Kuesioner ini membantu kami tahu apa yang sudah baik ' +
      'dan apa yang masih kurang dari website. Pengisian sekitar 3 menit. Kami tidak meminta nama, email, ' +
      'atau data pribadi. Jika anak ikut mengisi, mohon didampingi orang tua atau guru.',
  );
  form.setConfirmationMessage('Terima kasih! Masukanmu membantu Mewing Academy menjadi lebih baik.');

  // Bagian 1: Tentang kamu
  form.addSectionHeaderItem().setTitle('Bagian 1: Tentang Kamu');
  form
    .addMultipleChoiceItem()
    .setTitle('Siapa kamu?')
    .setChoiceValues(['Orang tua', 'Guru', 'Anak (diisi bersama orang tua/guru)', 'Mahasiswa'])
    .showOtherOption(true)
    .setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('Berapa usia anak yang memakai Mewing Academy?')
    .setChoiceValues(['Di bawah 4 tahun', '4-6 tahun', '7-8 tahun', '9-10 tahun', 'Di atas 10 tahun', 'Tidak ada anak yang memakai'])
    .setRequired(true);
  form
    .addCheckboxItem()
    .setTitle('Perangkat apa yang kamu pakai untuk membuka Mewing Academy?')
    .setChoiceValues(['Laptop / komputer', 'Tablet', 'HP', 'Aplikasi yang di-install (Tambahkan ke layar utama)'])
    .setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('Seberapa sering kamu atau anak memakai Mewing Academy?')
    .setChoiceValues(['Baru pertama kali', 'Beberapa kali', 'Setiap minggu', 'Hampir setiap hari'])
    .setRequired(true);

  // Bagian 2: Penilaian
  form.addPageBreakItem().setTitle('Bagian 2: Penilaian').setHelpText('Pilih angka 1 sampai 5.');
  SKALA.forEach(function (s, i) {
    form
      .addScaleItem()
      .setTitle(s[0])
      .setBounds(1, 5)
      .setLabels(s[1], s[2])
      // Tanya Mewy boleh dilewati kalau tidak dipakai.
      .setRequired(i !== 3);
  });
  form
    .addMultipleChoiceItem()
    .setTitle('Seberapa baik kamera membaca jari saat menjawab kuis?')
    .setChoiceValues(['Sangat baik', 'Cukup baik', 'Sering salah membaca', 'Tidak bisa sama sekali', 'Tidak memakai kamera'])
    .setRequired(true);

  // Bagian 3: Fitur
  form.addPageBreakItem().setTitle('Bagian 3: Fitur');
  form
    .addCheckboxItem()
    .setTitle('Fitur mana yang paling kamu atau anak sukai?')
    .setChoiceValues([
      'Kuis Tangan',
      'Ingatan',
      'Tantangan Harian',
      'Pelajaran',
      'Tanya Mewy',
      'Lemari Mewy',
      'Bintangku',
      'Pojok Orang Tua & Guru',
    ]);
  form
    .addMultipleChoiceItem()
    .setTitle('Apakah ada bagian yang membingungkan atau error?')
    .setChoiceValues(['Ya', 'Tidak'])
    .setRequired(true);
  form.addParagraphTextItem().setTitle('Jika ya, bagian mana dan apa yang terjadi?');
  form
    .addScaleItem()
    .setTitle(REKOMENDASI)
    .setBounds(1, 10)
    .setLabels('Tidak mungkin', 'Sangat mungkin')
    .setRequired(true);

  // Bagian 4: Kritik & saran
  form.addPageBreakItem().setTitle('Bagian 4: Kritik & Saran');
  form.addParagraphTextItem().setTitle('Kritik: apa yang masih kurang dari Mewing Academy?');
  form.addParagraphTextItem().setTitle('Saran: fitur atau materi apa yang ingin ditambahkan?');

  return form;
}

/** Form tujuan kotak Kritik & Saran di website. Urutan item dipakai di ambilConfigWebsite_. */
function buatFormWebsite_() {
  var form = FormApp.create('Kritik & Saran dari Website Mewing Academy');
  aturUmum_(form);
  form.setDescription('Diisi otomatis oleh kotak Kritik & Saran di website dan aplikasi Mewing Academy.');
  form.addParagraphTextItem().setTitle('Kritik');
  form.addParagraphTextItem().setTitle('Saran');
  form.addTextItem().setTitle('Sumber').setHelpText('Website atau aplikasi yang di-install');
  form.addTextItem().setTitle('Bahasa').setHelpText('Bahasa tampilan saat menulis (id/en)');
  return form;
}

/** Nomor entry.XXXX tiap pertanyaan, dibaca dari link isian otomatis Google. */
function ambilConfigWebsite_(form) {
  var items = form.getItems();
  var entry = items.map(function (item) {
    var jawab =
      item.getType() === FormApp.ItemType.PARAGRAPH_TEXT
        ? item.asParagraphTextItem().createResponse('x')
        : item.asTextItem().createResponse('x');
    var url = form.createResponse().withItemResponse(jawab).toPrefilledUrl();
    var cocok = url.match(/entry\.(\d+)=/);
    if (!cocok) throw new Error('Nomor entry tidak ditemukan untuk: ' + item.getTitle());
    return 'entry.' + cocok[1];
  });
  return {
    formResponseUrl: form.getPublishedUrl().replace(/\/viewform.*$/, '/formResponse'),
    kritik: entry[0],
    saran: entry[1],
    sumber: entry[2],
    bahasa: entry[3],
  };
}

function gantiNamaTabJawaban_(ss, form, nama) {
  var id = form.getId();
  ss.getSheets().forEach(function (sheet) {
    var url = sheet.getFormUrl();
    if (url && url.indexOf(id) !== -1) sheet.setName(nama);
  });
}

function buatRingkasan_(ss) {
  // Tab kosong bawaan spreadsheet baru dipakai untuk ringkasan.
  var tab = ss.getSheets().filter(function (s) {
    return !s.getFormUrl();
  })[0];
  if (!tab) tab = ss.insertSheet();
  tab.setName(TAB_RINGKASAN);
  ss.setActiveSheet(tab);
  ss.moveActiveSheet(1);

  var k = "'" + TAB_KUESIONER + "'";
  var w = "'" + TAB_WEBSITE + "'";
  var rata = function (judul) {
    return '=IFERROR(ROUND(AVERAGE(INDEX(' + k + '!A2:AZ,0,MATCH("' + judul + '",' + k + '!A1:AZ1,0))),2),"-")';
  };

  var baris = [
    ['Ringkasan masukan Mewing Academy', ''],
    ['', ''],
    ['Jumlah jawaban kuesioner', '=COUNTA(' + k + '!A2:A)'],
    ['Jumlah kritik & saran dari website', '=COUNTA(' + w + '!A2:A)'],
    ['', ''],
    ['Rata-rata nilai (1-5)', ''],
  ];
  SKALA.forEach(function (s) {
    baris.push([s[0], rata(s[0])]);
  });
  baris.push(['', '']);
  baris.push(['Rata-rata rekomendasi (1-10)', rata(REKOMENDASI)]);

  tab.getRange(1, 1, baris.length, 2).setValues(baris);
  tab.getRange('A1').setFontSize(14).setFontWeight('bold');
  tab.getRange('A6').setFontWeight('bold');
  tab.setColumnWidth(1, 420);
  tab.setColumnWidth(2, 120);
}
