// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const highScoreDisplay = document.getElementById('highScore');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

// 游戏配置
const config = {
    gridSize: 20,
    snakeSpeed: 150, // 毫秒
    initialSnakeLength: 3,
    canvasWidth: 600,
    canvasHeight: 400
};

// 设置画布大小
canvas.width = config.canvasWidth;
canvas.height = config.canvasHeight;

// 游戏状态
let gameState = {
    snake: [],
    food: {},
    direction: 'right',
    nextDirection: 'right',
    score: 0,
    highScore: localStorage.getItem('snakeHighScore') || 0,
    gameOver: true,
    paused: false,
    gameLoop: null
};

// 更新最高分显示
highScoreDisplay.textContent = gameState.highScore;

// 初始化游戏
function initGame() {
    // 重置蛇的位置和长度
    gameState.snake = [];
    const centerX = Math.floor(config.canvasWidth / (2 * config.gridSize)) * config.gridSize;
    const centerY = Math.floor(config.canvasHeight / (2 * config.gridSize)) * config.gridSize;
    
    for (let i = 0; i < config.initialSnakeLength; i++) {
        gameState.snake.push({
            x: centerX - i * config.gridSize,
            y: centerY
        });
    }
    
    // 重置游戏状态
    gameState.direction = 'right';
    gameState.nextDirection = 'right';
    gameState.score = 0;
    gameState.gameOver = false;
    gameState.paused = false;
    
    // 生成食物
    generateFood();
    
    // 更新分数显示
    updateScore();
    
    // 开始游戏循环
    if (gameState.gameLoop) {
        clearInterval(gameState.gameLoop);
    }
    gameState.gameLoop = setInterval(gameTick, config.snakeSpeed);
}

// 生成食物
function generateFood() {
    let isOnSnake;
    do {
        isOnSnake = false;
        gameState.food = {
            x: Math.floor(Math.random() * (config.canvasWidth / config.gridSize)) * config.gridSize,
            y: Math.floor(Math.random() * (config.canvasHeight / config.gridSize)) * config.gridSize
        };
        
        // 检查食物是否生成在蛇身上
        for (let segment of gameState.snake) {
            if (segment.x === gameState.food.x && segment.y === gameState.food.y) {
                isOnSnake = true;
                break;
            }
        }
    } while (isOnSnake);
}

// 游戏主循环
function gameTick() {
    if (gameState.gameOver || gameState.paused) {
        return;
    }
    
    // 更新方向
    gameState.direction = gameState.nextDirection;
    
    // 获取蛇头位置
    const head = {
        x: gameState.snake[0].x,
        y: gameState.snake[0].y
    };
    
    // 根据方向移动蛇头
    switch (gameState.direction) {
        case 'up':
            head.y -= config.gridSize;
            break;
        case 'down':
            head.y += config.gridSize;
            break;
        case 'left':
            head.x -= config.gridSize;
            break;
        case 'right':
            head.x += config.gridSize;
            break;
    }
    
    // 检查碰撞
    if (checkCollision(head)) {
        gameOver();
        return;
    }
    
    // 将新的头部添加到蛇的身体
    gameState.snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // 增加分数
        gameState.score += 10;
        updateScore();
        
        // 生成新的食物
        generateFood();
        
        // 随着分数增加，蛇的移动速度可以逐渐加快
        if (gameState.score % 50 === 0 && config.snakeSpeed > 50) {
            clearInterval(gameState.gameLoop);
            config.snakeSpeed -= 10;
            gameState.gameLoop = setInterval(gameTick, config.snakeSpeed);
        }
    } else {
        // 如果没有吃到食物，移除尾部
        gameState.snake.pop();
    }
    
    // 绘制游戏
    drawGame();
}

