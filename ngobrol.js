// =========================================================================
// NGOBROL.JS — Live Conversation Agent dengan Maskot Bram si Grutto
// Percakapan dua arah suara (nl-NL) & teks untuk melatih bahasa Belanda
// lengkap dengan animasi pose Bram, koreksi lembut, terjemahan, & audio.
// =========================================================================
(function () {
  'use strict';

  const HIST_KEY = 'kb_ngobrol_v1';
  const esc = s => (window.KB && window.KB.esc) ? window.KB.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const speakNL = (t, slow, onDone) => {
    if (window.DutchAudio && window.DutchAudio.speak) {
      window.DutchAudio.speak(t, slow ? { rate: 0.72, onEnd: onDone } : { rate: 1, onEnd: onDone });
    } else if (window.KB && window.KB.speak) {
      window.KB.speak(t, slow);
      if (onDone) setTimeout(onDone, Math.max(1200, Math.min(5000, t.length * 65)));
    } else if (onDone) {
      onDone();
    }
  };

  // ---------- Skenario Percakapan Nyata Belanda ----------
  const SCENARIOS = [
    {
      id: 'vrij',
      label: 'Ngobrol Bebas',
      desc: 'Obrolan santai sehari-hari dengan Bram tentang kabarmu, hobi, atau rencana hari ini.',
      opening: {
        A1: { nl: 'Hoi! Ik ben Bram. Hoe gaat het met jou vandaag?', id: 'Hai! Aku Bram. Apa kabarmu hari ini?', ph: 'hoy! ik ben bram. hu khat et met yau fan-DAKH?' },
        A2: { nl: 'Hoi! Leuk dat je met me wilt praten. Hoe was jouw dag tot nu toe?', id: 'Hai! Senang kamu mau mengobrol denganku. Bagaimana harimu sejauh ini?', ph: 'hoy! lök dat ye met me wilt PRA-ten. hu was yau dakh tot nü tu?' },
        B1: { nl: 'Hoi! Fijn om je weer te spreken. Waar ben je deze week vooral mee bezig geweest?', id: 'Hai! Senang berbicara lagi denganmu. Minggu ini kamu paling sibuk mengerjakan apa?', ph: 'hoy! fein om ye weyr te SPREY-ken. war ben ye DEY-ze weyk for-AL mey BEY-zikh khe-WEYST?' }
      },
      chips: ['Goed, dank je! En met jou?', 'Ik ben een beetje moe vandaag.', 'Ik leer elke dag Nederlands!', 'Wat doe jij graag in het weekend?']
    },
    {
      id: 'cafe',
      label: 'Kafe & Restoran',
      desc: 'Latihan memesan kopi, makanan, menanyakan harga, dan membayar dengan kartu (pinnen).',
      opening: {
        A1: { nl: 'Goedemorgen! Welkom in het café. Wat wil je drinken?', id: 'Selamat pagi! Selamat datang di kafe. Mau minum apa?', ph: 'KHU-de-mor-khen! WEL-kom in et ka-FEY. wat wil ye DRING-ken?' },
        A2: { nl: 'Goedemiddag! Leuk dat je er bent. Mag ik je bestelling al opnemen?', id: 'Selamat siang! Senang kamu datang. Bolehkah saya mencatat pesananmu?', ph: 'KHU-de-mi-dakh! lök dat ye er bent. makh ik ye be-STE-ling al OP-ney-men?' },
        B1: { nl: 'Welkom! We hebben vandaag verse appeltaart en speciale filterkoffie. Waar heb je zin in?', id: 'Selamat datang! Hari ini ada pai apel segar dan kopi saring spesial. Kamu sedang ingin apa?', ph: 'WEL-kom! we HE-ben fan-DAKH FER-se A-pel-tart en spey-SIA-le FIL-ter-ko-fi. war heb ye zin in?' }
      },
      chips: ['Mag ik een kopje koffie alstublieft?', 'Hoeveel kost de muntthee?', 'Ik wil graag een appeltaart bestellen.', 'Kan ik hier pinnen?']
    },
    {
      id: 'buurt',
      label: 'Kenalan & Tetangga',
      desc: 'Berkenalan dengan orang Belanda, menyebut asal negara, pekerjaan, dan hobi.',
      opening: {
        A1: { nl: 'Hallo! Ik woon hier in de buurt. Hoe heet jij?', id: 'Halo! Aku tinggal di sekitar sini. Siapa namamu?', ph: 'HA-lo! ik won hir in de bürt. hu heyt yei?' },
        A2: { nl: 'Hoi, ben jij nieuw in deze straat? Leuk je te ontmoeten! Waar kom je vandaan?', id: 'Hai, apakah kamu baru di jalan ini? Senang bertemu! Dari mana asalmu?', ph: 'hoy, ben yei niw in DEY-ze strat? lök ye te ont-MU-ten! war kom ye fan-DAN?' },
        B1: { nl: 'Goedemiddag! Wat leuk om een nieuwe buur te leren kennen. Hoe bevalt het wonen in Nederland je tot nu toe?', id: 'Selamat siang! Senangnya mengenal tetangga baru. Bagaimana rasanya tinggal di Belanda sejauh ini?', ph: 'KHU-de-mi-dakh! wat lök om en NI-we bür te LEY-ren KE-nen. hu be-FALT et WO-nen in NEY-der-lant ye tot nü tu?' }
      },
      chips: ['Ik kom uit Indonesië!', 'Ik woon hier sinds een jaar.', 'In mijn vrije tijd fiets ik graag.', 'Wat is een leuke plek in de buurt?']
    },
    {
      id: 'arts',
      label: 'Dokter (Huisarts)',
      desc: 'Menjelaskan keluhan sakit seperti demam, batuk, atau sakit kepala kepada dokter.',
      opening: {
        A1: { nl: 'Goedemorgen! Ga maar zitten. Wat is er aan de hand?', id: 'Selamat pagi! Silakan duduk. Ada keluhan apa?', ph: 'KHU-de-mor-khen! kha mar ZI-ten. wat is er an de hant?' },
        A2: { nl: 'Goedemorgen, kom binnen. Hoe lang heeft u deze klachten al precies?', id: 'Selamat pagi, silakan masuk. Sudah berapa lama Anda mengalami keluhan ini?', ph: 'KHU-de-mor-khen, kom BI-nen. hu lang heyft ü DEY-ze KLAKH-ten al pre-SIS?' },
        B1: { nl: 'Welkom. Kunt u mij stap voor stap vertellen wat u precies voelt en of u koorts heeft gehad?', id: 'Selamat datang. Bisakah Anda ceritakan langkah demi langkah apa yang Anda rasakan dan apakah ada demam?', ph: 'WEL-kom. künt ü mei stap for stap fer-TE-len wat ü pre-SIS fult en of ü korts heyft khe-HAT?' }
      },
      chips: ['Ik heb al drie dagen hoofdpijn.', 'Ik moet veel hoesten en heb koorts.', 'Heeft u misschien een medicijn?', 'Wanneer kan ik terugkomen?']
    },
    {
      id: 'ns',
      label: 'Stasiun & Kereta (NS)',
      desc: 'Menanyakan jalur peron (spoor), jadwal kereta, transit, dan OV-chipkaart.',
      opening: {
        A1: { nl: 'Hallo! Zoek je de trein? Waar wil je naartoe?', id: 'Halo! Mencari kereta? Mau pergi ke mana?', ph: 'HA-lo! zuk ye de trein? war wil ye nar-TU?' },
        A2: { nl: 'Goedemiddag! Kan ik je helpen met de dienstregeling of je OV-chipkaart?', id: 'Selamat siang! Ada yang bisa dibantu soal jadwal kereta atau OV-chipkaart?', ph: 'KHU-de-mi-dakh! kan ik ye HEL-pen met de DINST-rey-khe-ling of ye o-VEY-chip-kart?' },
        B1: { nl: 'Goedendag reiziger! De intercity naar Utrecht heeft lichte vertraging. Kan ik je helpen een alternatieve route te vinden?', id: 'Selamat siang penumpang! Kereta antarkota ke Utrecht sedikit terlambat. Mau saya bantu cari rute alternatif?', ph: 'KHU-den-dakh REI-zi-kher! de IN-ter-si-ti nar Ü-trekt heyft LIKH-te fer-TRA-khing.' }
      },
      chips: ['Van welk spoor vertrekt de trein?', 'Moet ik overstappen naar Amsterdam?', 'Hoeveel kost een retourtje?', 'Waar kan ik mijn OV-chipkaart opladen?']
    },
    {
      id: 'werk',
      label: 'Kerja & Kantor',
      desc: 'Latihan wawancara kerja ringan, perkenalan pengalaman, dan obrolan rekan kantor.',
      opening: {
        A1: { nl: 'Welkom bij ons bedrijf! Kun je iets over jezelf vertellen?', id: 'Selamat datang di perusahaan kami! Bisa ceritakan sedikit tentang dirimu?', ph: 'WEL-kom bei ons be-DREIF! kün ye its o-fer ye-ZELF fer-TE-len?' },
        A2: { nl: 'Fijn dat je er bent voor het gesprek. Wat voor werk zoek je precies?', id: 'Senang kamu hadir untuk wawancara. Pekerjaan seperti apa yang kamu cari?', ph: 'fein dat ye er bent for et khes-PREK. wat for werk zuk ye pre-SIS?' },
        B1: { nl: 'Hartelijk welkom! Waarom lijkt het je leuk om bij ons team te komen werken, en wat zijn je sterkste punten?', id: 'Selamat datang sepenuh hati! Mengapa kamu tertarik bergabung dengan tim kami, dan apa kelebihan utamamu?', ph: 'HAR-te-lek WEL-kom! war-OM leikt et ye lök om bei ons tim te KO-men WER-ken?' }
      },
      chips: ['Ik werk heel nauwkeurig en graag in een team.', 'Ik heb ervaring met klantenservice.', 'Hoeveel uur per week is deze baan?', 'Wanneer kan ik beginnen?']
    }
  ];

  // ---------- Grammar Coach Ringan (Bahasa Indonesia) ----------
  function checkDutchTips(text) {
    const low = text.toLowerCase().trim();
    if (!low) return '';
    if (/(?:^|[,.!?]\s*)(morgen|vandaag|gisteren|vaak|soms|nu)\s+ik\s+(ben|heb|ga|kom|werk|woon|eet|drink|kan|wil|moet|leer|doe)/i.test(low)) {
      return 'Tips V2 (Inversi): Jika kata waktu ("morgen/vandaag/gisteren") di depan, kata kerja wajib mendahului subjek "ik". Contoh: "Morgen ga ik..." bukan "Morgen ik ga...".';
    }
    if (/omdat\s+ik\s+(ben|heb|kan|wil|moet|ga|werk|woon)\b/i.test(low)) {
      return 'Tips Anak Kalimat: Setelah "omdat" (karena), kata kerja pindah ke paling akhir! Contoh: "...omdat ik ziek ben."';
    }
    if (/\bde\s+(huis|boek|water|weer|meisje|kind|werk|geld|station|ziekenhuis|brood|koffiehuis|museum|park)\b/i.test(low)) {
      return 'Tips Artikel: Kata benda tersebut memakai "het", bukan "de" (contoh: het huis, het boek, het water, het werk).';
    }
    if (/\bhet\s+(fiets|trein|bus|straat|stad|koffie|thee|tafel|stoel|school|winkel|markt|dokter|huisarts|vriend|man|vrouw)\b/i.test(low)) {
      return 'Tips Artikel: Kata benda tersebut memakai "de", bukan "het" (contoh: de fiets, de trein, de koffie, de straat).';
    }
    if (/\bik\s+(spreek|praat)\s+holland\b/i.test(low)) {
      return 'Tips Kosakata: Untuk menyebut bahasa Belanda, gunakan "Nederlands", bukan "Holland" (contoh: "Ik spreek Nederlands").';
    }
    return '';
  }

  // ---------- Mesin Percakapan Kontekstual Bram ----------
  const pick = (arr, turn) => arr[turn % arr.length];

  function generateBramReply(userText, scenarioId, level, turn) {
    const t = userText.toLowerCase().trim();
    const tip = checkDutchTips(userText);

    // 1. Jika pengguna meminta bantuan arti / cara bilang dalam bahasa Indonesia
    if (/artinya apa|apa artinya|gimana ngomong|bagaimana cara|maksudnya/.test(t)) {
      return {
        nl: 'Geen probleem! Probeer maar stap voor stap. Wil je het woord langzaam horen?',
        id: 'Tidak masalah! Coba saja pelan-pelan. Klik tombol "Pelan" di balasan sebelumnya untuk mendengar pengucapan yang jelas, atau katakan dalam bahasa Belanda semampumu.',
        ph: 'kheyn pro-BLEYM! pro-BEYR mar stap for stap.',
        pose: 'study',
        tip: 'Tips: Coba ketik/ucapkan ulang 1 kalimat pendek Belanda, misalnya "Ik wil graag koffie" atau "Hoe gaat het?".',
        chips: ['Kun je langzamer spreken?', 'Ik begrijp het nu!', 'Laten we verder praten.']
      };
    }

    // 2. Minta pelan / ulangi
    if (/langzamer|nog een keer|herhaal|begrijp.*niet|snap.*niet|pelan|ulangi/.test(t)) {
      return {
        nl: 'Natuurlijk! Ik spreek graag wat langzamer voor jou. Geen haast, neem je tijd!',
        id: 'Tentu saja! Aku senang berbicara sedikit lebih pelan untukmu. Tidak perlu terburu-buru, santai saja!',
        ph: 'na-TÜR-lek! ik spreyk khrakh wat LANG-za-mer for yau.',
        pose: 'listen',
        tip,
        chips: ['Dank je wel, Bram!', 'Nu begrijp ik het beter.', 'Wat betekent dat woord?']
      };
    }

    // 2b. Ucapan hari raya & momen spesial (Natal, Tahun Baru, Ulang Tahun, Paskah, Idul Fitri)
    if (/kerst|natal/.test(t)) {
      return {
        nl: 'Vrolijk Kerstfeest en hele fijne kerstdagen! Wat gezellig! Vier je Kerst samen met familie of vrienden?',
        id: 'Selamat Natal dan selamat hari Natal! Asyik sekali! Apakah kamu merayakan Natal bersama keluarga atau teman-teman?',
        ph: 'FRO-lek KERST-feyst en HEY-le FEI-ne KERST-da-khen! wat khe-ZE-likh!',
        pose: 'cheer',
        tip,
        chips: ['Fijne kerstdagen, Bram!', 'Ik vier Kerst met mijn familie.', 'Alvast een gelukkig nieuwjaar!']
      };
    }
    if (/nieuwjaar|beste wensen|jaarwisseling|uiteinde/.test(t)) {
      return {
        nl: 'Gelukkig nieuwjaar en de beste wensen voor het nieuwe jaar! Heb je al oliebollen gegeten?',
        id: 'Selamat tahun baru dan segala doa terbaik untuk tahun baru! Apakah kamu sudah makan kue oliebol?',
        ph: 'khe-LÜ-kikh NIW-yar en de BES-te WEN-sen for et NI-we YAR!',
        pose: 'cheer',
        tip,
        chips: ['De beste wensen, Bram!', 'Ja, oliebollen zijn heel lekker!', 'Fijne feestdagen!']
      };
    }
    if (/gefeliciteerd|verjaardag|jarig|pasen|suikerfeest|koningsdag|feestdagen/.test(t)) {
      return {
        nl: 'Hartelijk gefeliciteerd en hele fijne feestdagen gewenst! Maak er een prachtige, gezellige dag van!',
        id: 'Selamat berbahagia dan selamat hari raya! Semoga harimu indah dan penuh kehangatan!',
        ph: 'HAR-te-lek khe-fe-li-si-TEYRT en HEY-le FEI-ne FEYST-da-khen khe-WENST!',
        pose: 'cheer',
        tip,
        chips: ['Super bedankt, Bram!', 'Jij ook een fijne dag!', 'Wat lief van je!']
      };
    }

    // 2c. Latihan ngobrol sopan (orang lebih tua: u/uw) vs santai (sepantaran: jij/je)
    if (/hoe maakt u het|aangenaam|meneer|mevrouw|zou u|kunt u|neemt u|uw\b|uzelf/.test(t)) {
      return {
        nl: 'Wat spreekt u netjes en beleefd Nederlands! Met “u” en “uw” klinkt u meteen heel respectvol tegenover oudere mensen. Zeg maar “jij” tegen mij hoor!',
        id: 'Bahasa Belanda Anda rapi dan sopan sekali! Dengan memakai “u” dan “uw”, Anda langsung terdengar sangat menghormati orang yang lebih tua. Tapi ke aku panggil “jij” saja ya!',
        ph: 'wat SPREYKT ü NE-tyes en be-LEYFT NEY-der-lants! ZEKH mar YEI TEY-khen mei hor!',
        pose: 'cheer',
        tip,
        chips: ['Dank u wel voor uw advies!', 'Zou ik u iets mogen vragen?', 'Ik wens u een hele fijne dag!']
      };
    }
    if (/hoe gaat ie|alles chill|alles kits|maat|chillen|lekker man|spook je uit|later!/.test(t)) {
      return {
        nl: 'Hé maat, lekker bezig! Dat klinkt echt als een echte Nederlander onder vrienden. Alles chill hier! Zin om nog even verder te oefenen?',
        id: 'Hei bro, mantap! Kedengarannya persis orang Belanda asli kalau lagi ngobrol sama teman sepantaran. Semua santai di sini! Mau lanjut latihan lagi?',
        ph: 'HEY mat, LE-ker BEY-zikh! A-les TSYIL hir!',
        pose: 'cheer',
        tip,
        chips: ['Ja, lijkt me leuk!', 'Echt chill, laten we doorgaan!', 'Tot later, maat!']
      };
    }

    // 3. Sapaan & kabar
    if (/^(hoi|hallo|hey|goedemorgen|goedemiddag|goedenavond|dag)\b/.test(t) && t.split(/\s+/).length <= 4) {
      return pick([
        {
          nl: 'Hoi! Wat leuk dat je terug bent. Hoe gaat het vandaag met jou?',
          id: 'Hai! Senangnya kamu menyapa. Bagaimana kabarmu hari ini?',
          ph: 'hoy! wat lök dat ye te-RÜKH bent. hu khat et fan-DAKH met yau?',
          pose: 'wave',
          chips: ['Het gaat goed, dank je!', 'Het gaat wel, een beetje druk.', 'Heel goed! Ik wil Nederlands oefenen.']
        },
        {
          nl: 'Goedendag! Fijn je te spreken. Waar zullen we het vandaag over hebben?',
          id: 'Selamat siang! Senang berbicara denganmu. Kita mau mengobrol tentang apa hari ini?',
          ph: 'KHU-den-dakh! fein ye te SPREY-ken.',
          pose: 'wave',
          chips: ['Over het weer in Nederland.', 'Over eten en koffie.', 'Over mijn werk of studie.']
        }
      ], turn);
    }

    // 4. Kabar baik / buruk / capek
    if (/goed.*dank|prima|heel goed|super|uitstekend|geweldig|en met jou/.test(t)) {
      return {
        nl: 'Wat fijn om te horen! Met mij gaat het ook heel goed. Ik heb vandaag veel zin om samen Nederlands te oefenen. Wat doe je vandaag?',
        id: 'Senang sekali mendengarnya! Kabarku juga sangat baik. Hari ini aku bersemangat latihan bahasa Belanda bersamamu. Apa kegiatanmu hari ini?',
        ph: 'wat fein om te HO-ren! met mei khat et ok heyl khut.',
        pose: 'cheer',
        tip,
        chips: ['Ik ga vandaag werken.', 'Ik studeer Nederlands.', 'Ik blijf lekker thuis.']
      };
    }
    if (/\b(moe|ziek|slecht|druk|gestrest|capek|sakit|pusing)\b/.test(t)) {
      return {
        nl: 'Ah, dat klinkt zwaar. Vergeet niet om genoeg water te drinken en even uit te rusten! Heb je vannacht wel goed geslapen?',
        id: 'Wah, itu terdengar berat. Jangan lupa minum cukup air dan beristirahat sebentar! Apakah tadi malam kamu tidur nyenyak?',
        ph: 'a, dat klinkt zwar. fer-KHEYT nit om khe-NUKH WA-ter te DRING-ken.',
        pose: 'think',
        tip,
        chips: ['Ja, gelukkig wel.', 'Nee, ik heb slecht geslapen.', 'Dank je voor je lieve advies, Bram!']
      };
    }

    // 5. Kafe & makanan
    if (/koffie|thee|muntthee|water|bier|appeltaart|broodje|eten|bestel|drink/.test(t)) {
      return pick([
        {
          nl: 'Lekker hoor! Komt er meteen aan. Wil je er misschien een stukje verse appeltaart bij?',
          id: 'Enak sekali! Segera datang. Mau tambah sepotong pai apel segar juga?',
          ph: 'LE-ker hor! komt er me-TEYN an. wil ye er mi-SKHIN en STÜK-ye FER-se A-pel-tart bei?',
          pose: 'cheer',
          tip,
          chips: ['Ja graag, dat lijkt me lekker!', 'Nee dank je, alleen het drankje.', 'Hoeveel kost dat samen?']
        },
        {
          nl: 'Uitstekende keuze! Zeg je: "Mag ik afrekenen?" als je wilt betalen. Wil je pinnen of contant betalen?',
          id: 'Pilihan mantap! Katakan "Mag ik afrekenen?" kalau mau bayar. Mau bayar pakai kartu (pinnen) atau tunai?',
          ph: 'ÖYT-stey-ken-de KÖ-ze! wil ye PI-nen of kon-TANT be-TA-len?',
          pose: 'study',
          tip,
          chips: ['Ik wil graag pinnen.', 'Mag ik de rekening alstublieft?', 'Het was heel lekker, bedankt!']
        }
      ], turn);
    }

    // 6. Harga / bayar / pinnen
    if (/hoeveel|kost|prijs|betal|pinnen|rekening|contant|euro/.test(t)) {
      return {
        nl: 'Dat is dan vier euro vijftig in totaal. Je kunt gewoon je pinpas tegen het apparaat houden!',
        id: 'Totalnya empat euro lima puluh. Kamu cukup menempelkan kartu debitmu ke mesin!',
        ph: 'dat is dan fir Ö-ro FEIF-tikh in to-TAL.',
        pose: 'study',
        tip,
        chips: ['Alstublieft, bedankt!', 'Hebt u een bonnetje voor mij?', 'Fijne dag nog!']
      };
    }

    // 7. Perkenalan / asal / tinggal / hobi
    if (/indonesi|ik kom uit|ik heet|mijn naam|ik woon|fiets|kook|koken|lezen|sport|muziek|hobby|vrije tijd/.test(t)) {
      return pick([
        {
          nl: 'Wat geweldig! Indonesië is zo’n prachtig land met heerlijk eten. Hoe lang leer je al Nederlands?',
          id: 'Luar biasa! Indonesia negara yang sangat indah dengan makanan lezat. Sudah berapa lama kamu belajar bahasa Belanda?',
          ph: 'wat khe-WEL-dikh! in-do-NEY-zi-e is zon PRAKH-tikh lant.',
          pose: 'cheer',
          tip,
          chips: ['Ik leer sinds een paar maanden.', 'Al bijna een jaar!', 'Ik ben pas net begonnen.']
        },
        {
          nl: 'Super leuk om te horen! Fietsen en koken zijn ook mijn favoriete dingen. Wat eet jij het liefst?',
          id: 'Seru sekali mendengarnya! Bersepeda dan memasak juga favoritku. Makanan apa yang paling kamu suka?',
          ph: 'SÜ-per lök om te HO-ren! wat eyt yei et lifst?',
          pose: 'wave',
          tip,
          chips: ['Ik houd erg van nasi goreng en saté!', 'Ik vind stroopwafels heel lekker.', 'Ik hou van pannenkoeken!']
        }
      ], turn);
    }

    // 8. Dokter / keluhan kesehatan
    if (/hoofdpijn|buikpijn|keelpijn|hoest|koorts|pijn|medicijn|dokter|huisarts|dagen/.test(t)) {
      return {
        nl: 'Wat vervelend dat je last hebt. Drink voldoende water, neem goed rust, en als het na drie dagen erger wordt, bel dan opnieuw de huisarts. Heb je ook allergieën?',
        id: 'Sayang sekali kamu merasa tidak enak badan. Minum cukup air, istirahat yang baik, dan jika memburuk setelah 3 hari hubungi dokter lagi. Apakah kamu punya alergi?',
        ph: 'wat fer-FEY-lent dat ye last hebt. dringk fol-DUN-de WA-ter.',
        pose: 'think',
        tip,
        chips: ['Nee, ik heb geen allergieën.', 'Ja, een lichte allergie voor noten.', 'Bedankt dokter, ik zal goed rusten!']
      };
    }

    // 9. Stasiun / kereta / NS / OV
    if (/spoor|trein|overstap|ov-chip|retour|amsterdam|utrecht|rotterdam|kaartje|opladen|vertraging/.test(t)) {
      return {
        nl: 'De volgende trein naar Amsterdam vertrekt over zes minuten van spoor vier. Vergeet niet om in te checken met je OV-chipkaart bij de gele paal!',
        id: 'Kereta berikutnya ke Amsterdam berangkat enam menit lagi dari peron empat. Jangan lupa tap-in kartu OV-chipkaart di tiang kuning!',
        ph: 'de FOL-khen-de trein nar am-ster-DAM fer-TREKT o-fer zes mi-NÜ-ten fan spor fir.',
        pose: 'listen',
        tip,
        chips: ['Dank je! Moet ik overstappen?', 'Hoe lang duurt de reis?', 'Wat fijn, ik ga meteen naar spoor vier.']
      };
    }

    // 10. Kerja / kantor
    if (/werk|baan|ervaring|team|nauwkeurig|klant|salaris|uur per week|beginnen|sollicit/.test(t)) {
      return {
        nl: 'Dat klinkt heel professioneel! In Nederland vinden bedrijven direct en eerlijk overleg heel belangrijk. Heb je zelf nog een vraag voor ons?',
        id: 'Itu terdengar sangat profesional! Di Belanda, diskusi yang jujur dan langsung sangat dihargai di tempat kerja. Apakah kamu punya pertanyaan balik untuk kami?',
        ph: 'dat klinkt heyl pro-fe-sio-NEYL! in NEY-der-lant fin-den be-DREI-fen di-REKT en EYR-lek o-fer-LEKH heyl be-LANG-reik.',
        pose: 'study',
        tip,
        chips: ['Hoe ziet een normale werkdag eruit?', 'Is hybride werken ook mogelijk?', 'Ik kijk ernaar uit om te beginnen!']
      };
    }

    // 11. Ucapan terima kasih / pamit
    if (/bedankt|dank je|dank u|tot ziens|doei|fijne dag|dag bram/.test(t)) {
      return {
        nl: 'Graag gedaan! Jij doet het echt geweldig. Tot de volgende keer, en een hele fijne dag nog!',
        id: 'Sama-sama! Kamu melakukannya dengan sangat hebat. Sampai jumpa lagi, dan semoga harimu menyenangkan!',
        ph: 'khrakh khe-DAN! yei dut et ekht khe-WEL-dikh. tot de FOL-khen-de keyr!',
        pose: 'cheer',
        tip,
        chips: ['Tot ziens Bram!', 'Ik wil nog even oefenen.']
      };
    }

    // 12. Pertanyaan untuk Bram tentang dirinya / Belanda / cuaca
    if (/weer|regen|koud|warm|zon|nederland|wie ben|wat ben|bram/.test(t)) {
      return {
        nl: 'Ik ben Bram de grutto, de nationale vogel van Nederland! Ik houd van polders, fietsen met tegenwind, en vooral van samen Nederlands leren met jou!',
        id: 'Aku Bram si burung Grutto, burung nasional Belanda! Aku suka polder, bersepeda melawan angin, dan terutama belajar bahasa Belanda bersamamu!',
        ph: 'ik ben bram de KHRÜ-to, de na-tsio-NA-le FO-khel fan NEY-der-lant!',
        pose: 'wave',
        tip,
        chips: ['Wat leuk Bram!', 'Hoe zeg je "terima kasih" in het Nederlands?', 'Zullen we over het café praten?']
      };
    }

    // 13. Fallback percakapan natural & mendorong pengguna menjawab lebih panjang
    return pick([
      {
        nl: `Interessant dat je zegt: "${userText.replace(/[.!?]+$/, '')}". Kun je daar iets meer over vertellen in het Nederlands?`,
        id: 'Menarik sekali yang kamu katakan! Bisakah kamu ceritakan sedikit lebih banyak soal itu dalam bahasa Belanda?',
        ph: 'in-te-re-SANT dat ye zekht. kün ye dar its meyr o-fer fer-TE-len?',
        pose: 'listen',
        tip,
        chips: ['Ja natuurlijk!', 'Ik vind het heel leuk.', 'Kun je me een voorbeeldzin geven?']
      },
      {
        nl: 'Goed geprobeerd! Elke zin die je oefent maakt je Nederlands sterker. Wat gebeurt er daarna?',
        id: 'Bagus sudah mencoba! Setiap kalimat yang kamu latih membuat bahasa Belandamu makin kuat. Lalu apa yang terjadi selanjutnya?',
        ph: 'khut khe-pro-BEYRT! EL-ke zin di ye U-fent makt ye NEY-der-lants STER-ker.',
        pose: 'cheer',
        tip,
        chips: ['Dank je, ik ga verder!', 'Kun je een andere vraag stellen?', 'Hoe zeg ik dit beleefder?']
      }
    ], turn);
  }

  // ---------- State ----------
  const st = {
    scenarioId: 'vrij',
    level: 'A2',
    showTrans: true,
    handsFree: false,
    messages: [], // { role:'bram'|'user', nl, id, ph, tip }
    pose: 'wave',
    status: 'Siap mengobrol',
    speaking: false,
    listening: false,
    chips: [],
    turn: 0
  };
  let rootEl = null;

  function startScenario(scId, lvl) {
    const sc = SCENARIOS.find(s => s.id === scId) || SCENARIOS[0];
    st.scenarioId = sc.id;
    st.level = lvl || st.level;
    const op = sc.opening[st.level] || sc.opening.A2;
    st.messages = [{ role: 'bram', nl: op.nl, id: op.id, ph: op.ph, tip: '' }];
    st.chips = sc.chips.slice();
    st.pose = 'wave';
    st.status = 'Bram siap mengobrol';
    st.turn = 0;
    render();
    speakReply(op.nl);
  }

  function speakReply(text) {
    st.speaking = true;
    st.status = 'Bram sedang berbicara...';
    updateAvatarDOM();
    speakNL(text, false, () => {
      st.speaking = false;
      st.status = 'Giliran kamu menjawab';
      updateAvatarDOM();
      if (st.handsFree && !st.listening) {
        startListening();
      }
    });
  }

  function sendMessage(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    st.messages.push({ role: 'user', nl: text });
    st.turn++;
    st.pose = 'think';
    st.status = 'Bram sedang berpikir...';
    render();

    setTimeout(() => {
      const reply = generateBramReply(text, st.scenarioId, st.level, st.turn);
      st.messages.push({
        role: 'bram',
        nl: reply.nl,
        id: reply.id,
        ph: reply.ph || '',
        tip: reply.tip || ''
      });
      if (reply.chips && reply.chips.length) st.chips = reply.chips;
      st.pose = reply.pose || 'wave';
      render();
      speakReply(reply.nl);
    }, 380);
  }

  function startListening() {
    if (!window.KB || !window.KB.listen) return;
    st.listening = true;
    st.pose = 'listen';
    st.status = 'Mendengarkan suaramu (nl-NL)...';
    updateAvatarDOM();
    window.KB.listen(
      transcript => {
        st.listening = false;
        if (transcript && transcript.trim()) sendMessage(transcript);
        else { st.pose = 'wave'; st.status = 'Tidak terdengar, coba ulangi'; updateAvatarDOM(); }
      },
      interim => {
        const inp = rootEl && rootEl.querySelector('#ngInput');
        if (inp) inp.value = interim;
      }
    );
  }

  function updateAvatarDOM() {
    if (!rootEl) return;
    const av = rootEl.querySelector('#ngAvatar');
    const sb = rootEl.querySelector('#ngStatus');
    const mic = rootEl.querySelector('#ngMicBtn');
    if (av && window.BramMascot) {
      av.innerHTML = window.BramMascot.svg(st.pose, 148);
      av.classList.toggle('is-talking', st.speaking);
      av.classList.toggle('is-listening', st.listening);
    }
    if (sb) sb.textContent = st.status;
    if (mic) mic.textContent = st.listening ? 'Stop Mic' : 'Bicara (nl-NL)';
  }

  function render() {
    if (!rootEl) return;
    const sc = SCENARIOS.find(s => s.id === st.scenarioId) || SCENARIOS[0];
    const bramSvg = (window.BramMascot && window.BramMascot.svg) ? window.BramMascot.svg(st.pose, 148) : '';

    rootEl.innerHTML = `
      <div class="ng-layout">
        <aside class="ng-stage">
          <div class="ng-stage-head">
            <span class="ng-live-badge" id="ngStatus">${esc(st.status)}</span>
            <button type="button" class="btn sm" id="ngInfoBtn">Arti Bram</button>
          </div>
          <div class="ng-avatar-wrap${st.speaking ? ' is-talking' : ''}${st.listening ? ' is-listening' : ''}" id="ngAvatar">
            ${bramSvg}
          </div>
          <h2 class="ng-name">Bram si Grutto</h2>
          <p class="ng-role">Teman Ngobrol Bahasa Belanda (${esc(st.level)})</p>
          <div class="ng-lvls" role="group" aria-label="Pilih tingkat percakapan">
            ${['A1', 'A2', 'B1'].map(l => `<button type="button" class="ng-lvl${st.level === l ? ' on' : ''}" data-ng-lvl="${l}">${l}</button>`).join('')}
          </div>
          <div class="ng-scenarios">
            <label for="ngScSel">Topik Percakapan</label>
            <select id="ngScSel" class="lat-sel">
              ${SCENARIOS.map(s => `<option value="${s.id}"${s.id === st.scenarioId ? ' selected' : ''}>${esc(s.label)}</option>`).join('')}
            </select>
            <p class="lat-muted" style="margin-top:6px;font-size:13px">${esc(sc.desc)}</p>
          </div>
          <label class="ng-toggle">
            <input type="checkbox" id="ngHandsFree" ${st.handsFree ? 'checked' : ''}>
            <span>Mode Panggilan Langsung (mic otomatis nyala setelah Bram selesai bicara)</span>
          </label>
          <label class="ng-toggle">
            <input type="checkbox" id="ngShowTrans" ${st.showTrans ? 'checked' : ''}>
            <span>Tampilkan terjemahan &amp; cara baca</span>
          </label>
        </aside>

        <section class="ng-chat" aria-label="Percakapan dengan Bram">
          <div class="ng-chat-head">
            <div>
              <b>${esc(sc.label)}</b>
              <div class="lat-muted" style="font-size:12.5px">Gratis &amp; langsung jalan tanpa perlu API key. Ketik atau bicara pakai bahasa Belanda!</div>
            </div>
            <button type="button" class="btn sm" id="ngResetBtn">Mulai Ulang</button>
          </div>

          <div class="ng-feed" id="ngFeed">
            ${st.messages.map((m, i) => m.role === 'bram' ? `
              <div class="ng-msg bram">
                <div class="ng-bubble">
                  <div class="ng-nl">${esc(m.nl)}</div>
                  ${st.showTrans && m.id ? `<div class="ng-id">${esc(m.id)}</div>` : ''}
                  ${st.showTrans && m.ph ? `<div class="ng-ph">Cara baca: ${esc(m.ph)}</div>` : ''}
                  <div class="ng-msg-act">
                    <button type="button" class="btn sm" data-ng-say="${esc(m.nl)}" data-slow="0">Putar</button>
                    <button type="button" class="btn sm ghost" data-ng-say="${esc(m.nl)}" data-slow="1">Pelan</button>
                  </div>
                </div>
                ${m.tip ? `<div class="ng-tip">${esc(m.tip)}</div>` : ''}
              </div>` : `
              <div class="ng-msg user">
                <div class="ng-bubble">${esc(m.nl)}</div>
              </div>`).join('')}
          </div>

          <div class="ng-chips" aria-label="Saran balasan cepat">
            ${st.chips.map(c => `<button type="button" class="ng-chip" data-ng-chip="${esc(c)}">${esc(c)}</button>`).join('')}
          </div>

          <form class="ng-composer" id="ngForm">
            <button type="button" class="btn or" id="ngMicBtn">${st.listening ? 'Stop Mic' : 'Bicara (nl-NL)'}</button>
            <input id="ngInput" type="text" placeholder="Ketik pesan Belanda..." aria-label="Pesan untuk Bram" autocomplete="off">
            <button type="submit" class="btn pri">Kirim</button>
          </form>
        </section>
      </div>`;

    const feed = rootEl.querySelector('#ngFeed');
    if (feed) feed.scrollTop = feed.scrollHeight;
    bind();
  }

  function bind() {
    if (!rootEl) return;
    rootEl.querySelector('#ngInfoBtn')?.addEventListener('click', () => window.BramMascot && window.BramMascot.openPhilosophyModal());
    rootEl.querySelector('#ngResetBtn')?.addEventListener('click', () => startScenario(st.scenarioId, st.level));
    rootEl.querySelector('#ngScSel')?.addEventListener('change', e => startScenario(e.target.value, st.level));
    rootEl.querySelectorAll('[data-ng-lvl]').forEach(b => {
      b.addEventListener('click', () => startScenario(st.scenarioId, b.dataset.ngLvl));
    });
    rootEl.querySelector('#ngHandsFree')?.addEventListener('change', e => { st.handsFree = e.target.checked; });
    rootEl.querySelector('#ngShowTrans')?.addEventListener('change', e => { st.showTrans = e.target.checked; render(); });
    rootEl.querySelectorAll('[data-ng-say]').forEach(b => {
      b.addEventListener('click', () => speakNL(b.dataset.ngSay, b.dataset.slow === '1'));
    });
    rootEl.querySelectorAll('[data-ng-chip]').forEach(b => {
      b.addEventListener('click', () => sendMessage(b.dataset.ngChip));
    });
    rootEl.querySelector('#ngMicBtn')?.addEventListener('click', () => {
      if (st.listening) {
        if (window.KB && window.KB.stopListen) window.KB.stopListen();
        st.listening = false;
        st.pose = 'wave';
        st.status = 'Siap mengobrol';
        updateAvatarDOM();
      } else {
        startListening();
      }
    });
    rootEl.querySelector('#ngForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const inp = rootEl.querySelector('#ngInput');
      if (!inp || !inp.value.trim()) return;
      const val = inp.value;
      inp.value = '';
      sendMessage(val);
    });
  }

  function init() {
    rootEl = document.getElementById('ngobrolMount');
    if (!rootEl) return;
    if (!st.messages.length) {
      const sc = SCENARIOS[0];
      const op = sc.opening[st.level];
      st.messages = [{ role: 'bram', nl: op.nl, id: op.id, ph: op.ph, tip: '' }];
      st.chips = sc.chips.slice();
    }
    render();
  }

  function openAndGreet() {
    if (window.KB && window.KB.show) window.KB.show('ngobrol');
    history.replaceState(null, '', '#ngobrol');
    if (st.messages.length === 1) speakReply(st.messages[0].nl);
  }

  window.NgobrolApp = { init, render, openAndGreet };
})();
