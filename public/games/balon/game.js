const DURATION = 30;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreLabel = document.getElementById('score');
const timeLabel = document.getElementById('time');
const startButton = document.getElementById('start');

let balloons = [];
let score = 0;
let endsAt = 0;
let last = 0;
let spawnIn = 0;

const newBalloon = () => {
  const radius = 22 + Math.random() * 18;
  return {
    x: radius + Math.random() * (canvas.width - radius * 2),
    y: canvas.height + radius,
    radius,
    speed: 90 + Math.random() * 130,
    color: `hsl(${Math.random() * 360} 80% 60%)`,
  };
};

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const { x, y, radius, color } of balloons) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 0.85, radius, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b3aad6';
    ctx.beginPath();
    ctx.moveTo(x, y + radius);
    ctx.lineTo(x, y + radius + 18);
    ctx.stroke();
  }
}

function frame(now) {
  if (!endsAt) return;
  const delta = Math.min((now - last) / 1000, 0.05);
  last = now;
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000));
  timeLabel.textContent = left;

  spawnIn -= delta;
  if (spawnIn <= 0) {
    balloons.push(newBalloon());
    spawnIn = 0.45;
  }
  balloons.forEach((balloon) => { balloon.y -= balloon.speed * delta; });
  balloons = balloons.filter((balloon) => balloon.y + balloon.radius > 0);
  draw();

  if (left === 0) {
    endsAt = 0;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(`Süre doldu! Skor: ${score}`, canvas.width / 2, canvas.height / 2);
    startButton.hidden = false;
    startButton.textContent = 'Tekrar oyna';
    return;
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointerdown', (event) => {
  if (!endsAt) return;
  // The canvas is scaled to fit, so map the click back to canvas pixels.
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * canvas.width;
  const y = ((event.clientY - box.top) / box.height) * canvas.height;
  const index = balloons.findLastIndex((b) => Math.hypot(b.x - x, b.y - y) <= b.radius);
  if (index < 0) return;
  balloons.splice(index, 1);
  score += 1;
  scoreLabel.textContent = score;
});

startButton.addEventListener('click', () => {
  balloons = [];
  score = 0;
  spawnIn = 0;
  scoreLabel.textContent = '0';
  last = performance.now();
  endsAt = last + DURATION * 1000;
  startButton.hidden = true;
  requestAnimationFrame(frame);
});
