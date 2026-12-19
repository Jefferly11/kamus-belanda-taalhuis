// =========================================================================
// LATIHAN.JS — Flashcard Pintar (SRS) & Latihan-Latihan Interaktif
// Tanpa nyawa/hearts, optimal untuk HP & desktop, audio Belanda asli.
// =========================================================================
(function () {
  'use strict';

  const SRS_KEY = 'kb_srs_v1';
  const DRILL_KEY = 'kb_drill_stats_v1';

  let srs = {};
  let drillStats = { artikelOk: 0, konjOk: 0, susunOk: 0, dengarOk: 0, fcReviewed: 0 };

  function loadState() {
    try { srs = JSON.parse(localStorage.getItem(SRS_KEY) || '{}') || {}; } catch (e) { srs = {}; }
    try { drillStats = Object.assign(drillStats, JSON.parse(localStorage.getItem(DRILL_KEY) || '{}') || {}); } catch (e) {}
  }
  function saveSRS() {
    try { localStorage.setItem(SRS_KEY, JSON.stringify(srs)); } catch (e) {}
  }
  function saveDrill() {
    try { localStorage.setItem(DRILL_KEY, JSON.stringify(drillStats)); } catch (e) {}
  }

  // ---------- Utility ----------
  const esc = s => (window.KB && window.KB.esc) ? window.KB.esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => (window.KB && window.KB.norm) ? window.KB.norm(s) : String(s || '').toLowerCase().trim();
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function speakNL(text, slow) {
    if (window.KB && window.KB.speak) window.KB.speak(text, slow);
  }
  function toast(msg) {
    if (window.KB && window.KB.toast) window.KB.toast(msg);
  }
  function getWords() { return (window.KB && window.KB.W) ? window.KB.W : []; }
  function getCats() { return (window.KB && window.KB.CATS) ? window.KB.CATS : {}; }
  function getFavs() {
    try {
      const arr = (window.KB && window.KB.store) ? window.KB.store.get('favs', []) : JSON.parse(localStorage.getItem('kb_favs') || '[]');
      return new Set(arr);
    } catch (e) { return new Set(); }
  }

  // ---------- Conjugation Bank (Regular & Irregular Essential Verbs) ----------
  const VERB_DRILLS = [
    { v: 'zijn', id: 'adalah / berada', t: 'kini', subj: 'ik', ans: 'ben', opts: ['ben', 'bent', 'is', 'zijn'], ex: 'Ik ben student in Amsterdam.', exId: 'Saya adalah mahasiswa di Amsterdam.' },
    { v: 'zijn', id: 'adalah / berada', t: 'kini', subj: 'jij', ans: 'bent', opts: ['ben', 'bent', 'is', 'zijn'], ex: 'Jij bent altijd op tijd.', exId: 'Kamu selalu tepat waktu.' },
    { v: 'zijn', id: 'adalah / berada', t: 'kini', subj: 'hij', ans: 'is', opts: ['ben', 'bent', 'is', 'zijn'], ex: 'Hij is vandaag ziek.', exId: 'Dia hari ini sakit.' },
    { v: 'zijn', id: 'adalah / berada', t: 'kini', subj: 'wij', ans: 'zijn', opts: ['ben', 'bent', 'is', 'zijn'], ex: 'Wij zijn erg blij.', exId: 'Kami sangat senang.' },
    { v: 'hebben', id: 'mempunyai', t: 'kini', subj: 'ik', ans: 'heb', opts: ['heb', 'hebt', 'heeft', 'hebben'], ex: 'Ik heb een nieuwe fiets.', exId: 'Saya punya sepeda baru.' },
    { v: 'hebben', id: 'mempunyai', t: 'kini', subj: 'jij', ans: 'hebt', opts: ['heb', 'hebt', 'heeft', 'hebben'], ex: 'Jij hebt veel geduld.', exId: 'Kamu punya banyak kesabaran.' },
    { v: 'hebben', id: 'mempunyai', t: 'kini', subj: 'zij (dia pr.)', ans: 'heeft', opts: ['heb', 'hebt', 'heeft', 'hebben'], ex: 'Zij heeft twee katten.', exId: 'Dia punya dua kucing.' },
    { v: 'gaan', id: 'pergi', t: 'kini', subj: 'ik', ans: 'ga', opts: ['ga', 'gaat', 'gaan', 'ging'], ex: 'Ik ga morgen naar Utrecht.', exId: 'Besok saya pergi ke Utrecht.' },
    { v: 'gaan', id: 'pergi', t: 'kini', subj: 'hij', ans: 'gaat', opts: ['ga', 'gaat', 'gaan', 'ging'], ex: 'Hij gaat met de trein.', exId: 'Dia pergi naik kereta.' },
    { v: 'komen', id: 'datang', t: 'kini', subj: 'ik', ans: 'kom', opts: ['kom', 'komt', 'komen', 'kwam'], ex: 'Ik kom uit Indonesië.', exId: 'Saya berasal dari Indonesia.' },
    { v: 'komen', id: 'datang', t: 'kini', subj: 'zij (dia pr.)', ans: 'komt', opts: ['kom', 'komt', 'komen', 'kwam'], ex: 'Zij komt om acht uur.', exId: 'Dia datang pukul delapan.' },
    { v: 'doen', id: 'melakukan', t: 'kini', subj: 'ik', ans: 'doe', opts: ['doe', 'doet', 'doen', 'deed'], ex: 'Ik doe mijn huiswerk.', exId: 'Saya mengerjakan PR saya.' },
    { v: 'doen', id: 'melakukan', t: 'kini', subj: 'hij', ans: 'doet', opts: ['doe', 'doet', 'doen', 'deed'], ex: 'Hij doet boodschappen.', exId: 'Dia sedang berbelanja.' },
    { v: 'kunnen', id: 'bisa / dapat', t: 'kini', subj: 'ik', ans: 'kan', opts: ['kan', 'kunt', 'kunnen', 'kon'], ex: 'Ik kan een beetje Nederlands spreken.', exId: 'Saya bisa berbicara sedikit bahasa Belanda.' },
    { v: 'kunnen', id: 'bisa / dapat', t: 'kini', subj: 'jij', ans: 'kunt', opts: ['kan', 'kunt', 'kunnen', 'kon'], ex: 'Jij kunt heel goed koken.', exId: 'Kamu bisa memasak dengan sangat baik.' },
    { v: 'willen', id: 'ingin / mau', t: 'kini', subj: 'hij', ans: 'wil', opts: ['wil', 'wilt', 'willen', 'wilde'], ex: 'Hij wil graag koffie drinken.', exId: 'Dia ingin minum kopi.' },
    { v: 'moeten', id: 'harus', t: 'kini', subj: 'ik', ans: 'moet', opts: ['moet', 'moeten', 'moest', 'mag'], ex: 'Ik moet vandaag vroeg werken.', exId: 'Hari ini saya harus bekerja pagi.' },
    { v: 'mogen', id: 'boleh', t: 'kini', subj: 'ik', ans: 'mag', opts: ['mag', 'mogen', 'mocht', 'moet'], ex: 'Mag ik een vraag stellen?', exId: 'Bolehkah saya mengajukan pertanyaan?' },
    { v: 'spreken', id: 'berbicara', t: 'kini', subj: 'ik', ans: 'spreek', opts: ['spreek', 'spreekt', 'spreken', 'sprak'], ex: 'Ik spreek Nederlands en Indonesisch.', exId: 'Saya berbicara bahasa Belanda dan Indonesia.' },
    { v: 'spreken', id: 'berbicara', t: 'kini', subj: 'hij', ans: 'spreekt', opts: ['spreek', 'spreekt', 'spreken', 'sprak'], ex: 'Hij spreekt heel duidelijk.', exId: 'Dia berbicara sangat jelas.' },
    { v: 'werken', id: 'bekerja', t: 'kini', subj: 'jij', ans: 'werkt', opts: ['werk', 'werkt', 'werken', 'werkte'], ex: 'Jij werkt bij een ziekenhuis.', exId: 'Kamu bekerja di rumah sakit.' },
    { v: 'wonen', id: 'tinggal', t: 'kini', subj: 'ik', ans: 'woon', opts: ['woon', 'woont', 'wonen', 'woonde'], ex: 'Ik woon nu in Rotterdam.', exId: 'Sekarang saya tinggal di Rotterdam.' },
    { v: 'lezen', id: 'membaca', t: 'kini', subj: 'ik', ans: 'lees', opts: ['lees', 'leest', 'lezen', 'las'], ex: 'Ik lees elke ochtend de krant.', exId: 'Setiap pagi saya membaca koran.' },
    { v: 'schrijven', id: 'menulis', t: 'kini', subj: 'ik', ans: 'schrijf', opts: ['schrijf', 'schrijft', 'schrijven', 'schreef'], ex: 'Ik schrijf een korte e-mail.', exId: 'Saya menulis email singkat.' },
    { v: 'eten', id: 'makan', t: 'kini', subj: 'wij', ans: 'eten', opts: ['eet', 'eten', 'at', 'gegeten'], ex: 'Wij eten vanavond stamppot.', exId: 'Malam ini kami makan stamppot.' },
    { v: 'drinken', id: 'minum', t: 'kini', subj: 'zij (dia pr.)', ans: 'drinkt', opts: ['drink', 'drinkt', 'drinken', 'dronk'], ex: 'Zij drinkt graag muntthee.', exId: 'Dia suka minum teh mint.' },
    { v: 'weten', id: 'mengetahui', t: 'kini', subj: 'ik', ans: 'weet', opts: ['weet', 'weten', 'wist', 'geweten'], ex: 'Ik weet het antwoord niet.', exId: 'Saya tidak tahu jawabannya.' },
    { v: 'blijven', id: 'tetap / tinggal', t: 'kini', subj: 'hij', ans: 'blijft', opts: ['blijf', 'blijft', 'blijven', 'bleef'], ex: 'Hij blijft thuis vandaag.', exId: 'Dia tetap di rumah hari ini.' },
    { v: 'werken', id: 'bekerja (Perfectum)', t: 'lampau', subj: 'ik heb ...', ans: 'gewerkt', opts: ['gewerkt', 'gewerkd', 'werkte', 'werken'], ex: 'Ik heb gisteren hard gewerkt.', exId: 'Kemarin saya telah bekerja keras.' },
    { v: 'wonen', id: 'tinggal (Perfectum)', t: 'lampau', subj: 'wij hebben ...', ans: 'gewoond', opts: ['gewoond', 'gewoont', 'woonden', 'wonen'], ex: 'Wij hebben lang in Delft gewoond.', exId: 'Kami sudah lama tinggal di Delft.' },
    { v: 'gaan', id: 'pergi (Perfectum)', t: 'lampau', subj: 'ik ben ...', ans: 'gegaan', opts: ['gegaan', 'gegaand', 'ging', 'gaan'], ex: 'Ik ben naar de markt gegaan.', exId: 'Saya sudah pergi ke pasar.' },
    { v: 'komen', id: 'datang (Perfectum)', t: 'lampau', subj: 'hij is ...', ans: 'gekomen', opts: ['gekomen', 'gekomt', 'kwam', 'komen'], ex: 'Hij is met de bus gekomen.', exId: 'Dia telah datang naik bus.' },
    { v: 'eten', id: 'makan (Perfectum)', t: 'lampau', subj: 'ik heb ...', ans: 'gegeten', opts: ['gegeten', 'geeten', 'at', 'eten'], ex: 'Ik heb lekker gegeten.', exId: 'Saya sudah makan dengan enak.' },
    { v: 'spreken', id: 'berbicara (Perfectum)', t: 'lampau', subj: 'zij heeft ...', ans: 'gesproken', opts: ['gesproken', 'gespreekt', 'sprak', 'spreken'], ex: 'Zij heeft met de arts gesproken.', exId: 'Dia sudah berbicara dengan dokter.' },
    { v: 'schrijven', id: 'menulis (Perfectum)', t: 'lampau', subj: 'ik heb ...', ans: 'geschreven', opts: ['geschreven', 'geschrijft', 'schreef', 'schrijven'], ex: 'Ik heb de brief geschreven.', exId: 'Saya sudah menulis surat itu.' },
    { v: 'lezen', id: 'membaca (Perfectum)', t: 'lampau', subj: 'wij hebben ...', ans: 'gelezen', opts: ['gelezen', 'geleest', 'lazen', 'lezen'], ex: 'Wij hebben het boek gelezen.', exId: 'Kami sudah membaca buku itu.' }
  ];

  // ---------- Sentence Order Bank (V2, Inversion, Bijzin, Modal) ----------
  const SENTENCE_DRILLS = [
    { nl: 'Morgen ga ik naar de markt.', id: 'Besok saya pergi ke pasar.', rule: 'Aturan V2 (Inversi): Jika keterangan waktu "Morgen" di depan, kata kerja "ga" wajib di posisi ke-2 sebelum subjek "ik".' },
    { nl: 'Ik woon al drie jaar in Nederland.', id: 'Saya sudah tinggal tiga tahun di Belanda.', rule: 'Kalimat berita normal: Subjek (Ik) + Kata kerja (woon) + Waktu (al drie jaar) + Tempat (in Nederland).' },
    { nl: 'Vandaag heb ik geen tijd.', id: 'Hari ini saya tidak punya waktu.', rule: 'Aturan V2 (Inversi): "Vandaag" di posisi 1 → kata kerja "heb" di posisi 2, lalu subjek "ik". Pakai "geen" sebelum kata benda tanpa artikel.' },
    { nl: 'Ik blijf thuis omdat ik ziek ben.', id: 'Saya tinggal di rumah karena saya sakit.', rule: 'Aturan Anak Kalimat (Bijzin): Setelah "omdat", kata kerja terkonjugasi ("ben") pindah ke paling akhir kalimat!' },
    { nl: 'Kun je iets langzamer spreken?', id: 'Bisakah kamu berbicara sedikit lebih pelan?', rule: 'Kalimat tanya ya/tidak: Kata kerja modal ("Kun") di depan, kata kerja infinitif ("spreken") di paling akhir.' },
    { nl: 'Ik wil graag een kopje koffie bestellen.', id: 'Saya ingin memesan secangkir kopi.', rule: 'Kata kerja modal ("wil") di posisi ke-2, sedangkan kata kerja utama ("bestellen") selalu ditaruh di paling akhir.' },
    { nl: 'Gisteren hebben wij heerlijk gegeten.', id: 'Kemarin kami telah makan dengan lezat.', rule: 'Perfectum + Inversi: "Gisteren" (1) + "hebben" (2) + subjek "wij" (3) + partisip "gegeten" di akhir.' },
    { nl: 'Zij zegt dat zij morgen niet kan komen.', id: 'Dia berkata bahwa besok dia tidak bisa datang.', rule: 'Setelah kata sambung "dat", semua kata kerja ("kan komen") pindah ke akhir anak kalimat.' },
    { nl: 'Op maandag werk ik altijd op kantoor.', id: 'Pada hari Senin saya selalu bekerja di kantor.', rule: 'Inversi V2: "Op maandag" (1) + "werk" (2) + "ik" (3).' },
    { nl: 'Heb jij de nieuwe film al gezien?', id: 'Apakah kamu sudah menonton film baru itu?', rule: 'Pertanyaan Perfectum: Kata kerja bantu "Heb" di posisi 1, partisip "gezien" di paling akhir.' },
    { nl: 'Wij fietsen elke dag naar het station.', id: 'Kami bersepeda setiap hari ke stasiun.', rule: 'Urutan Time-Manner-Place (TMP): Keterangan waktu ("elke dag") mendahului tempat ("naar het station").' },
    { nl: 'Als het regent neem ik de bus.', id: 'Jika hujan, saya naik bus.', rule: 'Jika anak kalimat ("Als het regent") di depan, induk kalimat langsung dimulai kata kerja ("neem ik").' },
    { nl: 'Ik moet mijn afspraak helaas verzetten.', id: 'Saya sayangnya harus menjadwal ulang janji saya.', rule: 'Kata kerja modal "moet" di posisi 2, infinitif "verzetten" di akhir kalimat.' },
    { nl: 'Waarom leer jij de Nederlandse taal?', id: 'Mengapa kamu belajar bahasa Belanda?', rule: 'Kalimat tanya dengan kata tanya (Waarom): Kata tanya (1) + Kata kerja (2) + Subjek (3).' },
    { nl: 'Na het werk ga ik even sporten.', id: 'Setelah bekerja saya pergi berolahraga sebentar.', rule: 'Inversi V2: "Na het werk" (1) + "ga" (2) + "ik" (3), infinitif "sporten" di akhir.' },
    { nl: 'Ik hoop dat alles goed met je gaat.', id: 'Saya harap semuanya baik-baik saja denganmu.', rule: 'Setelah "dat", kata kerja "gaat" berpindah ke akhir kalimat.' }
  ];

  // ---------- Dutch Article Gender Rule Hint ----------
  function getArticleRuleHint(wordObj) {
    const nl = wordObj.nl;
    const isHet = nl.startsWith('het ');
    const bare = nl.replace(/^(de|het)\s+/i, '').toLowerCase();
    if (/(?:tje|pje|kje|etje|je)$/.test(bare) && isHet) {
      return 'Aturan: Kata pengecil (verkleinwoord) berakhiran -je/-tje/-pje SELALU memakai "het".';
    }
    if (/(ing|heid|teit|tie|sie|iek|uur|ij|nis|schap|de|te)$/.test(bare) && !isHet) {
      return 'Aturan: Kata benda berakhiran -ing, -heid, -teit, -tie, -ij, -nis umumnya memakai "de".';
    }
    if (/^(be|ge|ver|ont)/.test(bare) && isHet) {
      return 'Aturan: Banyak kata benda berawalan be-/ge-/ver-/ont- (tanpa akhiran -ing) memakai "het".';
    }
    if (/(isme|ment|sel|um)$/.test(bare) && isHet) {
      return 'Aturan: Kata benda berakhiran -isme, -ment, -sel, -um umumnya memakai "het".';
    }
    if (wordObj.cat === 'orang' && !isHet) {
      return 'Aturan: Hampir semua profesi dan sebutan orang (kecuali het kind/het meisje) memakai "de".';
    }
    return isHet
      ? 'Tips: Sekitar 25% kata benda Belanda memakai "het" — hafalkan selalu bersama artikelnya ("' + nl + '").'
      : 'Tips: Sekitar 75% kata benda Belanda memakai "de" (dan semua bentuk jamak selalu "de").';
  }

  // ---------- Main State ----------
  const state = {
    mode: 'flashcard', // flashcard | artikel | konjugasi | susun | dengar
    // Flashcard state
    fcFilter: 'all',
    fcDir: 'nl2id', // nl2id | id2nl
    fcAutoAudio: true,
    fcQueue: [],
    fcIdx: 0,
    fcFlipped: false,
    // Drill state
    drillRound: [],
    drillIdx: 0,
    drillScore: 0,
    drillAnswered: false,
    drillLastOk: false,
    drillPicked: null,
    // Susun state
    susunTokens: [],
    susunBuilt: []
  };

  let rootEl = null;

  function buildFlashcardQueue() {
    const W = getWords();
    const favs = getFavs();
    let pool = [];
    if (state.fcFilter === 'all') {
      pool = W.slice();
    } else if (state.fcFilter === 'unmastered') {
      pool = W.filter(w => srs[w.nl] !== 3);
    } else if (state.fcFilter === 'review') {
      pool = W.filter(w => srs[w.nl] === 1 || srs[w.nl] === 2);
      if (!pool.length) pool = W.slice(0, 120);
    } else if (state.fcFilter === 'fav') {
      pool = W.filter(w => favs.has(w.i) || favs.has(w.nl));
    } else if (state.fcFilter === 'dehet') {
      pool = W.filter(w => /^(de|het)\s+/i.test(w.nl));
    } else {
      pool = W.filter(w => w.cat === state.fcFilter);
    }
    // Prioritize words needing review (1), then unsure (2), then unseen (0), then mastered (3)
    const p1 = shuffle(pool.filter(w => srs[w.nl] === 1));
    const p2 = shuffle(pool.filter(w => srs[w.nl] === 2));
    const p0 = shuffle(pool.filter(w => !srs[w.nl]));
    const p3 = shuffle(pool.filter(w => srs[w.nl] === 3));
    state.fcQueue = p1.concat(p2, p0, p3).slice(0, 120);
    state.fcIdx = 0;
    state.fcFlipped = false;
  }

  function startDrill(mode) {
    state.mode = mode;
    state.drillIdx = 0;
    state.drillScore = 0;
    state.drillAnswered = false;
    state.drillPicked = null;
    const W = getWords();

    if (mode === 'artikel') {
      const nouns = W.filter(w => /^(de|het)\s+\S+$/i.test(w.nl));
      const dePool = shuffle(nouns.filter(w => w.nl.startsWith('de '))).slice(0, 6);
      const hetPool = shuffle(nouns.filter(w => w.nl.startsWith('het '))).slice(0, 6);
      state.drillRound = shuffle(dePool.concat(hetPool));
    } else if (mode === 'konjugasi') {
      state.drillRound = shuffle(VERB_DRILLS).slice(0, 10);
    } else if (mode === 'susun') {
      state.drillRound = shuffle(SENTENCE_DRILLS).slice(0, 8);
      prepSusunItem();
    } else if (mode === 'dengar') {
      const pool = shuffle(W.filter(w => w.nl.length <= 28)).slice(0, 10);
      state.drillRound = pool.map(w => {
        const distractors = shuffle(W.filter(x => x.nl !== w.nl && x.id !== w.id)).slice(0, 3);
        return {
          word: w,
          opts: shuffle([w].concat(distractors))
        };
      });
    }
    render();
    if (mode === 'dengar' && state.drillRound[0]) {
      setTimeout(() => speakNL(state.drillRound[0].word.nl, false), 220);
    }
  }

  function prepSusunItem() {
    const item = state.drillRound[state.drillIdx];
    if (!item) return;
    const words = item.nl.replace(/[.?]/g, '').split(/\s+/);
    state.susunTokens = shuffle(words.map((t, i) => ({ id: i, text: t, used: false })));
    state.susunBuilt = [];
  }

  function getSRSCounts() {
    let mastered = 0, unsure = 0, again = 0;
    for (const k in srs) {
      if (srs[k] === 3) mastered++;
      else if (srs[k] === 2) unsure++;
      else if (srs[k] === 1) again++;
    }
    return { mastered, unsure, again };
  }

  function renderNav() {
    const tabs = [
      { id: 'flashcard', icon: '🃏', label: 'Flashcard SRS' },
      { id: 'artikel', icon: '🏷️', label: 'de vs het' },
      { id: 'konjugasi', icon: '⚙️', label: 'Konjugasi' },
      { id: 'susun', icon: '🧩', label: 'Susun Kalimat' },
      { id: 'dengar', icon: '🎧', label: 'Dengar Cepat' }
    ];
    return `<div class="lat-tabs">${tabs.map(t =>
      `<button class="lat-tab${state.mode === t.id ? ' on' : ''}" data-lat-mode="${t.id}"><span>${t.icon}</span> ${t.label}</button>`
    ).join('')}</div>`;
  }

  function renderFlashcard() {
    const counts = getSRSCounts();
    const W = getWords();
    const CATS = getCats();
    const catOpts = Object.keys(CATS).map(k => `<option value="${esc(k)}"${state.fcFilter === k ? ' selected' : ''}>${esc(typeof CATS[k] === 'string' ? CATS[k] : CATS[k][0])}</option>`).join('');

    const cur = state.fcQueue[state.fcIdx];
    let cardHtml = '';

    if (!cur) {
      cardHtml = `
        <div class="lat-empty">
          <div style="font-size:36px">🎉</div>
          <h3>Semua kartu di dek ini selesai!</h3>
          <p class="lat-muted">Kamu bisa mengacak ulang dek atau memilih kategori lain dari ${W.length.toLocaleString('id-ID')} kosakata.</p>
          <button class="btn pri" id="fcReshuffle">🔀 Acak Kartu Baru</button>
        </div>`;
    } else {
      const art = cur.nl.startsWith('de ') ? 'de' : (cur.nl.startsWith('het ') ? 'het' : '');
      const status = srs[cur.nl] || 0;
      const statusBadge = status === 3 ? '<span class="fc-stat ok">🟢 Hafal</span>' :
        status === 2 ? '<span class="fc-stat warn">🟡 Ragu</span>' :
        status === 1 ? '<span class="fc-stat err">🔴 Ulangi</span>' :
        '<span class="fc-stat">✨ Baru</span>';

      const phHTML = (window.DutchAudio && window.DutchAudio.formatPhoneticHTML)
        ? window.DutchAudio.formatPhoneticHTML(cur.ph)
        : esc(cur.ph);
      const ipa = (window.DutchAudio && window.DutchAudio.approxDutchIPA)
        ? window.DutchAudio.approxDutchIPA(cur.nl)
        : '';
      const tips = (window.DutchAudio && window.DutchAudio.analyzeDutchWord)
        ? window.DutchAudio.analyzeDutchWord(cur.nl).slice(0, 2)
        : [];

      const frontMain = state.fcDir === 'nl2id'
        ? `<div class="fc-word">${esc(cur.nl)}</div>
           ${art ? `<span class="badge ${art}" style="margin-top:8px">Artikel ${art}</span>` : ''}
           <div class="fc-audio-row">
             <button class="btn pri sm" data-fc-say="${esc(cur.nl)}" data-slow="0">🔊 Dengar Asli</button>
             <button class="btn sm" data-fc-say="${esc(cur.nl)}" data-slow="1">🐢 Pelan</button>
           </div>`
        : `<div class="fc-word">${esc(cur.id)}</div>
           <div class="fc-hint-sub">Coba ingat kata Belandanya + artikel de/het!</div>`;

      const backMain = `
        <div class="fc-back-head">
          <div class="fc-word-sm">${esc(cur.nl)}</div>
          <div class="fc-meaning">${esc(cur.id)}</div>
        </div>
        <div class="fc-ph-box">
          <div><span class="fc-lbl">Cara baca:</span> <span class="ph">${phHTML}</span></div>
          ${ipa ? `<div class="fc-ipa">IPA: /${esc(ipa)}/</div>` : ''}
          ${tips.length ? `<div class="fc-tips">${tips.map(t => `<span class="fc-tip-pill">${esc(t.tag)} · ${esc(t.short)}</span>`).join('')}</div>` : ''}
        </div>
        ${(cur.exNl || cur.ex) ? `<div class="fc-ex-box">
          <div class="fc-ex-nl">${esc(cur.exNl || cur.ex)}</div>
          <div class="fc-ex-id">${esc(cur.exId || '')}</div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn sm" data-fc-say="${esc(cur.exNl || cur.ex)}" data-slow="0">🔊 Dengar Kalimat</button>
            <button class="btn sm" data-fc-say="${esc(cur.exNl || cur.ex)}" data-slow="1">🐢 Pelan</button>
          </div>
        </div>` : ''}
        <div class="fc-audio-row" style="margin-top:10px">
          <button class="btn sm" data-fc-say="${esc(cur.nl)}" data-slow="0">🔊 Kata</button>
          <button class="btn sm" data-fc-say="${esc(cur.nl)}" data-slow="1">🐢 Pelan</button>
        </div>`;

      cardHtml = `
        <div class="fc-progress-row">
          <span>Kartu <b>${state.fcIdx + 1}</b> / ${state.fcQueue.length}</span>
          ${statusBadge}
        </div>
        <div class="fc-stage">
          <div class="fc-card${state.fcFlipped ? ' flipped' : ''}" id="fcCard" role="button" tabindex="0" aria-label="Ketuk untuk membalik kartu">
            <div class="fc-face fc-front">
              <div class="fc-face-tag">${state.fcDir === 'nl2id' ? 'BAHASA BELANDA (NL)' : 'BAHASA INDONESIA (ID)'} · Ketuk untuk balik</div>
              ${frontMain}
            </div>
            <div class="fc-face fc-back">
              <div class="fc-face-tag">📖 JAWABAN & PELAFALAN · Ketuk untuk balik</div>
              ${backMain}
            </div>
          </div>
        </div>
        ${state.fcFlipped ? `
          <div class="fc-rate-bar">
            <button class="fc-rate r1" data-fc-rate="1">🔴 Ulangi Lagi<small>Muncul segera</small></button>
            <button class="fc-rate r2" data-fc-rate="2">🟡 Agak Ragu<small>Latih lagi nanti</small></button>
            <button class="fc-rate r3" data-fc-rate="3">🟢 Sudah Hafal<small>Tandai dikuasai</small></button>
          </div>
        ` : `
          <div style="text-align:center;margin-top:14px">
            <button class="btn pri" id="fcFlipBtn" style="min-width:210px">🔄 Balik Kartu & Lihat Arti</button>
          </div>
        `}`;
    }

    return `
      <div class="lat-panel">
        <div class="fc-stats-strip">
          <div class="fc-stat-card"><b>${counts.mastered}</b><span>🟢 Sudah Hafal</span></div>
          <div class="fc-stat-card"><b>${counts.unsure}</b><span>🟡 Agak Ragu</span></div>
          <div class="fc-stat-card"><b>${counts.again}</b><span>🔴 Perlu Ulang</span></div>
          <div class="fc-stat-card"><b>${drillStats.fcReviewed}</b><span>📚 Total Review</span></div>
        </div>
        <div class="fc-controls">
          <select id="fcFilterSel" class="lat-sel" aria-label="Filter dek flashcard">
            <option value="all"${state.fcFilter === 'all' ? ' selected' : ''}>🌍 Semua Kosakata (${W.length.toLocaleString('id-ID')})</option>
            <option value="unmastered"${state.fcFilter === 'unmastered' ? ' selected' : ''}>🎯 Belum Hafal</option>
            <option value="review"${state.fcFilter === 'review' ? ' selected' : ''}>🔁 Perlu Diulang (${counts.again + counts.unsure})</option>
            <option value="fav"${state.fcFilter === 'fav' ? ' selected' : ''}>★ Hanya Favorit</option>
            <option value="dehet"${state.fcFilter === 'dehet' ? ' selected' : ''}>🏷️ Kata Benda de / het</option>
            ${catOpts}
          </select>
          <button class="btn sm" id="fcDirBtn">${state.fcDir === 'nl2id' ? 'NL → ID' : 'ID → NL'}</button>
          <button class="btn sm${state.fcAutoAudio ? ' pri' : ''}" id="fcAutoBtn">${state.fcAutoAudio ? '🔊 Audio Auto: ON' : '🔇 Audio Auto: OFF'}</button>
          <button class="btn sm" id="fcNewDeck">🔀 Dek Baru</button>
        </div>
        ${cardHtml}
      </div>`;
  }

  function renderDrillDone(title, icon) {
    const total = state.drillRound.length || 1;
    const pct = Math.round((state.drillScore / total) * 100);
    const bramDone = (window.BramMascot && window.BramMascot.svg) ? window.BramMascot.svg(pct >= 60 ? 'cheer' : 'think', 92) : '';
    return `
      <div class="lat-panel lat-done">
        <div style="display:flex;justify-content:center;margin-bottom:6px">${bramDone}</div>
        <h3>${esc(title)} Selesai</h3>
        <div class="lat-done-score">${state.drillScore} / ${total} <span>(${pct}%)</span></div>
        <p class="lat-muted">${pct >= 80 ? 'Hebat sekali! Pemahaman bahasa Belandamu makin tajam.' : 'Bagus! Ulangi lagi ronde baru untuk semakin hafal (tanpa batas nyawa).'}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">
          <button class="btn pri" data-lat-restart="${state.mode}">🔁 Latihan Ronde Baru</button>
          <button class="btn" data-lat-mode="flashcard">🃏 Kembali ke Flashcard</button>
        </div>
      </div>`;
  }

  function renderArtikel() {
    if (state.drillIdx >= state.drillRound.length) return renderDrillDone('Latihan Artikel de vs het', '🏷️');
    const w = state.drillRound[state.drillIdx];
    const correct = w.nl.startsWith('het ') ? 'het' : 'de';
    const bare = w.nl.replace(/^(de|het)\s+/i, '');
    const hint = getArticleRuleHint(w);
    return `
      <div class="lat-panel">
        <div class="lat-head-row">
          <div><b>🏷️ Latihan Artikel de vs het</b><div class="lat-muted">Soal ${state.drillIdx + 1} dari ${state.drillRound.length} · Skor: ${state.drillScore}</div></div>
          <button class="btn sm" data-lat-restart="artikel">🔀 Acak Ulang</button>
        </div>
        <div class="lat-qbox">
          <div class="lat-qsub">Pilih artikel yang tepat untuk kata benda ini:</div>
          <div class="lat-qword">${state.drillAnswered ? `<span class="badge ${correct}" style="font-size:16px;margin-right:8px">${correct}</span>` : '<span class="lat-blank">___</span> '}${esc(bare)}</div>
          <div class="lat-qmeaning">Arti: <b>${esc(w.id)}</b></div>
          ${state.drillAnswered ? `<div style="margin-top:10px"><button class="btn sm" data-fc-say="${esc(w.nl)}" data-slow="0">🔊 Dengar "${esc(w.nl)}"</button></div>` : ''}
        </div>
        <div class="lat-art-grid">
          <button class="lat-choice${state.drillAnswered ? (correct === 'de' ? ' ok' : (state.drillPicked === 'de' ? ' err' : '')) : ''}" data-art-pick="de" ${state.drillAnswered ? 'disabled' : ''}>
            <span class="badge de">de</span> <b>de ${esc(bare)}</b>
          </button>
          <button class="lat-choice${state.drillAnswered ? (correct === 'het' ? ' ok' : (state.drillPicked === 'het' ? ' err' : '')) : ''}" data-art-pick="het" ${state.drillAnswered ? 'disabled' : ''}>
            <span class="badge het">het</span> <b>het ${esc(bare)}</b>
          </button>
        </div>
        ${state.drillAnswered ? `
          <div class="lat-fb ${state.drillLastOk ? 'ok' : 'err'}">
            <b>${state.drillLastOk ? '✅ Tepat sekali!' : '❌ Kurang tepat — yang benar: ' + esc(w.nl)}</b>
            <p>${esc(hint)}</p>
            <button class="btn pri" id="latNextBtn">Lanjut Soal Berikutnya →</button>
          </div>` : ''}
      </div>`;
  }

  function renderKonjugasi() {
    if (state.drillIdx >= state.drillRound.length) return renderDrillDone('Latihan Konjugasi Kata Kerja', '⚙️');
    const q = state.drillRound[state.drillIdx];
    return `
      <div class="lat-panel">
        <div class="lat-head-row">
          <div><b>⚙️ Latihan Konjugasi Kata Kerja</b><div class="lat-muted">Soal ${state.drillIdx + 1} dari ${state.drillRound.length} · Skor: ${state.drillScore}</div></div>
          <button class="btn sm" data-lat-restart="konjugasi">🔀 Acak Ulang</button>
        </div>
        <div class="lat-qbox">
          <span class="lat-pill">${q.t === 'kini' ? 'Tegenwoordige tijd (Sekarang)' : 'Perfectum (Lampau)'}</span>
          <div class="lat-qsub" style="margin-top:8px">Kata kerja dasar: <b>${esc(q.v)}</b> (${esc(q.id)})</div>
          <div class="lat-qword">${esc(q.subj)} <span class="lat-blank">${state.drillAnswered ? esc(q.ans) : '______'}</span></div>
        </div>
        <div class="lat-opt-grid">
          ${q.opts.map(o => `
            <button class="lat-choice${state.drillAnswered ? (o === q.ans ? ' ok' : (state.drillPicked === o ? ' err' : '')) : ''}" data-konj-pick="${esc(o)}" ${state.drillAnswered ? 'disabled' : ''}>
              <b>${esc(o)}</b>
            </button>`).join('')}
        </div>
        ${state.drillAnswered ? `
          <div class="lat-fb ${state.drillLastOk ? 'ok' : 'err'}">
            <b>${state.drillLastOk ? '✅ Benar!' : '❌ Jawaban benar: ' + esc(q.ans)}</b>
            <div style="margin:8px 0">
              <div><b>Contoh:</b> ${esc(q.ex)}</div>
              <div class="lat-muted">${esc(q.exId)}</div>
              <button class="btn sm" style="margin-top:6px" data-fc-say="${esc(q.ex)}" data-slow="0">🔊 Dengar Contoh</button>
            </div>
            <button class="btn pri" id="latNextBtn">Lanjut →</button>
          </div>` : ''}
      </div>`;
  }

  function renderSusun() {
    if (state.drillIdx >= state.drillRound.length) return renderDrillDone('Latihan Susun Kalimat (V2 & Bijzin)', '🧩');
    const q = state.drillRound[state.drillIdx];
    return `
      <div class="lat-panel">
        <div class="lat-head-row">
          <div><b>🧩 Susun Kalimat Belanda (V2 & Anak Kalimat)</b><div class="lat-muted">Soal ${state.drillIdx + 1} dari ${state.drillRound.length} · Skor: ${state.drillScore}</div></div>
          <button class="btn sm" data-lat-restart="susun">🔀 Acak Ulang</button>
        </div>
        <div class="lat-qbox">
          <div class="lat-qsub">Terjemahkan & susun urutan kata yang benar:</div>
          <div class="lat-qword" style="font-size:20px">🇮🇩 "${esc(q.id)}"</div>
        </div>
        <div class="susun-drop" id="susunDrop">
          ${state.susunBuilt.length
            ? state.susunBuilt.map((tok, i) => `<button class="susun-chip placed" data-susun-rm="${i}" ${state.drillAnswered ? 'disabled' : ''}>${esc(tok.text)}</button>`).join('')
            : '<span class="lat-muted">Ketuk kata-kata di bawah ini untuk menyusun kalimat...</span>'}
        </div>
        <div class="susun-bank">
          ${state.susunTokens.map(tok => `<button class="susun-chip${tok.used ? ' used' : ''}" data-susun-add="${tok.id}" ${(tok.used || state.drillAnswered) ? 'disabled' : ''}>${esc(tok.text)}</button>`).join('')}
        </div>
        ${!state.drillAnswered ? `
          <div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">
            <button class="btn" id="susunClearBtn">↺ Hapus</button>
            <button class="btn pri" id="susunCheckBtn" ${state.susunBuilt.length ? '' : 'disabled'}>✓ Periksa Susunan</button>
          </div>` : `
          <div class="lat-fb ${state.drillLastOk ? 'ok' : 'err'}">
            <b>${state.drillLastOk ? '✅ Susunan tepat sempurna!' : '❌ Susunan yang benar: ' + esc(q.nl)}</b>
            <p>${esc(q.rule)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button class="btn sm" data-fc-say="${esc(q.nl)}" data-slow="0">🔊 Dengar Kalimat</button>
              <button class="btn sm" data-fc-say="${esc(q.nl)}" data-slow="1">🐢 Pelan</button>
              <button class="btn pri" id="latNextBtn">Lanjut →</button>
            </div>
          </div>`}
      </div>`;
  }

  function renderDengar() {
    if (state.drillIdx >= state.drillRound.length) return renderDrillDone('Latihan Dengar Cepat (Listening)', '🎧');
    const q = state.drillRound[state.drillIdx];
    const target = q.word;
    return `
      <div class="lat-panel">
        <div class="lat-head-row">
          <div><b>🎧 Latihan Dengar Cepat (Audio Belanda Asli)</b><div class="lat-muted">Soal ${state.drillIdx + 1} dari ${state.drillRound.length} · Skor: ${state.drillScore}</div></div>
          <button class="btn sm" data-lat-restart="dengar">🔀 Acak Ulang</button>
        </div>
        <div class="lat-qbox">
          <div class="lat-qsub">Dengarkan audio Belanda berikut lalu pilih arti yang tepat:</div>
          <div style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap">
            <button class="btn pri" data-fc-say="${esc(target.nl)}" data-slow="0">🔊 Putar Audio</button>
            <button class="btn" data-fc-say="${esc(target.nl)}" data-slow="1">🐢 Putar Pelan</button>
          </div>
          ${state.drillAnswered ? `<div style="margin-top:12px;font-size:20px;font-weight:800;color:var(--accent)">${esc(target.nl)} <span class="ph" style="font-size:13px;font-weight:500">(${esc(target.ph)})</span></div>` : ''}
        </div>
        <div class="lat-opt-grid">
          ${q.opts.map(o => `
            <button class="lat-choice${state.drillAnswered ? (o.nl === target.nl ? ' ok' : (state.drillPicked === o.nl ? ' err' : '')) : ''}" data-dengar-pick="${esc(o.nl)}" ${state.drillAnswered ? 'disabled' : ''}>
              <b>${esc(o.id)}</b>
              ${state.drillAnswered ? `<small style="display:block;color:var(--ink2);margin-top:2px">${esc(o.nl)}</small>` : ''}
            </button>`).join('')}
        </div>
        ${state.drillAnswered ? `
          <div class="lat-fb ${state.drillLastOk ? 'ok' : 'err'}">
            <b>${state.drillLastOk ? '✅ Tepat sekali!' : '❌ Yang diucapkan adalah: ' + esc(target.nl) + ' (' + esc(target.id) + ')'}</b>
            <div style="margin-top:8px"><button class="btn pri" id="latNextBtn">Lanjut →</button></div>
          </div>` : ''}
      </div>`;
  }

  function render() {
    if (!rootEl) return;
    let body = '';
    if (state.mode === 'flashcard') body = renderFlashcard();
    else if (state.mode === 'artikel') body = renderArtikel();
    else if (state.mode === 'konjugasi') body = renderKonjugasi();
    else if (state.mode === 'susun') body = renderSusun();
    else if (state.mode === 'dengar') body = renderDengar();

    rootEl.innerHTML = renderNav() + body;
    bindEvents();
  }

  function bindEvents() {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-lat-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.getAttribute('data-lat-mode');
        if (m === 'flashcard') {
          state.mode = 'flashcard';
          if (!state.fcQueue.length) buildFlashcardQueue();
          render();
        } else {
          startDrill(m);
        }
      });
    });

    rootEl.querySelectorAll('[data-lat-restart]').forEach(btn => {
      btn.addEventListener('click', () => startDrill(btn.getAttribute('data-lat-restart')));
    });

    rootEl.querySelectorAll('[data-fc-say]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        speakNL(btn.getAttribute('data-fc-say'), btn.getAttribute('data-slow') === '1');
      });
    });

    // Flashcard events
    const fcSel = rootEl.querySelector('#fcFilterSel');
    if (fcSel) fcSel.addEventListener('change', () => {
      state.fcFilter = fcSel.value;
      buildFlashcardQueue();
      render();
    });
    const fcDirBtn = rootEl.querySelector('#fcDirBtn');
    if (fcDirBtn) fcDirBtn.addEventListener('click', () => {
      state.fcDir = state.fcDir === 'nl2id' ? 'id2nl' : 'nl2id';
      state.fcFlipped = false;
      render();
    });
    const fcAutoBtn = rootEl.querySelector('#fcAutoBtn');
    if (fcAutoBtn) fcAutoBtn.addEventListener('click', () => {
      state.fcAutoAudio = !state.fcAutoAudio;
      render();
    });
    const fcNewDeck = rootEl.querySelector('#fcNewDeck') || rootEl.querySelector('#fcReshuffle');
    if (fcNewDeck) fcNewDeck.addEventListener('click', () => {
      buildFlashcardQueue();
      render();
      toast('Dek flashcard baru diacak!');
    });
    const fcCard = rootEl.querySelector('#fcCard');
    const fcFlipBtn = rootEl.querySelector('#fcFlipBtn');
    const doFlip = () => {
      state.fcFlipped = !state.fcFlipped;
      render();
      const cur = state.fcQueue[state.fcIdx];
      if (state.fcFlipped && state.fcAutoAudio && cur) {
        speakNL(cur.nl, false);
      }
    };
    if (fcCard) {
      fcCard.addEventListener('click', doFlip);
      fcCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doFlip(); } });
    }
    if (fcFlipBtn) fcFlipBtn.addEventListener('click', doFlip);

    rootEl.querySelectorAll('[data-fc-rate]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cur = state.fcQueue[state.fcIdx];
        if (!cur) return;
        const val = Number(btn.getAttribute('data-fc-rate'));
        srs[cur.nl] = val;
        drillStats.fcReviewed++;
        saveSRS();
        saveDrill();
        if (val === 1 && state.fcQueue.length > state.fcIdx + 3) {
          // Re-queue 3 cards later for immediate reinforcement
          state.fcQueue.splice(state.fcIdx + 4, 0, cur);
        }
        state.fcIdx++;
        state.fcFlipped = false;
        render();
        const nxt = state.fcQueue[state.fcIdx];
        if (nxt && state.fcAutoAudio && state.fcDir === 'nl2id') {
          setTimeout(() => speakNL(nxt.nl, false), 150);
        }
      });
    });

    // Artikel pick
    rootEl.querySelectorAll('[data-art-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const w = state.drillRound[state.drillIdx];
        const pick = btn.getAttribute('data-art-pick');
        const correct = w.nl.startsWith('het ') ? 'het' : 'de';
        state.drillPicked = pick;
        state.drillAnswered = true;
        state.drillLastOk = pick === correct;
        if (state.drillLastOk) { state.drillScore++; drillStats.artikelOk++; saveDrill(); }
        render();
        speakNL(w.nl, false);
      });
    });

    // Konjugasi pick
    rootEl.querySelectorAll('[data-konj-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = state.drillRound[state.drillIdx];
        const pick = btn.getAttribute('data-konj-pick');
        state.drillPicked = pick;
        state.drillAnswered = true;
        state.drillLastOk = pick === q.ans;
        if (state.drillLastOk) { state.drillScore++; drillStats.konjOk++; saveDrill(); }
        render();
        speakNL(q.ex, false);
      });
    });

    // Susun kalimat
    rootEl.querySelectorAll('[data-susun-add]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-susun-add'));
        const tok = state.susunTokens.find(t => t.id === id);
        if (tok && !tok.used) {
          tok.used = true;
          state.susunBuilt.push(tok);
          render();
        }
      });
    });
    rootEl.querySelectorAll('[data-susun-rm]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-susun-rm'));
        const removed = state.susunBuilt.splice(i, 1)[0];
        if (removed) removed.used = false;
        render();
      });
    });
    const susunClear = rootEl.querySelector('#susunClearBtn');
    if (susunClear) susunClear.addEventListener('click', () => {
      state.susunBuilt = [];
      state.susunTokens.forEach(t => { t.used = false; });
      render();
    });
    const susunCheck = rootEl.querySelector('#susunCheckBtn');
    if (susunCheck) susunCheck.addEventListener('click', () => {
      const q = state.drillRound[state.drillIdx];
      const userStr = norm(state.susunBuilt.map(t => t.text).join(' '));
      const targetStr = norm(q.nl);
      state.drillAnswered = true;
      state.drillLastOk = userStr === targetStr;
      if (state.drillLastOk) { state.drillScore++; drillStats.susunOk++; saveDrill(); }
      render();
      speakNL(q.nl, false);
    });

    // Dengar pick
    rootEl.querySelectorAll('[data-dengar-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = state.drillRound[state.drillIdx];
        const pick = btn.getAttribute('data-dengar-pick');
        state.drillPicked = pick;
        state.drillAnswered = true;
        state.drillLastOk = pick === q.word.nl;
        if (state.drillLastOk) { state.drillScore++; drillStats.dengarOk++; saveDrill(); }
        render();
      });
    });

    // Next button
    const nextBtn = rootEl.querySelector('#latNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => {
      state.drillIdx++;
      state.drillAnswered = false;
      state.drillPicked = null;
      if (state.mode === 'susun') prepSusunItem();
      render();
      if (state.mode === 'dengar' && state.drillRound[state.drillIdx]) {
        setTimeout(() => speakNL(state.drillRound[state.drillIdx].word.nl, false), 200);
      }
    });
  }

  function init() {
    rootEl = document.getElementById('latihanMount');
    if (!rootEl) return;
    loadState();
    if (!state.fcQueue.length) buildFlashcardQueue();
    render();
  }

  window.LatihanApp = { init, render };
})();
