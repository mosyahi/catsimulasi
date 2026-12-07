import { makeTkpQuestion, type SeedQuestionItem } from "./types";

export const SKD_TKP_QUESTIONS: SeedQuestionItem[] = [
  // --- PELAYANAN PUBLIK (8 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-01",
    topic: "Pelayanan Publik",
    stem: "Seorang warga lanjut usia datang ke loket pelayanan dengan berkas persyaratan yang kurang lengkap dan tampak kebingungan memahami formulir daring. Saat itu antrean mulai memanjang. Tindakan paling tepat yang Anda lakukan adalah...",
    options: [
      "Menyuruhnya pulang dulu dan membaca panduan di papan pengumuman agar tidak menghambat antrean",
      "Menjelaskan dengan sabar dan ramah kekurangan berkasnya, menuliskannya di secarik catatan agar tidak lupa, serta mengarahkannya ke petugas pendamping lansia jika tersedia",
      "Meminta warga di belakangnya membantu membacakan syarat agar Anda bisa fokus ke loket",
      "Menerima berkasnya apa adanya tanpa kelengkapan agar antrean cepat selesai",
      "Mengatakan bahwa semua layanan sekarang wajib daring dan harus dibantu keluarganya di rumah",
    ],
    scores: [2, 5, 3, 1, 4],
    explanation:
      "Pelayanan publik prima mengutamakan empati, komunikasi jelas, solusi konkret bagi kelompok rentan, sekaligus tetap menjaga ketertiban prosedur dan antrean.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-02",
    topic: "Pelayanan Publik",
    stem: "Lima menit sebelum jam istirahat siang, masih ada seorang warga dari desa jauh yang menunggu giliran terakhir untuk mengambil surat keterangan mendesak. Sikap Anda adalah...",
    options: [
      "Langsung menutup loket tepat waktu sesuai jadwal istirahat dan memintanya menunggu 1 jam",
      "Menyelesaikan layanan warga tersebut terlebih dahulu dengan tetap ramah lalu menyesuaikan waktu istirahat Anda",
      "Memproses berkasnya dengan terburu-buru sambil menunjukkan wajah kesal",
      "Menyuruhnya datang kembali besok pagi karena antrean siang biasanya penuh",
      "Menyerahkan berkasnya ke rekan lain yang belum tentu memahami kasusnya tanpa koordinasi",
    ],
    scores: [3, 5, 2, 1, 4],
    explanation:
      "ASN berorientasi pelayanan menunjukkan dedikasi nyata terhadap kebutuhan mendesak masyarakat tanpa mengabaikan kualitas layanan dan keramahan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-03",
    topic: "Pelayanan Publik",
    stem: "Seorang pemohon layanan marah dengan nada tinggi di ruang tunggu karena proses verifikasi berkasnya memakan waktu lebih lama akibat gangguan jaringan pusat. Respons terbaik Anda adalah...",
    options: [
      "Membalas dengan nada tegas agar ia menghormati petugas yang sedang bekerja",
      "Mendiamkannya saja sampai emosinya reda sendiri",
      "Tetap tenang, mendengarkan keluhannya dengan empati, meminta maaf atas ketidaknyamanan, menjelaskan penyebab gangguan secara transparan, serta memberi estimasi waktu penyelesaian",
      "Menyalahkan pihak penyedia jaringan internet pusat di depan umum",
      "Meminta petugas keamanan langsung mengeluarkannya dari ruang pelayanan",
    ],
    scores: [2, 3, 5, 4, 1],
    explanation:
      "Penanganan keluhan publik yang baik mengedepankan ketenangan emosi, empati, transparansi penyebab masalah, dan kepastian tindak lanjut.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-04",
    topic: "Pelayanan Publik",
    stem: "Unit pelayanan Anda mendapat banyak masukan warga bahwa alur pengurusan dokumen masih membingungkan. Sebagai staf di unit tersebut, inisiatif Anda adalah...",
    options: [
      "Mengabaikan masukan tersebut karena SOP sudah dibuat oleh pimpinan terdahulu",
      "Mengumpulkan poin keluhan yang paling sering muncul lalu mengusulkan pembuatan infografis alur layanan dan daftar cek persyaratan yang mudah dipahami kepada atasan",
      "Hanya menjelaskan ulang secara lisan jika ada warga yang bertanya",
      "Menyampaikan keluhan warga kepada rekan kerja saat jam makan siang",
      "Menunggu hasil survei kepuasan masyarakat akhir tahun sebelum bertindak",
    ],
    scores: [1, 5, 3, 2, 4],
    explanation:
      "Inisiatif perbaikan berkelanjutan (*continuous improvement*) berbasis umpan balik masyarakat merupakan ciri pelayanan publik modern.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-05",
    topic: "Pelayanan Publik",
    stem: "Setelah Anda membantu pengurusan izin usahanya hingga selesai tepat waktu, seorang warga menyelipkan amplop berisi uang terima kasih di meja Anda. Sikap Anda adalah...",
    options: [
      "Menerimanya karena tidak diminta dan dianggap sebagai rezeki",
      "Menolak secara santun sambil menjelaskan bahwa seluruh layanan sudah gratis/sesuai tarif resmi negara dan melayani dengan baik memang kewajiban ASN",
      "Menerimanya lalu memasukkannya ke kas makan bersama tim loket",
      "Memintanya menyerahkan amplop tersebut di luar gedung kantor saja",
      "Menolak dengan nada membentak agar ia merasa malu",
    ],
    scores: [1, 5, 2, 3, 4],
    explanation:
      "Pelayanan publik bersih bebas pungli dan gratifikasi harus disertai komunikasi santun agar warga memahami integritas instansi.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-06",
    topic: "Pelayanan Publik",
    stem: "Seorang penyandang disabilitas tunarungu datang mengurus dokumen di loket Anda, sementara Anda tidak menguasai bahasa isyarat. Langkah terbaik yang Anda ambil adalah...",
    options: [
      "Memintanya datang kembali lain hari dengan membawa pendamping keluarga",
      "Berbicara lebih keras di depan wajahnya agar ia dapat mendengar",
      "Menyambut ramah, menggunakan komunikasi tertulis yang jelas melalui kertas atau layar HP/komputer, serta memastikan seluruh kebutuhannya terpenuhi hingga tuntas",
      "Mengarahkannya langsung ke bagian informasi tanpa penjelasan",
      "Menyuruhnya mengisi formulir sendiri sambil menunjuk papan pengumuman",
    ],
    scores: [2, 1, 5, 4, 3],
    explanation:
      "Pelayanan inklusif menuntut kreativitas komunikasi adaptif tanpa diskriminasi agar penyandang disabilitas mendapatkan hak layanan setara.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-07",
    topic: "Pelayanan Publik",
    stem: "Warga menanyakan layanan yang ternyata merupakan kewenangan instansi dinas lain di gedung sebelah. Respons paling membantu yang Anda berikan adalah...",
    options: [
      "Menjawab singkat bahwa itu bukan urusan kantor Anda",
      "Menjelaskan secara sopan instansi yang berwenang, memberi tahu lokasi/kontak serta syarat umumnya jika Anda tahu, agar warga tidak bingung bolak-balik",
      "Menyuruhnya mencari sendiri melalui mesin pencari di ponselnya",
      "Menunjuk ke arah gedung sebelah tanpa penjelasan tambahan",
      "Memintanya bertanya ke satpam di pintu gerbang",
    ],
    scores: [1, 5, 3, 2, 4],
    explanation:
      "Sikap solutif dan informatif mencegah masyarakat merasa dipingpong antarinstansi birokrasi.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-08",
    topic: "Pelayanan Publik",
    stem: "Saat sedang melayani pemohon di loket, telepon pribadi Anda berdering berkali-kali dari nomor tidak dikenal. Sikap Anda adalah...",
    options: [
      "Langsung mengangkat telepon dan meminta pemohon menunggu sebentar",
      "Menyenyapkan (silent) ponsel dan tetap fokus menyelesaikan pelayanan warga terlebih dahulu sebelum mengecek telepon di waktu jeda",
      "Membalas lewat pesan singkat sambil mendengarkan pemohon setengah hati",
      "Meminta rekan loket menggantikan sementara hanya untuk menerima telepon pribadi",
      "Membiarkan ponsel berdering keras di atas meja sampai berhenti sendiri",
    ],
    scores: [1, 5, 3, 4, 2],
    explanation:
      "Fokus penuh pada warga yang sedang dilayani menunjukkan penghormatan dan standar profesionalitas pelayanan publik.",
  }),

  // --- JEJARING KERJA (7 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-09",
    topic: "Jejaring Kerja",
    stem: "Anda baru dipindahkan ke unit kerja baru yang memiliki ritme kerja cepat dan rekan-rekan yang sudah lama saling mengenal. Cara terbaik membangun jejaring kerja yang sehat adalah...",
    options: [
      "Menunggu rekan kerja menyapa terlebih dahulu agar tidak dianggap terlalu agresif",
      "Memperkenalkan diri secara ramah, aktif memahami alur kerja tim, menawarkan bantuan saat diperlukan, dan terbuka terhadap masukan",
      "Hanya berbicara seperlunya terkait tugas tertulis saja",
      "Berusaha langsung mengubah pola kerja lama mereka di minggu pertama",
      "Hanya akrab dengan atasan langsung agar cepat mendapat penilaian baik",
    ],
    scores: [3, 5, 2, 1, 4],
    explanation:
      "Jejaring kerja yang kuat dibangun melalui inisiatif komunikasi positif, kerendahan hati untuk belajar budaya tim, dan kolaborasi nyata.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-10",
    topic: "Jejaring Kerja",
    stem: "Dalam proyek lintas bidang, terjadi kesalahpahaman jadwal penyerahan data antara tim Anda dan bidang lain sehingga pekerjaan hampir tertunda. Langkah Anda adalah...",
    options: [
      "Mengirim surat teguran resmi untuk membuktikan bahwa tim Anda tidak bersalah",
      "Segera menghubungi penanggung jawab bidang tersebut secara komunikatif untuk menyamakan persepsi, menyusun ulang jadwal realistis bersama, dan memastikan target tetap tercapai",
      "Menunggu pimpinan kedua bidang menyelesaikan persoalan tersebut",
      "Menyampaikan keluhan di grup WhatsApp seluruh kantor",
      "Melanjutkan pekerjaan tim Anda sendiri tanpa menunggu data dari bidang lain",
    ],
    scores: [2, 5, 4, 1, 3],
    explanation:
      "Kolaborasi efektif fokus pada pemecahan masalah bersama melalui komunikasi langsung yang konstruktif, bukan saling menyalahkan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-11",
    topic: "Jejaring Kerja",
    stem: "Anda menghadiri lokakarya nasional yang diikuti ASN dari berbagai daerah. Di sela sesi istirahat, cara paling bermanfaat memanfaatkan momen tersebut adalah...",
    options: [
      "Tetap duduk sendiri sambil bermain ponsel sampai sesi berikutnya dimulai",
      "Berbincang hanya dengan rekan satu instansi yang berangkat bersama Anda",
      "Berkenalan dan bertukar pengalaman praktik baik layanan publik dengan peserta dari daerah lain serta bertukar kontak profesional",
      "Segera kembali ke kamar hotel untuk beristirahat lebih awal",
      "Mengkritik kebijakan daerah lain untuk menunjukkan keunggulan instansi Anda",
    ],
    scores: [2, 3, 5, 4, 1],
    explanation:
      "Membangun relasi lintas instansi/daerah membuka peluang pertukaran inovasi dan mempermudah koordinasi kerja di masa depan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-12",
    topic: "Jejaring Kerja",
    stem: "Seorang rekan dari divisi lain meminta bantuan Anda menjelaskan format pelaporan baru yang sudah Anda kuasai, sementara pekerjaan Anda sendiri cukup padat namun masih bisa diatur waktunya. Sikap Anda adalah...",
    options: [
      "Menolak langsung karena bukan bagian dari uraian tugas Anda",
      "Menyepakati waktu luang singkat (misal 15 menit) untuk membantunya memahami format tersebut serta membagikan panduan singkatnya agar ia mandiri",
      "Mengerjakan seluruh laporannya agar ia tidak repot belajar",
      "Menyuruhnya membaca buku pedoman tebal sendiri tanpa arahan",
      "Berjanji membantu tetapi terus menunda hingga tenggat waktu lewat",
    ],
    scores: [2, 5, 3, 4, 1],
    explanation:
      "Berbagi pengetahuan secara terukur menjaga produktivitas tugas pribadi sekaligus memperkuat sinergi dan kemandirian rekan kerja.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-13",
    topic: "Jejaring Kerja",
    stem: "Dalam rapat tim, usulan rekan kerja yang lebih junior menurut Anda lebih efisien dibandingkan ide awal yang Anda ajukan. Sikap Anda adalah...",
    options: [
      "Tetap mempertahankan ide Anda demi menjaga wibawa sebagai senior",
      "Mengakui keunggulan idenya secara terbuka, mendukung penerapannya, dan ikut membantu menyempurnakan pelaksanaannya",
      "Diam saja dan membiarkan rapat memutuskan tanpa komentar",
      "Mencari celah kecil pada ide rekan junior agar ide Anda tetap dipilih",
      "Menyetujui dengan terpaksa namun tidak aktif membantu saat eksekusi",
    ],
    scores: [2, 5, 4, 1, 3],
    explanation:
      "Kolaborasi yang sehat mengedepankan keberhasilan tujuan bersama dan menghargai kontribusi terbaik dari siapa pun tanpa ego jabatan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-14",
    topic: "Jejaring Kerja",
    stem: "Mantan rekan kerja yang sudah pindah ke kementerian lain menghubungi Anda untuk menanyakan informasi kontak resmi bagian humas instansi Anda terkait rencana kerja sama. Tindakan Anda adalah...",
    options: [
      "Membantu menghubungkannya dengan kontak resmi humas sesuai prosedur yang berlaku agar sinergi antarinstansi berjalan lancar",
      "Mengabaikan pesannya karena sudah tidak satu kantor lagi",
      "Langsung membagikan seluruh data internal instansi kepadanya tanpa izin humas",
      "Menyuruhnya mencari sendiri di situs web resmi",
      "Menunda membalas pesan hingga beberapa minggu",
    ],
    scores: [5, 2, 1, 4, 3],
    explanation:
      "Menjaga jejaring kerja tetap hangat dan memfasilitasi komunikasi sesuai prosedur resmi memperkuat reputasi dan sinergi lembaga.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-15",
    topic: "Jejaring Kerja",
    stem: "Tim Anda mendapat tugas menyelenggarakan sosialisasi program bersama komunitas lokal dan tokoh masyarakat. Langkah awal terbaik untuk memastikan kerja sama sukses adalah...",
    options: [
      "Menentukan jadwal dan materi sepihak lalu mengirim undangan mendadak",
      "Melibatkan perwakilan komunitas sejak tahap perencanaan untuk mendengarkan kebutuhan mereka dan menyepakati pembagian peran secara terbuka",
      "Menyerahkan seluruh acara kepada komunitas tanpa pendampingan instansi",
      "Melaksanakan acara secara internal saja tanpa melibatkan komunitas",
      "Hanya mengundang komunitas yang dikenal secara pribadi oleh staf",
    ],
    scores: [3, 5, 4, 1, 2],
    explanation:
      "Kemitraan kolaboratif berbasis partisipasi sejak awal membangun rasa memiliki dan efektivitas program publik.",
  }),

  // --- SOSIAL BUDAYA (8 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-16",
    topic: "Sosial Budaya",
    stem: "Anda ditempatkan di daerah dengan bahasa dan tradisi lokal yang sangat berbeda dari daerah asal Anda. Beberapa warga lebih nyaman berkomunikasi menggunakan bahasa daerah. Sikap Anda adalah...",
    options: [
      "Meminta warga wajib berbicara Bahasa Indonesia baku karena ini kantor negara",
      "Belajar kosakata dasar dan tata krama budaya setempat agar lebih akrab, serta meminta bantuan rekan lokal saat diperlukan tanpa memandang rendah budaya daerah",
      "Mengajukan surat mutasi segera karena merasa tidak cocok dengan lingkungan",
      "Hanya bergaul dengan pegawai perantau dari daerah asal Anda",
      "Diam saja saat warga berbicara bahasa daerah sampai mereka beralih bahasa",
    ],
    scores: [3, 5, 1, 2, 4],
    explanation:
      "Kemampuan adaptasi sosial budaya menunjukkan penghormatan terhadap kearifan lokal sekaligus meningkatkan efektivitas pelayanan ASN.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-17",
    topic: "Sosial Budaya",
    stem: "Di ruang kerja, beberapa rekan sedang melontarkan candaan yang menyinggung stereotip suku tertentu terhadap rekan baru yang tampak tidak nyaman. Sikap Anda adalah...",
    options: [
      "Ikut tertawa agar suasana kantor tetap cair",
      "Mengalihkan pembicaraan secara bijak lalu mengingatkan rekan secara sopan agar menghindari candaan bernuansa SARA demi menjaga kenyamanan bersama",
      "Merekam kejadian tersebut lalu mengunggahnya ke media sosial",
      "Membiarkannya saja karena menganggap itu sekadar bercanda biasa",
      "Memarahi rekan tersebut dengan kata-kata kasar di depan seluruh kantor",
    ],
    scores: [1, 5, 2, 3, 4],
    explanation:
      "ASN berperan sebagai perekat bangsa yang peka terhadap inklusivitas dan berani menegur perilaku diskriminatif secara santun dan konstruktif.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-18",
    topic: "Sosial Budaya",
    stem: "Saat bulan Ramadhan, sebagian besar rekan kerja berpuasa sementara ada beberapa rekan yang tidak berpuasa. Sebagai bagian dari tim yang menjunjung toleransi, sikap terbaik adalah...",
    options: [
      "Menuntut rekan yang tidak berpuasa agar sama sekali tidak makan dan minum selama jam kerja",
      "Saling menghormati—rekan yang tidak berpuasa menyesuaikan tempat makan secara sopan, dan rekan yang berpuasa tidak memaksakan keyakinannya serta tetap menjaga kerja sama hangat",
      "Memisahkan ruang kerja pegawai berdasarkan agama selama bulan puasa",
      "Mengurangi pembagian tugas kepada rekan yang berpuasa secara sepihak",
      "Menghindari komunikasi dengan rekan berbeda keyakinan saat jam istirahat",
    ],
    scores: [2, 5, 1, 4, 3],
    explanation:
      "Toleransi sejati bersifat dua arah, saling menghargai kebebasan beribadah, dan tetap menjaga harmoni serta profesionalitas kerja.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-19",
    topic: "Sosial Budaya",
    stem: "Warga di lingkungan tempat tinggal baru Anda mengadakan kerja bakti rutin akhir pekan, padahal Anda biasa beristirahat setelah sepekan bekerja. Tindakan Anda adalah...",
    options: [
      "Tetap di dalam rumah dan menutup pintu agar tidak terganggu",
      "Meluangkan waktu ikut bergotong royong bersama warga untuk mempererat silaturahmi dan kepedulian lingkungan",
      "Hanya menitipkan uang iuran tanpa pernah hadir bersosialisasi",
      "Datang sebentar hanya untuk berfoto lalu segera pulang",
      "Mengusulkan agar kerja bakti ditiadakan dan diganti petugas kebersihan saja",
    ],
    scores: [1, 5, 4, 2, 3],
    explanation:
      "Partisipasi aktif dalam gotong royong mencerminkan kepekaan sosial dan keteladanan ASN di tengah masyarakat.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-20",
    topic: "Sosial Budaya",
    stem: "Dalam rapat penentuan jadwal kegiatan sosial kantor, tanggal yang diusulkan ternyata bertepatan dengan hari besar keagamaan salah satu kelompok pegawai. Sikap Anda adalah...",
    options: [
      "Tetap menjalankan jadwal tersebut karena mayoritas pegawai bisa hadir",
      "Mengusulkan penyesuaian tanggal lain agar seluruh pegawai dari berbagai latar belakang dapat berpartisipasi secara inklusif",
      "Menyuruh pegawai yang merayakan hari besar tersebut mengajukan cuti sendiri",
      "Diam saja karena Anda tidak terdampak oleh jadwal tersebut",
      "Membatalkan seluruh kegiatan sosial kantor tahun ini",
    ],
    scores: [2, 5, 3, 4, 1],
    explanation:
      "Kepekaan terhadap keberagaman keyakinan memastikan kebijakan internal bersifat adil dan merangkul seluruh elemen tim.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-21",
    topic: "Sosial Budaya",
    stem: "Anda ditugaskan menyosialisasikan program kesehatan di desa adat yang masih kuat memegang tradisi leluhur. Pendekatan komunikasi paling efektif adalah...",
    options: [
      "Menyatakan secara langsung bahwa tradisi lama warga sudah ketinggalan zaman",
      "Berdialog terlebih dahulu dengan tokoh adat setempat untuk menyelaraskan pesan kesehatan dengan nilai kearifan lokal secara santun",
      "Hanya menempelkan poster berbahasa medis teknis di balai desa lalu pulang",
      "Mewajibkan warga hadir dengan ancaman pencabutan bantuan",
      "Menyerahkan materi tanpa menjelaskan manfaat praktisnya bagi keluarga warga",
    ],
    scores: [1, 5, 3, 2, 4],
    explanation:
      "Pendekatan partisipatif yang menghargai tokoh dan kearifan lokal jauh lebih efektif membangun kepercayaan masyarakat.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-22",
    topic: "Sosial Budaya",
    stem: "Di kantor Anda terdapat kesenjangan gaya komunikasi antara pegawai senior yang terbiasa diskusi tatap muka dan pegawai muda yang serba cepat lewat pesan singkat. Peran Anda untuk menjembatani perbedaan ini adalah...",
    options: [
      "Memihak salah satu kelompok generasi yang seumuran dengan Anda",
      "Menghormati gaya komunikasi kedua pihak, mengombinasikan koordinasi tatap muka singkat untuk hal strategis dan pesan digital yang sopan untuk tindak lanjut cepat",
      "Mengeluhkan kekakuan pegawai senior kepada rekan muda",
      "Menolak menggunakan aplikasi pesan instan demi mengikuti kebiasaan lama",
      "Membiarkan masing-masing kelompok bekerja sendiri-sendiri",
    ],
    scores: [2, 5, 1, 3, 4],
    explanation:
      "Kepekaan sosial budaya juga mencakup keberagaman lintas generasi di tempat kerja melalui komunikasi adaptif dan saling menghormati.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-23",
    topic: "Sosial Budaya",
    stem: "Saat musibah banjir melanda permukiman di dekat kantor Anda, sebagai pegawai ASN hal terbaik yang dapat Anda lakukan bersama rekan kerja adalah...",
    options: [
      "Menganggap itu sepenuhnya tanggung jawab BPBD saja",
      "Berinisiatif menggalang bantuan logistik sukarela sesuai kemampuan dan berkoordinasi dengan posko resmi setempat sambil tetap menjaga kelancaran tugas kantor",
      "Membuat konten video musibah demi menaikkan jumlah penonton media sosial",
      "Pulang lebih awal tanpa izin dengan alasan menghindari macet",
      "Membahas musibah tersebut di ruang kerja tanpa aksi nyata",
    ],
    scores: [2, 5, 1, 3, 4],
    explanation:
      "Empati sosial yang diwujudkan dalam solidaritas terkoordinasi menunjukkan kepedulian nyata terhadap sesama warga.",
  }),

  // --- TEKNOLOGI INFORMASI & KOMUNIKASI / TIK (7 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-24",
    topic: "TIK",
    stem: "Instansi Anda meluncurkan aplikasi persuratan elektronik baru untuk menggantikan disposisi kertas. Banyak pegawai merasa bingung di pekan pertama. Sikap Anda adalah...",
    options: [
      "Tetap menggunakan surat kertas seperti biasa sampai benar-benar dilarang",
      "Segera mempelajari fitur aplikasi baru melalui buku panduan/pelatihan, mempraktikkannya dalam tugas harian, dan membantu rekan yang masih kesulitan",
      "Mengeluhkan kerumitan sistem baru tersebut kepada atasan",
      "Menunggu rekan lain mahir terlebih dahulu baru ikut belajar",
      "Meminta staf honorer/junior mengoperasikan akun Anda setiap hari",
    ],
    scores: [2, 5, 1, 4, 3],
    explanation:
      "Adaptif terhadap transformasi digital sekaligus aktif berbagi literasi TIK mempercepat modernisasi birokrasi.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-25",
    topic: "TIK",
    stem: "Anda menerima email mencurigakan yang mengaku dari admin sistem kepegawaian, meminta Anda mengklik tautan eksternal dan memasukkan NIP beserta kata sandi akun dinas Anda hari ini juga. Tindakan paling tepat adalah...",
    options: [
      "Segera mengisi data tersebut agar akun dinas tidak diblokir",
      "Tidak mengklik tautan, memverifikasi keaslian informasi langsung ke tim IT/kepegawaian resmi, dan melaporkan email phishing tersebut agar rekan lain waspada",
      "Meneruskan email tersebut ke grup kantor untuk menanyakan siapa yang sudah mengisi",
      "Menghapus email tanpa memberi tahu siapa pun meski berpotensi menipu rekan lain",
      "Mengklik tautan dulu untuk melihat tampilannya tanpa memasukkan kata sandi",
    ],
    scores: [1, 5, 2, 4, 3],
    explanation:
      "Kesadaran keamanan siber (anti-phishing) melindungi data pribadi pegawai dan keamanan sistem informasi negara.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-26",
    topic: "TIK",
    stem: "Pekerjaan rekap data bulanan di unit Anda selama ini dilakukan manual satu per satu sehingga sering salah hitung dan memakan waktu 3 hari. Anda memahami rumus spreadsheet/otomasi sederhana. Langkah Anda adalah...",
    options: [
      "Menyimpan trik tersebut untuk diri sendiri agar pekerjaan Anda selesai cepat lalu bisa bersantai",
      "Membuat template spreadsheet terotomatisasi yang mudah dipakai, menguji keakuratannya, lalu mengusulkan dan mengajarkannya ke tim agar kinerja unit jauh lebih efisien",
      "Tetap mengerjakan cara manual agar tidak dianggap melangkahi kebiasaan lama",
      "Langsung mengganti seluruh file bersama tanpa pemberitahuan atau backup",
      "Menunggu diminta atasan terlebih dahulu baru menawarkan solusi",
    ],
    scores: [3, 5, 2, 1, 4],
    explanation:
      "Pemanfaatan TIK secara inovatif dan kolaboratif meningkatkan akurasi, efisiensi, dan kualitas kerja organisasi secara keseluruhan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-27",
    topic: "TIK",
    stem: "Saat bekerja dari lokasi pelayanan menggunakan Wi-Fi publik terbuka, Anda perlu mengakses dokumen data kependudukan warga yang bersifat rahasia. Tindakan paling aman adalah...",
    options: [
      "Tetap mengakses langsung lewat Wi-Fi publik agar hemat kuota pribadi",
      "Menggunakan jaringan tethering/VPN resmi instansi yang terenkripsi, memastikan layar tidak mudah diintip, serta logout setelah selesai",
      "Mengirim data rahasia tersebut ke akun media sosial pribadi agar gampang dibuka",
      "Menyimpan seluruh file data warga di komputer umum tanpa kata sandi",
      "Meminta rekan mengirimkan tangkapan layar data warga lewat chat tanpa enkripsi",
    ],
    scores: [2, 5, 1, 3, 4],
    explanation:
      "Perlindungan data pribadi masyarakat adalah kewajiban hukum (UU PDP) dan etika TIK yang tidak boleh dikompromikan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-28",
    topic: "TIK",
    stem: "Sistem aplikasi layanan daring instansi Anda tiba-tiba mengalami kendala teknis (*bug*) saat warga mengunggah dokumen. Sebagai petugas yang menemukan kendala tersebut, langkah Anda adalah...",
    options: [
      "Membiarkannya saja karena perbaikan aplikasi adalah tugas tim IT",
      "Mencatat detail error beserta tangkapan layarnya, segera melaporkannya ke tim IT, sambil menyiapkan solusi pencatatan manual sementara agar layanan warga tetap berjalan",
      "Menutup loket pelayanan sampai sistem kembali normal",
      "Mengeluhkan buruknya kualitas aplikasi di media sosial pribadi",
      "Menyuruh warga terus mencoba berulang kali tanpa kepastian",
    ],
    scores: [2, 5, 3, 1, 4],
    explanation:
      "Pelaporan kendala TIK yang terstruktur disertai mitigasi layanan menjaga kontinuitas pelayanan publik.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-29",
    topic: "TIK",
    stem: "Dalam rapat daring (*video conference*) resmi lintas instansi, koneksi internet Anda sempat tidak stabil. Sikap paling profesional adalah...",
    options: [
      "Langsung keluar dari rapat tanpa kabar",
      "Mematikan kamera sementara untuk menjaga kestabilan audio, menginformasikan kondisi jaringan secara sopan di kolom chat, dan segera beralih ke jaringan cadangan jika tersedia",
      "Tetap menyalakan kamera dan mikrofon meski suara putus-putus mengganggu jalannya rapat",
      "Membiarkan rapat berjalan sambil mengerjakan hal pribadi tanpa menyimak",
      "Menyalahkan panitia penyelenggara karena memilih aplikasi rapat tersebut",
    ],
    scores: [1, 5, 3, 2, 4],
    explanation:
      "Etika komunikasi digital dan penanganan kendala teknis secara proaktif menjaga efektivitas koordinasi daring.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-30",
    topic: "TIK",
    stem: "Sebelum membagikan sebuah berita kebijakan pemerintah yang beredar di grup WhatsApp keluarga, sikap literasi digital yang tepat adalah...",
    options: [
      "Langsung meneruskannya agar menjadi yang pertama memberi informasi",
      "Memverifikasi kebenaran berita melalui situs web/kanal resmi pemerintah dan media kredibel terlebih dahulu; jika tidak valid, tidak menyebarkannya dan meluruskan secara santun",
      "Meneruskannya dengan tambahan kalimat 'entah benar atau tidak'",
      "Percaya saja selama pengirim sebelumnya adalah orang yang dikenal baik",
      "Menyebarkannya ke grup lain untuk menanyakan kebenarannya",
    ],
    scores: [1, 5, 2, 3, 4],
    explanation:
      "Prinsip 'saring sebelum sharing' mencegah penyebaran hoaks dan disinformasi publik.",
  }),

  // --- PROFESIONALISME (8 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-31",
    topic: "Profesionalisme",
    stem: "Atasan memberikan dua tugas penting secara bersamaan dengan tenggat waktu ketat, sementara Anda juga memiliki pekerjaan rutin harian. Langkah paling profesional adalah...",
    options: [
      "Mengerjakan semuanya sekaligus tanpa rencana hingga akhirnya tidak ada yang tuntas optimal",
      "Memetakan skala prioritas berdasarkan urgensi dan dampak, menyusun jadwal kerja realistis, serta mengomunikasikan estimasi waktu kepada atasan jika butuh penyesuaian",
      "Menolak salah satu tugas secara emosional karena merasa beban kerja tidak adil",
      "Menunda kedua tugas hingga mendekati hari terakhir",
      "Mengerjakan tugas yang paling mudah saja dan mengabaikan sisanya",
    ],
    scores: [3, 5, 1, 2, 4],
    explanation:
      "Manajemen prioritas dan komunikasi transparan dengan atasan memastikan kualitas output tetap terjaga di bawah tekanan tenggat.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-32",
    topic: "Profesionalisme",
    stem: "Anda menyadari ada kesalahan input angka pada laporan kinerja yang baru saja Anda kirimkan kepada atasan satu jam lalu. Sikap terbaik Anda adalah...",
    options: [
      "Diam saja berharap atasan tidak menyadari kesalahan kecil tersebut",
      "Segera mengakui kesalahan tersebut kepada atasan, mengirimkan revisi data yang telah diverifikasi ulang, serta melakukan pengecekan ganda agar tidak terulang",
      "Menyalahkan rekan yang mengirimkan data mentah sebelumnya",
      "Menunggu sampai atasan menegur baru memperbaikinya",
      "Mengubah arsip salinan lokal tanpa memberi tahu atasan",
    ],
    scores: [2, 5, 1, 4, 3],
    explanation:
      "Akuntabilitas dan kejujuran profesional ditunjukkan dengan segera memperbaiki kesalahan sebelum berdampak lebih luas.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-33",
    topic: "Profesionalisme",
    stem: "Anda memiliki konflik pribadi di luar kantor dengan seorang rekan kerja. Keesokan harinya, atasan menugaskan kalian berdua dalam satu tim kerja. Sikap Anda adalah...",
    options: [
      "Meminta atasan mengganti anggota tim karena Anda tidak bisa bekerja dengannya",
      "Memisahkan persoalan pribadi dari urusan dinas, tetap berkomunikasi secara objektif dan sopan demi keberhasilan target tim",
      "Bekerja sendiri-sendiri tanpa berkoordinasi dengannya",
      "Menunjukkan sikap dingin dan menyindirnya saat rapat tim",
      "Mengurangi kontribusi kerja Anda agar kinerja tim terlihat buruk",
    ],
    scores: [3, 5, 4, 2, 1],
    explanation:
      "Profesionalisme menuntut objektivitas tinggi dan kedewasaan emosional untuk tidak mencampuradukkan masalah pribadi ke dalam tugas negara.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-34",
    topic: "Profesionalisme",
    stem: "Hasil evaluasi kinerja triwulan Anda menunjukkan masih ada kekurangan pada ketelitian penulisan naskah dinas. Tanggapan terbaik Anda terhadap evaluasi tersebut adalah...",
    options: [
      "Merasa tersinggung karena atasan hanya melihat kekurangan tanpa menghargai kerja keras Anda",
      "Menerima masukan dengan terbuka, mempelajari kembali pedoman tata naskah dinas, membuat daftar cek koreksi sebelum kirim, dan memantau perbaikannya",
      "Mencari pembenaran bahwa beban kerja Anda memang lebih berat dari pegawai lain",
      "Menganggapnya angin lalu selama tunjangan kinerja tidak dipotong",
      "Meminta rekan lain selalu memeriksa semua tulisan Anda ke depannya",
    ],
    scores: [2, 5, 3, 1, 4],
    explanation:
      "Sikap terbuka terhadap umpan balik dan komitmen perbaikan diri adalah ciri ASN yang kompeten dan bertumbuh.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-35",
    topic: "Profesionalisme",
    stem: "Menjelang pemilihan kepala daerah, seorang teman dekat yang menjadi tim sukses salah satu pasangan calon mengajak Anda ikut berkampanye dan memasang foto dukungan di akun media sosial Anda. Sikap Anda sebagai ASN adalah...",
    options: [
      "Menolak secara tegas namun santun dengan menjelaskan kewajiban netralitas ASN sesuai UU ASN, sembari tetap menjaga pertemanan dengan baik",
      "Ikut menyukai dan membagikan unggahan kampanye menggunakan akun kedua agar tidak ketahuan",
      "Ikut hadir di acara kampanye tanpa memakai seragam dinas",
      "Memutus tali silaturahmi dengannya secara kasar",
      "Mengiyakan ajakannya di luar jam kerja kantor",
    ],
    scores: [5, 2, 3, 4, 1],
    explanation:
      "Netralitas ASN dari pengaruh semua golongan dan partai politik adalah prinsip wajib sesuai UU ASN demi pelayanan publik yang adil.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-36",
    topic: "Profesionalisme",
    stem: "Anda mendapat penugasan dinas luar kota mendadak untuk menggantikan rekan yang sakit, padahal Anda sudah merencanakan acara santai akhir pekan bersama teman. Sikap Anda adalah...",
    options: [
      "Menolak dengan alasan jadwal sudah dibuat jauh hari",
      "Menerima penugasan dengan penuh tanggung jawab, segera menyiapkan bahan kerja dengan baik, dan mengomunikasikan penjadwalan ulang acara pribadi kepada teman",
      "Menerima tugas dengan terpaksa sambil terus mengeluh selama perjalanan dinas",
      "Mencari alasan sakit agar terhindar dari penugasan mendadak",
      "Meminta rekan lain yang masih lajang untuk menggantikan Anda",
    ],
    scores: [3, 5, 2, 1, 4],
    explanation:
      "Mengutamakan kepentingan dinas dan kesigapan menjalankan amanah menunjukkan komitmen dan loyalitas profesional.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-37",
    topic: "Profesionalisme",
    stem: "Saat bekerja dalam tim, salah satu anggota tidak menyelesaikan bagiannya tepat waktu sehingga mengancam tenggat laporan besok pagi. Tindakan konstruktif Anda adalah...",
    options: [
      "Langsung melaporkannya ke atasan tanpa menanyakan kendalanya terlebih dahulu",
      "Menghubunginya untuk menanyakan kendala yang dihadapi, membantu membagi ulang pekerjaan kritis agar laporan tetap selesai tepat waktu, lalu melakukan evaluasi tim secara baik setelahnya",
      "Membiarkan bagiannya kosong supaya atasan tahu siapa yang lalai",
      "Memarahinya di grup kerja agar ia merasa jera",
      "Menunda pengumpulan laporan seluruh tim tanpa memberi kabar atasan",
    ],
    scores: [4, 5, 2, 1, 3],
    explanation:
      "Fokus pada pencapaian target tim disertai komunikasi empatik dan evaluasi pasca-kegiatan mencerminkan kematangan profesional.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-38",
    topic: "Profesionalisme",
    stem: "Di luar jam kerja, Anda mengetahui ada perubahan peraturan terbaru yang berkaitan langsung dengan bidang tugas Anda. Sikap terbaik Anda adalah...",
    options: [
      "Menunggu sampai ada sosialisasi resmi dari kantor beberapa bulan lagi",
      "Meluangkan waktu membaca dan memahami substansi aturan baru tersebut agar siap menerapkannya secara akurat dalam pekerjaan",
      "Tetap memakai aturan lama selama belum ada teguran tertulis",
      "Menanyakan kesimpulannya saja ke rekan kerja tanpa membaca dokumennya",
      "Menganggap perubahan aturan hanya menambah kerumitan kerja",
    ],
    scores: [4, 5, 2, 3, 1],
    explanation:
      "Pembelajaran mandiri berkelanjutan (kompeten) menjaga kualitas keputusan dan kepatuhan regulasi ASN.",
  }),

  // --- ANTI-RADIKALISME (7 soal) ---
  makeTkpQuestion({
    id: "skd1-tkp-39",
    topic: "Anti-Radikalisme",
    stem: "Di grup pesan tidak resmi kantor, seorang rekan membagikan artikel provokatif yang menyebut Pancasila tidak lagi relevan dan mengajak mengganti sistem pemerintahan negara. Sikap tegas dan bijak Anda adalah...",
    options: [
      "Mendiamkannya saja karena malas berdebat",
      "Menanggapi secara santun namun tegas bahwa sebagai ASN kita terikat sumpah setia pada Pancasila dan UUD 1945, meluruskan dengan argumen kebangsaan, serta melaporkan kepada atasan/pejabat berwenang jika perilaku terus berulang",
      "Ikut menyebarkan artikel tersebut ke grup lain untuk bahan diskusi bebas",
      "Langsung memaki rekan tersebut dengan kata-kata kasar di grup",
      "Keluar dari grup tanpa memberi klarifikasi apa pun",
    ],
    scores: [2, 5, 1, 3, 4],
    explanation:
      "ASN wajib setia pada Pancasila, UUD 1945, dan NKRI serta berani mencegah penyebaran paham anti-Pancasila secara elegan dan prosedural.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-40",
    topic: "Anti-Radikalisme",
    stem: "Anda mengetahui seorang tetangga yang masih remaja mulai sering mengikuti kajian tertutup daring yang mengajarkan kebencian terhadap pemeluk agama lain dan menghalalkan kekerasan. Langkah paling tepat adalah...",
    options: [
      "Mengucilkan seluruh keluarganya dari lingkungan RT",
      "Mendekati keluarganya dengan empati untuk berdialog secara hati-hati, mengajak peran tokoh agama/masyarakat moderat, serta berkoordinasi dengan aparat/pihak berwenang bila ada indikasi bahaya nyata",
      "Membiarkannya karena itu urusan pribadi keluarga mereka",
      "Menyebarkan identitas remaja tersebut di media sosial agar viral",
      "Menghakiminya secara sepihak bersama warga sekitar",
    ],
    scores: [2, 5, 3, 1, 4],
    explanation:
      "Pencegahan radikalisme yang efektif mengutamakan deteksi dini, pendekatan persuasif melibatkan keluarga dan tokoh moderat, serta pelaporan prosedural tanpa main hakim sendiri.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-41",
    topic: "Anti-Radikalisme",
    stem: "Seorang rekan kerja menolak bekerja sama dalam satu proyek dengan rekan lain semata-mata karena perbedaan agama dan menganggap kelompoknya saja yang paling benar. Sikap Anda sebagai rekan satu tim adalah...",
    options: [
      "Memakluminya dan memisahkan tugas mereka selamanya",
      "Mengajaknya berdiskusi secara tenang tentang nilai Bhinneka Tunggal Ika, kode etik ASN, dan profesionalitas kerja yang tidak membeda-bedakan latar belakang keyakinan",
      "Ikut menjauhi rekan yang berbeda agama agar tidak terjadi gesekan",
      "Menyindirnya terus-menerus di depan tim setiap rapat",
      "Diam saja selama pekerjaan bagian Anda tidak terganggu",
    ],
    scores: [3, 5, 1, 2, 4],
    explanation:
      "Sikap intoleran di lingkungan kerja harus diluruskan melalui dialog kebangsaan dan penegakan kode etik ASN.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-42",
    topic: "Anti-Radikalisme",
    stem: "Saat melihat unggahan media sosial berisi ajakan boikot kekerasan terhadap simbol negara dan provokasi konflik antar-umat beragama, tindakan yang mencerminkan sikap anti-radikalisme adalah...",
    options: [
      "Membagikannya dengan komentar marah agar banyak orang ikut melihat",
      "Melaporkan (report) konten tersebut ke platform terkait/kanal pengaduan resmi Komdigi, tidak ikut menyebarkannya, dan turut menyebarkan narasi persatuan yang menyejukkan",
      "Menulis komentar balasan yang sama-sama menghina kelompok pembuat unggahan",
      "Menyimpannya di ponsel untuk bahan perdebatan dengan teman",
      "Mengabaikannya saja tanpa melaporkan konten berbahaya tersebut",
    ],
    scores: [2, 5, 1, 3, 4],
    explanation:
      "Memutus rantai penyebaran konten radikal melalui fitur pelaporan resmi sekaligus memperkuat kontra-narasi damai adalah langkah tepat di ruang digital.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-43",
    topic: "Anti-Radikalisme",
    stem: "Sebagai ASN yang aktif di lingkungan perumahan, bagaimana cara paling efektif menumbuhkan daya tangkal masyarakat terhadap paham radikalisme dan intoleransi?",
    options: [
      "Melarang warga pendatang baru mengikuti kegiatan RT",
      "Mendorong kegiatan sosial lintas latar belakang (gotong royong, dialog warga, edukasi literasi digital) yang memperkuat rasa persaudaraan dan moderasi",
      "Mencurigai setiap warga yang berbeda penampilan atau kebiasaan",
      "Membatasi seluruh kegiatan keagamaan warga tanpa dasar aturan",
      "Menyerahkan pembinaan wawasan kebangsaan sepenuhnya kepada aparat keamanan",
    ],
    scores: [1, 5, 2, 3, 4],
    explanation:
      "Kohesi sosial, interaksi inklusif, dan literasi kritis membangun ketahanan masyarakat secara alami terhadap infiltrasi paham ekstrem.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-44",
    topic: "Anti-Radikalisme",
    stem: "Ketika mengikuti seleksi atau pembinaan pegawai, Anda diminta menjelaskan sikap terhadap perbedaan pandangan keagamaan di ruang publik. Jawaban yang paling selaras dengan semangat kebangsaan Indonesia adalah...",
    options: [
      "Perbedaan pandangan harus diseragamkan agar tidak memicu konflik",
      "Menghormati kebebasan beragama setiap warga sesuai konstitusi, mengedepankan dialog damai, serta menolak segala bentuk pemaksaan kehendak dan kekerasan atas nama agama",
      "Hanya kelompok mayoritas yang berhak menyampaikan pendapat di ruang publik",
      "Urusan keyakinan tidak ada hubungannya dengan kehidupan bernegara sehingga boleh bersikap eksklusif",
      "Menghindari pergaulan dengan siapa pun yang memiliki pandangan berbeda",
    ],
    scores: [3, 5, 1, 4, 2],
    explanation:
      "Moderasi beragama berlandaskan Pasal 29 UUD 1945 menghormati kebebasan beribadah sekaligus menolak ekstremisme dan kekerasan.",
  }),
  makeTkpQuestion({
    id: "skd1-tkp-45",
    topic: "Anti-Radikalisme",
    stem: "Di kantor Anda ditemukan brosur tanpa identitas yang berisi ajakan menentang pemerintahan yang sah dan merendahkan lambang negara diletakkan di ruang tunggu warga. Langkah cepat dan tepat Anda adalah...",
    options: [
      "Membiarkannya tergeletak agar warga menilai sendiri",
      "Segera mengamankan brosur tersebut agar tidak menimbulkan keresahan publik, melaporkannya kepada pimpinan dan bagian keamanan/pengawasan internal, serta menindaklanjuti sesuai prosedur",
      "Memotret lalu menyebarkannya ke media sosial pribadi untuk menarik perhatian",
      "Langsung menuduh salah satu rekan kerja yang berbeda pendapat dengan Anda",
      "Membuangnya begitu saja ke tempat sampah tanpa melapor kepada pimpinan",
    ],
    scores: [1, 5, 2, 3, 4],
    explanation:
      "Pengamanan dini disertai pelaporan resmi ke pimpinan/pengawas menjaga keamanan ruang publik sekaligus memungkinkan penelusuran objektif.",
  }),
];
