// ============================================================
//  OFFLINE-TTS.JS - Mesin Suara Neural Standar Belanda (nl-NL)
//  Algemeen Nederlands untuk Kamus, Latihan, & Ujian Inburgering/NT2
//  Berbasis Piper VITS (ONNX Runtime Web + eSpeak-NG nl WASM)
// ============================================================
(function () {
  'use strict';

  const TTS_CACHE = 'taalhuis-tts-v1';

  const RUNTIME_FILES = {
    piperJs: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.js',
    piperWasm: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.wasm',
    piperData: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize.data',
    ortJs: 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort.min.js',
    ortWasmSimd: 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort-wasm-simd.wasm',
    ortWasm: 'https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort-wasm.wasm'
  };

  // Seluruh model di bawah ini adalah standar Belanda resmi (nl-NL, 22.05 kHz medium)
  const VOICES = {
    'nl_NL-pim-medium': {
      id: 'nl_NL-pim-medium',
      shortName: 'Pim (nl-NL)',
      label: 'Pim (Standar NL, Artikulasi Jelas Ujian)',
      lang: 'nl-NL',
      sizeMB: 70,
      multiSpeaker: false,
      onnx: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/pim/medium/nl_NL-pim-medium.onnx',
      json: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/pim/medium/nl_NL-pim-medium.onnx.json'
    },
    'nl_NL-ronnie-medium': {
      id: 'nl_NL-ronnie-medium',
      shortName: 'Ronnie (nl-NL)',
      label: 'Ronnie (Standar NL, Percakapan Natural)',
      lang: 'nl-NL',
      sizeMB: 70,
      multiSpeaker: false,
      onnx: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx',
      json: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/ronnie/medium/nl_NL-ronnie-medium.onnx.json'
    },
    'nl_NL-alex-medium': {
      id: 'nl_NL-alex-medium',
      shortName: 'Alex (nl-NL)',
      label: 'Alex (Standar NL, Tempo Stabil Tes)',
      lang: 'nl-NL',
      sizeMB: 70,
      multiSpeaker: false,
      onnx: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/alex/medium/nl_NL-alex-medium.onnx',
      json: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/alex/medium/nl_NL-alex-medium.onnx.json'
    },
    'nl_NL-mls-medium': {
      id: 'nl_NL-mls-medium',
      shortName: 'MLS Multi-NL',
      label: 'MLS Belanda (52 Penutur Asli nl-NL, Dialog A/B)',
      lang: 'nl-NL',
      sizeMB: 83,
      multiSpeaker: true,
      onnx: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/mls/medium/nl_NL-mls-medium.onnx',
      json: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/nl/nl_NL/mls/medium/nl_NL-mls-medium.onnx.json'
    }
  };

  const DEFAULT_VOICE = 'nl_NL-pim-medium';
  const OPTOUT_KEY = 'kb_offline_tts_optout';

  let runtimeReadyPromise = null;
  let blobUrls = null;
  const sessionCache = new Map();
  const wavBufCache = new Map();
  const wavCache = new Map();
  let activeDownload = null;
  let synthQueue = Promise.resolve();

  function supported() {
    return typeof caches !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof BigInt64Array !== 'undefined';
  }

  function getOptOut() {
    try { return localStorage.getItem(OPTOUT_KEY) === '1'; } catch (e) { return false; }
  }

  function setOptOut(v) {
    try {
      if (v) localStorage.setItem(OPTOUT_KEY, '1');
      else localStorage.removeItem(OPTOUT_KEY);
    } catch (e) {}
  }

  function getVoicesList() {
    return Object.values(VOICES);
  }

  function getActiveVoicePref() {
    try {
      const v = localStorage.getItem('kb_offline_voice');
      if (v && VOICES[v]) return v;
    } catch (e) {}
    return DEFAULT_VOICE;
  }

  function setActiveVoicePref(voiceId) {
    if (!VOICES[voiceId]) return;
    try { localStorage.setItem('kb_offline_voice', voiceId); } catch (e) {}
  }

  async function cleanupLegacyNonNlVoices(cache) {
    try {
      const keys = await cache.keys();
      for (const req of keys) {
        if (req.url.includes('/nl_BE/')) {
          await cache.delete(req);
        }
      }
    } catch (e) {}
  }

  async function isRuntimeCached() {
    if (!supported()) return false;
    const cache = await caches.open(TTS_CACHE);
    for (const u of Object.values(RUNTIME_FILES)) {
      if (!(await cache.match(u))) return false;
    }
    return true;
  }

  async function getInstalledVoices() {
    if (!supported()) return [];
    const cache = await caches.open(TTS_CACHE);
    await cleanupLegacyNonNlVoices(cache);
    const hasRuntime = await isRuntimeCached();
    if (!hasRuntime) return [];
    const installed = [];
    for (const v of Object.values(VOICES)) {
      const hasOnnx = !!(await cache.match(v.onnx));
      const hasJson = !!(await cache.match(v.json));
      if (hasOnnx && hasJson) installed.push(v.id);
    }
    return installed;
  }

  async function pickBestInstalledVoice(preferredId) {
    const installed = await getInstalledVoices();
    if (!installed.length) return null;
    if (preferredId && installed.includes(preferredId)) return preferredId;
    const saved = getActiveVoicePref();
    if (installed.includes(saved)) return saved;
    return installed[0];
  }

  async function fetchAndStore(cache, url, onChunk, signal) {
    const existing = await cache.match(url);
    if (existing) {
      const len = Number(existing.headers.get('content-length') || 0);
      if (onChunk && len) onChunk(len, len);
      return existing;
    }
    const res = await fetch(url, { mode: 'cors', credentials: 'omit', signal });
    if (!res.ok) throw new Error(`Gagal mengunduh berkas (${res.status})`);
    const total = Number(res.headers.get('content-length') || 0);
    const contentType = res.headers.get('content-type') || 'application/octet-stream';

    if (res.body && res.body.getReader && onChunk) {
      const reader = res.body.getReader();
      const chunks = [];
      let loaded = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.byteLength;
        onChunk(loaded, total || loaded);
      }
      const blob = new Blob(chunks, { type: contentType });
      const headers = new Headers({
        'Content-Type': contentType,
        'Content-Length': String(blob.size)
      });
      await cache.put(url, new Response(blob, { status: 200, headers }));
      return await cache.match(url);
    }

    await cache.put(url, res.clone());
    if (onChunk && total) onChunk(total, total);
    return res;
  }

  async function downloadVoice(voiceId, onProgress) {
    const voice = VOICES[voiceId] || VOICES[DEFAULT_VOICE];
    if (!supported()) throw new Error('Browser ini tidak mendukung penyimpanan suara offline (WebAssembly/Cache API).');
    if (navigator.onLine === false) throw new Error('Sambungkan internet sebentar untuk mengunduh paket suara Belanda offline.');
    if (activeDownload) throw new Error('Unduhan suara sedang berjalan.');

    const controller = new AbortController();
    activeDownload = { voiceId: voice.id, abortController: controller };

    try {
      const cache = await caches.open(TTS_CACHE);
      await cleanupLegacyNonNlVoices(cache);

      const runtimeEntries = [
        { label: 'Mesin fonetik Belanda (nl)', url: RUNTIME_FILES.piperJs, est: 25000 },
        { label: 'Mesin fonetik WASM', url: RUNTIME_FILES.piperWasm, est: 180000 },
        { label: 'Kamus fonetik standar NL', url: RUNTIME_FILES.piperData, est: 6970000 },
        { label: 'Mesin neural ONNX', url: RUNTIME_FILES.ortJs, est: 105000 },
        { label: 'Runtime WASM SIMD', url: RUNTIME_FILES.ortWasmSimd, est: 1780000 },
        { label: 'Runtime WASM standar', url: RUNTIME_FILES.ortWasm, est: 1700000 }
      ];
      const modelEntries = [
        { label: 'Konfigurasi suara nl-NL', url: voice.json, est: 8000 },
        { label: `Model ${voice.shortName}`, url: voice.onnx, est: Math.max(10000000, voice.sizeMB * 1024 * 1024 - 10760000) }
      ];
      const all = [...runtimeEntries, ...modelEntries];
      const grandEst = all.reduce((a, x) => a + Math.max(1000, x.est), 0);
      let completedBytes = 0;

      for (const item of all) {
        if (controller.signal.aborted) throw new Error('Unduhan dibatalkan.');
        let lastTotal = item.est;
        await fetchAndStore(
          cache,
          item.url,
          (loaded, total) => {
            lastTotal = total || item.est;
            const current = completedBytes + loaded;
            const pct = Math.min(99, Math.round((current / Math.max(grandEst, current)) * 100));
            if (onProgress) {
              onProgress({
                pct,
                loadedMB: (current / 1048576).toFixed(1),
                totalMB: (Math.max(grandEst, current) / 1048576).toFixed(1),
                stage: item.label
              });
            }
          },
          controller.signal
        );
        completedBytes += lastTotal;
      }

      setActiveVoicePref(voice.id);
      setOptOut(false);
      if (navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(() => {});
      }
      if (onProgress) {
        onProgress({ pct: 100, loadedMB: String(voice.sizeMB), totalMB: String(voice.sizeMB), stage: 'Selesai' });
      }
      return voice.id;
    } finally {
      activeDownload = null;
    }
  }

  function cancelDownload() {
    if (activeDownload && activeDownload.abortController) {
      activeDownload.abortController.abort();
    }
  }

  async function removeAllVoices() {
    if (!supported()) return;
    cancelDownload();
    setOptOut(true);
    sessionCache.clear();
    wavBufCache.clear();
    for (const u of wavCache.values()) {
      try { URL.revokeObjectURL(u); } catch (e) {}
    }
    wavCache.clear();
    await caches.delete(TTS_CACHE);
  }

  async function warmUp(voiceId) {
    try {
      const chosen = await pickBestInstalledVoice(voiceId);
      if (!chosen) return false;
      await getSession(chosen);
      return true;
    } catch (e) {
      return false;
    }
  }

  function injectCachedScript(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(new Blob([blob], { type: 'application/javascript' }));
      const s = document.createElement('script');
      s.src = url;
      s.onload = () => { URL.revokeObjectURL(url); resolve(); };
      s.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gagal memuat skrip TTS offline')); };
      document.head.appendChild(s);
    });
  }

  async function ensureRuntimeLoaded() {
    if (runtimeReadyPromise) return runtimeReadyPromise;
    runtimeReadyPromise = (async () => {
      const cache = await caches.open(TTS_CACHE);
      const getBlob = async url => {
        const res = await cache.match(url);
        if (!res) throw new Error('Runtime TTS offline belum lengkap.');
        return await res.blob();
      };

      const [piperJsBlob, piperWasmBlob, piperDataBlob, ortJsBlob, ortWasmSimdBlob, ortWasmBlob] = await Promise.all([
        getBlob(RUNTIME_FILES.piperJs),
        getBlob(RUNTIME_FILES.piperWasm),
        getBlob(RUNTIME_FILES.piperData),
        getBlob(RUNTIME_FILES.ortJs),
        getBlob(RUNTIME_FILES.ortWasmSimd),
        getBlob(RUNTIME_FILES.ortWasm)
      ]);

      blobUrls = {
        piperWasm: URL.createObjectURL(new Blob([piperWasmBlob], { type: 'application/wasm' })),
        piperData: URL.createObjectURL(piperDataBlob),
        ortWasmSimd: URL.createObjectURL(new Blob([ortWasmSimdBlob], { type: 'application/wasm' })),
        ortWasm: URL.createObjectURL(new Blob([ortWasmBlob], { type: 'application/wasm' }))
      };

      if (typeof window.createPiperPhonemize !== 'function') {
        await injectCachedScript(piperJsBlob);
      }
      if (typeof window.ort === 'undefined') {
        await injectCachedScript(ortJsBlob);
      }

      const ort = window.ort;
      ort.env.allowLocalModels = false;
      ort.env.wasm.numThreads = 1;
      ort.env.wasm.proxy = false;
      ort.env.wasm.wasmPaths = {
        'ort-wasm.wasm': blobUrls.ortWasm,
        'ort-wasm-simd.wasm': blobUrls.ortWasmSimd,
        'ort-wasm-threaded.wasm': blobUrls.ortWasm,
        'ort-wasm-simd-threaded.wasm': blobUrls.ortWasmSimd
      };
      return true;
    })().catch(err => {
      runtimeReadyPromise = null;
      throw err;
    });
    return runtimeReadyPromise;
  }

  async function getSession(voiceId) {
    if (sessionCache.has(voiceId)) return sessionCache.get(voiceId);
    const voice = VOICES[voiceId];
    if (!voice) throw new Error('Model suara tidak dikenal.');

    const p = (async () => {
      await ensureRuntimeLoaded();
      const cache = await caches.open(TTS_CACHE);
      const [cfgRes, onnxRes] = await Promise.all([cache.match(voice.json), cache.match(voice.onnx)]);
      if (!cfgRes || !onnxRes) throw new Error('Model suara offline belum diunduh.');
      const config = await cfgRes.json();
      const modelBuf = await onnxRes.arrayBuffer();
      const session = await window.ort.InferenceSession.create(modelBuf, {
        executionProviders: ['wasm']
      });
      return { session, config };
    })().catch(err => {
      sessionCache.delete(voiceId);
      throw err;
    });

    sessionCache.set(voiceId, p);
    return p;
  }

  function phonemizeDutch(text, espeakVoice) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; reject(new Error('Phonemizer timeout')); }
      }, 8000);

      window.createPiperPhonemize({
        print: line => {
          if (settled) return;
          try {
            const parsed = JSON.parse(line);
            if (parsed && Array.isArray(parsed.phoneme_ids)) {
              settled = true;
              clearTimeout(timer);
              resolve(parsed.phoneme_ids);
            }
          } catch (e) {}
        },
        printErr: () => {},
        locateFile: path => {
          if (path.endsWith('.wasm')) return blobUrls.piperWasm;
          if (path.endsWith('.data')) return blobUrls.piperData;
          return path;
        }
      }).then(mod => {
        try {
          mod.callMain([
            '-l',
            espeakVoice || 'nl',
            '--input',
            JSON.stringify([{ text: text.trim() }]),
            '--espeak_data',
            '/espeak-ng-data'
          ]);
        } catch (e) {
          if (!settled) { settled = true; clearTimeout(timer); reject(e); }
        }
      }).catch(err => {
        if (!settled) { settled = true; clearTimeout(timer); reject(err); }
      });
    });
  }

  function pcmToWavBuffer(samples, numChannels, sampleRate) {
    const len = samples.length;
    const header = 44;
    const buf = new ArrayBuffer(len * numChannels * 2 + header);
    const v = new DataView(buf);
    v.setUint32(0, 0x46464952, true);
    v.setUint32(4, buf.byteLength - 8, true);
    v.setUint32(8, 0x45564157, true);
    v.setUint32(12, 0x20746d66, true);
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, numChannels, true);
    v.setUint32(24, sampleRate, true);
    v.setUint32(28, sampleRate * numChannels * 2, true);
    v.setUint16(32, numChannels * 2, true);
    v.setUint16(34, 16, true);
    v.setUint32(36, 0x61746164, true);
    v.setUint32(40, len * 2, true);
    let offset = header;
    for (let i = 0; i < len; i++) {
      const s = samples[i];
      v.setInt16(offset, s >= 1 ? 32767 : s <= -1 ? -32768 : (s * 32768) | 0, true);
      offset += 2;
    }
    return buf;
  }

  function synthesizeToBuffer(text, opts = {}) {
    const clean = String(text || '').trim();
    if (!clean) return Promise.resolve(null);

    const run = async () => {
      const voiceId = await pickBestInstalledVoice(opts.voiceId);
      if (!voiceId) return null;

      const slow = !!opts.slow;
      const rate = Number(opts.rate || 1.0);
      const speakerId = Number.isInteger(opts.speakerId) ? opts.speakerId : 0;
      const cacheKey = `${voiceId}|sp${speakerId}|${slow ? 'S' : 'N'}|${rate.toFixed(2)}|${clean}`;
      if (wavBufCache.has(cacheKey)) return wavBufCache.get(cacheKey);

      const { session, config } = await getSession(voiceId);
      const phonemeIds = await phonemizeDutch(clean, config.espeak && config.espeak.voice);
      if (!phonemeIds || !phonemeIds.length) return null;

      const ort = window.ort;
      const inputIds = BigInt64Array.from(phonemeIds, x => BigInt(x));
      const baseLengthScale = Number(config.inference?.length_scale || 1.0);
      const lengthScale = slow
        ? baseLengthScale * 1.36
        : baseLengthScale / Math.max(0.65, Math.min(1.25, rate));

      const feeds = {
        input: new ort.Tensor('int64', inputIds, [1, inputIds.length]),
        input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(inputIds.length)]), [1]),
        scales: new ort.Tensor('float32', new Float32Array([
          Number(config.inference?.noise_scale ?? 0.5),
          lengthScale,
          Number(config.inference?.noise_w ?? 0.333)
        ]), [3])
      };
      if (config.speaker_id_map && Object.keys(config.speaker_id_map).length > 0) {
        const speakerVals = Object.values(config.speaker_id_map);
        const sidVal = speakerVals[speakerId % speakerVals.length] ?? 0;
        feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(sidVal)]), [1]);
      }

      const out = await session.run(feeds);
      const audioData = out.output.data;
      const sampleRate = Number(config.audio?.sample_rate || 22050);
      const wavBuf = pcmToWavBuffer(audioData, 1, sampleRate);

      if (wavBufCache.size >= 120) {
        const oldestKey = wavBufCache.keys().next().value;
        wavBufCache.delete(oldestKey);
      }
      wavBufCache.set(cacheKey, wavBuf);
      return wavBuf;
    };

    const next = synthQueue.then(run, run);
    synthQueue = next.catch(() => {});
    return next;
  }

  async function synthesizeToUrl(text, opts = {}) {
    const clean = String(text || '').trim();
    if (!clean) return null;
    const voiceId = await pickBestInstalledVoice(opts.voiceId);
    if (!voiceId) return null;
    const slow = !!opts.slow;
    const rate = Number(opts.rate || 1.0);
    const speakerId = Number.isInteger(opts.speakerId) ? opts.speakerId : 0;
    const cacheKey = `${voiceId}|sp${speakerId}|${slow ? 'S' : 'N'}|${rate.toFixed(2)}|${clean}`;
    if (wavCache.has(cacheKey)) return wavCache.get(cacheKey);
    const wavBuf = await synthesizeToBuffer(clean, { ...opts, voiceId, speakerId });
    if (!wavBuf) return null;
    const url = URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
    if (wavCache.size >= 120) {
      const oldestKey = wavCache.keys().next().value;
      try { URL.revokeObjectURL(wavCache.get(oldestKey)); } catch (e) {}
      wavCache.delete(oldestKey);
    }
    wavCache.set(cacheKey, url);
    return url;
  }

  window.OfflineDutchTTS = {
    VOICES,
    DEFAULT_VOICE,
    TTS_CACHE,
    supported,
    getOptOut,
    setOptOut,
    getVoicesList,
    getActiveVoicePref,
    setActiveVoicePref,
    getInstalledVoices,
    pickBestInstalledVoice,
    downloadVoice,
    cancelDownload,
    removeAllVoices,
    warmUp,
    synthesizeToBuffer,
    synthesizeToUrl,
    isDownloading: () => !!activeDownload
  };
})();
