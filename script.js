import { zones, cars, views, graphicsLevels, fpsOptions, modes, ranks, currencies } from './src/data.js';
import { drawTrack, drawPlayer, drawObstacle, drawPowerup, drawSpark } from './src/render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const speedEl = document.getElementById('speed');
const distanceEl = document.getElementById('distance');
const zoneEl = document.getElementById('zone');
const shieldEl = document.getElementById('shield');
const statusEl = document.getElementById('status');
const carNameEl = document.getElementById('carName');
const carSpeedEl = document.getElementById('carSpeed');
const carGripEl = document.getElementById('carGrip');
const carFeelEl = document.getElementById('carFeel');
const carCategoryEl = document.getElementById('carCategory');
const carUltimateEl = document.getElementById('carUltimate');
const tuneEngineEl = document.getElementById('tuneEngine');
const tuneNitroEl = document.getElementById('tuneNitro');
const tuneHandlingEl = document.getElementById('tuneHandling');
const tuneStabilityEl = document.getElementById('tuneStability');
const tuneTopSpeedEl = document.getElementById('tuneTopSpeed');
const modeNameEl = document.getElementById('modeName');
const rankNameEl = document.getElementById('rankName');
const goldAmountEl = document.getElementById('goldAmount');
const gemsAmountEl = document.getElementById('gemsAmount');
const ticketsAmountEl = document.getElementById('ticketsAmount');
const clubCoinsAmountEl = document.getElementById('clubCoinsAmount');
const graphicsSelect = document.getElementById('graphicsSelect');
const fpsSelect = document.getElementById('fpsSelect');
const cameraDistanceSelect = document.getElementById('cameraDistanceSelect');
const cameraHeightSelect = document.getElementById('cameraHeightSelect');
const driftCamToggle = document.getElementById('driftCamToggle');
const dynamicCamToggle = document.getElementById('dynamicCamToggle');
const ultimateBtn = document.getElementById('ultimateBtn');
const nitroBtn = document.getElementById('nitroBtn');
const upgradeBtn = document.getElementById('upgradeBtn');
const mailBtn = document.getElementById('mailBtn');
const dailyRewardBtn = document.getElementById('dailyRewardBtn');
const tasksBtn = document.getElementById('tasksBtn');
const eventBtn = document.getElementById('eventBtn');
const clubRewardBtn = document.getElementById('clubRewardBtn');
const garageMenu = document.getElementById('garageMenu');
const shopMenu = document.getElementById('shopMenu');
const eventsMenu = document.getElementById('eventsMenu');
const rankedMenu = document.getElementById('rankedMenu');
const friendsMenu = document.getElementById('friendsMenu');
const clubMenu = document.getElementById('clubMenu');
const mailMenu = document.getElementById('mailMenu');
const missionsMenu = document.getElementById('missionsMenu');
const battlePassMenu = document.getElementById('battlePassMenu');
const leaderboardMenu = document.getElementById('leaderboardMenu');
const zoneBanner = document.getElementById('zoneBanner');
const startBtn = document.getElementById('startBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const cameraBtn = document.getElementById('cameraBtn');
const carBtn = document.getElementById('carBtn');
const mobileLeftBtn = document.getElementById('mobileLeftBtn');
const mobileRightBtn = document.getElementById('mobileRightBtn');
const mobileGasBtn = document.getElementById('mobileGasBtn');
const mobileStartBtn = document.getElementById('mobileStartBtn');
const mobileDriftBtn = document.getElementById('mobileDriftBtn');
const mobileBrakeBtn = document.getElementById('mobileBrakeBtn');
const mobileNitroBtn = document.getElementById('mobileNitroBtn');
const mobileUltimateBtn = document.getElementById('mobileUltimateBtn');

const width = canvas.width;
const height = canvas.height;
const roadMargin = 54;
const lanes = 4;
const roadWidth = width - roadMargin * 2;
const laneWidth = roadWidth / lanes;

const state = {
  obstacles: [],
  powerups: [],
  sparks: [],
  running: false,
  score: 0,
  distance: 0,
  speed: 1,
  shield: 0,
  zoneIndex: 0,
  frames: 0,
  spawnCooldown: 0,
  playerLane: 1,
  cameraIndex: 0,
  carIndex: 0,
  tuning: {
    engine: 1,
    nitro: 1,
    handling: 1,
    stability: 1,
    topSpeed: 1,
  },
  graphics: 'Yuqori',
  fps: 60,
  cameraDistance: 1.0,
  cameraHeight: 0.24,
  driftCamera: true,
  dynamicCamera: false,
  mode: 'Oddiy',
  rank: 'Bronza',
  currencies: { ...currencies },
  ultimateAvailable: true,
  ultimateActive: null,
  ultimateTimer: 0,
  nitroTimer: 0,
  speedBoost: 0,
  invulnerable: false,
  autoDrift: false,
  driftTimer: 0,
  lastMove: null,
  targetLane: 1,
  gasActive: false,
  brakeActive: false,
  frameCounter: 0,
  frameSkip: 0,
  countdownActive: false,
  countdownValue: 3,
  perfectStartReady: false,
  dailyActions: {
    mailOpened: false,
    rewardCollected: false,
    tasksViewed: false,
    eventsChecked: false,
    clubRewardsCollected: false,
  },
};

const player = {
  y: height - 216,
  x: getLaneX(1, cars[0].width),
};

function currentZone() {
  return zones[state.zoneIndex];
}

function currentCar() {
  return cars[state.carIndex];
}

function currentView() {
  return views[state.cameraIndex];
}

function getLaneX(lane, widthOverride = null) {
  const carWidth = widthOverride ?? currentCar().width;
  return roadMargin + lane * laneWidth + (laneWidth - carWidth) / 2;
}

let audioCtx = null;

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSound(type) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const config = {
    engine: { freq: 128, type: 'sawtooth', duration: 0.16, volume: 0.08 },
    drift: { freq: 260, type: 'triangle', duration: 0.12, volume: 0.1 },
    nitro: { freq: 420, type: 'square', duration: 0.18, volume: 0.12 },
    ultimate: { freq: 520, type: 'triangle', duration: 0.22, volume: 0.13 },
    impact: { freq: 100, type: 'sine', duration: 0.12, volume: 0.1 },
    start: { freq: 180, type: 'triangle', duration: 0.14, volume: 0.09 },
  }[type];
  if (!config) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = config.type;
  osc.frequency.value = config.freq;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(config.volume, now + 0.02);
  gain.gain.linearRampToValueAtTime(0, now + config.duration);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + config.duration + 0.02);
}

