export function drawTrack(ctx, width, height, view, zone, state) {
  if (view === 'third') drawRoadThird(ctx, width, height, zone, state);
  else drawRoadFirst(ctx, width, height, zone, state);
}

function drawRoadThird(ctx, width, height, zone, state) {
  ctx.fillStyle = zone.color;
  ctx.fillRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#090b1e');
  gradient.addColorStop(1, '#07080f');
  ctx.fillStyle = gradient;
  ctx.fillRect(54, 0, width - 108, height);
  ctx.fillStyle = zone.border;
  ctx.fillRect(42, 0, 12, height);
  ctx.fillRect(width - 54, 0, 12, height);
  ctx.fillStyle = zone.lane;
  for (let lane = 1; lane < 4; lane += 1) {
    const x = 54 + lane * ((width - 108) / 4) - 6;
    for (let y = -120 + (state.frames * 12) % 96; y < height; y += 96) {
      ctx.fillRect(x, y, 12, 56);
    }
  }
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#4a8aff';
  for (let i = 0; i < 6; i += 1) {
    const x = 54 + i * 96;
    ctx.fillRect(x, 0, 6, height);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = zone.sign;
  ctx.font = 'bold 26px Inter';
  ctx.fillText(zone.name.toUpperCase(), 64, 46);
}

function drawRoadFirst(ctx, width, height, zone, state) {
  ctx.fillStyle = zone.color;
  ctx.fillRect(0, 0, width, height);
  const backgroundGradient = ctx.createLinearGradient(0, 0, 0, height);
  backgroundGradient.addColorStop(0, '#0a0f22');
  backgroundGradient.addColorStop(1, '#090b16');
  ctx.fillStyle = backgroundGradient;
  ctx.fillRect(0, 0, width, height);
  const base = height * 0.24;
  const roadTopLeft = width * 0.32;
  const roadTopRight = width * 0.68;
  const roadBottomLeft = 54;
  const roadBottomRight = width - 54;
  const roadGradient = ctx.createLinearGradient(0, base, 0, height);
  roadGradient.addColorStop(0, '#11172f');
  roadGradient.addColorStop(1, '#080b16');
  ctx.fillStyle = roadGradient;
  ctx.beginPath();
  ctx.moveTo(roadTopLeft, base);
  ctx.lineTo(roadBottomLeft, height);
  ctx.lineTo(roadBottomRight, height);
  ctx.lineTo(roadTopRight, base);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = zone.border;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(roadTopLeft, base);
  ctx.lineTo(roadBottomLeft, height);
  ctx.moveTo(roadTopRight, base);
  ctx.lineTo(roadBottomRight, height);
  ctx.stroke();
  ctx.strokeStyle = '#24355f';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(roadTopLeft + 18, base + 4);
  ctx.lineTo(roadBottomLeft + 20, height);
  ctx.moveTo(roadTopRight - 18, base + 4);
  ctx.lineTo(roadBottomRight - 20, height);
  ctx.stroke();
  ctx.fillStyle = '#101c41';
  ctx.globalAlpha = 0.2;
  for (let i = 1; i < 5; i += 1) {
    const progress = i / 5;
    const x1 = roadTopLeft + progress * (roadBottomLeft - roadTopLeft);
    const x2 = roadTopRight + progress * (roadBottomRight - roadTopRight);
    const y = base + progress * (height - base);
    ctx.fillRect(x1 - 4, y - 14, 8, 28);
    ctx.fillRect(x2 - 4, y - 14, 8, 28);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#6f9cff';
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i += 1) {
    const progress = i / 7;
    const y = base + progress * (height - base);
    const left = roadTopLeft + progress * (roadBottomLeft - roadTopLeft);
    const right = roadTopRight + progress * (roadBottomRight - roadTopRight);
    const center = (left + right) / 2;
    const lineW = 6 + progress * 6;
    ctx.beginPath();
    ctx.moveTo(center - lineW / 2, y);
    ctx.lineTo(center + lineW / 2, y);
    ctx.stroke();
  }
  ctx.fillStyle = zone.sign;
  ctx.font = 'bold 28px Inter';
  ctx.fillText('FIRST PERSON', 64, 42);
}

export function drawPlayer(ctx, width, height, view, car, state, laneFn, playerY) {
  if (view === 'first') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(0, height - 130, width, 130);
    ctx.fillStyle = '#0a2746';
    ctx.strokeStyle = '#68d8ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(width / 2, height - 60, 90, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b8f3ff';
    ctx.font = 'bold 18px Inter';
    ctx.fillText('SPEED', width / 2 - 90, height - 55);
    ctx.fillText(`${state.speed.toFixed(1)}x`, width / 2 + 50, height - 55);
    return;
  }
  const x = laneFn(state.playerLane, car.width);
  ctx.shadowColor = 'rgba(48, 220, 255, 0.45)';
  ctx.shadowBlur = 20;
  ctx.fillStyle = car.color;
  ctx.fillRect(x, playerY, car.width, car.height);
  ctx.shadowBlur = 0;
  ctx.fillStyle = car.body;
  ctx.fillRect(x + 14, playerY + 18, car.width - 28, car.height - 72);
  ctx.fillStyle = car.detail;
  ctx.fillRect(x + 18, playerY + 26, 14, 26);
  ctx.fillRect(x + car.width - 32, playerY + 26, 14, 26);
  ctx.fillRect(x + 12, playerY + car.height - 34, car.width - 24, 12);
}

export function drawObstacle(ctx, obstacle) {
  ctx.fillStyle = obstacle.color;
  ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(obstacle.x + 4, obstacle.y + 4, obstacle.width - 8, obstacle.height - 8);
}

export function drawPowerup(ctx, powerup) {
  ctx.fillStyle = powerup.color;
  ctx.beginPath();
  ctx.arc(powerup.x + powerup.size / 2, powerup.y + powerup.size / 2, powerup.size / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#061825';
  ctx.font = 'bold 22px Inter';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(powerup.label, powerup.x + powerup.size / 2, powerup.y + powerup.size / 2);
}

export function drawSpark(ctx, spark) {
  ctx.fillStyle = `rgba(255, 255, 255, ${spark.alpha})`;
  ctx.fillRect(spark.x, spark.y, spark.size, spark.size);
}
