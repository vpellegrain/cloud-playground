// Flappy Bird - Canvas Game
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

// --- Game State ---
let bird, pipes, score, bestScore, gameState, frameCount;

const GRAVITY = 0.45;
const FLAP_FORCE = -7.5;
const PIPE_SPEED = 2.5;
const PIPE_WIDTH = 60;
const PIPE_GAP = 150;
const PIPE_SPAWN_INTERVAL = 90; // frames
const BIRD_RADIUS = 15;
const GROUND_HEIGHT = 60;

function init() {
    bird = {
        x: 80,
        y: H / 2,
        vy: 0,
        rotation: 0,
        flapFrame: 0
    };
    pipes = [];
    score = 0;
    frameCount = 0;
    gameState = 'ready'; // ready | playing | dead
    if (bestScore === undefined) bestScore = 0;
}

// --- Input ---
function flap() {
    if (gameState === 'ready') {
        gameState = 'playing';
        bird.vy = FLAP_FORCE;
        bird.flapFrame = frameCount;
    } else if (gameState === 'playing') {
        bird.vy = FLAP_FORCE;
        bird.flapFrame = frameCount;
    } else if (gameState === 'dead') {
        init();
    }
}

canvas.addEventListener('click', flap);
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); });
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        flap();
    }
});

// --- Update ---
function update() {
    if (gameState !== 'playing') return;

    frameCount++;

    // Bird physics
    bird.vy += GRAVITY;
    bird.y += bird.vy;
    bird.rotation = Math.min(bird.vy * 3, 80);

    // Spawn pipes
    if (frameCount % PIPE_SPAWN_INTERVAL === 0) {
        const minTop = 80;
        const maxTop = H - GROUND_HEIGHT - PIPE_GAP - 80;
        const topHeight = minTop + Math.random() * (maxTop - minTop);
        pipes.push({
            x: W,
            topHeight: topHeight,
            scored: false
        });
    }

    // Move pipes
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= PIPE_SPEED;

        // Score
        if (!pipes[i].scored && pipes[i].x + PIPE_WIDTH < bird.x) {
            pipes[i].scored = true;
            score++;
        }

        // Remove off-screen
        if (pipes[i].x + PIPE_WIDTH < -10) {
            pipes.splice(i, 1);
        }
    }

    // Collision detection
    const groundY = H - GROUND_HEIGHT;

    // Ground / ceiling
    if (bird.y + BIRD_RADIUS > groundY || bird.y - BIRD_RADIUS < 0) {
        die();
        return;
    }

    // Pipes
    for (const pipe of pipes) {
        const birdLeft = bird.x - BIRD_RADIUS;
        const birdRight = bird.x + BIRD_RADIUS;
        const birdTop = bird.y - BIRD_RADIUS;
        const birdBottom = bird.y + BIRD_RADIUS;

        if (birdRight > pipe.x && birdLeft < pipe.x + PIPE_WIDTH) {
            if (birdTop < pipe.topHeight || birdBottom > pipe.topHeight + PIPE_GAP) {
                die();
                return;
            }
        }
    }
}

function die() {
    gameState = 'dead';
    if (score > bestScore) bestScore = score;
}

// --- Drawing ---
function drawBackground() {
    // Sky gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#4ec0ca');
    grad.addColorStop(0.7, '#71c8d8');
    grad.addColorStop(1, '#d4f0f7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    drawCloud(50, 80, 40);
    drawCloud(200, 120, 30);
    drawCloud(320, 60, 35);
    drawCloud(150, 200, 25);
}

function drawCloud(x, y, size) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.arc(x + size * 0.8, y - size * 0.3, size * 0.7, 0, Math.PI * 2);
    ctx.arc(x + size * 1.4, y, size * 0.6, 0, Math.PI * 2);
    ctx.fill();
}

function drawGround() {
    const groundY = H - GROUND_HEIGHT;

    // Ground body
    ctx.fillStyle = '#ded895';
    ctx.fillRect(0, groundY, W, GROUND_HEIGHT);

    // Ground top stripe
    ctx.fillStyle = '#54b948';
    ctx.fillRect(0, groundY, W, 15);

    // Grass detail
    ctx.fillStyle = '#4aad3f';
    for (let x = 0; x < W; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, groundY + 15);
        ctx.lineTo(x + 10, groundY + 8);
        ctx.lineTo(x + 20, groundY + 15);
        ctx.fill();
    }
}

