/* ==========================================================
   AUDIO NAVIDEÑO – INDUSTRAC S.A.C. 2026
   Instrumental clara y cálida ("Noche de Paz" estilo celesta / caja musical)
   + efectos de sonido sutiles mediante Web Audio API.
   Cero descargas externas • Optimizada para altavoces de celular.
   ========================================================== */

(function (window) {
  "use strict";

  const AudioCtx = window.AudioContext || window.webkitAudioContext;

  const NOTE_HZ = {
    D3: 146.83, E3: 164.81, F3s: 185.00, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4s: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5s: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98,
  };

  // Compás de 3/4 – BPM tranquilo y acogedor
  const BEAT = 0.62; // ~97 BPM

  // Melodía clásica de dominio público: "Noche de Paz" (en Sol mayor)
  const SCORE = [
    // Noche de paz, noche de amor
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["D5", 0, 1.5], ["E5", 1.5, 0.5], ["D5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "G4"], notes: [["B4", 0, 3]], shimmer: true },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["D5", 0, 1.5], ["E5", 1.5, 0.5], ["D5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "G4"], notes: [["B4", 0, 3]] },

    // Todo duerme en derredor
    { chord: ["D3", "F3s", "A3", "C4"], arp: ["D3", "A3", "F4s"], notes: [["A5", 0, 2], ["A5", 2, 1]], shimmer: true },
    { chord: ["D3", "F3s", "A3", "C4"], arp: ["D3", "C4", "A4"], notes: [["F5s", 0, 3]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["G5", 0, 2], ["G5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "B3", "D4"], notes: [["D5", 0, 3]], shimmer: true },

    // Entre los astros que esparcen su luz
    { chord: ["C4", "E4", "G4"], arp: ["C4", "G4", "E5"], notes: [["E5", 0, 2], ["E5", 2, 1]] },
    { chord: ["C4", "E4", "G4"], arp: ["C4", "E4", "G4"], notes: [["G5", 0, 1.5], ["F5s", 1.5, 0.5], ["E5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["D5", 0, 1.5], ["E5", 1.5, 0.5], ["D5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "G4"], notes: [["B4", 0, 3]] },

    // Bella anunciando al niñito Jesús
    { chord: ["C4", "E4", "G4"], arp: ["C4", "G4", "E5"], notes: [["E5", 0, 2], ["E5", 2, 1]], shimmer: true },
    { chord: ["C4", "E4", "G4"], arp: ["C4", "E4", "G4"], notes: [["G5", 0, 1.5], ["F5s", 1.5, 0.5], ["E5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["D5", 0, 1.5], ["E5", 1.5, 0.5], ["D5", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "G4"], notes: [["B4", 0, 3]] },

    // Brilla la estrella de paz
    { chord: ["D3", "F3s", "A3", "C4"], arp: ["D3", "A3", "C4"], notes: [["A5", 0, 2], ["A5", 2, 1]], shimmer: true },
    { chord: ["D3", "F3s", "A3", "C4"], arp: ["D3", "F3s", "A3"], notes: [["C6", 0, 1.5], ["A5", 1.5, 0.5], ["F5s", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "B4"], notes: [["G5", 0, 3]] },
    { chord: ["E3", "G3", "B3"], arp: ["E3", "B3", "G4"], notes: [["B5", 0, 3]] },

    // Brilla la estrella de paz (resolución final)
    { chord: ["G3", "B3", "D4"], arp: ["G3", "D4", "G4"], notes: [["G5", 0, 1.5], ["D5", 1.5, 0.5], ["B4", 2, 1]] },
    { chord: ["D3", "F3s", "A3", "C4"], arp: ["D3", "A3", "F4s"], notes: [["D5", 0, 1.5], ["C5", 1.5, 0.5], ["A4", 2, 1]] },
    { chord: ["G3", "B3", "D4"], arp: ["G3", "B3", "D4"], notes: [["G4", 0, 3]], shimmer: true },
    { chord: ["G3", "B3", "D4"], arp: ["D4", "G4", "B4"], notes: [] },
  ];

  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuffer = null;

  let isMuted = false;
  let isPlaying = false;
  let unlocked = false;
  let schedulerTimer = null;
  let nextBarTime = 0;
  let barIndex = 0;
  let stateChangeCallback = null;

  // Nivel optimizado para que se escuche con claridad en parlantes de celular y PC
  const TARGET_MASTER_GAIN = 0.88;

  function ensureContext() {
    if (!AudioCtx) return false;
    if (!ctx) {
      ctx = new AudioCtx();

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 16;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.008;
      comp.release.value = 0.16;

      masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : TARGET_MASTER_GAIN;

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.95;

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.95;

      // Calidez suave manteniendo claridad de campana en celulares
      const warmth = ctx.createBiquadFilter();
      warmth.type = "lowpass";
      warmth.frequency.value = 4600;
      warmth.Q.value = 0.5;

      musicGain.connect(warmth);
      warmth.connect(comp);
      sfxGain.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(ctx.destination);

      createNoiseBuffer();

      ctx.onstatechange = () => {
        if (ctx.state === "running") {
          unlocked = true;
          if (isPlaying && !schedulerTimer) {
            nextBarTime = ctx.currentTime + 0.05;
            runScheduler();
            schedulerTimer = window.setInterval(runScheduler, 120);
          }
        }
        notify();
      };
    }
    return true;
  }

  function createNoiseBuffer() {
    const length = Math.floor(ctx.sampleRate * 0.6);
    noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  // Truco estándar para desbloquear el altavoz en iOS Safari al primer toque
  function pokeSilentBuffer() {
    if (!ctx) return;
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch (err) {
      // Ignorar si no aplica.
    }
  }

  function notify() {
    if (typeof stateChangeCallback === "function") {
      stateChangeCallback({
        supported: Boolean(AudioCtx),
        playing: isPlaying && !isMuted && Boolean(ctx && ctx.state === "running"),
        muted: isMuted,
        unlocked,
      });
    }
  }

  /* ---- Instrumentos (calibrados para parlantes de celular y PC) ---- */
  function playCelesta(freq, startTime, durationSec, volume) {
    if (!freq || !ctx) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, startTime);

    // Armónico cristalino para destacar con claridad en altavoces pequeños
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    overtoneGain.gain.setValueAtTime(0.24, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(durationSec * 0.72, 1.1));

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.014);
    gain.gain.exponentialRampToValueAtTime(volume * 0.52, startTime + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.8);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(musicGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + durationSec + 0.85);
    osc2.stop(startTime + durationSec + 0.85);
  }

  function playHarp(freq, startTime, volume) {
    if (!freq || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.55);

    osc.connect(gain);
    gain.connect(musicGain);

    osc.start(startTime);
    osc.stop(startTime + 1.6);
  }

  function playPadChord(noteNames, startTime, durationSec, volume) {
    if (!ctx) return;
    noteNames.forEach((name) => {
      const freq = NOTE_HZ[name];
      if (!freq) return;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = "lowpass";
      filter.frequency.value = 1100;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.42);
      gain.gain.setValueAtTime(volume * 0.9, startTime + Math.max(durationSec - 0.5, 0.5));
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(musicGain);

      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.42);
    });
  }

  function playSleighShimmer(startTime, destination, volume) {
    if (!noiseBuffer || !ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 6200;
    filter.Q.value = 2.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    src.start(startTime);
    src.stop(startTime + 0.26);
  }

  /* ---- Programador continuo sin saltos ---- */
  function scheduleBar(bar, startTime) {
    const barDuration = BEAT * 3;
    playPadChord(bar.chord, startTime, barDuration, 0.11);

    bar.arp.forEach((name, idx) => {
      playHarp(NOTE_HZ[name], startTime + idx * BEAT, idx === 0 ? 0.21 : 0.14);
    });

    bar.notes.forEach(([name, offsetBeats, lenBeats]) => {
      playCelesta(NOTE_HZ[name], startTime + offsetBeats * BEAT, lenBeats * BEAT, 0.42);
    });

    if (bar.shimmer) {
      playSleighShimmer(startTime, musicGain, 0.06);
      playSleighShimmer(startTime + 0.11, musicGain, 0.04);
    }
  }

  function runScheduler() {
    if (!isPlaying || !ctx || ctx.state !== "running") return;
    if (nextBarTime < ctx.currentTime - 0.5) {
      nextBarTime = ctx.currentTime + 0.05;
    }
    const lookAhead = 0.3;
    while (nextBarTime < ctx.currentTime + lookAhead) {
      scheduleBar(SCORE[barIndex], nextBarTime);
      nextBarTime += BEAT * 3;
      barIndex = (barIndex + 1) % SCORE.length;
    }
  }

  function startLoop() {
    if (!ensureContext()) return false;
    isPlaying = true;
    pokeSilentBuffer();

    const begin = () => {
      if (ctx.state !== "running") {
        notify();
        return;
      }
      unlocked = true;
      if (masterGain && !isMuted) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(TARGET_MASTER_GAIN, ctx.currentTime, 0.05);
      }
      if (!schedulerTimer) {
        nextBarTime = ctx.currentTime + 0.05;
        runScheduler();
        schedulerTimer = window.setInterval(runScheduler, 120);
      } else {
        runScheduler();
      }
      notify();
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(begin).catch(() => notify());
    } else {
      begin();
    }
    return ctx.state === "running";
  }

  /* ---- Efectos de sonido (SFX) ---- */
  function runSfxWhenReady(fn) {
    if (!ensureContext() || isMuted) return;
    if (ctx.state === "running") {
      fn();
    } else if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (!isMuted && ctx.state === "running") fn();
      }).catch(() => {});
    }
  }

  function playEnvelopeRevealSfx() {
    if (!ensureContext() || isMuted || ctx.state !== "running") return;
    const now = ctx.currentTime + 0.02;
    ["G5", "B5", "D6"].forEach((n, i) => {
      playSfxBell(NOTE_HZ[n], now + i * 0.075, 0.24, 0.8);
    });
    playSleighShimmer(now, sfxGain, 0.09);
  }

  function playEnvelopeOpenSfx() {
    runSfxWhenReady(() => {
      const now = ctx.currentTime;

      // Roce suave de papel al abrir el sobre
      if (noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1100, now);
        filter.frequency.exponentialRampToValueAtTime(2800, now + 0.24);
        filter.Q.value = 0.9;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(sfxGain);
        src.start(now);
        src.stop(now + 0.36);
      }

      // Destello mágico ascendente
      ["G5", "A5", "B5", "D6", "E6", "G6"].forEach((n, i) => {
        playSfxBell(NOTE_HZ[n], now + 0.08 + i * 0.055, 0.18, 0.9);
      });
      playSleighShimmer(now + 0.16, sfxGain, 0.08);
    });
  }

  function playCardRevealSfx() {
    runSfxWhenReady(() => {
      const now = ctx.currentTime + 0.03;
      ["G4", "B4", "D5", "G5", "B5"].forEach((n, i) => {
        playSfxBell(NOTE_HZ[n], now + i * 0.06, 0.18, 1.35);
      });
    });
  }

  function playSoftTapSfx() {
    runSfxWhenReady(() => {
      playSfxBell(NOTE_HZ.D5, ctx.currentTime, 0.16, 0.4);
    });
  }

  function playSfxBell(freq, startTime, volume, duration) {
    if (!freq || !ctx) return;
    const osc = ctx.createOscillator();
    const oscHi = ctx.createOscillator();
    const gain = ctx.createGain();
    const hiGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);
    oscHi.type = "triangle";
    oscHi.frequency.setValueAtTime(freq * 2, startTime);

    hiGain.gain.setValueAtTime(0.22, startTime);
    hiGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.5);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    oscHi.connect(hiGain);
    hiGain.connect(gain);
    gain.connect(sfxGain);

    osc.start(startTime);
    oscHi.start(startTime);
    osc.stop(startTime + duration + 0.05);
    oscHi.stop(startTime + duration + 0.05);
  }

  /* ---- API pública ---- */
  function toggleMute() {
    if (!ensureContext()) return false;

    if (!isPlaying || ctx.state === "suspended") {
      isMuted = false;
      startLoop();
      return true;
    }

    isMuted = !isMuted;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setTargetAtTime(isMuted ? 0 : TARGET_MASTER_GAIN, ctx.currentTime, 0.06);
    if (!isMuted) playSoftTapSfx();
    notify();
    return !isMuted;
  }

  function unlockAndPlay() {
    if (!ensureContext() || isMuted) return false;
    return startLoop();
  }

  function isRunning() {
    return Boolean(ctx && ctx.state === "running");
  }

  function resetMelody() {
    barIndex = 0;
    if (ctx && ctx.state === "running") {
      nextBarTime = ctx.currentTime + 0.05;
    }
  }

  function onStateChange(cb) {
    stateChangeCallback = cb;
  }

  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden && ctx.state === "running") {
      ctx.suspend().then(notify).catch(() => {});
    } else if (!document.hidden && isPlaying && !isMuted && ctx.state === "suspended") {
      ctx.resume().then(() => {
        nextBarTime = ctx.currentTime + 0.08;
        notify();
      }).catch(() => {});
    }
  });

  window.ChristmasAudio = {
    start: startLoop,
    unlockAndPlay,
    isRunning,
    toggleMute,
    resetMelody,
    onStateChange,
    playEnvelopeRevealSfx,
    playEnvelopeOpenSfx,
    playCardRevealSfx,
    playSoftTapSfx,
  };
})(window);
