// 游戏状态和配置
const gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    highScore: localStorage.getItem('snakeHighScore') || 0,
    gameSpeed: 150,
    baseSpeed: 150
};

// 速度设置
const speedSettings = {
    1: { speed: 250, label: '很慢' },
    2: { speed: 200, label: '慢' },
    3: { speed: 150, label: '中等' },
    4: { speed: 100, label: '快' },
    5: { speed: 60, label: '很快' }
};

// 游戏元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const speedSlider = document.getElementById('speedSlider');
const speedValue = document.getElementById('speedValue');

// 按钮元素
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');
const playAgainBtn = document.getElementById('playAgainBtn');

// 游戏配置
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// 蛇的初始状态
let snake = [
    { x: 10, y: 10 }
];

// 蛇的移动方向
let dx = 0;
let dy = 0;

// 食物位置
let food = {
    x: 15,
    y: 15
};

// 游戏循环ID
let gameLoop;

// 初始化游戏
function initGame() {
    // 重置游戏状态
    gameState.isRunning = false;
    gameState.isPaused = false;
    gameState.score = 0;
    
    // 设置初始速度
    const speedLevel = parseInt(speedSlider.value);
    gameState.gameSpeed = speedSettings[speedLevel].speed;
    gameState.baseSpeed = gameState.gameSpeed;
    
    // 重置蛇的位置和方向
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    
    // 生成新的食物
    generateFood();
    
    // 更新显示
    updateScore();
    updateHighScore();
    updateSpeedDisplay();
    
    // 清除画布并绘制初始状态
    clearCanvas();
    drawGame();
    
    // 更新按钮状态
    updateButtonStates();
}

// 开始游戏
function startGame() {
    if (!gameState.isRunning) {
        gameState.isRunning = true;
        gameState.isPaused = false;
        
        // 如果蛇没有移动方向，设置默认向右移动
        if (dx === 0 && dy === 0) {
            dx = 1;
            dy = 0;
        }
        
        gameLoop = setInterval(updateGame, gameState.gameSpeed);
        updateButtonStates();
    }
}

// 暂停游戏
function pauseGame() {
    if (gameState.isRunning && !gameState.isPaused) {
        gameState.isPaused = true;
        clearInterval(gameLoop);
        updateButtonStates();
    } else if (gameState.isPaused) {
        gameState.isPaused = false;
        gameLoop = setInterval(updateGame, gameState.gameSpeed);
        updateButtonStates();
    }
}

// 重新开始游戏
function restartGame() {
    clearInterval(gameLoop);
    initGame();
}

// 游戏结束
function gameOver() {
    gameState.isRunning = false;
    clearInterval(gameLoop);
    
    // 更新最高分
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        updateHighScore();
    }
    
    // 显示游戏结束界面
    finalScoreElement.textContent = gameState.score;
    gameOverElement.classList.remove('hidden');
    
    updateButtonStates();
}

// 隐藏游戏结束界面
function hideGameOver() {
    gameOverElement.classList.add('hidden');
}

// 更新游戏状态
function updateGame() {
    moveSnake();
    
    // 检查碰撞
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // 检查是否吃到食物
    if (snake[0].x === food.x && snake[0].y === food.y) {
        gameState.score += 10;
        updateScore();
        
        // 增加蛇的长度（不移除尾部）
        generateFood();
        
        // 增加游戏速度（基于基础速度）
        if (gameState.gameSpeed > gameState.baseSpeed * 0.5) {
            gameState.gameSpeed -= Math.max(1, gameState.baseSpeed * 0.02);
            clearInterval(gameLoop);
            gameLoop = setInterval(updateGame, gameState.gameSpeed);
        }
    } else {
        // 移除蛇尾
        snake.pop();
    }
    
    // 重新绘制游戏
    clearCanvas();
    drawGame();
}

