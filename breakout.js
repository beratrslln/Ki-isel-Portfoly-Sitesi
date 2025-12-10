// breakout.js - Güncellenmiş - Tuğla kırıldıkça yukarıdan yeni satır eklenir.
// Mobil dokunmatik & fare desteği, requestAnimationFrame ile akıcı animasyon.

const BREAKOUT_CANVAS_WIDTH = 500;
const BREAKOUT_CANVAS_HEIGHT = 300;
const PADDLE_HEIGHT = 10;
const PADDLE_WIDTH = 75;
const BRICK_COLUMN_COUNT = 5;
const BRICK_WIDTH = 75;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 10;
const BRICK_OFFSET_TOP = 30;
const BRICK_OFFSET_LEFT = 30;
const BALL_RADIUS = 8;

const MAX_BRICK_ROWS = 8; // İstersen değiştir — maksimum satır sayısı
// Başlangıç satırı (değişken)
let brickRowCount = 3;

let canvas, ctx;
let paddleX, x, y, dx, dy;
let rightPressed = false;
let leftPressed = false;
let bricks = []; // bricks[column][row]
let score = 0;
let lives = 3;
let gameActiveBreakout = false;
let breakoutStatusElement;
let animationId = null;

// Touch / mouse global pozisyon
window.touchMoveX = null;

// Tuğlaları oluştur
function initializeBricks() {
    bricks = [];
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            bricks[c][r] = { x: 0, y: 0, status: 1 }; // status=1: var
        }
    }
}

// Oyunu başlangıç durumuna ayarla
function initializeBreakoutGame() {
    canvas = document.getElementById("breakout-canvas");
    if (!canvas) return;

    ctx = canvas.getContext("2d");
    // Canvas genişliğini mobilde uygun hale getir
    canvas.width = window.innerWidth > 600 ? BREAKOUT_CANVAS_WIDTH : Math.floor(window.innerWidth * 0.92);
    canvas.height = BREAKOUT_CANVAS_HEIGHT;

    breakoutStatusElement = document.getElementById("breakout-status");

    // Oyun değişkenlerini sıfırla
    x = canvas.width / 2;
    y = canvas.height - 30;
    dx = 3; // X hızı
    dy = -3; // Y hızı
    paddleX = (canvas.width - PADDLE_WIDTH) / 2;
    score = 0;
    lives = 3;

    // brickRowCount başlangıç değeri korunur (global). Eğer istersen buraya reset koy.
    initializeBricks();
    setupMobileControls(); // Mobil/fare kontrolleri
    updateStatusText('Oyuna hazır. Başlat butonuna bas!');
}

// Tuğla üstten ekleme: her sütuna en başa (0.index) bir tuğla ekler ve satır sayısını artırır
function addRowAtTop() {
    if (brickRowCount >= MAX_BRICK_ROWS) {
        // maksimuma ulaştı, yeni satır eklenmeyecek
        return;
    }
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        // sütunda en başa bir tuğla ekle (diğerleri otomatik olarak aşağı kayar)
        bricks[c].unshift({ x: 0, y: 0, status: 1 });
    }
    brickRowCount++;
}

// Çarpma kontrolü (güncel satır sayısına göre)
function collisionDetection() {
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b && b.status === 1) {
                // brick konumunu hesapla
                const brickX = (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT;
                const brickY = (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP;
                b.x = brickX;
                b.y = brickY;

                // Topun tuğlaya çarpma kontrolü (topun merkez koordinatına göre)
                if (x + BALL_RADIUS > brickX && x - BALL_RADIUS < brickX + BRICK_WIDTH &&
                    y + BALL_RADIUS > brickY && y - BALL_RADIUS < brickY + BRICK_HEIGHT) {

                    // topun hangi taraftan çarptığını kaba olarak tespit edip yönünü çevir
                    // basitçe Y hızını ters çeviriyoruz
                    dy = -dy;

                    // tuğlayı yok et
                    b.status = 0;
                    score++;

                    // tuğla kırıldığında üstten yeni satır ekle (oyunu zenginleştirir)
                    addRowAtTop();

                    // status text güncelle
                    updateStatusText(`Puan: ${score} — Satırlar: ${brickRowCount}`);

                    // çarpma sonrası erken çık (aynı döngüde birden fazla brick kırılmasını önler)
                    return;
                }
            }
        }
    }
}

function drawBall() {
    ctx.beginPath();
    ctx.arc(x, y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#ff6347";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - PADDLE_HEIGHT - 5, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillStyle = "#4f46e5";
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < BRICK_COLUMN_COUNT; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            const b = bricks[c][r];
            if (b && b.status === 1) {
                const brickX = (c * (BRICK_WIDTH + BRICK_PADDING)) + BRICK_OFFSET_LEFT;
                const brickY = (r * (BRICK_HEIGHT + BRICK_PADDING)) + BRICK_OFFSET_TOP;
                b.x = brickX;
                b.y = brickY;

                ctx.beginPath();
                ctx.rect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT);
                // renk varyasyonu için basit bir seçenek
                ctx.fillStyle = `hsl(${(r * 40 + c * 20) % 360} 60% 50%)`;
                ctx.fill();
                ctx.closePath();
            }
        }
    }
}

function drawScore() {
    ctx.font = "16px Inter, sans-serif";
    ctx.fillStyle = "#3b82f6";
    ctx.fillText("Puan: " + score, 8, 20);
}

function drawLives() {
    ctx.font = "16px Inter, sans-serif";
    ctx.fillStyle = "#ef4444";
    ctx.fillText("Can: " + lives, canvas.width - 70, 20);
}

function updateStatusText(text) {
    if (breakoutStatusElement) breakoutStatusElement.innerHTML = text;
}

