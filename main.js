const canvas = document.getElementById('sandbox');
const ctx = canvas.getContext('2d');
const countDisplay = document.getElementById('ball-count');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

// Track the mouse for the interaction zone
const mouse = {
    x: width / 2,
    y: height / 2,
    radius: 120
};

// --- EVENT LISTENERS ---
window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener('click', (e) => {
    createExplosion(e.clientX, e.clientY);
});

window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// --- HELPER FUNCTIONS ---
function random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomRGB() {
    return `rgb(${random(50, 255)}, ${random(50, 255)}, ${random(50, 255)})`;
}

// --- BALL CLASS ---
class Ball {
    constructor(x, y, velX, velY, color, size) {
        this.x = x;
        this.y = y;
        this.velX = velX;
        this.velY = velY;
        this.color = color;
        this.size = size;
        this.mass = size; // Mass proportional to size for momentum transfer
    }

    draw() {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow to maintain performance
    }

    update() {
        // Bounce off left/right walls
        if ((this.x + this.size) >= width) {
            this.x = width - this.size;
            this.velX = -this.velX;
        } else if ((this.x - this.size) <= 0) {
            this.x = this.size;
            this.velX = -this.velX;
        }

        // Bounce off top/bottom walls
        if ((this.y + this.size) >= height) {
            this.y = height - this.size;
            this.velY = -this.velY;
        } else if ((this.y - this.size) <= 0) {
            this.y = this.size;
            this.velY = -this.velY;
        }

        this.x += this.velX;
        this.y += this.velY;
    }

    interactWithMouse() {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            this.velX += (dx / distance) * force * 0.4;
            this.velY += (dy / distance) * force * 0.4;
        }
    }

    collisionDetect(balls) {
        for (const ball of balls) {
            if (this !== ball) {
                const dx = this.x - ball.x;
                const dy = this.y - ball.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.size + ball.size) {
                    // Elastic collision response vectors
                    const normalX = dx / distance;
                    const normalY = dy / distance;

                    const kx = this.velX - ball.velX;
                    const ky = this.velY - ball.velY;
                    const p = 2 * (normalX * kx + normalY * ky) / (this.mass + ball.mass);

                    this.velX -= p * ball.mass * normalX;
                    this.velY -= p * ball.mass * normalY;
                    ball.velX += p * this.mass * normalX;
                    ball.velY += p * this.mass * normalY;

                    // Push overlapping bodies apart to prevent sticking
                    const overlap = (this.size + ball.size) - distance;
                    this.x += normalX * overlap / 2;
                    this.y += normalY * overlap / 2;
                }
            }
        }
    }
}

// --- INITIALIZATION & CORE LOOP ---
const balls = [];

while (balls.length < 40) {
    const size = random(10, 30);
    const ball = new Ball(
        random(0 + size, width - size),
        random(0 + size, height - size),
        random(-6, 6) || 2, 
        random(-6, 6) || 2,
        randomRGB(),
        size
    );
    balls.push(ball);
}

function createExplosion(x, y) {
    for (let i = 0; i < 15; i++) {
        const size = random(4, 8);
        const angle = Math.random() * Math.PI * 2;
        const speed = random(4, 10);
        const p = new Ball(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            randomRGB(),
            size
        );
        balls.push(p);
    }
}

function loop() {
    // Semi-transparent overlay draws the glowing motion trail
    ctx.fillStyle = 'rgba(5, 5, 5, 0.2)'; 
    ctx.fillRect(0, 0, width, height);

    // Render interactive Mouse Field Ring
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(0, 255, 204, 0.05)';
    ctx.lineWidth = 2;
    ctx.arc(mouse.x, mouse.y, mouse.radius, 0, 2 * Math.PI);
    ctx.stroke();

    for (const ball of balls) {
        ball.draw();
        ball.update();
        ball.interactWithMouse();
        ball.collisionDetect(balls);
    }

    // Performance array-cap 
    if (balls.length > 200) {
        balls.splice(0, balls.length - 200);
    }

    countDisplay.textContent = balls.length;
    requestAnimationFrame(loop);
}

loop();