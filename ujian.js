// =========================================================================
// UJIAN.JS — Simulasi Ujian Resmi Belanda
// Inburgeringsexamen (A2) & Staatsexamen NT2 Programma I (B1)
// Mencakup 5 komponen resmi: Lezen, Luisteren, Schrijven, Spreken, KNM.
// =========================================================================
(function () {
  'use strict';

  const HIST_KEY = 'kb_exam_hist_v1';
  const esc = s => (window.KB && window.KB.esc) ? window.KB.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => (window.KB && window.KB.norm) ? window.KB.norm(s) : String(s || '').toLowerCase().trim();
  const speakNL = (t, slow) => { if (window.KB && window.KB.speak) window.KB.speak(t, slow); };

  // =======================================================================
  // BANK SOAL RESMI — A2 (Inburgeringsexamen) & B1 (Staatsexamen NT2 I)
  // =======================================================================
  const EXAM_BANK = {
    A2: {
      title: 'Inburgeringsexamen (Tingkat A2)',
      desc: 'Format resmi DUO Belanda untuk syarat integrasi warga baru: Lezen, Luisteren, Schrijven, Spreken, dan KNM.',
      passPct: 60,
      fullMinutes: 35,
      lezen: [
        {
          id: 'a2_l1',
          docType: 'Brief van de Gemeente (Surat Pemerintah Kota)',
          title: 'Uitnodiging ophalen nieuw paspoort / verblijfsdocument',
          text: 'Geachte bewoner,\n\nUw nieuwe verblijfsdocument ligt vanaf dinsdag 14 mei klaar bij het gemeentehuis, afdeling Burgerzaken (balie 4). U kunt het document ophalen van maandag tot en met vrijdag tussen 09.00 en 16.00 uur. Op donderdag zijn wij extra open tot 20.00 uur.\n\nLet op: u moet eerst online een afspraak maken via www.gemeente.nl. Neem uw oude document en deze brief mee. Zonder afspraak kunnen wij u helaas niet helpen.\n\nMet vriendelijke groet,\nGemeente Utrecht',
          q: 'Kapan Anda bisa mengambil dokumen di sore/malam hari (setelah pukul 16.00)?',
          opts: ['Setiap hari Senin sampai Jumat', 'Hanya pada hari Kamis sampai pukul 20.00', 'Pada hari Selasa mulai pukul 16.00', 'Kapan saja tanpa membuat janji'],
          ans: 1,
          exp: 'Teks menyebut: "Op donderdag zijn wij extra open tot 20.00 uur" (Hari Kamis buka ekstra sampai pukul 20.00).'
        },
        {
          id: 'a2_l2',
          docType: 'Brief van de Gemeente',
          title: 'Uitnodiging ophalen nieuw paspoort / verblijfsdocument',
          text: 'Geachte bewoner,\n\nUw nieuwe verblijfsdocument ligt vanaf dinsdag 14 mei klaar bij het gemeentehuis, afdeling Burgerzaken (balie 4). U kunt het document ophalen van maandag tot en met vrijdag tussen 09.00 en 16.00 uur. Op donderdag zijn wij extra open tot 20.00 uur.\n\nLet op: u moet eerst online een afspraak maken via www.gemeente.nl. Neem uw oude document en deze brief mee. Zonder afspraak kunnen wij u helaas niet helpen.',
          q: 'Apa yang WAJIB dilakukan sebelum datang ke gemeentehuis?',
          opts: ['Membayar biaya tunai di loket 4', 'Membuat janji terlebih dahulu secara online', 'Mengirim dokumen lama lewat pos', 'Menelepon wali kota'],
          ans: 1,
          exp: '"u moet eerst online een afspraak maken" — Anda harus membuat janji online terlebih dahulu.'
        },
        {
          id: 'a2_l3',
          docType: 'Bericht van de Huisarts (Klinik Dokter Keluarga)',
          title: 'Gewijzigde openingstijden in de vakantie',
          text: 'Beste patiënten,\n\nHuisartsenpraktijk De Linde is gesloten van 22 juli tot en met 2 augustus wegens zomervakantie. Heeft u in deze periode dringend een dokter nodig? Dan kunt u bellen met Huisartsenpraktijk Centrum op nummer 030-5551234.\n\nVoor herhaalrecepten kunt u direct naar uw eigen apotheek gaan. Bij levensgevaar belt u natuurlijk altijd 112.',
          q: 'Jika Anda hanya butuh perpanjangan resep obat rutin (herhaalrecept) saat dokter cuti, ke mana Anda pergi?',
          opts: ['Langsung ke apotek Anda sendiri', 'Menelepon 112', 'Menunggu sampai tanggal 2 Agustus', 'Datang ke UGD rumah sakit'],
          ans: 0,
          exp: '"Voor herhaalrecepten kunt u direct naar uw eigen apotheek gaan" — Untuk resep ulang, langsung ke apotek sendiri.'
        },
        {
          id: 'a2_l4',
          docType: 'Mededeling van NS (Kereta Api Belanda)',
          title: 'Werkzaamheden tussen Amsterdam en Leiden',
          text: 'Reizigers opgelet!\n\nDit weekend (zaterdag 8 en zondag 9 juni) rijden er geen treinen tussen Amsterdam Sloterdijk en Leiden Centraal wegens werkzaamheden aan het spoor. NS zet snelbussen in. De extra reistijd is ongeveer 30 minuten.\n\nU kunt met uw gewone OV-chipkaart in- en uitchecken bij de bushalte op het stationsplein. Fietsen mogen helaas niet mee in de bus.',
          q: 'Pernyataan mana yang BENAR menurut pengumuman NS tersebut?',
          opts: ['Penumpang boleh membawa sepeda ke dalam bus pengganti', 'Waktu perjalanan bertambah sekitar 30 menit dengan bus pengganti', 'Kartu OV-chipkaart tidak berlaku di bus pengganti', 'Kereta tetap berjalan normal pada hari Minggu'],
          ans: 1,
          exp: 'NS menyediakan snelbussen dengan tambahan waktu tempuh sekitar 30 menit ("De extra reistijd is ongeveer 30 minuten"), dan sepeda tidak boleh masuk bus.'
        },
        {
          id: 'a2_l5',
          docType: 'Advertentie (Iklan Kerja)',
          title: 'Gezocht: Medewerker bij Bakkerij Van Dijk',
          text: 'Wij zoeken een enthousiaste verkoper of verkoopster voor 24 uur per week (woensdag, donderdag en zaterdag). Ervaring in een winkel is fijn, maar niet verplicht: wij leren je graag alles!\n\nJe spreekt redelijk Nederlands en je vindt het leuk om vroeg op te staan (werktijd vanaf 07.00 uur). Interesse? Stuur een korte e-mail met je cv naar info@bakkerijvandijk.nl.',
          q: 'Apakah pelamar wajib memiliki pengalaman kerja di toko sebelumnya?',
          opts: ['Ya, minimal 2 tahun', 'Tidak wajib, toko bersedia melatih dari awal', 'Hanya untuk hari Sabtu', 'Ya, harus punya ijazah koki'],
          ans: 1,
          exp: '"Ervaring in een winkel is fijn, maar niet verplicht: wij leren je graag alles!" — Pengalaman tidak wajib.'
        }
      ],
      luisteren: [
        {
          id: 'a2_u1',
          context: 'Pengumuman di Stasiun Kereta (NS)',
          audio: 'Dames en heren, aandacht alstublieft. De intercity naar Rotterdam Centraal van tien uur vijftien vertrekt vandaag niet van spoor vijf, maar van spoor acht. Ik herhaal: de intercity naar Rotterdam vertrekt van spoor acht en heeft ongeveer vijf minuten vertraging.',
          q: 'Dari peron (spoor) manakah kereta ke Rotterdam berangkat hari ini?',
          opts: ['Spoor 5', 'Spoor 8', 'Spoor 10', 'Spoor 15'],
          ans: 1,
          exp: 'Pengumuman menyatakan kereta berpindah dari spoor 5 ke spoor 8 ("maar van spoor acht") dengan keterlambatan 5 menit.'
        },
        {
          id: 'a2_u2',
          context: 'Pesan Suara (Voicemail) dari Dokter Gigi',
          audio: 'Goedemiddag, u spreekt met de assistente van tandarts De Vries. Uw afspraak op woensdag om twee uur kan helaas niet doorgaan omdat de tandarts ziek is. Wij willen de afspraak graag verzetten naar vrijdagochtend om half tien. Kunt u ons vandaag nog even terugbellen?',
          q: 'Kapan jadwal baru yang ditawarkan asisten dokter gigi?',
          opts: ['Rabu pukul 14.00', 'Jumat pagi pukul 09.30', 'Jumat pagi pukul 10.30', 'Kamis pukul 09.30'],
          ans: 1,
          exp: '"vrijdagochtend om half tien" — Dalam bahasa Belanda, "half tien" berarti 09.30 (setengah menuju jam 10)!'
        },
        {
          id: 'a2_u3',
          context: 'Percakapan di Supermarket',
          audio: 'Goedemorgen, kan ik u helpen? Ja graag, ik zoek de olijfolie. Waar staat die? De olijfolie staat in gang vier, helemaal achteraan, naast de pasta en de tomatensaus. En deze week is de olijfolie in de aanbieding: tweede fles halve prijs!',
          q: 'Di mana letak minyak zaitun (olijfolie) di supermarket itu?',
          opts: ['Di lorong 4 paling belakang, sebelah pasta & saus tomat', 'Di dekat kasir utama', 'Di lorong 2 sebelah roti', 'Sedang habis stok'],
          ans: 0,
          exp: '"in gang vier, helemaal achteraan, naast de pasta en de tomatensaus" — lorong 4 bagian paling belakang.'
        },
        {
          id: 'a2_u4',
          context: 'Percakapan di Sekolah Anak',
          audio: 'Hallo mevrouw, ik bel even over de schoolreis van groep vijf volgende week dinsdag. De bus vertrekt al om kwart over acht vanaf het schoolplein. Uw kind hoeft geen lunch mee te nemen, want de school zorgt voor broodjes en fruit. Wel graag een regenjas meegeven!',
          q: 'Apa yang diminta sekolah untuk dibawa oleh anak?',
          opts: ['Bekal makan siang dan buah', 'Jas hujan (regenjas)', 'Uang saku 20 euro', 'Sepeda'],
          ans: 1,
          exp: 'Sekolah sudah menyiapkan makan siang, tetapi orang tua diminta membawakan jas hujan ("Wel graag een regenjas meegeven!").'
        }
      ],
      schrijven: [
        {
          id: 'a2_w1',
          title: 'Ziekmelding sturen naar uw werkgever (Email Izin Sakit)',
          situation: 'Hari ini Anda demam tinggi dan tidak bisa masuk kerja. Tulis email singkat dan sopan kepada atasan Anda (Meneer Bakker) dalam bahasa Belanda. Sebutkan: (1) salam pembuka, (2) alasan tidak bisa bekerja (sakit/demam), (3) kapan kira-kira Anda akan menghubungi lagi, dan (4) salam penutup.',
          minWords: 22,
          keywords: ['geachte|beste|hallo', 'ziek|koorts|griep', 'werken|komen', 'groet|groeten'],
          modelNl: 'Beste meneer Bakker,\n\nHelaas kan ik vandaag niet komen werken, want ik ben ziek en heb koorts. Ik blijf vandaag thuis om uit te rusten. Morgenochtend laat ik u weten of ik weer beter ben.\n\nMet vriendelijke groet,\n[Uw naam]',
          modelId: 'Yth. Bapak Bakker, Sayangnya hari ini saya tidak bisa datang bekerja karena saya sakit dan demam. Saya di rumah hari ini untuk beristirahat. Besok pagi saya akan memberi tahu Anda apakah saya sudah membaik. Dengan hormat, [Nama Anda]'
        },
        {
          id: 'a2_w2',
          title: 'Afspraak verzetten bij de cursus (Mengubah Jadwal Kursus)',
          situation: 'Anda tidak bisa hadir kelas bahasa Belanda hari Kamis malam karena ada janji keluarga yang penting. Tulis pesan singkat ke guru Anda (Mevrouw Jansen) untuk meminta maaf, menjelaskan alasan, dan menanyakan PR (huiswerk) untuk minggu depan.',
          minWords: 20,
          keywords: ['beste|geachte|hallo', 'donderdag|les|cursus', 'niet komen|helaas|sorry|spijt', 'huiswerk', 'groet|groeten'],
          modelNl: 'Beste mevrouw Jansen,\n\nHet spijt mij, maar ik kan donderdagavond helaas niet naar de les komen. Ik heb een belangrijke familieafspraak. Kunt u mij vertellen wat het huiswerk voor volgende week is?\n\nMet vriendelijke groet,\n[Uw naam]',
          modelId: 'Yth. Ibu Jansen, Mohon maaf, hari Kamis malam saya sayangnya tidak bisa datang ke kelas. Saya ada janji keluarga yang penting. Bisakah Anda memberi tahu apa PR untuk minggu depan? Dengan hormat, [Nama Anda]'
        }
      ],
      spreken: [
        {
          id: 'a2_s1',
          context: 'Di Klinik Dokter Keluarga (Huisarts)',
          promptNl: 'Goedemorgen! Waarmee kan ik u vandaag helpen? Wat zijn uw klachten?',
          promptId: 'Selamat pagi! Ada yang bisa saya bantu hari ini? Apa keluhan Anda?',
          taskId: 'Jawab dengan suara Belanda: jelaskan bahwa Anda sudah 3 hari sakit kepala/batuk dan demam, lalu minta saran atau obat.',
          keywords: ['hoofdpijn|keelpijn|hoest|koorts|ziek|pijn', 'dagen|gisteren|vandaag'],
          modelNl: 'Goedemorgen dokter. Ik heb al drie dagen hoofdpijn en koorts, en ik moet veel hoesten. Kunt u mij misschien een medicijn geven?',
          modelId: 'Selamat pagi dokter. Saya sudah tiga hari sakit kepala dan demam, dan banyak batuk. Bisakah Anda memberi saya obat?'
        },
        {
          id: 'a2_s2',
          context: 'Bertemu Tetangga Baru di Belanda',
          promptNl: 'Hallo! Ben jij de nieuwe buur? Leuk je te ontmoeten! Waar kom je vandaan en wat doe je graag in je vrije tijd?',
          promptId: 'Halo! Apakah kamu tetangga baru? Senang bertemu denganmu! Dari mana asalmu dan apa yang suka kamu lakukan di waktu luang?',
          taskId: 'Perkenalkan diri Anda dalam bahasa Belanda: sebutkan asal negara dan 1–2 hobi Anda.',
          keywords: ['ik ben|ik heet|hallo', 'kom uit|indonesi', 'graag|houd van|fietsen|koken|lezen|sporten|wandelen'],
          modelNl: 'Hallo! Ja, ik woon hier sinds vorige week. Ik kom uit Indonesië. In mijn vrije tijd kook ik graag en ik vind fietsen erg leuk.',
          modelId: 'Halo! Ya, saya tinggal di sini sejak minggu lalu. Saya berasal dari Indonesia. Di waktu luang saya suka memasak dan saya sangat suka bersepeda.'
        }
      ],
      knm: [
        {
          id: 'a2_k1',
          q: 'Di Belanda, anak Anda tiba-tiba batuk dan demam ringan (38,2°C) pada hari Selasa siang. Ke mana Anda harus menghubungi PERTAMA kali?',
          opts: ['Langsung datang ke UGD Rumah Sakit (Spoedeisende Hulp)', 'Menghubungi Dokter Keluarga (Huisarts) untuk membuat janji', 'Menelepon 112 segera', 'Pergi langsung ke dokter spesialis anak di rumah sakit'],
          ans: 1,
          exp: 'Di sistem kesehatan Belanda, Huisarts (dokter keluarga) selalu menjadi gerbang pertama (poortwachter). UGD (SEH) dan 112 hanya untuk keadaan darurat mengancam nyawa.'
        },
        {
          id: 'a2_k2',
          q: 'Apa yang dimaksud dengan "het eigen risico" dalam asuransi kesehatan wajib Belanda (zorgverzekering)?',
          opts: ['Biaya tahunan pertama yang harus dibayar pasien sendiri sebelum asuransi menanggung sisanya (kecuali kunjungan huisarts)', 'Denda jika terlambat minum obat', 'Bonus uang kembali dari dokter', 'Asuransi khusus untuk kecelakaan sepeda'],
          ans: 0,
          exp: 'Eigen risico (sekitar €385/tahun) adalah jumlah minimal yang ditanggung sendiri oleh peserta untuk biaya rumah sakit/obat/lab, namun kunjungan ke huisarts GRATIS tanpa memotong eigen risico!'
        },
        {
          id: 'a2_k3',
          q: 'Di persimpangan jalan di Belanda TANPA lampu lalu lintas dan TANPA rambu prioritas, siapakah yang mendapat hak jalan terlebih dahulu (voorrang)?',
          opts: ['Kendaraan dari arah KIRI', 'Pengendara (termasuk pesepeda!) yang datang dari arah KANAN', 'Mobil yang ukurannya paling besar', 'Siapa saja yang membunyikan klakson dulu'],
          ans: 1,
          exp: 'Aturan emas lalu lintas Belanda: "Bestuurders van rechts hebben voorrang" — semua pengemudi (termasuk pesepeda) dari sebelah kanan wajib didahulukan.'
        },
        {
          id: 'a2_k4',
          q: 'Mulai usia berapakah anak-anak di Belanda WAJIB bersekolah menurut undang-undang wajib belajar (leerplicht)?',
          opts: ['Usia 4 tahun', 'Usia 5 tahun (hingga usia 16/18 tahun)', 'Usia 7 tahun', 'Usia 6 tahun'],
          ans: 1,
          exp: 'Sebagian besar anak di Belanda mulai SD (basisschool) pada usia 4 tahun, tetapi secara hukum leerplicht (wajib belajar) resmi berlaku mulai usia 5 tahun.'
        },
        {
          id: 'a2_k5',
          q: 'Anda baru saja pindah alamat rumah ke kota lain di Belanda. Dalam waktu berapa lama Anda wajib melapor ke gemeente baru?',
          opts: ['Dalam waktu 5 hari setelah pindah', 'Boleh setahun sekali saat lapor pajak', 'Tidak perlu lapor jika masih satu provinsi', 'Cukup memberi tahu tetangga'],
          ans: 0,
          exp: 'Warga wajib melaporkan adreswijziging ke gemeente dalam waktu 5 hari setelah pindah (atau mulai 4 minggu sebelum pindah) agar data BRP tetap akurat.'
        },
        {
          id: 'a2_k6',
          q: 'Pada tanggal 27 April setiap tahunnya, seluruh Belanda berubah menjadi lautan warna oranye dengan pasar bebas (vrijmarkt). Hari apakah itu?',
          opts: ['Bevrijdingsdag (Hari Pembebasan)', 'Koningsdag (Hari Raja)', 'Prinsjesdag (Hari Anggaran)', 'Sinterklaas'],
          ans: 1,
          exp: 'Koningsdag (27 April) merayakan ulang tahun Raja Willem-Alexander dengan vrijmarkt, musik jalanan, dan pakaian serba oranye.'
        },
        {
          id: 'a2_k7',
          q: 'Siapakah yang membuat dan menyetujui undang-undang baru di tingkat nasional Belanda?',
          opts: ['Raja secara langsung tanpa parlemen', 'Pemerintah (Regering) bersama Parlemen (Tweede Kamer & Eerste Kamer)', 'Hanya Wali Kota Amsterdam', 'Pengadilan Tinggi saja'],
          ans: 1,
          exp: 'Belanda adalah monarki konstitusional & demokrasi parlementer: undang-undang dibuat oleh Regering bersama Staten-Generaal (Tweede Kamer & Eerste Kamer).'
        },
        {
          id: 'a2_k8',
          q: 'Apa fungsi utama akun DigiD di Belanda?',
          opts: ['Kartu diskon belanja supermarket', 'Identitas login digital resmi untuk layanan pemerintah (Belastingdienst, Gemeente, DUO, rumah sakit)', 'Aplikasi streaming musik Belanda', 'SIM internasional'],
          ans: 1,
          exp: 'DigiD (Digitale Identiteit) adalah kunci login resmi untuk semua urusan pemerintahan, pajak, tunjangan (toeslagen), dan portal kesehatan di Belanda.'
        }
      ]
    },

    B1: {
      title: 'Staatsexamen NT2 Programma I (Tingkat B1)',
      desc: 'Ujian negara resmi Belanda untuk studi MBO/kerja profesional: teks lebih panjang, opini & argumen, surat resmi, dan debat/KNM lanjutan.',
      passPct: 60,
      fullMinutes: 45,
      lezen: [
        {
          id: 'b1_l1',
          docType: 'Artikel Nieuwsbrief (Artikel Berita Kerja)',
          title: 'Hybride werken blijft populair bij Nederlandse bedrijven',
          text: 'Uit een recent onderzoek van het Centraal Bureau voor de Statistiek (CBS) blijkt dat bijna de helft van de Nederlandse werknemers minstens één dag per week thuiswerkt. Werkgevers merken dat werknemers hierdoor minder reistijd hebben en een betere balans vinden tussen werk en privé.\n\nToch zien sommige managers ook nadelen. Nieuwe medewerkers leren collega’s minder snel kennen en korte vragen worden minder makkelijk tussendoor gesteld. Daarom kiezen steeds meer organisaties voor vaste kantoordagen, waarop het hele team samenkomt voor overleg en samenwerking.',
          q: 'Mengapa semakin banyak perusahaan di Belanda menerapkan "vaste kantoordagen" (hari kantor tetap)?',
          opts: ['Karena internet di rumah karyawan sering lambat', 'Agar karyawan baru lebih mudah mengenal rekan kerja dan memudahkan kolaborasi tim', 'Karena pemerintah melarang kerja dari rumah', 'Untuk menghemat biaya listrik kantor'],
          ans: 1,
          exp: 'Paragraf ke-2 menjelaskan kekurangannya: karyawan baru sulit mengenal rekan kerja dan diskusi cepat berkurang, sehingga diterapkan vaste kantoordagen agar seluruh tim bertemu untuk rapat & kolaborasi.'
        },
        {
          id: 'b1_l2',
          docType: 'Klantenservice Brief (Surat Resmi Perusahaan)',
          title: 'Wijziging van uw energietarief per 1 juli',
          text: 'Geachte klant,\n\nOp 30 juni loopt uw huidige vaste energiecontract af. Als u niets doet, wordt uw contract automatisch omgezet in een variabel contract. Bij een variabel contract kunnen de tarieven elk half jaar stijgen of dalen, afhankelijk van de energiemarkt.\n\nWilt u liever zekerheid over uw maandbedrag? Dan kunt u vóór 15 juni via MijnEnergie kiezen voor een nieuw vast contract van één of drie jaar. Overstappen naar een andere leverancier is na 30 juni uiteraard kosteloos mogelijk, met een opzegtermijn van dertig dagen.',
          q: 'Apa yang terjadi jika pelanggan TIDAK melakukan apa pun hingga 30 Juni?',
          opts: ['Aliran listrik dan gas akan langsung diputus', 'Kontrak otomatis berubah menjadi kontrak tarif variabel yang harganya bisa naik/turun', 'Pelanggan dikenakan denda pembatalan', 'Kontrak otomatis diperpanjang tetap selama 3 tahun'],
          ans: 1,
          exp: '"Als u niets doet, wordt uw contract automatisch omgezet in een variabel contract" — otomatis berubah menjadi kontrak variabel.'
        },
        {
          id: 'b1_l3',
          docType: 'Gemeentelijk Beleid (Kebijakan Kota)',
          title: 'Uitbreiding van de milieuzone in de binnenstad',
          text: 'Om de luchtkwaliteit te verbeteren breidt de gemeente vanaf 1 januari de milieuzone in het centrum uit. Oudere dieselauto’s met emissieklasse 3 of lager mogen het centrum dan niet meer inrijden. Bestuurders die deze regel overtreden, ontvangen automatisch een boete via kentekenherkenning.\n\nBewoners met een laag inkomen die hun oude auto willen wegdoen, kunnen een sloopsubsidie van maximaal 1.500 euro aanvragen. Daarnaast investeert de stad in extra laadpalen en goedkopere deelauto’s.',
          q: 'Bagaimana cara pemerintah kota mengawasi pelanggaran di zona rendah emisi (milieuzone)?',
          opts: ['Dengan kamera pengenal pelat nomor otomatis (kentekenherkenning)', 'Dengan portal tol berbayar tunai', 'Hanya berdasarkan laporan tetangga', 'Dengan pemeriksaan manual oleh wali kota'],
          ans: 0,
          exp: '"ontvangen automatisch een boete via kentekenherkenning" — denda otomatis lewat kamera pelat nomor.'
        },
        {
          id: 'b1_l4',
          docType: 'Opinieartikel (Artikel Opini)',
          title: 'Moet openbaar vervoer goedkoper worden?',
          text: 'Veel reizigers klagen dat treinkaartjes in Nederland de afgelopen jaren flink duurder zijn geworden. Vooral gezinnen merken dat de auto vaak goedkoper is dan samen met de trein reizen. Milieuorganisaties vinden dit een gemiste kans: als de overheid het openbaar vervoer betaalbaarder maakt, zullen meer mensen de auto laten staan.\n\nTegenstanders wijzen er echter op dat goedkopere kaartjes miljarden euro’s kosten, geld dat ergens anders vandaan moet komen, bijvoorbeeld via hogere belastingen. Volgens hen is het slimmer om alleen korting te geven in de daluren.',
          q: 'Apa solusi alternatif yang diajukan pihak penentang (tegenstanders) agar anggaran negara tidak membengkak?',
          opts: ['Menghapus seluruh kereta antar kota', 'Memberikan diskon tiket khusus di luar jam sibuk (daluren)', 'Menaikkan harga bensin 3 kali lipat', 'Menggratiskan mobil listrik untuk semua warga'],
          ans: 1,
          exp: '"Volgens hen is het slimmer om alleen korting te geven in de daluren" — memberi diskon khusus pada jam sepi (daluren).'
        }
      ],
      luisteren: [
        {
          id: 'b1_u1',
          context: 'Wawancara Radio tentang Jalur Sepeda',
          audio: 'Goedemorgen luisteraars. Vandaag spreken we met de wethouder verkeer over de drukte op de fietspaden. Steeds meer mensen rijden op een elektrische fiets of een bakfiets. Omdat het snelheidsverschil tussen gewone fietsers en e-bikes groter wordt, ontstaan er vaker gevaarlijke situaties. Daarom wil de gemeente de drukste fietspaden volgend jaar een meter breder maken en scholieren extra verkeersles geven.',
          q: 'Menurut pejabat lalu lintas (wethouder), apa penyebab utama meningkatnya situasi berbahaya di jalur sepeda?',
          opts: ['Banyaknya sepeda tanpa lampu di siang hari', 'Perbedaan kecepatan yang makin besar antara sepeda biasa dan e-bike/bakfiets', 'Jalur sepeda ditutup untuk mobil', 'Cuaca hujan sepanjang tahun'],
          ans: 1,
          exp: '"Omdat het snelheidsverschil tussen gewone fietsers en e-bikes groter wordt, ontstaan er vaker gevaarlijke situaties."'
        },
        {
          id: 'b1_u2',
          context: 'Rapat Tim di Kantor (Werkoverleg)',
          audio: 'Beste collega’s, even een korte mededeling over het nieuwe softwareproject. De deadline was eigenlijk volgende week vrijdag, maar omdat de leverancier vertraging heeft opgelopen, schuiven we de oplevering één week op. Dat geeft ons gelukkig extra tijd om alle functies grondig te testen. Kunnen jullie uiterlijk woensdag jullie testverslag in de gedeelde map zetten?',
          q: 'Kapan paling lambat rekan kerja harus mengunggah laporan uji coba (testverslag)?',
          opts: ['Hari Jumat minggu depan', 'Paling lambat hari Rabu', 'Satu bulan lagi', 'Hari ini sebelum jam 5'],
          ans: 1,
          exp: '"Kunnen jullie uiterlijk woensdag jullie testverslag in de gedeelde map zetten?" — paling lambat hari Rabu.'
        },
        {
          id: 'b1_u3',
          context: 'Layanan Pelanggan Toko Online',
          audio: 'Goedendag, u bent verbonden met de klantenservice. Ik zie in ons systeem dat uw pakket inderdaad beschadigd is aangekomen. Onze excuses voor het ongemak! U hoeft geen verzendkosten te betalen voor de retourzending. Ik stuur u vandaag nog per e-mail een gratis retourlabel. Zodra wij het pakket terug hebben, storten wij binnen vijf werkdagen het volledige bedrag terug op uw rekening.',
          q: 'Berapa lama waktu pengembalian uang (refund) setelah paket rusak diterima kembali oleh toko?',
          opts: ['Dalam waktu 5 hari kerja', 'Dalam waktu 24 jam', 'Dalam waktu 30 hari', 'Uang tidak dikembalikan, hanya ditukar voucher'],
          ans: 0,
          exp: '"storten wij binnen vijf werkdagen het volledige bedrag terug" — dana kembali penuh dalam 5 hari kerja.'
        }
      ],
      schrijven: [
        {
          id: 'b1_w1',
          title: 'Klachtenbrief aan verhuurder (Surat Resmi Keluhan Kerusakan ke Pemilik Sewa)',
          situation: 'Pemanas ruangan (verwarming) di apartemen sewaan Anda sudah 4 hari rusak padahal cuaca sedang dingin. Tulis email resmi (B1) kepada Wooncorporatie (Geachte heer/mevrouw): (1) jelaskan masalah & sejak kapan, (2) sebutkan bahwa Anda sudah menelepon namun belum ada teknisi, (3) minta teknisi datang secepatnya minggu ini, dan (4) tutup dengan sopan.',
          minWords: 38,
          keywords: ['geachte', 'verwarming|kapot|werkt niet', 'dagen|koud', 'monteur|reparatie|oplossing', 'vriendelijke groet'],
          modelNl: 'Geachte heer/mevrouw,\n\nHierbij wil ik een klacht indienen over de verwarming in mijn woning aan de Kerkstraat 12. Sinds vier dagen werkt de verwarming niet meer, waardoor het erg koud is in huis.\n\nIk heb afgelopen maandag al telefonisch contact opgenomen, maar helaas is er nog geen monteur langsgekomen. Ik verzoek u vriendelijk om zo spoedig mogelijk, bij voorkeur nog deze week, een afspraak met een monteur in te plannen.\n\nIk zie uw reactie graag tegemoet.\n\nMet vriendelijke groet,\n[Uw naam]',
          modelId: 'Dengan hormat Bapak/Ibu, Melalui surat ini saya ingin mengajukan keluhan mengenai pemanas di rumah saya di Kerkstraat 12. Sejak empat hari lalu pemanas tidak berfungsi sehingga rumah sangat dingin. Senin lalu saya sudah menelepon namun belum ada teknisi yang datang. Saya mohon agar secepatnya minggu ini dijadwalkan kunjungan teknisi. Saya menantikan tanggapan Anda. Dengan hormat, [Nama Anda]'
        },
        {
          id: 'b1_w2',
          title: 'Korte sollicitatiemail (Email Lamaran Kerja Singkat B1)',
          situation: 'Anda melihat lowongan kerja sebagai administratief medewerker di sebuah perusahaan. Tulis email lamaran singkat: (1) sebutkan lowongan yang dilamar, (2) jelaskan 2 kelebihan/pengalaman Anda, (3) sebutkan bahwa CV terlampir (bijlage), dan (4) nyatakan bersedia hadir wawancara.',
          minWords: 38,
          keywords: ['geachte', 'vacature|solliciteer|functie', 'ervaring|nauwkeurig|team|klant', 'bijlage|cv', 'gesprek|groet'],
          modelNl: 'Geachte heer/mevrouw,\n\nMet veel belangstelling las ik uw vacature voor administratief medewerker. Graag solliciteer ik naar deze functie. Ik heb twee jaar ervaring met administratie, werk erg nauwkeurig en functioneer goed in een team.\n\nIn de bijlage vindt u mijn cv met meer informatie. Graag licht ik mijn motivatie verder toe in een persoonlijk gesprek.\n\nMet vriendelijke groet,\n[Uw naam]',
          modelId: 'Dengan hormat Bapak/Ibu, Dengan penuh minat saya membaca lowongan staf administrasi Anda. Saya ingin melamar posisi ini. Saya memiliki 2 tahun pengalaman administrasi, bekerja sangat teliti, dan baik dalam tim. Di lampiran terdapat CV saya. Saya dengan senang hati menjelaskan motivasi saya dalam wawancara. Dengan hormat, [Nama Anda]'
        }
      ],
      spreken: [
        {
          id: 'b1_s1',
          context: 'Menyampaikan Pendapat (NT2 B1 — Mening geven)',
          promptNl: 'Steeds meer winkels accepteren alleen nog pinbetalingen en geen contant geld meer. Wat vindt u daarvan? Geef uw mening en noem één voordeel of nadeel.',
          promptId: 'Semakin banyak toko hanya menerima pembayaran kartu (PIN) dan tidak lagi menerima uang tunai. Bagaimana pendapat Anda? Sebutkan 1 kelebihan atau kekurangannya.',
          taskId: 'Sampaikan pendapat dalam bahasa Belanda (2–3 kalimat) menggunakan "Ik vind dat...", "omdat...", atau "Aan de ene kant...".',
          keywords: ['vind|mening|denk', 'pinnen|contant|geld|veilig|makkelijk|ouderen', 'omdat|want|maar'],
          modelNl: 'Ik vind het aan de ene kant handig dat je overal kunt pinnen, omdat het snel en veilig is. Aan de andere kant is het vervelend voor oudere mensen die liever met contant geld betalen.',
          modelId: 'Di satu sisi menurut saya praktis bisa bayar kartu di mana-mana karena cepat dan aman. Di sisi lain menyulitkan lansia yang lebih suka membayar tunai.'
        },
        {
          id: 'b1_s2',
          context: 'Negosiasi Jadwal dengan Rekan Kerja (NT2 B1)',
          promptNl: 'Hoi, ik zie dat wij samen het verslag moeten schrijven, maar ik ben donderdag vrij. Zullen we het woensdagmiddag doen of liever vrijdagochtend?',
          promptId: 'Hai, saya lihat kita harus menulis laporan bersama, tapi hari Kamis saya libur. Apakah kita kerjakan Rabu siang atau lebih baik Jumat pagi?',
          taskId: 'Tanggapi tawaran rekan kerja Anda, pilih satu waktu, berikan alasannya, dan usulkan jam spesifik.',
          keywords: ['woensdag|vrijdag', 'uur|ochtend|middag', 'prima|goed|liever|beter|omdat|want'],
          modelNl: 'Hoi! Voor mij komt woensdagmiddag het beste uit, omdat ik vrijdagochtend al een andere vergadering heb. Zullen we woensdag om twee uur afspreken?',
          modelId: 'Hai! Buat saya Rabu siang paling cocok karena Jumat pagi saya sudah ada rapat lain. Bagaimana kalau kita bertemu hari Rabu pukul dua?'
        }
      ],
      knm: [
        {
          id: 'b1_k1',
          q: 'Dalam hukum ketenagakerjaan Belanda, apa yang dimaksud dengan "de proeftijd" dalam kontrak kerja?',
          opts: ['Masa percobaan awal di mana baik pemberi kerja maupun karyawan boleh mengakhiri kontrak secara langsung', 'Masa cuti tahunan wajib 2 bulan', 'Waktu lembur yang tidak dibayar', 'Masa pensiun dini'],
          ans: 0,
          exp: 'Proeftijd adalah masa percobaan (maksimal 1 bulan untuk kontrak >6 bulan, atau 2 bulan untuk kontrak tetap) di mana kedua pihak dapat mengakhiri kontrak tanpa masa pemberitahuan.'
        },
        {
          id: 'b1_k2',
          q: 'Apa yang dimaksud dengan "het poldermodel" dalam budaya politik dan kerja Belanda?',
          opts: ['Sistem pertanian bunga tulip', 'Budaya mencari konsensus/kompromi lewat musyawarah antara pemerintah, pengusaha, dan serikat pekerja', 'Aturan membangun rumah dekat kanal', 'Sistem ujian masuk universitas'],
          ans: 1,
          exp: 'Poldermodel adalah tradisi khas Belanda mengambil keputusan melalui perundingan & kompromi (overleg) antara berbagai pihak.'
        },
        {
          id: 'b1_k3',
          q: 'Jika Anda memiliki kontrak kerja di Belanda lalu sakit selama 2 minggu, apakah gaji Anda tetap dibayar?',
          opts: ['Tidak dibayar sama sekali sejak hari pertama', 'Ya, pemberi kerja di Belanda wajib tetap membayar minimal 70% gaji (sering 100% di tahun pertama) selama sakit hingga 2 tahun', 'Hanya dibayar jika dirawat di rumah sakit', 'Karyawan langsung dipecat otomatis'],
          ans: 1,
          exp: 'Hukum Belanda (Loondoorbetaling bij ziekte) melindungi karyawan: perusahaan wajib membayar gaji minimal 70% hingga 2 tahun sakit, dan dokter perusahaan (bedrijfsarts) membantu pemulihan.'
        },
        {
          id: 'b1_k4',
          q: 'Pasal 1 Undang-Undang Dasar Belanda (Artikel 1 van de Grondwet) menegaskan prinsip dasar apa?',
          opts: ['Bahasa Inggris adalah bahasa resmi', 'Semua orang di Belanda diperlakukan sama dalam keadaan yang sama; diskriminasi dalam bentuk apa pun dilarang', 'Semua warga wajib memiliki sepeda', 'Pajak hanya berlaku untuk orang kaya'],
          ans: 1,
          exp: 'Artikel 1 Grondwet adalah fondasi negara hukum Belanda: persamaan kedudukan dan larangan diskriminasi atas agama, keyakinan, pandangan politik, ras, jenis kelamin, dll.'
        },
        {
          id: 'b1_k5',
          q: 'Kapan "Prinsjesdag" (hari pembukaan tahun sidang parlemen & penyampaian anggaran negara/Miljoenennota) diperingati di Belanda?',
          opts: ['Setiap tanggal 1 Januari', 'Setiap hari Selasa ketiga bulan September', 'Setiap tanggal 5 Mei', 'Setiap hari Minggu pertama bulan Desember'],
          ans: 1,
          exp: 'Prinsjesdag jatuh pada Selasa ketiga bulan September, saat Raja membacakan Troonrede di Den Haag dan Menteri Keuangan menyerahkan koffertje anggaran.'
        },
        {
          id: 'b1_k6',
          q: 'Jika Anda berpenghasilan rendah dan menyewa rumah di Belanda, subsidi pemerintah manakah yang mungkin bisa Anda ajukan melalui Belastingdienst?',
          opts: ['Huurtoeslag (subsidi sewa) dan Zorgtoeslag (subsidi asuransi kesehatan)', 'Autotoeslag', 'Vakantietoeslag van de politie', 'Fietsbelasting'],
          ans: 0,
          exp: 'Warga berpenghasilan di bawah batas tertentu dapat mengajukan huurtoeslag (bantuan sewa) dan zorgtoeslag (bantuan premi asuransi kesehatan) melalui Mijn Toeslagen dengan DigiD.'
        }
      ]
    }
  };

  const SECTION_META = [
    { key: 'lezen', icon: '📄', name: 'Lezen', sub: 'Membaca Teks Resmi' },
    { key: 'luisteren', icon: '🎧', name: 'Luisteren', sub: 'Menyimak Audio NL' },
    { key: 'schrijven', icon: '✍️', name: 'Schrijven', sub: 'Menulis Surat/Pesan' },
    { key: 'spreken', icon: '🎙️', name: 'Spreken', sub: 'Berbicara Bahasa NL' },
    { key: 'knm', icon: '🏛️', name: 'KNM', sub: 'Masyarakat Belanda' }
  ];

  let rootEl = null;
  let timerId = null;

  const st = {
    view: 'home', // home | exam | result
    level: 'A2', // A2 | B1
    mode: 'full', // full | section
    secKey: 'lezen',
    items: [], // flattened list of { sec, data }
    idx: 0,
    answers: {}, // itemId -> { type, val, score, max, fb }
    replays: {}, // itemId -> count
    timeLeft: 0,
    listening: false,
    transcript: ''
  };

  function stopTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function startTimer(seconds) {
    stopTimer();
    st.timeLeft = seconds;
    timerId = setInterval(() => {
      st.timeLeft--;
      const el = rootEl && rootEl.querySelector('#examTimer');
      if (el) el.textContent = formatTime(st.timeLeft);
      if (st.timeLeft <= 0) {
        stopTimer();
        finishExam();
      }
    }, 1000);
  }

  function formatTime(sec) {
    const s = Math.max(0, sec | 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HIST_KEY) || '[]') || []; } catch (e) { return []; }
  }
  function saveHistory(entry) {
    try {
      const h = loadHistory();
      h.unshift(entry);
      localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(0, 12)));
    } catch (e) {}
  }

  function startExam(level, mode, secKey) {
    st.level = level;
    st.mode = mode;
    st.secKey = secKey || 'lezen';
    st.idx = 0;
    st.answers = {};
    st.replays = {};
    st.transcript = '';
    const bank = EXAM_BANK[level];
    const items = [];
    if (mode === 'full') {
      SECTION_META.forEach(m => {
        (bank[m.key] || []).forEach(d => items.push({ sec: m.key, data: d }));
      });
      startTimer(bank.fullMinutes * 60);
    } else {
      (bank[st.secKey] || []).forEach(d => items.push({ sec: st.secKey, data: d }));
      stopTimer();
      st.timeLeft = 0;
    }
    st.items = items;
    st.view = 'exam';
    render();
  }

  function evaluateWriting(item, text) {
    const clean = String(text || '').trim();
    const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
    const low = clean.toLowerCase();
    let matched = 0;
    const totalKw = item.keywords.length;
    item.keywords.forEach(group => {
      const alts = group.split('|');
      if (alts.some(k => low.includes(k))) matched++;
    });
    const lenRatio = Math.min(1, words.length / item.minWords);
    const kwRatio = totalKw ? (matched / totalKw) : 1;
    const score = Math.round((lenRatio * 0.35 + kwRatio * 0.65) * 100);
    const fb = `Jumlah kata: ${words.length}/${item.minWords} · Elemen wajib terpenuhi: ${matched}/${totalKw}.`;
    return { score, words: words.length, matched, totalKw, fb };
  }

  function evaluateSpeaking(item, text) {
    const clean = String(text || '').trim();
    const low = clean.toLowerCase();
    let matched = 0;
    item.keywords.forEach(group => {
      const alts = group.split('|');
      if (alts.some(k => low.includes(k))) matched++;
    });
    const g = (window.KB && window.KB.grade) ? window.KB.grade(item.modelNl, clean) : { score: 0 };
    const sim = typeof g === 'number' ? g : (g && typeof g.score === 'number' ? g.score : 0);
    const kwScore = item.keywords.length ? Math.round((matched / item.keywords.length) * 100) : 0;
    const score = clean.length < 5 ? 0 : Math.min(100, Math.max(kwScore, Math.round(sim * 0.55 + kwScore * 0.45)));
    const fb = `Kecocokan poin penting: ${matched}/${item.keywords.length} · Kemiripan frasa model: ${sim}%.`;
    return { score, fb };
  }

  function finishExam() {
    stopTimer();
    if (window.KB && window.KB.stopListen) window.KB.stopListen();
    // Calculate per-section & overall score
    let totalPts = 0, maxPts = 0;
    const secScores = {};
    st.items.forEach(it => {
      if (!secScores[it.sec]) secScores[it.sec] = { pts: 0, max: 0 };
      const a = st.answers[it.data.id];
      const max = 100;
      let pts = 0;
      if (it.sec === 'lezen' || it.sec === 'luisteren' || it.sec === 'knm') {
        pts = (a && a.val === it.data.ans) ? 100 : 0;
      } else if (it.sec === 'schrijven') {
        pts = a ? a.score : 0;
      } else if (it.sec === 'spreken') {
        pts = a ? a.score : 0;
      }
      secScores[it.sec].pts += pts;
      secScores[it.sec].max += max;
      totalPts += pts;
      maxPts += max;
    });
    const pct = maxPts ? Math.round((totalPts / maxPts) * 100) : 0;
    const passed = pct >= EXAM_BANK[st.level].passPct;
    saveHistory({
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
      level: st.level,
      mode: st.mode === 'full' ? 'Simulasi Penuh' : SECTION_META.find(m => m.key === st.secKey).name,
      pct,
      passed
    });
    st.result = { pct, passed, secScores };
    st.view = 'result';
    render();
  }

  function renderHome() {
    const bank = EXAM_BANK[st.level];
    const hist = loadHistory();
    const bramExam = (window.BramMascot && window.BramMascot.svg) ? window.BramMascot.svg('study', 88) : '';
    return `
      <div class="exam-hero">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap">
          <div style="flex:1 1 300px">
            <div class="exam-hero-badge">SIMULASI UJIAN RESMI BELANDA</div>
            <h2>Inburgeringsexamen (A2) &amp; Staatsexamen NT2 (B1)</h2>
            <p class="lat-muted">Berlatih dengan format yang menyerupai ujian asli Belanda (DUO / CvTE): surat gemeente, pengumuman NS, audio percakapan, menulis surat resmi, berbicara dengan mikrofon Belanda, dan KNM.</p>
          </div>
          <div style="background:rgba(255,255,255,.12);border-radius:18px;padding:8px">${bramExam}</div>
        </div>
        <div class="exam-lvl-switch">
          <button class="exam-lvl-btn${st.level === 'A2' ? ' on' : ''}" data-ex-lvl="A2">
            <b>Inburgeringsexamen (A2)</b>
            <small>Standar integrasi warga baru · 21 soal lengkap</small>
          </button>
          <button class="exam-lvl-btn${st.level === 'B1' ? ' on' : ''}" data-ex-lvl="B1">
            <b>Staatsexamen NT2 I (B1)</b>
            <small>Standar studi & kerja profesional · 17 soal lanjutan</small>
          </button>
        </div>
      </div>

      <div class="exam-card-main">
        <div>
          <h3>⏱️ Simulasi Ujian Penuh — ${esc(bank.title)}</h3>
          <p class="lat-muted">${esc(bank.desc)} Batas waktu ${bank.fullMinutes} menit · Syarat lulus (Geslaagd): minimal ${bank.passPct}% · Audio Luisteren maksimal 2× putar seperti ujian asli.</p>
        </div>
        <button class="btn pri" id="startFullExamBtn" style="white-space:nowrap">🚀 Mulai Simulasi Penuh</button>
      </div>

      <h3 style="margin:20px 0 10px;font-size:15px">🎯 Atau Latihan Per Bagian (Tanpa Batas Waktu):</h3>
      <div class="exam-sec-grid">
        ${SECTION_META.map(m => {
          const count = (bank[m.key] || []).length;
          return `<div class="exam-sec-card">
            <div class="exam-sec-ico">${m.icon}</div>
            <div class="exam-sec-name">${esc(m.name)}</div>
            <div class="exam-sec-sub">${esc(m.sub)} · ${count} soal</div>
            <button class="btn sm" data-ex-sec="${m.key}" style="margin-top:10px;width:100%">Latih ${esc(m.name)}</button>
          </div>`;
        }).join('')}
      </div>

      ${hist.length ? `
        <div class="exam-hist">
          <h4>📊 Riwayat Ujian Terakhir</h4>
          <div class="exam-hist-list">
            ${hist.slice(0, 6).map(h => `
              <div class="exam-hist-item">
                <span><b>${esc(h.level)}</b> · ${esc(h.mode)} <small class="lat-muted">(${esc(h.date)})</small></span>
                <span class="exam-pill ${h.passed ? 'ok' : 'err'}">${h.pct}% · ${h.passed ? 'GESLAAGD' : 'GEZAKT'}</span>
              </div>`).join('')}
          </div>
        </div>` : ''}
    `;
  }

  function renderExam() {
    const it = st.items[st.idx];
    if (!it) return renderHome();
    const meta = SECTION_META.find(m => m.key === it.sec);
    const d = it.data;
    const saved = st.answers[d.id];
    const replays = st.replays[d.id] || 0;
    const maxReplays = st.mode === 'full' ? 2 : 99;

    let body = '';
    if (it.sec === 'lezen') {
      body = `
        <div class="exam-doc">
          <div class="exam-doc-type">📄 ${esc(d.docType)}</div>
          <div class="exam-doc-title">${esc(d.title)}</div>
          <div class="exam-doc-body">${esc(d.text).replace(/\n/g, '<br>')}</div>
          <div style="margin-top:10px"><button class="btn sm" data-ex-say="${esc(d.text)}">🔊 Dengarkan Teks (Bantuan)</button></div>
        </div>
        <div class="exam-q">${esc(d.q)}</div>
        <div class="exam-opts">
          ${d.opts.map((o, i) => `
            <button class="exam-opt${saved && saved.val === i ? ' sel' : ''}" data-ex-mcq="${i}">
              <span class="exam-opt-l">${String.fromCharCode(65 + i)}</span>
              <span>${esc(o)}</span>
            </button>`).join('')}
        </div>`;
    } else if (it.sec === 'luisteren') {
      body = `
        <div class="exam-audio-box">
          <div class="exam-doc-type">🎧 ${esc(d.context)}</div>
          <p class="lat-muted" style="margin:6px 0 12px">${st.mode === 'full' ? `Mode Ujian Resmi: audio dapat diputar maksimal 2× (sisa: ${Math.max(0, maxReplays - replays)}×).` : 'Mode Latihan: putar audio sepuasnya.'}</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button class="btn pri" id="exPlayAudioBtn" ${replays >= maxReplays ? 'disabled' : ''}>🔊 Putar Audio Belanda ${st.mode === 'full' ? `(${replays}/${maxReplays})` : ''}</button>
            ${st.mode !== 'full' ? `<button class="btn" id="exPlaySlowBtn">🐢 Putar Pelan</button>` : ''}
          </div>
        </div>
        <div class="exam-q">${esc(d.q)}</div>
        <div class="exam-opts">
          ${d.opts.map((o, i) => `
            <button class="exam-opt${saved && saved.val === i ? ' sel' : ''}" data-ex-mcq="${i}">
              <span class="exam-opt-l">${String.fromCharCode(65 + i)}</span>
              <span>${esc(o)}</span>
            </button>`).join('')}
        </div>`;
    } else if (it.sec === 'schrijven') {
      const curText = saved ? saved.val : '';
      const wordsCount = curText.trim() ? curText.trim().split(/\s+/).length : 0;
      body = `
        <div class="exam-doc">
          <div class="exam-doc-type">✍️ Tugas Menulis Resmi (${esc(st.level)})</div>
          <div class="exam-doc-title">${esc(d.title)}</div>
          <p style="margin:6px 0 0;line-height:1.6">${esc(d.situation)}</p>
        </div>
        <textarea id="exWriteArea" class="exam-textarea" rows="6" placeholder="Tulis jawaban bahasa Belanda Anda di sini... (misal: Geachte / Beste ...)">${esc(curText)}</textarea>
        <div class="exam-write-bar">
          <span>Jumlah kata: <b id="exWordCnt">${wordsCount}</b> (minimal ${d.minWords} kata)</span>
          <button class="btn sm pri" id="exEvalWriteBtn">✓ Nilai Tulisan Saya</button>
        </div>
        ${saved && saved.evaluated ? `
          <div class="lat-fb ${saved.score >= 60 ? 'ok' : 'err'}" style="margin-top:12px">
            <b>Skor Otomatis: ${saved.score}%</b> — ${esc(saved.fb)}
            <div class="exam-model-box">
              <div class="exam-doc-type">✨ Contoh Jawaban Resmi (Model Antwoord):</div>
              <div style="white-space:pre-line;font-weight:600;margin:6px 0">${esc(d.modelNl)}</div>
              <div class="lat-muted" style="font-size:13px">${esc(d.modelId)}</div>
              <button class="btn sm" style="margin-top:8px" data-ex-say="${esc(d.modelNl)}">🔊 Dengar Model Jawaban</button>
            </div>
          </div>` : ''}`;
    } else if (it.sec === 'spreken') {
      const curText = saved ? saved.val : st.transcript;
      body = `
        <div class="exam-doc">
          <div class="exam-doc-type">🎙️ ${esc(d.context)}</div>
          <div style="font-size:17px;font-weight:700;margin:8px 0">"${esc(d.promptNl)}"</div>
          <div class="lat-muted" style="font-size:13px;margin-bottom:10px">🇮🇩 ${esc(d.promptId)}</div>
          <button class="btn sm pri" data-ex-say="${esc(d.promptNl)}">🔊 Dengar Pertanyaan Penguji</button>
          <p style="margin:12px 0 0;font-weight:600">📌 Tugas Anda: ${esc(d.taskId)}</p>
        </div>
        <div class="exam-speak-box">
          <button class="btn ${st.listening ? 'err' : 'pri'}" id="exMicBtn">${st.listening ? '⏹️ Berhenti Merekam' : '🎙️ Rekam Suara Belanda (nl-NL)'}</button>
          <textarea id="exSpeakArea" class="exam-textarea" rows="3" placeholder="Hasil transkrip suara akan muncul di sini (atau ketik jawaban lisan Anda jika tanpa mikrofon)...">${esc(curText)}</textarea>
          <button class="btn sm pri" id="exEvalSpeakBtn">✓ Nilai Jawaban Lisan</button>
        </div>
        ${saved && saved.evaluated ? `
          <div class="lat-fb ${saved.score >= 60 ? 'ok' : 'err'}" style="margin-top:12px">
            <b>Skor Berbicara: ${saved.score}%</b> — ${esc(saved.fb)}
            <div class="exam-model-box">
              <div class="exam-doc-type">✨ Contoh Jawaban Model (Model Antwoord):</div>
              <div style="font-weight:600;margin:6px 0">${esc(d.modelNl)}</div>
              <div class="lat-muted" style="font-size:13px">${esc(d.modelId)}</div>
              <button class="btn sm" style="margin-top:8px" data-ex-say="${esc(d.modelNl)}">🔊 Dengar Model Jawaban</button>
            </div>
          </div>` : ''}`;
    } else if (it.sec === 'knm') {
      body = `
        <div class="exam-doc">
          <div class="exam-doc-type">🏛️ Kennis van de Nederlandse Maatschappij (KNM · ${esc(st.level)})</div>
          <div class="exam-q" style="margin:6px 0 0">${esc(d.q)}</div>
        </div>
        <div class="exam-opts">
          ${d.opts.map((o, i) => `
            <button class="exam-opt${saved && saved.val === i ? ' sel' : ''}" data-ex-mcq="${i}">
              <span class="exam-opt-l">${String.fromCharCode(65 + i)}</span>
              <span>${esc(o)}</span>
            </button>`).join('')}
        </div>`;
    }

    // Quick practice feedback for MCQ in non-full mode
    let quickFb = '';
    if (st.mode !== 'full' && (it.sec === 'lezen' || it.sec === 'luisteren' || it.sec === 'knm') && saved) {
      const ok = saved.val === d.ans;
      quickFb = `
        <div class="lat-fb ${ok ? 'ok' : 'err'}" style="margin-top:12px">
          <b>${ok ? '✅ Jawaban Anda Benar!' : '❌ Kurang tepat — Jawaban benar: ' + String.fromCharCode(65 + d.ans) + '. ' + esc(d.opts[d.ans])}</b>
          <p>${esc(d.exp)}</p>
        </div>`;
    }

    const answeredCount = Object.keys(st.answers).length;
    return `
      <div class="exam-topbar">
        <div>
          <span class="exam-pill">${meta.icon} ${esc(meta.name)}</span>
          <span class="lat-muted" style="margin-left:6px">Soal <b>${st.idx + 1}</b> / ${st.items.length} · Dijawab: ${answeredCount}/${st.items.length}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          ${st.mode === 'full' ? `<span class="exam-timer">⏱️ <b id="examTimer">${formatTime(st.timeLeft)}</b></span>` : ''}
          <button class="btn sm" id="exExitBtn">✕ Keluar</button>
        </div>
      </div>

      <div class="exam-dots">
        ${st.items.map((x, i) => `<button class="exam-dot${i === st.idx ? ' cur' : ''}${st.answers[x.data.id] ? ' done' : ''}" data-ex-jump="${i}" title="${esc(x.sec)} #${i + 1}">${i + 1}</button>`).join('')}
      </div>

      <div class="lat-panel">
        ${body}
        ${quickFb}
        <div class="exam-nav-row">
          <button class="btn" id="exPrevBtn" ${st.idx === 0 ? 'disabled' : ''}>← Sebelumnya</button>
          ${st.idx < st.items.length - 1
            ? `<button class="btn pri" id="exNextBtn">Soal Berikutnya →</button>`
            : `<button class="btn pri" id="exFinishBtn">🏁 Selesai & Lihat Nilai Resmi</button>`}
        </div>
      </div>`;
  }

  function renderResult() {
    const r = st.result;
    const bank = EXAM_BANK[st.level];
    const bramRes = (window.BramMascot && window.BramMascot.svg) ? window.BramMascot.svg(r.passed ? 'cheer' : 'think', 96) : '';
    return `
      <div class="lat-panel exam-result-head ${r.passed ? 'ok' : 'err'}">
        <div style="display:flex;justify-content:center;margin-bottom:4px">${bramRes}</div>
        <div class="exam-verdict">${r.passed ? 'GESLAAGD (LULUS)' : 'GEZAKT (BELUM LULUS)'}</div>
        <div class="exam-big-score">${r.pct}%</div>
        <p class="lat-muted">${esc(bank.title)} · Syarat kelulusan minimal ${bank.passPct}%.</p>
        <div class="exam-sec-scores">
          ${Object.keys(r.secScores).map(k => {
            const m = SECTION_META.find(x => x.key === k);
            const s = r.secScores[k];
            const p = s.max ? Math.round((s.pts / s.max) * 100) : 0;
            return `<div class="exam-sec-score-card">
              <span>${m.icon} ${esc(m.name)}</span>
              <b class="${p >= 60 ? 'ok-txt' : 'err-txt'}">${p}%</b>
            </div>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">
          <button class="btn pri" id="exHomeBtn">🏠 Menu Utama Ujian</button>
          <button class="btn" id="exRetryBtn">🔁 Ulangi Ujian Ini</button>
        </div>
      </div>

      <h3 style="margin:18px 0 10px">📖 Pembahasan Lengkap Setiap Soal</h3>
      <div class="exam-review-list">
        ${st.items.map((it, i) => {
          const d = it.data;
          const a = st.answers[d.id];
          const m = SECTION_META.find(x => x.key === it.sec);
          if (it.sec === 'lezen' || it.sec === 'luisteren' || it.sec === 'knm') {
            const ok = a && a.val === d.ans;
            return `<div class="exam-rev-item ${ok ? 'ok' : 'err'}">
              <div class="exam-rev-top"><span>#${i + 1} · ${m.icon} ${esc(m.name)}</span><b>${ok ? '✅ Benar' : '❌ Salah'}</b></div>
              <div style="font-weight:600;margin:6px 0">${esc(d.q)}</div>
              <div style="font-size:13px">Jawaban Anda: <b>${a ? esc(d.opts[a.val]) : 'Tidak dijawab'}</b></div>
              ${!ok ? `<div style="font-size:13px;color:var(--ok)">Jawaban Benar: <b>${esc(d.opts[d.ans])}</b></div>` : ''}
              <div class="lat-muted" style="font-size:13px;margin-top:4px">${esc(d.exp)}</div>
            </div>`;
          } else {
            const sc = a ? a.score : 0;
            return `<div class="exam-rev-item ${sc >= 60 ? 'ok' : 'err'}">
              <div class="exam-rev-top"><span>#${i + 1} · ${m.icon} ${esc(m.name)}</span><b>Skor: ${sc}%</b></div>
              <div style="font-weight:600;margin:6px 0">${esc(d.title || d.context)}</div>
              <div style="font-size:13px">Jawaban Anda: <i>${a && a.val ? esc(a.val) : 'Tidak diisi'}</i></div>
              <div style="font-size:13px;margin-top:6px"><b>Model Antwoord:</b> ${esc(d.modelNl)}</div>
            </div>`;
          }
        }).join('')}
      </div>`;
  }

  function render() {
    if (!rootEl) return;
    if (st.view === 'home') rootEl.innerHTML = renderHome();
    else if (st.view === 'exam') rootEl.innerHTML = renderExam();
    else rootEl.innerHTML = renderResult();
    bindEvents();
  }

  function bindEvents() {
    if (!rootEl) return;

    rootEl.querySelectorAll('[data-ex-lvl]').forEach(b => {
      b.addEventListener('click', () => { st.level = b.getAttribute('data-ex-lvl'); render(); });
    });

    const startFull = rootEl.querySelector('#startFullExamBtn');
    if (startFull) startFull.addEventListener('click', () => startExam(st.level, 'full', 'lezen'));

    rootEl.querySelectorAll('[data-ex-sec]').forEach(b => {
      b.addEventListener('click', () => startExam(st.level, 'section', b.getAttribute('data-ex-sec')));
    });

    const exitBtn = rootEl.querySelector('#exExitBtn');
    if (exitBtn) exitBtn.addEventListener('click', () => {
      stopTimer();
      st.view = 'home';
      render();
    });

    rootEl.querySelectorAll('[data-ex-jump]').forEach(b => {
      b.addEventListener('click', () => {
        saveOpenTextBeforeMove();
        st.idx = Number(b.getAttribute('data-ex-jump'));
        st.transcript = '';
        render();
      });
    });

    const prevBtn = rootEl.querySelector('#exPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => {
      saveOpenTextBeforeMove();
      if (st.idx > 0) { st.idx--; st.transcript = ''; render(); }
    });
    const nextBtn = rootEl.querySelector('#exNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      saveOpenTextBeforeMove();
      if (st.idx < st.items.length - 1) { st.idx++; st.transcript = ''; render(); }
    });
    const finBtn = rootEl.querySelector('#exFinishBtn');
    if (finBtn) finBtn.addEventListener('click', () => {
      saveOpenTextBeforeMove();
      finishExam();
    });

    // Audio helpers
    rootEl.querySelectorAll('[data-ex-say]').forEach(b => {
      b.addEventListener('click', () => speakNL(b.getAttribute('data-ex-say'), false));
    });
    const playAudio = rootEl.querySelector('#exPlayAudioBtn');
    if (playAudio) playAudio.addEventListener('click', () => {
      const it = st.items[st.idx];
      const maxR = st.mode === 'full' ? 2 : 99;
      const curR = st.replays[it.data.id] || 0;
      if (curR >= maxR) return;
      st.replays[it.data.id] = curR + 1;
      speakNL(it.data.audio, false);
      render();
    });
    const playSlow = rootEl.querySelector('#exPlaySlowBtn');
    if (playSlow) playSlow.addEventListener('click', () => {
      const it = st.items[st.idx];
      speakNL(it.data.audio, true);
    });

    // MCQ selection
    rootEl.querySelectorAll('[data-ex-mcq]').forEach(b => {
      b.addEventListener('click', () => {
        const it = st.items[st.idx];
        st.answers[it.data.id] = { val: Number(b.getAttribute('data-ex-mcq')) };
        render();
      });
    });

    // Writing
    const wArea = rootEl.querySelector('#exWriteArea');
    if (wArea) {
      wArea.addEventListener('input', () => {
        const c = rootEl.querySelector('#exWordCnt');
        if (c) c.textContent = wArea.value.trim() ? wArea.value.trim().split(/\s+/).length : 0;
      });
    }
    const evalW = rootEl.querySelector('#exEvalWriteBtn');
    if (evalW && wArea) evalW.addEventListener('click', () => {
      const it = st.items[st.idx];
      const ev = evaluateWriting(it.data, wArea.value);
      st.answers[it.data.id] = { val: wArea.value, score: ev.score, fb: ev.fb, evaluated: true };
      render();
    });

    // Speaking
    const sArea = rootEl.querySelector('#exSpeakArea');
    const micBtn = rootEl.querySelector('#exMicBtn');
    if (micBtn) micBtn.addEventListener('click', () => {
      if (!window.KB || !window.KB.listen) return;
      if (st.listening) {
        window.KB.stopListen();
        st.listening = false;
        render();
        return;
      }
      st.listening = true;
      render();
      window.KB.listen(
        t => {
          st.listening = false;
          st.transcript = t;
          const it = st.items[st.idx];
          const ev = evaluateSpeaking(it.data, t);
          st.answers[it.data.id] = { val: t, score: ev.score, fb: ev.fb, evaluated: true };
          render();
        },
        t => {
          const ta = rootEl && rootEl.querySelector('#exSpeakArea');
          if (ta) ta.value = t;
        }
      );
    });
    const evalS = rootEl.querySelector('#exEvalSpeakBtn');
    if (evalS && sArea) evalS.addEventListener('click', () => {
      const it = st.items[st.idx];
      const ev = evaluateSpeaking(it.data, sArea.value);
      st.answers[it.data.id] = { val: sArea.value, score: ev.score, fb: ev.fb, evaluated: true };
      render();
    });

    // Result buttons
    const homeBtn = rootEl.querySelector('#exHomeBtn');
    if (homeBtn) homeBtn.addEventListener('click', () => { st.view = 'home'; render(); });
    const retryBtn = rootEl.querySelector('#exRetryBtn');
    if (retryBtn) retryBtn.addEventListener('click', () => startExam(st.level, st.mode, st.secKey));
  }

  function saveOpenTextBeforeMove() {
    const it = st.items[st.idx];
    if (!it) return;
    if (it.sec === 'schrijven') {
      const ta = rootEl && rootEl.querySelector('#exWriteArea');
      if (ta && ta.value.trim()) {
        const ev = evaluateWriting(it.data, ta.value);
        st.answers[it.data.id] = { val: ta.value, score: ev.score, fb: ev.fb, evaluated: true };
      }
    } else if (it.sec === 'spreken') {
      const ta = rootEl && rootEl.querySelector('#exSpeakArea');
      if (ta && ta.value.trim()) {
        const ev = evaluateSpeaking(it.data, ta.value);
        st.answers[it.data.id] = { val: ta.value, score: ev.score, fb: ev.fb, evaluated: true };
      }
    }
  }

  function init() {
    rootEl = document.getElementById('ujianMount');
    if (!rootEl) return;
    render();
  }

  window.UjianApp = { init, render };
})();
