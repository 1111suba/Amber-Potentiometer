(() => {
  "use strict";

  /* =========================================================================
   * G1195: AMBER POTENTIOMETER — 5-LEVEL EDITION
   * Single-file HTML5 Canvas puzzle game with Web Audio API procedural SFX,
   * dual coupled motor-gear physics, resonance surges, hardening resin drips,
   * and in-memory best score persistence.
   * ========================================================================= */

  const LOGICAL_W = 960;
  const LOGICAL_H = 540;
  const TOTAL_LEVELS = 5;

  const GAMEPLAY = {
    startingLives: 3,
    maxVoltage: 5,
    freezeDuration: 1.2,
    invulnDuration: 1.55,
    shakeDuration: 0.34,
    dangerFlashDuration: 0.5,
    hintDuration: 3.0,
    nearBandMargin: 0.11,
    wiperKeySpeed: 0.74,
    lowTimeWarningSec: 10,
    maxParticles: 180,
    maxPopups: 12,
    maxRipples: 12,
    maxDpr: 2
  };

  const LAYOUT = {
    motorLeftX: 122,
    motorRightX: 838,
    motorY: 238,
    ringLeftX: 345,
    ringRightX: 615,
    diffGearX: 480,
    ringY: 162,
    ringRadius: 56,
    idlerLeftX: 422,
    idlerRightX: 538,
    floorY: 452,
    holdBarW: 420,
    holdBarH: 14,
    holdBarY: 468
  };

  const UI_COLORS = {
    greenBright: "#4ade80",
    greenSoft: "#86efac",
    amber: "#fbbf24",
    gold: "#fde68a",
    danger: "#ef4444",
    orange: "#f97316",
    cyan: "#7dd3fc"
  };

  const TRACK = {
    x: 190,
    y: 362,
    w: 580,
    h: 32,
    wiperW: 54,
    wiperH: 48
  };

  // Responsive Level 2 color theme object with red-orange gradients
  const LEVEL_2_THEME = {
    id: 2,
    name: "Crimson & Solar Orange",
    palette: [
      "#240608", // Deep Crimson Void
      "#5c1111", // Deep Red
      "#991b1b", // Rich Red
      "#f97316", // Vibrant Orange
      "#fb923c"  // Bright Orange Glow
    ],
    gradients: {
      pageBackground:
        "radial-gradient(circle at 22% 20%, rgba(249, 115, 22, 0.30), transparent 46%), " +
        "radial-gradient(circle at 80% 78%, rgba(185, 28, 28, 0.38), transparent 52%), " +
        "linear-gradient(180deg, #1b0406 0%, #450a0a 55%, #2a0808 100%)",
      frameBorder: "rgba(249, 115, 22, 0.64)",
      frameShadow:
        "0 20px 55px rgba(0, 0, 0, 0.65), 0 0 44px rgba(249, 115, 22, 0.34), inset 0 0 48px rgba(220, 38, 38, 0.22)",
      canvasStops: ["#240608", "#5c1111", "#991b1b"],
      radialGlowStops: ["rgba(249, 115, 22, 0.22)", "rgba(185, 28, 28, 0.14)", "rgba(36, 6, 8, 0)"],
      beamEven: "rgba(249, 115, 22, 0.16)",
      beamOdd: "rgba(251, 146, 60, 0.12)",
      beamMid: "rgba(153, 27, 27, 0.10)",
      beamEnd: "rgba(36, 6, 8, 0)"
    },
    apply(active) {
      const rootStyle = document.documentElement.style;
      if (active) {
        rootStyle.setProperty("--l2-page-bg", this.gradients.pageBackground);
        rootStyle.setProperty("--l2-frame-border", this.gradients.frameBorder);
        rootStyle.setProperty("--l2-frame-shadow", this.gradients.frameShadow);
      }
      document.body.classList.toggle("theme-level-2", Boolean(active));
    }
  };
  const LEVEL_2_PALETTE = LEVEL_2_THEME.palette;

  const LEVEL_CONFIGS = {
    1: {
      id: 1,
      shortName: "Amber Caverns",
      badge: "Level 1/5 • Amber Caverns",
      goal: "⚡ Track the gentle green band for 2.0s — watch out for occasional 🟠 drips!",
      holdRequired: 2.0,
      holdDecay: 0.9,
      bandHalfWidth: 0.048,
      startPos: 0.36,
      targetStart: 0.50,
      driftCenter: 0.50,
      driftMin: 0.36,
      driftMax: 0.64,
      driftAmpA: 0.11,
      driftAmpB: 0.02,
      driftSpeedA: 0.45,
      driftSpeedB: 0.28,
      hasResin: true,
      maxDrips: 2,
      initialDripDelay: 1.5,
      dripInterval: 2.45,
      dripSwell: 0.85,
      dripStartSpeed: 145,
      dripAccel: 260,
      dripMaxSpeed: 310,
      hasSurges: false,
      surgePeriod: 99,
      timeLimit: 40.0,
      fact: "A potentiometer is a voltage divider: moving the wiper changes how the 5V supply is shared. 💡"
    },
    2: {
      id: 2,
      shortName: "Gear Drift",
      badge: "Level 2/5 • Differential Shift",
      goal: "⚙️ Track the tight, fast-drifting green zone & dodge 🟠 resin drips!",
      holdRequired: 4.8,
      holdDecay: 0.20,
      bandHalfWidth: 0.050,
      startPos: 0.25,
      targetStart: 0.65,
      driftAmpA: 0.21,
      driftAmpB: 0.06,
      driftSpeedA: 0.84,
      driftSpeedB: 0.58,
      hasResin: true,
      maxDrips: 2,
      dripInterval: 1.50,
      dripSwell: 0.68,
      dripStartSpeed: 195,
      dripAccel: 450,
      dripMaxSpeed: 475,
      hasSurges: false,
      surgePeriod: 99,
      timeLimit: 42.0,
      fact: "Coupled gears pass angular momentum between rings, turning steady voltage shifts into rhythmic motion. 💡"
    },
    3: {
      id: 3,
      shortName: "Resin Seepage",
      badge: "Level 3/5 • Resin Seepage",
      goal: "🟠 Hold 15.8s inside the drifting green zone & dodge fast resin drips!",
      holdRequired: 15.8,
      holdDecay: 0.18,
      bandHalfWidth: 0.052,
      startPos: 0.50,
      targetStart: 0.34,
      driftAmpA: 0.22,
      driftAmpB: 0.07,
      driftSpeedA: 0.72,
      driftSpeedB: 0.52,
      hasResin: true,
      maxDrips: 4,
      initialDripDelay: 0.75,
      dripInterval: 0.95,
      dripSwell: 0.48,
      dripStartSpeed: 460,
      dripAccel: 980,
      dripMaxSpeed: 860,
      hasSurges: false,
      surgePeriod: 99,
      timeLimit: 50.0,
      fact: "Ancient tree resin hardens into fossilized amber over millions of years—preserving prehistoric motion! 💡"
    },
    4: {
      id: 4,
      shortName: "Resonance Surges",
      badge: "Level 4/5 • Magma Surges (1.35G)",
      goal: "🌋 Watch for gear surges, heavy 1.35G 🟠 drips & catch ⏱️ +5s drops!",
      gravity: 1.35,
      holdRequired: 6.5,
      holdDecay: 0.15,
      bandHalfWidth: 0.060,
      startPos: 0.50,
      targetStart: 0.72,
      driftAmpA: 0.23,
      driftAmpB: 0.09,
      driftSpeedA: 0.66,
      driftSpeedB: 0.48,
      hasResin: true,
      maxDrips: 5,
      initialDripDelay: 0.60,
      dripInterval: 0.78,
      resinSpawnRate: 1.55,
      dripSwell: 0.45,
      dripStartSpeed: 540,
      dripAccel: 1180,
      dripMaxSpeed: 960,
      hasSurges: true,
      surgePeriod: 8.2,
      hasBonusDrops: true,
      bonusInterval: 6.2,
      bonusTimeGain: 5.0,
      timeLimit: 48.0,
      fact: "Electrical resonance happens when coupled oscillators sync up, sending a sudden surge of energy across the circuit! 💡"
    },
    5: {
      id: 5,
      shortName: "Zero-G Finale",
      badge: "Level 5/5 • Zero-G Finale (0.25G)",
      goal: "🪐 Zero-G Finale: dodge max-speed 🟠 drips, catch ⏱️ +6s drops & track surges!",
      gravity: 0.25,
      holdRequired: 7.5,
      holdDecay: 0.14,
      bandHalfWidth: 0.058,
      startPos: 0.50,
      targetStart: 0.28,
      driftAmpA: 0.24,
      driftAmpB: 0.10,
      driftSpeedA: 0.76,
      driftSpeedB: 0.56,
      hasResin: true,
      maxDrips: 6,
      initialDripDelay: 0.55,
      dripInterval: 0.66,
      resinSpawnRate: 1.65,
      dripSwell: 0.42,
      antiGravityThrust: 1.55,
      dripStartSpeed: 680,
      dripAccel: 1580,
      dripMaxSpeed: 1160,
      hasSurges: true,
      surgePeriod: 6.8,
      hasBonusDrops: true,
      bonusInterval: 5.6,
      bonusTimeGain: 6.0,
      timeLimit: 55.0,
      fact: "Precision potentiometers in audio synths and robotics rely on clean wiper contact to keep voltage steady under load. 💡"
    }
  };

  // DOM elements
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const levelBadgeEl = document.getElementById("levelBadge");
  const goalLineEl = document.getElementById("goalLine");
  const screenOverlayEl = document.getElementById("screenOverlay");
  const overlayCardEl = document.getElementById("overlayCard");
  const btnMenu = document.getElementById("btnMenu");
  const btnMute = document.getElementById("btnMute");
  const muteIcon = document.getElementById("muteIcon");
  const btnRestart = document.getElementById("btnRestart");
  const btnLeft = document.getElementById("btnLeft");
  const btnRight = document.getElementById("btnRight");
  const touchControlsEl = document.getElementById("touchControls");

  const hudVoltage = document.getElementById("hudVoltage");
  const hudGears = document.getElementById("hudGears");
  const hudHold = document.getElementById("hudHold");
  const hudResin = document.getElementById("hudResin");
  const hudLives = document.getElementById("hudLives");
  const hudTime = document.getElementById("hudTime");
  const hudBest = document.getElementById("hudBest");
  const lowLifeOverlay = document.getElementById("lowLifeOverlay");

  /* =========================================================================
   * PROCEDURAL WEB AUDIO ENGINE
   * ========================================================================= */
  const Sound = (() => {
    let audioCtx = null;
    let muted = false;
    let lastSlideAt = 0;

    function ensureCtx() {
      if (muted) return null;
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(freq, endFreq, duration, type = "sine", gainVal = 0.08, delay = 0) {
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    return {
      get muted() { return muted; },
      toggleMute() {
        muted = !muted;
        muteIcon.textContent = muted ? "🔇" : "🔊";
      },
      slideTick(pos) {
        const nowMs = performance.now();
        if (nowMs - lastSlideAt < 55) return;
        lastSlideAt = nowMs;
        playTone(220 + pos * 260, 240 + pos * 260, 0.035, "triangle", 0.028);
      },
      enterTarget() {
        playTone(523.25, 659.25, 0.14, "sine", 0.075);
      },
      perfectPulse() {
        playTone(783.99, 987.77, 0.11, "sine", 0.04);
      },
      surgeWarning() {
        playTone(392, 587.33, 0.18, "triangle", 0.07);
      },
      surgeTrigger() {
        playTone(587.33, 880, 0.22, "sawtooth", 0.06);
      },
      dripSwell() {
        playTone(300, 190, 0.16, "sine", 0.035);
      },
      resinHit() {
        playTone(170, 52, 0.28, "sawtooth", 0.12);
        playTone(410, 120, 0.22, "square", 0.06, 0.02);
      },
      thaw() {
        playTone(360, 620, 0.16, "triangle", 0.065);
      },
      bonusCatch() {
        playTone(659.25, 880, 0.1, "sine", 0.075, 0);
        playTone(880, 1174.66, 0.16, "triangle", 0.08, 0.07);
      },
      levelClear() {
        playTone(523.25, 523.25, 0.14, "triangle", 0.09, 0);
        playTone(659.25, 659.25, 0.14, "triangle", 0.09, 0.1);
        playTone(783.99, 783.99, 0.16, "triangle", 0.09, 0.2);
        playTone(1046.5, 1046.5, 0.34, "sine", 0.1, 0.31);
      },
      gameOver() {
        playTone(293.66, 220, 0.2, "sawtooth", 0.07, 0);
        playTone(220, 146.83, 0.35, "sawtooth", 0.08, 0.18);
      },
      click() {
        playTone(440, 580, 0.06, "sine", 0.05);
      }
    };
  })();

  /* =========================================================================
   * GAME STATE (IN-MEMORY ONLY — NO LOCALSTORAGE)
   * ========================================================================= */
  const state = {
    mode: "start", // "start" | "playing" | "level_clear" | "win" | "lose"
    level: 1,
    bestScore: 0,
    runScore: 0,
    stars: 0,
    gravity: 1.0,
    loseReason: "time",

    // Potentiometer & Motors
    wiperPos: 0.5,
    wiperVel: 0,
    targetCenter: 0.5,
    prevTargetCenter: 0.5,
    driftPhaseA: 0.4,
    driftPhaseB: 1.1,
    surgeTimer: 0,
    surgeWarned: false,
    surgeFlash: 0,
    surgeOffset: 0,
    wasInBand: false,
    inBand: false,
    nearBand: false,

    // Timers & Progression
    holdProgress: 0,
    perfectPulseAccum: 0,
    elapsed: 0,
    timeLeft: 0,
    lives: 3,
    freezeTimer: 0,
    invulnTimer: 0,
    dripSpawnTimer: 1.1,
    resinSpawnRate: 1.0,
    bonusSpawnTimer: 3.5,

    // Tutorial hand hint (first 3 seconds on Level 1, disappears after first move)
    hintActive: true,
    hintTimer: 0,
    hasMoved: false,

    // Visual feedback
    shakeTimer: 0,
    dangerFlash: 0,
    bgTime: 0,
    angleMotorA: 0,
    angleMotorB: 0,
    angleRingA: 0,
    angleRingB: 0,
    angleDiffGear: 0,

    // Entities
    drips: [],
    bonusDrops: [],
    particles: [],
    ripples: [],
    popups: [],
    confetti: [],
    ambientMotes: [],
    zeroGCrystals: [],
    zeroGDebris: []
  };

  const input = {
    left: false,
    right: false,
    dragging: false,
    pointerId: null
  };

  const stalactites = [
    { x: 110, w: 48, h: 72 },
    { x: 235, w: 36, h: 56 },
    { x: 325, w: 42, h: 66 },
    { x: 415, w: 34, h: 54 },
    { x: 505, w: 40, h: 62 },
    { x: 595, w: 36, h: 55 },
    { x: 685, w: 44, h: 68 },
    { x: 750, w: 34, h: 50 },
    { x: 855, w: 54, h: 78 }
  ];

  function initAmbientMotes() {
    state.ambientMotes = [];
    for (let i = 0; i < 36; i++) {
      state.ambientMotes.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 1.2 + Math.random() * 2.8,
        vy: -7 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 9,
        alpha: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Pre-populate zero-gravity floating amber crystals & suspended glowing debris
    state.zeroGCrystals = [];
    for (let i = 0; i < 14; i++) {
      const edgeSide = i % 2 === 0 ? 45 + Math.random() * 185 : 730 + Math.random() * 185;
      const x = i < 10 ? edgeSide : 240 + Math.random() * 480;
      const y = i < 10 ? 70 + Math.random() * 390 : (i % 2 === 0 ? 60 + Math.random() * 65 : 425 + Math.random() * 75);
      state.zeroGCrystals.push({
        x,
        y,
        size: 10 + Math.random() * 14,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.45,
        bobAmp: 6 + Math.random() * 9,
        bobSpeed: 0.7 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2
      });
    }

    state.zeroGDebris = [];
    for (let i = 0; i < 24; i++) {
      state.zeroGDebris.push({
        x: 30 + Math.random() * (LOGICAL_W - 60),
        y: 55 + Math.random() * (LOGICAL_H - 95),
        size: 2.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.9,
        bobAmp: 4 + Math.random() * 8,
        driftAmp: 4 + Math.random() * 7,
        speed: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        kind: i % 3 // 0: shard, 1: ring, 2: glowing fleck
      });
    }
  }
  initAmbientMotes();

  /* =========================================================================
   * HELPER UTILITIES & PARTICLE EFFECTS
   * ========================================================================= */
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function spawnParticles(x, y, count, color, speed = 130, gravity = 140, size = 4) {
    for (let i = 0; i < count; i++) {
      if (state.particles.length >= GAMEPLAY.maxParticles) {
        state.particles.shift();
      }
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 25,
        gravity,
        life: 0.38 + Math.random() * 0.42,
        maxLife: 0.8,
        size: size * (0.6 + Math.random() * 0.8),
        color
      });
    }
  }

  function spawnRipple(x, y, color, maxRadius = 62) {
    if (state.ripples.length >= GAMEPLAY.maxRipples) state.ripples.shift();
    state.ripples.push({
      x,
      y,
      radius: 14,
      maxRadius,
      color,
      life: 0.42,
      maxLife: 0.42
    });
  }

  function spawnPopup(x, y, text, color = UI_COLORS.gold) {
    if (state.popups.length >= GAMEPLAY.maxPopups) state.popups.shift();
    state.popups.push({
      x,
      y,
      vy: -48,
      text,
      color,
      life: 1.05,
      maxLife: 1.05
    });
  }

  function spawnConfetti() {
    state.confetti = [];
    const colors = ["#fbbf24", "#fde68a", "#22c55e", "#f97316", "#fffbeb", "#f59e0b"];
    for (let i = 0; i < 105; i++) {
      state.confetti.push({
        x: LOGICAL_W * (0.12 + Math.random() * 0.76),
        y: -20 - Math.random() * 180,
        vx: (Math.random() - 0.5) * 200,
        vy: 90 + Math.random() * 195,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 9,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        color: colors[i % colors.length]
      });
    }
  }

  function setGravity(value, announce = false) {
    const num = Number(value);
    if (!Number.isFinite(num)) return state.gravity;
    state.gravity = clamp(num, 0.1, 3.0);
    if (announce && state.mode === "playing") {
      spawnPopup(480, 95, `🪐 Gravity: ${state.gravity.toFixed(2)}G`, "#fde68a");
      updateHud();
    }
    return state.gravity;
  }
  window.setGravity = (v) => setGravity(v, true);

  function updateLevel4InitializationScript(spawnRate = 1.55) {
    const rate = clamp(Number(spawnRate) || 1.55, 0.5, 3.0);
    LEVEL_CONFIGS[4].resinSpawnRate = rate;
    LEVEL_CONFIGS[4].maxDrips = 5;
    LEVEL_CONFIGS[4].dripInterval = 0.78;
    LEVEL_CONFIGS[4].dripStartSpeed = 540;
    LEVEL_CONFIGS[4].dripAccel = 1180;
    LEVEL_CONFIGS[4].dripMaxSpeed = 960;
    state.resinSpawnRate = rate;
    state.dripSpawnTimer = 0.60;
    return rate;
  }
  window.updateLevel4InitializationScript = updateLevel4InitializationScript;

  /* =========================================================================
   * LEVEL START & REFACTORED UI SCREEN RENDERING
   * ========================================================================= */
  function applyLevelTheme(levelNum) {
    LEVEL_2_THEME.apply(levelNum === 2);
    document.body.classList.toggle("theme-level-3", levelNum === 3);
    document.body.classList.toggle("theme-level-4", levelNum === 4);
    document.body.classList.toggle("theme-level-5", levelNum === 5);
  }

  function renderOverlayCard({
    badge,
    title,
    subtitle = "",
    starsHtml = "",
    stats = [],
    fact = "",
    extraHtml = "",
    primaryBtn,
    secondaryBtn = null
  }) {
    touchControlsEl.style.display = "none";
    const statsMarkup = stats.length
      ? `<div class="stats-row">${stats.map((s) => `<div class="stat-chip">${s}</div>`).join("")}</div>`
      : "";
    const secondaryMarkup = secondaryBtn
      ? `<button class="btn-secondary" id="overlaySecondaryBtn" type="button">${secondaryBtn.label}</button>`
      : "";

    overlayCardEl.innerHTML = `
      <div class="title-badge">${badge}</div>
      <h1>${title}</h1>
      ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ""}
      ${starsHtml}
      ${extraHtml}
      ${statsMarkup}
      ${fact ? `<div class="fact-card">${fact}</div>` : ""}
      <div class="btn-row">
        <button class="btn-primary" id="overlayPrimaryBtn" type="button">${primaryBtn.label}</button>
        ${secondaryMarkup}
      </div>
    `;
    screenOverlayEl.classList.remove("hidden");

    document.getElementById("overlayPrimaryBtn").addEventListener("click", () => {
      Sound.click();
      primaryBtn.onClick();
    });
    if (secondaryBtn) {
      document.getElementById("overlaySecondaryBtn").addEventListener("click", () => {
        Sound.click();
        secondaryBtn.onClick();
      });
    }
  }

  function startLevel(levelNum, keepScore = false) {
    const cfg = LEVEL_CONFIGS[levelNum];
    if (!keepScore && levelNum === 1) {
      state.runScore = 0;
    }
    state.mode = "playing";
    state.level = levelNum;
    setGravity(cfg.gravity !== undefined ? cfg.gravity : 1.0, false);
    state.resinSpawnRate = cfg.resinSpawnRate !== undefined ? cfg.resinSpawnRate : 1.0;
    state.wiperPos = cfg.startPos;
    state.wiperVel = 0;
    state.targetCenter = cfg.targetStart;
    state.prevTargetCenter = cfg.targetStart;
    state.driftPhaseA = levelNum === 1 ? 0 : 0.5;
    state.driftPhaseB = levelNum === 1 ? 0 : 1.4;
    state.surgeTimer = cfg.surgePeriod;
    state.surgeWarned = false;
    state.surgeFlash = 0;
    state.surgeOffset = 0;
    state.holdProgress = 0;
    state.perfectPulseAccum = 0;
    state.wasInBand = false;
    state.inBand = false;
    state.nearBand = false;
    state.elapsed = 0;
    state.timeLeft = cfg.timeLimit;
    state.lives = GAMEPLAY.startingLives;
    state.freezeTimer = 0;
    state.invulnTimer = 0;
    state.dripSpawnTimer = cfg.initialDripDelay !== undefined ? cfg.initialDripDelay : 1.05;
    if (levelNum === 4) {
      updateLevel4InitializationScript(cfg.resinSpawnRate || 1.45);
    }
    state.bonusSpawnTimer = 3.2;
    state.hintActive = levelNum === 1;
    state.hintTimer = 0;
    state.hasMoved = false;
    state.shakeTimer = 0;
    state.dangerFlash = 0;
    state.drips = [];
    state.bonusDrops = [];
    state.particles = [];
    state.ripples = [];
    state.popups = [];
    state.confetti = [];

    levelBadgeEl.textContent = cfg.badge;
    goalLineEl.textContent = cfg.goal;
    applyLevelTheme(levelNum);
    touchControlsEl.style.display = "flex";
    screenOverlayEl.classList.add("hidden");
    updateHud();
  }

  function renderStartScreen() {
    state.mode = "start";
    state.level = 1;
    state.wiperPos = 0.5;
    state.targetCenter = 0.5;
    levelBadgeEl.textContent = `G1195 • ${TOTAL_LEVELS} Levels`;
    goalLineEl.textContent = LEVEL_CONFIGS[1].goal;
    applyLevelTheme(0);

    const levelButtonsHtml = [1, 2, 3, 4, 5].map((num) => {
      const c = LEVEL_CONFIGS[num];
      return `
        <button class="level-tile" data-level="${num}" type="button">
          <span class="lvl-num">Level ${num}</span>
          <span class="lvl-name">${c.shortName}</span>
        </button>
      `;
    }).join("");

    renderOverlayCard({
      badge: `Fossilized Amber Caverns • ${TOTAL_LEVELS} Stages`,
      title: "Amber Potentiometer ⚡🟠",
      subtitle: "Slide the wiper to divide 5V between twin motors, balance coupled puzzle rings, and survive hardening resin drips.",
      extraHtml: `<div class="level-grid">${levelButtonsHtml}</div>`,
      primaryBtn: { label: "Play From Level 1 ⚡", onClick: () => startLevel(1, false) }
    });

    overlayCardEl.querySelectorAll(".level-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = Number(btn.getAttribute("data-level"));
        Sound.click();
        startLevel(lvl, false);
      });
    });
  }

  const LEVEL_COMPLETE_COPY = {
    1: { title: "Amber Caverns Cleared! ⚡", subtitle: "Voltage balanced across the gentle drift!" },
    2: { title: "Gear Drift Mastered! ⚙️", subtitle: "You tracked the narrower band and dodged fast drips!" },
    3: { title: "Resin Seepage Survived! 🟠", subtitle: "Steady focus through 15.8s of violet cavern drips!" },
    4: { title: "Resonance Surges Tamed! ⚡", subtitle: "You rode the magma surges and caught bonus time!" },
    5: { title: "Zero-G Finale Cleared! 🪐", subtitle: "All five caverns synchronized under zero gravity!" }
  };

  function ShowLevelCompletePopup(level) {
    const cfg = LEVEL_CONFIGS[level];
    const copy = LEVEL_COMPLETE_COPY[level] || { title: `${cfg.shortName} Cleared! ✨`, subtitle: "" };
    state.mode = "level_clear";
    Sound.levelClear();

    const basePts = 400 + level * 150;
    const timePts = cfg.timeLimit > 0
      ? Math.round(state.timeLeft * 20)
      : Math.max(0, Math.round(320 - state.elapsed * 15));
    const livesPts = cfg.hasResin ? state.lives * 150 : 0;
    const levelPts = basePts + timePts + livesPts;

    state.runScore += levelPts;
    if (state.runScore > state.bestScore) {
      state.bestScore = state.runScore;
    }

    let levelStars = 1;
    if (cfg.hasResin) {
      if (state.lives === 3 && state.timeLeft >= 10) levelStars = 3;
      else if (state.lives >= 2 && state.timeLeft >= 4) levelStars = 2;
    } else {
      if (state.timeLeft >= 20) levelStars = 3;
      else if (state.timeLeft >= 10) levelStars = 2;
    }
    state.stars = levelStars;
    const starStr = "⭐".repeat(levelStars) + "☆".repeat(3 - levelStars);

    if (level === TOTAL_LEVELS) {
      spawnConfetti();
    }
    updateHud();

    const isFinal = level >= TOTAL_LEVELS;
    const nextCfg = !isFinal ? LEVEL_CONFIGS[level + 1] : null;
    const stats = cfg.hasResin
      ? [`❤️ Lives: ${state.lives}/${GAMEPLAY.startingLives}`, `⏱️ Left: ${state.timeLeft.toFixed(1)}s`, `✨ +${levelPts} pts`, `🏆 Total: ${state.runScore}`]
      : [`⏱️ ${cfg.timeLimit > 0 ? `Left: ${state.timeLeft.toFixed(1)}s` : `Time: ${state.elapsed.toFixed(1)}s`}`, `✨ +${levelPts} pts`, `🏆 Total: ${state.runScore}`];

    renderOverlayCard({
      badge: `Level ${level} of ${TOTAL_LEVELS} Complete ✨`,
      title: copy.title,
      subtitle: copy.subtitle,
      starsHtml: `<div class="stars-display" aria-label="${levelStars} out of 3 stars">${starStr}</div>`,
      stats,
      fact: cfg.fact,
      primaryBtn: isFinal
        ? { label: "Claim Grand Trophy 🏆", onClick: () => showWinScreen(true) }
        : { label: `Level ${level + 1}: ${nextCfg.shortName} ➡️`, onClick: () => startLevel(level + 1, true) },
      secondaryBtn: { label: `Replay Level ${level} 🔁`, onClick: () => startLevel(level, false) }
    });
  }

  function showWinScreen(fromLevelPopup = false) {
    const cfg = LEVEL_CONFIGS[TOTAL_LEVELS];
    state.mode = "win";
    if (!fromLevelPopup) {
      Sound.levelClear();
      spawnConfetti();
      const livesBonus = state.lives * 300;
      const timeBonus = Math.round(state.timeLeft * 25);
      state.runScore += 1000 + livesBonus + timeBonus;
      if (state.runScore > state.bestScore) {
        state.bestScore = state.runScore;
      }
    }

    let stars = 1;
    if (state.lives === GAMEPLAY.startingLives && state.timeLeft >= 12) stars = 3;
    else if (state.lives >= 2 && state.timeLeft >= 5) stars = 2;
    state.stars = stars;
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);

    updateHud();
    renderOverlayCard({
      badge: `All ${TOTAL_LEVELS} Caverns Synchronized 🏆`,
      title: "Grand Victory! ⚡✨",
      starsHtml: `<div class="stars-display" aria-label="${stars} out of 3 stars">${starStr}</div>`,
      stats: [`❤️ Lives: ${state.lives}/${GAMEPLAY.startingLives}`, `⏱️ Left: ${state.timeLeft.toFixed(1)}s`, `🏆 Score: ${state.runScore}`],
      fact: cfg.fact,
      primaryBtn: { label: "Play Again 🔁", onClick: () => startLevel(1, false) },
      secondaryBtn: { label: "Level Select 🧭", onClick: () => renderStartScreen() }
    });
  }

  function showLoseScreen(reason) {
    const cfg = LEVEL_CONFIGS[state.level];
    state.mode = "lose";
    state.loseReason = reason;
    Sound.gameOver();
    updateHud();

    renderOverlayCard({
      badge: `Level ${state.level} Halted 💥`,
      title: reason === "hits" ? "Encased in Resin! 🟠" : "Time Expired! ⏱️",
      subtitle: reason === "hits"
        ? "3 hardening drips froze the wiper! Watch the ceiling swells and slide aside right before they drop."
        : "So close! Stay inside the green zone to charge stability faster.",
      stats: [`✨ Hold: ${Math.round((state.holdProgress / cfg.holdRequired) * 100)}%`, `🏆 Best: ${state.bestScore}`],
      primaryBtn: { label: "Try again 🔁", onClick: () => startLevel(state.level, false) },
      secondaryBtn: { label: "Level Select 🧭", onClick: () => renderStartScreen() }
    });
  }

  /* =========================================================================
   * RESIN DRIP SPAWNING & COLLISION (LEVELS 3–5)
   * ========================================================================= */
  function spawnResinDrip(cfg) {
    if (state.drips.length >= cfg.maxDrips) return;

    const minGap = cfg.maxDrips >= 6 ? 68 : cfg.maxDrips >= 4 ? 76 : 96;
    let candX = null;

    for (let attempt = 0; attempt < 4; attempt++) {
      let normX = Math.random();
      if (attempt < 2 && Math.random() < 0.56) {
        const anchor = Math.random() < 0.65 ? state.wiperPos : state.targetCenter;
        normX = clamp(anchor + (Math.random() - 0.5) * 0.24, 0.04, 0.96);
      } else {
        normX = 0.04 + Math.random() * 0.92;
      }

      const tryX = TRACK.x + normX * TRACK.w;
      const overlaps = state.drips.some((d) => Math.abs(d.x - tryX) < minGap);
      if (!overlaps) {
        candX = tryX;
        break;
      }
    }
    if (candX === null) return;

    state.drips.push({
      x: candX,
      y: 54,
      vy: 0,
      radius: 13,
      state: "forming",
      swellTimer: 0,
      swellDuration: cfg.dripSwell,
      hitChecked: false
    });
    Sound.dripSwell();
  }

  function sweptCircleIntersectsRect(cx, prevY, nextY, cr, rx, ry, rw, rh) {
    // Check closest point between the vertical sweep segment [minY, maxY] and AABB
    const closestX = clamp(cx, rx, rx + rw);
    const dx = cx - closestX;
    const segTop = Math.min(prevY, nextY);
    const segBot = Math.max(prevY, nextY);
    let dy = 0;
    if (segBot < ry) dy = ry - segBot;
    else if (segTop > ry + rh) dy = segTop - (ry + rh);
    return dx * dx + dy * dy <= cr * cr;
  }

  /* =========================================================================
   * UPDATE LOOP (60 FPS DELTA TIME)
   * ========================================================================= */
  function markFirstMove() {
    if (!state.hasMoved) {
      state.hasMoved = true;
      state.hintActive = false;
    }
  }

  function moveWiperTo(nextPos) {
    const clamped = clamp(nextPos, 0, 1);
    if (Math.abs(clamped - state.wiperPos) > 0.002) {
      markFirstMove();
      Sound.slideTick(clamped);
    }
    state.wiperPos = clamped;
  }

  function update(dt) {
    state.bgTime += dt;

    // Ambient cavern motes (weightless orbital drift in Level 5; brisk embers in Level 4)
    const emberMult = state.level === 4 ? 2.4 : 1;
    for (const m of state.ambientMotes) {
      if (state.level === 5) {
        m.x += Math.cos(state.bgTime * 0.65 + m.phase) * 8 * dt;
        m.y += Math.sin(state.bgTime * 0.55 + m.phase * 1.3) * 7 * dt;
      } else {
        m.x += (m.vx * dt + Math.sin(state.bgTime * (state.level === 4 ? 2.2 : 0.8) + m.phase) * 7 * dt);
        m.y += m.vy * emberMult * dt;
      }
      if (m.y < -10) {
        m.y = LOGICAL_H + 10;
        m.x = Math.random() * LOGICAL_W;
      } else if (m.y > LOGICAL_H + 10) {
        m.y = -10;
      }
      if (m.x < -10) m.x = LOGICAL_W + 10;
      if (m.x > LOGICAL_W + 10) m.x = -10;
    }

    if (state.level === 5) {
      for (const c of state.zeroGCrystals) {
        c.rot += c.vRot * dt;
      }
      for (const d of state.zeroGDebris) {
        d.rot += d.vRot * dt;
      }
    }

    if (state.mode === "win" || (state.mode === "level_clear" && state.confetti.length > 0)) {
      for (const c of state.confetti) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vRot * dt;
        c.vx *= 0.995;
        if (c.y > LOGICAL_H + 30) {
          c.y = -20;
          c.x = LOGICAL_W * (0.1 + Math.random() * 0.8);
        }
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.vy += p.gravity * state.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const rp = state.ripples[i];
      rp.life -= dt;
      if (rp.life <= 0) state.ripples.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.y += pop.vy * dt;
      pop.life -= dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }

    // Motors & coupled puzzle rings rotate smoothly with live voltage
    const va = GAMEPLAY.maxVoltage * state.wiperPos;
    const vb = GAMEPLAY.maxVoltage * (1 - state.wiperPos);
    const speedA = 0.55 + (va / GAMEPLAY.maxVoltage) * 4.4;
    const speedB = 0.55 + (vb / GAMEPLAY.maxVoltage) * 4.4;
    state.angleMotorA += speedA * dt;
    state.angleMotorB -= speedB * dt;
    state.angleRingA += speedA * 0.58 * dt;
    state.angleRingB -= speedB * 0.58 * dt;
    state.angleDiffGear += (speedA - speedB) * 0.85 * dt;

    if (state.mode !== "playing") return;

    const cfg = LEVEL_CONFIGS[state.level];
    state.elapsed += dt;

    if (state.hintActive) {
      state.hintTimer += dt;
      if (state.hintTimer >= GAMEPLAY.hintDuration) {
        state.hintActive = false;
      }
    }

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.dangerFlash > 0) state.dangerFlash = Math.max(0, state.dangerFlash - dt);
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.surgeFlash > 0) state.surgeFlash = Math.max(0, state.surgeFlash - dt);

    // Freeze countdown when struck by hardening resin
    if (state.freezeTimer > 0) {
      state.freezeTimer = Math.max(0, state.freezeTimer - dt);
      if (state.freezeTimer === 0) {
        Sound.thaw();
        const wx = TRACK.x + state.wiperPos * TRACK.w;
        spawnParticles(wx, TRACK.y, 16, UI_COLORS.amber, 160, 200, 4.5);
        spawnPopup(wx, TRACK.y - 42, "THAWED!", UI_COLORS.gold);
      }
    } else {
      const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (moveDir !== 0 && !input.dragging) {
        const targetVel = moveDir * GAMEPLAY.wiperKeySpeed;
        state.wiperVel += (targetVel - state.wiperVel) * Math.min(1, dt * 14);
        moveWiperTo(state.wiperPos + state.wiperVel * dt);
      } else {
        state.wiperVel *= Math.pow(0.001, dt);
      }
    }

    // Resonance Surges (Levels 4–5): telegraph then smoothly invert surge offset
    if (cfg.hasSurges) {
      state.surgeTimer -= dt;
      if (!state.surgeWarned && state.surgeTimer <= 1.0) {
        state.surgeWarned = true;
        Sound.surgeWarning();
        spawnPopup(480, 110, "⚡ GEAR SURGE INCOMING!", "#fde68a");
      }
      if (state.surgeTimer <= 0) {
        state.surgeTimer = cfg.surgePeriod;
        state.surgeWarned = false;
        state.surgeFlash = 0.65;
        state.driftPhaseA += Math.PI * 0.85;
        Sound.surgeTrigger();
        spawnParticles(480, 162, 18, "#fbbf24", 180, 40, 4);
        spawnPopup(480, 118, "⚡ SURGE SHIFT!", "#4ade80");
      }
    }

    // Coupled gear drift for target band
    state.prevTargetCenter = state.targetCenter;
    if (cfg.driftAmpA > 0) {
      state.driftPhaseA += dt * (cfg.driftSpeedA + 0.14 * (va / 5));
      state.driftPhaseB += dt * (cfg.driftSpeedB + 0.14 * (vb / 5));
      const baseCenter = cfg.driftCenter !== undefined ? cfg.driftCenter : 0.50;
      const minBound = cfg.driftMin !== undefined ? cfg.driftMin : 0.15;
      const maxBound = cfg.driftMax !== undefined ? cfg.driftMax : 0.85;
      const desired = clamp(
        baseCenter
          + cfg.driftAmpA * Math.sin(state.driftPhaseA)
          + cfg.driftAmpB * Math.sin(state.driftPhaseB * 1.42),
        minBound,
        maxBound
      );
      state.targetCenter += (desired - state.targetCenter) * Math.min(1, dt * 3.1);
    }

    // Band evaluation (green = perfect, amber = near)
    const dist = Math.abs(state.wiperPos - state.targetCenter);
    state.inBand = dist <= cfg.bandHalfWidth;
    state.nearBand = !state.inBand && dist <= cfg.bandHalfWidth + GAMEPLAY.nearBandMargin;

    if (state.inBand && !state.wasInBand) {
      Sound.enterTarget();
      const wx = TRACK.x + state.wiperPos * TRACK.w;
      spawnParticles(wx, TRACK.y, 10, UI_COLORS.greenBright, 90, 60, 3.5);
      spawnRipple(wx, TRACK.y, UI_COLORS.greenBright, 58);
    }
    state.wasInBand = state.inBand;

    if (state.inBand) {
      state.holdProgress = Math.min(cfg.holdRequired, state.holdProgress + dt);
      state.perfectPulseAccum += dt;
      if (state.perfectPulseAccum >= 0.45) {
        state.perfectPulseAccum = 0;
        Sound.perfectPulse();
        const wx = TRACK.x + state.wiperPos * TRACK.w;
        spawnParticles(wx, TRACK.y - 6, 4, "#4ade80", 55, -20, 3);
      }
    } else if (state.freezeTimer <= 0) {
      state.holdProgress = Math.max(0, state.holdProgress - cfg.holdDecay * dt);
    }

    // Level Win Check (triggers popup for all levels 1 through 5)
    if (state.holdProgress >= cfg.holdRequired) {
      ShowLevelCompletePopup(state.level);
      return;
    }

    // Countdown timer
    if (cfg.timeLimit > 0) {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      if (state.timeLeft <= 0) {
        showLoseScreen("time");
        return;
      }
    }

    // Resin Drips (Levels 3–5)
    if (cfg.hasResin) {
      state.dripSpawnTimer -= dt;
      if (state.dripSpawnTimer <= 0) {
        spawnResinDrip(cfg);
        const progressRatio = state.holdProgress / cfg.holdRequired;
        const effectiveInterval = (cfg.dripInterval - progressRatio * 0.26) / Math.max(0.25, state.resinSpawnRate);
        state.dripSpawnTimer = Math.max(0.32, effectiveInterval) + Math.random() * 0.18;
      }

      const wx = TRACK.x + state.wiperPos * TRACK.w;
      const wiperRectX = wx - TRACK.wiperW * 0.5;
      const wiperRectY = TRACK.y - TRACK.wiperH * 0.5;

      for (let i = state.drips.length - 1; i >= 0; i--) {
        const d = state.drips[i];
        if (d.state === "forming") {
          d.swellTimer += dt;
          if (d.swellTimer >= d.swellDuration) {
            d.state = "falling";
            d.vy = cfg.dripStartSpeed || 160;
          }
        } else if (d.state === "falling") {
          const prevY = d.y;
          const gravScale = state.gravity;
          if (state.level === 5) {
            // Zero-gravity hazard update: inverted anti-gravity propulsion accelerates downward velocity
            const thrust = cfg.antiGravityThrust || 1.55;
            d.vy = Math.min(cfg.dripMaxSpeed, d.vy + (cfg.dripAccel || 380) * thrust * dt);
          } else {
            const maxDripV = cfg.dripMaxSpeed * Math.max(0.6, gravScale);
            d.vy = Math.min(maxDripV, d.vy + (cfg.dripAccel || 380) * Math.max(0.45, gravScale) * dt);
          }
          d.y += d.vy * dt;

          // Swept collision matches the rounded droplet bulb center (d.y + 2) with zero tunneling
          if (!d.hitChecked && sweptCircleIntersectsRect(d.x, prevY + 2, d.y + 2, d.radius * 0.9, wiperRectX, wiperRectY, TRACK.wiperW, TRACK.wiperH)) {
            d.hitChecked = true;
            state.drips.splice(i, 1);

            if (state.invulnTimer <= 0 && state.freezeTimer <= 0) {
              state.lives -= 1;
              state.freezeTimer = GAMEPLAY.freezeDuration;
              state.invulnTimer = GAMEPLAY.invulnDuration;
              state.shakeTimer = GAMEPLAY.shakeDuration;
              state.dangerFlash = GAMEPLAY.dangerFlashDuration;
              Sound.resinHit();
              spawnParticles(wx, TRACK.y, 22, UI_COLORS.orange, 190, 220, 5);
              spawnParticles(wx, TRACK.y, 10, UI_COLORS.danger, 150, 160, 4);
              spawnRipple(wx, TRACK.y, UI_COLORS.danger, 72);
              spawnPopup(wx, TRACK.y - 46, "💥 FROZEN! -1 ❤️", "#fca5a5");

              if (state.lives <= 0) {
                updateHud();
                showLoseScreen("hits");
                return;
              }
            } else {
              spawnParticles(d.x, d.y, 10, "#fbbf24", 110, 160, 3.5);
            }
            continue;
          }

          if (d.y >= TRACK.y + 20) {
            spawnParticles(d.x, TRACK.y + 16, 9, "#f59e0b", 95, 190, 3.5);
            state.drips.splice(i, 1);
          }
        }
      }
    }

    // Special Bonus Time Drops (Levels 4–5)
    if (cfg.hasBonusDrops) {
      state.bonusSpawnTimer -= dt;
      if (state.bonusSpawnTimer <= 0 && state.bonusDrops.length < 2) {
        const normX = 0.08 + Math.random() * 0.84;
        const candX = TRACK.x + normX * TRACK.w;
        const overlapsHazard = state.drips.some((d) => Math.abs(d.x - candX) < 72);
        if (!overlapsHazard) {
          state.bonusDrops.push({
            x: candX,
            y: 52,
            vy: 140,
            radius: 15,
            gain: cfg.bonusTimeGain,
            phase: Math.random() * Math.PI * 2
          });
          state.bonusSpawnTimer = cfg.bonusInterval + Math.random() * 1.6;
        } else {
          state.bonusSpawnTimer = 0.6;
        }
      }

      const wx = TRACK.x + state.wiperPos * TRACK.w;
      const wiperRectX = wx - TRACK.wiperW * 0.5;
      const wiperRectY = TRACK.y - TRACK.wiperH * 0.5;

      for (let i = state.bonusDrops.length - 1; i >= 0; i--) {
        const b = state.bonusDrops[i];
        const prevY = b.y;
        if (state.level === 5) {
          b.vy = Math.min(310, b.vy + 220 * dt);
        } else {
          b.vy = Math.min(215 * Math.max(0.6, state.gravity), b.vy + 75 * state.gravity * dt);
        }
        b.y += b.vy * dt;

        if (sweptCircleIntersectsRect(b.x, prevY, b.y, b.radius + 3, wiperRectX, wiperRectY, TRACK.wiperW, TRACK.wiperH)) {
          state.timeLeft += b.gain;
          state.runScore += 150;
          if (state.runScore > state.bestScore) state.bestScore = state.runScore;
          Sound.bonusCatch();
          spawnParticles(b.x, b.y, 18, "#4ade80", 150, 80, 4.5);
          spawnParticles(b.x, b.y, 10, "#fde68a", 120, 60, 3.5);
          spawnRipple(wx, TRACK.y, "#fde68a", 66);
          spawnPopup(wx, TRACK.y - 48, `⏱️ +${b.gain.toFixed(0)}s!`, "#86efac");
          state.bonusDrops.splice(i, 1);
          continue;
        }

        if (b.y >= TRACK.y + 20) {
          spawnParticles(b.x, TRACK.y + 16, 7, "#4ade80", 70, 140, 3);
          state.bonusDrops.splice(i, 1);
        }
      }
    }

    updateHud();
  }

  /* =========================================================================
   * HUD SYNCHRONIZATION (DIFF-CACHED TO PREVENT LAYOUT JITTER)
   * ========================================================================= */
  const hudCache = new WeakMap();
  function syncPill(el, text, cls, visible = true) {
    const prev = hudCache.get(el) || {};
    if (prev.visible !== visible) {
      el.style.display = visible ? "inline-flex" : "none";
      prev.visible = visible;
    }
    if (visible) {
      if (prev.text !== text) {
        el.textContent = text;
        prev.text = text;
      }
      if (prev.cls !== cls) {
        el.className = cls;
        prev.cls = cls;
      }
    }
    hudCache.set(el, prev);
  }

  function updateHud() {
    const cfg = LEVEL_CONFIGS[state.level];
    const va = 5 * state.wiperPos;
    const vb = 5 * (1 - state.wiperPos);

    syncPill(hudVoltage, `⚡ ${va.toFixed(2)}V / ${vb.toFixed(2)}V`, "hud-pill");

    if (state.freezeTimer > 0) {
      syncPill(hudGears, `⚙️ Frozen ${state.freezeTimer.toFixed(1)}s`, "hud-pill warn");
    } else if (cfg.hasSurges && state.surgeWarned) {
      syncPill(hudGears, "⚙️ Surge!", "hud-pill warn");
    } else if (state.inBand) {
      syncPill(hudGears, "⚙️ Locked", "hud-pill perfect");
    } else {
      syncPill(hudGears, cfg.driftAmpA > 0 ? "⚙️ Drifting" : "⚙️ Balancing", "hud-pill");
    }

    const pct = Math.round((state.holdProgress / cfg.holdRequired) * 100);
    syncPill(hudHold, state.inBand ? `✨ ${pct}% Hold!` : `✨ ${pct}%`, state.inBand ? "hud-pill perfect" : "hud-pill");

    if (cfg.hasResin) {
      const wx = TRACK.x + state.wiperPos * TRACK.w;
      const threat = state.drips.some((d) => Math.abs(d.x - wx) <= TRACK.wiperW * 0.5 + d.radius * 0.9);
      syncPill(
        hudResin,
        state.freezeTimer > 0 ? "🟠 Hardened!" : threat ? "🟠 Incoming!" : `🟠 Drips: ${state.drips.length}`,
        threat || state.freezeTimer > 0 ? "hud-pill warn" : "hud-pill",
        true
      );

      const hearts = "❤️".repeat(Math.max(0, state.lives)) + "🖤".repeat(Math.max(0, GAMEPLAY.startingLives - state.lives));
      syncPill(hudLives, hearts, state.lives === 1 ? "hud-pill warn" : "hud-pill", true);
    } else {
      syncPill(hudResin, "", "hud-pill", false);
      syncPill(hudLives, "", "hud-pill", false);
    }

    if (cfg.timeLimit > 0) {
      syncPill(
        hudTime,
        `⏱️ ${state.timeLeft.toFixed(1)}s`,
        state.timeLeft <= GAMEPLAY.lowTimeWarningSec && state.mode === "playing" ? "hud-pill warn" : "hud-pill"
      );
    } else {
      syncPill(hudTime, `⏱️ ${state.elapsed.toFixed(1)}s`, "hud-pill");
    }

    syncPill(hudBest, `🏆 Best: ${state.bestScore}`, "hud-pill");

    const showLowLife = state.mode === "playing" && Boolean(cfg.hasResin) && state.lives === 1;
    if (lowLifeOverlay._visible !== showLowLife) {
      lowLifeOverlay.classList.toggle("visible", showLowLife);
      lowLifeOverlay._visible = showLowLife;
    }
  }

  /* =========================================================================
   * CANVAS RENDERING (WARM FOSSIL-AMBER PALETTE)
   * ========================================================================= */
  function drawRoundedRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawGear(cx, cy, outerR, innerR, teeth, angle, fillStyle, strokeStyle, spokeCount = 5) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.22;
      const a2 = a0 + step * 0.48;
      const a3 = a0 + step * 0.72;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.68, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(22, 10, 3, 0.78)";
    ctx.fill();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    for (let s = 0; s < spokeCount; s++) {
      const sa = (s * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * innerR * 0.68, Math.sin(sa) * innerR * 0.68);
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = strokeStyle;
    ctx.fill();

    ctx.restore();
  }

  function drawBackdrop() {
    const isLevel2RedOrange = state.level === 2;
    const isVioletEmerald = state.level === 3;
    const isMagmaObsidian = state.level === 4;
    const isZeroG = state.level === 5;
    const magmaPulse = 0.5 + 0.5 * Math.sin(state.bgTime * 2.4);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    if (isLevel2RedOrange) {
      const [s0, s1, s2] = LEVEL_2_THEME.gradients.canvasStops;
      bgGrad.addColorStop(0, s0);
      bgGrad.addColorStop(0.55, s1);
      bgGrad.addColorStop(1, s2);
    } else if (isVioletEmerald) {
      bgGrad.addColorStop(0, "#15072a");
      bgGrad.addColorStop(0.5, "#280f4c");
      bgGrad.addColorStop(1, "#0d041a");
    } else if (isMagmaObsidian) {
      bgGrad.addColorStop(0, "#080509");
      bgGrad.addColorStop(0.45, "#19090c");
      bgGrad.addColorStop(0.78, `rgba(${72 + Math.round(magmaPulse * 28)}, 18, 6, 1)`);
      bgGrad.addColorStop(1, `rgba(${132 + Math.round(magmaPulse * 38)}, 40, 8, 1)`);
    } else if (isZeroG) {
      bgGrad.addColorStop(0, "#050914");
      bgGrad.addColorStop(0.5, "#0e172a");
      bgGrad.addColorStop(1, "#18110a");
    } else {
      bgGrad.addColorStop(0, "#1c0d04");
      bgGrad.addColorStop(0.5, "#2b1407");
      bgGrad.addColorStop(1, "#120702");
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Responsive red-orange ambient glow in Level 2
    if (isLevel2RedOrange) {
      const [r0, r1, r2] = LEVEL_2_THEME.gradients.radialGlowStops;
      const l2Glow = ctx.createRadialGradient(
        LOGICAL_W * 0.5,
        LOGICAL_H * 0.65,
        30,
        LOGICAL_W * 0.5,
        LOGICAL_H * 0.6,
        LOGICAL_W * 0.52
      );
      l2Glow.addColorStop(0, r0);
      l2Glow.addColorStop(0.55, r1);
      l2Glow.addColorStop(1, r2);
      ctx.fillStyle = l2Glow;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    // Zero-gravity containment field rings (Level 5)
    if (isZeroG) {
      ctx.save();
      for (let r = 0; r < 3; r++) {
        const rad = 160 + r * 115 + Math.sin(state.bgTime * 1.1 + r) * 6;
        ctx.beginPath();
        ctx.arc(LOGICAL_W / 2, LOGICAL_H * 0.44, rad, 0, Math.PI * 2);
        ctx.strokeStyle = r % 2 === 0
          ? "rgba(125, 211, 252, 0.09)"
          : "rgba(251, 191, 36, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([12, 10]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Intense amber magma underglow in Level 4
    if (isMagmaObsidian) {
      const underGlow = ctx.createRadialGradient(
        LOGICAL_W * (0.5 + 0.08 * Math.sin(state.bgTime * 0.9)),
        LOGICAL_H + 20,
        40,
        LOGICAL_W * 0.5,
        LOGICAL_H * 0.8,
        480
      );
      underGlow.addColorStop(0, `rgba(251, 191, 36, ${0.26 + magmaPulse * 0.14})`);
      underGlow.addColorStop(0.45, `rgba(234, 88, 12, ${0.18 + magmaPulse * 0.08})`);
      underGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = underGlow;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    // Volumetric light shafts
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const xBase = 210 + i * 265;
      const beam = ctx.createLinearGradient(xBase - 40, 0, xBase + 70, LOGICAL_H);
      if (isLevel2RedOrange) {
        const g = LEVEL_2_THEME.gradients;
        beam.addColorStop(0, i % 2 === 0 ? g.beamEven : g.beamOdd);
        beam.addColorStop(0.55, g.beamMid);
        beam.addColorStop(1, g.beamEnd);
      } else if (isVioletEmerald) {
        beam.addColorStop(0, i % 2 === 0 ? "rgba(52, 211, 153, 0.14)" : "rgba(167, 139, 250, 0.12)");
        beam.addColorStop(0.55, "rgba(16, 185, 129, 0.06)");
        beam.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else if (isMagmaObsidian) {
        const flicker = 0.13 + 0.06 * Math.sin(state.bgTime * 4.2 + i * 1.7);
        beam.addColorStop(0, `rgba(251, 191, 36, ${flicker})`);
        beam.addColorStop(0.5, `rgba(249, 115, 22, ${flicker * 0.72})`);
        beam.addColorStop(1, "rgba(234, 88, 12, 0.03)");
      } else if (isZeroG) {
        beam.addColorStop(0, i === 1 ? "rgba(125, 211, 252, 0.11)" : "rgba(251, 191, 36, 0.09)");
        beam.addColorStop(0.55, "rgba(56, 189, 248, 0.04)");
        beam.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        beam.addColorStop(0, "rgba(251, 191, 36, 0.08)");
        beam.addColorStop(0.55, "rgba(217, 119, 6, 0.035)");
        beam.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(xBase - 55, 0);
      ctx.lineTo(xBase + 45, 0);
      ctx.lineTo(xBase + 160, LOGICAL_H);
      ctx.lineTo(xBase - 15, LOGICAL_H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Side crystal / obsidian / zero-g chamber struts
    const crystals = [
      [[0, 140], [58, 195], [32, 325], [0, 360]],
      [[LOGICAL_W, 130], [LOGICAL_W - 62, 200], [LOGICAL_W - 28, 330], [LOGICAL_W, 380]]
    ];
    crystals.forEach((poly) => {
      ctx.beginPath();
      poly.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
      ctx.closePath();
      const cg = ctx.createLinearGradient(0, 130, 0, 380);
      if (isLevel2RedOrange) {
        cg.addColorStop(0, LEVEL_2_PALETTE[1]);
        cg.addColorStop(1, LEVEL_2_PALETTE[2]);
      } else if (isVioletEmerald) {
        cg.addColorStop(0, "rgba(139, 92, 246, 0.34)");
        cg.addColorStop(1, "rgba(16, 185, 129, 0.24)");
      } else if (isMagmaObsidian) {
        cg.addColorStop(0, "#0b070b");
        cg.addColorStop(1, "#2a0e09");
      } else if (isZeroG) {
        cg.addColorStop(0, "rgba(30, 41, 59, 0.68)");
        cg.addColorStop(1, "rgba(15, 23, 42, 0.55)");
      } else {
        cg.addColorStop(0, "rgba(245, 158, 11, 0.24)");
        cg.addColorStop(1, "rgba(120, 53, 15, 0.14)");
      }
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = isLevel2RedOrange
        ? LEVEL_2_PALETTE[4]
        : isVioletEmerald
        ? "rgba(52, 211, 153, 0.45)"
        : isMagmaObsidian
          ? `rgba(251, 146, 60, ${0.48 + magmaPulse * 0.28})`
          : isZeroG
            ? "rgba(125, 211, 252, 0.38)"
            : "rgba(251, 191, 36, 0.28)";
      ctx.lineWidth = isMagmaObsidian ? 2 : 1.5;
      ctx.stroke();
    });

    // Ceiling stalactites (or zero-g emitter pods in Level 5)
    for (const st of stalactites) {
      const g = ctx.createLinearGradient(st.x, 0, st.x, st.h);
      if (isLevel2RedOrange) {
        g.addColorStop(0, LEVEL_2_PALETTE[0]);
        g.addColorStop(1, LEVEL_2_PALETTE[2]);
      } else if (isVioletEmerald) {
        g.addColorStop(0, "#120624");
        g.addColorStop(1, "#3b1768");
      } else if (isMagmaObsidian) {
        g.addColorStop(0, "#070509");
        g.addColorStop(1, "#29100b");
      } else if (isZeroG) {
        g.addColorStop(0, "#0b1120");
        g.addColorStop(1, "#1e293b");
      } else {
        g.addColorStop(0, "#140903");
        g.addColorStop(1, "#3b1c0a");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(st.x - st.w * 0.5, 0);
      ctx.lineTo(st.x + st.w * 0.5, 0);
      ctx.lineTo(st.x + 3, st.h);
      ctx.lineTo(st.x - 3, st.h);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.arc(st.x, st.h - 2, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isLevel2RedOrange
        ? LEVEL_2_PALETTE[3]
        : isVioletEmerald
        ? "rgba(52, 211, 153, 0.45)"
        : isMagmaObsidian
          ? `rgba(251, 146, 60, ${0.55 + magmaPulse * 0.35})`
          : isZeroG
            ? "rgba(125, 211, 252, 0.55)"
            : "rgba(245, 158, 11, 0.35)";
      ctx.fill();
    }

    // Cavern floor rim
    const floorGrad = ctx.createLinearGradient(0, 445, 0, LOGICAL_H);
    if (isLevel2RedOrange) {
      floorGrad.addColorStop(0, LEVEL_2_PALETTE[1]);
      floorGrad.addColorStop(1, LEVEL_2_PALETTE[0]);
    } else if (isVioletEmerald) {
      floorGrad.addColorStop(0, "rgba(44, 18, 82, 0.78)");
      floorGrad.addColorStop(1, "#070312");
    } else if (isMagmaObsidian) {
      floorGrad.addColorStop(0, "rgba(20, 9, 12, 0.88)");
      floorGrad.addColorStop(1, "#090304");
    } else if (isZeroG) {
      floorGrad.addColorStop(0, "rgba(15, 23, 42, 0.78)");
      floorGrad.addColorStop(1, "#040711");
    } else {
      floorGrad.addColorStop(0, "rgba(46, 22, 8, 0.7)");
      floorGrad.addColorStop(1, "#0b0401");
    }
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 452, LOGICAL_W, LOGICAL_H - 452);

    if (isMagmaObsidian) {
      ctx.save();
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.42 + magmaPulse * 0.38})`;
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 454);
      for (let fx = 0; fx <= LOGICAL_W; fx += 80) {
        ctx.lineTo(fx, 454 + Math.sin(fx * 0.04 + state.bgTime * 1.5) * 3);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Level 5: Floating amber crystals & suspended glowing debris
    if (isZeroG) {
      // Suspended glowing debris
      for (const d of state.zeroGDebris) {
        const dx = d.x + Math.cos(state.bgTime * d.speed + d.phase) * d.driftAmp;
        const dy = d.y + Math.sin(state.bgTime * d.speed * 1.15 + d.phase) * d.bobAmp;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(d.rot);
        ctx.shadowColor = d.kind === 1 ? "#7dd3fc" : "#fbbf24";
        ctx.shadowBlur = 10;

        if (d.kind === 0) {
          // Glowing amber shard
          ctx.beginPath();
          ctx.moveTo(0, -d.size);
          ctx.lineTo(d.size * 0.75, 0);
          ctx.lineTo(0, d.size);
          ctx.lineTo(-d.size * 0.75, 0);
          ctx.closePath();
          ctx.fillStyle = "rgba(251, 191, 36, 0.52)";
          ctx.fill();
          ctx.strokeStyle = "rgba(254, 243, 199, 0.7)";
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (d.kind === 1) {
          // Suspended zero-g micro-ring
          ctx.beginPath();
          ctx.arc(0, 0, d.size * 0.85, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else {
          // Radiant dust speck
          ctx.beginPath();
          ctx.arc(0, 0, d.size * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(253, 224, 71, 0.7)";
          ctx.fill();
        }
        ctx.restore();
      }

      // Floating faceted amber crystals
      for (const c of state.zeroGCrystals) {
        const cy = c.y + Math.sin(state.bgTime * c.bobSpeed + c.phase) * c.bobAmp;
        const cx = c.x + Math.cos(state.bgTime * c.bobSpeed * 0.6 + c.phase) * 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.rot);
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 16;

        const s = c.size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.35);
        ctx.lineTo(s * 0.72, -s * 0.35);
        ctx.lineTo(s * 0.58, s * 0.9);
        ctx.lineTo(0, s * 1.35);
        ctx.lineTo(-s * 0.58, s * 0.9);
        ctx.lineTo(-s * 0.72, -s * 0.35);
        ctx.closePath();

        const crGrad = ctx.createLinearGradient(-s, -s, s, s);
        crGrad.addColorStop(0, "rgba(253, 230, 138, 0.78)");
        crGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.64)");
        crGrad.addColorStop(1, "rgba(180, 83, 9, 0.58)");
        ctx.fillStyle = crGrad;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = "rgba(255, 251, 235, 0.78)";
        ctx.stroke();

        // Inner specular facet line
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.35);
        ctx.lineTo(0, s * 1.35);
        ctx.moveTo(-s * 0.72, -s * 0.35);
        ctx.lineTo(s * 0.72, -s * 0.35);
        ctx.strokeStyle = "rgba(255, 251, 235, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Ambient motes / rising magma embers
    for (let i = 0; i < state.ambientMotes.length; i++) {
      const m = state.ambientMotes[i];
      if (isMagmaObsidian) {
        const flicker = 0.65 + 0.35 * Math.sin(state.bgTime * 9 + m.phase);
        ctx.save();
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 1.35, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(253, 224, 71, ${Math.min(1, m.alpha * 1.6 * flicker)})`
          : i % 3 === 1
            ? `rgba(251, 146, 60, ${Math.min(1, m.alpha * 1.5 * flicker)})`
            : `rgba(239, 68, 68, ${Math.min(1, m.alpha * 1.4 * flicker)})`;
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        if (isLevel2RedOrange) {
          ctx.fillStyle = i % 2 === 0
            ? LEVEL_2_PALETTE[4]
            : LEVEL_2_PALETTE[3];
        } else if (isVioletEmerald) {
          ctx.fillStyle = i % 2 === 0
            ? `rgba(110, 231, 183, ${m.alpha})`
            : `rgba(196, 181, 253, ${m.alpha})`;
        } else if (isZeroG) {
          ctx.fillStyle = i % 2 === 0
            ? `rgba(186, 230, 253, ${m.alpha})`
            : `rgba(253, 230, 138, ${m.alpha})`;
        } else {
          ctx.fillStyle = `rgba(253, 230, 138, ${m.alpha})`;
        }
        ctx.fill();
      }
    }
  }

  function drawMotorUnit(cx, cy, label, voltage, angle, isLeft) {
    const ratio = clamp(voltage / 5, 0, 1);
    const termX = isLeft ? TRACK.x - 12 : TRACK.x + TRACK.w + 12;
    const ringX = isLeft ? 345 : 615;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = state.surgeFlash > 0
      ? `rgba(253, 230, 138, ${0.4 + state.surgeFlash * 0.6})`
      : `rgba(245, 158, 11, ${0.22 + ratio * 0.65})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 44);
    ctx.quadraticCurveTo(cx, TRACK.y, termX, TRACK.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + (isLeft ? 38 : -38), cy - 18);
    ctx.quadraticCurveTo((cx + ringX) / 2, 132, ringX, 162);
    ctx.stroke();
    ctx.restore();

    drawRoundedRect(cx - 56, cy - 52, 112, 116, 18);
    const boxGrad = ctx.createLinearGradient(cx - 56, cy - 52, cx + 56, cy + 64);
    boxGrad.addColorStop(0, "#43200a");
    boxGrad.addColorStop(1, "#220f04");
    ctx.fillStyle = boxGrad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = state.inBand ? "rgba(74, 222, 128, 0.75)" : "rgba(251, 191, 36, 0.45)";
    ctx.stroke();

    drawGear(
      cx,
      cy - 10,
      29,
      22,
      12,
      angle,
      ratio > 0.6 ? "#f59e0b" : "#b45309",
      ratio > 0.6 ? "#fde68a" : "#fbbf24",
      4
    );

    const barW = 86;
    const barH = 10;
    const barX = cx - barW / 2;
    const barY = cy + 28;
    drawRoundedRect(barX, barY, barW, barH, 5);
    ctx.fillStyle = "rgba(12, 5, 2, 0.85)";
    ctx.fill();

    if (ratio > 0.01) {
      drawRoundedRect(barX, barY, Math.max(8, barW * ratio), barH, 5);
      const barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      barGrad.addColorStop(0, "#d97706");
      barGrad.addColorStop(1, state.inBand ? "#4ade80" : "#fde68a");
      ctx.fillStyle = barGrad;
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.font = "800 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(label, cx, cy - 36);

    ctx.font = "800 14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = state.inBand ? "#86efac" : "#fffbeb";
    ctx.fillText(`⚡ ${voltage.toFixed(2)}V`, cx, cy + 55);
  }

  function drawCoupledPuzzleRings(va, vb) {
    const y = LAYOUT.ringY;
    const ringAX = LAYOUT.ringLeftX;
    const diffX = LAYOUT.diffGearX;
    const ringBX = LAYOUT.ringRightX;

    ctx.save();
    ctx.strokeStyle = state.surgeWarned
      ? `rgba(251, 191, 36, ${0.4 + 0.4 * Math.sin(state.bgTime * 16)})`
      : "rgba(251, 191, 36, 0.25)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(ringAX, y);
    ctx.lineTo(ringBX, y);
    ctx.stroke();
    ctx.restore();

    drawPuzzleRing(ringAX, y, LAYOUT.ringRadius, state.angleRingA, va / GAMEPLAY.maxVoltage, "A");
    drawPuzzleRing(ringBX, y, LAYOUT.ringRadius, state.angleRingB, vb / GAMEPLAY.maxVoltage, "B");

    // Counter-rotating coupled idler pinions meshed between Ring A, Differential, and Ring B
    drawGear(LAYOUT.idlerLeftX, y, 22, 16, 10, -state.angleRingA * 1.35, "#b45309", UI_COLORS.gold, 4);
    drawGear(LAYOUT.idlerRightX, y, 22, 16, 10, -state.angleRingB * 1.35, "#b45309", UI_COLORS.gold, 4);

    drawGear(
      diffX,
      y,
      36,
      28,
      14,
      state.angleDiffGear,
      state.surgeFlash > 0 ? "#f59e0b" : (state.inBand ? "#16a34a" : "#92400e"),
      state.inBand ? "#86efac" : "#fbbf24",
      6
    );

    if (state.inBand) {
      ctx.save();
      ctx.strokeStyle = `rgba(74, 222, 128, ${0.45 + 0.3 * Math.sin(state.bgTime * 10)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(ringAX + 56, y);
      ctx.lineTo(ringBX - 56, y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPuzzleRing(cx, cy, r, angle, powerRatio, tag) {
    ctx.save();
    ctx.translate(cx, cy);

    const glowColor = state.surgeFlash > 0
      ? "rgba(253, 230, 138, 0.5)"
      : state.inBand
        ? "rgba(74, 222, 128, 0.35)"
        : `rgba(245, 158, 11, ${0.15 + powerRatio * 0.25})`;
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = glowColor;
    ctx.fill();

    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#451a03";
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const aStart = i * (Math.PI / 2) + 0.14;
      const aEnd = aStart + Math.PI / 2 - 0.36;
      ctx.beginPath();
      ctx.arc(0, 0, r, aStart, aEnd);
      ctx.lineWidth = 6;
      ctx.strokeStyle = state.inBand ? "#4ade80" : (powerRatio > 0.55 ? "#fbbf24" : "#d97706");
      ctx.stroke();
    }
    ctx.restore();

    drawGear(0, 0, r * 0.6, r * 0.45, 10, -angle * 1.4, "#78350f", "#fde68a", 4);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "#fffbeb";
    ctx.fillText(`⚙️ ${tag}`, 0, 1);

    ctx.restore();
  }

  function drawPotentiometerTrack(va, vb) {
    const cfg = LEVEL_CONFIGS[state.level];
    const { x, y, w, h } = TRACK;
    const wx = x + state.wiperPos * w;

    const nodes = [
      { nx: x - 14 },
      { nx: x + w + 14 }
    ];
    nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.nx, y, 16, 0, Math.PI * 2);
      ctx.fillStyle = "#78350f";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#fbbf24";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(n.nx, y, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#fde68a";
      ctx.fill();
    });

    drawRoundedRect(x - 4, y - h / 2 - 4, w + 8, h + 8, 20);
    ctx.fillStyle = "rgba(12, 5, 2, 0.88)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
    ctx.stroke();

    ctx.save();
    drawRoundedRect(x, y - h / 2, w, h, 16);
    ctx.clip();

    const leftGrad = ctx.createLinearGradient(x, y, wx, y);
    leftGrad.addColorStop(0, "#b45309");
    leftGrad.addColorStop(1, "#fbbf24");
    ctx.fillStyle = leftGrad;
    ctx.fillRect(x, y - h / 2, Math.max(0, wx - x), h);

    const rightGrad = ctx.createLinearGradient(wx, y, x + w, y);
    rightGrad.addColorStop(0, "#f59e0b");
    rightGrad.addColorStop(1, "#7c2d12");
    ctx.fillStyle = rightGrad;
    ctx.fillRect(wx, y - h / 2, Math.max(0, x + w - wx), h);

    ctx.fillStyle = "rgba(255, 251, 235, 0.14)";
    ctx.fillRect(x, y - h / 2 + 3, w, 7);

    ctx.strokeStyle = "rgba(28, 12, 4, 0.45)";
    ctx.lineWidth = 1.5;
    for (let t = 1; t < 20; t++) {
      const tx = x + (t / 20) * w;
      const tickH = t % 5 === 0 ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(tx, y + h / 2 - tickH);
      ctx.lineTo(tx, y + h / 2);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing Green Target Band
    const bandLeft = clamp(state.targetCenter - cfg.bandHalfWidth, 0, 1);
    const bandRight = clamp(state.targetCenter + cfg.bandHalfWidth, 0, 1);
    const bx = x + bandLeft * w;
    const bw = (bandRight - bandLeft) * w;

    const bandPulse = 0.72 + 0.28 * Math.sin(state.bgTime * 5.5);
    ctx.save();
    ctx.shadowColor = state.inBand ? "#4ade80" : "#22c55e";
    ctx.shadowBlur = state.inBand ? 24 : 14 * bandPulse;
    drawRoundedRect(bx, y - h / 2 - 5, bw, h + 10, 14);
    ctx.fillStyle = state.inBand
      ? "rgba(34, 197, 94, 0.48)"
      : "rgba(34, 197, 94, 0.28)";
    ctx.fill();
    ctx.lineWidth = state.inBand ? 3 : 2;
    ctx.strokeStyle = state.inBand ? "#86efac" : `rgba(74, 222, 128, ${0.7 + 0.3 * bandPulse})`;
    ctx.stroke();
    ctx.restore();

    const tcx = x + state.targetCenter * w;
    // Precision center alignment notch inside target band
    ctx.save();
    ctx.strokeStyle = state.inBand ? "rgba(220, 252, 231, 0.85)" : "rgba(134, 239, 172, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tcx, y - h / 2 - 4);
    ctx.lineTo(tcx, y - h / 2 + 4);
    ctx.moveTo(tcx, y + h / 2 - 4);
    ctx.lineTo(tcx, y + h / 2 + 4);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = "center";
    ctx.font = "800 11px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "#86efac";
    const driftDelta = state.targetCenter - state.prevTargetCenter;
    let dirArrow = "";
    if (cfg.driftAmpA > 0 && Math.abs(driftDelta) > 0.00005) {
      dirArrow = driftDelta > 0 ? " ▶" : " ◀";
    }
    ctx.fillText(`GREEN ZONE${dirArrow}`, tcx, y - h / 2 - 14);

    const dangerClose = cfg.hasResin && state.drips.some((d) => Math.abs(d.x - wx) <= TRACK.wiperW * 0.5 + d.radius * 0.9 && d.y > 120);

    let haloColor = "rgba(180, 83, 9, 0.25)";
    if (dangerClose || state.freezeTimer > 0) haloColor = "rgba(239, 68, 68, 0.55)";
    else if (state.inBand) haloColor = "rgba(74, 222, 128, 0.6)";
    else if (state.nearBand) haloColor = "rgba(251, 191, 36, 0.52)";

    ctx.save();
    ctx.beginPath();
    ctx.arc(wx, y, 38, 0, Math.PI * 2);
    ctx.fillStyle = haloColor;
    ctx.fill();

    const wLeft = wx - TRACK.wiperW / 2;
    const wTop = y - TRACK.wiperH / 2;
    drawRoundedRect(wLeft, wTop, TRACK.wiperW, TRACK.wiperH, 14);
    const wiperGrad = ctx.createLinearGradient(wLeft, wTop, wLeft, wTop + TRACK.wiperH);
    if (state.freezeTimer > 0) {
      wiperGrad.addColorStop(0, "#fb923c");
      wiperGrad.addColorStop(1, "#9a3412");
    } else if (state.inBand) {
      wiperGrad.addColorStop(0, "#86efac");
      wiperGrad.addColorStop(1, "#15803d");
    } else if (state.nearBand) {
      wiperGrad.addColorStop(0, "#fde68a");
      wiperGrad.addColorStop(1, "#d97706");
    } else {
      wiperGrad.addColorStop(0, "#fbbf24");
      wiperGrad.addColorStop(1, "#78350f");
    }
    ctx.fillStyle = wiperGrad;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = state.inBand ? "#dcfce7" : "#fef3c7";
    ctx.stroke();

    ctx.strokeStyle = "rgba(28, 12, 4, 0.45)";
    ctx.lineWidth = 2;
    for (let g = -8; g <= 8; g += 8) {
      ctx.beginPath();
      ctx.moveTo(wx + g, y - 9);
      ctx.lineTo(wx + g, y + 9);
      ctx.stroke();
    }

    const holdRatio = clamp(state.holdProgress / cfg.holdRequired, 0, 1);
    if (holdRatio > 0.005) {
      ctx.beginPath();
      ctx.arc(wx, y, 33, -Math.PI / 2, -Math.PI / 2 + holdRatio * Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.strokeStyle = state.inBand ? "#4ade80" : "#fbbf24";
      ctx.stroke();
    }

    if (state.freezeTimer > 0) {
      ctx.beginPath();
      ctx.ellipse(wx, y, 34, 30, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(249, 115, 22, 0.56)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#fdba74";
      ctx.stroke();

      ctx.font = "800 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText(`🧊 ${state.freezeTimer.toFixed(1)}s`, wx, y - 34);
    }

    ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = state.inBand ? "#86efac" : (state.nearBand ? "#fde68a" : "#e7c9a5");
    ctx.fillText(`${va.toFixed(2)}V  |  ${vb.toFixed(2)}V`, wx, y + 46);

    if (state.mode === "playing" && state.hintActive) {
      const slideOffset = Math.sin(state.bgTime * 5.2) * 28;
      const handScale = 1 + 0.12 * Math.sin(state.bgTime * 7.5);
      ctx.save();
      ctx.translate(wx + slideOffset, y - 42);
      ctx.scale(handScale, handScale);
      ctx.shadowColor = "#fde68a";
      ctx.shadowBlur = 16;
      ctx.font = "30px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("👆", 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawResinDrips() {
    const wx = TRACK.x + state.wiperPos * TRACK.w;

    for (const d of state.drips) {
      const threatensWiper = Math.abs(d.x - wx) <= TRACK.wiperW * 0.5 + d.radius * 0.9;

      ctx.save();
      const beamGrad = ctx.createLinearGradient(d.x, d.y, d.x, TRACK.y);
      beamGrad.addColorStop(0, threatensWiper ? "rgba(239, 68, 68, 0.26)" : "rgba(245, 158, 11, 0.12)");
      beamGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(d.x - 10, d.y, 20, Math.max(0, TRACK.y - d.y));

      let scaleX = 1;
      let scaleY = 1;
      if (d.state === "forming") {
        const swell = 0.35 + 0.65 * (d.swellTimer / d.swellDuration);
        scaleX = swell;
        scaleY = swell;
      } else if (d.state === "falling") {
        // Velocity-scaled vertical stretch, speed streak, and Level 5 anti-gravity propulsion wake
        const isZeroGHazard = state.level === 5;
        const speedNorm = clamp((d.vy - 180) / (isZeroGHazard ? 880 : 700), 0, 1);
        scaleX = 1 - speedNorm * (isZeroGHazard ? 0.14 : 0.12);
        scaleY = 1 + speedNorm * (isZeroGHazard ? 0.44 : state.level === 4 ? 0.36 : 0.24);
        if (speedNorm > 0.08) {
          const trailLen = 16 + speedNorm * (isZeroGHazard ? 60 : state.level === 4 ? 48 : 30);
          const trailGrad = ctx.createLinearGradient(d.x, d.y - trailLen, d.x, d.y);
          trailGrad.addColorStop(0, isZeroGHazard ? "rgba(125, 211, 252, 0)" : "rgba(251, 146, 60, 0)");
          if (isZeroGHazard) {
            trailGrad.addColorStop(0.45, "rgba(125, 211, 252, 0.45)");
          }
          trailGrad.addColorStop(1, threatensWiper ? "rgba(239, 68, 68, 0.72)" : "rgba(249, 115, 22, 0.62)");
          ctx.strokeStyle = trailGrad;
          ctx.lineWidth = d.radius * (isZeroGHazard ? 0.8 : 0.72);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(d.x, d.y - trailLen);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();

          if (isZeroGHazard) {
            // Anti-gravity inverted propulsion shock ring
            ctx.beginPath();
            ctx.ellipse(d.x, d.y - d.radius * 0.9, d.radius * 1.15, 4, 0, Math.PI, Math.PI * 2);
            ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }
      }

      ctx.translate(d.x, d.y);
      ctx.scale(scaleX, scaleY);

      ctx.shadowColor = threatensWiper ? "#ef4444" : "#f97316";
      ctx.shadowBlur = threatensWiper ? 18 : 12;

      ctx.beginPath();
      ctx.moveTo(0, -d.radius * 1.45);
      ctx.bezierCurveTo(d.radius * 0.9, -d.radius * 0.2, d.radius * 1.1, d.radius * 0.95, 0, d.radius);
      ctx.bezierCurveTo(-d.radius * 1.1, d.radius * 0.95, -d.radius * 0.9, -d.radius * 0.2, 0, -d.radius * 1.45);
      ctx.closePath();

      const dripGrad = ctx.createRadialGradient(-3, 2, 2, 0, 2, d.radius * 1.2);
      dripGrad.addColorStop(0, "#fde68a");
      dripGrad.addColorStop(0.5, "#f97316");
      dripGrad.addColorStop(1, threatensWiper ? "#dc2626" : "#9a3412");
      ctx.fillStyle = dripGrad;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = threatensWiper ? "#fecaca" : "#fed7aa";
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawBonusDrops() {
    for (const b of state.bonusDrops) {
      const pulse = 1 + 0.1 * Math.sin(state.bgTime * 8 + b.phase);
      ctx.save();

      // Soft emerald-gold guide beam
      const beamGrad = ctx.createLinearGradient(b.x, b.y, b.x, TRACK.y);
      beamGrad.addColorStop(0, "rgba(74, 222, 128, 0.24)");
      beamGrad.addColorStop(1, "rgba(74, 222, 128, 0)");
      ctx.fillStyle = beamGrad;
      ctx.fillRect(b.x - 9, b.y, 18, Math.max(0, TRACK.y - b.y));

      // Level 5 anti-gravity wake streak on falling bonus orbs
      if (state.level === 5) {
        const wakeLen = 20 + clamp((b.vy - 120) / 190, 0, 1) * 26;
        const wakeGrad = ctx.createLinearGradient(b.x, b.y - wakeLen, b.x, b.y);
        wakeGrad.addColorStop(0, "rgba(125, 211, 252, 0)");
        wakeGrad.addColorStop(1, "rgba(74, 222, 128, 0.55)");
        ctx.strokeStyle = wakeGrad;
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(b.x, b.y - wakeLen);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      ctx.translate(b.x, b.y);
      ctx.scale(pulse, pulse);
      ctx.shadowColor = "#4ade80";
      ctx.shadowBlur = 16;

      // Luminous emerald-gold orb
      const orbGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, b.radius);
      orbGrad.addColorStop(0, "#fef9c3");
      orbGrad.addColorStop(0.5, "#4ade80");
      orbGrad.addColorStop(1, "#15803d");
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#dcfce7";
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "#052e16";
      ctx.fillText(`+${b.gain}s`, 0, 1);

      ctx.restore();
    }
  }

  function drawHoldProgressBar() {
    const cfg = LEVEL_CONFIGS[state.level];
    const ratio = clamp(state.holdProgress / cfg.holdRequired, 0, 1);
    const barW = LAYOUT.holdBarW;
    const barH = LAYOUT.holdBarH;
    const barX = (LOGICAL_W - barW) / 2;
    const barY = LAYOUT.holdBarY;

    drawRoundedRect(barX, barY, barW, barH, 8);
    ctx.fillStyle = "rgba(18, 8, 3, 0.85)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = state.inBand ? "rgba(74, 222, 128, 0.7)" : "rgba(251, 191, 36, 0.35)";
    ctx.stroke();

    if (ratio > 0.005) {
      drawRoundedRect(barX + 2, barY + 2, Math.max(10, (barW - 4) * ratio), barH - 4, 6);
      const g = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      g.addColorStop(0, "#f59e0b");
      g.addColorStop(0.65, UI_COLORS.greenBright);
      g.addColorStop(1, "#bbf7d0");
      ctx.fillStyle = g;
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = state.inBand ? UI_COLORS.greenSoft : UI_COLORS.gold;
    const label = state.inBand
      ? `✨ Charging Stability: ${state.holdProgress.toFixed(1)}s / ${cfg.holdRequired.toFixed(1)}s (${Math.round(ratio * 100)}%)`
      : `Level ${state.level}/${TOTAL_LEVELS} • Hold in green band: ${state.holdProgress.toFixed(1)}s / ${cfg.holdRequired.toFixed(1)}s`;
    ctx.fillText(label, LOGICAL_W / 2, barY - 8);

    ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
    ctx.fillStyle = "rgba(214, 184, 150, 0.72)";
    ctx.fillText("Drag Wiper / Touch • ◀ ▶ or A / D • R Restart", LOGICAL_W / 2, barY + 32);
  }

  function drawParticlesAndPopups() {
    for (const rp of state.ripples) {
      const t = 1 - clamp(rp.life / rp.maxLife, 0, 1);
      const radius = rp.radius + (rp.maxRadius - rp.radius) * t;
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.78;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 3 * (1 - t * 0.6);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }

    for (const pop of state.popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "center";
      ctx.font = "800 15px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = pop.color;
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    if (state.mode === "win" || (state.mode === "level_clear" && state.confetti.length > 0)) {
      for (const c of state.confetti) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, GAMEPLAY.maxDpr);
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    if (state.shakeTimer > 0) {
      const mag = 9 * (state.shakeTimer / GAMEPLAY.shakeDuration);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const va = GAMEPLAY.maxVoltage * state.wiperPos;
    const vb = GAMEPLAY.maxVoltage * (1 - state.wiperPos);

    drawBackdrop();
    drawCoupledPuzzleRings(va, vb);
    drawMotorUnit(LAYOUT.motorLeftX, LAYOUT.motorY, "MOTOR A", va, state.angleMotorA, true);
    drawMotorUnit(LAYOUT.motorRightX, LAYOUT.motorY, "MOTOR B", vb, state.angleMotorB, false);
    drawPotentiometerTrack(va, vb);

    if (state.mode === "playing" && LEVEL_CONFIGS[state.level].hasResin) {
      drawResinDrips();
    }

    if (state.mode === "playing" && LEVEL_CONFIGS[state.level].hasBonusDrops) {
      drawBonusDrops();
    }

    drawHoldProgressBar();
    drawParticlesAndPopups();

    if (state.dangerFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${state.dangerFlash * 0.45})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    ctx.restore();
  }

  /* =========================================================================
   * POINTER, TOUCH & KEYBOARD CONTROLS
   * ========================================================================= */
  function clientToTrackPos(clientX) {
    const rect = canvas.getBoundingClientRect();
    const logicalX = ((clientX - rect.left) / rect.width) * LOGICAL_W;
    return clamp((logicalX - TRACK.x) / TRACK.w, 0, 1);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state.mode !== "playing") return;
    const rect = canvas.getBoundingClientRect();
    const logicalY = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
    if (logicalY < 210 || logicalY > 475) return;

    input.dragging = true;
    input.pointerId = e.pointerId;
    canvas.classList.add("dragging");
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }

    if (state.freezeTimer <= 0) {
      moveWiperTo(clientToTrackPos(e.clientX));
    } else {
      const wx = TRACK.x + state.wiperPos * TRACK.w;
      spawnPopup(wx, TRACK.y - 45, "🧊 Frozen!", "#fdba74");
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!input.dragging || e.pointerId !== input.pointerId) return;
    if (state.mode !== "playing") return;
    if (state.freezeTimer <= 0) {
      moveWiperTo(clientToTrackPos(e.clientX));
    }
  });

  function endDrag(e) {
    if (e.pointerId !== input.pointerId) return;
    input.dragging = false;
    input.pointerId = null;
    canvas.classList.remove("dragging");
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") {
      input.left = true;
    } else if (e.code === "ArrowRight" || e.code === "KeyD") {
      input.right = true;
    } else if (e.code === "KeyR") {
      e.preventDefault();
      Sound.click();
      startLevel(state.mode === "start" ? 1 : state.level, false);
    } else if (e.code === "KeyM") {
      Sound.toggleMute();
    } else if (e.code === "Enter" || e.code === "Space") {
      if (state.mode === "start") {
        e.preventDefault();
        Sound.click();
        startLevel(1, false);
      } else if (state.mode === "level_clear") {
        e.preventDefault();
        Sound.click();
        if (state.level < TOTAL_LEVELS) {
          startLevel(state.level + 1, true);
        } else {
          showWinScreen(true);
        }
      } else if (state.mode === "win") {
        e.preventDefault();
        Sound.click();
        startLevel(1, false);
      } else if (state.mode === "lose") {
        e.preventDefault();
        Sound.click();
        startLevel(state.level, false);
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
  });

  function bindNudgeButton(btn, dirKey) {
    const down = (e) => {
      e.preventDefault();
      input[dirKey] = true;
      btn.classList.add("pressed");
    };
    const up = () => {
      input[dirKey] = false;
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
    btn.addEventListener("pointercancel", up);
  }

  bindNudgeButton(btnLeft, "left");
  bindNudgeButton(btnRight, "right");

  btnMenu.addEventListener("click", () => {
    Sound.click();
    renderStartScreen();
  });
  btnMute.addEventListener("click", () => Sound.toggleMute());
  btnRestart.addEventListener("click", () => {
    Sound.click();
    startLevel(state.mode === "start" ? 1 : state.level, false);
  });

  /* =========================================================================
   * MAIN 60+ FPS REQUESTANIMATIONFRAME LOOP WITH SUB-STEPPING
   * ========================================================================= */
  let lastTime = performance.now();
  function loop(now) {
    const frameDt = Math.min(0.05, Math.max(0.0005, (now - lastTime) / 1000));
    lastTime = now;
    const subSteps = Math.max(1, Math.min(4, Math.ceil(frameDt / (1 / 60))));
    const stepDt = frameDt / subSteps;
    for (let s = 0; s < subSteps; s++) {
      update(stepDt);
    }
    render();
    requestAnimationFrame(loop);
  }

  renderStartScreen();
  updateHud();
  requestAnimationFrame(loop);
})();
