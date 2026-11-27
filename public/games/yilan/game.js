const SIZE = 20;
const CELL = 20;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreLabel = document.getElementById('score');
const startButton = document.getElementById('start');

const DIRECTIONS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
};

let snake;
let food;
let direction;
let nextDirection;
let timer;

function placeFood() {
  const free = [];
  for (let x = 0; x < SIZE; x += 1) {
    for (let y = 0; y < SIZE; y += 1) {
      if (!snake.some(([sx, sy]) => sx === x && sy === y)) free.push([x, y]);
    }
  }
  return free[Math.floor(Math.random() * free.length)];
}

function square([x, y], color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (food) square(food, '#ff5d73');
  snake.forEach((part, index) => square(part, index ? '#43c97a' : '#8dffb8'));
}

function end(message) {
  clearInterval(timer);
  timer = null;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  startButton.textContent = 'Tekrar oyna';
}

function step() {
  direction = nextDirection;
  const head = [snake[0][0] + direction[0], snake[0][1] + direction[1]];
  const eats = head[0] === food[0] && head[1] === food[1];
  const body = eats ? snake : snake.slice(0, -1);
  const outside = head.some((value) => value < 0 || value >= SIZE);
  if (outside || body.some(([x, y]) => x === head[0] && y === head[1])) return end('Oyun bitti');
  snake = [head, ...body];
  if (eats) {
    scoreLabel.textContent = snake.length - 3;
    food = placeFood();
  }
  draw();
  if (!food) end('Kazandın!');
}

function reset() {
  snake = [[5, 10], [4, 10], [3, 10]];
  direction = nextDirection = [1, 0];
  food = placeFood();
  scoreLabel.textContent = '0';
  draw();
}

function start() {
  clearInterval(timer);
  reset();
  timer = setInterval(step, 120);
  startButton.blur();
}

function turn(next) {
  const reverses = next[0] === -direction[0] && next[1] === -direction[1];
  if (!reverses) nextDirection = next;
}

document.addEventListener('keydown', (event) => {
  const next = DIRECTIONS[event.key];
  if (next) {
    event.preventDefault();
    turn(next);
  } else if (event.key === ' ' && !timer) {
    start();
  }
});

let touch;
canvas.addEventListener('pointerdown', (event) => { touch = [event.clientX, event.clientY]; });
canvas.addEventListener('pointerup', (event) => {
  if (!touch) return;
  const dx = event.clientX - touch[0];
  const dy = event.clientY - touch[1];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
  turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
});

startButton.addEventListener('click', start);
reset();