function setStatus(message) {
  statusEl.textContent = message;
}

function getMaxSpeed() {
  return currentCar().topSpeed + state.tuning.engine * 0.18 + state.tuning.topSpeed * 0.22;
}

function getEffectiveSpeed() {
  const engineSpeed = Math.min(getMaxSpeed(), Math.max(1, state.speed));
  return Math.min(getMaxSpeed() + 2.0, engineSpeed + state.speedBoost);
}

function updateCarPanel() {
  const car = currentCar();
  carNameEl.textContent = car.name;
  carSpeedEl.textContent = getMaxSpeed().toFixed(1);
  carGripEl.textContent = car.grip;
  carFeelEl.textContent = car.description;
  carCategoryEl.textContent = car.category;
  carUltimateEl.textContent = car.ultimateLabel;
}

function updateGaragePanel() {
  tuneEngineEl.textContent = state.tuning.engine;
  tuneNitroEl.textContent = state.tuning.nitro;
  tuneHandlingEl.textContent = state.tuning.handling;
  tuneStabilityEl.textContent = state.tuning.stability;
  tuneTopSpeedEl.textContent = state.tuning.topSpeed;
  modeNameEl.textContent = state.mode;
  rankNameEl.textContent = state.rank;
  goldAmountEl.textContent = state.currencies.gold;
  gemsAmountEl.textContent = state.currencies.gems;
  ticketsAmountEl.textContent = state.currencies.tickets;
  clubCoinsAmountEl.textContent = state.currencies.clubCoins;
}

function updateZone() {
  const index = Math.min(zones.length - 1, Math.floor(state.score / 2200));
  if (index !== state.zoneIndex) {
    state.zoneIndex = index;
    zoneBanner.textContent = `ZONA ${index + 1}: ${currentZone().name}`;
    setStatus(`${currentZone().name} hududiga kirilmoqda.`);
  }
  zoneEl.textContent = currentZone().name;
}

