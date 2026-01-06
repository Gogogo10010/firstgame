// 游戏画布和上下文
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let gameRunning = false;
let gamePaused = false;
let score = 0;
let lives = 3;

// 挡板
const paddle = {
    x: canvas.width / 2 - 60,
    y: canvas.height - 30,
    width: 120,
    height: 15,
    speed: 8,
    dx: 0
};

// 球
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    dx: 4,
    dy: -4,
    speed: 4
};

// 砖块设置
const brickRowCount = 6;
const brickColumnCount = 10;
const brickWidth = 70;
const brickHeight = 20;
const brickPadding = 5;
const brickOffsetTop = 60;
const brickOffsetLeft = 35;

// 砖块数组
let bricks = [];

// 颜色数组
const brickColors = [
    '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', 
    '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd'
];

// 初始化砖块
function initBricks() {
    bricks = [];
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = {
                x: c * (brickWidth + brickPadding) + brickOffsetLeft,
                y: r * (brickHeight + brickPadding) + brickOffsetTop,
                status: 1,
                color: brickColors[r % brickColors.length]
            };
        }
    }
}

// 绘制挡板
function drawPaddle() {
    ctx.beginPath();
    ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 8);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();
}

// 绘制球
function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.closePath();
}

// 绘制砖块
function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            if (bricks[c][r].status === 1) {
                const brick = bricks[c][r];
                ctx.beginPath();
                ctx.roundRect(brick.x, brick.y, brickWidth, brickHeight, 4);
                ctx.fillStyle = brick.color;
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.closePath();
            }
        }
    }
}

// 碰撞检测
function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const brick = bricks[c][r];
            if (brick.status === 1) {
                if (ball.x > brick.x && 
                    ball.x < brick.x + brickWidth && 
                    ball.y > brick.y && 
                    ball.y < brick.y + brickHeight) {
                    ball.dy = -ball.dy;
                    brick.status = 0;
                    score += 10;
                    updateScore();
                    
                    // 检查是否所有砖块都被消除
                    if (score === brickRowCount * brickColumnCount * 10) {
                        alert('恭喜你！游戏胜利！');
                        resetGame();
                    }
                }
            }
        }
    }
}

// 更新球的位置
function updateBall() {
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // 左右边界碰撞
    if (ball.x + ball.radius > canvas.width || ball.x - ball.radius < 0) {
        ball.dx = -ball.dx;
    }
    
    // 上边界碰撞
    if (ball.y - ball.radius < 0) {
        ball.dy = -ball.dy;
    }
    
    // 下边界碰撞（失去生命）
    if (ball.y + ball.radius > canvas.height) {
        lives--;
        updateLives();
        
        if (lives === 0) {
            alert('游戏结束！最终得分：' + score);
            resetGame();
        } else {
            // 重置球的位置
            ball.x = canvas.width / 2;
            ball.y = canvas.height / 2;
            ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
            ball.dy = -4;
        }
    }
    
    // 挡板碰撞
    if (ball.x > paddle.x && 
        ball.x < paddle.x + paddle.width && 
        ball.y + ball.radius > paddle.y) {
        
        // 计算球击中挡板的位置，改变球的角度
        const hitPos = (ball.x - paddle.x) / paddle.width;
        ball.dx = 8 * (hitPos - 0.5);
        ball.dy = -Math.abs(ball.dy);
    }
}

// 更新挡板位置
function updatePaddle() {
    paddle.x += paddle.dx;
    
    // 边界检测
    if (paddle.x < 0) {
        paddle.x = 0;
    }
    if (paddle.x + paddle.width > canvas.width) {
        paddle.x = canvas.width - paddle.width;
    }
}

// 更新得分显示
function updateScore() {
    document.getElementById('score').textContent = score;
}

// 更新生命显示
function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制游戏元素
    drawBricks();
    drawBall();
    drawPaddle();
    
    // 更新游戏逻辑
    if (gameRunning && !gamePaused) {
        collisionDetection();
        updateBall();
        updatePaddle();
    }
    
    requestAnimationFrame(draw);
}

// 键盘事件处理
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        paddle.dx = paddle.speed;
    } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        paddle.dx = -paddle.speed;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || 
        e.key === 'd' || e.key === 'D' || e.key === 'a' || e.key === 'A') {
        paddle.dx = 0;
    }
});

// 游戏控制函数
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        initBricks();
        
        // 重置球的位置和速度
        ball.x = canvas.width / 2;
        ball.y = canvas.height / 2;
        ball.dx = 4 * (Math.random() > 0.5 ? 1 : -1);
        ball.dy = -4;
        
        // 重置挡板位置
        paddle.x = canvas.width / 2 - paddle.width / 2;
        paddle.dx = 0;
    }
}

function pauseGame() {
    if (gameRunning) {
        gamePaused = !gamePaused;
    }
}

function resetGame() {
    gameRunning = false;
    gamePaused = false;
    score = 0;
    lives = 3;
    
    updateScore();
    updateLives();
    
    // 重置球的位置
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = 4;
    ball.dy = -4;
    
    // 重置挡板位置
    paddle.x = canvas.width / 2 - paddle.width / 2;
    paddle.dx = 0;
    
    initBricks();
}

// 初始化游戏
initBricks();
draw();

// 添加鼠标控制（可选）
canvas.addEventListener('mousemove', (e) => {
    if (gameRunning && !gamePaused) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        paddle.x = mouseX - paddle.width / 2;
        
        // 边界检测
        if (paddle.x < 0) paddle.x = 0;
        if (paddle.x + paddle.width > canvas.width) {
            paddle.x = canvas.width - paddle.width;
        }
    }
});