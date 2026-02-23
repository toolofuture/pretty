const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const guideText = document.getElementById('guide-text');
const charGrid = document.getElementById('char-grid');
const clearBtn = document.getElementById('clear-btn');
const saveBtn = document.getElementById('save-btn');
const colorPicker = document.getElementById('color-picker');
const thicknessRange = document.getElementById('thickness');
const categoryBtns = document.querySelectorAll('.category-btn');

// 데이터
const letters = {
    consonant: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'],
    vowel: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', 'ㅐ', 'ㅒ', 'ㅔ', 'ㅖ'],
    word: ['학교', '나비', '우유', '사과', '하늘', '포도', '나무', '오이', '기차', '모자']
};

let currentCategory = 'consonant';
let isDrawing = false;
let lastX = 0;
let lastY = 0;

// 초기화
function init() {
    resizeCanvas();
    renderCharGrid('consonant');
    
    // 이벤트 리스너
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // 터치 지원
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

    clearBtn.addEventListener('click', clearCanvas);
    saveBtn.addEventListener('click', saveImage);

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.type;
            renderCharGrid(currentCategory);
        });
    });

    window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    // 리사이즈 시 그림이 지워지므로 다시 그릴 필요가 있으면 처리 (여기서는 단순하게 유지)
    setupCanvasCtx();
}

function setupCanvasCtx() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = thicknessRange.value;
}

function renderCharGrid(category) {
    charGrid.innerHTML = '';
    letters[category].forEach(char => {
        const div = document.createElement('div');
        div.className = 'char-item';
        div.textContent = char;
        div.addEventListener('click', () => {
            guideText.textContent = char;
            // 글자 길이에 따라 폰트 크기 조절
            if (char.length > 1) {
                guideText.style.fontSize = '180px';
            } else {
                guideText.style.fontSize = '400px';
            }
            clearCanvas();
        });
        charGrid.appendChild(div);
    });
}

function startDrawing(e) {
    isDrawing = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];
}

function draw(e) {
    if (!isDrawing) return;
    
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(e.offsetX, e.offsetY);
    
    // 실시간으로 펜 설정 업데이트
    ctx.strokeStyle = colorPicker.value;
    ctx.lineWidth = thicknessRange.value;
    
    ctx.stroke();
    [lastX, lastY] = [e.offsetX, e.offsetY];
}

function stopDrawing() {
    isDrawing = false;
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function saveImage() {
    // 임시 캔버스를 만들어 배경색과 가이드 글자를 포함해 저장할 수도 있지만,
    // 여기서는 친구가 쓴 것만 이미지로 저장하도록 함.
    const link = document.createElement('a');
    link.download = `내글씨_${guideText.textContent}.png`;
    link.href = canvas.toDataURL();
    link.click();
    
    alert('와! 정말 멋진 글씨에요! 컴퓨터에 저장했어요.');
}

init();