function updateHUD() {
  scoreEl.textContent = state.score.toString();
  speedEl.textContent = getEffectiveSpeed().toFixed(1);
  distanceEl.textContent = state.distance.toString();
  shieldEl.textContent = state.shield.toString();
  const hudSpeed = document.getElementById('hudSpeed');
  if (hudSpeed) hudSpeed.textContent = Math.max(0, Math.floor(getEffectiveSpeed() * 12));
}

function updateSpeed() {
  if (!state.running) return;

  if (state.gasActive) {
    state.speed = Math.min(getMaxSpeed(), state.speed + 0.08 + state.tuning.engine * 0.01);
  } else {
    state.speed = Math.max(1, state.speed - 0.028 - state.tuning.stability * 0.002);
  }

  if (state.brakeActive) {
    state.speed = Math.max(1, state.speed - 0.24);
  }

  if (state.nitroTimer > 0) {
    state.nitroTimer -= 1;
    if (state.nitroTimer === 0) {
      state.speedBoost = Math.max(0, state.speedBoost - 0.6);
      setStatus('Nitro tugadi.');
    }
  }

  state.speedBoost = Math.max(0, state.speedBoost - 0.008);
}

function updatePlayerPosition() {
  const targetX = getLaneX(state.targetLane, currentCar().width);
  const diff = targetX - player.x;
  player.x += diff * 0.22;
}

function updateDisplaySettings() {
  graphicsSelect.value = state.graphics;
  fpsSelect.value = state.fps.toString();
  cameraDistanceSelect.value = state.cameraDistance.toString();
  cameraHeightSelect.value = state.cameraHeight.toString();
  driftCamToggle.checked = state.driftCamera;
  dynamicCamToggle.checked = state.dynamicCamera;
}

function showCountdown(value) {
  const overlay = document.getElementById('countdownOverlay');
  const text = document.getElementById('countdownText');
  const perfect = document.getElementById('perfectText');
  overlay.style.opacity = '1';
  text.textContent = value > 0 ? value.toString() : 'BOR!';
  perfect.textContent = '';
  if (value === 0) {
    state.perfectStartReady = true;
    setTimeout(() => {
      state.perfectStartReady = false;
    }, 700);
  }
}

function hideCountdown() {
  const overlay = document.getElementById('countdownOverlay');
  overlay.style.opacity = '0';
}

function startRaceCountdown() {
  if (state.running || state.countdownActive) return;
  state.countdownActive = true;
  state.countdownValue = 3;
  setStatus('Tayyor... mukammal start uchun vaqtingni saqlang!');
  showCountdown(state.countdownValue);

  const interval = setInterval(() => {
    state.countdownValue -= 1;
    showCountdown(state.countdownValue);
    if (state.countdownValue < 0) {
      clearInterval(interval);
      state.countdownActive = false;
      hideCountdown();
      state.running = true;
      state.score = 0;
      state.distance = 0;
      state.frames = 0;
      state.spawnCooldown = 0;
      state.ultimateAvailable = true;
      state.ultimateActive = null;
      state.nitroTimer = 0;
      state.speedBoost = 0;
      state.invulnerable = false;
      state.autoDrift = false;
      state.driftTimer = 0;
      state.gasActive = false;
      state.brakeActive = false;
      state.playerLane = 1;
      state.targetLane = 1;
      state.frameCounter = 0;
      state.frameSkip = Math.max(0, Math.floor(60 / state.fps) - 1);
      state.perfectStartReady = true;
      player.x = getLaneX(state.targetLane, currentCar().width);
      initAudio();
      playSound('start');
      setStatus('BOR! Harakatlanish uchun ←/→, tezlik uchun GAZ, tezlashish uchun NITRO.');
      cancelAnimationFrame(state.animationId);
      state.animationId = requestAnimationFrame(gameLoop);
    }
  }, 900);
}

function applyPerfectStart() {
  if (!state.perfectStartReady) return;
  state.perfectStartReady = false;
  state.speedBoost += 1.4;
  setStatus('Mukammal start! Tezlik oshdi.');
  const perfect = document.getElementById('perfectText');
  perfect.textContent = 'Mukammal start!';
  setTimeout(() => {
    perfect.textContent = '';
  }, 1200);
}

