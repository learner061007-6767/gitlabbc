const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const playerScoreElement = document.getElementById("playerScore");
const computerScoreElement = document.getElementById("computerScore");

const paddleWidth = 14;
const paddleHeight = 100;
const paddleInset = 25;

const player = { x: paddleInset, y: 200, width: paddleWidth, height: paddleHeight, score: 0 };
const computer = { x: canvas.width - paddleInset - paddleWidth, y: 200, width: paddleWidth, height: paddleHeight, score: 0 };
const ball = { x: canvas.width / 2, y: canvas.height / 2, radius: 9, velocityX: 5, velocityY: 4 };

const keys = { ArrowUp: false, ArrowDown: false };

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function resetBall(direction = 1) {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.velocityX = 5 * direction;
  ball.velocityY = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 2);
}

function drawRect(x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#f8fafc";
  ctx.fill();
  ctx.closePath();
}

function drawCourt() {
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
}

function paddleCollision(paddle) {
  return ball.x - ball.radius < paddle.x + paddle.width &&
    ball.x + ball.radius > paddle.x &&
    ball.y + ball.radius > paddle.y &&
    ball.y - ball.radius < paddle.y + paddle.height;
}

function hitPaddle(paddle, isPlayer) {
  const relativeHit = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2);
  const speed = Math.min(Math.abs(ball.velocityX) * 1.08 + 0.5, 12);
  ball.velocityX = isPlayer ? speed : -speed;
  ball.velocityY = relativeHit * 6;

  if (isPlayer) {
    ball.x = paddle.x + paddle.width + ball.radius;
  } else {
    ball.x = paddle.x - ball.radius;
  }
}

function update() {
  if (keys.ArrowUp) player.y -= 8;
  if (keys.ArrowDown) player.y += 8;
  player.y = clamp(player.y, 0, canvas.height - player.height);

  const computerCenter = computer.y + computer.height / 2;
  const computerTarget = ball.y;
  if (computerCenter < computerTarget - 18) computer.y += 5.2;
  if (computerCenter > computerTarget + 18) computer.y -= 5.2;
  computer.y = clamp(computer.y, 0, canvas.height - computer.height);

  ball.x += ball.velocityX;
  ball.y += ball.velocityY;

  if (ball.y - ball.radius <= 0) {
    ball.y = ball.radius;
    ball.velocityY *= -1;
  }
  if (ball.y + ball.radius >= canvas.height) {
    ball.y = canvas.height - ball.radius;
    ball.velocityY *= -1;
  }

  if (ball.velocityX < 0 && paddleCollision(player)) hitPaddle(player, true);
  if (ball.velocityX > 0 && paddleCollision(computer)) hitPaddle(computer, false);

  if (ball.x + ball.radius < 0) {
    computer.score++;
    computerScoreElement.textContent = computer.score;
    resetBall(1);
  }
  if (ball.x - ball.radius > canvas.width) {
    player.score++;
    playerScoreElement.textContent = player.score;
    resetBall(-1);
  }
}

function render() {
  drawCourt();
  drawRect(player.x, player.y, player.width, player.height, "#38bdf8");
  drawRect(computer.x, computer.y, computer.width, computer.height, "#fb7185");
  drawBall();
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    keys[event.key] = true;
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    event.preventDefault();
    keys[event.key] = false;
  }
});

canvas.addEventListener("mousemove", (event) => {
  const rect = canvas.getBoundingClientRect();
  const mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  player.y = clamp(mouseY - player.height / 2, 0, canvas.height - player.height);
});

canvas.addEventListener("touchmove", (event) => {
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const touchY = (event.touches[0].clientY - rect.top) * (canvas.height / rect.height);
  player.y = clamp(touchY - player.height / 2, 0, canvas.height - player.height);
}, { passive: false });

gameLoop();