// Ana çizim ve güncelleme döngüsü (requestAnimationFrame)
function gameLoop() {
    if (!gameActiveBreakout) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBricks();
    drawBall();
    drawPaddle();
    drawScore();
    drawLives();

    collisionDetection();

    // duvar çarpması
    if (x + dx > canvas.width - BALL_RADIUS || x + dx < BALL_RADIUS) {
        dx = -dx;
    }
    if (y + dy < BALL_RADIUS) {
        dy = -dy;
    } else if (y + dy > canvas.height - BALL_RADIUS) {
        // paddle ile çarpışma kontrolü
        if (x > paddleX && x < paddleX + PADDLE_WIDTH) {
            dy = -dy;
            // hafif açısal etki: paddle'ın ortasından mı verilen mi kontrol et
            const hitPos = x - (paddleX + PADDLE_WIDTH / 2);
            dx = dx + (hitPos * 0.07); // küçük açı etkisi
        } else {
            // top düştü: can azalır ve pozisyon resetlenir
            lives--;
            if (lives <= 0) {
                updateStatusText(`OYUN BİTTİ — Puan: ${score}`);
                endBreakoutGame(false);
                return;
            } else {
                // reset pozisyon
                x = canvas.width / 2;
                y = canvas.height - 30;
                dx = 3 * (Math.random() > 0.5 ? 1 : -1);
                dy = -3;
                paddleX = (canvas.width - PADDLE_WIDTH) / 2;
            }
        }
    }

    // Raket hareketi (klavye)
    if (rightPressed && paddleX < canvas.width - PADDLE_WIDTH) {
        paddleX += 7;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= 7;
    } else if (window.touchMoveX !== undefined && window.touchMoveX !== null) {
        // dokunma/fare pozisyonu canvas referansına göre ayarlandı
        const newPaddleX = window.touchMoveX - PADDLE_WIDTH / 2;
        // sınır kontrolü
        paddleX = Math.max(0, Math.min(canvas.width - PADDLE_WIDTH, newPaddleX));
    }

    x += dx;
    y += dy;

    // tekrar çiz
    animationId = requestAnimationFrame(gameLoop);
}

// ===================================
// KONTROL YÖNETİMİ
// ===================================

// Klavye olayları
function keyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = true;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = true;
    }
}
function keyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") {
        rightPressed = false;
    } else if (e.key === "Left" || e.key === "ArrowLeft") {
        leftPressed = false;
    }
}
document.addEventListener("keydown", keyDownHandler, false);
document.addEventListener("keyup", keyUpHandler, false);

// Mobil / dokunmatik / fare kontrolleri
function setupMobileControls() {
    if (!canvas) return;

    // Touchstart: engelleme ve pozisyon al (başlatmak için kullanılabilir)
    canvas.addEventListener('touchstart', function (e) {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        window.touchMoveX = touchX;
    }, { passive: false });

    canvas.addEventListener('touchmove', function (e) {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        window.touchMoveX = touchX;
    }, { passive: false });

    canvas.addEventListener('touchend', function (e) {
        e.preventDefault();
        // dokunma sona erdiğinde hareketi sıfırla
        window.touchMoveX = null;
    }, { passive: false });

    // Fare hareketi (masaüstü)
    canvas.addEventListener('mousemove', function (e) {
        const rect = canvas.getBoundingClientRect();
        window.touchMoveX = e.clientX - rect.left;
    });
}

// Oyunu durdur
function endBreakoutGame(win) {
    gameActiveBreakout = false;
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    if (breakoutStatusElement) breakoutStatusElement.innerHTML = win ? "Kazandın! Yeniden oyna." : "Oyunu kaybettin. Yeniden oyna.";
}

// HTML butonundan çağrılacak ana başlatma fonksiyonu
window.startBreakoutGame = function () {
    // eğer aktifse önce bitir
    if (gameActiveBreakout) {
        endBreakoutGame(false);
    }

    // baz alınan başlangıç satır sayısını resetlemek istersen buradan yapabilirsin:
    brickRowCount = 3; // istersen başlangıca döndür
    initializeBreakoutGame();

    gameActiveBreakout = true;
    if (animationId) cancelAnimationFrame(animationId);
    animationId = requestAnimationFrame(gameLoop);
    updateStatusText('Ok tuşları veya parmak/fare ile oynayın!');
};

// Sadece canvas'ı temizleyen yardımcı fonksiyon (sekme değişimlerinde kullan)
window.resetBreakoutCanvas = function () {
    const c = document.getElementById('breakout-canvas');
    if (!c) return;
    const ctx2 = c.getContext('2d');
    ctx2.fillStyle = '#ecfdf5';
    ctx2.fillRect(0, 0, c.width, c.height);
    ctx2.fillStyle = '#10b981';
    ctx2.font = '20px Inter, sans-serif';
    ctx2.fillText('Breakout Oyunu Hazır!', 20, 110);
};

// Eğer sayfa yeniden boyutlandığında canvas genişliği değişirse paddle ve topu merkezle
window.addEventListener('resize', function () {
    if (!canvas) return;
    const oldWidth = canvas.width;
    const newWidth = window.innerWidth > 600 ? BREAKOUT_CANVAS_WIDTH : Math.floor(window.innerWidth * 0.92);
    if (newWidth !== oldWidth) {
        // yeniden başlatmak daha stabil — dilersen burada daha sofistike yeniden ölçekleme yapılır
        if (gameActiveBreakout) {
            // aktifse oyunu yeniden başlat (kaydetmek istersen farklı yapılır)
            startBreakoutGame();
        } else {
            resetBreakoutCanvas();
        }
    }
});