function dailyActionResult(action) {
  state.dailyActions[action] = true;
  switch (action) {
    case 'mailOpened':
      setStatus('Pochta ochildi.');
      break;
    case 'rewardCollected':
      setStatus('Kunlik sovrin olindi.');
      break;
    case 'tasksViewed':
      setStatus('Vazifalar ko‘rildi.');
      break;
    case 'eventsChecked':
      setStatus('Tadbirlar tekshirildi.');
      break;
    case 'clubRewardsCollected':
      setStatus('Klub sovrinlari olindi.');
      break;
    default:
      setStatus('Kunlik harakat bajarildi.');
  }
}

function handleMenuAction(label) {
  setStatus(`${label} ochilmoqda...`);
}

function resetGame() {
  state.obstacles = [];
  state.powerups = [];
  state.sparks = [];
  state.running = false;
  state.score = 0;
  state.distance = 0;
  state.speed = 1;
  state.shield = 0;
  state.zoneIndex = 0;
  state.frames = 0;
  state.spawnCooldown = 0;
  state.playerLane = 1;
  state.targetLane = 1;
  state.ultimateAvailable = true;
  state.ultimateActive = null;
  state.ultimateTimer = 0;
  state.nitroTimer = 0;
  state.speedBoost = 0;
  state.invulnerable = false;
  state.autoDrift = false;
  state.driftTimer = 0;
  state.gasActive = false;
  state.brakeActive = false;
  state.frameCounter = 0;
  state.frameSkip = Math.max(0, Math.floor(60 / state.fps) - 1);
  state.countdownActive = false;
  state.countdownValue = 3;
  state.perfectStartReady = false;
  player.x = getLaneX(1, currentCar().width);
  state.targetLane = 1;
  zoneBanner.textContent = `ZONA 1: ${currentZone().name}`;
  setStatus('Boshlash tugmasini bosing, so‘ng ←/→ yoki NITRO ni foydalaning.');
    startBtn.textContent = 'Boshlash';
}

function spawnObstacle() {
  const lane = Math.floor(Math.random() * lanes);
  const type = Math.random() < 0.15 ? 'oil' : Math.random() < 0.45 ? 'cone' : 'barrier';
  const widthFactor = type === 'barrier' ? 96 : type === 'cone' ? 48 : 62;
  const heightFactor = type === 'barrier' ? 96 : 60;
  const color = type === 'oil' ? '#1f1f1f' : type === 'cone' ? '#ff7241' : '#ff4f71';
  state.obstacles.push({
    lane,
    x: getLaneX(lane, widthFactor) + (currentCar().width - widthFactor) / 2,
    y: -heightFactor - 64,
    width: widthFactor,
    height: heightFactor,
    color,
    type,
  });
}

function spawnPowerup() {
  const lane = Math.floor(Math.random() * lanes);
  const type = Math.random() < 0.5 ? 'shield' : 'boost';
  state.powerups.push({
    lane,
    x: getLaneX(lane, 48) + 10,
    y: -88,
    size: 48,
    type,
    label: type === 'shield' ? 'S' : 'B',
    color: type === 'shield' ? '#72f0ff' : '#ffd15a',
  });
}

function updateObjects() {
  const movement = 1.1 + getEffectiveSpeed() * 0.92;
  state.obstacles.forEach(obstacle => { obstacle.y += movement; });
  state.obstacles = state.obstacles.filter(obstacle => obstacle.y < height + 140);
  state.powerups.forEach(powerup => { powerup.y += movement; });
  state.powerups = state.powerups.filter(powerup => powerup.y < height + 120);
  if (state.spawnCooldown <= 0) {
    if (Math.random() < 0.35) spawnPowerup();
    else spawnObstacle();
    state.spawnCooldown = Math.max(18, 62 - getEffectiveSpeed() * 3.4);
  }
  state.spawnCooldown -= 1;
}

function updateSparks() {
  state.sparks.forEach(spark => {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.alpha -= 0.02;
  });
  state.sparks = state.sparks.filter(spark => spark.alpha > 0);
}

function createImpact(x, y) {
  for (let i = 0; i < 12; i += 1) {
    state.sparks.push({
      x,
      y,
      size: 4 + Math.random() * 5,
      alpha: 0.8,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
    });
  }
}

