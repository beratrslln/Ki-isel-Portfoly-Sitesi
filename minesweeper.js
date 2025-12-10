// minesweeper.js
// Tam çalışan bir Mayın Tarlası (Minesweeper) uygulaması
// Beklenen canvas: <canvas id="minesweeper-canvas" width="200" height="200"></canvas>
// Beklenen global alertModal nesnesi: alertModal.show(title, message)

(function(){
    const canvas = document.getElementById('minesweeper-canvas');
    if (!canvas) return; // Eğer canvas yoksa sessizce çık
    const ctx = canvas.getContext('2d');

    // --- Konfigürasyon ---
    const COLS = 10; // sütun sayısı
    const ROWS = 10; // satır sayısı
    const MINES = 14; // mayın sayısı
    const PADDING = 2; // hücre iç padding

    // hücre boyutu canvas'a göre otomatik hesaplanır
    const CELL_W = Math.floor((canvas.width - 2) / COLS);
    const CELL_H = Math.floor((canvas.height - 2) / ROWS);

    // Oyun durumu
    let board = []; // her hücre: { mine: bool, revealed: bool, flagged: bool, adj: number }
    let started = false; // mayınlar ilk tıklamaya kadar yerleştirilmez (ilk tık güvenli olsun)
    let gameOver = false;
    let cellsToReveal = ROWS * COLS - MINES; // kazanana kadar açılması gereken hücre sayısı

    // Başlat / sıfırla
    function resetMinesweeperCanvas() {
        board = new Array(ROWS * COLS).fill(null).map(() => ({
            mine: false,
            revealed: false,
            flagged: false,
            adj: 0
        }));
        started = false;
        gameOver = false;
        cellsToReveal = ROWS * COLS - MINES;
        drawBoard();
    }

    // İndeks dönüşümleri
    function idx(r, c) { return r * COLS + c; }
    function rcFromIdx(i) { return { r: Math.floor(i / COLS), c: i % COLS }; }

    // Mayın yerleştirme (ilk tıklanan hücre güvenli olsun)
    function placeMines(safeIndex) {
        let placed = 0;
        const total = ROWS * COLS;
        const safeRC = rcFromIdx(safeIndex);

        while (placed < MINES) {
            const candidate = Math.floor(Math.random() * total);
            if (candidate === safeIndex) continue; // ilk tıklanan hücreye mayın koyma
            const cell = board[candidate];
            if (cell.mine) continue;
            cell.mine = true;
            placed++;
        }

        // komşu sayıları hesapla
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const i = idx(r, c);
                if (board[i].mine) continue;
                let count = 0;
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr, nc = c + dc;
                        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
                        if (board[idx(nr, nc)].mine) count++;
                    }
                }
                board[i].adj = count;
            }
        }
    }

    // Hücreyi aç (flood fill ile sıfırsa etrafı aç)
    function revealCell(i) {
        const cell = board[i];
        if (!cell || cell.revealed || cell.flagged) return;

        cell.revealed = true;
        if (!cell.mine) cellsToReveal--;

        if (cell.mine) {
            // patlama
            gameOver = true;
            revealAllMines();
            drawBoard();
            alertModal.show('Oyun Bitti', 'Mayına bastın — kaybettin!');
            return;
        }

        // Eğer komşu 0 ise etrafı aç
        if (cell.adj === 0) {
            const rc = rcFromIdx(i);
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const nr = rc.r + dr, nc = rc.c + dc;
                    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
                    const ni = idx(nr, nc);
                    if (!board[ni].revealed && !board[ni].flagged) revealCell(ni);
                }
            }
        }

        // kazandı mı kontrol et
        if (cellsToReveal === 0 && !gameOver) {
            gameOver = true;
            revealAllMines(true);
            drawBoard();
            alertModal.show('Tebrikler', 'Tüm güvenli hücreleri açtın — KAZANDIN!');
        }
    }

    // Tüm mayınları göster
    function revealAllMines(win = false) {
        for (let i = 0; i < board.length; i++) {
            if (board[i].mine) board[i].revealed = true;
            // kazandıysa mayınların üzerine bayrak koymuş olmasa da işaretli görün
            if (win && board[i].mine) board[i].flagged = true;
        }
    }

    // Bayrak (sağ-tık) toggle
    function toggleFlag(i) {
        const cell = board[i];
        if (!cell || cell.revealed || gameOver) return;
        cell.flagged = !cell.flagged;
        drawBoard();
    }

    // Çizim yardımcıları
    function drawBoard() {
        // temizle
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // arka plan
        ctx.fillStyle = '#fff8dc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // grid çiz
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const x = c * CELL_W + 1;
                const y = r * CELL_H + 1;
                const i = idx(r, c);
                drawCell(i, x, y, CELL_W - 2, CELL_H - 2);
            }
        }
    }

    function drawCell(i, x, y, w, h) {
        const cell = board[i];

        // arka plan
        if (cell.revealed) {
            ctx.fillStyle = '#f3f4f6';
            ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = '#d1d5db';
            ctx.strokeRect(x, y, w, h);

            if (cell.mine) {
                // mayın
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(x + w/2, y + h/2, Math.min(w,h)/4, 0, Math.PI*2);
                ctx.fill();
            } else if (cell.adj > 0) {
                // sayı
                ctx.fillStyle = '#111827';
                ctx.font = `${Math.floor(h*0.6)}px Inter, Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(cell.adj.toString(), x + w/2, y + h/2 + 1);
            }
        } else {
            // kapalı hücre
            ctx.fillStyle = '#93c5fd';
            ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = '#60a5fa';
            ctx.strokeRect(x, y, w, h);

            if (cell.flagged) {
                // bayrak simgesi
                ctx.fillStyle = '#b91c1c';
                ctx.beginPath();
                ctx.moveTo(x + w*0.25, y + h*0.8);
                ctx.lineTo(x + w*0.25, y + h*0.2);
                ctx.lineTo(x + w*0.7, y + h*0.4);
                ctx.lineTo(x + w*0.25, y + h*0.6);
                ctx.closePath();
                ctx.fill();
            }
        }
    }

    // Canvas koordinatından hücre indeksini al
    function indexFromCanvasPos(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const c = Math.floor(x / CELL_W);
        const r = Math.floor(y / CELL_H);
        if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return -1;
        return idx(r, c);
    }

    // Canvas tıklama işleyicileri
    canvas.addEventListener('click', (ev) => {
        if (gameOver) return;
        const i = indexFromCanvasPos(ev.clientX, ev.clientY);
        if (i < 0) return;

        // oyun başlamadıysa mayınları yerleştir (ilk tık güvenli olsun)
        if (!started) {
            placeMines(i);
            started = true;
        }

        revealCell(i);
        drawBoard();
    });

    // sağ tık bayrak
    canvas.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        if (gameOver) return;
        const i = indexFromCanvasPos(ev.clientX, ev.clientY);
        if (i < 0) return;
        toggleFlag(i);
    });

    // çift tık ile etraftakileri aç (açılmış sayı hücresine çift tıklanırsa)
    canvas.addEventListener('dblclick', (ev) => {
        if (gameOver) return;
        const i = indexFromCanvasPos(ev.clientX, ev.clientY);
        if (i < 0) return;
        const cell = board[i];
        if (!cell.revealed || cell.adj === 0) return;

        // etraftaki bayraksayısı equals adj ise diğer komşuları aç
        const rc = rcFromIdx(i);
        let flags = 0;
        const neighbors = [];
        for (let dr = -1; dr <=1; dr++) {
            for (let dc = -1; dc <=1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = rc.r + dr, nc = rc.c + dc;
                if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
                const ni = idx(nr, nc);
                if (board[ni].flagged) flags++;
                neighbors.push(ni);
            }
        }
        if (flags === cell.adj) {
            neighbors.forEach(ni => {
                if (!board[ni].flagged && !board[ni].revealed) revealCell(ni);
            });
            drawBoard();
        }
    });

    // Pencere yeniden boyutlanırsa (canvas boyutu değişmiyorsa bu opsiyonel)
    window.addEventListener('resize', () => {
        drawBoard();
    });

    // Başlangıçta temiz bir board çiz
    resetMinesweeperCanvas();

    // Harici olarak çağrılabilecek fonksiyon adları (HTML'deki reset çağrılarına uyumlu olsun)
    window.resetMinesweeperCanvas = resetMinesweeperCanvas;
    window.initMinesweeper = function() { resetMinesweeperCanvas(); };

})();
