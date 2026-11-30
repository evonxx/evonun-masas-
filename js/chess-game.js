/**
 * MasaVerse 3D — Satranç 3D (Mermer/Ahşap VIP 1v1 Prestij Düellosu)
 * Tam kurallı satranç motoru (Rok, Geçerken Alma, Terfi, Şah/Mat/Pat),
 * 4 Tahta Teması, 4 Piyon/Taş Şekli (GUI Çizim SVG + 3D Modeller),
 * Akıllı Alpha-Beta Yapay Zeka ve Online 1v1 P2P Senkronizasyon.
 */
(function () {
    const CHESS_BOARD_THEMES = {
        marble: {
            id: 'marble',
            name: 'Mermer VIP',
            desc: 'Krem & Antrasit Mermer',
            light: 0xf1ede4,
            dark: 0x262b33,
            frame: 0x1e140a,
            trim: 0xd4af37,
            swatchLight: '#f1ede4',
            swatchDark: '#262b33'
        },
        walnut: {
            id: 'walnut',
            name: 'Ceviz Ahşap',
            desc: 'Akçaağaç & Koyu Ceviz',
            light: 0xe6c79c,
            dark: 0x5c3317,
            frame: 0x3b1f0d,
            trim: 0xc59b27,
            swatchLight: '#e6c79c',
            swatchDark: '#5c3317'
        },
        emerald: {
            id: 'emerald',
            name: 'Zümrüt & Altın',
            desc: 'Krem & Kraliyet Zümrüt',
            light: 0xf4f1de,
            dark: 0x115e40,
            frame: 0x0a2e20,
            trim: 0xfacc15,
            swatchLight: '#f4f1de',
            swatchDark: '#115e40'
        },
        obsidian: {
            id: 'obsidian',
            name: 'Gece Obsidiyen',
            desc: 'Gümüş & Karbon Siyah',
            light: 0xcbd5e1,
            dark: 0x0f172a,
            frame: 0x020617,
            trim: 0x38bdf8,
            swatchLight: '#cbd5e1',
            swatchDark: '#0f172a'
        }
    };

    const CHESS_PIECE_STYLES = {
        classic: { id: 'classic', name: 'Klasik Staunton', desc: 'Geleneksel Turnuva' },
        royal: { id: 'royal', name: 'Kraliyet Kristal', desc: 'Altın Yakalı Faset' },
        modern: { id: 'modern', name: 'Modern Minimal', desc: 'Geometrik Mimari' },
        imperial: { id: 'imperial', name: 'İmparatorluk', desc: 'Kubbeli VIP Tasarım' }
    };

    const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
    const PIECE_NAMES_TR = { k: 'Şah', q: 'Vezir', r: 'Kale', b: 'Fil', n: 'At', p: 'Piyon' };

    function getChessPieceSvg(type, color = 'w', style = 'classic', sizeClass = '') {
        const fill = color === 'w' ? '#f8fafc' : '#1e293b';
        const stroke = color === 'w' ? '#334155' : '#facc15';
        const accent = style === 'royal' ? '#f59e0b' : (style === 'imperial' ? '#fbbf24' : (color === 'w' ? '#94a3b8' : '#38bdf8'));
        const baseShape = style === 'royal'
            ? `<polygon points="10,42 14,35 34,35 38,42" fill="${accent}" stroke="${stroke}" stroke-width="1.6"/>`
            : `<rect x="10" y="36" width="28" height="6" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;

        let body = '';
        if (type === 'p') {
            if (style === 'modern') {
                body = `<polygon points="24,10 31,20 17,20" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/><rect x="18" y="20" width="12" height="16" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
            } else if (style === 'imperial') {
                body = `<path d="M24 8 L28 15 C30 18, 29 22, 24 23 C19 22, 18 18, 20 15 Z" fill="${accent}" stroke="${stroke}" stroke-width="1.5"/><path d="M18 23 L15 36 H33 L30 23 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
            } else {
                body = `<circle cx="24" cy="14" r="5.5" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/><path d="M18 21 C18 26, 15 31, 15 36 H33 C33 31, 30 26, 30 21 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
            }
        } else if (type === 'r') {
            body = `<path d="M14 10 H18 V14 H22 V10 H26 V14 H30 V10 H34 V18 L31 21 V36 H17 V21 L14 18 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/><line x1="17" y1="22" x2="31" y2="22" stroke="${accent}" stroke-width="2"/>`;
        } else if (type === 'n') {
            body = `<path d="M16 36 L19 23 C15 21, 14 15, 20 11 L22 7 L26 11 C32 12, 34 19, 31 24 L27 25 L32 36 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="22" cy="15" r="1.5" fill="${accent}"/>`;
        } else if (type === 'b') {
            body = `<circle cx="24" cy="8.5" r="2.6" fill="${accent}" stroke="${stroke}" stroke-width="1.2"/><path d="M24 11 C18 16, 17 24, 19 28 L16 36 H32 L29 28 C31 24, 30 16, 24 11 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/><line x1="21" y1="18" x2="27" y2="24" stroke="${accent}" stroke-width="1.8" stroke-linecap="round"/>`;
        } else if (type === 'q') {
            body = `<circle cx="13" cy="13" r="2" fill="${accent}"/><circle cx="19" cy="10" r="2" fill="${accent}"/><circle cx="24" cy="9" r="2.2" fill="${accent}"/><circle cx="29" cy="10" r="2" fill="${accent}"/><circle cx="35" cy="13" r="2" fill="${accent}"/><path d="M14 15 L18 26 L24 13 L30 26 L34 15 L31 36 H17 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>`;
        } else if (type === 'k') {
            body = `<path d="M24 5 V13 M20 9 H28" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/><path d="M15 17 C15 13, 33 13, 33 17 L30 24 L32 36 H16 L18 24 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/><line x1="18" y1="24" x2="30" y2="24" stroke="${accent}" stroke-width="2"/>`;
        }
        return `<svg class="${sizeClass}" viewBox="0 0 48 48" fill="none">${body}${baseShape}</svg>`;
    }

    class ChessGame {
        constructor(app) {
            this.app = app;
            this.active = false;
            this.isOnline = false;
            this.isHost = true;
            this.myColor = 'w';
            this.turn = 'w';
            this.botDifficulty = parseInt(localStorage.getItem('mv_chess_diff') || '2', 10) || 2;
            this.boardTheme = localStorage.getItem('mv_chess_board') || 'marble';
            this.pieceStyle = localStorage.getItem('mv_chess_piece') || 'classic';

            this.board = []; // 8x8: null or { type, color }
            this.castling = { wK: true, wQ: true, bK: true, bQ: true };
            this.enPassant = null; // { r, c }
            this.selected = null;
            this.legalMoves = [];
            this.lastMove = null;
            this.capturedByW = [];
            this.capturedByB = [];
            this.moveHistory = [];
            this.gameOver = false;
            this.pendingPromotion = null;
            this._botTimer = null;

            this.chessGroup = null;
            this.squareMeshes = [];
            this.pieceMeshes = [];
            this.highlightMeshes = [];
            this._pointerBound = false;

            this.bindUI();
        }

        bindUI() {
            const bind = (id, fn) => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('click', fn);
            };

            bind('btn-chess-exit', () => this.exitToLobby());
            bind('btn-chess-restart', () => {
                if (this.isOnline) {
                    this.app.notify('Online maçta yeniden başlatmak için odadan çıkıp yeni el başlatabilirsiniz.', 'info');
                    return;
                }
                this.startSoloGame();
            });
            bind('btn-chess-style-ingame', () => this.openStyleModal(false));
            bind('btn-close-chess-style', () => this.closeStyleModal());
            bind('btn-chess-style-play', () => {
                this.closeStyleModal();
                if (!this.active) this.startSoloGame();
                else this.rebuildBoardAndPieces();
            });
            bind('btn-chess-hint', () => this.showBestMoveHint());
            bind('btn-chess-draw', () => this.offerDraw());
            bind('btn-chess-resign', () => this.resignMatch());
            bind('btn-chess-end-rematch', () => {
                const em = document.getElementById('chess-end-modal');
                if (em) em.classList.add('hidden');
                if (this.isOnline) {
                    this.exitToLobby();
                } else {
                    this.startSoloGame();
                }
            });
            bind('btn-chess-end-lobby', () => {
                const em = document.getElementById('chess-end-modal');
                if (em) em.classList.add('hidden');
                this.exitToLobby();
            });

            document.querySelectorAll('#chess-diff-row .chess-diff-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.botDifficulty = parseInt(btn.getAttribute('data-diff') || '2', 10);
                    localStorage.setItem('mv_chess_diff', String(this.botDifficulty));
                    document.querySelectorAll('#chess-diff-row .chess-diff-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
            });
        }

        openStyleModal(fromLobby = true) {
            const modal = document.getElementById('chess-style-modal');
            if (!modal) return;
            const playBtn = document.getElementById('btn-chess-style-play');
            if (playBtn) playBtn.innerText = fromLobby ? '▶ Bu Stille Başlat' : '✓ Görünümü Uygula';

            const bGrid = document.getElementById('chess-board-theme-grid');
            if (bGrid) {
                bGrid.innerHTML = Object.values(CHESS_BOARD_THEMES).map(t => `
                    <div class="chess-style-card ${this.boardTheme === t.id ? 'is-selected' : ''}" data-board-theme="${t.id}">
                        <div class="chess-board-swatch">
                            <div style="background:${t.swatchLight}"></div><div style="background:${t.swatchDark}"></div>
                            <div style="background:${t.swatchDark}"></div><div style="background:${t.swatchLight}"></div>
                        </div>
                        <strong>${t.name}</strong>
                        <span>${t.desc}</span>
                    </div>
                `).join('');
                bGrid.querySelectorAll('.chess-style-card').forEach(card => {
                    card.addEventListener('click', () => {
                        this.boardTheme = card.getAttribute('data-board-theme');
                        localStorage.setItem('mv_chess_board', this.boardTheme);
                        this.openStyleModal(fromLobby);
                        if (this.active) this.rebuildBoardAndPieces();
                    });
                });
            }

            const pGrid = document.getElementById('chess-piece-style-grid');
            if (pGrid) {
                pGrid.innerHTML = Object.values(CHESS_PIECE_STYLES).map(s => `
                    <div class="chess-style-card ${this.pieceStyle === s.id ? 'is-selected' : ''}" data-piece-style="${s.id}">
                        <div class="chess-piece-preview-svg">${getChessPieceSvg('k', 'w', s.id, 'chess-piece-preview-svg')}</div>
                        <strong>${s.name}</strong>
                        <span>${s.desc}</span>
                    </div>
                `).join('');
                pGrid.querySelectorAll('.chess-style-card').forEach(card => {
                    card.addEventListener('click', () => {
                        this.pieceStyle = card.getAttribute('data-piece-style');
                        localStorage.setItem('mv_chess_piece', this.pieceStyle);
                        this.openStyleModal(fromLobby);
                        if (this.active) this.rebuildBoardAndPieces();
                    });
                });
            }

            document.querySelectorAll('#chess-diff-row .chess-diff-btn').forEach(b => {
                b.classList.toggle('active', parseInt(b.getAttribute('data-diff'), 10) === this.botDifficulty);
            });

            modal.classList.remove('hidden');
        }

        closeStyleModal() {
            const modal = document.getElementById('chess-style-modal');
            if (modal) modal.classList.add('hidden');
        }

        // ==========================================
        // BAŞLATMA VE ÇIKIŞ
        // ==========================================

        startSoloGame() {
            this.isOnline = false;
            this.isHost = true;
            this.myColor = 'w';
            this._initMatchState('Sen (Beyaz)', this._getBotLabel());
        }

        startOnlineGame(isHost, myColor, whiteName, blackName) {
            this.isOnline = true;
            this.isHost = !!isHost;
            this.myColor = myColor || (isHost ? 'w' : 'b');
            this._initMatchState(whiteName || 'Beyaz', blackName || 'Siyah');
        }

        _getBotLabel() {
            if (this.botDifficulty === 1) return 'Çırak Bot';
            if (this.botDifficulty === 3) return 'Büyükusta Bot';
            return 'Usta Bot';
        }

        _initMatchState(whiteName, blackName) {
            this.active = true;
            this.gameOver = false;
            this.turn = 'w';
            this.selected = null;
            this.legalMoves = [];
            this.lastMove = null;
            this.capturedByW = [];
            this.capturedByB = [];
            this.moveHistory = [];
            this.castling = { wK: true, wQ: true, bK: true, bQ: true };
            this.enPassant = null;
            if (this._botTimer) clearTimeout(this._botTimer);

            this.board = this._createInitialBoard();

            if (this.app.hideLobby) this.app.hideLobby();
            if (this.app.uiOverlay) this.app.uiOverlay.classList.add('hidden');
            const ui = document.getElementById('chess-ui-layer');
            if (ui) ui.classList.remove('hidden');
            const endModal = document.getElementById('chess-end-modal');
            if (endModal) endModal.classList.add('hidden');

            const selfNameEl = document.getElementById('chess-self-name');
            const oppNameEl = document.getElementById('chess-opp-name');
            const selfDot = document.getElementById('chess-self-dot');
            const oppDot = document.getElementById('chess-opp-dot');
            if (selfNameEl) selfNameEl.innerText = this.myColor === 'w' ? whiteName : blackName;
            if (oppNameEl) oppNameEl.innerText = this.myColor === 'w' ? blackName : whiteName;
            if (selfDot) selfDot.className = `chess-color-dot ${this.myColor === 'w' ? 'dot-white' : 'dot-black'}`;
            if (oppDot) oppDot.className = `chess-color-dot ${this.myColor === 'w' ? 'dot-black' : 'dot-white'}`;

            if (this.app.renderer && typeof this.app.renderer.setTableMode === 'function') {
                this.app.renderer.setTableMode('chess');
            }
            this._positionChessCamera();
            this.rebuildBoardAndPieces();
            this._bindCanvasPointer();
            this.updateHUD();
        }

        exitToLobby() {
            this.active = false;
            if (this._botTimer) clearTimeout(this._botTimer);
            const ui = document.getElementById('chess-ui-layer');
            if (ui) ui.classList.add('hidden');
            const promo = document.getElementById('chess-promo-modal');
            if (promo) promo.classList.add('hidden');
            if (this.chessGroup && this.app.renderer && this.app.renderer.scene) {
                this.app.renderer.scene.remove(this.chessGroup);
                this.chessGroup = null;
            }
            if (this.app.mp && this.app.mp.isOnline()) {
                this.app.mp.disconnect(false);
            }
            if (this.app.openGameLobby) {
                this.app.openGameLobby('chess');
            }
        }

        _positionChessCamera() {
            const r = this.app.renderer;
            if (!r || !r.camera) return;
            const zSign = (this.myColor === 'b') ? -1 : 1;
            r.camera.position.set(0, 12.2, 4.5 * zSign);
            r.camera.lookAt(0, 0.2, 0.35 * zSign);
        }

        _createInitialBoard() {
            const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
            const b = Array.from({ length: 8 }, () => new Array(8).fill(null));
            for (let c = 0; c < 8; c++) {
                b[0][c] = { type: back[c], color: 'b' };
                b[1][c] = { type: 'p', color: 'b' };
                b[6][c] = { type: 'p', color: 'w' };
                b[7][c] = { type: back[c], color: 'w' };
            }
            return b;
        }

        // ==========================================
        // 3D TAHTA & GUI ŞEKİLLİ TAŞ İNŞASI
        // ==========================================

        _createGuiBoardTexture(theme) {
            const size = 2048;
            const c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            const ctx = c.getContext('2d');

            const pad = 128; // Dış koordinat çerçevesi
            const gridSpan = size - pad * 2;
            const cell = gridSpan / 8;

            // Dış VIP Çerçeve Zemini
            const frameHex = '#' + theme.frame.toString(16).padStart(6, '0');
            const trimHex = '#' + theme.trim.toString(16).padStart(6, '0');
            const lightHex = '#' + theme.light.toString(16).padStart(6, '0');
            const darkHex = '#' + theme.dark.toString(16).padStart(6, '0');

            const bgGrad = ctx.createLinearGradient(0, 0, size, size);
            bgGrad.addColorStop(0, frameHex);
            bgGrad.addColorStop(0.5, '#111827');
            bgGrad.addColorStop(1, frameHex);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, size, size);

            // Çift Altın/Gümüş İç Çerçeve Çizgisi
            ctx.strokeStyle = trimHex;
            ctx.lineWidth = 8;
            ctx.strokeRect(24, 24, size - 48, size - 48);
            ctx.lineWidth = 5;
            ctx.strokeRect(pad - 10, pad - 10, gridSpan + 20, gridSpan + 20);

            // Köşe Elmas Süslemeleri
            [
                [64, 64], [size - 64, 64], [64, size - 64], [size - 64, size - 64]
            ].forEach(([cx, cy]) => {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(Math.PI / 4);
                ctx.fillStyle = trimHex;
                ctx.fillRect(-14, -14, 28, 28);
                ctx.fillStyle = frameHex;
                ctx.fillRect(-6, -6, 12, 12);
                ctx.restore();
            });

            // 8x8 Kareler (GUI Kabartma & Damar Dokulu)
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const isLight = (row + col) % 2 === 0;
                    const x = pad + col * cell;
                    const y = pad + row * cell;

                    ctx.fillStyle = isLight ? lightHex : darkHex;
                    ctx.fillRect(x, y, cell, cell);

                    // Doğal taş/ahşap damarı
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(x, y, cell, cell);
                    ctx.clip();
                    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
                    ctx.lineWidth = 3;
                    for (let k = 0; k < 4; k++) {
                        ctx.beginPath();
                        ctx.moveTo(x, y + k * (cell / 3));
                        ctx.bezierCurveTo(x + cell * 0.35, y + k * (cell / 3) + 14, x + cell * 0.65, y + k * (cell / 3) - 14, x + cell, y + k * (cell / 3));
                        ctx.stroke();
                    }
                    // İç parlaklık & gölge çerçevesi
                    ctx.strokeStyle = isLight ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.08)';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
                    ctx.restore();
                }
            }

            // Koordinat Harfleri (A-H) ve Sayılar (1-8)
            ctx.fillStyle = trimHex;
            ctx.font = 'bold 46px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const files = 'ABCDEFGH';
            for (let i = 0; i < 8; i++) {
                const cx = pad + i * cell + cell / 2;
                const cy = pad + i * cell + cell / 2;
                ctx.fillText(files[i], cx, size - pad / 2 + 6);
                ctx.fillText(files[i], cx, pad / 2 - 6);
                ctx.fillText(String(8 - i), pad / 2 - 6, cy);
                ctx.fillText(String(8 - i), size - pad / 2 + 6, cy);
            }

            const tex = new THREE.CanvasTexture(c);
            tex.anisotropy = 8;
            return tex;
        }

        rebuildBoardAndPieces() {
            const r = this.app.renderer;
            if (!r || !r.scene || typeof THREE === 'undefined') return;

            if (this.chessGroup) {
                r.scene.remove(this.chessGroup);
            }
            this.chessGroup = new THREE.Group();
            this.squareMeshes = [];
            this.pieceMeshes = [];
            this.highlightMeshes = [];

            const theme = CHESS_BOARD_THEMES[this.boardTheme] || CHESS_BOARD_THEMES.marble;
            const sqSize = 2.15;
            const boardSpan = sqSize * 8;
            const fullSpan = boardSpan + sqSize * 1.15;

            // Alt Kalın VIP Gövde
            const baseGeo = new THREE.BoxGeometry(fullSpan + 0.3, 0.56, fullSpan + 0.3);
            const baseMat = new THREE.MeshStandardMaterial({ color: theme.frame, roughness: 0.35, metalness: 0.25 });
            const baseMesh = new THREE.Mesh(baseGeo, baseMat);
            baseMesh.position.y = -0.26;
            baseMesh.receiveShadow = true;
            this.chessGroup.add(baseMesh);

            // GUI Çizimli Yüksek Çözünürlüklü Tahta Yüzeyi
            const guiTex = this._createGuiBoardTexture(theme);
            const topGeo = new THREE.PlaneGeometry(fullSpan, fullSpan);
            const topMat = new THREE.MeshStandardMaterial({ map: guiTex, roughness: 0.28, metalness: 0.1 });
            const topMesh = new THREE.Mesh(topGeo, topMat);
            topMesh.rotation.x = -Math.PI / 2;
            topMesh.position.y = 0.03;
            topMesh.receiveShadow = true;
            this.chessGroup.add(topMesh);

            // Tıklama (Raycast) için görünmez hassas kare katmanı
            const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
            const sqGeo = new THREE.PlaneGeometry(sqSize, sqSize);

            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const sqMesh = new THREE.Mesh(sqGeo, hitMat);
                    const { x, z } = this._rcToWorld(row, col, sqSize);
                    sqMesh.rotation.x = -Math.PI / 2;
                    sqMesh.position.set(x, 0.05, z);
                    sqMesh.userData = { chessSquare: { r: row, c: col } };
                    this.chessGroup.add(sqMesh);
                    this.squareMeshes.push(sqMesh);
                }
            }

            // 3D Taşlar
            for (let row = 0; row < 8; row++) {
                for (let col = 0; col < 8; col++) {
                    const piece = this.board[row][col];
                    if (!piece) continue;
                    const mesh = this._create3DPieceMesh(piece.type, piece.color);
                    const { x, z } = this._rcToWorld(row, col, sqSize);
                    mesh.position.set(x, 0.13, z);
                    mesh.scale.set(1.42, 1.42, 1.42);
                    if (piece.color === 'b') mesh.rotation.y = Math.PI;
                    mesh.userData = { chessPiece: { r: row, c: col } };
                    this.chessGroup.add(mesh);
                    this.pieceMeshes.push(mesh);
                }
            }

            this.chessGroup.position.y = 0.05;
            r.scene.add(this.chessGroup);
            this._renderHighlights();

            const headerEl = document.getElementById('chess-header-title');
            if (headerEl) {
                headerEl.innerText = `♟️ SATRANÇ 3D — ${theme.name.toUpperCase()} • ${(CHESS_PIECE_STYLES[this.pieceStyle] || CHESS_PIECE_STYLES.classic).name}`;
            }
        }

        _rcToWorld(row, col, sqSize = 2.15) {
            return {
                x: (col - 3.5) * sqSize,
                z: (row - 3.5) * sqSize
            };
        }

        _getPieceMaterial(isW, style) {
            if (!this._pieceTexCache) this._pieceTexCache = {};
            const key = `${isW ? 'w' : 'b'}_${style}`;
            if (!this._pieceTexCache[key]) {
                const c = document.createElement('canvas');
                c.width = 256; c.height = 256;
                const ctx = c.getContext('2d');
                const grad = ctx.createLinearGradient(0, 0, 0, 256);
                if (isW) {
                    grad.addColorStop(0, '#fffdf7');
                    grad.addColorStop(0.5, '#f2eadb');
                    grad.addColorStop(1, '#dfd2bc');
                } else {
                    grad.addColorStop(0, '#2a3342');
                    grad.addColorStop(0.5, '#171d27');
                    grad.addColorStop(1, '#0c1017');
                }
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, 256, 256);
                // İnce damar / mermer dokusu
                ctx.strokeStyle = isW ? 'rgba(180,150,100,0.12)' : 'rgba(148,163,184,0.09)';
                ctx.lineWidth = 2;
                for (let i = 0; i < 14; i++) {
                    ctx.beginPath();
                    ctx.moveTo(0, i * 20);
                    ctx.bezierCurveTo(85, i * 20 + 8, 170, i * 20 - 8, 256, i * 20);
                    ctx.stroke();
                }
                const tex = new THREE.CanvasTexture(c);
                const mat = new THREE.MeshStandardMaterial({
                    map: tex,
                    roughness: style === 'royal' ? 0.16 : 0.26,
                    metalness: style === 'modern' ? 0.28 : 0.14
                });
                this._pieceTexCache[key] = mat;
            }
            return this._pieceTexCache[key];
        }

        _latheFromProfile(pts, segs = 28) {
            const vecs = pts.map(([r, y]) => new THREE.Vector2(r, y));
            const geo = new THREE.LatheGeometry(vecs, segs);
            geo.computeVertexNormals();
            return geo;
        }

        _create3DPieceMesh(type, color) {
            const grp = new THREE.Group();
            const isW = color === 'w';
            const style = this.pieceStyle || 'classic';

            const trimColor = style === 'royal' ? 0xf59e0b : (style === 'imperial' ? 0xfde047 : (isW ? 0xd4af37 : 0xc0a060));
            const matMain = this._getPieceMaterial(isW, style);
            const matTrim = new THREE.MeshStandardMaterial({
                color: trimColor,
                roughness: 0.22,
                metalness: 0.78
            });

            const segs = (style === 'royal') ? 8 : (style === 'modern' ? 6 : 28);
            const addMesh = (geo, mat, y = 0, rx = 0, ry = 0, rz = 0) => {
                const m = new THREE.Mesh(geo, mat);
                m.position.y = y;
                m.rotation.set(rx, ry, rz);
                m.castShadow = true;
                m.receiveShadow = true;
                grp.add(m);
                return m;
            };

            // Altın/Pirinç kaide yüzüğü
            addMesh(new THREE.TorusGeometry(0.41, 0.032, 10, segs), matTrim, 0.17, Math.PI / 2);

            if (type === 'p') {
                const prof = [
                    [0.0, 0.0], [0.46, 0.0], [0.46, 0.09], [0.40, 0.14], [0.42, 0.18],
                    [0.32, 0.24], [0.22, 0.44], [0.16, 0.62], [0.25, 0.66], [0.15, 0.70],
                    [0.24, 0.84], [0.22, 0.96], [0.12, 1.04], [0.0, 1.06]
                ];
                addMesh(this._latheFromProfile(prof, segs), matMain, 0);
                addMesh(new THREE.TorusGeometry(0.20, 0.025, 8, segs), matTrim, 0.66, Math.PI / 2);
                if (style === 'imperial') {
                    addMesh(new THREE.ConeGeometry(0.11, 0.18, segs), matTrim, 1.12);
                }
            } else if (type === 'r') {
                const prof = [
                    [0.0, 0.0], [0.50, 0.0], [0.50, 0.10], [0.43, 0.16], [0.44, 0.20],
                    [0.35, 0.28], [0.29, 0.56], [0.27, 0.86], [0.37, 0.94], [0.39, 1.10],
                    [0.26, 1.10], [0.26, 1.00], [0.0, 1.00]
                ];
                addMesh(this._latheFromProfile(prof, segs), matMain, 0);
                addMesh(new THREE.TorusGeometry(0.32, 0.028, 8, segs), matTrim, 0.91, Math.PI / 2);
                for (let a = 0; a < 6; a++) {
                    const ang = (a * Math.PI * 2) / 6;
                    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.11), matTrim);
                    merlon.position.set(Math.cos(ang) * 0.31, 1.16, Math.sin(ang) * 0.31);
                    merlon.rotation.y = -ang;
                    merlon.castShadow = true;
                    grp.add(merlon);
                }
            } else if (type === 'n') {
                const baseProf = [
                    [0.0, 0.0], [0.50, 0.0], [0.50, 0.10], [0.42, 0.16], [0.43, 0.20],
                    [0.36, 0.28], [0.34, 0.34], [0.0, 0.34]
                ];
                addMesh(this._latheFromProfile(baseProf, segs), matMain, 0);

                // Şekillendirilmiş At Başı (ExtrudeGeometry)
                const s = new THREE.Shape();
                s.moveTo(-0.24, 0.0);
                s.lineTo(0.24, 0.0);
                s.quadraticCurveTo(0.26, 0.34, 0.14, 0.58);
                s.lineTo(0.34, 0.52);   // Burun altı
                s.quadraticCurveTo(0.40, 0.62, 0.30, 0.72); // Burun ucu
                s.lineTo(0.12, 0.84);   // Alın
                s.lineTo(0.10, 1.00);   // Kulak
                s.lineTo(0.00, 0.88);
                s.quadraticCurveTo(-0.22, 0.82, -0.30, 0.50); // Yele
                s.quadraticCurveTo(-0.32, 0.24, -0.24, 0.0);

                const extGeo = new THREE.ExtrudeGeometry(s, {
                    depth: 0.26,
                    bevelEnabled: true,
                    bevelThickness: 0.055,
                    bevelSize: 0.045,
                    bevelSegments: 4
                });
                extGeo.center();
                const head = addMesh(extGeo, matMain, 0.80, 0, Math.PI / 2, 0);
                // Altın yele süsü
                const crest = addMesh(new THREE.BoxGeometry(0.06, 0.36, 0.08), matTrim, 1.06, -0.35);
                crest.position.z = -0.22;
                void head;
            } else if (type === 'b') {
                const prof = [
                    [0.0, 0.0], [0.48, 0.0], [0.48, 0.10], [0.41, 0.16], [0.42, 0.20],
                    [0.32, 0.28], [0.22, 0.60], [0.17, 0.90], [0.27, 0.95], [0.18, 1.00],
                    [0.29, 1.18], [0.22, 1.38], [0.09, 1.48], [0.0, 1.50]
                ];
                addMesh(this._latheFromProfile(prof, segs), matMain, 0);
                addMesh(new THREE.TorusGeometry(0.24, 0.026, 8, segs), matTrim, 0.95, Math.PI / 2);
                addMesh(new THREE.SphereGeometry(0.095, 16, 12), matTrim, 1.56);
            } else if (type === 'q') {
                const prof = [
                    [0.0, 0.0], [0.52, 0.0], [0.52, 0.10], [0.44, 0.17], [0.45, 0.21],
                    [0.34, 0.30], [0.23, 0.72], [0.18, 1.10], [0.30, 1.16], [0.21, 1.22],
                    [0.35, 1.48], [0.24, 1.52], [0.18, 1.62], [0.0, 1.65]
                ];
                addMesh(this._latheFromProfile(prof, segs), matMain, 0);
                addMesh(new THREE.TorusGeometry(0.27, 0.028, 8, segs), matTrim, 1.16, Math.PI / 2);
                for (let a = 0; a < 8; a++) {
                    const ang = (a * Math.PI * 2) / 8;
                    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), matTrim);
                    pearl.position.set(Math.cos(ang) * 0.31, 1.52, Math.sin(ang) * 0.31);
                    grp.add(pearl);
                }
                addMesh(new THREE.SphereGeometry(0.11, 16, 12), matTrim, 1.72);
            } else if (type === 'k') {
                const prof = [
                    [0.0, 0.0], [0.54, 0.0], [0.54, 0.11], [0.46, 0.18], [0.47, 0.22],
                    [0.36, 0.32], [0.25, 0.78], [0.20, 1.22], [0.33, 1.28], [0.23, 1.34],
                    [0.36, 1.64], [0.26, 1.72], [0.0, 1.74]
                ];
                addMesh(this._latheFromProfile(prof, segs), matMain, 0);
                addMesh(new THREE.TorusGeometry(0.30, 0.03, 8, segs), matTrim, 1.28, Math.PI / 2);
                addMesh(new THREE.BoxGeometry(0.10, 0.34, 0.09), matTrim, 1.90);
                addMesh(new THREE.BoxGeometry(0.28, 0.09, 0.09), matTrim, 1.94);
            }

            return grp;
        }

        _renderHighlights() {
            if (!this.chessGroup) return;
            this.highlightMeshes.forEach(m => this.chessGroup.remove(m));
            this.highlightMeshes = [];

            const addRing = (r, c, colorHex, isCapture = false) => {
                const { x, z } = this._rcToWorld(r, c, 2.15);
                const geo = isCapture
                    ? new THREE.RingGeometry(0.68, 0.90, 24)
                    : new THREE.CircleGeometry(0.38, 20);
                const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
                const m = new THREE.Mesh(geo, mat);
                m.rotation.x = -Math.PI / 2;
                m.position.set(x, 0.145, z);
                this.chessGroup.add(m);
                this.highlightMeshes.push(m);
            };

            if (this.lastMove) {
                addRing(this.lastMove.from.r, this.lastMove.from.c, 0xfbbf24, true);
                addRing(this.lastMove.to.r, this.lastMove.to.c, 0xfbbf24, true);
            }
            if (this.selected) {
                addRing(this.selected.r, this.selected.c, 0x38bdf8, true);
            }
            for (const mv of this.legalMoves) {
                const isCap = !!this.board[mv.to.r][mv.to.c] || mv.isEnPassant;
                addRing(mv.to.r, mv.to.c, isCap ? 0xef4444 : 0x22c55e, isCap);
            }
        }

        _bindCanvasPointer() {
            if (this._pointerBound) return;
            const dom = this.app.renderer && this.app.renderer.renderer && this.app.renderer.renderer.domElement;
            if (!dom) return;
            this._pointerBound = true;

            dom.addEventListener('pointerdown', (e) => {
                if (!this.active || this.gameOver || this.pendingPromotion) return;
                if (this.turn !== this.myColor) return;
                if (typeof THREE === 'undefined') return;

                const ndc = window.mvGetCanvasNDC ? window.mvGetCanvasNDC(e, dom) : (() => {
                    const rect = dom.getBoundingClientRect();
                    return {
                        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
                        y: -((e.clientY - rect.top) / rect.height) * 2 + 1
                    };
                })();
                const mouse = new THREE.Vector2(ndc.x, ndc.y);
                const raycaster = new THREE.Raycaster();
                raycaster.setFromCamera(mouse, this.app.renderer.camera);

                const targets = [...this.pieceMeshes, ...this.squareMeshes];
                const hits = raycaster.intersectObjects(targets, true);
                if (hits.length === 0) return;

                const getRC = (h) => {
                    let obj = h.object;
                    while (obj && !obj.userData.chessSquare && !obj.userData.chessPiece) {
                        obj = obj.parent;
                    }
                    return obj ? (obj.userData.chessPiece || obj.userData.chessSquare) : null;
                };

                // Eğer halihazırda bir taş seçiliyse ve ışın yolu üzerinde geçerli bir hedef kare varsa onu önceliklendir
                let chosen = null;
                if (this.selected && this.legalMoves.length > 0) {
                    for (const h of hits) {
                        const rc = getRC(h);
                        if (rc && this.legalMoves.some(m => m.to.r === rc.r && m.to.c === rc.c)) {
                            chosen = rc;
                            break;
                        }
                    }
                }
                if (!chosen) chosen = getRC(hits[0]);
                if (chosen) this.onSquareClicked(chosen.r, chosen.c);
            });
        }

        // ==========================================
        // SATRANÇ KURALLARI & HAMLE ÜRETİMİ
        // ==========================================

        onSquareClicked(r, c) {
            if (this.gameOver || this.turn !== this.myColor) return;

            const legal = this.legalMoves.find(m => m.to.r === r && m.to.c === c);
            if (legal) {
                if (legal.needsPromotion) {
                    this._openPromotionModal(legal);
                } else {
                    this.executeMove(legal, true);
                }
                return;
            }

            const piece = this.board[r][c];
            if (piece && piece.color === this.myColor) {
                const moves = this.getLegalMovesForSquare(r, c);
                this.selected = { r, c };
                this.legalMoves = moves;
                this._renderHighlights();
                if (moves.length === 0 && this.isKingInCheck(this.board, this.myColor)) {
                    const msg = '⚠️ Şah altındasın! Bu taş şahı koruyamıyor — başka bir taş seç veya 💡 İpucu kullan.';
                    const statusEl = document.getElementById('chess-status-msg');
                    if (statusEl) statusEl.innerText = msg;
                    if (this.app.notify) this.app.notify(msg, 'warning');
                    if (this.app.audio && typeof this.app.audio.playError === 'function') this.app.audio.playError();
                } else if (this.app.audio && typeof this.app.audio.playTileClack === 'function') {
                    this.app.audio.playTileClack(0.35);
                }
            } else {
                this.selected = null;
                this.legalMoves = [];
                this._renderHighlights();
            }
        }

        _openPromotionModal(move) {
            this.pendingPromotion = move;
            const modal = document.getElementById('chess-promo-modal');
            const grid = document.getElementById('chess-promo-grid');
            if (!modal || !grid) {
                move.promoteTo = 'q';
                this.executeMove(move, true);
                return;
            }
            const opts = ['q', 'r', 'b', 'n'];
            grid.innerHTML = opts.map(t => `
                <button type="button" class="chess-promo-btn" data-promo="${t}">
                    ${getChessPieceSvg(t, this.myColor, this.pieceStyle, 'chess-piece-preview-svg')}
                    <span>${PIECE_NAMES_TR[t]}</span>
                </button>
            `).join('');
            grid.querySelectorAll('.chess-promo-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const promo = btn.getAttribute('data-promo') || 'q';
                    modal.classList.add('hidden');
                    const mv = { ...this.pendingPromotion, promoteTo: promo };
                    this.pendingPromotion = null;
                    this.executeMove(mv, true);
                });
            });
            modal.classList.remove('hidden');
        }

        executeMove(move, broadcast = true) {
            const { from, to } = move;
            const moving = this.board[from.r][from.c];
            if (!moving) return;

            let captured = this.board[to.r][to.c];
            if (move.isEnPassant && !captured) {
                const capR = from.r;
                captured = this.board[capR][to.c];
                this.board[capR][to.c] = null;
            }
            if (captured) {
                if (moving.color === 'w') this.capturedByW.push(captured);
                else this.capturedByB.push(captured);
            }

            // Rok kale hareketi
            if (move.isCastle === 'K') {
                this.board[from.r][5] = this.board[from.r][7];
                this.board[from.r][7] = null;
            } else if (move.isCastle === 'Q') {
                this.board[from.r][3] = this.board[from.r][0];
                this.board[from.r][0] = null;
            }

            // Terfi
            const finalType = move.promoteTo || moving.type;
            this.board[to.r][to.c] = { type: finalType, color: moving.color };
            this.board[from.r][from.c] = null;

            // Rok haklarını güncelle
            if (moving.type === 'k') {
                if (moving.color === 'w') { this.castling.wK = false; this.castling.wQ = false; }
                else { this.castling.bK = false; this.castling.bQ = false; }
            }
            if (moving.type === 'r') {
                if (from.r === 7 && from.c === 7) this.castling.wK = false;
                if (from.r === 7 && from.c === 0) this.castling.wQ = false;
                if (from.r === 0 && from.c === 7) this.castling.bK = false;
                if (from.r === 0 && from.c === 0) this.castling.bQ = false;
            }

            // Geçerken alma hedefi
            this.enPassant = (moving.type === 'p' && Math.abs(to.r - from.r) === 2)
                ? { r: (from.r + to.r) / 2, c: from.c }
                : null;

            // Notasyon
            const files = 'abcdefgh';
            const nota = move.isCastle === 'K' ? 'O-O'
                : move.isCastle === 'Q' ? 'O-O-O'
                    : `${moving.type === 'p' ? '' : moving.type.toUpperCase()}${captured ? 'x' : ''}${files[to.c]}${8 - to.r}${move.promoteTo ? '=' + move.promoteTo.toUpperCase() : ''}`;
            this.moveHistory.push(nota);

            this.lastMove = { from: { ...from }, to: { ...to } };
            this.selected = null;
            this.legalMoves = [];
            this.turn = (this.turn === 'w') ? 'b' : 'w';

            if (this.app.audio) {
                if (captured && typeof this.app.audio.playTileDiscard === 'function') this.app.audio.playTileDiscard();
                else if (typeof this.app.audio.playTilePlace === 'function') this.app.audio.playTilePlace(0.5);
            }

            if (broadcast && this.isOnline && this.app.mp) {
                this.app.mp.broadcastChessAction({
                    action: 'CHESS_MOVE',
                    move: move
                });
            }

            this.rebuildBoardAndPieces();
            this._checkEndConditions();
            this.updateHUD();

            if (!this.gameOver && !this.isOnline && this.turn !== this.myColor) {
                this._botTimer = setTimeout(() => this.playBotTurn(), 550);
            }
        }

        _checkEndConditions() {
            const nextMoves = this.getAllLegalMoves(this.turn);
            const inCheck = this.isKingInCheck(this.board, this.turn);
            if (nextMoves.length === 0) {
                this.gameOver = true;
                if (inCheck) {
                    const winnerColor = (this.turn === 'w') ? 'b' : 'w';
                    const iWon = (winnerColor === this.myColor);
                    this._finishChessMatch(iWon ? 'win' : 'loss', iWon ? 'ŞAH MAT! Muhteşem zafer kazandın!' : 'ŞAH MAT! Rakip oyunu kazandı.');
                } else {
                    this._finishChessMatch('draw', 'PAT! Geçerli hamle kalmadığı için oyun berabere.');
                }
            }
        }

        _finishChessMatch(outcome, message) {
            this.gameOver = true;
            const statusEl = document.getElementById('chess-status-msg');
            if (statusEl) statusEl.innerText = message;
            if (this.app.notify) this.app.notify(message, outcome === 'win' ? 'success' : 'info');

            let xpGain = 15;
            let coinGain = 0;
            if (outcome === 'win') {
                xpGain = 60;
                coinGain = 250;
            } else if (outcome === 'draw') {
                xpGain = 25;
                coinGain = 50;
            }
            if (this.app.profile) {
                this.app.profile.addXP(xpGain);
                if (coinGain > 0) this.app.profile.addCoins(coinGain);
                if (this.app.updateLobbyUI) this.app.updateLobbyUI();
            }

            const modal = document.getElementById('chess-end-modal');
            if (modal) {
                const iconEl = document.getElementById('chess-end-icon');
                const titleEl = document.getElementById('chess-end-title');
                const descEl = document.getElementById('chess-end-desc');
                const rewEl = document.getElementById('chess-end-reward');
                if (iconEl) {
                    iconEl.innerHTML = outcome === 'win'
                        ? `<svg viewBox="0 0 64 64" fill="none"><path d="M12 44 L16 20 L26 30 L32 14 L38 30 L48 20 L52 44 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="2.2" stroke-linejoin="round"/><rect x="14" y="46" width="36" height="6" rx="2.5" fill="#fde047"/></svg>`
                        : outcome === 'draw'
                            ? `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="26" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="2.4"/><path d="M18 32 L26 24 L32 29 L38 24 L46 32 L36 42 L32 38 L28 42 Z" fill="#bae6fd" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>`
                            : `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="26" fill="rgba(239,68,68,0.16)" stroke="#ef4444" stroke-width="2.4"/><path d="M22 16 V48" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M22 18 H44 L39 26 L44 34 H22 Z" fill="#f87171" stroke="#fecaca" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
                }
                if (titleEl) {
                    titleEl.innerText = outcome === 'win' ? 'ZAFER SENİN!' : (outcome === 'draw' ? 'BERABERE!' : 'OYUN BİTTİ');
                }
                if (descEl) descEl.innerText = message;
                if (rewEl) rewEl.innerText = `+${xpGain} XP${coinGain > 0 ? ` • +${coinGain} Çip` : ''}`;
                modal.classList.remove('hidden');
            }
        }

        updateHUD() {
            const turnBadge = document.getElementById('chess-turn-badge');
            const checkBadge = document.getElementById('chess-check-badge');
            const statusEl = document.getElementById('chess-status-msg');
            const inCheck = this.isKingInCheck(this.board, this.turn);

            if (turnBadge) {
                turnBadge.innerText = this.turn === 'w' ? 'Sıra: Beyaz' : 'Sıra: Siyah';
            }
            if (checkBadge) {
                checkBadge.classList.toggle('hidden', !inCheck || this.gameOver);
            }
            if (statusEl && !this.gameOver) {
                if (this.turn === this.myColor) {
                    statusEl.innerText = inCheck ? '⚠️ ŞAH ALTINDASIN! Şahını koru!' : 'Sıra sende! Tahtadan bir taş seçip hamleni yap.';
                } else {
                    statusEl.innerText = this.isOnline ? 'Rakibin hamlesi bekleniyor...' : 'Rakip düşünüyor...';
                }
            }

            const selfCap = document.getElementById('chess-self-captured');
            const oppCap = document.getElementById('chess-opp-captured');
            const myCaps = this.myColor === 'w' ? this.capturedByW : this.capturedByB;
            const oppCaps = this.myColor === 'w' ? this.capturedByB : this.capturedByW;
            if (selfCap) selfCap.innerHTML = myCaps.map(p => getChessPieceSvg(p.type, p.color, this.pieceStyle, 'chess-cap-svg')).join('');
            if (oppCap) oppCap.innerHTML = oppCaps.map(p => getChessPieceSvg(p.type, p.color, this.pieceStyle, 'chess-cap-svg')).join('');

            const listEl = document.getElementById('chess-moves-list');
            if (listEl) {
                let html = '';
                for (let i = 0; i < this.moveHistory.length; i += 2) {
                    const num = Math.floor(i / 2) + 1;
                    html += `<div class="chess-move-row"><span>${num}.</span><span>${this.moveHistory[i] || ''}</span><span>${this.moveHistory[i + 1] || ''}</span></div>`;
                }
                listEl.innerHTML = html || '<div style="color:#64748b;font-size:11px;">Henüz hamle yok</div>';
                listEl.scrollTop = listEl.scrollHeight;
            }
        }

        // ==========================================
        // YASAL HAMLE & ŞAH KONTROLÜ
        // ==========================================

        getAllLegalMoves(color) {
            const moves = [];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (this.board[r][c] && this.board[r][c].color === color) {
                        moves.push(...this.getLegalMovesForSquare(r, c));
                    }
                }
            }
            return moves;
        }

        getLegalMovesForSquare(r, c) {
            const piece = this.board[r][c];
            if (!piece) return [];
            const pseudo = this._getPseudoMoves(this.board, r, c, this.castling, this.enPassant);
            return pseudo.filter(mv => {
                const sim = this._cloneBoard(this.board);
                this._applyMoveToBoard(sim, mv);
                return !this.isKingInCheck(sim, piece.color);
            });
        }

        _getPseudoMoves(board, r, c, castling, enPassant) {
            const p = board[r][c];
            if (!p) return [];
            const res = [];
            const inB = (rr, cc) => rr >= 0 && rr < 8 && cc >= 0 && cc < 8;
            const opp = p.color === 'w' ? 'b' : 'w';

            if (p.type === 'p') {
                const dir = p.color === 'w' ? -1 : 1;
                const startR = p.color === 'w' ? 6 : 1;
                const promoR = p.color === 'w' ? 0 : 7;
                if (inB(r + dir, c) && !board[r + dir][c]) {
                    res.push({ from: { r, c }, to: { r: r + dir, c }, needsPromotion: (r + dir === promoR) });
                    if (r === startR && !board[r + dir * 2][c]) {
                        res.push({ from: { r, c }, to: { r: r + dir * 2, c } });
                    }
                }
                for (const dc of [-1, 1]) {
                    const nr = r + dir;
                    const nc = c + dc;
                    if (!inB(nr, nc)) continue;
                    if (board[nr][nc] && board[nr][nc].color === opp) {
                        res.push({ from: { r, c }, to: { r: nr, c: nc }, needsPromotion: (nr === promoR) });
                    } else if (enPassant && enPassant.r === nr && enPassant.c === nc) {
                        res.push({ from: { r, c }, to: { r: nr, c: nc }, isEnPassant: true });
                    }
                }
            } else if (p.type === 'n') {
                const jumps = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
                for (const [dr, dc] of jumps) {
                    const nr = r + dr, nc = c + dc;
                    if (inB(nr, nc) && (!board[nr][nc] || board[nr][nc].color === opp)) {
                        res.push({ from: { r, c }, to: { r: nr, c: nc } });
                    }
                }
            } else if (p.type === 'k') {
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        if (dr === 0 && dc === 0) continue;
                        const nr = r + dr, nc = c + dc;
                        if (inB(nr, nc) && (!board[nr][nc] || board[nr][nc].color === opp)) {
                            res.push({ from: { r, c }, to: { r: nr, c: nc } });
                        }
                    }
                }
                // Rok
                if (castling && !this.isKingInCheck(board, p.color)) {
                    const row = p.color === 'w' ? 7 : 0;
                    if (r === row && c === 4) {
                        const kFlag = p.color === 'w' ? castling.wK : castling.bK;
                        const qFlag = p.color === 'w' ? castling.wQ : castling.bQ;
                        if (kFlag && !board[row][5] && !board[row][6] && board[row][7]?.type === 'r' && board[row][7]?.color === p.color) {
                            if (!this._isSquareAttacked(board, row, 5, opp) && !this._isSquareAttacked(board, row, 6, opp)) {
                                res.push({ from: { r, c }, to: { r: row, c: 6 }, isCastle: 'K' });
                            }
                        }
                        if (qFlag && !board[row][3] && !board[row][2] && !board[row][1] && board[row][0]?.type === 'r' && board[row][0]?.color === p.color) {
                            if (!this._isSquareAttacked(board, row, 3, opp) && !this._isSquareAttacked(board, row, 2, opp)) {
                                res.push({ from: { r, c }, to: { r: row, c: 2 }, isCastle: 'Q' });
                            }
                        }
                    }
                }
            } else {
                const dirs = p.type === 'r' ? [[1,0],[-1,0],[0,1],[0,-1]]
                    : p.type === 'b' ? [[1,1],[1,-1],[-1,1],[-1,-1]]
                        : [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
                for (const [dr, dc] of dirs) {
                    let nr = r + dr, nc = c + dc;
                    while (inB(nr, nc)) {
                        if (!board[nr][nc]) {
                            res.push({ from: { r, c }, to: { r: nr, c: nc } });
                        } else {
                            if (board[nr][nc].color === opp) res.push({ from: { r, c }, to: { r: nr, c: nc } });
                            break;
                        }
                        nr += dr;
                        nc += dc;
                    }
                }
            }
            return res;
        }

        isKingInCheck(board, color) {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (board[r][c]?.type === 'k' && board[r][c]?.color === color) {
                        return this._isSquareAttacked(board, r, c, color === 'w' ? 'b' : 'w');
                    }
                }
            }
            return false;
        }

        _isSquareAttacked(board, tr, tc, byColor) {
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const p = board[r][c];
                    if (!p || p.color !== byColor) continue;
                    if (p.type === 'p') {
                        const dir = byColor === 'w' ? -1 : 1;
                        if (r + dir === tr && (c - 1 === tc || c + 1 === tc)) return true;
                    } else if (p.type === 'k') {
                        if (Math.abs(r - tr) <= 1 && Math.abs(c - tc) <= 1) return true;
                    } else {
                        const mvs = this._getPseudoMoves(board, r, c, null, null);
                        if (mvs.some(m => m.to.r === tr && m.to.c === tc)) return true;
                    }
                }
            }
            return false;
        }

        _cloneBoard(b) {
            return b.map(row => row.map(cell => cell ? { ...cell } : null));
        }

        _applyMoveToBoard(b, mv) {
            const p = b[mv.from.r][mv.from.c];
            if (!p) return;
            if (mv.isEnPassant) b[mv.from.r][mv.to.c] = null;
            if (mv.isCastle === 'K') { b[mv.from.r][5] = b[mv.from.r][7]; b[mv.from.r][7] = null; }
            if (mv.isCastle === 'Q') { b[mv.from.r][3] = b[mv.from.r][0]; b[mv.from.r][0] = null; }
            b[mv.to.r][mv.to.c] = { type: mv.promoteTo || p.type, color: p.color };
            b[mv.from.r][mv.from.c] = null;
        }

        // ==========================================
        // AKILLI BOT & İPUCU (ALPHA-BETA MİNİMAX)
        // ==========================================

        _evaluateBoard(b) {
            let score = 0;
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    const p = b[r][c];
                    if (!p) continue;
                    const centerBonus = (3.5 - Math.abs(3.5 - r)) * 4 + (3.5 - Math.abs(3.5 - c)) * 4;
                    const val = (PIECE_VALUES[p.type] || 0) + (p.type !== 'k' ? centerBonus : 0);
                    score += (p.color === 'w' ? val : -val);
                }
            }
            return score;
        }

        _pickBestMove(color, depth = 2) {
            const moves = this.getAllLegalMoves(color);
            if (moves.length === 0) return null;
            // Hamleleri karıştırıp eşit değerli hamlelerde çeşitlilik sağla
            moves.sort(() => Math.random() - 0.5);
            let bestMove = moves[0];
            let bestScore = (color === 'w') ? -Infinity : Infinity;

            for (const mv of moves) {
                if (mv.needsPromotion) mv.promoteTo = 'q';
                const sim = this._cloneBoard(this.board);
                this._applyMoveToBoard(sim, mv);
                const val = this._minimax(sim, depth - 1, -Infinity, Infinity, color === 'b');
                if ((color === 'w' && val > bestScore) || (color === 'b' && val < bestScore)) {
                    bestScore = val;
                    bestMove = mv;
                }
            }
            return bestMove;
        }

        _minimax(b, depth, alpha, beta, maximizingW) {
            if (depth <= 0) return this._evaluateBoard(b);
            const turnCol = maximizingW ? 'w' : 'b';
            const pseudo = [];
            for (let r = 0; r < 8; r++) {
                for (let c = 0; c < 8; c++) {
                    if (b[r][c]?.color === turnCol) {
                        pseudo.push(...this._getPseudoMoves(b, r, c, null, null));
                    }
                }
            }
            if (pseudo.length === 0) return this._evaluateBoard(b);

            if (maximizingW) {
                let maxEv = -Infinity;
                for (const mv of pseudo.slice(0, 28)) {
                    const sim = this._cloneBoard(b);
                    this._applyMoveToBoard(sim, mv);
                    maxEv = Math.max(maxEv, this._minimax(sim, depth - 1, alpha, beta, false));
                    alpha = Math.max(alpha, maxEv);
                    if (beta <= alpha) break;
                }
                return maxEv;
            } else {
                let minEv = Infinity;
                for (const mv of pseudo.slice(0, 28)) {
                    const sim = this._cloneBoard(b);
                    this._applyMoveToBoard(sim, mv);
                    minEv = Math.min(minEv, this._minimax(sim, depth - 1, alpha, beta, true));
                    beta = Math.min(beta, minEv);
                    if (beta <= alpha) break;
                }
                return minEv;
            }
        }

        playBotTurn() {
            if (!this.active || this.gameOver || this.turn === this.myColor) return;
            const depth = this.botDifficulty >= 3 ? 2 : (this.botDifficulty === 1 ? 1 : 2);
            const mv = this._pickBestMove(this.turn, depth);
            if (mv) this.executeMove(mv, false);
        }

        showBestMoveHint() {
            if (!this.active) return;
            if (this.gameOver) {
                if (this.app.notify) this.app.notify('Maç sona erdi — yeni maç başlatabilirsiniz.', 'info');
                return;
            }
            if (this.turn !== this.myColor) {
                if (this.app.notify) this.app.notify('İpucu için sıranın sende olması gerekir.', 'warning');
                return;
            }
            const mv = this._pickBestMove(this.myColor, 2);
            if (!mv) return;
            this.selected = { ...mv.from };
            this.legalMoves = [mv];
            this._renderHighlights();
            if (this.app.audio && typeof this.app.audio.playTileClack === 'function') {
                this.app.audio.playTileClack(0.35);
            }
            const files = 'abcdefgh';
            const movingP = this.board[mv.from.r][mv.from.c];
            const pName = movingP ? (PIECE_NAMES_TR[movingP.type] || 'Taş') : 'Taş';
            const hintText = `💡 İpucu: ${pName} (${files[mv.from.c]}${8 - mv.from.r} → ${files[mv.to.c]}${8 - mv.to.r})`;
            const statusEl = document.getElementById('chess-status-msg');
            if (statusEl) statusEl.innerText = hintText;
            if (this.app.notify) this.app.notify(hintText, 'info');
        }

        offerDraw() {
            if (!this.active || this.gameOver) return;
            if (this.isOnline && this.app.mp) {
                this.app.mp.broadcastChessAction({ action: 'CHESS_DRAW_OFFER' });
                if (this.app.notify) this.app.notify('Beraberlik teklifi rakibe gönderildi.', 'info');
                return;
            }
            // Tek kişilik modda bot tahtayı değerlendirir: çok önde değilse kabul eder
            const evalScore = this._evaluateBoard(this.board);
            const botColor = this.myColor === 'w' ? 'b' : 'w';
            const botAdvantage = botColor === 'w' ? evalScore : -evalScore;
            if (botAdvantage > 220) {
                const msg = 'Rakip avantajlı durumda olduğu için beraberliği reddetti! Oyun devam ediyor.';
                const statusEl = document.getElementById('chess-status-msg');
                if (statusEl) statusEl.innerText = msg;
                if (this.app.notify) this.app.notify(msg, 'warning');
                return;
            }
            this._finishChessMatch('draw', 'Karşılıklı anlaşma ile oyun berabere sonuçlandı.');
        }

        resignMatch() {
            if (!this.active || this.gameOver) return;
            if (this.isOnline && this.app.mp) {
                this.app.mp.broadcastChessAction({ action: 'CHESS_RESIGN' });
            }
            this._finishChessMatch('loss', 'Teslim oldun. Rakip oyunu kazandı.');
        }

        handleRemoteAction(data, senderSeat) {
            if (!data || !this.active) return;
            if (data.action === 'CHESS_MOVE' && data.move) {
                this.executeMove(data.move, false);
            } else if (data.action === 'CHESS_RESIGN') {
                this._finishChessMatch('win', 'Rakip teslim oldu! Oyunu kazandın!');
            } else if (data.action === 'CHESS_DRAW_OFFER') {
                this._finishChessMatch('draw', 'Rakip beraberlik teklif etti — maç berabere bitti.');
            }
        }
    }

    window.ChessGame = ChessGame;
    window.getChessPieceSvg = getChessPieceSvg;
})();