function activateUltimate() {
  if (!state.running) {
    setStatus('Ultimate uchun poygani boshlang.');
    return;
  }
  if (!state.ultimateAvailable) {
    setStatus('Ultimate allaqachon ishlatildi.');
    return;
  }
  initAudio();
  playSound('ultimate');
  const ability = currentCar().ultimate;
  state.ultimateAvailable = false;
  state.ultimateActive = ability;
  state.ultimateTimer = 220;
  state.speedBoost = 0;
  state.invulnerable = false;
  state.autoDrift = false;
  state.jumping = false;

  switch (ability) {
    case 'wallPass':
      state.invulnerable = true;
      setStatus('Ultimate: Devor orqali o‘tish aktiv. Qisqa muddatda zarba yo‘q.');
      break;
    case 'infiniteNitro':
      state.speedBoost = 1.6;
      setStatus('Ultimate: Cheksiz Nitro yoqildi!');
      break;
    case 'speedBurst':
      state.speedBoost = 1.2;
      state.jumping = true;
      setStatus('Ultimate: Tezlik portlashi + havo sakrashi!');
      break;
    case 'autoDrift':
      state.autoDrift = true;
      setStatus('Ultimate: Avtomatik drift yoqildi. Burilish oson!');
      break;
    case 'jumpPass':
      state.invulnerable = true;
      state.jumping = true;
      setStatus('Ultimate: Sakrash rejimi, to‘siqlar e’tiborga olinmaydi!');
      break;
    case 'shieldBoost':
      state.shield = Math.min(3, state.shield + 2);
      state.ultimateActive = null;
      setStatus('Ultimate: Shild kuchaytirildi!');
      break;
    default:
      setStatus('Ultimate tayyor, ammo qobiliyat belgilanmagan.');
  }
}

function updateUltimateState() {
  if (!state.ultimateActive) return;
  state.ultimateTimer -= 1;
  if (state.ultimateTimer <= 0) {
    state.ultimateActive = null;
    state.speedBoost = 0;
    state.invulnerable = false;
    state.autoDrift = false;
    setStatus('Ultimate tugadi.');
  }
}

