/*
By Okazz 2025
*/
let palette = ['#e874ae', '#51A0FF', '#f33d15', '#f0f0f0', '#EBB62A', '#4ecdc4'];
let centerX, centerY;
let movers = [];
let gridCount = 32
;
let shapes = [];

// DOM 元素
let iframeModal;
let contentFrame;
let iframeClose;

// 當文件載入完成後設置事件監聽器
document.addEventListener('DOMContentLoaded', () => {
    iframeModal = document.getElementById('iframeModal');
    contentFrame = document.getElementById('contentFrame');
    iframeClose = document.getElementById('iframeClose');
    
    // 測驗系統連結點擊事件
    document.getElementById('link-quiz').addEventListener('click', (e) => {
        e.preventDefault(); // 防止其他事件觸發
        contentFrame.src = 'quiz.html';
        iframeModal.classList.add('visible');
        
        // 禁止捲動主頁面
        document.body.style.overflow = 'hidden';
    });
    
    // 測驗系統筆記連結點擊事件
    document.getElementById('link-quiz-note').addEventListener('click', (e) => {
        e.preventDefault(); // 防止其他事件觸發
        contentFrame.src = 'https://hackmd.io/@BAqJArQbQ7GhqcylqCAvSA/HkeMoCh1Wl';
        iframeModal.classList.add('visible');
        
        // 禁止捲動主頁面
        document.body.style.overflow = 'hidden';
    });
    
    // 關閉按鈕事件
    iframeClose.addEventListener('click', () => {
        iframeModal.classList.remove('visible');
        contentFrame.src = '';
        
        // 恢復主頁面捲動
        document.body.style.overflow = '';
    });
});

function setup() {
    // 建立填滿視窗的畫布
    createCanvas(windowWidth, windowHeight);
    rectMode(CENTER);
    colorMode(HSB, 360, 100, 100, 100);
    centerX = width / 2;
    centerY = height / 2;
    // 使用最小邊長作為網格基準，保留原先方形視覺
    let w = min(width, height);
    createGrid(centerX, centerY, w);
    addMovers(centerX, centerY, w);

    // 綁定按鈕點擊事件
    setupModalControls();
    // 初始化畫面中間的標題動畫（使用 DOM + easing）
    initTitleAnimation();
}

function windowResized() {
    // 當視窗大小改變時重新調整畫布與內容
    resizeCanvas(windowWidth, windowHeight);
    centerX = width / 2;
    centerY = height / 2;
    // 重新建立 shapes 與 movers，避免延續舊的座標
    shapes = [];
    movers = [];
    let w = min(width, height);
    createGrid(centerX, centerY, w);
    addMovers(centerX, centerY, w);
}

// 根據滑鼠位置顯示/隱藏側邊選單
function updateMenuVisibility() {
    const menu = document.getElementById('sideMenu');
    if (!menu) return;

    // 在 p5 中，mouseX 以畫布左上為 (0,0)。
    // 當滑鼠 X 座標小於等於 100 時，顯示選單。
    // 若滑鼠不在左側區域但正在懸停選單上，保持顯示，否則隱藏。
    const inLeftZone = (typeof mouseX !== 'undefined') && mouseX <= 100;

    if (inLeftZone) {
        menu.classList.add('visible');
        menu.setAttribute('aria-hidden', 'false');
    } else {
        // 若使用者仍然把滑鼠移到選單上，維持顯示
        const hovered = menu.matches(':hover');
        if (!hovered) {
            menu.classList.remove('visible');
            menu.setAttribute('aria-hidden', 'true');
        }
    }
}

function draw() {
    background('#000000');

    for (let i of movers) {
        i.run();
    }

    noStroke();
    for (let i of shapes) {
        fill('#ffffff88');
        circle(i.x, i.y, i.w);
    }

    // 更新側邊選單的顯示狀態
    updateMenuVisibility();
}

function easeInOutQuint(x) {
    return x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2;
}

function addMovers(x, y, w) {
    let cellW = w / gridCount;
    for (let i = 0; i < gridCount; i++) {
        for (let j = 0; j < gridCount; j++) {
            let cellX = j * cellW + cellW / 2 + x - (w / 2);
            let cellY = i * cellW + cellW / 2 + y - (w / 2);
            if (random() > 0.5) {
                movers.push(new Mover(cellX, cellY, cellW));
            }
        }
    }
}

