(() => {
  const canvas = document.querySelector("#mountain-canvas");
  const ctx = canvas.getContext("2d");
  const menuScreen = document.querySelector("#menu-screen");
  const rideScreen = document.querySelector("#ride-screen");
  const instructionsScreen = document.querySelector("#instructions-screen");
  const playButton = document.querySelector("#play-button");
  const instructionsButton = document.querySelector("#instructions-button");
  const closeInstructions = document.querySelector("#close-instructions");
  const instructionsPlay = document.querySelector("#instructions-play");
  const backButton = document.querySelector("#back-button");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const speedValue = document.querySelector("#speed-value");
  const speedGauge = document.querySelector("#speed-gauge");
  const gaugeMarker = document.querySelector("#gauge-marker");
  const zoneValue = document.querySelector("#zone-value");
  const scoreValue = document.querySelector("#score-value");
  const timerValue = document.querySelector("#timer-value");
  const livesValue = document.querySelector("#lives-value");
  const rideStatus = document.querySelector("#ride-status");
  const rideOverlay = document.querySelector("#ride-overlay");
  const overlayEyebrow = document.querySelector("#overlay-eyebrow");
  const overlayTitle = document.querySelector("#overlay-title");
  const overlayCopy = document.querySelector("#overlay-copy");
  const resumeButton = document.querySelector("#resume-button");
  const restartButton = document.querySelector("#restart-button");
  const overlayBackButton = document.querySelector("#overlay-back-button");
  const fastButton = document.querySelector("#fast-button");
  const slowButton = document.querySelector("#slow-button");
  const pauseButton = document.querySelector("#pause-button");
  const pressedKeys = new Set();
  const rideControls = { heldDirection: 0 };
  const hazardPositions = [0.28, 0.55, 0.82];
  const game = {
    active: false,
    paused: false,
    ended: false,
    speed: 50,
    progress: 0,
    timeLeft: 130,
    score: 0,
    lives: 3,
    elapsed: 0,
    sway: 2,
    wheelRotation: 0,
    passedHazards: new Set()
  };

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let animationFrame = 0;
  let lastFrame = 0;
  let time = 0;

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
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawMountain(points, color, snow = false) {
    polygon(points, color);
    if (!snow) return;
    const peak = points.reduce((highest, point) => point[1] < highest[1] ? point : highest, points[0]);
    const snowSize = Math.min(width, height) * 0.075;
    polygon([
      [peak[0] - snowSize, peak[1] + snowSize * 1.18],
      [peak[0], peak[1]],
      [peak[0] + snowSize * 0.88, peak[1] + snowSize * 1.22],
      [peak[0] + snowSize * 0.34, peak[1] + snowSize * 0.9],
      [peak[0] + snowSize * 0.07, peak[1] + snowSize * 1.05],
      [peak[0] - snowSize * 0.18, peak[1] + snowSize * 0.77]
    ], "rgba(231, 236, 232, .72)");
  }

  function drawPine(x, ground, scale, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - scale * 0.035, ground - scale * 0.18, scale * 0.07, scale * 0.2);
    for (let layer = 0; layer < 3; layer += 1) {
      const top = ground - scale * (0.32 + layer * 0.19);
      const halfWidth = scale * (0.13 - layer * 0.025);
      polygon([[x, top], [x - halfWidth, top + scale * 0.22], [x + halfWidth, top + scale * 0.22]], color);
    }
  }

  function cableY(x) {
    const startX = width * 0.2;
    const startY = height * 0.32;
    const endX = width * 1.06;
    const endY = height * 0.15;
    const progress = Math.max(0, Math.min(1, (x - startX) / (endX - startX)));
    const sway = game.active
      ? Math.sin(game.elapsed * 1.7 + progress * 5) * game.sway * 0.55
      : 0;
    return startY + (endY - startY) * progress + sway;
  }

  function drawWheel(x, y, radius, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = "rgba(37, 45, 54, .9)";
    ctx.lineWidth = Math.max(2, radius * 0.14);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(221, 193, 159, .9)";
    ctx.lineWidth = Math.max(1, radius * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(239, 223, 199, .72)";
    ctx.lineWidth = Math.max(1, radius * 0.045);
    for (let spoke = 0; spoke < 8; spoke += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius * 0.85, 0);
      ctx.stroke();
    }
    ctx.fillStyle = "#dec7a9";
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCableway() {
    const firstX = width * 0.17;
    const lastX = width * 1.08;
    const startY = cableY(firstX);
    const endY = cableY(lastX);
    const wheelRadius = Math.max(9, Math.min(width, height) * 0.018);
    const wheelX = width * 0.83;
    const wheelY = cableY(wheelX) + wheelRadius + 6;

    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(27, 38, 48, .56)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(firstX, startY + 2);
    for (let segment = 1; segment <= 32; segment += 1) {
      const x = firstX + (lastX - firstX) * segment / 32;
      ctx.lineTo(x, cableY(x) + 2);
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(216, 205, 184, .8)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(firstX, startY);
    for (let segment = 1; segment <= 32; segment += 1) {
      const x = firstX + (lastX - firstX) * segment / 32;
      ctx.lineTo(x, cableY(x));
    }
    ctx.stroke();

    drawWheel(wheelX, wheelY, wheelRadius, game.active ? game.wheelRotation : time * 0.75);
    ctx.fillStyle = "rgba(35, 44, 51, .88)";
    ctx.fillRect(wheelX - wheelRadius * 1.5, wheelY - wheelRadius - 16, wheelRadius * 3, 10);
    ctx.fillRect(wheelX - wheelRadius * 1.1, wheelY - wheelRadius - 24, wheelRadius * 2.2, 9);

    const carCount = width < 600 ? 3 : 4;
    for (let car = 0; car < carCount; car += 1) {
      const movement = game.active ? game.elapsed * game.speed * 0.0015 : time * 0.035;
      const progress = ((movement + car / carCount) % 1);
      const x = width * (0.23 + progress * 0.72);
      const y = cableY(x);
      const carWidth = Math.max(30, Math.min(width, height) * 0.058);
      const carHeight = carWidth * 0.73;
      const bob = Math.sin(time * 1.6 + car * 2) * 1.5;

      ctx.strokeStyle = "rgba(31, 39, 45, .8)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + carHeight * 0.43 + bob);
      ctx.stroke();

      ctx.save();
      ctx.translate(x, y + carHeight * 0.43 + bob);
      ctx.fillStyle = car % 3 === 1 ? "#d88961" : "#dfd4bf";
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
      ctx.fillStyle = "rgba(50, 76, 91, .86)";
      ctx.fillRect(-carWidth * 0.32, -carHeight * 0.43, carWidth * 0.2, carHeight * 0.26);
      ctx.fillRect(carWidth * 0.12, -carHeight * 0.43, carWidth * 0.2, carHeight * 0.26);
      ctx.fillStyle = "rgba(247, 239, 221, .72)";
      ctx.fillRect(-carWidth * 0.35, 1, carWidth * 0.7, 2);
      ctx.restore();
    }
  }

  function trackX(progress) {
    return width * (0.23 + progress * 0.72);
  }

  function getPlayerPosition(progress = game.progress) {
    const x = trackX(progress);
    const sway = Math.sin(game.elapsed * 2.4 + progress * 9) * game.sway;
    const carWidth = Math.max(34, Math.min(width, height) * 0.066);
    const carHeight = carWidth * 0.73;
    const hangerY = cableY(x) + carHeight * 0.43;
    return {
      x: x + sway,
      y: hangerY + Math.sin(game.elapsed * 2.4 + progress * 9) * game.sway * 0.22,
      width: carWidth,
      height: carHeight
    };
  }

  function drawHazards() {
    hazardPositions.forEach((position, index) => {
      const x = trackX(position);
      const y = cableY(x);
      const passed = game.passedHazards.has(index);
      ctx.save();
      ctx.globalAlpha = passed ? 0.48 : 0.95;
      ctx.strokeStyle = passed ? "#9dc19f" : "#f08c69";
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(x, y + 9, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = passed ? "#9dc19f" : "#f08c69";
      polygon([[x, y - 10], [x - 6, y - 1], [x + 6, y - 1]], passed ? "#9dc19f" : "#f08c69");
      ctx.fillStyle = "#182634";
      ctx.font = "700 7px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(passed ? "✓" : "!", x, y - 3);
      ctx.restore();
    });
  }

  function drawPlayerCar() {
    const car = getPlayerPosition();
    const centerY = car.y;
    ctx.strokeStyle = "rgba(31, 39, 45, .92)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(car.x, cableY(car.x));
    ctx.lineTo(car.x, centerY);
    ctx.stroke();

    ctx.save();
    ctx.translate(car.x, centerY);
    ctx.fillStyle = "#e89a69";
    ctx.strokeStyle = "#f4d0ad";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-car.width / 2, 0);
    ctx.lineTo(-car.width * 0.42, -car.height * 0.49);
    ctx.quadraticCurveTo(0, -car.height * 0.68, car.width * 0.42, -car.height * 0.49);
    ctx.lineTo(car.width / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(50, 76, 91, .94)";
    ctx.fillRect(-car.width * 0.32, -car.height * 0.43, car.width * 0.2, car.height * 0.26);
    ctx.fillRect(car.width * 0.12, -car.height * 0.43, car.width * 0.2, car.height * 0.26);
    ctx.fillStyle = "#fff0db";
    ctx.fillRect(-car.width * 0.35, 1, car.width * 0.7, 2.5);
    ctx.restore();
  }

  function rectanglesOverlap(first, second) {
    return first.x < second.x + second.width &&
      first.x + first.width > second.x &&
      first.y < second.y + second.height &&
      first.y + first.height > second.y;
  }

  function drawControlPanel() {
    const compact = width < 760;
    const panelWidth = compact ? 112 : 142;
    const panelHeight = compact ? 49 : 57;
    const x = width - panelWidth - (compact ? 17 : 35);
    const y = height - panelHeight - (compact ? 62 : 54);

    ctx.fillStyle = "rgba(20, 32, 45, .6)";
    ctx.strokeStyle = "rgba(246, 238, 221, .27)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, panelWidth, panelHeight, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(247, 245, 239, .61)";
    ctx.font = "600 7px 'DM Sans', sans-serif";
    ctx.letterSpacing = "1px";
    ctx.fillText("LINE SPEED", x + 12, y + 16);
    ctx.fillText("WHEEL", x + panelWidth * 0.61, y + 16);

    const speed = 5 + Math.sin(time * 0.45) * 0.25;
    ctx.fillStyle = "#f3c397";
    ctx.font = "500 18px 'Manrope', sans-serif";
    ctx.letterSpacing = "0px";
    ctx.fillText(`${speed.toFixed(1)} km/h`, x + 12, y + 38);
    ctx.save();
    ctx.translate(x + panelWidth - 25, y + 34);
    ctx.rotate(time * 0.75);
    ctx.strokeStyle = "#e9b38b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    for (let spoke = 0; spoke < 4; spoke += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(7, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawScene() {
    if (!width || !height) return;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#718899");
    sky.addColorStop(0.52, "#bdc0b4");
    sky.addColorStop(1, "#e5c4a0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * 0.76;
    const sunY = height * 0.18;
    const sunRadius = Math.min(width, height) * 0.052;
    const glow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunRadius * 2.8);
    glow.addColorStop(0, "rgba(255, 226, 183, .44)");
    glow.addColorStop(1, "rgba(255, 226, 183, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - sunRadius * 3, sunY - sunRadius * 3, sunRadius * 6, sunRadius * 6);
    ctx.fillStyle = "rgba(255, 232, 198, .78)";
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    drawMountain([
      [-width * 0.14, height * 0.55], [width * 0.12, height * 0.25],
      [width * 0.23, height * 0.42], [width * 0.39, height * 0.11],
      [width * 0.59, height * 0.49], [width * 0.75, height * 0.22],
      [width * 1.12, height * 0.55], [width * 1.12, height * 0.9], [-width * 0.14, height * 0.9]
    ], "#73818a", true);
    drawMountain([
      [-width * 0.1, height * 0.65], [width * 0.2, height * 0.39],
      [width * 0.4, height * 0.62], [width * 0.64, height * 0.35],
      [width * 0.84, height * 0.58], [width * 1.1, height * 0.37],
      [width * 1.1, height * 0.92], [-width * 0.1, height * 0.92]
    ], "#647775");
    drawMountain([
      [-width * 0.1, height * 0.74], [width * 0.16, height * 0.58],
      [width * 0.34, height * 0.72], [width * 0.57, height * 0.53],
      [width * 0.78, height * 0.72], [width * 1.12, height * 0.49],
      [width * 1.12, height], [-width * 0.1, height]
    ], "#53695f");

    const foreground = height * 0.83;
    const pineColor = "#334b45";
    const treeSize = Math.min(width, height) * 0.18;
    for (let tree = 0; tree < 16; tree += 1) {
      const x = width * (tree / 15);
      const offset = (tree % 4) * treeSize * 0.075;
      drawPine(x, foreground + offset, treeSize * (0.75 + (tree % 3) * 0.13), pineColor);
    }
    for (let tree = 0; tree < 13; tree += 1) {
      const x = width * (tree / 12) + width * 0.035;
      drawPine(x, height * 0.94 + (tree % 3) * 3, treeSize * (0.38 + (tree % 2) * 0.12), "#41594f");
    }

    drawCableway();
    if (game.active) {
      drawHazards();
      drawPlayerCar();
    } else {
      drawControlPanel();
    }
  }

  function getSpeedZone(speed = game.speed) {
    if (speed < 20 || speed > 80) return "red";
    if (speed < 35 || speed > 65) return "yellow";
    return "green";
  }

  function updateRideUI() {
    const zone = getSpeedZone();
    speedValue.textContent = Math.round(game.speed);
    speedGauge.setAttribute("aria-valuenow", String(Math.round(game.speed)));
    gaugeMarker.style.left = `${game.speed}%`;
    zoneValue.textContent = `${zone.toUpperCase()} ZONE`;
    zoneValue.dataset.zone = zone;
    scoreValue.textContent = String(Math.floor(game.score)).padStart(4, "0");
    const seconds = Math.max(0, Math.ceil(game.timeLeft));
    timerValue.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    livesValue.textContent = `${"♥ ".repeat(game.lives).trim()}${game.lives ? "" : "—"}`;
  }

  function setRideStatus(message, tone = "") {
    rideStatus.textContent = message;
    rideStatus.dataset.tone = tone;
  }

  function setRideOverlay({ eyebrow, title, copy, ended = false }) {
    overlayEyebrow.textContent = eyebrow;
    overlayTitle.textContent = title;
    overlayCopy.textContent = copy;
    resumeButton.hidden = ended;
    restartButton.hidden = !ended;
    rideOverlay.hidden = false;
  }

  function finishGame(won) {
    game.ended = true;
    game.paused = false;
    rideControls.heldDirection = 0;
    setRideOverlay({
      eyebrow: won ? "SUMMIT REACHED" : "RIDE OVER",
      title: won ? "You made it up." : "The line needs a reset.",
      copy: won
        ? `Final score: ${Math.floor(game.score)}. You kept the cable moving all the way to the summit.`
        : `Final score: ${Math.floor(game.score)}. Keep your speed in the green when you cross the marked supports.`,
      ended: true
    });
    updateRideUI();
    restartButton.focus();
  }

  function updateGame(delta) {
    if (!game.active || game.paused || game.ended) return;

    game.elapsed += delta;
    const positiveKey = pressedKeys.has("ArrowUp") || pressedKeys.has("ArrowRight");
    const negativeKey = pressedKeys.has("ArrowDown") || pressedKeys.has("ArrowLeft");
    const direction = positiveKey ? 1 : negativeKey ? -1 : rideControls.heldDirection;
    game.speed = Math.max(0, Math.min(100, game.speed + direction * 26 * delta));
    game.sway = 2 + Math.max(0, Math.abs(game.speed - 50) - 12) * 0.42;
    game.wheelRotation += delta * (0.25 + game.speed * 0.055);
    game.timeLeft = Math.max(0, game.timeLeft - delta);

    const zone = getSpeedZone();
    game.score += (zone === "green" ? 10 : zone === "yellow" ? 3 : 0) * delta;
    const previousProgress = game.progress;
    game.progress = Math.min(1, game.progress + (game.speed / 50 / 85) * delta);

    for (let index = 0; index < hazardPositions.length; index += 1) {
      const position = hazardPositions[index];
      if (game.passedHazards.has(index) || previousProgress > position || game.progress < position) continue;

      const player = getPlayerPosition(position);
      const playerBounds = {
        x: player.x - player.width / 2,
        y: player.y - player.height * 0.68,
        width: player.width,
        height: player.height * 0.68
      };
      const obstacleX = trackX(position);
      const obstacleBounds = {
        x: obstacleX - 5,
        y: cableY(obstacleX) - 2,
        width: 10,
        height: 20
      };
      if (!rectanglesOverlap(playerBounds, obstacleBounds)) continue;

      game.passedHazards.add(index);
      if (getSpeedZone() === "red") {
        game.lives -= 1;
        game.score = Math.max(0, game.score - 75);
        game.speed = Math.max(25, game.speed * 0.68);
        setRideStatus(`Cable strike at support ${index + 1}. Slow down and steady the car.`, "danger");
        if (game.lives === 0) {
          finishGame(false);
          return;
        }
      } else {
        game.score += 100;
        setRideStatus(`Support ${index + 1} cleared safely. +100 points.`, "success");
      }
    }

    if (game.progress >= 1) {
      finishGame(true);
      return;
    }
    if (game.timeLeft <= 0) {
      finishGame(false);
      return;
    }
    updateRideUI();
  }

  function adjustSpeed(amount) {
    if (!game.active || game.paused || game.ended) return;
    game.speed = Math.max(0, Math.min(100, game.speed + amount));
    updateRideUI();
  }

  function setPaused(paused) {
    if (!game.active || game.ended || game.paused === paused) return;
    game.paused = paused;
    rideControls.heldDirection = 0;
    pressedKeys.clear();
    if (paused) {
      setRideOverlay({
        eyebrow: "RIDE PAUSED",
        title: "Catch your breath.",
        copy: "Your score and timer are safe. Resume when you’re ready."
      });
      resumeButton.focus();
    } else {
      rideOverlay.hidden = true;
      pauseButton.focus();
    }
  }

  function animate(timestamp) {
    if (!lastFrame) lastFrame = timestamp;
    const elapsed = Math.min((timestamp - lastFrame) / 1000, 0.05);
    lastFrame = timestamp;
    if (!reduceMotion.matches && !(game.active && (game.paused || game.ended))) time += elapsed;
    updateGame(elapsed);
    drawScene();
    animationFrame = window.requestAnimationFrame(animate);
  }

  function showRide() {
    Object.assign(game, {
      active: true,
      paused: false,
      ended: false,
      speed: 50,
      progress: 0,
      timeLeft: 130,
      score: 0,
      lives: 3,
      elapsed: 0,
      sway: 2,
      wheelRotation: 0,
      passedHazards: new Set()
    });
    rideControls.heldDirection = 0;
    pressedKeys.clear();
    instructionsScreen.hidden = true;
    menuScreen.hidden = true;
    rideScreen.hidden = false;
    rideOverlay.hidden = true;
    setRideStatus("Hold a steady speed through the marked cable supports.");
    updateRideUI();
    fastButton.focus();
  }

  function showMenu() {
    game.active = false;
    game.paused = false;
    rideControls.heldDirection = 0;
    pressedKeys.clear();
    rideOverlay.hidden = true;
    rideScreen.hidden = true;
    menuScreen.hidden = false;
    playButton.focus();
  }

  function bindSpeedButton(button, direction) {
    button.addEventListener("pointerdown", (event) => {
      if (!game.active || game.paused || game.ended) return;
      event.preventDefault();
      rideControls.heldDirection = direction;
      adjustSpeed(direction * 2);
      button.setPointerCapture?.(event.pointerId);
    });
    button.addEventListener("click", (event) => {
      if (event.detail === 0) adjustSpeed(direction * 2);
    });
  }

  playButton.addEventListener("click", showRide);
  instructionsPlay.addEventListener("click", showRide);
  backButton.addEventListener("click", showMenu);
  bindSpeedButton(fastButton, 1);
  bindSpeedButton(slowButton, -1);
  window.addEventListener("pointerup", () => { rideControls.heldDirection = 0; });
  window.addEventListener("pointercancel", () => { rideControls.heldDirection = 0; });
  window.addEventListener("blur", () => {
    rideControls.heldDirection = 0;
    pressedKeys.clear();
  });
  pauseButton.addEventListener("click", () => setPaused(true));
  resumeButton.addEventListener("click", () => setPaused(false));
  restartButton.addEventListener("click", showRide);
  overlayBackButton.addEventListener("click", showMenu);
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
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !instructionsScreen.hidden) {
      instructionsScreen.hidden = true;
      instructionsButton.focus();
      return;
    }
    if (!game.active || game.ended) return;
    if (event.code === "Space" || event.key === "Escape") {
      event.preventDefault();
      if (game.paused && event.key === "Escape") showMenu();
      else setPaused(!game.paused);
      return;
    }
    const directions = {
      ArrowUp: 1,
      ArrowRight: 1,
      ArrowDown: -1,
      ArrowLeft: -1
    };
    if (Object.prototype.hasOwnProperty.call(directions, event.key)) {
      event.preventDefault();
      if (!game.paused) {
        pressedKeys.add(event.key);
        if (!event.repeat) adjustSpeed(directions[event.key] * 2);
      }
    }
  });
  window.addEventListener("keyup", (event) => pressedKeys.delete(event.key));
  window.addEventListener("resize", resizeCanvas);
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", () => {
    lastFrame = 0;
  });

  resizeCanvas();
  animationFrame = window.requestAnimationFrame(animate);
  window.addEventListener("pagehide", () => window.cancelAnimationFrame(animationFrame), { once: true });
})();