function handleCollisions() {
  const car = currentCar();
  const playerRect = {
    x: player.x,
    y: player.y,
    width: car.width,
    height: car.height,
  };

  for (let i = state.powerups.length - 1; i >= 0; i -= 1) {
    const powerup = state.powerups[i];
    const powerRect = { x: powerup.x, y: powerup.y, width: powerup.size, height: powerup.size };
    if (
      playerRect.x < powerRect.x + powerRect.width &&
      playerRect.x + playerRect.width > powerRect.x &&
      playerRect.y < powerRect.y + powerRect.height &&
      playerRect.y + playerRect.height > powerRect.y
    ) {
      if (powerup.type === 'shield') state.shield = Math.min(3, state.shield + 1);
      if (powerup.type === 'boost') state.speedBoost = Math.min(1.2, state.speedBoost + 0.4);
      state.powerups.splice(i, 1);
      setStatus(powerup.type === 'shield' ? 'Shild olindi!' : 'Boost qo‘lga kiritildi!');
    }
  }

  for (let i = 0; i < state.obstacles.length; i += 1) {
    const obstacle = state.obstacles[i];
    const obstacleRect = { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
    if (
      playerRect.x < obstacleRect.x + obstacleRect.width &&
      playerRect.x + playerRect.width > obstacleRect.x &&
      playerRect.y < obstacleRect.y + obstacleRect.height &&
      playerRect.y + playerRect.height > obstacleRect.y
    ) {
      if (state.invulnerable || state.ultimateActive === 'wallPass') {
        state.obstacles.splice(i, 1);
        continue;
      }
      initAudio();
      playSound('impact');
      createImpact(playerRect.x + playerRect.width / 2, playerRect.y + playerRect.height / 2);
      if (state.shield > 0) {
        state.shield -= 1;
        state.score += 30;
        state.obstacles.splice(i, 1);
        setStatus('Shild zarbani to‘sdi!');
        return false;
      }
      return true;
    }
  }

  return false;
}

function render() {
  drawTrack(ctx, width, height, currentView(), currentZone(), state);
  drawPlayer(ctx, width, height, currentView(), currentCar(), state, getLaneX, player.y);
  if (state.autoDrift) {
    for (let i = 0; i < 2; i += 1) {
      state.sparks.push({
        x: getLaneX(state.playerLane, currentCar().width) + currentCar().width / 2 + (Math.random() - 0.5) * 20,
        y: player.y + currentCar().height - 10 + Math.random() * 6,
        size: 4 + Math.random() * 3,
        alpha: 0.7,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 2 + 1,
      });
    }
  }
  if (state.jumping) {
    state.sparks.push({
      x: getLaneX(state.playerLane, currentCar().width) + currentCar().width / 2 + (Math.random() - 0.5) * 30,
      y: player.y - 10,
      size: 6 + Math.random() * 4,
      alpha: 0.8,
      vx: (Math.random() - 0.5) * 3,
      vy: -Math.random() * 1.6,
    });
  }
  updateObjects();
  updateSparks();
  state.obstacles.forEach(obstacle => drawObstacle(ctx, obstacle));
  state.powerups.forEach(powerup => drawPowerup(ctx, powerup));
  state.sparks.forEach(spark => drawSpark(ctx, spark));
}

function updateDriftState() {
  if (state.driftTimer > 0) {
    state.driftTimer -= 1;
    if (state.driftTimer <= 0) {
      state.autoDrift = false;
      setStatus('Drift tugadi.');
    }
  }
}

function gameLoop() {
  if (state.frameCounter < state.frameSkip) {
    state.frameCounter += 1;
    state.animationId = requestAnimationFrame(gameLoop);
    return;
  }
  state.frameCounter = 0;

  updateZone();
  updateSpeed();
  updatePlayerPosition();
  render();
  updateUltimateState();
  updateDriftState();
  if (handleCollisions()) {
    state.running = false;
    zoneBanner.textContent = 'O‘YIN TUGADI';
    setStatus('Yana urinib ko‘rish uchun START ni bosing.');
    startBtn.textContent = 'Qayta';
    return;
  }

  state.frames += 1;
  state.distance += Math.max(1, Math.floor(getEffectiveSpeed() * 0.34));
  state.score += Math.floor(0.6 + getEffectiveSpeed() * 0.36);
  if (state.frames % 240 === 0 && state.speed < getMaxSpeed()) state.speed = Math.min(getMaxSpeed(), state.speed + 0.08);
  updateHUD();
  state.animationId = requestAnimationFrame(gameLoop);
}

function switchView() {
  state.cameraIndex = (state.cameraIndex + 1) % views.length;
  cameraBtn.textContent = `Kamera: ${currentView() === 'third' ? '3-chi' : '1-chi'}`;
  setStatus(`Kamera ${currentView() === 'third' ? '3-chi shaxs' : '1-chi shaxs'}ga o‘zgartirildi.`);
}

function switchCar() {
  state.carIndex = (state.carIndex + 1) % cars.length;
  carBtn.textContent = `Mashina: ${currentCar().name}`;
  updateCarPanel();
  updateGaragePanel();
  setStatus(`${currentCar().name} tanlandi`);
}

function upgradeTuning() {
  if (state.tuning.engine >= 6) {
    setStatus('Garaj maksimal darajada.');
    return;
  }
  state.tuning.engine += 1;
  state.tuning.nitro += 1;
  state.tuning.handling += 1;
  state.tuning.stability += 1;
  state.tuning.topSpeed += 1;
  setStatus('Garaj yangilandi! Mashina kuchaytirildi.');
  updateCarPanel();
  updateGaragePanel();
}

function moveLeft() {
  state.playerLane = Math.max(0, state.playerLane - 1);
  state.targetLane = state.playerLane;
  state.lastMove = 'left';
}

function moveRight() {
  state.playerLane = Math.min(lanes - 1, state.playerLane + 1);
  state.targetLane = state.playerLane;
  state.lastMove = 'right';
}

function handleKey(event) {
  if (!state.running && event.key === 'Enter') {
    startRaceCountdown();
    return;
  }
  if (!state.running) return;
  if (event.key === 'ArrowLeft') moveLeft();
  if (event.key === 'ArrowRight') moveRight();
  if (event.key === 'ArrowUp') {
    state.gasActive = true;
    applyPerfectStart();
  }
  if (event.key === 'ArrowDown') {
    state.brakeActive = true;
  }
  if (event.key.toLowerCase() === 'n') {
    activateNitro();
    applyPerfectStart();
  }
  if (event.key.toLowerCase() === 'u') activateUltimate();
}

document.addEventListener('keydown', handleKey);
document.addEventListener('keyup', event => {
  if (event.key === 'ArrowUp') state.gasActive = false;
  if (event.key === 'ArrowDown') state.brakeActive = false;
});
leftBtn.addEventListener('click', () => { if (state.running) moveLeft(); });
rightBtn.addEventListener('click', () => { if (state.running) moveRight(); });
mobileLeftBtn.addEventListener('pointerdown', () => { if (state.running) moveLeft(); });
mobileLeftBtn.addEventListener('touchstart', event => { event.preventDefault(); if (state.running) moveLeft(); });
mobileRightBtn.addEventListener('pointerdown', () => { if (state.running) moveRight(); });
mobileRightBtn.addEventListener('touchstart', event => { event.preventDefault(); if (state.running) moveRight(); });
mobileDriftBtn.addEventListener('pointerdown', () => {
  if (!state.running) {
    setStatus('Drift uchun poygani boshlang.');
    return;
  }
  initAudio();
  playSound('drift');
  state.autoDrift = true;
  state.driftTimer = 100;
  state.speedBoost = Math.min(2.0, state.speedBoost + 0.28);
  setStatus('Drift yoqildi.');
});
mobileDriftBtn.addEventListener('touchstart', event => { event.preventDefault(); if (!state.running) { setStatus('Drift uchun poygani boshlang.'); return; } initAudio(); playSound('drift'); state.autoDrift = true; state.driftTimer = 100; state.speedBoost = Math.min(2.0, state.speedBoost + 0.28); setStatus('Drift yoqildi.'); });
mobileNitroBtn.addEventListener('pointerdown', activateNitro);
mobileNitroBtn.addEventListener('click', activateNitro);
mobileNitroBtn.addEventListener('touchstart', event => { event.preventDefault(); activateNitro(); });
mobileUltimateBtn.addEventListener('pointerdown', activateUltimate);
mobileUltimateBtn.addEventListener('click', activateUltimate);
mobileUltimateBtn.addEventListener('touchstart', event => { event.preventDefault(); activateUltimate(); });
mobileGasBtn.addEventListener('pointerdown', () => {
  if (!state.running) {
    setStatus('Tezlashish uchun poygani boshlang.');
    return;
  }
  initAudio();
  playSound('engine');
  state.gasActive = true;
  state.speedBoost = Math.min(2.2, state.speedBoost + 0.12);
  setStatus('Gaz bosildi.');
});
mobileGasBtn.addEventListener('pointerup', () => { state.gasActive = false; });
mobileGasBtn.addEventListener('pointerleave', () => { state.gasActive = false; });
mobileGasBtn.addEventListener('touchstart', event => {
  event.preventDefault();
  if (!state.running) {
    setStatus('Tezlashish uchun poygani boshlang.');
    return;
  }
  initAudio();
  playSound('engine');
  state.gasActive = true;
  state.speedBoost = Math.min(2.2, state.speedBoost + 0.12);
  setStatus('Gaz bosildi.');
});
mobileGasBtn.addEventListener('touchend', () => { state.gasActive = false; });
mobileStartBtn.addEventListener('pointerdown', () => {
  if (state.running) {
    resetGame();
  } else {
    startRaceCountdown();
  }
});
mobileStartBtn.addEventListener('click', () => {
  if (state.running) {
    resetGame();
  } else {
    startRaceCountdown();
  }
});
mobileStartBtn.addEventListener('touchstart', event => { event.preventDefault(); if (state.running) { resetGame(); } else { startRaceCountdown(); } });
mobileBrakeBtn.addEventListener('pointerdown', () => {
  if (!state.running) {
    setStatus('Tormozlash uchun poygani boshlang.');
    return;
  }
  state.brakeActive = true;
  setStatus('Tormoz bosildi.');
});
mobileBrakeBtn.addEventListener('pointerup', () => { state.brakeActive = false; });
mobileBrakeBtn.addEventListener('pointerleave', () => { state.brakeActive = false; });
mobileBrakeBtn.addEventListener('touchstart', event => {
  event.preventDefault();
  if (!state.running) {
    setStatus('Tormozlash uchun poygani boshlang.');
    return;
  }
  state.brakeActive = true;
  setStatus('Tormoz bosildi.');
});
mobileBrakeBtn.addEventListener('touchend', () => { state.brakeActive = false; });
nitroBtn.addEventListener('click', activateNitro);
ultimateBtn.addEventListener('click', activateUltimate);
startBtn.addEventListener('click', () => {
  if (state.running) {
    resetGame();
  } else {
    startRaceCountdown();
  }
});
cameraBtn.addEventListener('click', switchView);
carBtn.addEventListener('click', switchCar);
upgradeBtn.addEventListener('click', upgradeTuning);
mailBtn.addEventListener('click', () => dailyActionResult('mailOpened'));
dailyRewardBtn.addEventListener('click', () => dailyActionResult('rewardCollected'));
tasksBtn.addEventListener('click', () => dailyActionResult('tasksViewed'));
eventBtn.addEventListener('click', () => dailyActionResult('eventsChecked'));
clubRewardBtn.addEventListener('click', () => dailyActionResult('clubRewardsCollected'));
garageMenu.addEventListener('click', () => handleMenuAction('Garaj'));
shopMenu.addEventListener('click', () => handleMenuAction('Do\'kon'));
eventsMenu.addEventListener('click', () => handleMenuAction('Tadbirlar'));
rankedMenu.addEventListener('click', () => handleMenuAction('Reyting'));
friendsMenu.addEventListener('click', () => handleMenuAction('Do\'stlar'));
clubMenu.addEventListener('click', () => handleMenuAction('Klub'));
mailMenu.addEventListener('click', () => handleMenuAction('Pochta'));
missionsMenu.addEventListener('click', () => handleMenuAction('Vazifalar'));
battlePassMenu.addEventListener('click', () => handleMenuAction('Battle Pass'));
leaderboardMenu.addEventListener('click', () => handleMenuAction('Liderlar'));
graphicsSelect.addEventListener('change', event => {
  state.graphics = event.target.value;
  setStatus(`Grafika: ${state.graphics}`);
});
fpsSelect.addEventListener('change', event => {
  state.fps = parseInt(event.target.value, 10);
  state.frameSkip = Math.max(0, Math.floor(60 / state.fps) - 1);
  setStatus(`FPS limiti ${state.fps} ga o‘rnatildi.`);
});
cameraDistanceSelect.addEventListener('change', event => {
  state.cameraDistance = parseFloat(event.target.value);
  setStatus(`Kamera masofasi yangilandi.`);
});
cameraHeightSelect.addEventListener('change', event => {
  state.cameraHeight = parseFloat(event.target.value);
  setStatus(`Kamera balandligi yangilandi.`);
});
driftCamToggle.addEventListener('change', event => {
  state.driftCamera = event.target.checked;
  setStatus(`Drift kamera ${state.driftCamera ? 'yoqildi' : 'o‘chirildi'}.`);
});
dynamicCamToggle.addEventListener('change', event => {
  state.dynamicCamera = event.target.checked;
  setStatus(`Dinamik kamera ${state.dynamicCamera ? 'yoqildi' : 'o‘chirildi'}.`);
});

function activateNitro() {
  if (!state.running) {
    setStatus('Nitro ishlashi uchun poyga boshlangan bo‘lishi kerak.');
    return;
  }
  if (state.nitroTimer > 0) {
    setStatus('Nitro allaqachon yoqilgan.');
    return;
  }
  state.speedBoost = Math.min(3.2, state.speedBoost + 1.4 + state.tuning.nitro * 0.1);
  state.nitroTimer = 120;
  initAudio();
  playSound('nitro');
  setStatus('Nitro portladi!');
  applyPerfectStart();
}

cameraBtn.textContent = 'Kamera: 3-chi';
carBtn.textContent = `Mashina: ${currentCar().name}`;
zoneBanner.textContent = 'START tugmasini bosing, so‘ng ← va → bilan o‘ynang';
setStatus('Tayyor — poygadan oldin mashina va kamera rejimini tanlang.');
updateHUD();
updateCarPanel();
updateGaragePanel();
updateDisplaySettings();
