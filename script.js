const letters = {
    consonant: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'],
    vowel: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', 'ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'],
    word: ['학교', '나비', '포도', '나무', '하늘', '사자', '우유', '기차', '모자', '바다']
};

let gameState = {
    screen: 'main-menu',
    category: 'consonant',
    currentChar: 'ㄱ',
    stars: {}, // { char: count }
    totalStars: 0,
    isDrawing: false,
    lastPosition: { x: 0, y: 0 },
    brushColor: '#ff4757',
    brushSize: 15,
    hue: 0
};

// DOM Elements
const screens = {
    menu: document.getElementById('main-menu'),
    map: document.getElementById('stage-select'),
    play: document.getElementById('play-screen')
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const guideChar = document.getElementById('guide-char');
const stageGrid = document.getElementById('stage-grid');
const resultOverlay = document.getElementById('result-overlay');

// Initialization
function init() {
    setupEventListeners();
    loadProgress();
    renderStageGrid();
    resizeCanvas();
}

function setupEventListeners() {
    // Navigation
    document.getElementById('start-btn').addEventListener('click', () => switchScreen('map'));
    document.querySelector('.back-btn').addEventListener('click', () => switchScreen('menu'));
    document.querySelector('.back-to-map').addEventListener('click', () => switchScreen('map'));

    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            gameState.category = e.target.dataset.type;
            renderStageGrid();
        });
    });

    // Drawing
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        startDrawing({ offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top });
    });
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        draw({ offsetX: touch.clientX - rect.left, offsetY: touch.clientY - rect.top });
    });
    canvas.addEventListener('touchend', stopDrawing);

    // Tools
    document.getElementById('reset-canvas').addEventListener('click', clearCanvas);
    document.getElementById('finish-btn').addEventListener('click', checkPerformance);
    document.getElementById('retry-btn').addEventListener('click', () => {
        resultOverlay.classList.add('hidden');
        clearCanvas();
    });
    document.getElementById('next-btn').addEventListener('click', nextStage);

    document.querySelectorAll('.color-dot').forEach(dot => {
        dot.addEventListener('click', (e) => {
            document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
            e.target.classList.add('active');
            gameState.brushColor = e.target.dataset.color;
        });
    });

    window.addEventListener('resize', resizeCanvas);
}

function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    screens[screenName].classList.remove('hidden');
    gameState.screen = screenName;
    if (screenName === 'map') {
        updateStats();
        renderStageGrid();
    }
}

function renderStageGrid() {
    stageGrid.innerHTML = '';
    const list = letters[gameState.category];
    list.forEach(char => {
        const div = document.createElement('div');
        div.className = 'stage-card';
        div.innerHTML = `
            ${char}
            <div class="stars">${'⭐'.repeat(gameState.stars[char] || 0)}</div>
        `;
        div.addEventListener('click', () => startPlay(char));
        stageGrid.appendChild(div);
    });
}

function startPlay(char) {
    gameState.currentChar = char;
    guideChar.textContent = char;
    document.getElementById('current-char-display').textContent = char;

    // Adjust font size for words
    guideChar.style.fontSize = char.length > 1 ? '180px' : '400px';

    switchScreen('play');
    clearCanvas();
}

function resizeCanvas() {
    const box = canvas.parentElement;
    canvas.width = box.clientWidth;
    canvas.height = box.clientHeight;
    setupCanvasCtx();
}

function setupCanvasCtx() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 15;
}

function startDrawing(e) {
    gameState.isDrawing = true;
    gameState.lastPosition = { x: e.offsetX, y: e.offsetY };
}

function draw(e) {
    if (!gameState.isDrawing) return;
    ctx.beginPath();

    if (gameState.brushColor === 'rainbow') {
        ctx.strokeStyle = `hsl(${gameState.hue}, 100%, 50%)`;
        gameState.hue = (gameState.hue + 5) % 360;
    } else {
        ctx.strokeStyle = gameState.brushColor;
    }

    ctx.moveTo(gameState.lastPosition.x, gameState.lastPosition.y);
    ctx.lineTo(e.offsetX, e.offsetY);
    ctx.stroke();
    gameState.lastPosition = { x: e.offsetX, y: e.offsetY };
}

function stopDrawing() {
    gameState.isDrawing = false;
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function checkPerformance() {
    // Game logic: check if they actually drew something
    // (Improved check would use image comparison, but simple check is pixel density)
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    for (let i = 3; i < imgData.data.length; i += 4) {
        if (imgData.data[i] > 0) count++;
    }

    const ratio = count / (canvas.width * canvas.height);
    let stars = 0;
    if (ratio > 0.005) stars = 3;
    else if (ratio > 0.001) stars = 1;

    showResult(stars);
}

function showResult(starCount) {
    const starsDiv = document.querySelector('.stars-display');
    starsDiv.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const s = document.createElement('span');
        s.textContent = '⭐';
        if (i >= starCount) s.className = 'star inactive';
        starsDiv.appendChild(s);
    }

    const title = document.getElementById('result-title');
    const msg = document.getElementById('result-msg');

    if (starCount === 3) {
        title.textContent = "최고예요! 완벽해요!";
        msg.textContent = "정말 아름다운 글씨를 썼네요!";
        createConfetti();
    } else if (starCount > 0) {
        title.textContent = "참 잘했어요!";
        msg.textContent = "조금만 더 정성껏 써볼까요?";
    } else {
        title.textContent = "어라? 글씨가 없어요";
        msg.textContent = "다시 한 번 써볼까요?";
    }

    // Save progress
    if (starCount > (gameState.stars[gameState.currentChar] || 0)) {
        gameState.stars[gameState.currentChar] = starCount;
        saveProgress();
    }

    resultOverlay.classList.remove('hidden');
}

function nextStage() {
    resultOverlay.classList.add('hidden');
    const list = letters[gameState.category];
    const idx = list.indexOf(gameState.currentChar);
    if (idx < list.length - 1) {
        startPlay(list[idx + 1]);
    } else {
        switchScreen('map');
    }
}

function saveProgress() {
    localStorage.setItem('pretty_handwriting_stars', JSON.stringify(gameState.stars));
}

function loadProgress() {
    const saved = localStorage.getItem('pretty_handwriting_stars');
    if (saved) {
        gameState.stars = JSON.parse(saved);
        updateStats();
    }
}

function updateStats() {
    const total = Object.values(gameState.stars).reduce((a, b) => a + b, 0);
    document.getElementById('total-stars').textContent = total;
}

function createConfetti() {
    const screen = document.getElementById('game-container');
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.top = '-10px';
        confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
        confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

        screen.appendChild(confetti);

        const velocity = Math.random() * 5 + 2;
        const angle = Math.random() * Math.PI * 2;
        let x = 0;
        let y = 0;

        const animation = setInterval(() => {
            y += velocity;
            x += Math.sin(y * 0.1) * 2;
            confetti.style.transform = `translate(${x}px, ${y}px) rotate(${y * 2}deg)`;

            if (y > window.innerHeight) {
                clearInterval(animation);
                confetti.remove();
            }
        }, 16);
    }
}

init();