function createGrid(x, y, w) {
    let cellW = w / gridCount;
    for (let i = 0; i < gridCount; i++) {
        for (let j = 0; j < gridCount; j++) {
            let cellX = j * cellW + cellW / 2 + x - (w / 2);
            let cellY = i * cellW + cellW / 2 + y - (w / 2);
            shapes.push({ x: cellX, y: cellY, w: cellW * 0.2 });
        }
    }
}

class Mover {
    constructor(x, y, d) {
        this.x = x;
        this.y = y;
        this.d = d;
        this.restTime = int(random(300));
        this.timings = [];
        let t = 0;
        for (let i = 0; i < 10; i++) {
            this.timings.push(t);
            t += 8;
        }

        this.curX1 = this.x;
        this.curY1 = this.y;
        this.curX2 = this.x;
        this.curY2 = this.y;

        this.init();

        this.clrs = palette.slice();
        shuffle(this.clrs, true);

        this.circleD = this.d * 0.6;
    }

    show() {
        strokeWeight(this.circleD);
        stroke(this.clrs[1]);
        line(this.curX1, this.curY1, this.curX2, this.curY2);
    }

    update() {
        if (this.timings[0] < this.timer && this.timer < this.timings[3]) {
            let nrm = norm(this.timer, this.timings[0], this.timings[3] - 1);
            this.curX1 = lerp(this.orgX, this.tgtX, easeInOutQuint(nrm));
            this.curY1 = lerp(this.orgY, this.tgtY, easeInOutQuint(nrm));
        }
        if (this.timings[1] < this.timer && this.timer < this.timings[4]) {
            let nrm = norm(this.timer, this.timings[1], this.timings[4] - 1);
            this.curX2 = lerp(this.orgX, this.tgtX, easeInOutQuint(nrm));
            this.curY2 = lerp(this.orgY, this.tgtY, easeInOutQuint(nrm));
        }
        if (this.timings[4] < this.timer) {
            this.init();
        }
        this.timer++
    }

    init() {
        this.timer = 0;
        this.orgX = this.curX1;
        this.orgY = this.curY1;
        let r = floor(random(4)) * this.d;
        do {
            this.direction = int(random(4)) * (TAU / 4);
            this.tgtX = this.orgX + r * cos(this.direction);
            this.tgtY = this.orgY + r * sin(this.direction);
        } while (
            this.tgtX < 0 || this.tgtX > width ||
            this.tgtY < 0 || this.tgtY > height
        );
        this.timer = -this.restTime;
    }

    run() {
        this.show();
        this.update();
    }
}

// iframe modal 控制
function setupModalControls() {
    // 綁定「第一單元作品」點擊事件
    const workLink = document.getElementById('link-work');
    if (workLink) {
        const url = 'https://liny90596-lab.github.io/20251020/';
        workLink.addEventListener('click', function(e) {
            e.preventDefault();
            openIframe(url);
        });
    }

    // 綁定「第一單元講義」點擊事件
    const s1 = document.getElementById('link-s1');
    if (s1) {
        const url = 'https://hackmd.io/@BAqJArQbQ7GhqcylqCAvSA/S1qFpEColg';
        s1.addEventListener('click', function(e) {
            e.preventDefault();
            openIframe(url);
        });
    }

    // 綁定「作品筆記」點擊事件（顯示指定 HackMD 頁面）
    const workNote = document.getElementById('link-work-note');
    if (workNote) {
        const urlWorkNote = 'https://hackmd.io/@BAqJArQbQ7GhqcylqCAvSA/H1L5HDBxbx';
        workNote.addEventListener('click', function(e) {
            e.preventDefault();
            openIframe(urlWorkNote);
        });
    }

    // 綁定「淡江大學」點擊事件
    const tkuLink = document.getElementById('link-tku');
    if (tkuLink) {
        const url = 'https://www.tku.edu.tw/';
        tkuLink.addEventListener('click', function(e) {
            e.preventDefault();
            openIframe(url);
        });
    }
    // 綁定「教育科技系」子選單點擊事件
    const tkuEt = document.getElementById('link-tku-et');
    if (tkuEt) {
        const urlEt = 'https://www.et.tku.edu.tw/';
        tkuEt.addEventListener('click', function(e) {
            e.preventDefault();
            openIframe(urlEt);
        });
    }
}