// 移动蛇
function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }
    
    // 检查是否撞到自己
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 生成食物
function generateFood() {
    let newFood;
    
    do {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    
    food = newFood;
}

// 清除画布
function clearCanvas() {
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// 绘制游戏
function drawGame() {
    // 绘制蛇
    snake.forEach((segment, index) => {
        if (index === 0) {
            // 绘制蛇头
            drawSnakeHead(segment.x * gridSize, segment.y * gridSize);
        } else {
            // 绘制蛇身
            ctx.fillStyle = '#48bb78';
            ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        }
    });
    
    // 绘制食物
    ctx.fillStyle = '#f56565';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
}

// 绘制蛇头
function drawSnakeHead(x, y) {
    const centerX = x + gridSize / 2;
    const centerY = y + gridSize / 2;
    const radius = (gridSize - 2) / 2;
    
    // 蛇头主体（圆形）
    ctx.fillStyle = '#38a169';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    
    // 绘制眼睛
    ctx.fillStyle = '#000000';
    const eyeSize = 2;
    const eyeOffset = radius * 0.4;
    
    // 根据移动方向调整眼睛位置
    let eyeX1, eyeY1, eyeX2, eyeY2;
    
    if (dx === 1) { // 向右
        eyeX1 = centerX + eyeOffset;
        eyeY1 = centerY - eyeOffset / 2;
        eyeX2 = centerX + eyeOffset;
        eyeY2 = centerY + eyeOffset / 2;
    } else if (dx === -1) { // 向左
        eyeX1 = centerX - eyeOffset;
        eyeY1 = centerY - eyeOffset / 2;
        eyeX2 = centerX - eyeOffset;
        eyeY2 = centerY + eyeOffset / 2;
    } else if (dy === -1) { // 向上
        eyeX1 = centerX - eyeOffset / 2;
        eyeY1 = centerY - eyeOffset;
        eyeX2 = centerX + eyeOffset / 2;
        eyeY2 = centerY - eyeOffset;
    } else { // 向下或静止
        eyeX1 = centerX - eyeOffset / 2;
        eyeY1 = centerY + eyeOffset;
        eyeX2 = centerX + eyeOffset / 2;
        eyeY2 = centerY + eyeOffset;
    }
    
    // 绘制两只眼睛
    ctx.beginPath();
    ctx.arc(eyeX1, eyeY1, eyeSize, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(eyeX2, eyeY2, eyeSize, 0, 2 * Math.PI);
    ctx.fill();
}

// 更新分数显示
function updateScore() {
    scoreElement.textContent = gameState.score;
}

// 更新最高分显示
function updateHighScore() {
    highScoreElement.textContent = gameState.highScore;
}

// 更新速度显示
function updateSpeedDisplay() {
    const speedLevel = parseInt(speedSlider.value);
    speedValue.textContent = speedSettings[speedLevel].label;
}

// 速度改变处理
function handleSpeedChange() {
    const speedLevel = parseInt(speedSlider.value);
    const newSpeed = speedSettings[speedLevel].speed;
    
    gameState.baseSpeed = newSpeed;
    
    // 如果游戏正在运行，立即应用新速度
    if (gameState.isRunning && !gameState.isPaused) {
        gameState.gameSpeed = newSpeed;
        clearInterval(gameLoop);
        gameLoop = setInterval(updateGame, gameState.gameSpeed);
    } else {
        gameState.gameSpeed = newSpeed;
    }
    
    updateSpeedDisplay();
}

// 更新按钮状态
function updateButtonStates() {
    if (!gameState.isRunning) {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        restartBtn.disabled = false;
        startBtn.textContent = '开始游戏';
        pauseBtn.textContent = '暂停';
    } else if (gameState.isPaused) {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        restartBtn.disabled = false;
        pauseBtn.textContent = '继续';
    } else {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        restartBtn.disabled = false;
        pauseBtn.textContent = '暂停';
    }
}

// 键盘控制
function handleKeyPress(event) {
    if (!gameState.isRunning || gameState.isPaused) return;
    
    const key = event.key;
    
    // 防止蛇反向移动
    switch (key) {
        case 'ArrowUp':
            if (dy !== 1) {
                dx = 0;
                dy = -1;
            }
            break;
        case 'ArrowDown':
            if (dy !== -1) {
                dx = 0;
                dy = 1;
            }
            break;
        case 'ArrowLeft':
            if (dx !== 1) {
                dx = -1;
                dy = 0;
            }
            break;
        case 'ArrowRight':
            if (dx !== -1) {
                dx = 1;
                dy = 0;
            }
            break;
        case ' ': // 空格键暂停
            event.preventDefault();
            pauseGame();
            break;
    }
}

// 事件监听器
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
restartBtn.addEventListener('click', restartGame);
playAgainBtn.addEventListener('click', () => {
    hideGameOver();
    restartGame();
});

document.addEventListener('keydown', handleKeyPress);
speedSlider.addEventListener('input', handleSpeedChange);

// 初始化游戏
initGame();

// 防止方向键滚动页面
document.addEventListener('keydown', (event) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
    }
});