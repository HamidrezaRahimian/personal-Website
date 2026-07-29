/**
 * Signal Runner
 * A lightweight canvas mini game built for Alex Rahimian's portfolio.
 */
(function () {
  "use strict";

  const canvas = document.querySelector('#signal-game');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const intro = document.querySelector('#game-intro');
  const startButton = document.querySelector('#game-start');
  const soundButton = document.querySelector('#game-sound');
  const scoreOutput = document.querySelector('#game-score');
  const packetOutput = document.querySelector('#game-packets');
  const bestOutput = document.querySelector('#game-best');
  const stateOutput = document.querySelector('#game-state');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORAGE_KEY = 'alex-signal-runner-best';

  let width = 960;
  let height = 480;
  let running = false;
  let gameOver = false;
  let soundEnabled = true;
  let animationFrame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let score = 0;
  let packetCount = 0;
  let spawnTimer = 0;
  let packetTimer = 0;
  let flash = 0;
  let audioContext;
  let bestScore = Number(localStorage.getItem(STORAGE_KEY) || 0);
  const keys = new Set();
  const hazards = [];
  const packets = [];
  const particles = [];
  const stars = [];
  const player = { x: 135, y: 240, radius: 17, targetY: 240, shield: 0 };

  for (let i = 0; i < 60; i += 1) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + .3,
      speed: Math.random() * 34 + 12
    });
  }

  const formatScore = value => Math.floor(value).toString().padStart(4, '0');

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(rect.height * pixelRatio));
    const scaleX = rect.width / width;
    const scaleY = rect.height / height;
    ctx.setTransform(pixelRatio * scaleX, 0, 0, pixelRatio * scaleY, 0, 0);
  }

  function updateInterface(message) {
    scoreOutput.textContent = formatScore(score);
    packetOutput.textContent = packetCount.toString().padStart(2, '0');
    bestOutput.textContent = formatScore(bestScore);
    if (message) stateOutput.textContent = message;
  }

  function tone(frequency, duration, type = 'sine', volume = .035) {
    if (!soundEnabled) return;
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  }

  function resetGame() {
    score = 0;
    packetCount = 0;
    elapsed = 0;
    spawnTimer = 500;
    packetTimer = 1400;
    flash = 0;
    hazards.length = 0;
    packets.length = 0;
    particles.length = 0;
    player.y = height / 2;
    player.targetY = height / 2;
    player.shield = 0;
    gameOver = false;
    updateInterface('Signal transmitting');
  }

  function startGame() {
    resetGame();
    running = true;
    intro.classList.add('is-hidden');
    canvas.focus({ preventScroll: true });
    previousTime = performance.now();
    cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(loop);
    tone(440, .12);
    setTimeout(() => tone(660, .16), 90);
  }

  function endGame() {
    running = false;
    gameOver = true;
    if (score > bestScore) {
      bestScore = Math.floor(score);
      localStorage.setItem(STORAGE_KEY, bestScore);
    }
    updateInterface('Connection lost');
    tone(150, .35, 'sawtooth', .05);
    intro.classList.remove('is-hidden');
    intro.classList.add('is-game-over');
    intro.querySelector('.game-kicker').textContent = 'Transmission interrupted';
    intro.querySelector('h3').textContent = `Score ${formatScore(score)}`;
    intro.querySelector('p:not(.game-kicker)').innerHTML =
      `You recovered <strong>${packetCount}</strong> data packet${packetCount === 1 ? '' : 's'}. Ready to reconnect?`;
    startButton.innerHTML = 'Try again <i class="bi bi-arrow-clockwise"></i>';
    bestOutput.textContent = formatScore(bestScore);
  }

  function spawnHazard() {
    const size = 24 + Math.random() * 30;
    hazards.push({
      x: width + size,
      y: 54 + Math.random() * (height - 108),
      radius: size / 2,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - .5) * 2.2
    });
  }

  function spawnPacket() {
    packets.push({
      x: width + 30,
      y: 48 + Math.random() * (height - 96),
      radius: 10,
      pulse: Math.random() * Math.PI * 2
    });
  }

  function burst(x, y, color, amount) {
    for (let i = 0; i < amount; i += 1) {
      particles.push({
        x, y,
        vx: (Math.random() - .5) * 180,
        vy: (Math.random() - .5) * 180,
        life: 1,
        color,
        size: Math.random() * 4 + 2
      });
    }
  }

  function intersects(item, padding = 0) {
    return Math.hypot(player.x - item.x, player.y - item.y) <
      player.radius + item.radius - padding;
  }

  function update(delta) {
    elapsed += delta;
    score += delta * .014;
    flash = Math.max(0, flash - delta * .003);
    player.shield = Math.max(0, player.shield - delta);

    const keyboardDirection = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) -
      (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
    if (keyboardDirection) player.targetY += keyboardDirection * delta * .34;
    player.targetY = Math.max(32, Math.min(height - 32, player.targetY));
    player.y += (player.targetY - player.y) * Math.min(1, delta * .012);

    const speed = Math.min(520, 245 + elapsed * .008);
    stars.forEach(star => {
      star.x -= star.speed * delta / 1000;
      if (star.x < -4) {
        star.x = width + 4;
        star.y = Math.random() * height;
      }
    });

    spawnTimer -= delta;
    if (spawnTimer <= 0) {
      spawnHazard();
      spawnTimer = Math.max(380, 1080 - elapsed * .012) + Math.random() * 360;
    }

    packetTimer -= delta;
    if (packetTimer <= 0) {
      spawnPacket();
      packetTimer = 1750 + Math.random() * 1100;
    }

    hazards.forEach(hazard => {
      hazard.x -= speed * delta / 1000;
      hazard.rotation += hazard.spin * delta / 1000;
    });
    packets.forEach(packet => {
      packet.x -= speed * .78 * delta / 1000;
      packet.pulse += delta * .006;
    });

    for (let i = packets.length - 1; i >= 0; i -= 1) {
      const packet = packets[i];
      if (intersects(packet, 2)) {
        packets.splice(i, 1);
        packetCount += 1;
        score += 125;
        player.shield = 700;
        burst(packet.x, packet.y, '#55e6ff', 14);
        tone(760, .09, 'sine', .045);
        setTimeout(() => tone(980, .1, 'sine', .03), 55);
      } else if (packet.x < -30) {
        packets.splice(i, 1);
      }
    }

    for (let i = hazards.length - 1; i >= 0; i -= 1) {
      const hazard = hazards[i];
      if (intersects(hazard, 4)) {
        if (player.shield > 0) {
          hazards.splice(i, 1);
          player.shield = 0;
          flash = .55;
          burst(hazard.x, hazard.y, '#149ddd', 18);
          tone(260, .12, 'square', .025);
        } else {
          burst(player.x, player.y, '#ff5573', 30);
          flash = 1;
          draw();
          endGame();
          return;
        }
      } else if (hazard.x < -70) {
        hazards.splice(i, 1);
      }
    }

    particles.forEach(particle => {
      particle.x += particle.vx * delta / 1000;
      particle.y += particle.vy * delta / 1000;
      particle.vx *= .985;
      particle.vy *= .985;
      particle.life -= delta * .0017;
    });
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      if (particles[i].life <= 0) particles.splice(i, 1);
    }
    updateInterface();
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(74, 188, 236, .07)';
    ctx.lineWidth = 1;
    const offset = (elapsed * .08) % 48;
    for (let x = -48; x < width + 48; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x - offset, 0);
      ctx.lineTo(x - offset, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    const glow = 15 + Math.sin(elapsed * .009) * 4;
    ctx.shadowBlur = glow;
    ctx.shadowColor = player.shield > 0 ? '#55e6ff' : '#149ddd';
    ctx.fillStyle = player.shield > 0 ? '#55e6ff' : '#149ddd';
    ctx.beginPath();
    ctx.moveTo(23, 0);
    ctx.lineTo(-13, -15);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-13, 15);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(85,230,255,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -7);
    ctx.lineTo(-46 - Math.random() * 12, -7);
    ctx.moveTo(-13, 7);
    ctx.lineTo(-36 - Math.random() * 16, 7);
    ctx.stroke();
    if (player.shield > 0) {
      ctx.strokeStyle = 'rgba(85,230,255,.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#030912');
    gradient.addColorStop(.55, '#071724');
    gradient.addColorStop(1, '#040b14');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    drawGrid();

    stars.forEach(star => {
      ctx.fillStyle = `rgba(119, 207, 244, ${.18 + star.size * .13})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    packets.forEach(packet => {
      ctx.save();
      ctx.translate(packet.x, packet.y);
      ctx.rotate(Math.PI / 4);
      ctx.shadowBlur = 16 + Math.sin(packet.pulse) * 5;
      ctx.shadowColor = '#55e6ff';
      ctx.fillStyle = '#55e6ff';
      ctx.fillRect(-8, -8, 16, 16);
      ctx.fillStyle = '#071724';
      ctx.fillRect(-3, -3, 6, 6);
      ctx.restore();
    });

    hazards.forEach(hazard => {
      ctx.save();
      ctx.translate(hazard.x, hazard.y);
      ctx.rotate(hazard.rotation);
      ctx.shadowBlur = 14;
      ctx.shadowColor = 'rgba(255,70,100,.6)';
      ctx.strokeStyle = '#ff496b';
      ctx.fillStyle = 'rgba(255,73,107,.15)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i += 1) {
        const angle = i / sides * Math.PI * 2;
        const radius = hazard.radius * (i % 2 ? .72 : 1);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-hazard.radius * .35, -hazard.radius * .35);
      ctx.lineTo(hazard.radius * .35, hazard.radius * .35);
      ctx.moveTo(hazard.radius * .35, -hazard.radius * .35);
      ctx.lineTo(-hazard.radius * .35, hazard.radius * .35);
      ctx.stroke();
      ctx.restore();
    });

    particles.forEach(particle => {
      ctx.globalAlpha = Math.max(0, particle.life);
      ctx.fillStyle = particle.color;
      ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
    });
    ctx.globalAlpha = 1;
    drawPlayer();

    if (flash > 0) {
      ctx.fillStyle = `rgba(85, 230, 255, ${flash * .12})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  function loop(time) {
    if (!running) return;
    const delta = Math.min(34, time - previousTime || 16);
    previousTime = time;
    update(reducedMotion ? Math.min(delta, 18) : delta);
    draw();
    if (running) animationFrame = requestAnimationFrame(loop);
  }

  function setPointerTarget(event) {
    const rect = canvas.getBoundingClientRect();
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;
    player.targetY = (clientY - rect.top) / rect.height * height;
  }

  startButton.addEventListener('click', startGame);
  canvas.addEventListener('pointerdown', event => {
    if (!running) {
      startGame();
      return;
    }
    setPointerTarget(event);
  });
  canvas.addEventListener('pointermove', event => {
    if (running && event.pointerType !== 'mouse' || (running && event.buttons)) setPointerTarget(event);
  });
  canvas.addEventListener('touchmove', event => {
    if (!running) return;
    event.preventDefault();
    setPointerTarget(event);
  }, { passive: false });

  document.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', ' ', 'w', 's'].includes(event.key) &&
      document.querySelector('#signal-runner:hover, #signal-runner:focus-within')) {
      event.preventDefault();
    }
    if (event.key === ' ' && !running &&
      document.querySelector('#signal-runner:hover, #signal-runner:focus-within')) {
      startGame();
    }
    keys.add(event.key);
  });
  document.addEventListener('keyup', event => keys.delete(event.key));

  soundButton.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute('aria-pressed', String(soundEnabled));
    soundButton.querySelector('i').className = soundEnabled ? 'bi bi-volume-up' : 'bi bi-volume-mute';
    soundButton.querySelector('span').textContent = soundEnabled ? 'Sound on' : 'Sound off';
    if (soundEnabled) tone(620, .1);
  });

  const visibilityObserver = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting && running) {
      running = false;
      cancelAnimationFrame(animationFrame);
      intro.classList.remove('is-hidden');
      intro.querySelector('.game-kicker').textContent = 'Transmission paused';
      intro.querySelector('h3').textContent = 'Continue when ready';
      intro.querySelector('p:not(.game-kicker)').textContent = 'The simulation paused while you explored another section.';
      startButton.innerHTML = 'Restart transmission <i class="bi bi-arrow-right"></i>';
      updateInterface('System paused');
    }
  }, { threshold: .08 });
  visibilityObserver.observe(canvas);

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  updateInterface();
  draw();
})();