// 開啟 iframe
function openIframe(url) {
    const modal = document.getElementById('iframeModal');
    const frame = document.getElementById('contentFrame');
    if (!modal || !frame) return;
    frame.src = url;
    modal.classList.add('visible');
    modal.setAttribute('aria-hidden', 'false');
}

// 關閉 iframe
function closeIframe() {
    const modal = document.getElementById('iframeModal');
    const frame = document.getElementById('contentFrame');
    if (!modal || !frame) return;
    modal.classList.remove('visible');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => { frame.src = ''; }, 200);
}

// ------------------ Title animation (DOM) ------------------
function easeOutBounce(x) {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (x < 1 / d1) {
        return n1 * x * x;
    } else if (x < 2 / d1) {
        x -= 1.5 / d1;
        return n1 * x * x + 0.75;
    } else if (x < 2.5 / d1) {
        x -= 2.25 / d1;
        return n1 * x * x + 0.9375;
    } else {
        x -= 2.625 / d1;
        return n1 * x * x + 0.984375;
    }
}

function easeInOutQuad(x) {
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function initTitleAnimation() {
    const titleEl = document.getElementById('tku-title');
    const boxEl = document.getElementById('tku-title-box');
    if (!titleEl || !boxEl) return;

    // 以視窗最小邊為基準，文字大小已由 CSS 設為 10vmin
    // jumpDistance: 文字向上跳動的像素距離（確保不超出方框）
    function computeJump() {
        const fs = parseFloat(getComputedStyle(titleEl).fontSize) || (Math.min(window.innerWidth, window.innerHeight) / 10);
        // 保守跳動距離為字高的 1.2 ~ 1.8 倍，並且不超過 box 高的一半
        const textH = fs * 1.0;
        const boxH = boxEl.getBoundingClientRect().height;
        const maxAllowed = Math.max(8, (boxH / 2) - 8);
        return Math.min(maxAllowed, Math.max(1.2 * textH, 0.15 * window.innerHeight));
    }

    let jump = computeJump();
    window.addEventListener('resize', () => { jump = computeJump(); });

    // State machine for animation: 'up' -> hold -> 'down' -> wait -> repeat
    const durationUp = 800; // ms, 使用 easeOutBounce
    const durationDown = 800; // ms, 使用 easeInOutQuad
    const holdMs = 3000; // 停滯 3 秒
    const waitAfterDown = 1500; // 向下回到原位後再等待一段時間

    let state = 'wait';
    let startT = 0;

    function setTranslateY(v) {
        titleEl.style.transform = `translateY(${v}px)`;
    }

    function tick(now) {
        if (!startT) startT = now;
        const elapsed = now - startT;

        if (state === 'up') {
            const t = Math.min(1, elapsed / durationUp);
            const v = easeOutBounce(t);
            setTranslateY(-v * jump);
            if (t >= 1) {
                state = 'hold';
                startT = 0;
                setTimeout(() => {
                    state = 'down';
                    startT = 0;
                    requestAnimationFrame(tick);
                }, holdMs);
                return; // stop this frame; hold will resume later
            }
        } else if (state === 'down') {
            const t = Math.min(1, elapsed / durationDown);
            const v = easeInOutQuad(t);
            // from -jump -> 0: y = -jump * (1 - v)
            setTranslateY(-jump * (1 - v));
            if (t >= 1) {
                setTranslateY(0);
                state = 'wait';
                startT = 0;
                setTimeout(() => {
                    state = 'up';
                    startT = 0;
                    requestAnimationFrame(tick);
                }, waitAfterDown);
                return;
            }
        } else if (state === 'wait') {
            // initial delay before first jump
            setTranslateY(0);
            // start first jump shortly
            setTimeout(() => { state = 'up'; startT = 0; requestAnimationFrame(tick); }, 600);
            return;
        }

        requestAnimationFrame(tick);
    }

    // start
    requestAnimationFrame(tick);
}