// 检查碰撞
function checkCollision(head) {
    // 检查墙壁碰撞
    if (
        head.x < 0 || 
        head.x >= config.canvasWidth || 
        head.y < 0 || 
        head.y >= config.canvasHeight
    ) {
        return true;
    }
    
    // 检查自身碰撞
    for (let i = 1; i < gameState.snake.length; i++) {
        if (head.x === gameState.snake[i].x && head.y === gameState.snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 游戏结束
function gameOver() {
    gameState.gameOver = true;
    clearInterval(gameState.gameLoop);
    
    // 更新最高分
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        highScoreDisplay.textContent = gameState.highScore;
    }
    
    // 在画布上显示游戏结束信息
    ctx.fillStyle = 'rgba(255, 0, 0, 0.8)';
    ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    ctx.fillStyle = 'white';
    ctx.font = '40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', config.canvasWidth / 2, config.canvasHeight / 2);
    ctx.font = '20px Arial';
    ctx.fillText('最终分数: ' + gameState.score, config.canvasWidth / 2, config.canvasHeight / 2 + 40);
}

// 绘制游戏
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    // 绘制网格背景
    ctx.strokeStyle = '#e0e0e0';
    for (let x = 0; x < config.canvasWidth; x += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, config.canvasHeight);
        ctx.stroke();
    }
    for (let y = 0; y < config.canvasHeight; y += config.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(config.canvasWidth, y);
        ctx.stroke();
    }
    
    // 绘制蛇
    gameState.snake.forEach((segment, index) => {
        // 蛇头特殊颜色
        if (index === 0) {
            ctx.fillStyle = '#4CAF50';
        } else {
            ctx.fillStyle = index % 2 === 0 ? '#45a049' : '#66bb6a';
        }
        
        // 绘制蛇的身体部分
        ctx.fillRect(segment.x, segment.y, config.gridSize, config.gridSize);
        
        // 添加边框
        ctx.strokeStyle = '#333';
        ctx.strokeRect(segment.x, segment.y, config.gridSize, config.gridSize);
        
        // 如果是蛇头，绘制眼睛
        if (index === 0) {
            ctx.fillStyle = 'white';
            const eyeSize = config.gridSize / 6;
            const eyeOffset = config.gridSize / 3;
            
            // 根据方向调整眼睛位置
            switch (gameState.direction) {
                case 'right':
                    ctx.beginPath();
                    ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'left':
                    ctx.beginPath();
                    ctx.arc(segment.x + eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.arc(segment.x + eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'up':
                    ctx.beginPath();
                    ctx.arc(segment.x + eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                case 'down':
                    ctx.beginPath();
                    ctx.arc(segment.x + eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.arc(segment.x + config.gridSize - eyeOffset, segment.y + config.gridSize - eyeOffset, eyeSize, 0, Math.PI * 2);
                    ctx.fill();
                    break;
            }
        }
    });
    
    // 绘制食物
    ctx.fillStyle = '#f44336';
    ctx.beginPath();
    ctx.arc(
        gameState.food.x + config.gridSize / 2,
        gameState.food.y + config.gridSize / 2,
        config.gridSize / 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 如果游戏暂停，显示暂停信息
    if (gameState.paused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
        
        ctx.fillStyle = 'white';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', config.canvasWidth / 2, config.canvasHeight / 2);
    }
}

// 更新分数显示
function updateScore() {
    scoreDisplay.textContent = gameState.score;
}

// 键盘控制
function handleKeyDown(e) {
    // 防止页面滚动
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }
    
    // 控制方向
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (gameState.direction !== 'down') {
                gameState.nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (gameState.direction !== 'up') {
                gameState.nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (gameState.direction !== 'right') {
                gameState.nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (gameState.direction !== 'left') {
                gameState.nextDirection = 'right';
            }
            break;
        case ' ': // 空格键控制暂停/继续
            togglePause();
            break;
        case 'Enter': // 回车键开始游戏
            if (gameState.gameOver) {
                initGame();
            }
            break;
    }
}

// 暂停/继续游戏
function togglePause() {
    if (gameState.gameOver) {
        return;
    }
    
    gameState.paused = !gameState.paused;
    drawGame();
}

// 重置游戏
function resetGame() {
    clearInterval(gameState.gameLoop);
    gameState = {
        snake: [],
        food: {},
        direction: 'right',
        nextDirection: 'right',
        score: 0,
        highScore: localStorage.getItem('snakeHighScore') || 0,
        gameOver: true,
        paused: false,
        gameLoop: null
    };
    
    updateScore();
    highScoreDisplay.textContent = gameState.highScore;
    
    // 清空画布
    ctx.clearRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    // 显示开始提示
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, config.canvasWidth, config.canvasHeight);
    
    ctx.fillStyle = '#333';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('点击开始按钮或按回车键开始游戏', config.canvasWidth / 2, config.canvasHeight / 2);
}

// 添加事件监听器
document.addEventListener('keydown', handleKeyDown);
startBtn.addEventListener('click', initGame);
pauseBtn.addEventListener('click', togglePause);
resetBtn.addEventListener('click', resetGame);

// 初始绘制
resetGame();