function drawBird() {
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate((bird.rotation * Math.PI) / 180);

    // Wing animation
    const wingFlap = Math.sin(frameCount * 0.3) * 5;

    // Body
    ctx.fillStyle = '#f5c842';
    ctx.beginPath();
    ctx.ellipse(0, 0, BIRD_RADIUS + 3, BIRD_RADIUS, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a017';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Belly
    ctx.fillStyle = '#fae08a';
    ctx.beginPath();
    ctx.ellipse(2, 4, BIRD_RADIUS - 4, BIRD_RADIUS - 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing
    ctx.fillStyle = '#e8b730';
    ctx.beginPath();
    ctx.ellipse(-4, wingFlap, 10, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Eye (white)
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(8, -5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(10, -5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = '#e87040';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(24, 2);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function drawPipe(pipe) {
    const groundY = H - GROUND_HEIGHT;
    const topH = pipe.topHeight;
    const bottomY = topH + PIPE_GAP;
    const bottomH = groundY - bottomY;

    // Pipe body gradient
    const pipeGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
    pipeGrad.addColorStop(0, '#5cb85c');
    pipeGrad.addColorStop(0.3, '#73d673');
    pipeGrad.addColorStop(0.7, '#5cb85c');
    pipeGrad.addColorStop(1, '#3d8b3d');

    // Top pipe
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(pipe.x, 0, PIPE_WIDTH, topH);

    // Top pipe cap
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(pipe.x - 4, topH - 26, PIPE_WIDTH + 8, 26);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.strokeRect(pipe.x - 4, topH - 26, PIPE_WIDTH + 8, 26);

    // Bottom pipe
    ctx.fillStyle = pipeGrad;
    ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, bottomH);

    // Bottom pipe cap
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 26);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.strokeRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 26);

    // Pipe border
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, topH);
    ctx.strokeRect(pipe.x, bottomY, PIPE_WIDTH, bottomH);
}

function drawScore() {
    // Score shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(score, W / 2 + 2, 62);

    // Score
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.font = 'bold 48px Arial';
    ctx.strokeText(score, W / 2, 60);
    ctx.fillText(score, W / 2, 60);
}

function drawReadyScreen() {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.font = 'bold 42px Arial';
    ctx.textAlign = 'center';
    ctx.strokeText('FLAPPY BIRD', W / 2, H / 2 - 60);
    ctx.fillText('FLAPPY BIRD', W / 2, H / 2 - 60);

    ctx.font = '20px Arial';
    ctx.lineWidth = 2;
    ctx.strokeText('Cliquez ou appuyez sur Espace', W / 2, H / 2 + 10);
    ctx.fillText('Cliquez ou appuyez sur Espace', W / 2, H / 2 + 10);

    ctx.font = '16px Arial';
    ctx.fillStyle = '#ffe082';
    ctx.fillText('pour commencer', W / 2, H / 2 + 40);

    // Animate bird on ready screen
    bird.y = H / 2 - 80 + Math.sin(frameCount * 0.05) * 15;
}

function drawDeadScreen() {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);

    // Panel
    const panelW = 260;
    const panelH = 180;
    const px = (W - panelW) / 2;
    const py = (H - panelH) / 2 - 20;

    ctx.fillStyle = '#ded895';
    ctx.strokeStyle = '#8b7e3c';
    ctx.lineWidth = 4;
    roundRect(ctx, px, py, panelW, panelH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#555';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', W / 2, py + 45);

    ctx.font = '22px Arial';
    ctx.fillStyle = '#333';
    ctx.fillText('Score: ' + score, W / 2, py + 90);

    ctx.fillStyle = '#e87040';
    ctx.font = 'bold 22px Arial';
    ctx.fillText('Meilleur: ' + bestScore, W / 2, py + 125);

    // Restart hint
    ctx.fillStyle = '#fff';
    ctx.font = '18px Arial';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.strokeText('Cliquez pour rejouer', W / 2, py + panelH + 50);
    ctx.fillText('Cliquez pour rejouer', W / 2, py + panelH + 50);
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// --- Main Loop ---
function gameLoop() {
    if (gameState === 'ready') frameCount++;

    update();

    // Draw
    drawBackground();

    for (const pipe of pipes) {
        drawPipe(pipe);
    }

    drawGround();
    drawBird();
    drawScore();

    if (gameState === 'ready') drawReadyScreen();
    if (gameState === 'dead') drawDeadScreen();

    requestAnimationFrame(gameLoop);
}

// --- Start ---
init();
gameLoop();
