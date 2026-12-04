import type { AnswerKeyEntry, CBTQuestion } from '../types/cbt';

export const SEJARAH_XI_META = {
  id: 'sejarah-xi-psas-paket1',
  title: 'PSAS Sejarah Kelas XI — Tahun Ajaran 2026/2027 (Paket 1)',
  subject: 'Sejarah',
  grade: 'XI' as const,
  phase: 'Fase F',
  academicYear: '2026/2027',
  semester: 'Semester Gasal',
  description:
    'Naskah Penilaian Sumatif Akhir Semester Sejarah Kelas XI Fase F berbasis HOTS. Mencakup 27 Pilihan Ganda, 5 Pilihan Ganda Kompleks, 5 Benar-Salah (4 pernyataan), dan 3 Uraian.',
  durationMinutes: 90,
  token: 'SEJARAHXI26',
  requireToken: false,
  status: 'published' as const,
  showResultToStudent: true,
  showDiscussionToStudent: false,
  essayMode: 'written' as const,
  shuffleQuestions: false,
  totalQuestions: 40,
  maxRawScore: 119,
};

export const SEJARAH_XI_QUESTIONS: CBTQuestion[] = [
  // A. Pilihan Ganda (1 - 27)
  {
    id: 'xi-pg-1',
    number: 1,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 1,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Pada awal abad ke-16, armada Spanyol di bawah pimpinan Ferdinand Magellan tiba di Kepulauan Filipina. Dalam rombongan ikut para pastor yang segera membaptis penguasa lokal, menancapkan salib besar di pantai, dan merintis pembangunan gereja. Pada saat yang sama, awak kapal mencatat letak pulau penghasil rempah-rempah, menimbang emas dan perak pemberian penguasa setempat, serta memetakan jalur laut untuk pelayaran berikutnya.',
    prompt:
      'Berdasarkan uraian peristiwa tersebut, tindakan rombongan ekspedisi yang paling tepat dinilai sebagai perwujudan semboyan gospel dalam pelayaran samudra bangsa Barat adalah ....',
    options: [
      { key: 'A', text: 'Awak kapal mencatat dan memetakan letak pulau penghasil rempah-rempah agar pelayaran berikutnya lebih mudah dilakukan dan menguntungkan kerajaan.' },
      { key: 'B', text: 'Awak kapal menimbang emas dan perak pemberian penguasa setempat untuk dibawa pulang sebagai tambahan kekayaan kerajaan dan para pedagang pendukung ekspedisi.' },
      { key: 'C', text: 'Para pastor membaptis penguasa lokal, menancapkan salib di pantai, dan merintis pembangunan gereja sebagai upaya menyebarkan ajaran agama Nasrani kepada penduduk setempat.' },
      { key: 'D', text: 'Armada menetapkan kepulauan tersebut sebagai wilayah koloni baru yang kelak dikelola pemerintah kerajaan untuk memperluas daerah kekuasaan bangsa Barat.' },
      { key: 'E', text: 'Rombongan memamerkan kehebatan kapal dan persenjataan agar nama baik serta kehormatan bangsanya semakin harum di mata penguasa lokal dan bangsa lain.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-2',
    number: 2,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 2,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Sebelum 1453, rempah-rempah dari Asia dibawa melalui Laut Merah dan Laut Tengah, lalu dijual pedagang Venesia dan Genoa ke pasar Eropa. Setelah itu terjadi perubahan besar di kawasan Timur Tengah. Perhatikan indeks harga ilustrasi berikut.',
    stimulusTable: {
      headers: ['Tahun', 'Indeks harga lada di Eropa (1400 = 100)', 'Situasi perdagangan'],
      rows: [
        ['1400', '100', 'Pedagang Eropa masih dapat membeli melalui perantara di Laut Tengah'],
        ['1450', '115', 'Ketegangan di kawasan Laut Tengah bagian timur meningkat'],
        ['1460', '190', 'Pusat perdagangan di Konstantinopel berganti penguasa'],
        ['1480', '240', 'Rantai perdagangan makin panjang dan biaya makin besar'],
      ],
    },
    prompt:
      'Berdasarkan data dan uraian tersebut, penyebab utama melonjaknya harga rempah-rempah di Eropa pada akhir Abad Pertengahan yang paling tepat dinilai adalah ....',
    options: [
      { key: 'A', text: 'Persaingan dagang antara kongsi-kongsi dagang Eropa di wilayah Indonesia yang saling berebut hak membeli rempah-rempah dari para penguasa pribumi di kepulauan.' },
      { key: 'B', text: 'Keberhasilan Sultan Muhammad II merebut Konstantinopel dari Romawi Timur sehingga jalur dagang dikuasai Turki Utsmani dan pedagang Eropa harus membayar bea tinggi.' },
      { key: 'C', text: 'Bangsa-bangsa Asia mengambil alih seluruh pengelolaan perdagangan rempah-rempah yang dikirim ke Eropa sehingga pedagang Eropa kehilangan akses langsung terhadap barang dagangan.' },
      { key: 'D', text: 'Bangsa-bangsa Eropa menata ulang sistem perdagangan rempah-rempah di sekitar Konstantinopel sehingga rantai distribusi menjadi lebih panjang dan ongkos pengiriman makin mahal.' },
      { key: 'E', text: 'Rempah-rempah dari Asia harus diolah terlebih dahulu sebelum diperdagangkan di Eropa sehingga biaya produksi meningkat dan harga jual di pasar ikut naik.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-3',
    number: 3,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 3,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Perang Jawa (1825–1830) yang dipimpin Pangeran Diponegoro berlangsung sangat lama dan melibatkan puluhan ribu serdadu. Biaya perang diperkirakan mencapai sekitar 20 juta gulden. Pada saat yang hampir bersamaan, Belanda juga menghadapi pergolakan di Belgia (1830) yang menambah beban pengeluaran negara. Pada 1830, Gubernur Jenderal Van den Bosch tiba di Hindia Belanda membawa gagasan baru untuk mengisi kas negara.',
    prompt:
      'Berdasarkan rangkaian peristiwa tersebut, kesimpulan yang paling tepat mengenai akibat Perang Diponegoro bagi pemerintah Belanda dan kebijakan yang diambil sesudahnya adalah ....',
    options: [
      { key: 'A', text: 'Sistem tanam paksa langsung dihapuskan karena rakyat Jawa menunjukkan perlawanan besar dan pemerintah Belanda khawatir perang serupa akan terulang kembali di kemudian hari.' },
      { key: 'B', text: 'Belgia berhasil melepaskan diri dari kekuasaan Belanda sebagai akibat langsung kekalahan pasukan Belanda melawan pasukan Diponegoro di berbagai daerah pertempuran di Jawa.' },
      { key: 'C', text: 'Sistem perbudakan di Jawa dihapuskan karena Belanda ingin memperbaiki citra di mata rakyat setelah menghadapi perlawanan besar yang melibatkan berbagai lapisan masyarakat.' },
      { key: 'D', text: 'Keuangan Belanda terkuras oleh biaya perang sehingga pemerintah mencari cara baru mengisi kas negara melalui penerapan sistem tanam paksa di Hindia Belanda.' },
      { key: 'E', text: 'Belanda mendapat tekanan keras dari dunia internasional untuk menghentikan penindasan di Jawa sehingga pemerintah kolonial terpaksa mengubah seluruh kebijakan pemerintahannya.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-4',
    number: 4,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 4,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Pada awal abad ke-20, Tiongkok berada dalam krisis. Dinasti Qing yang berasal dari bangsa Manchu dianggap lemah menghadapi campur tangan bangsa asing. Kekuasaan kaisar bersifat mutlak tanpa melibatkan rakyat dalam pemerintahan. Sementara itu, sebagian besar petani hidup miskin karena tanah dikuasai tuan tanah dan pajak yang berat. Sun Yat Sen mendirikan Tung Meng Hui (1905) untuk mengatasi ketiga masalah tersebut.',
    prompt:
      'Dengan mencocokkan ketiga permasalahan tersebut dengan solusinya, rumusan dasar perjuangan Sun Yat Sen dalam teori politik San Min Chu I yang paling tepat adalah ....',
    options: [
      { key: 'A', text: 'Demokrasi, kemerdekaan, dan modernisasi yang bertujuan menjadikan Tiongkok negara maju dengan meniru sistem pemerintahan dan teknologi negara-negara Barat secara menyeluruh.' },
      { key: 'B', text: 'Sosialisme, ekonomi, dan internasionalisme yang bertujuan menyatukan seluruh pekerja di dunia dalam satu gerakan untuk menghapus perbedaan kelas dan batas negara.' },
      { key: 'C', text: 'Agama, budaya, dan politik yang bertujuan mengembalikan kejayaan tradisi Konghucu sebagai dasar kehidupan bernegara serta menolak semua pengaruh pemikiran asing di Tiongkok.' },
      { key: 'D', text: 'Pertanian, perdagangan, dan persatuan yang bertujuan memperkuat ekonomi dengan membuka pasar seluas-luasnya bagi pedagang asing dan menyatukan para pemilik tanah di pedesaan.' },
      { key: 'E', text: 'Nasionalisme, demokrasi, dan kesejahteraan rakyat yang bertujuan mengusir dominasi Manchu dan asing, melibatkan rakyat dalam pemerintahan, serta memperbaiki penghidupan petani miskin.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-5',
    number: 5,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 5,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Wilayah', 'Kondisi masyarakat pada masa penjajahan', 'Reaksi yang muncul'],
      rows: [
        ['India', 'Industri tekstil rakyat hancur oleh barang impor Inggris, pajak tanah tinggi', 'Gerakan swadeshi dan pembentukan Kongres Nasional India'],
        ['Mesir', 'Kekayaan negara tersedot untuk membayar utang kepada bangsa Eropa', 'Munculnya gerakan Mesir untuk bangsa Mesir'],
        ['Filipina', 'Tanah dikuasai pemerintah dan gereja, rakyat dipaksa bekerja', 'Gerakan reformasi dan perlawanan terhadap Spanyol'],
      ],
    },
    prompt:
      'Berdasarkan pola yang terlihat pada tabel tersebut, faktor paling mendasar yang melahirkan nasionalisme di berbagai wilayah Asia dan Afrika dapat disimpulkan adalah ....',
    options: [
      { key: 'A', text: 'Penderitaan rakyat akibat eksploitasi ekonomi dan penindasan politik oleh imperialisme Barat yang menumbuhkan kesadaran untuk membebaskan diri dari penjajahan.' },
      { key: 'B', text: 'Lancarnya hubungan perdagangan internasional yang membuat bangsa-bangsa Asia dan Afrika terdorong meniru sistem ekonomi bangsa Barat secara sukarela dan bertahap.' },
      { key: 'C', text: 'Kesadaran masyarakat untuk membangun perekonomian kapitalis yang dimulai dari meniru cara bangsa Barat mengelola perdagangan, industri, serta kepemilikan modal.' },
      { key: 'D', text: 'Hubungan harmonis antara bangsa terjajah dan bangsa Barat yang melahirkan kerja sama setara sehingga masyarakat terdorong membentuk negara bangsa yang mandiri.' },
      { key: 'E', text: 'Modernisasi politik yang sengaja dijalankan pemerintah kolonial demi kepentingan rakyat sehingga masyarakat terdorong menuntut pemerintahan sendiri secara damai dan bertahap.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-6',
    number: 6,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 6,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Jose Rizal, dokter dan sastrawan Filipina, menulis novel Noli Me Tangere (1887) dan El Filibusterismo (1891) yang menggambarkan penindasan pemerintah dan pemuka gereja Spanyol. Pada 1892 ia mendirikan La Liga Filipina yang menuntut reformasi secara damai. Pada saat yang sama, Andres Bonifacio memilih jalan lain dengan memimpin organisasi rahasia Katipunan yang menyiapkan perlawanan bersenjata. Rizal dihukum mati pada 30 Desember 1896.',
    prompt:
      'Jika dibandingkan dengan cara yang ditempuh Andres Bonifacio, strategi perjuangan Jose Rizal melawan kolonial Spanyol yang paling tepat dinilai dari uraian tersebut adalah ....',
    options: [
      { key: 'A', text: 'Mengangkat senjata secara terbuka di medan perang bersama pasukan rakyat untuk mengusir pemerintah kolonial Spanyol dari seluruh wilayah Kepulauan Filipina.' },
      { key: 'B', text: 'Melakukan diplomasi ke negara Jepang agar memperoleh bantuan persenjataan dan pasukan yang dapat digunakan melawan kekuasaan kolonial Spanyol di Filipina.' },
      { key: 'C', text: 'Menyuarakan tuntutan reformasi secara damai melalui karya tulis dan organisasi yang menyadarkan rakyat tentang penindasan yang dilakukan pemerintah kolonial Spanyol.' },
      { key: 'D', text: 'Membentuk organisasi militer rahasia yang melatih para pemuda menggunakan senjata dan menyiapkan pemberontakan menyeluruh terhadap pemerintah kolonial Spanyol di Manila.' },
      { key: 'E', text: 'Mendukung sistem kolonial Spanyol agar memperoleh kedudukan dalam pemerintahan dan mengubah kebijakan penguasa dari dalam secara perlahan tanpa menimbulkan pertentangan.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-7',
    number: 7,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 7,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Organisasi', 'Sikap terhadap pemerintah kolonial', 'Tuntutan utama'],
      rows: [
        ['Budi Utomo (1908)', 'Bersedia bekerja sama dengan pemerintah', 'Perbaikan pendidikan dan kebudayaan'],
        ['Indische Partij (1912)', 'Menolak bekerja sama dengan pemerintah', 'Kemerdekaan Hindia dari penjajahan'],
        ['Perhimpunan Indonesia (1925)', 'Menolak bekerja sama dengan pemerintah', 'Indonesia merdeka secara penuh'],
        ['PNI (1927)', 'Menolak bekerja sama dengan pemerintah', 'Indonesia merdeka dan persatuan nasional'],
      ],
    },
    prompt:
      'Berdasarkan perbandingan pada tabel tersebut, ciri yang paling tepat menggambarkan organisasi pergerakan nasional yang bersifat nonkooperatif adalah ....',
    options: [
      { key: 'A', text: 'Moderat karena bersedia berunding dan menerima kebijakan pemerintah kolonial demi memperoleh perbaikan nasib rakyat secara berangsur-angsur tanpa tuntutan kemerdekaan.' },
      { key: 'B', text: 'Radikal karena menolak bekerja sama dengan pemerintah kolonial serta menuntut kemerdekaan penuh dan mengorganisasi rakyat untuk menyadari hak-hak politiknya.' },
      { key: 'C', text: 'Liberal karena membuka diri terhadap pemikiran ekonomi dan politik Barat serta bersedia menerima bantuan kolonial untuk mengembangkan usaha dagang dan pendidikan.' },
      { key: 'D', text: 'Komunikatif karena lebih mengutamakan pendekatan lunak dengan penguasa melalui dialog dan pertemuan rutin agar tuntutan organisasi diterima tanpa menimbulkan pertentangan.' },
      { key: 'E', text: 'Kultural karena memusatkan kegiatan pada pelestarian seni dan budaya daerah serta menghindari urusan politik agar organisasi tidak dicurigai pemerintah kolonial.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-8',
    number: 8,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 8,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Sebelum masa kolonial yang ketat, bupati adalah penguasa wilayah yang jabatannya diwariskan turun-temurun dan dihormati rakyat. Sejak pemerintah kolonial menjadikan bupati sebagai pegawai, mereka menerima gaji tetap dan tunjangan, tetapi diawasi residen. Pemerintah dapat memecat serta mengganti bupati yang tidak patuh, dan pengangkatan pengganti ditentukan oleh pemerintah, bukan oleh garis keturunan.',
    prompt:
      'Dengan menimbang keuntungan dan kerugian yang dialami, kerugian paling mendasar bagi para bupati setelah menjadi pegawai pemerintah kolonial berdasarkan uraian tersebut adalah ....',
    options: [
      { key: 'A', text: 'Wilayah kekuasaan bupati hilang seluruhnya karena diambil alih pemerintah kolonial dan dibagi-bagi menjadi daerah yang langsung dikelola pejabat bangsa Eropa.' },
      { key: 'B', text: 'Para bupati kehilangan penghormatan dari rakyat sehingga tidak lagi dipatuhi dan perintahnya diabaikan oleh seluruh lapisan masyarakat di wilayah yang dipimpinnya.' },
      { key: 'C', text: 'Para bupati tidak lagi menerima penghasilan karena seluruh pendapatan wilayah diserahkan kepada pemerintah kolonial tanpa imbalan yang tetap pada setiap bulannya.' },
      { key: 'D', text: 'Para bupati kehilangan hak jabatan yang diwariskan secara turun-temurun karena kedudukannya bergantung pada keputusan pemerintah kolonial yang dapat memecat dan menggantinya.' },
      { key: 'E', text: 'Para bupati dikeluarkan dari golongan priayi sehingga kehilangan kedudukan sosial dan tidak lagi diperlakukan terhormat dalam pergaulan di lingkungan istana dan pemerintahan.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-9',
    number: 9,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 9,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Pada 1666, VOC di bawah Cornelis Speelman menyerang Kerajaan Gowa di Sulawesi Selatan. Gowa yang dipimpin Sultan Hasanuddin memiliki armada kuat dan benteng yang kokoh. Namun, Speelman menjalin persekutuan dengan Arung Palakka, bangsawan Bugis dari Bone yang menaruh dendam kepada Gowa, bersama pasukan Bugis dan Ambon. Pertempuran berlangsung bertahun-tahun hingga Gowa menandatangani Perjanjian Bongaya (1667) dan akhirnya benteng utamanya jatuh.',
    prompt:
      'Meskipun memiliki kekuatan militer yang besar, faktor strategi politik yang paling menentukan kekalahan pasukan Makassar menghadapi VOC berdasarkan uraian tersebut adalah ....',
    options: [
      { key: 'A', text: 'Persenjataan pasukan Makassar kalah jauh dari VOC sehingga pasukan tidak mampu bertahan menghadapi serangan meriam dan kapal perang yang dibawa pasukan Belanda.' },
      { key: 'B', text: 'Pasukan Makassar terserang wabah penyakit yang menyebar cepat di benteng sehingga kekuatan pasukan melemah dan tidak sanggup meneruskan pertempuran dalam waktu lama.' },
      { key: 'C', text: 'Gudang logistik kerajaan dihancurkan oleh VOC sehingga pasukan kehabisan bahan makanan dan perbekalan yang diperlukan untuk bertahan di dalam benteng pertahanan.' },
      { key: 'D', text: 'Kaum ulama tidak memberikan dukungan sehingga semangat juang rakyat menurun dan pasukan kehilangan keyakinan untuk melanjutkan perlawanan terhadap pasukan VOC.' },
      { key: 'E', text: 'VOC menjalankan politik adu domba dengan menggandeng Arung Palakka dan pasukan Bugis sehingga kekuatan Gowa terpecah dan pasukan VOC memperoleh sekutu yang menentukan.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-10',
    number: 10,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 10,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Isi hak oktroi VOC (1602)', 'Contoh pelaksanaan oleh VOC'],
      rows: [
        ['Monopoli perdagangan di wilayah antara Tanjung Harapan dan Selat Magelhaens', 'Perjanjian monopoli rempah-rempah dengan penguasa lokal di Maluku'],
        ['Memiliki tentara dan membangun benteng', 'Pembangunan benteng di Ambon dan markas besar di Batavia'],
        ['Menyatakan perang dan membuat perjanjian dengan penguasa pribumi', 'Perang melawan Gowa dan Perjanjian Bongaya (1667)'],
        ['Mencetak uang dan mengangkat pegawai serta hakim', 'Pencetakan mata uang VOC dan pengadilan milik kongsi'],
      ],
    },
    prompt:
      'Berdasarkan isi hak oktroi dan contoh pelaksanaannya pada tabel tersebut, fungsi hak istimewa itu bagi kedudukan VOC yang paling tepat dinilai adalah ....',
    options: [
      { key: 'A', text: 'Menjadikan VOC tidak hanya sebagai kongsi dagang, tetapi juga lembaga pemerintahan semimiliter yang berwenang berperang, membuat perjanjian, mencetak uang, dan memerintah wilayah kekuasaannya.' },
      { key: 'B', text: 'Menetapkan VOC sebagai penguasa mutlak seluruh Indonesia sejak 1602 sehingga semua kerajaan di Nusantara langsung tunduk pada pemerintahan perusahaan dagang tersebut.' },
      { key: 'C', text: 'Membantu gubernur jenderal menjalankan tugas sehari-hari di Batavia sehingga seluruh pekerjaan administrasi dan pelaporan keuangan dapat diselesaikan dengan lebih cepat dan teratur.' },
      { key: 'D', text: 'Menjadikan VOC pemegang kendali kekuasaan tertinggi di Eropa sehingga perusahaan itu dapat menentukan arah kebijakan perdagangan semua negara yang berlayar ke Asia.' },
      { key: 'E', text: 'Memperluas pengaruh VOC melalui pembukaan kantor dagang baru di berbagai pelabuhan tanpa kewenangan membuat perjanjian ataupun mengerahkan pasukan bersenjata miliknya sendiri.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-11',
    number: 11,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 11,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Raden Mas Said adalah bangsawan Mataram yang memilih melawan VOC dan Kasunanan Surakarta sejak 1741. Dengan pasukan kecil yang sangat lincah, ia berpindah-pindah tempat di hutan dan pegunungan, menyergap pos dan iring-iringan musuh secara tiba-tiba, lalu menghilang sebelum bala bantuan tiba. Perlawanan selama sekitar enam belas tahun itu baru berakhir lewat Perjanjian Salatiga (1757) ketika ia diakui sebagai Mangkunegara I.',
    prompt:
      'Berdasarkan gambaran taktik dan perannya dalam perlawanan tersebut, alasan yang paling tepat mengapa Raden Mas Said mendapat julukan Pangeran Samber Nyawa adalah ....',
    options: [
      { key: 'A', text: 'Ia selalu memenangkan setiap pertempuran melawan VOC sehingga lawan-lawannya menjulukinya sebagai pangeran yang tidak pernah dikalahkan dalam peperangan di seluruh wilayah Jawa.' },
      { key: 'B', text: 'Ia sengaja menyebarkan kekacauan di seluruh Jawa sehingga rakyat ketakutan dan tidak berani membantu pasukan Belanda maupun pasukan kerajaan yang berpihak kepada pemerintah.' },
      { key: 'C', text: 'Ia dikenal sebagai penyebar maut bagi musuh karena taktik gerilya yang cepat dan mematikan, sehingga pasukan lawan selalu takut menghadapi serangan mendadak pasukannya.' },
      { key: 'D', text: 'Ia sering mengadakan perundingan dengan pihak musuh untuk menghindari korban jiwa sehingga namanya dikenal sebagai pangeran yang selalu menyelamatkan nyawa prajurit dan rakyat.' },
      { key: 'E', text: 'Ia tidak pernah bekerja sama dengan kerajaan mana pun sehingga dijuluki pangeran yang berjuang sendirian dan merebut kembali nyawa rakyat dari tangan penguasa kolonial.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-12',
    number: 12,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 12,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut! Pada 1901, Ratu Wilhelmina menyatakan bahwa Belanda berutang budi kepada rakyat Hindia yang telah memberikan keuntungan besar bagi negeri induk.',
    stimulusTable: {
      headers: ['Program politik etis (Trias van Deventer)', 'Contoh pelaksanaan'],
      rows: [
        ['Irigasi', 'Pembangunan saluran air untuk mengairi sawah rakyat'],
        ['Edukasi', 'Pendirian Sekolah Rakyat, HIS, MULO, AMS, dan STOVIA'],
        ['Emigrasi', 'Pemindahan penduduk dari Jawa ke Sumatra'],
      ],
    },
    prompt:
      'Berdasarkan tabel dan pernyataan Ratu Wilhelmina tersebut, penyelenggaraan pendidikan bagi bumiputra pada masa penjajahan Belanda paling tepat dinilai sebagai bagian dari kebijakan ....',
    options: [
      { key: 'A', text: 'Sistem tanam paksa yang mewajibkan petani menanam tanaman ekspor di sebagian tanahnya dan menyerahkan hasilnya kepada pemerintah kolonial tanpa mendapat upah yang layak.' },
      { key: 'B', text: 'Politik etis atau politik balas budi yang bertujuan memperbaiki kesejahteraan rakyat melalui program irigasi, pendidikan, dan perpindahan penduduk di Hindia Belanda.' },
      { key: 'C', text: 'Sistem benteng yang membangun pos pertahanan di berbagai wilayah untuk mempersempit ruang gerak pasukan perlawanan dan mempercepat penguasaan wilayah yang sebelumnya sulit dikendalikan.' },
      { key: 'D', text: 'Politik kolonial liberal yang membuka kesempatan seluas-luasnya bagi pihak swasta untuk menanamkan modal dan mengelola perkebunan dengan jaminan hukum dari pemerintah.' },
      { key: 'E', text: 'Pax Nederlandica yang berusaha menciptakan keamanan dan penguasaan wilayah Nusantara melalui penaklukan kerajaan-kerajaan yang masih merdeka dengan kekuatan militer Belanda.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-13',
    number: 13,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 13,
    type: 'PG',
    cognitiveLevel: 'C6',
    stimulusText:
      'Herman Willem Daendels menjabat gubernur jenderal pada 1808–1811 dengan tugas utama mempertahankan Pulau Jawa dari ancaman Inggris. Kas pemerintah hampir kosong, sedangkan biaya membangun benteng, jalan, dan pasukan sangat besar. Daendels harus segera menemukan sumber dana tanpa menunggu hasil panen jangka panjang.',
    prompt:
      'Sebagai penasihat Daendels, rancangan kebijakan ekonomi yang paling tepat untuk menjawab masalah keuangan tersebut dan sesuai dengan reformasi yang benar-benar dijalankannya adalah ....',
    options: [
      { key: 'A', text: 'Mengakui seluruh tanah milik bangsawan sebagai hak milik pribadi yang tidak dapat diganggu sehingga para bangsawan bersedia menyumbangkan hasil tanahnya bagi kas pemerintah.' },
      { key: 'B', text: 'Menerbitkan Undang-Undang Agraria yang mengatur penyewaan tanah kepada pengusaha swasta asing dengan hak sewa jangka panjang untuk menarik investasi dari luar negeri.' },
      { key: 'C', text: 'Menguasai hanya tanah tidak bertuan yang belum dimiliki siapa pun, lalu menyewakannya kepada para pengusaha swasta dengan perjanjian tertulis yang berlaku selama puluhan tahun.' },
      { key: 'D', text: 'Menjual tanah-tanah milik pemerintah kepada pihak swasta untuk memperoleh dana segar guna membiayai pertahanan Jawa, sambil memanfaatkan kerja wajib rakyat untuk membangun jalan.' },
      { key: 'E', text: 'Menyatakan seluruh tanah milik raja menjadi milik pemerintah kolonial, lalu memungut sewa tanah dari setiap petani sesuai luas dan kesuburan garapannya setiap tahun.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-14',
    number: 14,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 14,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Periode', 'Kebijakan ekonomi', 'Pelaku utama kegiatan ekonomi', 'Contoh hasil usaha'],
      rows: [
        ['1830–1870', 'Sistem Tanam Paksa', 'Pemerintah kolonial', 'Kopi, tebu, dan nila'],
        ['1870–1900', 'Sistem ekonomi liberal (UU Agraria dan UU Gula 1870)', 'Pengusaha swasta Eropa', 'Tembakau, teh, kina, karet, dan gula'],
      ],
    },
    prompt:
      'Berdasarkan perbandingan kedua periode pada tabel tersebut, dampak paling tepat dari penerapan sistem ekonomi liberal di Hindia Belanda adalah ....',
    options: [
      { key: 'A', text: 'Perekonomian Belanda makin terpuruk karena seluruh keuntungan kegiatan ekonomi di Hindia Belanda dikuasai pengusaha swasta dan tidak lagi disetorkan kepada negeri induk.' },
      { key: 'B', text: 'Sistem tanam paksa kembali diterapkan secara menyeluruh karena pemerintah kolonial kekurangan pendapatan dan membutuhkan hasil bumi untuk memenuhi kebutuhan pasar Eropa.' },
      { key: 'C', text: 'Pajak dan kerja paksa dihapuskan sepenuhnya sehingga seluruh rakyat Hindia Belanda dapat bekerja secara bebas dan menikmati hasil usahanya tanpa kewajiban kepada pemerintah.' },
      { key: 'D', text: 'Kemerdekaan Indonesia segera tercapai karena para pengusaha swasta bersama rakyat membentuk persatuan yang kuat untuk melawan pemerintah kolonial dalam waktu singkat.' },
      { key: 'E', text: 'Kaum swasta mendapat peluang besar berperan dalam kegiatan ekonomi dengan menanamkan modal di perkebunan dan industri, sementara peran pemerintah sebagai pelaku usaha berkurang.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-15',
    number: 15,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 15,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Undang-Undang Agraria 1870 menetapkan bahwa tanah rakyat tidak boleh dijual kepada orang asing, tetapi boleh disewa dengan hak erfpacht hingga 75 tahun. Tanah yang tidak jelas pemiliknya dinyatakan sebagai milik negara dan dapat disewakan kepada pengusaha. Bagi pemodal Eropa, aturan ini memberi kepastian hukum untuk menanamkan modal jangka panjang.',
    prompt:
      'Berdasarkan isi undang-undang tersebut, pernyataan yang paling tepat mengenai dampak pelaksanaan politik kolonial pintu terbuka atau liberal di Indonesia adalah ....',
    options: [
      { key: 'A', text: 'Pemodal asing banyak menyewa tanah dan membuka perkebunan besar karena memperoleh kepastian hukum untuk menanamkan modal jangka panjang di Hindia Belanda, sehingga hasil bumi ekspor meningkat bagi kepentingan perusahaan dan pemerintah kolonial.' },
      { key: 'B', text: 'Kesejahteraan penduduk Indonesia meningkat pesat karena seluruh keuntungan perkebunan swasta dibagikan secara merata kepada petani yang tanahnya disewa oleh para pengusaha.' },
      { key: 'C', text: 'Seluruh sarana transportasi dibangun semata-mata untuk memudahkan perjalanan rakyat sehingga kegiatan perdagangan pribumi berkembang jauh lebih pesat daripada perdagangan pengusaha asing.' },
      { key: 'D', text: 'Pengusaha pribumi memperoleh modal dan perlindungan hukum dari pemerintah kolonial sehingga mampu bersaing dengan perusahaan perkebunan milik para pemodal Eropa secara adil.' },
      { key: 'E', text: 'Pabrik-pabrik milik pemerintah kolonial didirikan di seluruh desa sehingga rakyat tidak lagi bergantung pada pertanian dan mulai bekerja sebagai pegawai tetap perusahaan.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-16',
    number: 16,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 16,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Tujuan organisasi', 'Cara yang ditempuh'],
      rows: [
        ['Menyatukan seluruh kepulauan Filipina menjadi satu masyarakat', 'Pertemuan rahasia dan pembentukan cabang'],
        ['Saling melindungi anggota dari kekerasan dan ketidakadilan', 'Dana bersama dan bantuan hukum'],
        ['Mendorong pendidikan, pertanian, dan perdagangan', 'Penerbitan dan kegiatan sosial'],
        ['Menuntut pembaruan di bidang pemerintahan', 'Tuntutan damai tanpa kekerasan senjata'],
      ],
    },
    prompt:
      'Dengan memperhatikan tujuan dan cara yang ditempuh pada tabel tersebut, organisasi yang paling tepat dinilai sebagai wadah perjuangan reformasi yang didirikan Jose Rizal pada 1892 adalah ....',
    options: [
      { key: 'A', text: 'Partai Nasional Filipina yang dibentuk untuk memimpin rakyat melakukan pemberontakan bersenjata dan mengusir pemerintah kolonial Spanyol dari kepulauan Filipina.' },
      { key: 'B', text: 'Liga Persatuan Asia yang menyatukan negara-negara Asia agar bersama-sama membebaskan seluruh bangsa Timur dari penjajahan bangsa Eropa secara bergantian.' },
      { key: 'C', text: 'La Liga Filipina yang bertujuan menyatukan masyarakat Filipina, saling melindungi, memajukan pendidikan, dan memperjuangkan pembaruan pemerintahan melalui cara damai.' },
      { key: 'D', text: 'Persatuan Rakyat Filipina yang dibentuk sebagai partai pendukung kebijakan pemerintah Spanyol agar mendapatkan jabatan dan keuntungan dalam pemerintahan kolonial.' },
      { key: 'E', text: 'Revolusi Filipina Bersatu yang merencanakan perebutan kekuasaan melalui perang terbuka dan pembentukan pemerintahan baru secara langsung setelah pasukan Spanyol dikalahkan.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-17',
    number: 17,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 17,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Lembaga pendidikan', 'Jenjang', 'Tokoh dan organisasi yang lahir dari lingkungannya'],
      rows: [
        ['STOVIA (Jakarta)', 'Pendidikan kedokteran tingkat tinggi', 'Para pelajar pendiri Budi Utomo (1908)'],
        ['Technische Hoogeschool (Bandung)', 'Perguruan tinggi teknik', 'Soekarno dan pendirian Algemeene Studieclub, cikal bakal PNI'],
        ['Rechtshoogeschool (Jakarta)', 'Perguruan tinggi hukum', 'Para mahasiswa pelopor Kongres Pemuda'],
        ['Sekolah Desa (Hindia Belanda)', 'Pendidikan dasar', 'Lulusan memperoleh kemampuan baca-tulis dasar'],
      ],
    },
    prompt:
      'Berdasarkan pola pada tabel tersebut, jenjang pendidikan kolonial yang muridnya paling berperan menumbuhkembangkan nasionalisme di kalangan masyarakat adalah ....',
    options: [
      { key: 'A', text: 'Pendidikan dasar, karena sekolah desa menjangkau paling banyak anak pribumi sehingga lulusannya memimpin organisasi politik dan gerakan pemuda di berbagai daerah.' },
      { key: 'B', text: 'Pendidikan tinggi, karena mahasiswa dan pelajar sekolah tinggi memiliki wawasan luas dan berani mendirikan organisasi yang menumbuhkan kesadaran kebangsaan di masyarakat.' },
      { key: 'C', text: 'Pendidikan menengah, karena seluruh murid sekolah menengah diwajibkan ikut organisasi politik sehingga gagasan nasionalisme dengan cepat menyebar ke seluruh pelosok daerah.' },
      { key: 'D', text: 'Pendidikan pesantren, karena lembaga ini disubsidi pemerintah kolonial dan lulusannya diangkat menjadi pejabat sehingga bersedia memimpin gerakan kebangsaan di lingkungan masyarakat.' },
      { key: 'E', text: 'Pendidikan luar biasa, karena lembaga ini mendidik anak berkebutuhan khusus yang kelak menjadi pemimpin pergerakan nasional dan penentu arah kebijakan pemerintah kolonial.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-18',
    number: 18,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 18,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Kota', 'Penduduk 1870 (ilustrasi)', 'Penduduk 1930 (ilustrasi)', 'Kegiatan ekonomi yang berkembang'],
      rows: [
        ['Batavia', '100', '435', 'Kantor dagang, pelabuhan, dan perusahaan ekspor-impor'],
        ['Surabaya', '120', '342', 'Pabrik gula, perbankan, dan industri'],
        ['Medan', '10', '76', 'Perkebunan tembakau dan karet di sekitarnya'],
      ],
      caption: 'Catatan: angka berupa indeks ilustrasi (ribuan jiwa) untuk menunjukkan pola, bukan data sensus resmi.',
    },
    prompt:
      'Berdasarkan pola pertumbuhan kota pada tabel tersebut, faktor penarik utama yang paling tepat menjelaskan pesatnya urbanisasi sejak penerapan kebijakan ekonomi liberal adalah ....',
    options: [
      { key: 'A', text: 'Sulitnya mencari pekerjaan yang layak di desa-desa sehingga banyak penduduk terpaksa meninggalkan kampung halaman menuju kota besar tanpa tujuan pekerjaan yang jelas.' },
      { key: 'B', text: 'Lahan pertanian di desa tidak lagi menjanjikan penghasilan sehingga penduduk beramai-ramai pindah ke kota untuk mencari penghidupan yang lebih baik dan terjamin.' },
      { key: 'C', text: 'Lahan pertanian di desa semakin menyempit akibat pertambahan penduduk sehingga petani kecil memilih meninggalkan sawah dan mengadu nasib di kota-kota besar.' },
      { key: 'D', text: 'Munculnya berbagai perkebunan dan perusahaan baru membuka banyak lapangan kerja serta kegiatan perdagangan sehingga menarik penduduk dari desa untuk tinggal di kota.' },
      { key: 'E', text: 'Pemerintah kolonial membangun kota-kota baru dan mewajibkan penduduk desa pindah ke sana agar jumlah penduduk kota bertambah secara terencana setiap tahunnya.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-19',
    number: 19,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 19,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Pada 1808–1811, Gubernur Jenderal Daendels menjalankan pemerintahan di Jawa dengan gaya tegas yang dipengaruhi pemerintahan Prancis. Kekuasaan dipusatkan di tangan gubernur jenderal, Pulau Jawa dibagi menjadi sembilan prefektur yang dipimpin pejabat Eropa, dan para bupati dijadikan pegawai pemerintah dengan gaji tetap. Pemerintahan bagi orang Eropa dan bagi bumiputra dijalankan secara terpisah.\n\nPerhatikan keterangan berikut!\n(1) Penguasa kolonial sering menerapkan politik adu domba (devide et impera) untuk memecah belah kekuasaan kerajaan-kerajaan sehingga mudah dikuasai.\n(2) Pemerintahan dijalankan secara sentralistik dengan kekuasaan dipusatkan pada gubernur jenderal dan para prefek.\n(3) Terdapat dualisme pemerintahan, yaitu pemerintahan bumiputra (inlands bestuur) dan pemerintahan Eropa (Europees bestuur).\n(4) Pegawai pribumi, termasuk para bupati, dapat diangkat sebagai pegawai pemerintah kolonial (binnenlands bestuur).\n(5) Penguasa kolonial memegang kendali pemerintahan di hampir seluruh kerajaan di Indonesia melalui perjanjian dengan para raja.',
    prompt:
      'Setelah membandingkan stimulus dengan kelima keterangan tersebut, aspek-aspek yang paling tepat menggambarkan kehidupan pemerintahan di Hindia Belanda pada masa Gubernur Jenderal Daendels ditunjukkan oleh nomor ....',
    options: [
      { key: 'A', text: 'Nomor (1), (2), dan (3) yang menggambarkan politik adu domba, pemusatan kekuasaan pemerintahan, serta adanya dua sistem pemerintahan yang berjalan terpisah di Pulau Jawa.' },
      { key: 'B', text: 'Nomor (1), (3), dan (4) yang menggambarkan politik adu domba, adanya dua sistem pemerintahan, serta pengangkatan para bupati menjadi pegawai pemerintah kolonial.' },
      { key: 'C', text: 'Nomor (2), (3), dan (4) yang menggambarkan pemusatan kekuasaan pada gubernur jenderal, dualisme pemerintahan, serta pengangkatan para bupati menjadi pegawai pemerintah kolonial.' },
      { key: 'D', text: 'Nomor (2), (4), dan (5) yang menggambarkan pemusatan kekuasaan pemerintahan, pengangkatan para bupati menjadi pegawai, serta penguasaan hampir seluruh kerajaan di Indonesia oleh penguasa kolonial.' },
      { key: 'E', text: 'Nomor (3), (4), dan (5) yang menggambarkan dua sistem pemerintahan, pengangkatan para bupati menjadi pegawai, serta penguasaan hampir seluruh kerajaan di Indonesia oleh penguasa kolonial.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-20',
    number: 20,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 20,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Indische Partij (1912) didirikan oleh Tiga Serangkai: E.F.E. Douwes Dekker, Tjipto Mangunkusumo, dan Suwardi Suryaningrat. Organisasi ini membuka keanggotaan bagi semua orang yang menetap di Hindia dan menuntut Hindia untuk orang Hindia. Pada 1913, Suwardi menulis Als ik eens Nederlander was yang mengkritik perayaan 100 tahun kemerdekaan Belanda di tanah jajahan. Pemerintah menolak pengesahan badan hukum partai, lalu menangkap dan mengasingkan ketiga tokohnya.',
    prompt:
      'Berdasarkan isi gagasan dan tulisan para pendirinya, alasan yang paling tepat mengapa pemerintah Hindia Belanda mengasingkan pendiri Indische Partij adalah ....',
    options: [
      { key: 'A', text: 'Gagasan Hindia untuk orang Hindia dan tuntutan kemerdekaan dianggap berbahaya dan mengancam kedudukan serta kekuasaan pemerintah Belanda di Indonesia, sehingga partai itu dihentikan sebelum pengaruhnya meluas.' },
      { key: 'B', text: 'Para pendirinya bekerja sama dengan pemerintah Belanda dalam bidang pendidikan sehingga dianggap melanggar aturan karena membuka sekolah tanpa izin pemerintah kolonial.' },
      { key: 'C', text: 'Para pendirinya melakukan pemberontakan fisik dengan mengerahkan pasukan bersenjata di Bandung sehingga pemerintah kolonial harus segera memulihkan keamanan dan ketertiban umum.' },
      { key: 'D', text: 'Para pendirinya menyebarkan ajaran agama secara radikal kepada rakyat sehingga menimbulkan kerusuhan dan pertentangan antargolongan di berbagai wilayah Hindia Belanda.' },
      { key: 'E', text: 'Partai ini didirikan dengan tujuan membentuk negara federal yang memisahkan tiap pulau sehingga pemerintah kolonial khawatir wilayah jajahannya terpecah menjadi beberapa negara.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-21',
    number: 21,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 21,
    type: 'PG',
    cognitiveLevel: 'C6',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Aspek', 'Sekolah pemerintah kolonial', 'Taman Siswa (1922)'],
      rows: [
        ['Bahasa dan isi pelajaran', 'Bahasa Belanda dan pelajaran bercorak Barat', 'Bahasa dan kesenian daerah serta pengetahuan umum'],
        ['Peserta didik', 'Terbatas pada anak golongan tertentu', 'Terbuka bagi anak rakyat dari berbagai golongan'],
        ['Pendanaan', 'Anggaran pemerintah', 'Swadaya masyarakat tanpa bantuan pemerintah'],
        ['Hasil yang diharapkan', 'Tenaga terdidik untuk kepentingan kolonial', 'Pribadi merdeka yang mencintai bangsa dan budayanya'],
      ],
    },
    prompt:
      'Jika kamu diminta merumuskan tujuan utama Taman Siswa yang didirikan Ki Hajar Dewantara berdasarkan perbedaan kedua jenis sekolah pada tabel tersebut, rumusan yang paling tepat adalah ....',
    options: [
      { key: 'A', text: 'Membuka sekolah khusus bagi anak bangsawan agar kelak mereka menjadi pemimpin masyarakat dan membantu pemerintah kolonial dalam menjalankan pemerintahan di daerah masing-masing.' },
      { key: 'B', text: 'Melanjutkan sistem pendidikan Belanda yang sudah berjalan baik agar para lulusan dapat bekerja di kantor pemerintah serta perusahaan swasta milik bangsa Eropa.' },
      { key: 'C', text: 'Menyebarkan ajaran agama tertentu melalui kegiatan sekolah agar semua anak didik memiliki keyakinan yang sama dan tidak terpengaruh oleh gagasan politik dari luar.' },
      { key: 'D', text: 'Membentuk partai politik yang bergerak di bidang pendidikan agar para murid dapat berpartisipasi langsung dalam pemilihan wakil rakyat dan menentukan kebijakan pemerintah.' },
      { key: 'E', text: 'Mengembangkan pendidikan berbasis budaya nasional yang menumbuhkan kepribadian dan rasa kebangsaan anak bumiputra dari berbagai golongan tanpa bergantung pada pemerintah kolonial.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-22',
    number: 22,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 22,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Organisasi atau lembaga', 'Tahun', 'Terbitan atau ciri'],
      rows: [
        ['Indische Vereeniging (Belanda)', '1908', 'Mulanya perkumpulan sosial pelajar Hindia di Belanda'],
        ['Terbitan Indische Vereeniging', '1916', 'Majalah berbahasa Belanda untuk menyampaikan gagasan para pelajar'],
        ['Indonesische Vereeniging', '1922', 'Nama organisasi berubah menjadi bercorak politik'],
        ['Perhimpunan Indonesia', '1925', 'Menerbitkan majalah Indonesia Merdeka sejak 1924'],
      ],
    },
    prompt:
      'Berdasarkan urutan tahun pada tabel tersebut, majalah yang paling tepat diterbitkan oleh Indische Vereeniging pada masa awal organisasinya adalah ....',
    options: [
      { key: 'A', text: 'Indonesia Merdeka, yaitu majalah yang terbit setelah organisasi berubah menjadi Perhimpunan Indonesia dan menyuarakan tuntutan kemerdekaan secara lebih tegas.' },
      { key: 'B', text: 'Hindia Poetera, yaitu majalah yang terbit pada 1916 di negeri Belanda untuk menyampaikan gagasan dan kegiatan para pelajar dari Hindia Belanda.' },
      { key: 'C', text: 'De Expres, yaitu surat kabar yang terbit di Bandung dan menjadi corong Indische Partij dalam menyebarkan gagasan Hindia untuk orang Hindia.' },
      { key: 'D', text: 'Suara Rakyat, yaitu majalah yang diterbitkan untuk memberi kabar kepada masyarakat desa tentang kegiatan pemerintah kolonial dan program bantuan pertanian.' },
      { key: 'E', text: 'Nasional Taman Siswa, yaitu majalah yang berisi uraian tentang metode pengajaran dan kegiatan sekolah-sekolah yang didirikan Ki Hajar Dewantara di Yogyakarta.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-23',
    number: 23,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 23,
    type: 'PG',
    cognitiveLevel: 'C6',
    stimulusText:
      'Pada 1922, Indische Vereeniging mengubah namanya menjadi Indonesische Vereeniging dan pada 1925 menjadi Perhimpunan Indonesia. Para pemimpinnya, seperti Mohammad Hatta, sengaja memakai kata Indonesia sebagai pengganti sebutan Hindia Belanda. Pada Kongres Pemuda II (1928), kata itu dipakai kembali dalam ikrar satu tanah air, satu bangsa, dan satu bahasa.',
    prompt:
      'Jika kamu diminta menyusun alasan yang tepat atas penggunaan kata Indonesia untuk menyebut wilayah Nusantara oleh tokoh pergerakan, rumusan yang paling sesuai adalah ....',
    options: [
      { key: 'A', text: 'Untuk menunjukkan luasnya wilayah Indonesia yang terdiri atas ribuan pulau sehingga bangsa lain dapat mengakui kekuatan dan kemampuan bangsa kita pada saat itu.' },
      { key: 'B', text: 'Untuk memudahkan pengucapan sebutan bagi wilayah Nusantara yang sangat luas karena nama lama dianggap terlalu panjang dan sulit dipahami oleh masyarakat pada masa itu.' },
      { key: 'C', text: 'Supaya dapat diperingati sebagai Hari Sumpah Pemuda setiap tanggal 28 Oktober yang menjadi hari besar nasional bagi seluruh bangsa Indonesia dari generasi ke generasi.' },
      { key: 'D', text: 'Sebagai identitas bangsa yang menunjukkan tujuan pokok pergerakan nasional, yaitu persatuan dan kemerdekaan, sekaligus menggantikan sebutan Hindia Belanda buatan penjajah.' },
      { key: 'E', text: 'Untuk membedakan wilayah ini dengan negara-negara lain di Asia Tenggara sehingga tidak terjadi kekeliruan dalam urusan perdagangan, pelayaran, dan hubungan luar negeri.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-24',
    number: 24,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 24,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText:
      'Di sekolah Taman Siswa, guru disebut pamong, yaitu orang yang mengasuh dan menuntun. Anak tidak dipaksa menghafal atau dihukum badan; mereka dibiarkan tumbuh sesuai bakat dan kodratnya, sementara pamong mengawasi dan membimbing agar anak tidak tersesat. Ki Hajar Dewantara menyebut cara ini sebagai kekuatan utama pendidikan yang memerdekakan.',
    prompt:
      'Berdasarkan gambaran pelaksanaan pendidikan tersebut, prinsip penyelenggaraan pendidikan yang paling tepat diterapkan di sekolah Taman Siswa adalah ....',
    options: [
      { key: 'A', text: 'Sistem among yang memberi kebebasan kepada anak untuk tumbuh sesuai kodratnya, sementara pamong berperan menuntun dan membimbing tanpa memaksa ataupun menghukum secara fisik.' },
      { key: 'B', text: 'Disiplin ketat dengan hukuman fisik yang diberlakukan secara merata sehingga seluruh murid terbiasa patuh pada perintah guru tanpa membantah dalam kegiatan belajar.' },
      { key: 'C', text: 'Tri Dharma Perguruan Tinggi yang menekankan pendidikan dan pengajaran, penelitian, serta pengabdian kepada masyarakat bagi para mahasiswa di lingkungan kampus.' },
      { key: 'D', text: 'Pancasila sebagai dasar pembelajaran yang wajib dihafalkan murid agar kelak mereka siap menjalankan tata kehidupan bernegara setelah Indonesia merdeka.' },
      { key: 'E', text: 'Pemisahan murid berdasarkan kemampuan dan asal-usul keluarga agar anak bangsawan memperoleh pembelajaran khusus yang berbeda dari anak rakyat pada umumnya.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-25',
    number: 25,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 25,
    type: 'PG',
    cognitiveLevel: 'C6',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Organisasi', 'Bidang perjuangan', 'Bentuk kegiatan'],
      rows: [
        ['Budi Utomo (1908)', 'Pendidikan dan kebudayaan', 'Mendirikan sekolah dan menerbitkan surat kabar'],
        ['Sarekat Dagang Islam/Sarekat Islam', 'Ekonomi dan politik', 'Membela pedagang pribumi dan menggerakkan massa'],
        ['Indische Partij (1912)', 'Politik', 'Menuntut hak yang sama dan kemerdekaan'],
      ],
    },
    prompt:
      'Jika kamu diminta menyimpulkan hakikat kebangkitan nasionalisme Indonesia dari ketiga organisasi tersebut, rumusan yang paling tepat adalah kebangkitan nasionalisme ditekankan pada ....',
    options: [
      { key: 'A', text: 'Upaya mendukung sistem imperialisme agar bangsa Indonesia memperoleh bantuan modal, teknologi, dan jabatan dari pemerintah kolonial untuk memajukan kehidupan rakyat.' },
      { key: 'B', text: 'Usaha memajukan sistem kolonialisme agar pemerintah Belanda dapat menjalankan pemerintahan dengan lebih mudah dan rakyat memperoleh perlindungan dari berbagai ancaman luar.' },
      { key: 'C', text: 'Kesadaran untuk mengubah nasib bangsa yang terjajah melalui pendidikan, ekonomi, dan politik sehingga rakyat bangkit memperjuangkan kehidupan yang lebih baik serta merdeka.' },
      { key: 'D', text: 'Gerakan yang semata-mata membenci bangsa Belanda dan menolak semua hal yang berasal dari luar negeri tanpa mempertimbangkan manfaatnya bagi kemajuan bangsa sendiri.' },
      { key: 'E', text: 'Perjuangan mengusir para penjajah dengan kekuatan senjata secara terbuka di seluruh wilayah sehingga seluruh organisasi pada masa itu mengangkat senjata bersama rakyat.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-26',
    number: 26,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 26,
    type: 'PG',
    cognitiveLevel: 'C5',
    stimulusText: 'Perhatikan tabel berikut!',
    stimulusTable: {
      headers: ['Kelompok sebab', 'Faktor', 'Keterangan'],
      rows: [
        ['Sebab umum', 'Militerisme', 'Negara-negara Eropa berlomba memperbesar angkatan perang'],
        ['Sebab umum', 'Imperialisme', 'Persaingan memperebutkan daerah jajahan'],
        ['Sebab umum', 'Sistem aliansi', 'Terbentuk Triple Entente dan Triple Alliance'],
        ['Sebab umum', 'Nasionalisme', 'Bangsa-bangsa berkeinginan memerdekakan diri atau memperluas pengaruh'],
        ['Sebab khusus', '....', 'Pemicu langsung pecahnya perang pada 28 Juni 1914'],
      ],
    },
    prompt:
      'Setelah memilah sebab umum dan sebab khusus, peristiwa yang paling tepat mengisi baris sebab khusus pada tabel tersebut adalah ....',
    options: [
      { key: 'A', text: 'Pertumbuhan ekonomi Eropa yang pesat sehingga negara-negara industri membutuhkan bahan baku dan pasar baru di seluruh dunia untuk memperluas hasil produksi mereka.' },
      { key: 'B', text: 'Persaingan dagang antara Amerika Serikat dan Inggris yang memuncak sehingga kedua negara terlibat sengketa dan saling mengancam di wilayah perdagangan internasional.' },
      { key: 'C', text: 'Revolusi industri di Eropa yang mengubah cara produksi barang dari tenaga manusia ke mesin sehingga muncul persaingan ekonomi antarnegara industri.' },
      { key: 'D', text: 'Krisis politik di Jerman yang menimbulkan ketidakstabilan pemerintahan sehingga para pemimpin Jerman memutuskan menyerang negara-negara tetangga untuk menutupi persoalan dalam negeri.' },
      { key: 'E', text: 'Terbunuhnya putra mahkota Austria-Hongaria, Franz Ferdinand, di Sarajevo oleh seorang nasionalis Serbia yang menjadi pemicu langsung pecahnya Perang Dunia I pada 1914.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },
  {
    id: 'xi-pg-27',
    number: 27,
    sectionLabel: 'A. Pilihan Ganda',
    sectionNumber: 27,
    type: 'PG',
    cognitiveLevel: 'C6',
    stimulusText:
      'Ki Hajar Dewantara mengembangkan Patrap Triloka, yaitu tiga sikap pendidik: ing ngarsa sung tuladha (di depan memberi teladan), ing madya mangun karsa (di tengah membangun semangat), dan tut wuri handayani (di belakang memberi dorongan). Seorang guru sejarah akan merancang kegiatan proyek kelompok tentang tokoh pergerakan nasional dan ingin mewujudkan ketiga sikap itu dalam pembelajarannya.',
    prompt:
      'Jika kamu menjadi guru tersebut, rancangan pembelajaran yang paling tepat sesuai prinsip Patrap Triloka adalah ....',
    options: [
      { key: 'A', text: 'Guru bertindak sebagai pemimpin mutlak yang menentukan seluruh isi tugas dan cara pengerjaannya, sedangkan murid hanya menjalankan perintah tanpa memberikan pendapat atau pilihan.' },
      { key: 'B', text: 'Guru memberi contoh sikap yang baik, memberi semangat saat murid bekerja dalam kelompok, dan mendukung dari belakang agar murid mengembangkan idenya sendiri.' },
      { key: 'C', text: 'Guru wajib mengajarkan seluruh mata pelajaran kepada murid dalam proyek tersebut agar tidak ada bagian yang dikerjakan oleh murid tanpa bimbingan langsung dari guru.' },
      { key: 'D', text: 'Guru dan murid dilarang berinteraksi di luar kelas agar hubungan tetap formal sehingga murid tidak terpengaruh dan proyek berjalan sesuai jadwal yang sudah ditetapkan.' },
      { key: 'E', text: 'Guru hanya menggunakan metode pembelajaran asing yang dianggap paling modern tanpa memperhatikan budaya dan kebutuhan murid sehingga hasil proyek seragam dan mudah dinilai.' },
    ],
    maxScore: 2,
    sourceRef: 'Sardiman AM & Lestariningsih (2017); Safitry dkk. (2021)',
  },

  // B. Pilihan Ganda Kompleks (28 - 32)
  {
    id: 'xi-pgk-1',
    number: 28,
    sectionLabel: 'B. Pilihan Ganda Kompleks',
    sectionNumber: 1,
    type: 'PGK',
    cognitiveLevel: 'C5',
    stimulusText:
      'Setelah kejatuhan Konstantinopel pada 1453, jalur darat dikuasai Turki Utsmani sehingga bangsa Eropa mulai mencari jalur alternatif ke Asia.',
    stimulusTable: {
      headers: ['Aspek', 'Sebelum 1453', 'Sesudah 1453'],
      rows: [
        ['Jalur perdagangan rempah ke Eropa', 'Jalur darat dan Laut Tengah dapat dilalui pedagang Eropa melalui Konstantinopel', 'Jalur darat dikuasai Turki Utsmani sehingga pedagang Eropa sulit melintas'],
        ['Harga rempah di Eropa', 'Relatif terjangkau', 'Melonjak karena bea tinggi dan banyaknya perantara'],
        ['Respons bangsa Eropa', 'Mengandalkan perantara pedagang Venesia dan Genoa', 'Mencari jalur laut sendiri menuju sumber rempah di Asia'],
      ],
    },
    prompt:
      'Berdasarkan tabel tersebut, pernyataan yang paling tepat mengenai dampak penutupan jalur darat terhadap dinamika global pada abad ke-15 dan ke-16 adalah .... (Pilih semua jawaban benar)',
    options: [
      { key: 'A', text: 'Terjadinya penjelajahan samudra besar-besaran oleh bangsa Eropa yang berusaha menemukan jalur laut langsung menuju daerah penghasil rempah-rempah di Asia.' },
      { key: 'B', text: 'Berkembangnya teknologi pelayaran dan navigasi, seperti kompas dan kapal layar yang lebih kuat, untuk menunjang pelayaran jarak jauh melintasi lautan luas.' },
      { key: 'C', text: 'Mundurnya ekonomi kerajaan-kerajaan Islam di Timur Tengah karena seluruh kegiatan perdagangan di wilayah itu terhenti dan tidak lagi memberikan pendapatan bagi penguasa.' },
      { key: 'D', text: 'Terganggunya perdagangan rempah-rempah dari Asia ke Eropa karena pedagang Eropa harus membayar bea tinggi dan melewati banyak perantara di jalur darat.' },
      { key: 'E', text: 'Terjalinnya kerja sama dagang yang adil antara bangsa Eropa dan Turki Utsmani sehingga harga rempah-rempah di Eropa menjadi lebih murah dan stabil.' },
    ],
    maxScore: 3,
  },
  {
    id: 'xi-pgk-2',
    number: 29,
    sectionLabel: 'B. Pilihan Ganda Kompleks',
    sectionNumber: 2,
    type: 'PGK',
    cognitiveLevel: 'C6',
    stimulusText:
      'Awal abad ke-20 ditandai munculnya organisasi modern yang berbeda dari perlawanan bersenjata yang bersifat kedaerahan sebelumnya.',
    stimulusTable: {
      headers: ['Tahun', 'Jumlah murid sekolah bumiputra (indeks ilustrasi)', 'Perkembangan organisasi'],
      rows: [
        ['1900', '100', 'Belum ada organisasi modern berskala nasional'],
        ['1915', '260', 'Berdiri Budi Utomo, Sarekat Islam, dan Indische Partij'],
        ['1930', '650', 'Berdiri PNI, Perhimpunan Indonesia aktif, dan Sumpah Pemuda diikrarkan'],
      ],
    },
    prompt:
      'Jika kamu diminta menyusun penjelasan tentang faktor-faktor yang mendorong lahirnya pergerakan nasional modern di Indonesia berdasarkan data tersebut, faktor yang paling tepat dimasukkan dalam penjelasan itu adalah ....',
    options: [
      { key: 'A', text: 'Kebijakan politik etis yang memberi kesempatan pendidikan kepada anak bumiputra sehingga muncul golongan terpelajar yang memahami gagasan modern tentang organisasi dan kebangsaan.' },
      { key: 'B', text: 'Meningkatnya akses pendidikan bagi anak-anak bumiputra yang melahirkan para pemimpin muda berpikiran terbuka, mampu berorganisasi, dan sadar akan hak serta nasib bangsanya.' },
      { key: 'C', text: 'Kekalahan Belanda dalam Perang Dunia I yang melemahkan pemerintah kolonial sehingga rakyat Indonesia segera mengambil alih kekuasaan dan memproklamasikan kemerdekaan.' },
      { key: 'D', text: 'Tumbuhnya kesadaran sebagai satu bangsa yang senasib akibat penindasan kolonial sehingga muncul keinginan bersatu melampaui batas suku, daerah, dan agama.' },
      { key: 'E', text: 'Kemenangan Napoleon Bonaparte di Eropa yang membuat pemerintah Belanda berada di bawah kekuasaan Prancis sehingga rakyat Indonesia mendapat kesempatan memperoleh kemerdekaan.' },
    ],
    maxScore: 3,
  },
  {
    id: 'xi-pgk-3',
    number: 30,
    sectionLabel: 'B. Pilihan Ganda Kompleks',
    sectionNumber: 3,
    type: 'PGK',
    cognitiveLevel: 'C5',
    stimulusText:
      'VOC dibentuk untuk menghentikan persaingan antarpedagang Belanda dan memonopoli perdagangan rempah-rempah.',
    stimulusTable: {
      headers: ['Kebijakan VOC', 'Penjelasan', 'Akibat bagi masyarakat'],
      rows: [
        ['Perjanjian monopoli', 'Rakyat hanya boleh menjual rempah kepada VOC dengan harga yang ditetapkan VOC', 'Petani kehilangan kebebasan berdagang dan pendapatan menurun'],
        ['Pelayaran hongi dan ekstirpasi', 'Pasukan VOC membabat pohon rempah di luar wilayah yang ditentukan', 'Rakyat yang menolak mengalami kekerasan dan kehilangan mata pencarian'],
        ['Campur tangan dalam suksesi', 'VOC mendukung pihak tertentu dalam perebutan takhta dengan imbalan konsesi', 'Kerajaan terpecah dan wilayahnya berkurang'],
      ],
    },
    prompt:
      'Berdasarkan tabel tersebut, dampak negatif keberadaan VOC bagi masyarakat Nusantara yang paling tepat adalah ....',
    options: [
      { key: 'A', text: 'Monopoli perdagangan yang membatasi kebebasan petani menjual hasil panen dan merugikan petani lokal karena harga ditetapkan sepihak oleh pihak VOC.' },
      { key: 'B', text: 'Praktik kekerasan terhadap rakyat yang menolak menjual rempah-rempah, termasuk penebangan pohon dan pembakaran kampung melalui pelayaran hongi yang dilakukan pasukan VOC.' },
      { key: 'C', text: 'Alih teknologi dari Eropa kepada masyarakat secara adil sehingga petani lokal memperoleh peralatan modern dan pengetahuan baru untuk meningkatkan hasil panen mereka.' },
      { key: 'D', text: 'Meningkatnya kesejahteraan petani lokal karena hasil panen dibeli dengan harga tinggi dan petani mendapat perlindungan dari ancaman perompak serta persaingan antarpedagang.' },
      { key: 'E', text: 'Campur tangan VOC dalam konflik internal kerajaan yang memecah belah penguasa pribumi sehingga kerajaan melemah dan wilayahnya berkurang akibat konsesi kepada VOC.' },
    ],
    maxScore: 3,
  },
  {
    id: 'xi-pgk-4',
    number: 31,
    sectionLabel: 'B. Pilihan Ganda Kompleks',
    sectionNumber: 4,
    type: 'PGK',
    cognitiveLevel: 'C5',
    stimulusText:
      'Dalam peringatan Hari Pendidikan Nasional, sebuah SMA menayangkan kisah Ki Hajar Dewantara, Haji Agus Salim, dan Kartini yang memperjuangkan pendidikan, hak asasi, dan emansipasi sebagai bagian dari cita-cita kemerdekaan. Guru meminta murid menuliskan satu tindakan nyata yang dapat dilakukan di sekolah. Rina memilih menjadi pengurus OSIS, Dani ingin sibuk belajar sendiri, Lia mengajar teman yang tertinggal, Rudi menghindari semua forum diskusi, dan Tomi hanya ikut pendapat temannya.',
    prompt:
      'Berdasarkan nilai perjuangan para tokoh tersebut, tindakan yang paling tepat dipilih generasi muda sebagai refleksi dalam kehidupan sehari-hari adalah ....',
    options: [
      { key: 'A', text: 'Aktif mengikuti kegiatan organisasi murid untuk melatih kepemimpinan, kerja sama, dan keberanian menyuarakan gagasan demi kemajuan lingkungan sekolah dan teman-teman.' },
      { key: 'B', text: 'Berfokus hanya pada prestasi pribadi tanpa peduli keadaan sekitar karena kemajuan bangsa dianggap cukup dicapai lewat keberhasilan masing-masing individu.' },
      { key: 'C', text: 'Membantu teman yang mengalami kesulitan belajar tanpa mengharapkan imbalan sebagai wujud kepedulian terhadap pendidikan dan kemajuan bersama seperti yang diperjuangkan para tokoh.' },
      { key: 'D', text: 'Menghindari diskusi atau debat publik karena takut berbeda pendapat sehingga tidak ada seorang pun yang merasa tersinggung dan suasana kelas tetap tenang.' },
      { key: 'E', text: 'Mengikuti pendapat teman karena takut dalam mengambil keputusan sehingga tidak perlu bertanggung jawab atas pilihan sendiri dan terhindar dari kritik teman sekelas.' },
    ],
    maxScore: 3,
  },
  {
    id: 'xi-pgk-5',
    number: 32,
    sectionLabel: 'B. Pilihan Ganda Kompleks',
    sectionNumber: 5,
    type: 'PGK',
    cognitiveLevel: 'C6',
    stimulusText:
      'Setelah banjir melanda sebuah desa, para remaja membentuk tim relawan. Sebagian remaja membuat video pendek di media sosial berisi informasi posko bantuan dan cara menghindari hoaks, sebagian menggalang dana untuk korban. Seorang remaja lain memilih tidak ikut karena menganggap kegiatan sosial membuang waktu, satu orang hanya ingin memperoleh keuntungan pribadi, dan satu lagi sengaja tidak hadir dalam kegiatan Karang Taruna.\n\nSemangat tokoh pergerakan nasional tidak hanya relevan pada masa penjajahan, tetapi juga menjadi nilai dasar membangun karakter bangsa hari ini.',
    prompt:
      'Jika kamu menyusun daftar wujud pengamalan nilai semangat pergerakan nasional di era modern berdasarkan kisah tersebut, pilihan yang tepat adalah ....',
    options: [
      { key: 'A', text: 'Memanfaatkan media sosial untuk menyebarkan informasi positif dan edukatif yang membantu masyarakat memperoleh kabar akurat serta mencegah penyebaran berita bohong di lingkungan sekitar.' },
      { key: 'B', text: 'Mencari keuntungan pribadi dalam organisasi tanpa memperhatikan nilai kebersamaan karena setiap anggota dianggap berhak memperoleh imbalan dari kegiatan yang dikerjakan bersama.' },
      { key: 'C', text: 'Melibatkan diri dalam aksi solidaritas terhadap isu kemanusiaan, seperti penggalangan dana dan bantuan bagi korban bencana, sebagai wujud persatuan dan kepedulian sosial.' },
      { key: 'D', text: 'Menghindari kegiatan sosial karena dianggap membuang waktu dan mengganggu prestasi pribadi sehingga lebih baik memusatkan perhatian pada kepentingan diri sendiri saja.' },
      { key: 'E', text: 'Sengaja tidak hadir dalam kegiatan Karang Taruna desa karena merasa kegiatan pemuda tidak memberi manfaat nyata bagi kemajuan dan persatuan masyarakat di lingkungan sekitar.' },
    ],
    maxScore: 3,
  },

  // C. Benar atau Salah (33 - 37) - 4 pernyataan masing-masing
  {
    id: 'xi-bs-1',
    number: 33,
    sectionLabel: 'C. Benar atau Salah',
    sectionNumber: 1,
    type: 'BS',
    cognitiveLevel: 'C5',
    stimulusText:
      'Awal abad ke-20 ditandai munculnya organisasi pergerakan nasional, seperti Boedi Oetomo (1908), Sarekat Islam (1912), dan Indische Partij (1912). Setiap organisasi memiliki tujuan dan karakter berbeda: sebagian bersifat kultural-edukatif, sebagian berkembang menjadi gerakan massa, dan sebagian lain berani menyuarakan gagasan kemerdekaan.',
    stimulusTable: {
      headers: ['Organisasi', 'Latar awal', 'Sikap terhadap pemerintah', 'Tuntutan'],
      rows: [
        ['Boedi Oetomo', 'Sosial budaya dan pendidikan', 'Kooperatif', 'Kemajuan pendidikan bagi pribumi'],
        ['Sarekat Islam', 'Perkumpulan pedagang (Sarekat Dagang Islam)', 'Kooperatif, lalu makin kritis', 'Perbaikan ekonomi dan hak rakyat kecil'],
        ['Indische Partij', 'Politik', 'Nonkooperatif', 'Hindia untuk orang Hindia dan kemerdekaan'],
      ],
    },
    prompt:
      'Dengan membandingkan ketiga organisasi pada tabel, tentukan Benar atau Salah pada pernyataan berikut mengenai organisasi pergerakan nasional Indonesia!',
    statements: [
      { no: 1, text: 'Boedi Oetomo merupakan organisasi modern pertama yang bersifat sosial budaya dan berfokus pada pemajuan pendidikan bagi kaum pribumi.' },
      { no: 2, text: 'Sarekat Islam berawal dari perkumpulan pedagang Muslim, lalu berkembang menjadi gerakan massa yang bercorak politik di berbagai daerah.' },
      { no: 3, text: 'Indische Partij merupakan organisasi moderat yang menghindari isu kemerdekaan demi dapat bekerja sama dengan pemerintah Belanda dalam jangka panjang.' },
      { no: 4, text: 'Boedi Oetomo, Sarekat Islam, dan Indische Partij sama-sama menuntut kemerdekaan penuh sejak pertama berdiri sehingga ketiganya bersikap nonkooperatif terhadap pemerintah Belanda.' },
    ],
    maxScore: 4,
  },
  {
    id: 'xi-bs-2',
    number: 34,
    sectionLabel: 'C. Benar atau Salah',
    sectionNumber: 2,
    type: 'BS',
    cognitiveLevel: 'C5',
    stimulusText:
      'Kerajaan Gowa di bawah Sultan Hasanuddin melakukan perlawanan sengit terhadap VOC pada abad ke-17. Perlawanan ini terjadi karena VOC ingin memonopoli perdagangan rempah-rempah di wilayah Indonesia Timur, sedangkan Makassar adalah pelabuhan bebas yang ramai dikunjungi pedagang berbagai bangsa. Meski sangat heroik, Gowa akhirnya harus menyerah setelah menandatangani Perjanjian Bongaya (1667).',
    stimulusTable: {
      headers: ['Isi pokok Perjanjian Bongaya', 'Pihak yang diuntungkan'],
      rows: [
        ['Gowa mengakui hak monopoli perdagangan VOC', 'VOC'],
        ['Pedagang asing selain VOC diusir dari Makassar', 'VOC'],
        ['Gowa melepaskan wilayah taklukannya, seperti Bone', 'VOC dan sekutunya'],
        ['Gowa membayar biaya perang kepada VOC', 'VOC'],
      ],
    },
    prompt:
      'Dengan menelaah uraian dan isi perjanjian pada tabel, tentukan Benar atau Salah pada pernyataan berikut mengenai Kerajaan Gowa!',
    statements: [
      { no: 1, text: 'Sultan Hasanuddin dijuluki Ayam Jantan dari Timur karena keberanian dan kegigihannya memimpin perlawanan menghadapi kekuatan VOC.' },
      { no: 2, text: 'Perjanjian Bongaya menguntungkan Kerajaan Gowa karena VOC memberikan hak monopoli perdagangan kepada Gowa di seluruh Sulawesi.' },
      { no: 3, text: 'VOC memperluas pengaruh ke wilayah Indonesia Timur dengan tujuan menguasai perdagangan rempah-rempah dan menyingkirkan pedagang pesaingnya.' },
      { no: 4, text: 'Isi Perjanjian Bongaya yang memaksa Gowa melepaskan wilayah taklukan seperti Bone dan mengusir pedagang asing selain VOC menunjukkan melemahnya kedudukan Makassar sebagai pelabuhan bebas.' },
    ],
    maxScore: 4,
  },
  {
    id: 'xi-bs-3',
    number: 35,
    sectionLabel: 'C. Benar atau Salah',
    sectionNumber: 3,
    type: 'BS',
    cognitiveLevel: 'C5',
    stimulusText:
      'Pada 1817, Thomas Matulessy atau Pattimura memimpin perlawanan rakyat Maluku terhadap Belanda. Setelah Inggris menyerahkan kembali Maluku kepada Belanda, rakyat menghadapi kebijakan yang menindas: penyerahan wajib hasil bumi, kerja paksa, dan penghapusan hak-hak istimewa masyarakat lokal. Pada Mei 1817, pasukan Pattimura merebut Benteng Duurstede di Saparua. Belanda mengirim pasukan tambahan hingga akhirnya Pattimura ditangkap pada akhir tahun yang sama.',
    prompt:
      'Dengan membaca urutan peristiwa tersebut, tentukan Benar atau Salah pada pernyataan berikut mengenai perlawanan Pattimura!',
    statements: [
      { no: 1, text: 'Pattimura adalah tokoh perlawanan dari Ambon yang memimpin rakyat melawan Portugis pada abad ke-18 untuk mengusir pedagang Portugis.' },
      { no: 2, text: 'Salah satu penyebab perlawanan Pattimura adalah ketidakadilan sistem kerja paksa dan penyerahan wajib yang diterapkan pemerintah Belanda di Maluku.' },
      { no: 3, text: 'Perlawanan Pattimura berakhir setelah ia ditangkap dan dijatuhi hukuman gantung oleh pemerintah Belanda di Ambon pada Desember 1817.' },
      { no: 4, text: 'Perlawanan Pattimura dimulai dengan perebutan Benteng Duurstede di Saparua pada Mei 1817 sehingga menunjukkan bahwa rakyat Maluku melawan secara terbuka dan terorganisasi.' },
    ],
    maxScore: 4,
  },
  {
    id: 'xi-bs-4',
    number: 36,
    sectionLabel: 'C. Benar atau Salah',
    sectionNumber: 4,
    type: 'BS',
    cognitiveLevel: 'C5',
    stimulusText:
      'Perjuangan tokoh pergerakan nasional pada awal abad ke-20 bukan hanya soal kemerdekaan dari penjajahan fisik, tetapi juga perjuangan memajukan pendidikan, persatuan, dan kesadaran kebangsaan. Nilai keberanian, solidaritas, dan pengorbanan menjadi landasan penting membangun bangsa. Kini kita menghadapi tantangan berbeda, seperti intoleransi, kemiskinan, dan krisis identitas, tetapi semangat para tokoh tetap dapat diteladani.',
    stimulusTable: {
      headers: ['Nilai tokoh pergerakan', 'Tantangan masa kini', 'Wujud pengamalan'],
      rows: [
        ['Solidaritas', 'Kemiskinan dan bencana alam', 'Membantu korban bencana dan bergotong royong'],
        ['Persatuan', 'Intoleransi', 'Menghargai perbedaan dan bekerja sama lintas golongan'],
        ['Pendidikan', 'Krisis identitas', 'Belajar sungguh-sungguh dan mengenal sejarah bangsa'],
      ],
    },
    prompt:
      'Berdasarkan uraian dan tabel tersebut, tentukan Benar atau Salah pada pernyataan berikut mengenai perjuangan tokoh pergerakan nasional!',
    statements: [
      { no: 1, text: 'Nilai perjuangan masa lalu tidak lagi relevan dengan tantangan zaman sekarang karena kondisi bangsa sudah sangat berbeda dari masa penjajahan.' },
      { no: 2, text: 'Semangat solidaritas dalam pergerakan nasional dapat diterapkan dengan cara membantu korban bencana dan bergotong royong menyelesaikan masalah di lingkungan masyarakat.' },
      { no: 3, text: 'Pendidikan dianggap tidak penting dalam perjuangan tokoh nasional, seperti Ki Hajar Dewantara, sehingga tidak perlu dilanjutkan oleh generasi muda sekarang.' },
      { no: 4, text: 'Intoleransi masa kini dapat dihadapi dengan meneladani semangat persatuan tokoh pergerakan melalui sikap menghargai perbedaan dan bekerja sama lintas golongan.' },
    ],
    maxScore: 4,
  },
  {
    id: 'xi-bs-5',
    number: 37,
    sectionLabel: 'C. Benar atau Salah',
    sectionNumber: 5,
    type: 'BS',
    cognitiveLevel: 'C6',
    stimulusText:
      'Salah satu warisan penting tokoh pergerakan nasional adalah kemampuan menyuarakan kepentingan rakyat melalui media, organisasi, dan pendidikan. Mereka tidak hanya berbicara, tetapi juga bertindak nyata: mendirikan surat kabar, partai, dan sekolah. Kini masyarakat memiliki lebih banyak sarana menyuarakan aspirasi, seperti media sosial, forum diskusi, dan komunitas aksi. Nilai perjuangan mereka tetap hidup jika sarana itu digunakan secara bijak.',
    prompt:
      'Jika kamu merancang kegiatan pemuda yang meneruskan semangat tokoh pergerakan nasional, tentukan Benar atau Salah pada pernyataan berikut mengenai relevansi perjuangan mereka dengan kehidupan sehari-hari!',
    statements: [
      { no: 1, text: 'Media sosial dapat menjadi sarana melanjutkan semangat perjuangan tokoh nasional bila digunakan secara bijak untuk menyuarakan aspirasi dan informasi yang bermanfaat.' },
      { no: 2, text: 'Tokoh pergerakan hanya menyampaikan gagasan melalui pidato dan tulisan tanpa melakukan tindakan nyata dalam bentuk organisasi maupun pendidikan.' },
      { no: 3, text: 'Organisasi dan komunitas hanya dibutuhkan pada masa penjajahan sehingga tidak diperlukan lagi untuk menyuarakan aspirasi dan memperjuangkan kepentingan bersama sekarang.' },
      { no: 4, text: 'Forum diskusi dan komunitas aksi dapat menjadi wadah menyuarakan aspirasi sekaligus bertindak nyata, sehingga sejalan dengan cara tokoh pergerakan menggunakan media, organisasi, dan pendidikan.' },
    ],
    maxScore: 4,
  },

  // D. Uraian (38 - 40)
  {
    id: 'xi-uraian-1',
    number: 38,
    sectionLabel: 'D. Uraian',
    sectionNumber: 1,
    type: 'URAIAN',
    cognitiveLevel: 'C5 & C6',
    stimulusText:
      'Stratifikasi sosial adalah penggolongan masyarakat ke dalam kelas yang tersusun secara bertingkat, atau disebut juga pelapisan sosial. Pada abad ke-19 dan awal abad ke-20, pemerintah kolonial membagi penduduk Hindia Belanda ke dalam golongan-golongan yang berbeda hak dan kewajibannya.',
    stimulusTable: {
      headers: ['Golongan', 'Contoh anggota', 'Kedudukan hukum', 'Akses pendidikan dan pekerjaan'],
      rows: [
        ['Eropa (lapisan atas)', 'Orang Belanda, Eropa lainnya, dan yang disamakan dengan mereka', 'Memakai hukum Eropa dan pengadilan khusus', 'Terbuka luas pada sekolah terbaik dan jabatan penting'],
        ['Timur Asing (lapisan menengah)', 'Orang Tionghoa, Arab, dan India', 'Memakai hukum yang diatur tersendiri', 'Terbuka pada perdagangan dan perantara ekonomi'],
        ['Bumiputra (lapisan bawah)', 'Priayi dan rakyat biasa', 'Memakai hukum adat dan pengadilan bumiputra', 'Terbatas; hanya sebagian kecil priayi dapat bersekolah tinggi'],
      ],
    },
    prompt:
      'Jelaskan stratifikasi sosial atau pelapisan sosial masyarakat Hindia Belanda berdasarkan tabel tersebut, evaluasilah dampak pelapisan itu terhadap kehidupan golongan bumiputra, kemudian susunlah satu kesimpulan tentang pengaruhnya terhadap tumbuhnya kesadaran nasional!',
    options: [
      { key: 'A', text: 'Pemerintah kolonial menyusun pelapisan sosial bertingkat dengan menempatkan Eropa di puncak tertinggi serta membatasi akses hukum bumiputra. Kondisi tersebut merugikan kehidupan bumiputra dalam memperoleh pendidikan tinggi maupun jabatan penting pemerintahan kolonial. Ketidakadilan struktural ini menyadarkan kaum terpelajar mengenai nasib senasib sepenanggungan di seluruh wilayah jajahan. Akhirnya, diskriminasi pelapisan sosial tersebut mendorong tumbuhnya kesadaran nasional untuk memperjuangkan martabat bangsa.' },
      { key: 'B', text: 'Pemerintah kolonial menyusun pelapisan sosial bertingkat dengan menempatkan Timur Asing di puncak tertinggi serta membatasi akses hukum Eropa. Kondisi tersebut merugikan kehidupan bumiputra dalam memperoleh pendidikan tinggi maupun jabatan penting pemerintahan kolonial. Ketidakadilan struktural ini menyadarkan kaum terpelajar mengenai nasib senasib sepenanggungan di seluruh wilayah jajahan. Akhirnya, diskriminasi pelapisan sosial tersebut menghambat tumbuhnya kesadaran nasional untuk memperjuangkan martabat bangsa.' },
      { key: 'C', text: 'Pemerintah kolonial menyusun pelapisan sosial bertingkat dengan menempatkan bumiputra di puncak tertinggi serta membatasi akses hukum Timur Asing. Kondisi tersebut menguntungkan kehidupan bumiputra dalam memperoleh pendidikan tinggi maupun jabatan penting pemerintahan kolonial. Kesetaraan struktural ini menyadarkan kaum terpelajar mengenai nasib senasib sepenanggungan di seluruh wilayah jajahan. Akhirnya, diskriminasi pelapisan sosial tersebut mendorong tumbuhnya kesadaran nasional untuk memperjuangkan martabat bangsa.' },
      { key: 'D', text: 'Pemerintah kolonial menyusun pelapisan sosial bertingkat dengan menempatkan Eropa di puncak tertinggi serta membatasi akses hukum bumiputra. Kondisi tersebut menguntungkan kehidupan bumiputra dalam memperoleh pendidikan tinggi maupun jabatan penting pemerintahan kolonial. Ketidakadilan struktural ini mengaburkan kesadaran kaum terpelajar mengenai nasib senasib sepenanggungan di seluruh wilayah jajahan. Akhirnya, diskriminasi pelapisan sosial tersebut menghambat tumbuhnya kesadaran nasional untuk memperjuangkan martabat bangsa.' },
      { key: 'E', text: 'Pemerintah kolonial menyusun pelapisan sosial bertingkat dengan menempatkan Timur Asing di puncak tertinggi serta membatasi akses hukum bumiputra. Kondisi tersebut merugikan kehidupan bumiputra dalam memperoleh pendidikan tinggi maupun jabatan penting pemerintahan kolonial. Kesetaraan struktural ini menyadarkan kaum terpelajar mengenai nasib senasib sepenanggungan di seluruh wilayah jajahan. Akhirnya, diskriminasi pelapisan sosial tersebut menghambat tumbuhnya kesadaran nasional untuk memperjuangkan martabat bangsa.' },
    ],
    rubric: [
      { aspect: 'Penjelasan stratifikasi', criteria: 'Masyarakat dibagi tiga lapisan: Eropa di lapisan atas, Timur Asing di lapisan menengah, dan bumiputra di lapisan bawah, dengan hak hukum yang berbeda.', maxScore: 4 },
      { aspect: 'Evaluasi dampak', criteria: 'Bumiputra mengalami diskriminasi dalam hukum, pendidikan, dan pekerjaan sehingga kesempatan maju terbatas dan kedudukannya paling rendah di tanah airnya sendiri.', maxScore: 3 },
      { aspect: 'Kesimpulan', criteria: 'Pelapisan yang tidak adil menimbulkan rasa senasib dan ketidakpuasan, sehingga mendorong tumbuhnya kesadaran nasional dan lahirnya organisasi pergerakan.', maxScore: 3 },
    ],
    maxScore: 10,
  },
  {
    id: 'xi-uraian-2',
    number: 39,
    sectionLabel: 'D. Uraian',
    sectionNumber: 2,
    type: 'URAIAN',
    cognitiveLevel: 'C6',
    stimulusText:
      'Sebelum 1928, organisasi pemuda bersifat kedaerahan, misalnya Jong Java, Jong Sumatranen Bond, Jong Ambon, dan Jong Celebes. Pada 27–28 Oktober 1928, para pemuda dari berbagai daerah berkumpul dalam Kongres Pemuda II di Batavia dan mengikrarkan tiga butir pernyataan. Ikrar itu dikenal sebagai Sumpah Pemuda.',
    stimulusTable: {
      headers: ['Butir ikrar', 'Isi pokok'],
      rows: [
        ['Pertama', 'Mengaku bertumpah darah satu, yaitu tanah air Indonesia'],
        ['Kedua', 'Mengaku berbangsa satu, yaitu bangsa Indonesia'],
        ['Ketiga', 'Menjunjung bahasa persatuan, yaitu bahasa Indonesia'],
      ],
    },
    prompt:
      'Bandingkan keadaan gerakan pemuda sebelum dan sesudah ikrar tersebut, lalu jelaskan makna peristiwa Sumpah Pemuda bagi perjuangan Indonesia merdeka dan rumuskan satu tindakan nyata yang dapat dilakukan generasi muda sekarang untuk meneruskan semangatnya!',
    options: [
      { key: 'A', text: 'Gerakan pemuda sebelum ikrar masih berfokus pada kepentingan kedaerahan, sedangkan sesudah ikrar melebur menjadi satu kesatuan nasional Indonesia. Peristiwa bersejarah ini memperkuat persatuan wilayah, identitas kebangsaan, serta bahasa persatuan untuk mempercepat perjuangan kemerdekaan. Generasi muda masa kini dapat meneruskan semangat tersebut melalui sikap toleransi aktif antarwarga berbeda latar belakang. Tindakan nyata itu menjaga keutuhan bangsa Indonesia dalam menghadapi tantangan zaman modern secara bersama-sama.' },
      { key: 'B', text: 'Gerakan pemuda sebelum ikrar sudah berfokus pada kepentingan nasional, sedangkan sesudah ikrar terpecah menjadi kelompok kedaerahan terpisah. Peristiwa bersejarah ini memperkuat persatuan wilayah, identitas kebangsaan, serta bahasa persatuan untuk mempercepat perjuangan kemerdekaan. Generasi muda masa kini dapat meneruskan semangat tersebut melalui sikap toleransi aktif antarwarga berbeda latar belakang. Tindakan nyata itu melemahkan keutuhan bangsa Indonesia dalam menghadapi tantangan zaman modern secara bersama-sama.' },
      { key: 'C', text: 'Gerakan pemuda sebelum ikrar masih berfokus pada kepentingan kedaerahan, sedangkan sesudah ikrar melebur menjadi satu kesatuan nasional Indonesia. Peristiwa bersejarah ini melemahkan persatuan wilayah, identitas kebangsaan, serta bahasa persatuan untuk menghambat perjuangan kemerdekaan. Generasi muda masa kini dapat meneruskan semangat tersebut melalui sikap eksklusif tertutup antarwarga berbeda latar belakang. Tindakan nyata itu menjaga keutuhan bangsa Indonesia dalam menghadapi tantangan zaman modern secara bersama-sama.' },
      { key: 'D', text: 'Gerakan pemuda sebelum ikrar masih berfokus pada kepentingan kedaerahan, sedangkan sesudah ikrar melebur menjadi satu kesatuan nasional Indonesia. Peristiwa bersejarah ini memperkuat persatuan wilayah, identitas kebangsaan, serta bahasa persatuan untuk mempercepat perjuangan kemerdekaan. Generasi muda masa kini dapat meneruskan semangat tersebut melalui sikap eksklusif tertutup antarwarga berbeda latar belakang. Tindakan nyata itu melemahkan keutuhan bangsa Indonesia dalam menghadapi tantangan zaman modern secara bersama-sama.' },
      { key: 'E', text: 'Gerakan pemuda sebelum ikrar sudah berfokus pada kepentingan nasional, sedangkan sesudah ikrar melebur menjadi satu kesatuan wilayah lokal. Peristiwa bersejarah ini memperkuat persatuan wilayah, identitas kebangsaan, serta bahasa persatuan untuk menghambat perjuangan kemerdekaan. Generasi muda masa kini dapat meneruskan semangat tersebut melalui sikap toleransi aktif antarwarga berbeda latar belakang. Tindakan nyata itu menjaga keutuhan bangsa Indonesia dalam menghadapi tantangan zaman modern secara bersama-sama.' },
    ],
    rubric: [
      { aspect: 'Perbandingan', criteria: 'Sebelum 1928 gerakan pemuda terpisah menurut daerah dan suku; sesudahnya bersatu dalam satu identitas kebangsaan Indonesia.', maxScore: 3 },
      { aspect: 'Makna bagi perjuangan', criteria: 'Sumpah Pemuda menjadi titik temu persatuan yang menyatukan perjuangan lintas daerah, memperkuat nasionalisme, dan menjadi dasar perjuangan menuju kemerdekaan.', maxScore: 4 },
      { aspect: 'Tindakan nyata', criteria: 'Contoh yang relevan, seperti menggunakan bahasa Indonesia dengan baik, menghargai perbedaan, atau bekerja sama lintas daerah dan suku.', maxScore: 3 },
    ],
    maxScore: 10,
  },
  {
    id: 'xi-uraian-3',
    number: 40,
    sectionLabel: 'D. Uraian',
    sectionNumber: 3,
    type: 'URAIAN',
    cognitiveLevel: 'C5',
    stimulusText:
      'Indische Partij (IP) didirikan pada 25 Desember 1912 oleh Douwes Dekker, Tjipto Mangunkusumo, dan Suwardi Suryaningrat. Partai ini terbuka bagi semua penduduk yang menetap di Hindia tanpa membedakan keturunan, dan memperoleh banyak pendukung dalam waktu singkat. Tujuannya adalah membangun patriotisme semua orang Hindia dan menuntut kemerdekaan dari pemerintah Belanda. Pemerintah menolak pengesahan badan hukumnya pada 1913.',
    stimulusTable: {
      headers: ['Ciri Indische Partij', 'Perbandingan dengan organisasi lain pada masa itu'],
      rows: [
        ['Terbuka bagi seluruh golongan di Hindia', 'Banyak organisasi lain terbatas pada suku atau golongan tertentu'],
        ['Menuntut kemerdekaan Hindia', 'Banyak organisasi lain hanya menuntut perbaikan pendidikan atau ekonomi'],
        ['Bersikap nonkooperatif', 'Banyak organisasi lain bersikap kooperatif'],
      ],
    },
    prompt:
      'Mengapa pemerintah Hindia Belanda merasa khawatir terhadap perkembangan Indische Partij? Evaluasilah tiga alasan kekhawatiran itu berdasarkan tabel dan stimulus, kemudian nilailah apakah tindakan pemerintah menolak badan hukum dan mengasingkan para pendirinya efektif menghentikan semangat perjuangan!',
    options: [
      { key: 'A', text: 'Pemerintah kolonial mengkhawatirkan keanggotaan terbuka lintas golongan, tuntutan kemerdekaan politik, serta sikap nonkooperatif yang menantang kekuasaan. Ketiga ciri tersebut membuat Indische Partij cepat mendapat dukungan luas dan mengancam stabilitas pemerintahan Hindia Belanda. Penolakan badan hukum serta pengasingan para pendirinya ternyata tidak efektif menghentikan semangat perjuangan pergerakan nasional. Gagasan kemerdekaan justru terus berkembang dan menginspirasi perjuangan generasi berikutnya hingga tercapainya kemerdekaan Indonesia.' },
      { key: 'B', text: 'Pemerintah kolonial mengkhawatirkan keanggotaan tertutup lintas golongan, tuntutan perbaikan ekonomi, serta sikap kooperatif yang mendukung kekuasaan. Ketiga ciri tersebut membuat Indische Partij cepat mendapat dukungan luas dan mengancam stabilitas pemerintahan Hindia Belanda. Penolakan badan hukum serta pengasingan para pendirinya ternyata sangat efektif menghentikan semangat perjuangan pergerakan nasional. Gagasan kemerdekaan justru terus berkembang dan menginspirasi perjuangan generasi berikutnya hingga tercapainya kemerdekaan Indonesia.' },
      { key: 'C', text: 'Pemerintah kolonial mengkhawatirkan keanggotaan terbuka lintas golongan, tuntutan kemerdekaan politik, serta sikap nonkooperatif yang menantang kekuasaan. Ketiga ciri tersebut membuat Indische Partij lambat mendapat dukungan luas dan memperkuat stabilitas pemerintahan Hindia Belanda. Penolakan badan hukum serta pengasingan para pendirinya ternyata tidak efektif menghentikan semangat perjuangan pergerakan nasional. Gagasan kemerdekaan justru padam total dan tidak menginspirasi perjuangan generasi berikutnya hingga tercapainya kemerdekaan Indonesia.' },
      { key: 'D', text: 'Pemerintah kolonial mengkhawatirkan keanggotaan terbuka lintas golongan, tuntutan kemerdekaan politik, serta sikap nonkooperatif yang menantang kekuasaan. Ketiga ciri tersebut membuat Indische Partij cepat mendapat dukungan luas dan mengancam stabilitas pemerintahan Hindia Belanda. Penolakan badan hukum serta pengasingan para pendirinya ternyata sangat efektif menghentikan semangat perjuangan pergerakan nasional. Gagasan kemerdekaan justru padam total dan tidak menginspirasi perjuangan generasi berikutnya hingga tercapainya kemerdekaan Indonesia.' },
      { key: 'E', text: 'Pemerintah kolonial mengkhawatirkan keanggotaan tertutup suku Jawa, tuntutan perbaikan pendidikan, serta sikap kooperatif yang menantang kekuasaan. Ketiga ciri tersebut membuat Indische Partij lambat mendapat dukungan luas dan mengancam stabilitas pemerintahan Hindia Belanda. Penolakan badan hukum serta pengasingan para pendirinya ternyata tidak efektif menghentikan semangat perjuangan pergerakan nasional. Gagasan kemerdekaan justru terus berkembang dan menginspirasi perjuangan generasi berikutnya hingga tercapainya kemerdekaan Indonesia.' },
    ],
    rubric: [
      { aspect: 'Alasan 1', criteria: 'Partai terbuka bagi semua golongan sehingga mampu menyatukan rakyat dan memperbesar dukungan yang dikhawatirkan melawan pemerintah.', maxScore: 2 },
      { aspect: 'Alasan 2', criteria: 'Menuntut kemerdekaan dan semboyan Hindia untuk orang Hindia mengancam kedudukan kekuasaan kolonial.', maxScore: 2 },
      { aspect: 'Alasan 3', criteria: 'Sikap nonkooperatif dan kritik tajam menyadarkan rakyat sehingga dikhawatirkan memicu perlawanan yang meluas.', maxScore: 2 },
      { aspect: 'Evaluasi tindakan', criteria: 'Pengasingan tidak sepenuhnya efektif: Tiga Serangkai tetap berjuang (misalnya lewat Indische Vereeniging dan pendidikan), dan gagasan kemerdekaan makin menyebar.', maxScore: 3 },
      { aspect: 'Kejelasan penalaran', criteria: 'Jawaban runtut dan menggunakan data pada stimulus.', maxScore: 1 },
    ],
    maxScore: 10,
  },
];

export const SEJARAH_XI_KEYS: Record<string, AnswerKeyEntry> = {
  'xi-pg-1': { questionId: 'xi-pg-1', type: 'PG', correctOption: 'C', explanation: 'Semboyan gospel berarti misi penyebaran agama Nasrani. Pembaptisan, penancapan salib, dan pembangunan gereja adalah tindakan keagamaan (C). Opsi A dan B mencerminkan gold, D koloni, dan E glory.', maxScore: 2 },
  'xi-pg-2': { questionId: 'xi-pg-2', type: 'PG', correctOption: 'B', explanation: 'Lonjakan harga paling tajam terjadi sekitar 1453 (dari 115 ke 190), bertepatan dengan jatuhnya Konstantinopel ke tangan Sultan Muhammad II (Mehmed II). Jalur perdagangan dikuasai Turki Utsmani sehingga pedagang Eropa menanggung bea dan perantara tambahan.', maxScore: 2 },
  'xi-pg-3': { questionId: 'xi-pg-3', type: 'PG', correctOption: 'D', explanation: 'Perang Jawa menguras kas Belanda yang sudah terbebani krisis di Belgia. Untuk memulihkan keuangan, pemerintah menerapkan Sistem Tanam Paksa (Cultuurstelsel) mulai 1830.', maxScore: 2 },
  'xi-pg-4': { questionId: 'xi-pg-4', type: 'PG', correctOption: 'E', explanation: 'Dominasi Manchu dan asing dijawab dengan nasionalisme (Min Tsu), kekuasaan kaisar yang mutlak dijawab dengan demokrasi (Min Chuan), dan kemiskinan petani dijawab dengan kesejahteraan rakyat (Min Sheng). Ketiganya adalah isi San Min Chu I.', maxScore: 2 },
  'xi-pg-5': { questionId: 'xi-pg-5', type: 'PG', correctOption: 'A', explanation: 'Ketiga wilayah mengalami eksploitasi ekonomi dan penindasan, lalu bereaksi dengan gerakan perlawanan atau reformasi. Pola ini menunjukkan penderitaan akibat imperialisme sebagai faktor pendorong utama nasionalisme.', maxScore: 2 },
  'xi-pg-6': { questionId: 'xi-pg-6', type: 'PG', correctOption: 'C', explanation: 'Rizal berjuang melalui tulisan (novel) dan organisasi reformis damai (La Liga Filipina). Cara bersenjata (A dan D) adalah jalan Bonifacio dan Katipunan.', maxScore: 2 },
  'xi-pg-7': { questionId: 'xi-pg-7', type: 'PG', correctOption: 'B', explanation: 'Organisasi nonkooperatif pada tabel menolak bekerja sama dan menuntut kemerdekaan, yaitu ciri sikap radikal.', maxScore: 2 },
  'xi-pg-8': { questionId: 'xi-pg-8', type: 'PG', correctOption: 'D', explanation: 'Bupati memperoleh gaji tetap (keuntungan), tetapi jabatan tidak lagi diwariskan karena bergantung pada kehendak pemerintah kolonial. Itulah kerugian terbesarnya.', maxScore: 2 },
  'xi-pg-9': { questionId: 'xi-pg-9', type: 'PG', correctOption: 'E', explanation: 'Gowa unggul dalam armada dan benteng. Kekalahan terutama disebabkan politik adu domba VOC yang memanfaatkan dendam Arung Palakka sehingga Gowa menghadapi musuh dari dalam wilayah Sulawesi Selatan sendiri.', maxScore: 2 },
  'xi-pg-10': { questionId: 'xi-pg-10', type: 'PG', correctOption: 'A', explanation: 'Hak oktroi memberi VOC kewenangan yang biasanya dimiliki negara: membentuk pasukan, berperang, berdiplomasi, mencetak uang, dan mengadili, sehingga VOC berfungsi ganda sebagai kongsi dagang sekaligus pemerintahan semimiliter.', maxScore: 2 },
  'xi-pg-11': { questionId: 'xi-pg-11', type: 'PG', correctOption: 'C', explanation: 'Samber nyawa berarti pencabut nyawa. Julukan itu muncul karena taktik gerilya Raden Mas Said yang cepat dan mematikan sehingga ditakuti musuh.', maxScore: 2 },
  'xi-pg-12': { questionId: 'xi-pg-12', type: 'PG', correctOption: 'B', explanation: 'Pendidikan (edukasi) adalah salah satu dari tiga program Trias van Deventer dalam politik etis, yang dilandasi gagasan balas budi.', maxScore: 2 },
  'xi-pg-13': { questionId: 'xi-pg-13', type: 'PG', correctOption: 'D', explanation: 'Untuk memperoleh dana cepat, Daendels menjual tanah milik pemerintah kepada swasta (tanah partikelir) dan mengerahkan kerja wajib untuk membangun Jalan Raya Pos.', maxScore: 2 },
  'xi-pg-14': { questionId: 'xi-pg-14', type: 'PG', correctOption: 'E', explanation: 'Tabel menunjukkan peralihan pelaku utama ekonomi dari pemerintah ke pengusaha swasta Eropa. Itulah dampak langsung sistem liberal.', maxScore: 2 },
  'xi-pg-15': { questionId: 'xi-pg-15', type: 'PG', correctOption: 'A', explanation: 'UU Agraria 1870 memberi jaminan hukum bagi pemodal swasta untuk menyewa tanah, sehingga perkebunan swasta tumbuh pesat dan hasil bumi ekspor meningkat.', maxScore: 2 },
  'xi-pg-16': { questionId: 'xi-pg-16', type: 'PG', correctOption: 'C', explanation: 'Tujuan persatuan, perlindungan anggota, kemajuan pendidikan, dan tuntutan reformasi secara damai adalah ciri La Liga Filipina.', maxScore: 2 },
  'xi-pg-17': { questionId: 'xi-pg-17', type: 'PG', correctOption: 'B', explanation: 'Tabel menunjukkan bahwa organisasi pergerakan (Budi Utomo, Algemeene Studieclub, Kongres Pemuda) banyak lahir dari lingkungan pendidikan tinggi.', maxScore: 2 },
  'xi-pg-18': { questionId: 'xi-pg-18', type: 'PG', correctOption: 'D', explanation: 'Pertumbuhan kota berjalan seiring dengan berkembangnya kegiatan ekonomi swasta (kantor dagang, pabrik, perkebunan) yang membuka lapangan kerja sebagai faktor penarik utama.', maxScore: 2 },
  'xi-pg-19': { questionId: 'xi-pg-19', type: 'PG', correctOption: 'C', explanation: 'Stimulus menunjukkan tiga ciri pemerintahan Daendels: sentralisasi (2), dualisme pemerintahan bumiputra dan Eropa (3), dan bupati dijadikan pegawai pemerintah (4).', maxScore: 2 },
  'xi-pg-20': { questionId: 'xi-pg-20', type: 'PG', correctOption: 'A', explanation: 'Slogan Hindia untuk orang Hindia, tuntutan kemerdekaan, dan kritik tajam dalam tulisan Suwardi dipandang sebagai ancaman bagi kekuasaan Belanda.', maxScore: 2 },
  'xi-pg-21': { questionId: 'xi-pg-21', type: 'PG', correctOption: 'E', explanation: 'Tabel menunjukkan Taman Siswa mengutamakan budaya sendiri, terbuka bagi rakyat, mandiri, dan membentuk pribadi merdeka (pendidikan berbasis budaya nasional).', maxScore: 2 },
  'xi-pg-22': { questionId: 'xi-pg-22', type: 'PG', correctOption: 'B', explanation: 'Majalah pertama Indische Vereeniging adalah Hindia Poetera (1916). Indonesia Merdeka baru terbit setelah organisasi menjadi Perhimpunan Indonesia.', maxScore: 2 },
  'xi-pg-23': { questionId: 'xi-pg-23', type: 'PG', correctOption: 'D', explanation: 'Perubahan nama organisasi dan ikrar Kongres Pemuda menunjukkan bahwa kata Indonesia dipakai sebagai identitas perjuangan, yaitu persatuan dan kemerdekaan.', maxScore: 2 },
  'xi-pg-24': { questionId: 'xi-pg-24', type: 'PG', correctOption: 'A', explanation: 'Peran pamong, kebebasan tumbuh sesuai kodrat, dan tidak adanya paksaan adalah ciri sistem among.', maxScore: 2 },
  'xi-pg-25': { questionId: 'xi-pg-25', type: 'PG', correctOption: 'C', explanation: 'Ketiga organisasi bergerak di bidang berbeda, tetapi sama-sama menumbuhkan kesadaran untuk mengubah nasib bangsa terjajah melalui pendidikan, ekonomi, dan politik.', maxScore: 2 },
  'xi-pg-26': { questionId: 'xi-pg-26', type: 'PG', correctOption: 'E', explanation: 'Sebab khusus adalah pemicu langsung, yaitu pembunuhan Franz Ferdinand di Sarajevo pada 28 Juni 1914.', maxScore: 2 },
  'xi-pg-27': { questionId: 'xi-pg-27', type: 'PG', correctOption: 'B', explanation: 'Patrap Triloka menuntut guru memberi teladan, membangun semangat, dan mendukung kemandirian murid. Rancangan pada B memuat ketiganya.', maxScore: 2 },

  // PGK
  'xi-pgk-1': { questionId: 'xi-pgk-1', type: 'PGK', correctOptions: ['A', 'B', 'D'], explanation: 'Tabel menunjukkan terganggunya perdagangan rempah (D), yang mendorong bangsa Eropa mencari jalur laut sendiri melalui penjelajahan samudra (A) dengan dukungan teknologi pelayaran dan navigasi (B).', maxScore: 3 },
  'xi-pgk-2': { questionId: 'xi-pgk-2', type: 'PGK', correctOptions: ['A', 'B', 'D'], explanation: 'Faktor pendorongnya adalah politik etis (A), peningkatan akses pendidikan (B), dan tumbuhnya kesadaran sebagai satu bangsa (D). Belanda tidak kalah dalam PD I (C salah) dan Napoleon terjadi jauh sebelumnya (E salah).', maxScore: 3 },
  'xi-pgk-3': { questionId: 'xi-pgk-3', type: 'PGK', correctOptions: ['A', 'B', 'E'], explanation: 'Dampak negatif VOC: monopoli yang merugikan petani (A), kekerasan terhadap rakyat melalui pelayaran hongi (B), dan campur tangan dalam konflik kerajaan (E).', maxScore: 3 },
  'xi-pgk-4': { questionId: 'xi-pgk-4', type: 'PGK', correctOptions: ['A', 'C'], explanation: 'Pilihan Rina (A, pengurus OSIS) dan Lia (C, membantu teman belajar) sejalan dengan nilai kepemimpinan, pendidikan, dan kepedulian sosial para tokoh.', maxScore: 3 },
  'xi-pgk-5': { questionId: 'xi-pgk-5', type: 'PGK', correctOptions: ['A', 'C'], explanation: 'Nilai persatuan, solidaritas, dan kepedulian tokoh pergerakan terwujud saat remaja memakai media sosial secara positif (A) dan ikut aksi solidaritas kemanusiaan (C).', maxScore: 3 },

  // BS (4 statements each)
  'xi-bs-1': { questionId: 'xi-bs-1', type: 'BS', correctStatements: ['Benar', 'Benar', 'Salah', 'Salah'], explanation: '1.1 Benar: Boedi Oetomo (1908) bersifat sosial budaya dan pendidikan. 1.2 Benar: Sarekat Islam bermula dari SDI lalu menjadi gerakan massa politik. 1.3 Salah: Indische Partij bersifat nonkooperatif dan menuntut kemerdekaan. 1.4 Salah: Boedi Oetomo bersikap kooperatif, bukan menuntut kemerdekaan sejak awal.', maxScore: 4 },
  'xi-bs-2': { questionId: 'xi-bs-2', type: 'BS', correctStatements: ['Benar', 'Salah', 'Benar', 'Benar'], explanation: '2.1 Benar: Sultan Hasanuddin dijuluki Ayam Jantan dari Timur. 2.2 Salah: Perjanjian Bongaya justru merugikan Gowa dan menguntungkan VOC. 2.3 Benar: VOC ingin memonopoli rempah dan menyingkirkan pesaing. 2.4 Benar: Pelepasan Bone dan pengusiran pedagang asing melemahkan Makassar sebagai pelabuhan bebas.', maxScore: 4 },
  'xi-bs-3': { questionId: 'xi-bs-3', type: 'BS', correctStatements: ['Salah', 'Benar', 'Benar', 'Benar'], explanation: '3.1 Salah: Pattimura melawan Belanda pada 1817 (abad ke-19), bukan Portugis abad ke-18. 3.2 Benar: Kerja paksa dan penyerahan wajib memicu perlawanan. 3.3 Benar: Pattimura ditangkap dan dihukum gantung di Ambon Desember 1817. 3.4 Benar: Diawali perebutan Benteng Duurstede Mei 1817.', maxScore: 4 },
  'xi-bs-4': { questionId: 'xi-bs-4', type: 'BS', correctStatements: ['Salah', 'Benar', 'Salah', 'Benar'], explanation: '4.1 Salah: Nilai perjuangan tetap relevan menjawab tantangan masa kini. 4.2 Benar: Solidaritas diwujudkan dengan membantu korban bencana dan gotong royong. 4.3 Salah: Ki Hajar Dewantara menjadikan pendidikan sarana utama membangun bangsa. 4.4 Benar: Persatuan menjawab intoleransi dengan menghargai perbedaan.', maxScore: 4 },
  'xi-bs-5': { questionId: 'xi-bs-5', type: 'BS', correctStatements: ['Benar', 'Salah', 'Salah', 'Benar'], explanation: '5.1 Benar: Media sosial bisa menyuarakan aspirasi bila dipakai bijak. 5.2 Salah: Para tokoh juga bertindak nyata mendirikan organisasi, surat kabar, dan sekolah. 5.3 Salah: Organisasi dan komunitas tetap dibutuhkan saat ini. 5.4 Benar: Forum diskusi dan komunitas aksi meneruskan semangat bertindak nyata.', maxScore: 4 },

  // Uraian
  'xi-uraian-1': {
    questionId: 'xi-uraian-1',
    type: 'URAIAN',
    correctOption: 'A',
    sampleAnswer:
      'Masyarakat Hindia Belanda dibagi menjadi tiga lapisan, yaitu golongan Eropa di lapisan atas, Timur Asing di lapisan menengah, dan bumiputra di lapisan bawah. Setiap golongan memiliki hukum, hak pendidikan, dan peluang kerja berbeda. Dampaknya bagi bumiputra sangat merugikan karena kesempatan bersekolah dan menduduki jabatan terbatas, padahal mereka adalah penduduk terbanyak. Perlakuan diskriminatif itu menumbuhkan rasa senasib di kalangan kaum terpelajar, sehingga mereka terdorong membentuk organisasi pergerakan nasional untuk memperjuangkan kedudukan yang setara.',
    explanation: 'Kunci A menjelaskan tiga lapisan sosial kolonial, dampaknya yang merugikan bumiputra dalam hukum/pendidikan/jabatan, serta tumbuhnya kesadaran nasional akibat diskriminasi struktural.',
    maxScore: 10,
  },
  'xi-uraian-2': {
    questionId: 'xi-uraian-2',
    type: 'URAIAN',
    correctOption: 'A',
    sampleAnswer:
      'Sebelum 1928, pemuda berjuang dalam organisasi kedaerahan sehingga kekuatan terpecah. Setelah Sumpah Pemuda, mereka mengikrarkan satu tanah air, satu bangsa, dan satu bahasa. Peristiwa ini bermakna sebagai tonggak persatuan yang mengubah perjuangan daerah menjadi perjuangan nasional, sehingga bangsa Indonesia memiliki dasar kuat untuk menuju kemerdekaan. Generasi muda dapat meneruskannya dengan memakai bahasa Indonesia secara baik dan bekerja sama lintas suku dan agama dalam kegiatan sekolah maupun masyarakat.',
    explanation: 'Kunci A membandingkan gerakan kedaerahan sebelum 1928 vs persatuan nasional sesudah 1928, menjelaskan makna Sumpah Pemuda, dan merumuskan sikap toleransi aktif generasi muda.',
    maxScore: 10,
  },
  'xi-uraian-3': {
    questionId: 'xi-uraian-3',
    type: 'URAIAN',
    correctOption: 'A',
    sampleAnswer:
      'Pemerintah khawatir karena Indische Partij terbuka bagi seluruh golongan, sehingga dapat menyatukan banyak orang melawan kolonial. Partai itu juga menuntut kemerdekaan dengan semboyan Hindia untuk orang Hindia, yang mengancam kekuasaan Belanda. Sikap nonkooperatif dan kritiknya menyadarkan rakyat tentang ketidakadilan. Pengasingan para pendirinya tidak sepenuhnya efektif karena mereka tetap berjuang di Belanda dan kemudian di tanah air, sedangkan gagasan kemerdekaan telanjur menyebar dan diteruskan organisasi pergerakan berikutnya.',
    explanation: 'Kunci A mengevaluasi 3 alasan kekhawatiran Belanda (terbuka lintas golongan, menuntut kemerdekaan, nonkooperatif) dan menilai pengasingan tidak efektif memadamkan cita-cita kemerdekaan.',
    maxScore: 10,
  },
};
