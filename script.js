(() => {
  const LEVELS = [
    {
      id: 1, name: "Calm Mountain", difficulty: "BEGINNER", target: 30, deadline: 43, reward: 100,
      wheels: [50], drift: [0], redline: 82, warningAt: 62, safeBalance: 100, wind: 0,
      balance: false, water: false, storm: false, cloudSpeed: 0.012, theme: "calm",
      objective: "Hold the flywheel in the green for 30 seconds.",
      description: "One flywheel · calm air · learn the safe band.",
      objectiveLabel: "GREEN-ZONE TIME", simplifiedGauge: true
    },
    {
      id: 2, name: "Cable Balance", difficulty: "NORMAL", target: 45, deadline: 66, reward: 200,
      wheels: [48, 57], drift: [0.12, -0.15], redline: 84, warningAt: 73, safeBalance: 31, wind: 10,
      balance: true, balanceStart: 28, water: true, waterStep: 0.1, lowerThresholds: [],
      storm: false, cloudSpeed: 0.032, theme: "wind",
      objective: "Keep both wheels safe and the cable balanced for 45 seconds.",
      description: "Two linked wheels · crosswind · water rises every 10 seconds.",
      objectiveLabel: "SAFE & BALANCED"
    },
    {
      id: 3, name: "Control Station", difficulty: "MEDIUM", target: 60, deadline: 87, reward: 300,
      wheels: [47, 54, 60], drift: [0.18, -0.2, 0.25], redline: 86, warningAt: 75, safeBalance: 42, wind: 11,
      balance: true, balanceStart: 12, water: true, waterStep: 0.115,
      lowerThresholds: [0.115, 0.23, 1.1], storm: false, cloudSpeed: 0.024, theme: "river",
      objective: "Keep all three wheels below redline for 60 seconds.",
      description: "Three wheels · rising river · swap to upper levers.",
      objectiveLabel: "ALL WHEELS SAFE"
    },
    {
      id: 4, name: "Mountain Storm", difficulty: "HARD", target: 75, deadline: 108, reward: 400,
      wheels: [48, 55, 62, 45], drift: [0.38, -0.34, 0.47, -0.42], redline: 87, warningAt: 75, safeBalance: 29, wind: 23,
      balance: true, balanceStart: -17, water: false, storm: true, cloudSpeed: 0.052, theme: "storm",
      objective: "Control all four wheels and stabilize the cable for 75 seconds.",
      description: "Four independent wheels · storm gusts · early warnings.",
      objectiveLabel: "WHEELS & CABLE"
    },
    {
      id: 5, name: "Gondola Master", difficulty: "EXPERT", target: 90, deadline: 132, reward: 500,
      wheels: [46, 52, 59, 64, 49], drift: [0.36, -0.31, 0.43, -0.4, 0.29], redline: 89, warningAt: 76, safeBalance: 30, wind: 27,
      balance: true, balanceStart: 22, water: true, waterStep: 0.17,
      lowerThresholds: [0.17, 0.34, 0.51, 0.68, 0.85], storm: true, cloudSpeed: 0.06, theme: "tram",
      objective: "Keep five wheels safe and the tram stable for 90 seconds.",
      description: "Five wheels · shifting storm · rising water · two cable cars.",
      objectiveLabel: "ALL SYSTEMS STABLE"
    }
  ];

  const SAVE_KEY = "gondola-tachometer-progress-v1";
  const canvas = document.querySelector("#mountain-canvas");
  const ctx = canvas.getContext("2d");
  const gameShell = document.querySelector(".game-shell");
  const menuScreen = document.querySelector("#menu-screen");
  const levelSelectScreen = document.querySelector("#level-select-screen");
  const rideScreen = document.querySelector("#ride-screen");
  const instructionsScreen = document.querySelector("#instructions-screen");
  const levelGrid = document.querySelector("#level-grid");
  const playButton = document.querySelector("#play-button");
  const levelMenuButton = document.querySelector("#level-menu-button");
  const instructionsButton = document.querySelector("#instructions-button");
  const closeInstructions = document.querySelector("#close-instructions");
  const instructionsPlay = document.querySelector("#instructions-play");
  const backButton = document.querySelector("#back-button");
  const speedValue = document.querySelector("#speed-value");
  const speedGauge = document.querySelector("#speed-gauge");
  const gaugeMarker = document.querySelector("#gauge-marker");
  const gaugeSafeLabel = document.querySelector("#gauge-safe-label");
  const zoneValue = document.querySelector("#zone-value");
  const scoreValue = document.querySelector("#score-value");
  const timerValue = document.querySelector("#timer-value");
  const livesValue = document.querySelector("#lives-value");
  const levelValue = document.querySelector("#level-value");
  const objectiveLabel = document.querySelector("#objective-label");
  const objectiveValue = document.querySelector("#objective-value");
  const objectiveFill = document.querySelector("#objective-fill");
  const rideLevelName = document.querySelector("#ride-level-name");
  const rideTitle = document.querySelector("#ride-title");
  const rideObjective = document.querySelector("#ride-objective");
  const wheelTabs = document.querySelector("#wheel-tabs");
  const rideStatus = document.querySelector("#ride-status");
  const rideOverlay = document.querySelector("#ride-overlay");
  const overlayEyebrow = document.querySelector("#overlay-eyebrow");
  const overlayTitle = document.querySelector("#overlay-title");
  const overlayCopy = document.querySelector("#overlay-copy");
  const resultStars = document.querySelector("#result-stars");
  const resumeButton = document.querySelector("#resume-button");
  const nextLevelButton = document.querySelector("#next-level-button");
  const restartButton = document.querySelector("#restart-button");
  const overlayBackButton = document.querySelector("#overlay-back-button");
  const fastButton = document.querySelector("#fast-button");
  const slowButton = document.querySelector("#slow-button");
  const pauseButton = document.querySelector("#pause-button");
  const adjustLabel = document.querySelector("#adjust-label");
  const controlHint = document.querySelector("#control-hint");
  const balanceControls = document.querySelector("#balance-controls");
  const balanceLeft = document.querySelector("#balance-left");
  const balanceRight = document.querySelector("#balance-right");
  const balanceMarker = document.querySelector("#balance-marker");
  const stabilityValue = document.querySelector("#stability-value");
  const windValue = document.querySelector("#wind-value");
  const waterControls = document.querySelector("#water-controls");
  const waterFill = document.querySelector("#water-fill");
  const waterLabel = document.querySelector("#water-label");
  const warningIndicator = document.querySelector("#warning-indicator");
  const leverControls = document.querySelector("#lever-controls");
  const lowerLever = document.querySelector("#lower-lever");
  const upperLever = document.querySelector("#upper-lever");
  const leverWarning = document.querySelector("#lever-warning");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const audioToggle = document.querySelector("#audio-toggle");
  const audioLabel = document.querySelector("#audio-label");

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let lastFrame = 0;
  let visualTime = 0;
  let selectedLevel = 0;
  let storageAvailable = true;
  let audioMuted = false;
  let audioContext = null;
  let musicNodes = [];
  let musicTimer = null;
  const pressedKeys = new Set();
  const controls = { wheel: 0, balance: 0 };
  const supportPositions = [0.28, 0.55, 0.82];
  const progress = loadProgress();
  const game = {
    active: false, paused: false, ended: false, currentLevel: 0,
    wheels: [], selectedWheel: 0, balance: 0, wind: 0, stability: 100,
    water: 0, waterSteps: 0, elapsed: 0, timeLeft: 0, objectiveProgress: 0,
    distance: 0, score: 0, lives: 3, faults: 0, sway: 2,
    instabilityTime: 0, passedSupports: new Set()
  };

  function loadProgress() {
    const empty = { unlockedLevel: 5, bestScores: {}, stars: {} };
    try {
      const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) || "null");
      if (!saved || typeof saved !== "object") return empty;
      const bestScores = {};
      const stars = {};
      for (const level of LEVELS) {
        const score = Number(saved.bestScores?.[level.id]);
        const count = Number(saved.stars?.[level.id]);
        if (Number.isFinite(score) && score >= 0) bestScores[level.id] = Math.floor(score);
        if (Number.isInteger(count) && count >= 1 && count <= 3) stars[level.id] = count;
      }
      return {
        unlockedLevel: LEVELS.length,
        bestScores,
        stars
      };
    } catch (error) {
      storageAvailable = false;
      console.error("Could not load Gondola Tachometer progress.", error);
      return empty;
    }
  }

  function saveProgress() {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (error) {
      storageAvailable = false;
      console.error("Could not save Gondola Tachometer progress.", error);
      setRideStatus("Progress could not be saved in this browser.", "danger");
    }
  }

  function currentLevel() {
    return LEVELS[game.currentLevel] || LEVELS[0];
  }

  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function ensureAudio() {
    if (audioMuted) return null;
    if (!audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioContext = new AudioContext();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return audioContext;
  }

  function playTone(frequency, duration = 0.12, volume = 0.035, type = "sine", delay = 0) {
    const context = ensureAudio();
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playEffect(name) {
    if (audioMuted) return;
    if (name === "adjust") playTone(180, 0.07, 0.018, "triangle");
    if (name === "balance") playTone(125, 0.09, 0.014, "sine");
    if (name === "support") {
      playTone(330, 0.16, 0.026, "triangle");
      playTone(440, 0.18, 0.018, "triangle", 0.07);
    }
    if (name === "fault") {
      playTone(110, 0.24, 0.045, "sawtooth");
      playTone(82, 0.32, 0.032, "sawtooth", 0.09);
    }
    if (name === "win") {
      playTone(392, 0.22, 0.04, "triangle");
      playTone(523, 0.22, 0.04, "triangle", 0.12);
      playTone(659, 0.34, 0.04, "triangle", 0.24);
    }
    if (name === "lever") playTone(260, 0.09, 0.022, "square");
  }

  function startMusic() {
    if (audioMuted) return;
    ensureAudio();
    stopMusic();
    const context = ensureAudio();
    if (!context) return;
    const master = context.createGain();
    master.gain.value = 0.018;
    master.connect(context.destination);
    musicNodes = [master];
    const notes = [130.81, 164.81, 196, 164.81, 146.83, 174.61, 196, 174.61];
    let index = 0;
    const schedule = () => {
      if (audioMuted || !game.active || game.paused || game.ended) return;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = notes[index % notes.length];
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.7, context.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.55);
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      oscillator.stop(context.currentTime + 1.6);
      index += 1;
    };
    schedule();
    musicTimer = window.setInterval(schedule, 1700);
  }

  function stopMusic() {
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = null;
    musicNodes.forEach((node) => {
      try { node.disconnect(); } catch (error) { /* already disconnected */ }
    });
    musicNodes = [];
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawScene();
  }

  function polygon(points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < points.length; index += 1) ctx.lineTo(points[index][0], points[index][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawMountain(points, color, snow = false) {
    polygon(points, color);
    if (!snow) return;
    const peak = points.reduce((top, point) => point[1] < top[1] ? point : top, points[0]);
    const size = Math.min(width, height) * 0.075;
    polygon([
      [peak[0] - size, peak[1] + size * 1.18], [peak[0], peak[1]],
      [peak[0] + size * 0.88, peak[1] + size * 1.22],
      [peak[0] + size * 0.34, peak[1] + size * 0.9],
      [peak[0] + size * 0.07, peak[1] + size * 1.05],
      [peak[0] - size * 0.18, peak[1] + size * 0.77]
    ], "rgba(231, 236, 232, .72)");
  }

  function drawPine(x, ground, scale, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - scale * 0.035, ground - scale * 0.18, scale * 0.07, scale * 0.2);
    for (let layer = 0; layer < 3; layer += 1) {
      const top = ground - scale * (0.32 + layer * 0.19);
      const half = scale * (0.13 - layer * 0.025);
      polygon([[x, top], [x - half, top + scale * 0.22], [x + half, top + scale * 0.22]], color);
    }
  }

  function cableY(x) {
    const startX = width * 0.17;
    const endX = width * 1.08;
    const ratio = clamp((x - startX) / (endX - startX), 0, 1);
    const base = height * (0.34 - ratio * 0.19);
    const sway = game.active && !reduceMotion.matches
      ? Math.sin(game.elapsed * 1.7 + ratio * 5) * game.sway * 0.48
      : 0;
    return base + sway;
  }

  function drawWheel(x, y, radius, rotation, warning) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = warning ? "rgba(240, 125, 104, .95)" : "rgba(37, 45, 54, .9)";
    ctx.lineWidth = Math.max(2, radius * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(221, 193, 159, .9)";
    ctx.lineWidth = Math.max(1, radius * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(239, 223, 199, .78)";
    ctx.lineWidth = Math.max(1, radius * 0.045);
    for (let spoke = 0; spoke < 8; spoke += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius * 0.85, 0);
      ctx.stroke();
    }
    ctx.fillStyle = warning ? "#f07d68" : "#dec7a9";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function wheelPositions(count) {
    const start = count === 1 ? 0.78 : count === 2 ? 0.68 : 0.4;
    const end = count === 1 ? 0.78 : count === 2 ? 0.84 : 0.88;
    return Array.from({ length: count }, (_, index) =>
      width * (count === 1 ? start : start + (end - start) * index / (count - 1)));
  }

  function drawFlywheels(level) {
    const positions = wheelPositions(level.wheels.length);
    const radius = Math.max(9, Math.min(width, height) * (level.wheels.length > 3 ? 0.014 : 0.018));
    const centers = positions.map((x, index) => ({ x, y: cableY(x) + radius + 7, index }));

    ctx.strokeStyle = "rgba(27, 38, 48, .82)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    centers.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    centers.forEach(({ x, y, index }) => {
      const wheel = level.wheels[index];
      const rotation = wheel?.phase || visualTime * (0.55 + index * 0.12);
      const warning = Boolean(wheel && wheel.speed >= level.warningAt);
      drawWheel(x, y, radius, rotation, warning);
      if (warning) {
        ctx.save();
        ctx.globalAlpha = 0.16 + Math.sin(visualTime * 5) * 0.06;
        ctx.fillStyle = "#f07d68";
        ctx.beginPath();
        ctx.arc(x, y, radius * 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "rgba(35, 44, 51, .88)";
      ctx.fillRect(x - radius * 1.5, y - radius - 16, radius * 3, 10);
      ctx.fillRect(x - radius * 1.1, y - radius - 24, radius * 2.2, 9);
      if (level.water && index < level.wheels.length - 1) {
        ctx.strokeStyle = "rgba(224, 206, 178, .62)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + radius);
        ctx.lineTo(x, height * 0.79);
        ctx.stroke();
      }
    });
  }

  function drawCar(x, y, carWidth, color, sway) {
    const carHeight = carWidth * 0.73;
    ctx.strokeStyle = "rgba(31, 39, 45, .85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + sway, y + carHeight * 0.43);
    ctx.stroke();
    ctx.save();
    ctx.translate(x + sway, y + carHeight * 0.43);
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(39, 48, 56, .9)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-carWidth / 2, 0);
    ctx.lineTo(-carWidth * 0.42, -carHeight * 0.49);
    ctx.quadraticCurveTo(0, -carHeight * 0.68, carWidth * 0.42, -carHeight * 0.49);
    ctx.lineTo(carWidth / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(50, 76, 91, .88)";
    ctx.fillRect(-carWidth * 0.32, -carHeight * 0.43, carWidth * 0.2, carHeight * 0.26);
    ctx.fillRect(carWidth * 0.12, -carHeight * 0.43, carWidth * 0.2, carHeight * 0.26);
    ctx.fillStyle = "rgba(247, 239, 221, .72)";
    ctx.fillRect(-carWidth * 0.35, 1, carWidth * 0.7, 2);
    ctx.restore();
  }

  function drawCableway(level) {
    const firstX = width * 0.17;
    const lastX = width * 1.08;
    for (let cable = 0; cable < (level.id === 5 ? 2 : 1); cable += 1) {
      const offset = cable === 1 ? height * 0.055 : 0;
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(27, 38, 48, .62)";
      ctx.lineWidth = cable === 0 ? 5 : 3;
      ctx.beginPath();
      for (let segment = 0; segment <= 36; segment += 1) {
        const x = firstX + (lastX - firstX) * segment / 36;
        const y = cableY(x) + offset;
        if (segment === 0) ctx.moveTo(x, y + 2);
        else ctx.lineTo(x, y + 2);
      }
      ctx.stroke();
      ctx.strokeStyle = cable === 0 ? "rgba(216, 205, 184, .82)" : "rgba(216, 205, 184, .48)";
      ctx.lineWidth = cable === 0 ? 1.2 : 0.8;
      ctx.beginPath();
      for (let segment = 0; segment <= 36; segment += 1) {
        const x = firstX + (lastX - firstX) * segment / 36;
        const y = cableY(x) + offset;
        if (segment === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    drawFlywheels(level);
    const cars = level.id === 1 ? 2 : level.id === 5 ? 5 : 3;
    const routeProgress = game.active ? game.distance : (visualTime * level.cloudSpeed) % 1;
    const sway = game.active && !reduceMotion.matches ? game.balance * 0.09 : 0;
    for (let car = 0; car < cars; car += 1) {
      const progressOnLine = (routeProgress + car / cars) % 1;
      const x = width * (0.21 + progressOnLine * 0.76);
      const y = cableY(x) + (level.id === 5 && car % 2 ? height * 0.055 : 0);
      const carWidth = Math.max(25, Math.min(width, height) * (level.id === 5 ? 0.052 : 0.058));
      const bob = reduceMotion.matches ? 0 : Math.sin(visualTime * 1.6 + car * 2) * 1.5;
      drawCar(x, y + bob, carWidth, car % 3 === 1 ? "#d88961" : "#dfd4bf", sway * Math.sin(visualTime * 2 + car));
    }
  }

  function drawWindParticles(level) {
    if (!level.wind || reduceMotion.matches) return;
    const intensity = level.wind / 27;
    ctx.save();
    ctx.fillStyle = level.storm ? "rgba(221, 234, 232, .48)" : "rgba(247, 245, 239, .42)";
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = 1;
    const direction = game.wind >= 0 ? 1 : -1;
    for (let particle = 0; particle < Math.ceil(8 + intensity * 18); particle += 1) {
      const speed = 30 + particle * 7 + intensity * 18;
      const x = (visualTime * speed * direction + particle * width * 0.071) % (width + 80) - 40;
      const y = height * (0.19 + (particle * 0.071) % 0.58);
      const length = 4 + intensity * (particle % 5);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + direction * length, y + Math.sin(visualTime * 2 + particle) * 2);
      ctx.stroke();
      if (particle % 4 === 0) {
        ctx.beginPath();
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawSupports() {
    supportPositions.forEach((position, index) => {
      const x = width * (0.23 + position * 0.72);
      const y = cableY(x);
      const passed = game.passedSupports.has(index);
      ctx.save();
      ctx.globalAlpha = passed ? 0.42 : 0.92;
      ctx.strokeStyle = passed ? "#9dc19f" : "#edac76";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(x, y + 9, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = passed ? "#9dc19f" : "#edac76";
      ctx.font = "700 8px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(passed ? "✓" : String(index + 1), x, y + 12);
      ctx.restore();
    });
  }

  function drawClouds(level) {
    const time = reduceMotion.matches ? 0 : visualTime;
    const cloudCount = level.storm ? 5 : level.wind ? 4 : 3;
    for (let cloud = 0; cloud < cloudCount; cloud += 1) {
      const x = ((time * level.cloudSpeed * width + cloud * width * 0.38) % (width * 1.42)) - width * 0.21;
      const y = height * (0.11 + (cloud % 3) * 0.065);
      const scale = Math.min(width, height) * (level.storm ? 0.075 : 0.06);
      ctx.fillStyle = level.storm ? "rgba(35, 48, 63, .55)" : "rgba(239, 239, 228, .36)";
      ctx.beginPath();
      ctx.ellipse(x, y, scale, scale * 0.32, 0, 0, Math.PI * 2);
      ctx.ellipse(x + scale * 0.48, y - scale * 0.12, scale * 0.56, scale * 0.38, 0, 0, Math.PI * 2);
      ctx.ellipse(x - scale * 0.42, y - scale * 0.08, scale * 0.48, scale * 0.31, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (level.storm) {
      ctx.strokeStyle = "rgba(194, 212, 219, .18)";
      ctx.lineWidth = 1;
      for (let streak = 0; streak < 18; streak += 1) {
        const x = (streak * width / 13 + time * 90) % width;
        const y = height * 0.2 + (streak * 61) % (height * 0.58);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 9, y + 15);
        ctx.stroke();
      }
      const flash = Math.max(0, Math.sin(time * 1.9 + 1.1) - 0.96);
      if (flash > 0) {
        ctx.fillStyle = `rgba(218, 228, 230, ${flash * 2})`;
        ctx.fillRect(0, 0, width, height);
      }
    }
    if (level.wind) {
      ctx.strokeStyle = level.storm ? "rgba(218, 225, 225, .26)" : "rgba(247, 245, 239, .3)";
      ctx.lineWidth = 1;
      const gust = reduceMotion.matches ? 0 : Math.sin(time * 2.1) * width * 0.025;
      for (let line = 0; line < 5; line += 1) {
        const x = width * (0.45 + line * 0.1) + gust;
        const y = height * (0.28 + line * 0.045);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + width * 0.05, y - height * 0.012);
        ctx.stroke();
      }
    }
  }

  function drawWater(level) {
    if (!level.water) return;
    const surface = height * (0.95 - game.water * 0.29);
    const water = ctx.createLinearGradient(0, surface, 0, height);
    water.addColorStop(0, "rgba(83, 169, 193, .76)");
    water.addColorStop(1, "rgba(31, 91, 126, .94)");
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, surface);
    for (let x = 0; x <= width; x += 18) {
      const wave = reduceMotion.matches ? 0 : Math.sin(x * 0.025 + visualTime * 2.1) * 4;
      ctx.lineTo(x, surface + wave);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = water;
    ctx.fill();
    ctx.strokeStyle = "rgba(185, 231, 232, .7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 18) {
      const wave = reduceMotion.matches ? 0 : Math.sin(x * 0.025 + visualTime * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, surface + wave);
      else ctx.lineTo(x, surface + wave);
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(37, 54, 58, .92)";
    ctx.fillRect(width * 0.1, surface - 30, width * 0.8, 8);
    ctx.fillRect(width * 0.13, surface - 22, width * 0.045, 30);
    ctx.fillRect(width * 0.82, surface - 22, width * 0.045, 30);
    if (!reduceMotion.matches) {
      ctx.fillStyle = "rgba(210, 241, 240, .48)";
      for (let bubble = 0; bubble < 18; bubble += 1) {
        const x = (bubble * 83 + visualTime * (10 + bubble % 4)) % width;
        const rise = (visualTime * (12 + bubble % 3) + bubble * 27) % 58;
        ctx.beginPath();
        ctx.arc(x, surface + 10 - rise * 0.55, 1 + bubble % 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawScene() {
    if (!width || !height) return;
    const level = LEVELS[game.active ? game.currentLevel : selectedLevel] || LEVELS[0];
    const palettes = {
      calm: ["#718899", "#bdc0b4", "#e5c4a0", "#73818a", "#647775", "#53695f"],
      wind: ["#758c9e", "#c5c6b8", "#e8cba4", "#778895", "#657b7d", "#506e68"],
      river: ["#678ba0", "#b6c4bd", "#dfc49e", "#7d9194", "#5f7c7a", "#456b68"],
      storm: ["#243244", "#53616c", "#8b8276", "#414e59", "#34464e", "#293f43"],
      tram: ["#657f91", "#b6b8ad", "#e2b987", "#71818a", "#576f70", "#3d5d59"]
    };
    const palette = palettes[level.theme];
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, palette[0]);
    sky.addColorStop(0.52, palette[1]);
    sky.addColorStop(1, palette[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    if (!level.storm) {
      const sunX = width * 0.76;
      const sunY = height * 0.18;
      const radius = Math.min(width, height) * 0.052;
      ctx.fillStyle = "rgba(255, 232, 198, .64)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    drawClouds(level);
    drawWindParticles(level);
    drawMountain([
      [-width * 0.14, height * 0.55], [width * 0.12, height * 0.25],
      [width * 0.23, height * 0.42], [width * 0.39, height * 0.11],
      [width * 0.59, height * 0.49], [width * 0.75, height * 0.22],
      [width * 1.12, height * 0.55], [width * 1.12, height * 0.9], [-width * 0.14, height * 0.9]
    ], palette[3], true);
    drawMountain([
      [-width * 0.1, height * 0.65], [width * 0.2, height * 0.39],
      [width * 0.4, height * 0.62], [width * 0.64, height * 0.35],
      [width * 0.84, height * 0.58], [width * 1.1, height * 0.37],
      [width * 1.1, height * 0.92], [-width * 0.1, height * 0.92]
    ], palette[4]);
    drawMountain([
      [-width * 0.1, height * 0.74], [width * 0.16, height * 0.58],
      [width * 0.34, height * 0.72], [width * 0.57, height * 0.53],
      [width * 0.78, height * 0.72], [width * 1.12, height * 0.49],
      [width * 1.12, height], [-width * 0.1, height]
    ], palette[5]);

    const treeSize = Math.min(width, height) * 0.18;
    for (let tree = 0; tree < 16; tree += 1) {
      const x = width * tree / 15;
      drawPine(x, height * 0.83 + (tree % 4) * treeSize * 0.075,
        treeSize * (0.75 + (tree % 3) * 0.13), level.theme === "storm" ? "#263b3b" : "#334b45");
    }

    drawCableway(level);
    drawSupports();
    drawWater(level);
  }

  function getZone(speed) {
    const level = currentLevel();
    if (level.id === 1) return speed >= 35 && speed <= 65 ? "green" : "red";
    if (speed < 20 || speed >= level.redline) return "red";
    if (speed < 30 || speed >= level.warningAt) return "yellow";
    return "green";
  }

  function isSubmerged(wheelIndex) {
    const level = currentLevel();
    return Boolean(level.water && level.lowerThresholds[wheelIndex] !== undefined &&
      game.water >= level.lowerThresholds[wheelIndex]);
  }

  function renderWheelTabs() {
    wheelTabs.replaceChildren();
    game.wheels.forEach((wheel, index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "wheel-tab";
      tab.dataset.wheel = String(index);
      tab.setAttribute("aria-label", `Select flywheel ${index + 1}`);
      tab.setAttribute("aria-pressed", String(index === game.selectedWheel));
      const name = document.createElement("span");
      name.textContent = `FW ${index + 1}`;
      const speed = document.createElement("span");
      speed.textContent = String(Math.round(wheel.speed));
      tab.append(name, speed);
      tab.addEventListener("click", () => selectWheel(index));
      wheelTabs.append(tab);
    });
    wheelTabs.hidden = game.wheels.length === 1;
  }

  function updateRideUI() {
    const level = currentLevel();
    const wheel = game.wheels[game.selectedWheel];
    if (!wheel) return;
    const zone = getZone(wheel.speed);
    speedValue.textContent = String(Math.round(wheel.speed));
    speedGauge.setAttribute("aria-valuenow", String(Math.round(wheel.speed)));
    gaugeMarker.style.left = `${wheel.speed}%`;
    zoneValue.textContent = zone === "red" ? "REDLINE" : zone === "yellow" ? "WATCH" : "SAFE";
    zoneValue.dataset.zone = zone;
    gaugeSafeLabel.textContent = level.id === 1 ? "GREEN 35–65" : `SAFE 20–${level.redline - 1}`;
    scoreValue.textContent = String(Math.floor(game.score)).padStart(4, "0");
    levelValue.textContent = `${level.id} / ${LEVELS.length}`;
    const seconds = Math.max(0, Math.ceil(game.timeLeft));
    timerValue.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    livesValue.textContent = `${"♥ ".repeat(game.lives).trim()}${game.lives ? "" : "—"}`;
    objectiveLabel.textContent = level.objectiveLabel;
    objectiveValue.textContent = `${Math.floor(game.objectiveProgress)} / ${level.target} SEC`;
    objectiveFill.style.width = `${clamp(game.objectiveProgress / level.target * 100, 0, 100)}%`;
    rideLevelName.textContent = `LEVEL ${level.id} · ${level.name.toUpperCase()}`;
    rideObjective.textContent = level.objective;
    adjustLabel.textContent = `ADJUST FLYWHEEL ${game.selectedWheel + 1}`;
    controlHint.textContent = level.balance
      ? "↑ / ↓ SPEED · ← / → BALANCE · 1–5 SELECT · R RESTART · SPACE PAUSE"
      : "↑ / ↓ SPEED · R RESTART · SPACE PAUSE";
    wheelTabs.querySelectorAll(".wheel-tab").forEach((tab, index) => {
      tab.setAttribute("aria-pressed", String(index === game.selectedWheel));
      const speed = tab.querySelector("span:last-child");
      if (speed) speed.textContent = String(Math.round(game.wheels[index].speed));
      tab.classList.toggle("warning", game.wheels[index].speed >= level.warningAt);
      tab.classList.toggle("submerged", isSubmerged(index) && game.wheels[index].lever === "lower");
    });

    const selectedSubmerged = isSubmerged(game.selectedWheel);
    leverControls.hidden = !level.water || level.id === 2;
    lowerLever.classList.toggle("active", wheel.lever === "lower" && !selectedSubmerged);
    upperLever.classList.toggle("active", wheel.lever === "upper");
    lowerLever.disabled = selectedSubmerged;
    leverWarning.textContent = selectedSubmerged && wheel.lever !== "upper"
      ? "LOWER SUBMERGED · SWITCH TO UPPER"
      : "";

    balanceControls.hidden = !level.balance;
    balanceMarker.style.left = `${clamp((game.balance + 100) / 2, 0, 100)}%`;
    stabilityValue.textContent = `${Math.round(game.stability)}%`;
    stabilityValue.style.color = game.stability < 45 ? "#f07d68" : "#a7c8a9";
    const windDirection = game.wind < -1 ? "←" : game.wind > 1 ? "→" : "CALM";
    windValue.textContent = `WIND ${windDirection}`;

    waterControls.hidden = !level.water;
    waterFill.style.width = `${game.water * 100}%`;
    const wetCount = game.wheels.filter((_, index) => isSubmerged(index)).length;
    waterLabel.textContent = wetCount ? `${wetCount} LOWER LEVER${wetCount === 1 ? "" : "S"} SUBMERGED` : "LOWER LEVERS DRY";
    const warnings = game.wheels
      .map((item, index) => item.speed >= level.warningAt ? `FW ${index + 1} APPROACHING REDLINE` : "")
      .filter(Boolean);
    if (level.balance && game.stability < 48) warnings.push("CABLE SWAY HIGH");
    warningIndicator.hidden = warnings.length === 0;
    warningIndicator.textContent = warnings.join(" · ");
    speedGauge.classList.toggle("simple-gauge", level.simplifiedGauge);
    gameShell.dataset.theme = level.theme;
  }

  function setRideStatus(message, tone = "") {
    rideStatus.textContent = message;
    rideStatus.dataset.tone = tone;
  }

  function selectWheel(index) {
    if (!game.active || index < 0 || index >= game.wheels.length) return;
    game.selectedWheel = index;
    updateRideUI();
  }

  function switchLever(mode) {
    if (!game.active || !currentLevel().water) return;
    const wheel = game.wheels[game.selectedWheel];
    if (mode === "lower" && isSubmerged(game.selectedWheel)) {
      setRideStatus("That lower lever is submerged. Use the upper control station.", "danger");
      return;
    }
    wheel.lever = mode;
    playEffect("lever");
    setRideStatus(`Flywheel ${game.selectedWheel + 1} connected to the ${mode} lever.`, "success");
    updateRideUI();
  }

  function renderLevelSelection() {
    levelGrid.replaceChildren();
    LEVELS.forEach((level) => {
      const unlocked = level.id <= progress.unlockedLevel;
      const best = progress.bestScores[level.id] || 0;
      const stars = progress.stars[level.id] || 0;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.disabled = !unlocked;
      card.setAttribute("aria-label", `Level ${level.id}: ${level.name}, ${unlocked ? level.difficulty : "locked"}`);
      const top = document.createElement("span");
      top.className = "level-card-top";
      const number = document.createElement("span");
      number.textContent = `LINE 0${level.id}`;
      const difficulty = document.createElement("span");
      difficulty.textContent = unlocked ? level.difficulty : "LOCKED";
      top.append(number, difficulty);
      const title = document.createElement("h3");
      title.textContent = level.name;
      const description = document.createElement("p");
      description.textContent = level.description;
      const meta = document.createElement("span");
      meta.className = "level-card-meta";
      const objective = document.createElement("span");
      objective.textContent = `${level.target}s · ${level.reward} PTS`;
      const record = document.createElement("span");
      record.textContent = best ? `BEST ${best}` : unlocked ? "NO RECORD" : "COMPLETE PREVIOUS LINE";
      const rating = document.createElement("span");
      rating.className = "level-card-stars";
      rating.textContent = `${"★".repeat(stars)}${"☆".repeat(3 - stars)}`;
      meta.append(objective, record, rating);
      card.append(top, title, description, meta);
      card.addEventListener("click", () => startLevel(level.id - 1));
      levelGrid.append(card);
    });
  }

  function startLevel(index) {
    if (index < 0 || index >= LEVELS.length || index + 1 > progress.unlockedLevel) return;
    const level = LEVELS[index];
    selectedLevel = index;
    game.active = true;
    game.paused = false;
    game.ended = false;
    game.currentLevel = index;
    game.selectedWheel = 0;
    game.balance = level.balanceStart || 0;
    game.wind = 0;
    game.stability = clamp(100 - Math.abs(game.balance) * 1.6, 0, 100);
    game.water = 0;
    game.waterSteps = 0;
    game.elapsed = 0;
    game.timeLeft = level.deadline;
    game.objectiveProgress = 0;
    game.distance = 0;
    game.score = 0;
    game.lives = 3;
    game.faults = 0;
    game.sway = 2;
    game.instabilityTime = 0;
    game.passedSupports = new Set();
    game.wheels = level.wheels.map((speed, wheelIndex) => ({
      speed,
      drift: level.drift[wheelIndex],
      phase: wheelIndex * 1.3,
      overheat: 0,
      lever: "lower"
    }));
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
    menuScreen.hidden = true;
    levelSelectScreen.hidden = true;
    instructionsScreen.hidden = true;
    rideScreen.hidden = false;
    rideOverlay.hidden = true;
    resultStars.hidden = true;
    if (level.id === 1) rideTitle.replaceChildren(document.createTextNode("Keep it"), document.createElement("br"), document.createTextNode("in the green."));
    else rideTitle.textContent = level.id === 4 ? "Hold the line." : "Steady the summit.";
    setRideStatus(level.description);
    renderWheelTabs();
    updateRideUI();
    playEffect("lever");
    startMusic();
    fastButton.focus();
    lastFrame = 0;
  }

  function selectedWheelIsSubmerged() {
    return isSubmerged(game.selectedWheel) && game.wheels[game.selectedWheel].lever === "lower";
  }

  function adjustSelectedWheel(amount) {
    if (!game.active || game.paused || game.ended) return;
    if (selectedWheelIsSubmerged()) {
      setRideStatus(`Flywheel ${game.selectedWheel + 1}'s lower lever is underwater. Select the upper lever.`, "danger");
      return;
    }
    const wheel = game.wheels[game.selectedWheel];
    wheel.speed = clamp(wheel.speed + amount, 0, 100);
    playEffect("adjust");
    updateRideUI();
  }

  function steerCable(direction, amount) {
    if (!game.active || game.paused || game.ended || !currentLevel().balance) return;
    game.balance = clamp(game.balance + direction * amount, -100, 100);
    game.stability = clamp(100 - Math.abs(game.balance) * 1.6, 0, 100);
    playEffect("balance");
    updateRideUI();
  }

  function getWind(level) {
    if (!level.wind) return 0;
    const rate = level.storm ? 1.55 : 0.55;
    const turbulence = level.storm ? 0.42 : 0.22;
    return level.wind * (
      Math.sin(game.elapsed * rate + level.id) +
      Math.sin(game.elapsed * rate * 2.73 + level.id * 1.4) * turbulence
    );
  }

  function handleFault(message, wheelIndex = -1) {
    game.faults += 1;
    game.lives = Math.max(0, game.lives - 1);
    game.score = Math.max(0, game.score - 35);
    if (wheelIndex >= 0) {
      const wheel = game.wheels[wheelIndex];
      wheel.speed = Math.min(wheel.speed, currentLevel().redline - 7);
      wheel.overheat = 0;
    }
    game.balance *= 0.62;
    playEffect("fault");
    setRideStatus(`${message} · ${game.lives} cable ${game.lives === 1 ? "life" : "lives"} left.`, "danger");
    if (game.lives === 0) showResult(false);
  }

  function playerBounds(progressPosition) {
    const x = width * (0.23 + progressPosition * 0.72);
    const sway = game.active && !reduceMotion.matches ? game.balance * 0.09 : 0;
    const carWidth = Math.max(30, Math.min(width, height) * 0.06);
    const carHeight = carWidth * 0.73;
    const top = cableY(x) + carHeight * 0.43 - carHeight * 0.68;
    return { x: x + sway - carWidth / 2, y: top, width: carWidth, height: carHeight * 0.68 };
  }

  function boxesOverlap(first, second) {
    return first.x < second.x + second.width &&
      first.x + first.width > second.x &&
      first.y < second.y + second.height &&
      first.y + first.height > second.y;
  }

  function checkSupportCollisions(previousDistance) {
    const level = currentLevel();
    const car = playerBounds(game.distance);
    for (let index = 0; index < supportPositions.length; index += 1) {
      const support = supportPositions[index];
      if (game.passedSupports.has(index) || previousDistance > support || game.distance < support) continue;
      const supportX = width * (0.23 + support * 0.72);
      const obstacle = { x: supportX - 5, y: cableY(supportX) - 2, width: 10, height: 22 };
      if (!boxesOverlap(car, obstacle)) continue;
      game.passedSupports.add(index);
      const unsafeWheel = game.wheels.some((wheel) =>
        level.id === 1 ? wheel.speed < 35 || wheel.speed > 65 : wheel.speed >= level.redline);
      if (unsafeWheel || (level.balance && game.stability < 38)) {
        handleFault(`Cable car struck support ${index + 1}`);
        if (game.ended) return;
      } else {
        game.score += 25;
        playEffect("support");
        setRideStatus(`Support ${index + 1} cleared cleanly · +25 points.`, "success");
      }
    }
  }

  function objectiveIsReady() {
    const level = currentLevel();
    const wheelsReady = game.wheels.every((wheel) => {
      if (level.id === 1) return wheel.speed >= 35 && wheel.speed <= 65;
      return wheel.speed >= 20 && wheel.speed < level.redline;
    });
    const cableReady = !level.balance || Math.abs(game.balance) <= level.safeBalance;
    const controlsReady = game.wheels.every((wheel, index) => !isSubmerged(index) || wheel.lever === "upper");
    return wheelsReady && cableReady && controlsReady;
  }

  function showResult(won) {
    game.ended = true;
    game.paused = false;
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
    if (won) {
      const level = currentLevel();
      game.score += level.reward;
      playEffect("win");
      stopMusic();
      const stars = game.faults === 0 ? 3 : game.faults === 1 ? 2 : 1;
      progress.bestScores[level.id] = Math.max(progress.bestScores[level.id] || 0, Math.floor(game.score));
      progress.stars[level.id] = Math.max(progress.stars[level.id] || 0, stars);
      progress.unlockedLevel = Math.max(progress.unlockedLevel, Math.min(LEVELS.length, level.id + 1));
      saveProgress();
      overlayEyebrow.textContent = `LEVEL ${level.id} COMPLETE`;
      overlayTitle.textContent = "The summit is yours.";
      overlayCopy.textContent = `+${level.reward} reward points · final score ${Math.floor(game.score)} · best ${progress.bestScores[level.id]}.`;
      resultStars.textContent = `${"★".repeat(stars)}${"☆".repeat(3 - stars)}`;
      resultStars.hidden = false;
      nextLevelButton.hidden = level.id >= LEVELS.length;
    } else {
      playEffect("fault");
      overlayEyebrow.textContent = "LINE LOST";
      overlayTitle.textContent = "The mountain can wait.";
      overlayCopy.textContent = `Final score ${Math.floor(game.score)}. ${game.faults} cable faults. Adjust the wheels and steady the line before trying again.`;
      resultStars.hidden = true;
      nextLevelButton.hidden = true;
    }
    resumeButton.hidden = true;
    restartButton.hidden = false;
    rideOverlay.hidden = false;
    updateRideUI();
    restartButton.focus();
  }

  function setPaused(paused) {
    if (!game.active || game.ended || game.paused === paused) return;
    game.paused = paused;
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
    resultStars.hidden = true;
    nextLevelButton.hidden = true;
    restartButton.hidden = true;
    if (paused) {
      stopMusic();
      overlayEyebrow.textContent = "RIDE PAUSED";
      overlayTitle.textContent = "Catch your breath.";
      overlayCopy.textContent = "Your score and timer are safe. Resume when you’re ready.";
      resumeButton.hidden = false;
      rideOverlay.hidden = false;
      resumeButton.focus();
    } else {
      rideOverlay.hidden = true;
      startMusic();
      pauseButton.focus();
    }
  }

  function updateGame(delta) {
    if (!game.active || game.paused || game.ended) return;
    const level = currentLevel();
    game.elapsed += delta;
    game.timeLeft = Math.max(0, game.timeLeft - delta);

    const positiveWheelKey = pressedKeys.has("ArrowUp");
    const negativeWheelKey = pressedKeys.has("ArrowDown");
    const wheelDirection = positiveWheelKey ? 1 : negativeWheelKey ? -1 : controls.wheel;
    const positiveBalanceKey = pressedKeys.has("ArrowRight");
    const negativeBalanceKey = pressedKeys.has("ArrowLeft");
    const balanceDirection = positiveBalanceKey ? 1 : negativeBalanceKey ? -1 : controls.balance;
    if (wheelDirection && !selectedWheelIsSubmerged()) {
      game.wheels[game.selectedWheel].speed = clamp(
        game.wheels[game.selectedWheel].speed + wheelDirection * 25 * delta, 0, 100
      );
    }

    game.wind = getWind(level);
    game.balance = clamp(
      game.balance + game.wind * 0.4 * delta + balanceDirection * 54 * delta,
      -100,
      100
    );
    game.stability = clamp(100 - Math.abs(game.balance) * 1.6, 0, 100);
    game.sway = 2 + Math.abs(game.balance) * 0.15 + Math.abs(game.wind) * 0.12;

    game.wheels.forEach((wheel, index) => {
      const turbulence = level.storm
        ? Math.sin(game.elapsed * 2.4 + index * 1.9) * 1.05
        : level.wind ? Math.sin(game.elapsed * 0.8 + index * 2) * 0.18 : 0;
      wheel.speed = clamp(wheel.speed + (wheel.drift + turbulence) * delta, 0, 100);
      wheel.phase += delta * (0.35 + wheel.speed * 0.055);
      const dangerous = level.id === 1
        ? wheel.speed < 35 || wheel.speed > 65
        : wheel.speed >= level.redline;
      wheel.overheat = dangerous ? wheel.overheat + delta : Math.max(0, wheel.overheat - delta * 1.5);
      if (wheel.overheat >= 2.4) {
        handleFault(level.id === 1 ? "Flywheel left the green zone" : `Flywheel ${index + 1} hit redline`, index);
        if (game.ended) return;
      }
    });
    if (game.ended) return;

    if (level.water) {
      const steps = Math.floor(game.elapsed / 10);
      game.water = Math.min(1, steps * level.waterStep);
      if (steps > game.waterSteps) {
        game.waterSteps = steps;
        const submerged = game.wheels.filter((_, index) => isSubmerged(index)).length;
        setRideStatus(submerged
          ? `Water rising · ${submerged} lower lever${submerged === 1 ? " is" : "s are"} submerged. Select upper controls.`
          : "The river is rising. Keep an eye on the lower control levers.", "danger");
      }
    }

    const ready = objectiveIsReady();
    if (ready) {
      game.objectiveProgress = Math.min(level.target, game.objectiveProgress + delta);
      game.score += delta * 8;
    }

    const previousDistance = game.distance;
    game.distance = Math.min(1, game.distance + delta / level.target);
    checkSupportCollisions(previousDistance);
    if (game.ended) return;

    if (level.balance && game.stability < 20) {
      game.instabilityTime += delta;
      if (game.instabilityTime >= 2.2) {
        game.instabilityTime = 0;
        handleFault("Cable sway hit the tower limit");
      }
    } else {
      game.instabilityTime = Math.max(0, game.instabilityTime - delta * 1.4);
    }
    if (game.ended) return;

    if (game.objectiveProgress >= level.target) {
      showResult(true);
      return;
    }
    if (game.timeLeft <= 0) {
      showResult(false);
      return;
    }
    updateRideUI();
  }

  function bindHoldButton(button, property, direction, immediate) {
    button.addEventListener("pointerdown", (event) => {
      if (!game.active || game.paused || game.ended) return;
      event.preventDefault();
      controls[property] = direction;
      immediate();
      button.setPointerCapture?.(event.pointerId);
    });
    button.addEventListener("click", (event) => {
      if (event.detail === 0) immediate();
    });
  }

  function showMenu() {
    game.active = false;
    game.paused = false;
    stopMusic();
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
    rideScreen.hidden = true;
    levelSelectScreen.hidden = true;
    instructionsScreen.hidden = true;
    menuScreen.hidden = false;
    playButton.focus();
  }

  function showLevelSelect() {
    game.active = false;
    game.paused = false;
    stopMusic();
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
    menuScreen.hidden = true;
    rideScreen.hidden = true;
    instructionsScreen.hidden = true;
    levelSelectScreen.hidden = false;
    renderLevelSelection();
    levelGrid.querySelector(".level-card:not(:disabled)")?.focus();
  }

  function animate(timestamp) {
    if (!lastFrame) lastFrame = timestamp;
    const delta = Math.min((timestamp - lastFrame) / 1000, 0.05);
    lastFrame = timestamp;
    if (!reduceMotion.matches && !(game.active && (game.paused || game.ended))) visualTime += delta;
    updateGame(delta);
    if (!game.paused && !game.ended) drawScene();
    animationFrame = window.requestAnimationFrame(animate);
  }

  playButton.addEventListener("click", showLevelSelect);
  levelMenuButton.addEventListener("click", showMenu);
  instructionsPlay.addEventListener("click", showLevelSelect);
  backButton.addEventListener("click", showLevelSelect);
  overlayBackButton.addEventListener("click", showLevelSelect);
  restartButton.addEventListener("click", () => startLevel(game.currentLevel));
  nextLevelButton.addEventListener("click", () => startLevel(game.currentLevel + 1));
  pauseButton.addEventListener("click", () => setPaused(true));
  resumeButton.addEventListener("click", () => setPaused(false));
  instructionsButton.addEventListener("click", () => {
    instructionsScreen.hidden = false;
    closeInstructions.focus();
  });
  closeInstructions.addEventListener("click", () => {
    instructionsScreen.hidden = true;
    instructionsButton.focus();
  });
  instructionsScreen.addEventListener("click", (event) => {
    if (event.target === instructionsScreen) {
      instructionsScreen.hidden = true;
      instructionsButton.focus();
    }
  });
  bindHoldButton(fastButton, "wheel", 1, () => adjustSelectedWheel(2));
  bindHoldButton(slowButton, "wheel", -1, () => adjustSelectedWheel(-2));
  bindHoldButton(balanceLeft, "balance", -1, () => steerCable(-1, 3));
  bindHoldButton(balanceRight, "balance", 1, () => steerCable(1, 3));
  audioToggle.addEventListener("click", () => {
    audioMuted = !audioMuted;
    audioToggle.setAttribute("aria-pressed", String(audioMuted));
    audioToggle.setAttribute("aria-label", audioMuted ? "Enable game sound" : "Mute game sound");
    audioLabel.textContent = audioMuted ? "SOUND OFF" : "SOUND ON";
    if (audioMuted) stopMusic();
    else if (game.active && !game.paused && !game.ended) startMusic();
  });
  lowerLever.addEventListener("click", () => switchLever("lower"));
  upperLever.addEventListener("click", () => switchLever("upper"));
  window.addEventListener("pointerup", () => { controls.wheel = 0; controls.balance = 0; });
  window.addEventListener("pointercancel", () => { controls.wheel = 0; controls.balance = 0; });
  window.addEventListener("blur", () => {
    controls.wheel = 0;
    controls.balance = 0;
    pressedKeys.clear();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && game.active && !game.paused && !game.ended) setPaused(true);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !instructionsScreen.hidden) {
      instructionsScreen.hidden = true;
      instructionsButton.focus();
      return;
    }
    if (event.key.toLowerCase() === "r" && game.active) {
      event.preventDefault();
      startLevel(game.currentLevel);
      return;
    }
    if (!game.active || game.ended) return;
    if (event.code === "Space" && event.repeat) return;
    if (event.code === "Space" || event.key === "Escape") {
      event.preventDefault();
      if (game.paused && event.key === "Escape") showLevelSelect();
      else setPaused(!game.paused);
      return;
    }
    if (game.paused) return;
    if (/^[1-5]$/.test(event.key)) {
      selectWheel(Number(event.key) - 1);
      return;
    }
    if (event.key.toLowerCase() === "q") {
      switchLever("lower");
      return;
    }
    if (event.key.toLowerCase() === "e") {
      switchLever("upper");
      return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      pressedKeys.add(event.key);
      if (!event.repeat) {
        if (event.key === "ArrowUp") adjustSelectedWheel(2);
        if (event.key === "ArrowDown") adjustSelectedWheel(-2);
        if (event.key === "ArrowLeft") steerCable(-1, 3);
        if (event.key === "ArrowRight") steerCable(1, 3);
      }
    }
  });
  window.addEventListener("keyup", (event) => pressedKeys.delete(event.key));
  window.addEventListener("resize", resizeCanvas);
  reduceMotion.addEventListener?.("change", () => { lastFrame = 0; });
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(animationFrame), { once: true });

  renderLevelSelection();
  resizeCanvas();
  animationFrame = window.requestAnimationFrame(animate);
})();
