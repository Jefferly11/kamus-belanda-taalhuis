// =========================================================================
// MASCOT.JS — Bram si Grutto (Interaktif ala BandBuddy!)
// Maskot Resmi Taalhuis NL-ID:
//   1. Burung Grutto: burung nasional resmi Belanda yang hidup di polder.
//   2. Penjelajah dua dunia: migrasi jauh melambangkan pelajar Indonesia
//      yang menjembatani Indonesia & Belanda lewat bahasa.
//   3. Syal Oranye: keberanian berbicara & kehangatan (gezelligheid).
//   4. Pin Bunga Tulip: pertumbuhan kosakata dari 1 kata ke 15.000+ kata.
//   5. Teman tanpa stres: tidak ada nyawa/hearts, salah itu wajar.
// =========================================================================
(function () {
  'use strict';

  const STATE = {
    cool: false,
    moodScore: 88,
    pets: 0,
    tempMood: null
  };

  const REACTIONS = [
    ['🌷', 'Hoi! Santai saja, sedikit demi sedikit pasti lancar bahasa Belanda!'],
    ['♥', 'Makasih sudah elus Bram! Semangat terus belajar hari ini!'],
    ['✨', 'Tips Bram: Ucapkan kalimat contoh keras-keras biar mulut terbiasa bunyi g, ui, dan eu!'],
    ['♪', 'Dengarkan pelafalan Belanda dengan tombol Putar & Pelan setiap hari!'],
    ['★', 'Salah itu wajar! Tidak ada nyawa di sini, ulangi saja sampai paham!']
  ];
  let reactIdx = 0;

  function playChirp(kind) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!window._bramAC) window._bramAC = new AC();
      const ctx = window._bramAC, now = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      if (kind === 'tulip') {
        o.frequency.setValueAtTime(420, now);
        o.frequency.exponentialRampToValueAtTime(820, now + 0.16);
      } else if (kind === 'cool') {
        o.frequency.setValueAtTime(520, now);
        o.frequency.exponentialRampToValueAtTime(680, now + 0.14);
      } else {
        o.frequency.setValueAtTime(500, now);
        o.frequency.exponentialRampToValueAtTime(660, now + 0.09);
        o.frequency.exponentialRampToValueAtTime(580, now + 0.16);
      }
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      o.connect(g); g.connect(ctx.destination);
      o.start(now); o.stop(now + 0.2);
    } catch (e) {}
  }

  function spawnParticles(el, sym, count) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.28;
    const pool = [sym || '🌷', '✨', '♥', '♪'];
    for (let i = 0; i < (count || 4); i++) {
      const sp = document.createElement('span');
      sp.className = 'bram-fx';
      sp.textContent = pool[i % pool.length];
      sp.style.left = (cx + (Math.random() - 0.5) * 48) + 'px';
      sp.style.top = (cy + (Math.random() - 0.5) * 18) + 'px';
      sp.style.setProperty('--dx', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 960);
    }
  }

  function baseBody(opts) {
    const o = opts || {};
    const leftWing = o.leftWing || `<path d="M54 106 C36 108 30 128 40 144 C48 156 64 150 66 132 Z" fill="#0B8F9C"/>
      <path d="M44 128 C44 138 52 144 60 140" stroke="#7AE0EA" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    const rightWing = o.rightWing || `<path d="M126 106 C144 108 150 128 140 144 C132 156 116 150 114 132 Z" fill="#0B8F9C"/>
      <path d="M136 128 C136 138 128 144 120 140" stroke="#7AE0EA" stroke-width="3" stroke-linecap="round" fill="none"/>`;

    let eyes = '';
    if (STATE.cool && o.mood !== 'sad') {
      eyes = `<g class="bram-shades">
        <path d="M56 68 H124" stroke="#1B120B" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="63" y="62" width="24" height="14" rx="5" fill="#1B120B" stroke="#FFB020" stroke-width="2"/>
        <rect x="93" y="62" width="24" height="14" rx="5" fill="#1B120B" stroke="#FFB020" stroke-width="2"/>
        <path d="M68 65 L75 73 M98 65 L105 73" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
      </g>`;
    } else if (o.eyeLeft && o.eyeRight) {
      eyes = o.eyeLeft + o.eyeRight;
    } else {
      eyes = `<g class="bram-blink">
        <circle cx="78" cy="70" r="6.4" fill="#2B1A0E"/>
        <circle cx="102" cy="70" r="6.4" fill="#2B1A0E"/>
        <g class="bram-pupil">
          <circle cx="80" cy="68" r="2.3" fill="#FFFFFF"/>
          <circle cx="104" cy="68" r="2.3" fill="#FFFFFF"/>
        </g>
      </g>`;
    }

    const beak = `<g class="bram-beak">
      <path d="M90 77 L129 84 L90 88 Z" fill="#FF8C2A" stroke="#C96500" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M116 81.8 L129 84 L116 85.8 Z" fill="#2B1A0E"/>
      <path d="M91 78 L104 80.4" stroke="#FFD08A" stroke-width="1.6" stroke-linecap="round"/>
    </g>`;

    return `
      <ellipse cx="90" cy="176" rx="34" ry="7" fill="#000" opacity="0.11"/>
      ${o.extraBack || ''}
      <path d="M78 148 L75 173 M75 173 L66 174 M75 173 L82 175" stroke="#5A4636" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M102 148 L105 173 M105 173 L98 175 M105 173 L114 174" stroke="#5A4636" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 140 L48 152 L56 156 L70 147 Z" fill="#2B1A0E"/>
      <path d="M51 150 L56 153" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      ${leftWing}
      <ellipse cx="90" cy="122" rx="40" ry="38" fill="#FFF8EB" stroke="#E8D2B0" stroke-width="2"/>
      <path d="M76 136 Q82 140 88 136 M94 136 Q100 140 106 136" stroke="#DFC39B" stroke-width="2" stroke-linecap="round" fill="none"/>
      <circle cx="90" cy="68" r="29" fill="#E8935A" stroke="#C96D33" stroke-width="1.8"/>
      <path d="M66 56 C70 39 110 39 114 56 C104 49 76 49 66 56 Z" fill="#B85F2E"/>
      <path d="M88 40 C86 30 96 28 98 37" stroke="#B85F2E" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M82 42 C78 34 86 31 89 39" stroke="#D97B48" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <path d="M69 61 Q77 56 85 60" stroke="#FFF8EB" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M95 60 Q103 56 111 61" stroke="#FFF8EB" stroke-width="3" stroke-linecap="round" fill="none"/>
      <ellipse cx="90" cy="74" rx="22" ry="15" fill="#FFF8EB"/>
      <ellipse cx="70" cy="78" rx="5.5" ry="3.2" fill="#FF8A7A" opacity="0.58"/>
      <ellipse cx="110" cy="78" rx="5.5" ry="3.2" fill="#FF8A7A" opacity="0.58"/>
      ${eyes}
      ${beak}
      <!-- Syal Biru Kobalt -->
      <path d="M60 92 C72 103 108 103 120 92 C122 98 118 106 110 109 C96 113 84 113 70 109 C62 106 58 98 60 92 Z" fill="#2563EB"/>
      <path d="M66 98 C78 106 102 106 114 98" stroke="#93C5FD" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.85"/>
      <path d="M74 105 L66 130 C70 132 76 132 80 129 L84 107 Z" fill="#1D4ED8"/>
      <path d="M67 130 L65 135 M72 131 L71 136 M77 130 L78 135" stroke="#FFF8EB" stroke-width="2" stroke-linecap="round"/>
      <!-- Pin Tulip Interaktif (bisa dilempar!) -->
      <g class="bram-tulip">
        <circle cx="96" cy="103" r="7" fill="#FFF8EB" stroke="#E8D2B0" stroke-width="1"/>
        <path d="M96 107 L96 102" stroke="#1E9A57" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M92 100 C92 96.5 95 97 96 99 C97 97 100 96.5 100 100 C100 103 98 104.5 96 104.5 C94 104.5 92 103 92 100 Z" fill="#E24452"/>
      </g>
      ${rightWing}
      ${o.extraFront || ''}
    `;
  }

  function svg(pose, size) {
    const px = size || 110;
    const p = STATE.tempMood || pose || 'wave';
    let inner = '';
    if (p === 'wave') {
      inner = baseBody({
        mood: p,
        leftWing: `<g class="bram-wing-wave"><path d="M55 104 C36 90 22 72 30 60 C38 49 54 64 60 88 Z" fill="#0B8F9C"/>
          <path d="M36 66 C39 74 46 82 52 88" stroke="#7AE0EA" stroke-width="3" stroke-linecap="round" fill="none"/></g>`
      });
    } else if (p === 'study') {
      inner = baseBody({
        mood: p,
        leftWing: `<path d="M54 112 C42 122 50 140 68 140 C74 134 72 122 64 116 Z" fill="#0B8F9C"/>`,
        rightWing: `<path d="M126 112 C138 122 130 140 112 140 C106 134 108 122 116 116 Z" fill="#0B8F9C"/>`,
        extraFront: `
          <g transform="translate(56,120)">
            <path d="M2 8 Q18 2 34 8 L34 32 Q18 26 2 32 Z" fill="#FFFFFF" stroke="#0B8F9C" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M34 8 Q50 2 66 8 L66 32 Q50 26 34 32 Z" fill="#FFFFFF" stroke="#0B8F9C" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M9 15 L26 14 M9 21 L24 20" stroke="#0B8F9C" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M41 14 L58 15 M41 20 L55 21" stroke="#E86A00" stroke-width="2.2" stroke-linecap="round"/>
          </g>`
      });
    } else if (p === 'cheer' || p === 'wow') {
      inner = baseBody({
        mood: 'cheer',
        leftWing: `<path d="M54 102 C32 82 22 62 34 52 C44 45 58 68 62 90 Z" fill="#0B8F9C"/>`,
        rightWing: `<path d="M126 102 C148 82 158 62 146 52 C136 45 122 68 118 90 Z" fill="#0B8F9C"/>`,
        eyeLeft: `<path d="M72 72 Q78 65 84 72" stroke="#2B1A0E" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
        eyeRight: `<path d="M96 72 Q102 65 108 72" stroke="#2B1A0E" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
        extraBack: `
          <circle cx="34" cy="30" r="4" fill="#FFB020"/>
          <rect x="142" y="24" width="8" height="8" rx="2" transform="rotate(24 146 28)" fill="#0B8F9C"/>
          <circle cx="152" cy="56" r="3.5" fill="#1E9A57"/>
          <rect x="22" y="54" width="7" height="7" rx="2" transform="rotate(-18 25 57)" fill="#E24452"/>`
      });
    } else if (p === 'listen') {
      inner = baseBody({
        mood: p,
        extraFront: `
          <path d="M58 68 C58 32 122 32 122 68" fill="none" stroke="#0B8F9C" stroke-width="5.5" stroke-linecap="round"/>
          <rect x="52" y="60" width="12" height="22" rx="6" fill="#0B8F9C"/>
          <rect x="116" y="60" width="12" height="22" rx="6" fill="#0B8F9C"/>
          <rect x="55" y="64" width="4" height="14" rx="2" fill="#FFB020"/>
          <rect x="121" y="64" width="4" height="14" rx="2" fill="#FFB020"/>
          <path d="M134 62 Q142 71 134 80" stroke="#0B8F9C" stroke-width="2.6" stroke-linecap="round" fill="none"/>`
      });
    } else {
      inner = baseBody({
        mood: p,
        rightWing: `<path d="M126 112 C136 96 128 84 114 86 C106 88 106 102 114 112 Z" fill="#0B8F9C"/>`,
        extraFront: `
          <g transform="translate(122,18)">
            <circle cx="20" cy="20" r="16" fill="#FFF8EB" stroke="#0B8F9C" stroke-width="2.4"/>
            <text x="20" y="26" text-anchor="middle" fill="#0B8F9C" font-family="Baloo 2, sans-serif" font-size="18" font-weight="800">?</text>
          </g>`
      });
    }

    return `<svg class="bram-svg bram-actor" width="${px}" height="${px}" viewBox="0 0 180 186" fill="none" xmlns="http://www.w3.org/2000/svg" role="button" tabindex="0" aria-label="Bram si Grutto, ketuk untuk berinteraksi">${inner}</svg>`;
  }

  function logo(size) {
    const px = size || 38;
    return `<svg width="${px}" height="${px}" viewBox="0 0 100 100" aria-hidden="true" style="border-radius:12px;box-shadow:0 2px 6px rgba(0,0,0,.14);flex:none">
      <rect width="100" height="100" rx="26" fill="#FFFFFF"/>
      <circle cx="50" cy="48" r="28" fill="#E8935A"/>
      <path d="M26 38 C32 22 68 22 74 38 C64 31 36 31 26 38 Z" fill="#B85F2E"/>
      <ellipse cx="50" cy="54" rx="21" ry="14" fill="#FFF8EB"/>
      <circle cx="40" cy="49" r="5" fill="#2B1A0E"/><circle cx="41.5" cy="47.5" r="1.8" fill="#FFFFFF"/>
      <circle cx="60" cy="49" r="5" fill="#2B1A0E"/><circle cx="61.5" cy="47.5" r="1.8" fill="#FFFFFF"/>
      <path d="M50 56 L84 61 L50 65 Z" fill="#FF8C2A"/>
      <path d="M26 74 C38 82 62 82 74 74 C74 82 64 88 50 88 C36 88 26 82 26 74 Z" fill="#2563EB"/>
    </svg>`;
  }

  // Global tap / boing interaction + cursor eye tracking
  function pet(el) {
    const target = el || document.querySelector('#bramHomeTap .bram-actor') || document.querySelector('.bram-actor');
    if (target) {
      target.classList.remove('bram-boing');
      void target.offsetWidth;
      target.classList.add('bram-boing');
      spawnParticles(target, REACTIONS[reactIdx % REACTIONS.length][0], 4);
    }
    const [sym, msg] = REACTIONS[reactIdx++ % REACTIONS.length];
    STATE.pets++;
    STATE.moodScore = Math.min(100, STATE.moodScore + 3);
    playChirp('chirp');
    const tipEl = document.getElementById('bramTipTxt');
    const badgeEl = document.getElementById('bramMoodBadge');
    if (tipEl) tipEl.textContent = msg;
    if (badgeEl) badgeEl.textContent = `Semangat ${STATE.moodScore}%`;
    if (!tipEl && window.KB && window.KB.toast) window.KB.toast(sym + ' Bram: ' + msg);
  }

  function tossTulip() {
    const actors = document.querySelectorAll('.bram-actor');
    actors.forEach(a => {
      a.classList.remove('bram-tulip-toss');
      void a.offsetWidth;
      a.classList.add('bram-tulip-toss');
      spawnParticles(a, '🌷', 5);
    });
    playChirp('tulip');
    const tipEl = document.getElementById('bramTipTxt');
    if (tipEl) tipEl.textContent = 'Hop! Tulip kecil dilempar ke atas. Satu kata baru setiap hari!';
  }

  function toggleCool() {
    STATE.cool = !STATE.cool;
    playChirp('cool');
    return STATE.cool;
  }

  document.addEventListener('click', e => {
    const actor = e.target.closest('.bram-actor');
    if (!actor) return;
    if (actor.closest('button') && actor.closest('button').id !== 'bramHomeTap') return;
    pet(actor);
  });

  document.addEventListener('pointermove', e => {
    const pupils = document.querySelectorAll('.bram-pupil');
    if (!pupils.length) return;
    const dx = Math.max(-2.2, Math.min(2.2, ((e.clientX / innerWidth) - 0.5) * 4.4));
    const dy = Math.max(-1.6, Math.min(1.6, ((e.clientY / innerHeight) - 0.5) * 3.2));
    pupils.forEach(p => { p.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`; });
  }, { passive: true });

  const PHILOSOPHY = [
    { key: 'Burung Grutto', text: 'Burung nasional resmi Belanda yang hidup di padang rumput dan polder.' },
    { key: 'Penjelajah Dua Dunia', text: 'Grutto bermigrasi ribuan kilometer, melambangkan pelajar Indonesia yang menjembatani Indonesia dan Belanda lewat bahasa.' },
    { key: 'Syal Biru', text: 'Warna biru jernih yang melambangkan ketenangan, fokus belajar, dan keberanian berbicara.' },
    { key: 'Pin Bunga Tulip', text: 'Simbol pertumbuhan kosakata bertahap dari 1 kata hingga 15.000+ kata.' },
    { key: 'Teman Tanpa Stres', text: 'Tidak ada sistem nyawa. Salah itu wajar, dan Bram selalu siap menemani mengulang.' }
  ];

  function openPhilosophyModal() {
    let modal = document.getElementById('bramModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'bramModal';
      modal.className = 'bram-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'bramModalTitle');
      modal.innerHTML = `
        <div class="bram-modal-card">
          <button type="button" class="bram-modal-close" id="bramModalClose" aria-label="Tutup profil maskot">✕</button>
          <div class="bram-modal-hero">
            <div class="bram-modal-art">${svg('wave', 112)}</div>
            <div>
              <span class="bram-kicker">Maskot Resmi Taalhuis</span>
              <h2 id="bramModalTitle">Kenalkan, Bram si Grutto</h2>
              <p>Burung nasional Belanda yang menjadi teman belajar bahasamu. Coba ketuk Bram untuk menyapa!</p>
            </div>
          </div>
          <div class="bram-poses">
            <figure>${svg('wave', 54)}<figcaption>Menyapa</figcaption></figure>
            <figure>${svg('study', 54)}<figcaption>Belajar</figcaption></figure>
            <figure>${svg('listen', 54)}<figcaption>Menyimak</figcaption></figure>
            <figure>${svg('think', 54)}<figcaption>Latihan</figcaption></figure>
            <figure>${svg('cheer', 54)}<figcaption>Lulus</figcaption></figure>
          </div>
          <dl class="bram-phil">
            ${PHILOSOPHY.map(item => `<div><dt>${item.key}</dt><dd>${item.text}</dd></div>`).join('')}
          </dl>
        </div>`;
      document.body.appendChild(modal);
      const close = () => { modal.hidden = true; };
      modal.addEventListener('click', e => { if (e.target === modal) close(); });
      modal.querySelector('#bramModalClose').addEventListener('click', close);
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
    }
    modal.hidden = false;
  }

  window.BramMascot = { svg, logo, pet, tossTulip, toggleCool, openPhilosophyModal, PHILOSOPHY, STATE };
})();
