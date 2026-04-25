// Canvas
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Imágenes
const planeImg = new Image();
planeImg.src = "assets/plane.png";

const buildingImg = new Image();
buildingImg.src = "assets/building.png";

// Variables
let gameRunning = false;
let gravity = 0.5;
let velocity = 0;
let lift = -8;
let score = 0;

// Explosión
let explosion = null;

// Avión
const plane = {
    x: 80,
    y: 200,
    width: 50,
    height: 40
};

// Obstáculos
let obstacles = [];
let frame = 0;

// Crear obstáculos
function createObstacle() {
    let gap = 160;
    let topHeight = Math.random() * (canvas.height - gap - 100) + 20;

    obstacles.push({
        x: canvas.width,
        width: 70,
        top: topHeight,
        bottom: canvas.height - topHeight - gap
    });
}

// Dibujar avión con rotación
function drawPlane() {
    ctx.save();

    ctx.translate(
        plane.x + plane.width / 2,
        plane.y + plane.height / 2
    );

    let angle = velocity * 0.05;
    ctx.rotate(angle);

    ctx.drawImage(
        planeImg,
        -plane.width / 2,
        -plane.height / 2,
        plane.width,
        plane.height
    );

    ctx.restore();
}

// Dibujar edificios
function drawObstacles() {
    obstacles.forEach(obs => {

        // Arriba (invertido)
        ctx.save();
        ctx.translate(obs.x + obs.width / 2, obs.top / 2);
        ctx.rotate(Math.PI);

        ctx.drawImage(
            buildingImg,
            -obs.width / 2,
            -obs.top / 2,
            obs.width,
            obs.top
        );

        ctx.restore();

        // Abajo
        ctx.drawImage(
            buildingImg,
            obs.x,
            canvas.height - obs.bottom,
            obs.width,
            obs.bottom
        );
    });
}

// Actualizar obstáculos
function updateObstacles() {
    obstacles.forEach(obs => {
        obs.x -= 2;

        if (obs.x + obs.width === plane.x) {
            score++;
        }
    });

    obstacles = obstacles.filter(obs => obs.x + obs.width > 0);
}

// Detectar colisiones
function checkCollision() {
    if (plane.y + plane.height > canvas.height || plane.y < 0) {
        endGame();
    }

    obstacles.forEach(obs => {
        if (
            plane.x < obs.x + obs.width &&
            plane.x + plane.width > obs.x &&
            (
                plane.y < obs.top ||
                plane.y + plane.height > canvas.height - obs.bottom
            )
        ) {
            endGame();
        }
    });
}

// Dibujar score
function drawScore() {
    ctx.fillStyle = "#000";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 10, 25);
}

// 💥 Dibujar explosión
function drawExplosion() {
    if (!explosion) return;

    ctx.beginPath();
    ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
    ctx.fillStyle = "orange";
    ctx.fill();

    explosion.radius += 3;

    if (explosion.radius > explosion.maxRadius) {
        explosion = null;
    }
}

// Loop principal
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameRunning) {
        velocity += gravity;
        plane.y += velocity;

        if (frame % 90 === 0) {
            createObstacle();
        }

        updateObstacles();
        drawObstacles();
        drawPlane();
        drawScore();
        checkCollision();

        frame++;
    }

    // Dibujar explosión SIEMPRE (aunque el juego haya terminado)
    drawExplosion();

    requestAnimationFrame(gameLoop);
}

// Controles
document.addEventListener("keydown", function(e) {
    if (e.code === "Space") {
        if (!gameRunning) startGame();
        velocity = lift;
    }
});

// Iniciar juego
function startGame() {
    gameRunning = true;
    document.getElementById("start-screen").style.display = "none";
}

// 💀 Fin del juego + explosión
function endGame() {
    if (!gameRunning) return;

    gameRunning = false;

    // Crear explosión
    explosion = {
        x: plane.x + plane.width / 2,
        y: plane.y + plane.height / 2,
        radius: 10,
        maxRadius: 50
    };

    document.getElementById("game-over").style.display = "block";
    document.getElementById("score-text").innerText = "Puntuación: " + score;
}

// Reiniciar
function restartGame() {
    plane.y = 200;
    velocity = 0;
    obstacles = [];
    score = 0;
    frame = 0;
    explosion = null;

    document.getElementById("game-over").style.display = "none";
    gameRunning = true;
}

// Iniciar loop SIEMPRE
gameLoop();
