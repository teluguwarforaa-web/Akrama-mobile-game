const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = 350;
canvas.height = 600;

let sperm = {
    x: 80,
    y: 200,
    radius: 8,
    gravity: 0.5,
    lift: -9,
    velocity: 0
};

let walls = [];
let frame = 0;
let babies = 0;
let gameOver = false;

// 🔊 Create Sound using Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playAkramSound() {
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(200, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.3);
}

// Draw sperm
function drawSperm() {
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(sperm.x, sperm.y, sperm.radius, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.beginPath();
    ctx.moveTo(sperm.x - sperm.radius, sperm.y);
    ctx.lineTo(sperm.x - 20, sperm.y + Math.sin(frame * 0.3) * 5);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.stroke();
}

function updateSperm() {
    sperm.velocity += sperm.gravity;
    sperm.y += sperm.velocity;

    if (
        sperm.y + sperm.radius > canvas.height ||
        sperm.y - sperm.radius < 0
    ) {
        endGame();
    }
}

// Create walls
function createWall() {
    let gap = 140;
    let topHeight = Math.random() * 250 + 50;

    walls.push({
        x: canvas.width,
        top: topHeight,
        bottom: topHeight + gap,
        width: 60
    });
}

function drawWalls() {
    ctx.fillStyle = "#ff8fab";

    walls.forEach(wall => {
        ctx.fillRect(wall.x, 0, wall.width, wall.top);
        ctx.fillRect(
            wall.x,
            wall.bottom,
            wall.width,
            canvas.height - wall.bottom
        );

        wall.x -= 2;

        // Collision
        if (
            sperm.x + sperm.radius > wall.x &&
            sperm.x - sperm.radius < wall.x + wall.width &&
            (sperm.y - sperm.radius < wall.top ||
             sperm.y + sperm.radius > wall.bottom)
        ) {
            endGame();
        }

        // Score
        if (wall.x + wall.width === sperm.x) {
            babies++;
            document.getElementById("score").innerText = "Babies: " + babies;
        }
    });

    walls = walls.filter(wall => wall.x + wall.width > 0);
}

function flashAkram() {
    const text = document.getElementById("akramText");
    text.style.opacity = 1;
    text.style.transform = "scale(1.2)";

    setTimeout(() => {
        text.style.opacity = 0;
        text.style.transform = "scale(0.5)";
    }, 200);
}

function swim() {
    sperm.velocity = sperm.lift;

    playAkramSound();
    flashAkram();
}

function endGame() {
    gameOver = true;
    alert("Journey ended! Babies: " + babies);
    location.reload();
}

function gameLoop() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    updateSperm();
    drawSperm();

    if (frame % 100 === 0) {
        createWall();
    }

    drawWalls();

    frame++;
    requestAnimationFrame(gameLoop);
}

document.addEventListener("click", swim);
document.addEventListener("touchstart", swim);

gameLoop();
