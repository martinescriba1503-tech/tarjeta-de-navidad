/* ==========================================================
   TARJETA NAVIDEÑA INDUSTRAC S.A.C. 2026
   Secuencia:
   Carga (Papá Noel 0% -> 100%) -> Sobre rojo (Muñeco) -> Carta
   ========================================================== */

(function () {
  "use strict";

  const stage = document.getElementById("app");
  const screens = {
    loading: document.getElementById("screen-loading"),
    envelope: document.getElementById("screen-envelope"),
    card: document.getElementById("screen-card"),
  };

  const btnEnvelope = document.getElementById("btn-envelope");
  const btnReplay = document.getElementById("btn-replay");
  const btnAudio = document.getElementById("btn-audio");
  const envelopeStage = document.querySelector(".envelope-stage");
  const envelopeEl = document.getElementById("envelope");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const loadingPercent = document.getElementById("loading-percent");
  const starsLayer = document.getElementById("stars-layer");
  const snowCanvas = document.getElementById("snow-canvas");
  const teamPhotoImg = document.getElementById("team-photo-img");
  const teamPhotoPlaceholder = document.getElementById("team-photo-placeholder");
  const photoEditBar = document.getElementById("photo-edit-bar");
  const inputCamera = document.getElementById("input-camera");
  const inputGallery = document.getElementById("input-gallery");
  const btnRemovePhoto = document.getElementById("btn-remove-photo");
  const audio = window.ChristmasAudio || null;
  const PHOTO_STORAGE_KEY = "industrac_navidad_2026_photo";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let currentScreen = "loading";
  let isTransitioning = false;
  let loadingRafId = null;
  let pendingTimers = [];

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    pendingTimers.push(id);
    return id;
  }

  function clearPending() {
    while (pendingTimers.length > 0) {
      window.clearTimeout(pendingTimers.pop());
    }
    if (loadingRafId !== null) {
      window.cancelAnimationFrame(loadingRafId);
      loadingRafId = null;
    }
  }

  function setActiveScreen(name) {
    currentScreen = name;
    Object.keys(screens).forEach((key) => {
      const el = screens[key];
      const active = key === name;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-hidden", active ? "false" : "true");
    });
    stage.classList.toggle("is-loading", name === "loading");
    stage.classList.toggle("is-card", name === "card");
    if (window.ChristmasSnow) {
      if (name === "loading") window.ChristmasSnow.pause();
      else window.ChristmasSnow.resume();
    }
  }

  /* ==========================================================
     ESTRELLAS TITILANTES
     ========================================================== */
  function buildStars() {
    if (!starsLayer) return;
    const count = window.innerWidth < 520 ? 34 : 52;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = (Math.random() * 2.2 + 1.1).toFixed(2);
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.left = (Math.random() * 100).toFixed(2) + "%";
      star.style.top = (Math.random() * 100).toFixed(2) + "%";
      star.style.setProperty("--twinkle-dur", (2.2 + Math.random() * 3.4).toFixed(2) + "s");
      star.style.setProperty("--twinkle-delay", (Math.random() * 4).toFixed(2) + "s");
      frag.appendChild(star);
    }
    starsLayer.appendChild(frag);
  }

  /* ==========================================================
     NIEVE LIGERA EN CANVAS
     ========================================================== */
  function initSnow() {
    if (!snowCanvas || !snowCanvas.getContext) return;
    const ctx = snowCanvas.getContext("2d");
    let width = 0;
    let height = 0;
    let flakes = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      snowCanvas.width = Math.round(width * dpr);
      snowCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createFlakes() {
      const total = width < 520 ? 36 : 58;
      flakes = [];
      for (let i = 0; i < total; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2.1 + 0.8,
          vy: Math.random() * 0.72 + 0.3,
          vx: Math.random() * 0.42 - 0.21,
          phase: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.52 + 0.28,
        });
      }
    }

    function drawStatic() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
    }

    function tick() {
      rafId = null;
      if (currentScreen === "loading" || document.hidden) return;
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.014;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.22;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha.toFixed(2)})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    }

    function pause() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function resume() {
      if (prefersReducedMotion) {
        drawStatic();
        return;
      }
      if (!document.hidden && currentScreen !== "loading" && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.ChristmasSnow = { pause, resume };

    resize();
    createFlakes();

    window.addEventListener("resize", () => {
      resize();
      createFlakes();
      if (prefersReducedMotion) drawStatic();
    }, { passive: true });

    if (prefersReducedMotion) {
      drawStatic();
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
      else resume();
    });
  }

  /* ==========================================================
     FLUJO INTERACTIVO
     1. Papá Noel (0% -> 100%)
     2. Sobre rojo con muñeco de nieve
     3. Al hacer clic en el muñeco -> directo a la carta
     ========================================================== */
  function startLoadingScreen() {
    clearPending();
    isTransitioning = true;
    envelopeEl.classList.remove("is-opening");
    envelopeStage.classList.remove("is-opening");
    setProgress(0);
    setActiveScreen("loading");

    const duration = prefersReducedMotion ? 500 : 1750;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const pct = Math.round(eased * 100);
      setProgress(pct);

      if (t < 1) {
        loadingRafId = window.requestAnimationFrame(step);
      } else {
        loadingRafId = null;
        setProgress(100);
        schedule(() => {
          setActiveScreen("envelope");
          if (audio) audio.playEnvelopeRevealSfx();
          isTransitioning = false;
        }, prefersReducedMotion ? 140 : 280);
      }
    }

    loadingRafId = window.requestAnimationFrame(step);
  }

  function openEnvelopeToCard() {
    if (isTransitioning || currentScreen !== "envelope") return;
    isTransitioning = true;

    if (audio) {
      audio.unlockAndPlay();
      audio.playEnvelopeOpenSfx();
    }

    envelopeEl.classList.add("is-opening");
    envelopeStage.classList.add("is-opening");

    const openDelay = prefersReducedMotion ? 200 : 780;
    schedule(() => {
      setActiveScreen("card");
      if (audio) audio.playCardRevealSfx();
      screens.card.scrollTop = 0;
      isTransitioning = false;
    }, openDelay);
  }

  function setProgress(value) {
    progressFill.style.width = value + "%";
    progressBar.setAttribute("aria-valuenow", String(value));
    loadingPercent.textContent = value + "%";
  }

  function updateAudioButton(state) {
    if (!btnAudio) return;
    btnAudio.classList.toggle("is-playing", state.playing);
    btnAudio.classList.toggle("needs-gesture", !state.playing && !state.muted);
    btnAudio.setAttribute("aria-pressed", state.playing ? "true" : "false");
    btnAudio.setAttribute("aria-label", state.playing ? "Silenciar música navideña" : "Activar música navideña");
  }

  if (audio && btnAudio) {
    btnAudio.classList.add("needs-gesture");
    audio.onStateChange(updateAudioButton);
    btnAudio.addEventListener("click", (e) => {
      e.stopPropagation();
      audio.toggleMute();
    });

    // Desbloqueo persistente y compatible con iOS Safari y Android Chrome
    const unlockEvents = ["touchstart", "touchend", "pointerdown", "click", "keydown"];
    const removeUnlockListeners = () => {
      unlockEvents.forEach((evt) => {
        document.removeEventListener(evt, handleFirstGesture, true);
      });
    };
    const handleFirstGesture = (e) => {
      if (e.target && e.target.closest && e.target.closest("#btn-audio")) return;
      audio.unlockAndPlay();
      window.setTimeout(() => {
        if (audio.isRunning()) removeUnlockListeners();
      }, 220);
    };
    unlockEvents.forEach((evt) => {
      document.addEventListener(evt, handleFirstGesture, { capture: true, passive: true });
    });

    // Intento inmediato al cargar (si el navegador permite reproducción automática, suena directo)
    audio.start();
  }

  btnEnvelope.addEventListener("click", openEnvelopeToCard);
  btnReplay.addEventListener("click", () => {
    if (audio) {
      audio.unlockAndPlay();
      audio.playSoftTapSfx();
      audio.resetMelody();
    }
    startLoadingScreen();
  });

  /* ==========================================================
     FOTO INTERACTIVA (CÁMARA O GALERÍA, GUARDADA EN EL DISPOSITIVO)
     ========================================================== */
  function showTeamPhoto(dataUrl) {
    if (!teamPhotoImg || !teamPhotoPlaceholder || !photoEditBar) return;
    if (dataUrl) {
      teamPhotoImg.src = dataUrl;
      teamPhotoImg.classList.remove("is-hidden");
      teamPhotoPlaceholder.classList.add("is-hidden");
      photoEditBar.classList.remove("is-hidden");
    } else {
      teamPhotoImg.removeAttribute("src");
      teamPhotoImg.classList.add("is-hidden");
      teamPhotoPlaceholder.classList.remove("is-hidden");
      photoEditBar.classList.add("is-hidden");
    }
  }

  function compressAndSavePhoto(file) {
    if (!file || !file.type || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 960;
        let w = img.naturalWidth || img.width;
        let h = img.naturalHeight || img.height;
        if (w > maxSide || h > maxSide) {
          const scale = maxSide / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        showTeamPhoto(dataUrl);
        try {
          window.localStorage.setItem(PHOTO_STORAGE_KEY, dataUrl);
        } catch (err) {
          // Si el navegador no permite guardar en localStorage, igual se muestra en pantalla.
        }
        if (audio) audio.playSoftTapSfx();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function initTeamPhoto() {
    if (!inputCamera || !inputGallery || !btnRemovePhoto) return;

    try {
      const saved = window.localStorage.getItem(PHOTO_STORAGE_KEY);
      if (saved) showTeamPhoto(saved);
    } catch (err) {
      // Ignorar si localStorage no está disponible.
    }

    const onFileChange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) compressAndSavePhoto(file);
      e.target.value = "";
    };

    inputCamera.addEventListener("change", onFileChange);
    inputGallery.addEventListener("change", onFileChange);
    btnRemovePhoto.addEventListener("click", () => {
      showTeamPhoto("");
      try {
        window.localStorage.removeItem(PHOTO_STORAGE_KEY);
      } catch (err) {
        // Ignorar.
      }
      if (audio) audio.playSoftTapSfx();
    });
  }

  /* Inicialización */
  buildStars();
  initSnow();
  initTeamPhoto();
  startLoadingScreen();
})();
