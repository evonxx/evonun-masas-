/**
 * Okey 3D - Oyun Yönetimi ve Arayüz Köprüsü (Game Controller)
 * Lobi / Giriş Menüsü, Bahisli Masalar, Ödül & Seviye Sistemi,
 * İnsan oyuncu ve 3 bot arasındaki tur akışını, animasyonları, butonları yönetir.
 */

class OkeyGame {
    constructor() {
        this.engine = new OkeyEngine();
        this.audio = new OkeyAudio();
        this.profile = new ProfileManager();
        this.renderer = null;

        // Lobi Elementleri
        this.lobbyOverlay = document.getElementById('main-menu-overlay');
        this.uiOverlay = document.getElementById('ui-overlay');
        this.lobbyCoinsVal = document.getElementById('lobby-coins-val');
        this.lobbyLevelBadge = document.getElementById('lobby-level-badge');
        this.lobbyTitleTag = document.getElementById('lobby-title-tag');
        this.lobbyXpFill = document.getElementById('lobby-xp-fill');
        this.lobbyXpText = document.getElementById('lobby-xp-text');
        this.btnDailyBonus = document.getElementById('btn-daily-bonus');

        // Menü Butonları
        this.btnMenuQuick = document.getElementById('menu-btn-quick');
        this.btnMenuTables = document.getElementById('menu-btn-tables');
        this.btnMenuRewards = document.getElementById('menu-btn-rewards');
        this.btnMenuSettings = document.getElementById('menu-btn-settings');
        this.btnLobbyRules = document.getElementById('lobby-btn-rules');

        // Oyun İçi HUD Elementleri
        this.statusTextEl = document.getElementById('status-text');
        this.turnBadgeEl = document.getElementById('turn-badge');
        this.deckCountEl = document.getElementById('deck-count');
        this.indicatorTileEl = document.getElementById('indicator-tile-display');
        this.okeyTileEl = document.getElementById('okey-tile-display');
        this.hudTableName = document.getElementById('hud-table-name');
        this.hudCoinsVal = document.getElementById('hud-coins-val');
        this.hudPotVal = document.getElementById('hud-pot-val');
        this.hudLevelVal = document.getElementById('hud-level-val');
        this.btnReturnLobby = document.getElementById('btn-return-lobby');
        
        // Butonlar
        this.btnDrawDeck = document.getElementById('btn-draw-deck');
        this.btnDrawDiscard = document.getElementById('btn-draw-discard');
        this.btnDiscard = document.getElementById('btn-discard');
        this.btnSortRuns = document.getElementById('btn-sort-runs');
        this.btnSortPairs = document.getElementById('btn-sort-pairs');
        this.btnDeclareWin = document.getElementById('btn-declare-win');
        this.btnCamera = document.getElementById('btn-toggle-camera');
        this.btnSound = document.getElementById('btn-toggle-sound');
        this.btnRestart = document.getElementById('btn-restart');
        this.btnWinToLobby = document.getElementById('btn-win-to-lobby');

        // Modallar
        this.modalTables = document.getElementById('table-select-modal');
        this.modalRewards = document.getElementById('rewards-modal');
        this.modalSettings = document.getElementById('settings-modal');
        this.modalRules = document.getElementById('rules-modal');
        this.modalWin = document.getElementById('win-modal');
        this.modalCelebration = document.getElementById('celebration-modal');

        // 3D Ödül & Seviye Kutlama Motoru
        this.reward3DViewer = (typeof Reward3DViewer !== 'undefined') ? new Reward3DViewer('celebration-3d-canvas') : null;
        this.confettiFX = (typeof ConfettiFX !== 'undefined') ? new ConfettiFX('celebration-confetti-canvas') : null;
        this.activeCelebrationItem = null;
        this.pendingLevelUp = null;
        this.celebOnCloseCallback = null;

        // Bot kartları
        this.botCards = [
            null,
            document.getElementById('bot-card-1'),
            document.getElementById('bot-card-2'),
            document.getElementById('bot-card-3')
        ];

        this.isProcessing = false;
        this.currentTable = this.profile.getCurrentTable();
        this.currentPot = 0;

        // Steamworks Köprüsü ve Online Çok Oyunculu Yöneticisi
        this.steam = (typeof OkeySteamBridge !== 'undefined') ? new OkeySteamBridge(this) : null;
        this.mp = (typeof OkeyMultiplayer !== 'undefined') ? new OkeyMultiplayer(this) : null;
        this.onlineUnreadChat = 0;
        this.onlineRoundStarter = 0;

        this.init();
    }

    init() {
        const container = document.getElementById('game-canvas-container');
        this.renderer = new OkeyRenderer(container, this.engine, this.audio);

        // Masadaki 3D ikram modelini profilde seçili olanla başlat
        this.renderer.updateEquippedItem(this.profile.data.equippedItem || 'cay');

        // Renderer Callbackleri
        this.renderer.onTileSelected = (slotIdx) => this.handleTileSelected(slotIdx);
        this.renderer.onTileDiscardRequested = (slotIdx) => this.handleDiscardSlot(slotIdx);
        this.renderer.onFinishHandRequested = (slotIdx) => {
            this.renderer.selectedSlotIndex = slotIdx;
            this.checkAndDeclareWin();
        };
        this.renderer.onDrawDeckRequested = () => this.drawFromDeck();
        this.renderer.onDrawDiscardRequested = () => this.drawFromDiscard();

        // Buton Dinleyicileri (Oyun İçi)
        this.btnDrawDeck.addEventListener('click', () => this.drawFromDeck());
        this.btnDrawDiscard.addEventListener('click', () => this.drawFromDiscard());
        this.btnDiscard.addEventListener('click', () => {
            if (this.renderer.selectedSlotIndex !== null) {
                this.handleDiscardSlot(this.renderer.selectedSlotIndex);
            } else {
                this.notify('Lütfen önce atmak istediğiniz taşı seçin!', 'warning');
            }
        });

        this.btnSortRuns.addEventListener('click', () => {
            this.engine.autoSortRuns(0);
            this.audio.playSortShuffle();
            this.renderer.renderGameState();
            this.notify('Taşlar serilere göre dizildi.');
        });

        this.btnSortPairs.addEventListener('click', () => {
            this.engine.autoSortPairs(0);
            this.audio.playSortShuffle();
            this.renderer.renderGameState();
            this.notify('Taşlar çiftlere göre dizildi.');
        });

        if (this.btnDeclareWin) {
            this.btnDeclareWin.addEventListener('click', () => {
                this.checkAndDeclareWin();
            });
        }

        // Global erişim
        window.okeyGameApp = this;

        // Kamera butonunu güncel başlat
        this.updateCameraUI(this.renderer.cameraMode);

        this.btnCamera.addEventListener('click', () => {
            const mode = this.renderer.cycleCameraMode();
            this.updateCameraUI(mode, true);
        });

        const btnRackView = document.getElementById('btn-toggle-rack-view');
        if (btnRackView) {
            btnRackView.addEventListener('click', () => {
                if (this.renderer && this.renderer.toggleRackView) {
                    this.renderer.toggleRackView();
                }
            });
        }

        this.btnSound.addEventListener('click', () => {
            const isMuted = this.audio.toggleMute();
            this.btnSound.innerHTML = isMuted ? `${OkeyIcons.soundOff} <span>Sessiz</span>` : `${OkeyIcons.soundOn} <span>Ses</span>`;
        });

        const btnContinue = document.getElementById('btn-continue-game');
        if (btnContinue) {
            btnContinue.addEventListener('click', () => this.continueAfterDeckEmpty());
        }

        this.btnRestart.addEventListener('click', () => {
            if (this.mp && this.mp.isOnline()) {
                if (this.mp.isHost()) {
                    this.modalWin.classList.add('hidden');
                    this.onlineRoundStarter = (this.onlineRoundStarter + 1) % 4;
                    this.startOnlineMatchAsHost(true);
                } else {
                    this.notify('Masa sahibinin yeni eli başlatması bekleniyor...', 'info');
                }
                return;
            }
            this.modalWin.classList.add('hidden');
            if (this.pendingLevelUp) {
                this.triggerPendingLevelUpCelebration(() => {
                    this.startMatch(this.currentTable.id);
                });
            } else {
                this.startMatch(this.currentTable.id);
            }
        });

        this.btnWinToLobby.addEventListener('click', () => {
            this.modalWin.classList.add('hidden');
            if (this.pendingLevelUp) {
                this.triggerPendingLevelUpCelebration(() => {
                    this.showLobby();
                });
            } else {
                this.showLobby();
            }
        });

        this.btnReturnLobby.addEventListener('click', () => {
            this.showLobby();
        });

        // Kutlama Modalı Butonları
        const btnCelebClose = document.getElementById('btn-celeb-close');
        if (btnCelebClose) {
            btnCelebClose.addEventListener('click', () => this.closeCelebrationModal());
        }

        const btnCelebEquip = document.getElementById('btn-celeb-equip');
        if (btnCelebEquip) {
            btnCelebEquip.addEventListener('click', () => this.equipActiveCelebrationItem());
        }

        // Lobi Menü Etkileşimleri
        this.okeyVariant = 'classic';
        this.okey101Fold = true;
        document.querySelectorAll('#okey-variant-bar .okey-var-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.okeyVariant = btn.getAttribute('data-okey-variant') || 'classic';
                document.querySelectorAll('#okey-variant-bar .okey-var-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const fw = document.getElementById('okey101-fold-wrap');
                if (fw) fw.classList.toggle('hidden', this.okeyVariant !== '101');
                if (this.mp) this.mp.roomOkeyVariant = this.okeyVariant;
            });
        });
        const foldChk = document.getElementById('okey101-fold-check');
        if (foldChk) {
            foldChk.addEventListener('change', () => { this.okey101Fold = !!foldChk.checked; });
        }

        const btn101Open = document.getElementById('btn-101-open');
        if (btn101Open) {
            btn101Open.addEventListener('click', () => this.handleHuman101Open());
        }
        const btn101Layoff = document.getElementById('btn-101-layoff');
        if (btn101Layoff) {
            btn101Layoff.addEventListener('click', () => this.handleHuman101Layoff());
        }

        this.btnMenuQuick.addEventListener('click', () => {
            if (this.activeLobbyGame === 'uno' && window.unoGame) {
                this.lobbyOverlay.classList.add('hidden');
                window.unoGame.open({ mode: 'quick', rewardChips: 0, rewardXP: 35 });
            } else if (this.activeLobbyGame === 'monopoly' && window.monopolyGame) {
                this.lobbyOverlay.classList.add('hidden');
                window.monopolyGame.open({ mode: 'quick', rewardChips: 0, rewardXP: 45 });
            } else if (this.activeLobbyGame === 'chess' && window.chessGame) {
                this.lobbyOverlay.classList.add('hidden');
                window.chessGame.startSoloGame();
            } else {
                this.startMatch('pratik');
            }
        });

        this.btnMenuTables.addEventListener('click', () => {
            this.openTableSelectModal();
        });

        this.btnMenuRewards.addEventListener('click', () => {
            if (this.activeLobbyGame === 'uno') {
                this.openUnoThemeModal();
            } else if (this.activeLobbyGame === 'monopoly') {
                this.openListingsModal();
            } else if (this.activeLobbyGame === 'chess' && window.chessGame) {
                window.chessGame.openStyleModal(true);
            } else {
                this.openRewardsModal();
            }
        });

        const btnCloseUnoTheme = document.getElementById('btn-close-uno-theme');
        if (btnCloseUnoTheme) {
            btnCloseUnoTheme.addEventListener('click', () => {
                const m = document.getElementById('uno-theme-modal');
                if (m) m.classList.add('hidden');
            });
        }

        this.btnMenuSettings.addEventListener('click', () => {
            this.openSettingsModal();
        });

        this.btnLobbyRules.addEventListener('click', () => {
            this.openRulesModal(this.activeLobbyGame || 'okey');
        });

        document.getElementById('btn-show-rules').addEventListener('click', () => {
            this.openRulesModal('okey');
        });

        document.getElementById('btn-close-rules').addEventListener('click', () => {
            this.modalRules.classList.add('hidden');
        });

        document.querySelectorAll('[data-rules-tab]').forEach(tabBtn => {
            tabBtn.addEventListener('click', () => this.openRulesModal(tabBtn.getAttribute('data-rules-tab')));
        });

        // Günlük Kahveci İkramı Butonu (Kaldırıldı - sadece Admin çip verebilir)
        if (this.btnDailyBonus) {
            this.btnDailyBonus.addEventListener('click', () => {
                const added = this.profile.claimDailyBonus();
                this.audio.playWinFanfare();
                this.updateLobbyUI();
                this.updateHUD();
                this.notify(`🎁 Kahveci İkramı: +${added.toLocaleString()} Çip hesabınıza eklendi!`, 'info');
            });
        }

        // Modalların Kapatma Butonları
        document.getElementById('btn-close-tables').addEventListener('click', () => {
            this.modalTables.classList.add('hidden');
        });

        document.getElementById('btn-close-rewards').addEventListener('click', () => {
            this.modalRewards.classList.add('hidden');
        });

        document.getElementById('btn-close-settings').addEventListener('click', () => {
            this.saveAndCloseSettings();
        });

        document.getElementById('btn-open-lucky-box').addEventListener('click', () => {
            this.handleOpenLuckyBox();
        });

        document.getElementById('btn-reset-profile').addEventListener('click', () => {
            if (confirm('Profilinizi ve tüm çiplerinizi sıfırlamak istediğinize emin misiniz?')) {
                this.profile.resetProfile();
                this.updateLobbyUI();
                this.updateHUD();
                this.renderer.updateEquippedItem(this.profile.data.equippedItem);
                this.notify('Profil başarıyla sıfırlandı.', 'info');
            }
        });

        // Online Çok Oyunculu Arayüzünü Başlat
        this.initOnlineUI();

        // Emeği Geçenler & Admin Paneli Arayüzünü Başlat
        this.initCreditsAndAdminUI();

        // MasaVerse 3D Giriş İntrosu, Oyun Hub'ı, UNO ve Türkiye Monopoly Başlat
        this.initIntroAndHub();
        this.initMobileModalClose();

        // Sağ Tık / İncele (Inspect Element) & DOM Değiştirme Korumasını Başlat
        this.initDOMProtection();

        // Lobi Arayüzünü Güncelle
        this.updateLobbyUI();
        this.initLobbyEffects();

        // Eğer URL'de autotest veya play parametresi varsa doğrudan ilgili masaya başla
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('fast')) {
            window.OKEY_FAST = true;
        }

        if (urlParams.has('modal')) {
            this.hideIntroAndHub();
            const m = urlParams.get('modal');
            if (m === 'rewards') this.openRewardsModal();
            else if (m === 'tables') this.openTableSelectModal();
            else if (m === 'rules') this.openRulesModal();
            else if (m === 'online') this.openOnlineModal();
            else if (m === 'credits') this.openCreditsModal();
            else if (m === 'admin') this.openAdminModal();
            else if (m === 'win') this.triggerSampleWinModal();
            else if (m === 'hub') this.showHub();
            else if (m === 'uno_lobby') { this.hideIntroAndHub(); this.openGameLobby('uno'); }
            else if (m === 'monopoly_lobby') { this.hideIntroAndHub(); this.openGameLobby('monopoly'); }
            else if (m === 'uno' && window.unoGame) { this.hideIntroAndHub(); window.unoGame.open(); }
            else if (m === 'monopoly' && window.monopolyGame) { this.hideIntroAndHub(); window.monopolyGame.open(); }
            else if (m === 'okey101') { this.hideIntroAndHub(); this.okeyVariant = '101'; this.startMatch('pratik'); }
            else if (m === 'chess' && window.chessGame) { this.hideIntroAndHub(); window.chessGame.startSoloGame(); }
            else if (m === 'chessstyle' && window.chessGame) { this.hideIntroAndHub(); this.openGameLobby('chess'); window.chessGame.openStyleModal(true); }
        }

        if (urlParams.has('room')) {
            this.hideIntroAndHub();
            const inviteCode = urlParams.get('room').trim().toUpperCase();
            this.showLobby();
            if (inviteCode) {
                setTimeout(() => {
                    this.openOnlineModal(inviteCode);
                }, 200);
            }
            return;
        }

        if (urlParams.has('autotest') || urlParams.has('play')) {
            this.hideIntroAndHub();
            const tableId = urlParams.get('play') || 'pratik';
            this.hideLobby();
            this.startMatch(tableId);

            if (urlParams.has('focus')) {
                this.renderer.toggleRackView('FOCUS');
            }

            if (urlParams.has('autoturn')) {
                setTimeout(() => {
                    if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                        const slot = this.engine.players[0].rackSlots.findIndex(t => t !== null);
                        if (slot !== -1) {
                            this.handleDiscardSlot(slot);
                        }
                    }
                }, 350);
            }
        } else if (!urlParams.has('modal')) {
            // Normal açılışta (veya ?intro=1 ile) havalı sinematik MasaVerse 3D giriş introsu oynatılır
            if (urlParams.has('skipintro')) {
                this.hideIntroAndHub();
                this.showHub();
            } else {
                this.showIntro();
            }
        }
    }

    initMobileModalClose() {
        const pairs = {
            'table-select-modal': 'btn-close-tables',
            'rewards-modal': 'btn-close-rewards',
            'settings-modal': 'btn-close-settings',
            'online-modal': 'btn-close-online',
            'leaderboard-modal': 'btn-close-leaderboard',
            'listings-modal': 'btn-close-listings',
            'uno-theme-modal': 'btn-close-uno-theme',
            'rules-modal': 'btn-close-rules',
            'credits-modal': 'btn-close-credits',
            'chess-style-modal': 'btn-close-chess-style',
            'mono-trade-modal': 'btn-mono-trade-close',
            'mono-bank-modal': 'btn-mono-bank-close'
        };
        Object.keys(pairs).forEach((modalId) => {
            const modal = document.getElementById(modalId);
            const closer = document.getElementById(pairs[modalId]);
            if (!modal || !closer) return;
            const box = modal.querySelector('.modal-box');
            if (!box || box.querySelector('.mv-modal-x')) return;
            const x = document.createElement('button');
            x.type = 'button';
            x.className = 'mv-modal-x';
            x.setAttribute('aria-label', 'Kapat');
            x.textContent = '\u2715';
            x.addEventListener('click', (e) => {
                e.stopPropagation();
                closer.click();
            });
            box.insertBefore(x, box.firstChild);
        });
    }

    initIntroAndHub() {
        this.hubOverlay = document.getElementById('hub-overlay');

        window.unoGame = (typeof UnoGame !== 'undefined') ? new UnoGame(this) : null;
        window.monopolyGame = (typeof MonopolyGame !== 'undefined') ? new MonopolyGame(this) : null;
        window.chessGame = (typeof ChessGame !== 'undefined') ? new ChessGame(this) : null;

        this.selectedHubGame = 'okey';
        const btnOkey = document.getElementById('hub-select-okey');
        const btnUno = document.getElementById('hub-select-uno');
        const btnMono = document.getElementById('hub-select-monopoly');
        const btnChess = document.getElementById('hub-select-chess');
        const btnMainPlay = document.getElementById('hub-main-play-btn');
        const btnBackHub = document.getElementById('lobby-btn-back-hub');

        const launchHubGame = (gameKey) => {
            this.hideIntroAndHub();
            this.openGameLobby(gameKey || 'okey');
        };

        const highlightHubGame = (gameKey) => {
            this.selectedHubGame = gameKey;
            [btnOkey, btnUno, btnMono, btnChess].forEach(el => { if (el) el.classList.remove('is-featured'); });
            const map = { okey: btnOkey, uno: btnUno, monopoly: btnMono, chess: btnChess };
            if (map[gameKey]) map[gameKey].classList.add('is-featured');
            if (btnMainPlay) {
                const labels = {
                    okey: '▶ Okey 3D / 101 Başlat ›',
                    uno: '▶ Tekno Kart (UNO) Başlat ›',
                    monopoly: '▶ Türkiye Emlak Başlat ›',
                    chess: '▶ Satranç 3D Başlat ›'
                };
                btnMainPlay.innerText = labels[gameKey] || '▶ Oyuna Başla ›';
            }
        };

        if (btnOkey) {
            btnOkey.addEventListener('mouseenter', () => highlightHubGame('okey'));
            btnOkey.addEventListener('click', () => launchHubGame('okey'));
        }
        if (btnUno) {
            btnUno.addEventListener('mouseenter', () => highlightHubGame('uno'));
            btnUno.addEventListener('click', () => launchHubGame('uno'));
        }
        if (btnMono) {
            btnMono.addEventListener('mouseenter', () => highlightHubGame('monopoly'));
            btnMono.addEventListener('click', () => launchHubGame('monopoly'));
        }
        if (btnChess) {
            btnChess.addEventListener('mouseenter', () => highlightHubGame('chess'));
            btnChess.addEventListener('click', () => launchHubGame('chess'));
        }
        if (btnMainPlay) {
            btnMainPlay.addEventListener('click', () => launchHubGame(this.selectedHubGame || 'okey'));
        }
        if (btnBackHub) {
            btnBackHub.addEventListener('click', () => {
                this.showHub();
            });
        }

        const hubSettings = document.getElementById('hub-btn-settings');
        const hubRules = document.getElementById('hub-btn-rules');
        const hubCredits = document.getElementById('hub-btn-credits');
        const hubAdmin = document.getElementById('hub-btn-admin');

        if (hubSettings) hubSettings.addEventListener('click', () => this.openSettingsModal());
        if (hubRules && this.modalRules) hubRules.addEventListener('click', () => this.openRulesModal(this.selectedHubGame || 'okey'));
        if (hubCredits) hubCredits.addEventListener('click', () => this.openCreditsModal());
        if (hubAdmin) {
            if (window.__OKEY_PLAYER_BUILD__) hubAdmin.remove();
            else hubAdmin.addEventListener('click', () => this.openAdminModal());
        }

        // Kartların altındaki mini menü butonları (Ayarlar, Liderlik/Skor Tablosu, İlanlar, Çıkış)
        document.querySelectorAll('[data-hub-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const act = btn.getAttribute('data-hub-action');
                if (act === 'settings') this.openSettingsModal();
                else if (act === 'leaderboard') this.openLeaderboardModal();
                else if (act === 'listings') this.openListingsModal();
                else if (act === 'rewards') this.openRewardsModal();
                else if (act === 'rules' && this.modalRules) this.openRulesModal(this.selectedHubGame || 'okey');
                else if (act === 'credits') this.openCreditsModal();
                else if (act === 'exit-intro') this.exitApplication();
            });
        });

        const btnCloseLb = document.getElementById('btn-close-leaderboard');
        const modalLb = document.getElementById('leaderboard-modal');
        if (btnCloseLb && modalLb) btnCloseLb.addEventListener('click', () => modalLb.classList.add('hidden'));

        const btnCloseList = document.getElementById('btn-close-listings');
        const modalList = document.getElementById('listings-modal');
        if (btnCloseList && modalList) btnCloseList.addEventListener('click', () => modalList.classList.add('hidden'));
    }

    openLeaderboardModal() {
        const modal = document.getElementById('leaderboard-modal');
        const list = document.getElementById('leaderboard-list');
        if (!modal || !list) return;

        const d = this.profile.data;
        const myEntry = {
            name: `${d.name || 'Sen'} (Sen)`,
            coins: d.coins || 0,
            level: d.level || 1,
            wins: (d.stats && d.stats.gamesWon) || 0,
            isMe: true
        };
        const entries = [
            myEntry,
            { name: 'Furkan Yasin Yanılmaz 👑', coins: Math.max(250000, d.coins + 15000), level: 7, wins: 142 },
            { name: 'Demir Bey', coins: 92400, level: 5, wins: 64 },
            { name: 'Defne Hanım', coins: 68150, level: 4, wins: 49 },
            { name: 'Efe', coins: 41200, level: 3, wins: 28 },
            { name: 'Selin', coins: 24500, level: 2, wins: 17 }
        ].sort((a, b) => b.coins - a.coins);

        list.innerHTML = entries.map((e, idx) => `
            <div class="lb-row ${e.isMe ? 'is-me' : ''}">
                <div>
                    <strong style="color:#fde047;margin-right:8px;">#${idx + 1}</strong>
                    <strong>${e.name}</strong>
                    <span style="color:#94a3b8;font-size:12px;margin-left:8px;">Lv.${e.level} • ${e.wins} Galibiyet</span>
                </div>
                <strong style="color:#86efac;">🪙 ${e.coins.toLocaleString()} Çip</strong>
            </div>
        `).join('');

        modal.classList.remove('hidden');
    }

    openListingsModal() {
        const modal = document.getElementById('listings-modal');
        const grid = document.getElementById('listings-grid');
        const pickerGrid = document.getElementById('mono-token-picker-grid');
        if (!modal || !grid || !window.monopolyGame) return;

        // 1. 3D Piyon Figürü Seçici
        const tokenDefs = [
            { idx: 0, name: 'Altın Spor Araba', sub: 'Aerodinamik GT • Altın Alaşım' },
            { idx: 1, name: 'Yakut Stiletto', sub: 'Zarif Topuklu • Kırmızı Mine' },
            { idx: 2, name: 'Safir Jet Uçağı', sub: 'Süpersonik Kanat • Gök Mavisi' },
            { idx: 3, name: 'Zümrüt Lüks Yat', sub: 'Çift Güverte • Boğaziçi Serisi' }
        ];
        const chosenIdx = window.__MONO_HUMAN_TOKEN_IDX__ ?? 0;
        if (pickerGrid) {
            pickerGrid.innerHTML = tokenDefs.map(t => `
                <div class="mono-picker-card ${chosenIdx === t.idx ? 'is-selected' : ''}" data-pick-mono-token="${t.idx}">
                    <div class="mono-picker-icon">${window.monopolyGame.getTokenSVG(t.idx)}</div>
                    <div class="mono-picker-name">${t.name}</div>
                    <div class="mono-picker-sub">${t.sub}</div>
                    <span class="mono-picker-badge">${chosenIdx === t.idx ? '✓ Seçili Figür' : 'Seç'}</span>
                </div>
            `).join('');

            pickerGrid.querySelectorAll('[data-pick-mono-token]').forEach(el => {
                el.addEventListener('click', () => {
                    window.__MONO_HUMAN_TOKEN_IDX__ = parseInt(el.getAttribute('data-pick-mono-token'), 10) || 0;
                    this.notify('3D Monopoly piyon figürün güncellendi!', 'info');
                    this.openListingsModal();
                });
            });
        }

        // 2. 28 Türkiye Şehri, Gar & İşletme Tapusu
        const props = window.monopolyGame.board.filter(sq => sq.type === 'prop' || sq.type === 'rail' || sq.type === 'util');
        grid.innerHTML = props.map(sq => `
            <div class="listing-card">
                <div class="listing-color-bar" style="background:${sq.color || '#64748b'}"></div>
                <div style="font-weight:900;font-size:14px;color:#fff;margin-bottom:4px;">${sq.name}</div>
                <div style="font-size:12px;color:#fde68a;">Tapu Fiyatı: <strong>${sq.price.toLocaleString()}₺</strong></div>
                <div style="font-size:11.5px;color:#86efac;">Başlangıç Kira: ${sq.rent.toLocaleString()}₺</div>
                ${sq.houseCost ? `<div style="font-size:11px;color:#94a3b8;">Ev / Otel Maliyeti: ${sq.houseCost.toLocaleString()}₺</div>` : '<div style="font-size:11px;color:#38bdf8;">Özel Ulaşım / Altyapı</div>'}
            </div>
        `).join('');

        modal.classList.remove('hidden');
    }

    openUnoThemeModal() {
        const modal = document.getElementById('uno-theme-modal');
        const tblGrid = document.getElementById('uno-table-theme-grid');
        const deckGrid = document.getElementById('uno-deck-theme-grid');
        if (!modal) return;

        const tableThemes = [
            { id: 0x162447, name: 'Safir Gece Masası', sub: 'Klasik Derin Lacivert Çuha', swatch: '#162447' },
            { id: 0x3b1022, name: 'Yakut Kadife Masa', sub: 'VIP Koyu Bordo Kart Arenası', swatch: '#58152e' },
            { id: 0x0f2f2b, name: 'Siber Zümrüt Masa', sub: 'Gece Turkuazı Turnuva Masası', swatch: '#11423b' }
        ];
        const deckThemes = [
            { id: 'classic', name: 'Klasik Tekno', sub: 'Kırmızı-Altın Oval Sırt', swatch: '#c92a2a' },
            { id: 'cyber', name: 'Siber Neon', sub: 'Mavi-Mor Parlak Sırt', swatch: '#2563eb' },
            { id: 'gold', name: 'Altın VIP', sub: 'Siyah-Altın Kraliyet Sırtı', swatch: '#d97706' }
        ];

        const curTbl = window.__UNO_TABLE_HEX__ || 0x162447;
        const curDeck = window.__UNO_DECK_STYLE__ || 'classic';

        if (tblGrid) {
            tblGrid.innerHTML = tableThemes.map(t => `
                <div class="mono-picker-card ${curTbl === t.id ? 'is-selected' : ''}" data-pick-uno-tbl="${t.id}">
                    <div class="uno-swatch-circle" style="background:${t.swatch}"></div>
                    <div class="mono-picker-name">${t.name}</div>
                    <div class="mono-picker-sub">${t.sub}</div>
                    <span class="mono-picker-badge">${curTbl === t.id ? '✓ Aktif Masa' : 'Seç'}</span>
                </div>
            `).join('');
            tblGrid.querySelectorAll('[data-pick-uno-tbl]').forEach(el => {
                el.addEventListener('click', () => {
                    window.__UNO_TABLE_HEX__ = parseInt(el.getAttribute('data-pick-uno-tbl'), 10);
                    this.notify('UNO 3D masa atmosferi seçildi!', 'info');
                    this.openUnoThemeModal();
                });
            });
        }

        if (deckGrid) {
            deckGrid.innerHTML = deckThemes.map(d => `
                <div class="mono-picker-card ${curDeck === d.id ? 'is-selected' : ''}" data-pick-uno-deck="${d.id}">
                    <div class="uno-swatch-circle" style="background:${d.swatch};border-color:#fde047;"></div>
                    <div class="mono-picker-name">${d.name}</div>
                    <div class="mono-picker-sub">${d.sub}</div>
                    <span class="mono-picker-badge">${curDeck === d.id ? '✓ Aktif Deste' : 'Seç'}</span>
                </div>
            `).join('');
            deckGrid.querySelectorAll('[data-pick-uno-deck]').forEach(el => {
                el.addEventListener('click', () => {
                    window.__UNO_DECK_STYLE__ = el.getAttribute('data-pick-uno-deck');
                    this.notify('UNO kart arkası stili seçildi!', 'info');
                    this.openUnoThemeModal();
                });
            });
        }

        modal.classList.remove('hidden');
    }

    showIntro() {
        const introEl = document.getElementById('mv-intro-overlay');
        if (!introEl) {
            this.showHub();
            return;
        }
        // 3D Okey sahnesinin intro veya hub arkasında görünmesini kesin olarak engelle!
        document.body.classList.add('in-hub-or-intro');
        // Kullanıcı "OYUNA GİR" butonuna basmadan Hub asla açılmaz!
        if (this.hubOverlay) this.hubOverlay.classList.add('hidden');
        if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
        if (this.uiOverlay) this.uiOverlay.classList.add('hidden');

        clearTimeout(this._introAutoTimer);
        introEl.classList.remove('hidden', 'is-exiting');
        if (window.MVIntro3D) { try { window.MVIntro3D.start(); } catch (e) {} }

        const completeIntro = () => {
            if (introEl.classList.contains('hidden') || introEl.classList.contains('is-exiting')) return;
            if (screen.orientation && typeof screen.orientation.lock === 'function') {
                screen.orientation.lock('landscape').catch(() => {});
            }
            if (this.audio) {
                try {
                    if (typeof this.audio.playTurnNotice === 'function') this.audio.playTurnNotice();
                    if (typeof this.audio.startMenuMusic === 'function') this.audio.startMenuMusic();
                } catch (e) {}
            }
            this.updateLobbyUI();
            if (this.hubOverlay) this.hubOverlay.classList.remove('hidden');
            introEl.classList.add('is-exiting');
            setTimeout(() => {
                introEl.classList.add('hidden');
                introEl.classList.remove('is-exiting');
                if (window.MVIntro3D) { try { window.MVIntro3D.stop(); } catch (e) {} }
            }, 420);
        };

        if (!this._introBound) {
            this._introBound = true;
            const enterBtn = document.getElementById('btn-intro-enter');
            if (enterBtn) {
                enterBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    completeIntro();
                });
            }
            window.addEventListener('keydown', (e) => {
                if (!introEl.classList.contains('hidden') && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    completeIntro();
                }
            });
        }
    }

    exitApplication() {
        if (this.audio && typeof this.audio.stopMenuMusic === 'function') {
            this.audio.stopMenuMusic();
        }
        try { navigator.sendBeacon('/__bye'); } catch (e) {}
        try { window.open('', '_self'); } catch (e) {}
        try { window.close(); } catch (e) {}
        setTimeout(() => {
            document.body.innerHTML = `
                <div style="display:flex;flex-direction:column;height:100vh;align-items:center;justify-content:center;background:#040814;color:#fde047;font-family:'Segoe UI',sans-serif;text-align:center;padding:24px;gap:12px;">
                    <img src="assets/masaverse_logo.png" alt="MasaVerse 3D" style="width:92px;height:92px;border-radius:20px;box-shadow:0 0 30px rgba(245,158,11,0.4);">
                    <h2 style="margin:0;font-size:26px;">MasaVerse 3D Kapatıldı</h2>
                    <p style="color:#94a3b8;max-width:420px;margin:0;">Güvenle çıkış yaptın. Pencere otomatik kapanmadıysa bu sekmeyi kapatabilirsin.</p>
                </div>
            `;
        }, 250);
    }

    showHub() {
        document.body.classList.add('in-hub-or-intro');
        const introEl = document.getElementById('mv-intro-overlay');
        if (introEl) introEl.classList.add('hidden');
        this.updateLobbyUI();
        // UNO / Monopoly açık kaldıysa güvenle kapat ve masayı Okey moduna döndür
        if (window.unoGame && typeof window.unoGame.stopTurnTimer === 'function') window.unoGame.stopTurnTimer();
        ['uno-overlay', 'monopoly-overlay'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        if (this.renderer && typeof this.renderer.setTableMode === 'function' && this.renderer.tableGameMode && this.renderer.tableGameMode !== 'okey') {
            this.renderer.setTableMode('okey');
        }
        if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
        if (this.uiOverlay) this.uiOverlay.classList.add('hidden');
        if (this.hubOverlay) this.hubOverlay.classList.remove('hidden');
    }

    openRulesModal(gameKey = 'okey') {
        if (!this.modalRules) return;
        const key = ['okey', 'uno', 'monopoly', 'chess'].includes(gameKey) ? gameKey : 'okey';
        this.modalRules.querySelectorAll('[data-rules-tab]').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-rules-tab') === key);
        });
        this.modalRules.querySelectorAll('[data-rules-panel]').forEach(p => {
            p.classList.toggle('hidden', p.getAttribute('data-rules-panel') !== key);
        });
        this.modalRules.classList.remove('hidden');
    }

    hideIntroAndHub() {
        clearTimeout(this._introAutoTimer);
        document.body.classList.remove('in-hub-or-intro');
        const introEl = document.getElementById('mv-intro-overlay');
        if (introEl) introEl.classList.add('hidden');
        if (this.hubOverlay) this.hubOverlay.classList.add('hidden');
    }

    // ==========================================
    // LOBİ VE MENÜ KONTROLLERİ
    // ==========================================

    openGameLobby(gameKey = 'okey') {
        this.activeLobbyGame = gameKey;
        const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.innerText = txt; };
        const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

        const variantBar = document.getElementById('okey-variant-bar');
        if (variantBar) variantBar.classList.toggle('hidden', gameKey !== 'okey');

        if (gameKey === 'chess') {
            setTxt('lobby-game-title', 'SATRANÇ 3D');
            setTxt('lobby-game-tagline', 'Mermer & Ahşap VIP Tahta • GUI Çizimli Taşlar • 1v1 Prestij Düellosu');
            setTxt('lobby-online-desc', 'Oda kur, 4 haneli kodu arkadaşına gönder, aynı 3D satranç tahtasında 1v1 kapış!');
            setTxt('lobby-online-tag', '1v1 Düello • Canlı Sohbet • VIP Tahta');

            setHtml('lobby-quick-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><path d="M18 5 V10 M15 7.5 H21" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/><path d="M13 13 C13 10, 23 10, 23 13 L21 19 L23 28 H13 L15 19 Z" fill="#f8fafc" stroke="#f59e0b" stroke-width="1.6"/><rect x="10" y="28" width="16" height="4" rx="1.5" fill="#d97706"/></svg>`);
            setTxt('lobby-quick-title', 'Hızlı Satranç Maçı');
            setTxt('lobby-quick-desc', 'Akıllı yapay zekaya karşı ücretsiz 1v1 VIP satranç düellosu başlat.');
            setTxt('lobby-quick-tag', 'Ücretsiz • 3 Zorluk');

            setHtml('lobby-tables-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><rect x="6" y="7" width="24" height="22" rx="3" fill="#0f172a" stroke="#facc15" stroke-width="2"/><rect x="10" y="11" width="8" height="8" fill="#f8fafc"/><rect x="18" y="11" width="8" height="8" fill="#334155"/><rect x="10" y="19" width="8" height="8" fill="#334155"/><rect x="18" y="19" width="8" height="8" fill="#f8fafc"/></svg>`);
            setTxt('lobby-tables-title', 'Bahisli Satranç Salonları');
            setTxt('lobby-tables-desc', 'Çırak, Usta, Şampiyon ve Büyükusta masalarında çip için düello yap.');
            setTxt('lobby-tables-tag', '1.000 - 80.000 Pot');

            setHtml('lobby-rewards-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="11" r="4" fill="#fde047" stroke="#b45309" stroke-width="1.5"/><path d="M13 16 L10 27 H26 L23 16 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/><rect x="8" y="27" width="20" height="4" rx="1.5" fill="#f59e0b"/></svg>`);
            setTxt('lobby-rewards-title', 'Tahta & Piyon Şekilleri');
            setTxt('lobby-rewards-desc', 'Mermer/Ceviz/Zümrüt tahtaları ve GUI çizimli 3D taş formlarını seç!');
            setTxt('lobby-rewards-tag', '4 Tahta • 4 Taş Şekli');

            setTxt('lobby-settings-desc', 'Ses efektleri, hamle ipucu ve profil tercihleri.');
        } else if (gameKey === 'uno') {
            setTxt('lobby-game-title', 'TEKNO KART 3D (UNO)');
            setTxt('lobby-game-tagline', 'Mat Renk Kartlar • +2/+4 Ceza Zinciri • 3D Masa & Oyuncular');
            setTxt('lobby-online-desc', 'Oda kur, 4 haneli kodu arkadaşlarına gönder, aynı 3D UNO masasında canlı kapış!');
            setTxt('lobby-online-tag', '2-4 Kişi • Canlı UNO • Boş Yerler Bot');

            setHtml('lobby-quick-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><rect x="7" y="5" width="16" height="24" rx="3" transform="rotate(-10 15 17)" fill="#c92a2a" stroke="#fff" stroke-width="1.8"/><rect x="13" y="6" width="16" height="24" rx="3" transform="rotate(8 21 18)" fill="#1c64b0" stroke="#fff" stroke-width="1.8"/><ellipse cx="21" cy="18" rx="4.5" ry="7.5" transform="rotate(-15 21 18)" stroke="#fde047" stroke-width="1.5"/></svg>`);
            setTxt('lobby-quick-title', 'Hızlı UNO Maçı');
            setTxt('lobby-quick-desc', 'Tekno Arena masasında ücretsiz, risksiz mat deste UNO maçı başlat.');
            setTxt('lobby-quick-tag', 'Ücretsiz • Mat Deste');

            setHtml('lobby-tables-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="19" rx="14" ry="9" fill="#162447" stroke="#38bdf8" stroke-width="2"/><rect x="11" y="13" width="6" height="9" rx="1.2" fill="#c92a2a" stroke="#fff" stroke-width="1" transform="rotate(-14 14 17)"/><rect x="18" y="13" width="6" height="9" rx="1.2" fill="#eab308" stroke="#fff" stroke-width="1" transform="rotate(14 21 17)"/></svg>`);
            setTxt('lobby-tables-title', 'Bahisli UNO Salonları');
            setTxt('lobby-tables-desc', 'Hızlı Seri, +4 Ceza Arenası, Ustalar ve VIP Tekno salonlarında çip kazan.');
            setTxt('lobby-tables-tag', '1.000 - 80.000 Pot');

            setHtml('lobby-rewards-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="14" fill="rgba(168,85,247,0.2)" stroke="#c084fc" stroke-width="1.8"/><circle cx="13" cy="15" r="3" fill="#ef4444"/><circle cx="19" cy="12" r="3" fill="#eab308"/><circle cx="24" cy="16" r="3" fill="#22c55e"/><circle cx="21" cy="23" r="3" fill="#3b82f6"/></svg>`);
            setTxt('lobby-rewards-title', 'Deste & Masa Stilleri');
            setTxt('lobby-rewards-desc', '3D UNO kart masası rengini ve kart arkası tasarımını özelleştir!');
            setTxt('lobby-rewards-tag', '3 Masa • 3 Deste Stili');

            setTxt('lobby-settings-desc', 'Ses efektleri, hamle bildirimleri ve profil tercihleri.');
        } else if (gameKey === 'monopoly') {
            setTxt('lobby-game-title', 'TÜRKİYE EMLAK (MONOPOLY)');
            setTxt('lobby-game-tagline', '40 Türkiye Şehri • 100 Şans & 100 Kamu Fonu • 3D Masa & Oyuncular');
            setTxt('lobby-online-desc', 'Oda kur, 4 haneli kodu arkadaşlarına gönder, Türkiye şehirleri için canlı yarış!');
            setTxt('lobby-online-tag', '2-4 Kişi • Canlı Emlak • Boş Yerler Bot');

            setHtml('lobby-quick-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><path d="M6 17L18 7L30 17H26V28H10V17H6Z" fill="#10b981" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/><rect x="15" y="20" width="6" height="8" fill="#064e3b"/></svg>`);
            setTxt('lobby-quick-title', 'Hızlı Emlak Maçı');
            setTxt('lobby-quick-desc', '15.000₺ başlangıç sermayesi ile ücretsiz Türkiye Emlak maçına başla.');
            setTxt('lobby-quick-tag', 'Ücretsiz • 40 Şehir');

            setHtml('lobby-tables-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><rect x="6" y="8" width="24" height="20" rx="3" fill="#065f46" stroke="#facc15" stroke-width="2"/><path d="M10 22L26 14" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><circle cx="13" cy="13" r="2.2" fill="#fde047"/><circle cx="23" cy="23" r="2.2" fill="#38bdf8"/></svg>`);
            setTxt('lobby-tables-title', 'Yatırım & Bahis Masaları');
            setTxt('lobby-tables-desc', 'Anadolu Turu, Ege-Akdeniz, Büyükşehir ve Boğaziçi Holding masalarında yarış.');
            setTxt('lobby-tables-tag', '1.000 - 80.000 Pot');

            setHtml('lobby-rewards-icon', `<svg class="okey-svg" viewBox="0 0 36 36" fill="none"><rect x="8" y="6" width="20" height="24" rx="3" fill="#fffef8" stroke="#facc15" stroke-width="2"/><rect x="10" y="8" width="16" height="6" rx="1" fill="#dc2626"/><line x1="12" y1="18" x2="24" y2="18" stroke="#0f172a" stroke-width="2"/><line x1="12" y1="22" x2="22" y2="22" stroke="#0f172a" stroke-width="2"/></svg>`);
            setTxt('lobby-rewards-title', 'Piyon & Tapu Rehberi');
            setTxt('lobby-rewards-desc', '3D piyon figürünü (Araba, Stiletto, Uçak, Yat) seç ve tapu kiralarını incele!');
            setTxt('lobby-rewards-tag', '4 3D Figür • 28 Tapu');

            setTxt('lobby-settings-desc', 'Ses efektleri, animasyon ve profil tercihleri.');
        } else {
            setTxt('lobby-game-title', 'OKEY 3D');
            setTxt('lobby-game-tagline', '2 Katlı Ahşap Istaka • Sabit Geniş Açı • Biriken Atma Tablaları');
            setTxt('lobby-online-desc', 'Oda kur, 4 haneli kodu veya davet linkini arkadaşlarına gönder, aynı masada canlı oyna!');
            setTxt('lobby-online-tag', '2-4 Kişi • Canlı Sohbet • Boş Yerler Bot');

            setHtml('lobby-quick-icon', `<svg class="okey-svg okey-svg-quick" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="15" fill="rgba(46,204,113,0.18)" stroke="#2ecc71" stroke-width="1.6"/><path d="M19.5 6 L10 19.5 H17.5 L15.5 30 L26 16.5 H18.5 L19.5 6 Z" fill="#f1c40f" stroke="#fff7d6" stroke-width="1.2" stroke-linejoin="round"/></svg>`);
            setTxt('lobby-quick-title', 'Hızlı Oyun');
            setTxt('lobby-quick-desc', 'Mahalle Kahvesi masasında ücretsiz, risksiz pratik oyna.');
            setTxt('lobby-quick-tag', 'Ücretsiz');

            setHtml('lobby-tables-icon', `<svg class="okey-svg okey-svg-tables" viewBox="0 0 36 36" fill="none"><ellipse cx="18" cy="19" rx="14" ry="9" fill="#0f5c35" stroke="#f1c40f" stroke-width="2"/><ellipse cx="18" cy="19" rx="10.5" ry="6.2" stroke="#ffd700" stroke-width="1" stroke-dasharray="2.5 2"/><rect x="11" y="15" width="5" height="7" rx="1" fill="#fffdf7" transform="rotate(-12 11 15)"/><rect x="19" y="14" width="5" height="7" rx="1" fill="#f1c40f" transform="rotate(14 19 14)"/></svg>`);
            setTxt('lobby-tables-title', 'Bahisli Masalar');
            setTxt('lobby-tables-desc', 'Çırak, Usta, Şampiyon ve VIP salonlarında çip için yarış.');
            setTxt('lobby-tables-tag', '1.000 - 80.000 Pot');

            setHtml('lobby-rewards-icon', `<svg class="okey-svg okey-svg-rewards" viewBox="0 0 36 36" fill="none"><rect x="6" y="15" width="24" height="15" rx="2.5" fill="#9c27b0" stroke="#ffd700" stroke-width="1.8"/><rect x="4.5" y="11" width="27" height="5" rx="2" fill="#ba68c8" stroke="#ffd700" stroke-width="1.6"/><rect x="16" y="11" width="4" height="19" fill="#ffd700"/><path d="M18 11 C13 5, 9 8, 13 11 Z" fill="#ffd700"/><path d="M18 11 C23 5, 27 8, 23 11 Z" fill="#ffd700"/></svg>`);
            setTxt('lobby-rewards-title', 'Ödüller & İkramlar');
            setTxt('lobby-rewards-desc', 'İkramlar ve seviyeyle açılan ıstaka koleksiyonu. Masana koy!');
            setTxt('lobby-rewards-tag', '8 İkram • 8 Istaka');

            setTxt('lobby-settings-desc', 'Kamera açıları, Buckshot bakışı, ses ve kontroller.');
        }
        this.initLobbyEffects(gameKey);
        this.showLobby();
    }

    showLobby() {
        this.stopTurnTimer();
        const p101 = document.getElementById('okey101-table-panel');
        if (p101) p101.classList.add('hidden');
        if (this.renderer && typeof this.renderer.setTableMode === 'function') {
            this.renderer.setTableMode('okey');
        }
        if (this.mp && this.mp.isOnline()) {
            this.mp.disconnect(true);
        }
        const bar = document.getElementById('online-ingame-bar');
        const drawer = document.getElementById('online-chat-drawer');
        if (bar) bar.classList.add('hidden');
        if (drawer) drawer.classList.add('hidden');
        this.updateLobbyUI();
        this.lobbyOverlay.classList.remove('hidden');
        this.uiOverlay.classList.add('hidden');
    }

    hideLobby() {
        if (this.audio && typeof this.audio.stopMenuMusic === 'function') this.audio.stopMenuMusic();
        this.lobbyOverlay.classList.add('hidden');
        this.uiOverlay.classList.remove('hidden');
    }

    updateLobbyUI() {
        const d = this.profile.data;
        const nameEl = document.getElementById('lobby-profile-name');
        if (nameEl) nameEl.innerText = d.name || 'Usta Oyuncu';
        this.lobbyCoinsVal.innerText = d.coins.toLocaleString();
        this.lobbyLevelBadge.innerText = `Seviye ${d.level}`;
        const unoTitles = ['Kart Çaylağı', 'Renk Avcısı', 'Seri Oyuncu', '+4 Ustası', 'Masa Hakimi', 'Tekno Şampiyonu', 'Grandmaster UNO'];
        const monoTitles = ['Yeni Yatırımcı', 'Arsa Simsarı', 'Mülk Sahibi', 'Şehir Yatırımcısı', 'Emlak Baronu', 'Holding Patronu', 'Türkiye Emlak Kralı'];
        if (this.activeLobbyGame === 'uno') {
            this.lobbyTitleTag.innerText = unoTitles[Math.min(unoTitles.length - 1, Math.max(0, d.level - 1))];
        } else if (this.activeLobbyGame === 'monopoly') {
            this.lobbyTitleTag.innerText = monoTitles[Math.min(monoTitles.length - 1, Math.max(0, d.level - 1))];
        } else if (this.activeLobbyGame === 'chess') {
            const chessTitles = ['Satranç Çaylağı', 'Kulüp Oyuncusu', 'Usta Adayı', 'FIDE Ustası', 'Uluslararası Usta', 'Büyükusta (GM)', 'Dünya Şampiyonu'];
            this.lobbyTitleTag.innerText = chessTitles[Math.min(chessTitles.length - 1, Math.max(0, d.level - 1))];
        } else {
            this.lobbyTitleTag.innerText = this.profile.getLevelTitle(d.level);
        }

        const currentLvlXP = (d.level > 1) ? this.profile.getXPForLevel(d.level - 1) : 0;
        const nextLvlXP = this.profile.getXPForLevel(d.level);
        const diff = Math.max(1, nextLvlXP - currentLvlXP);
        const progress = Math.min(1, Math.max(0, (d.xp - currentLvlXP) / diff));

        this.lobbyXpFill.style.width = `${Math.round(progress * 100)}%`;
        this.lobbyXpText.innerText = `${(d.xp - currentLvlXP).toLocaleString()} / ${diff.toLocaleString()} XP`;

        // Avatar ikonu: Oyuna özel (Okey -> çay/ikram, UNO -> yelpaze kartlar, Monopoly -> seçili 3D piyon SVG)
        const avatarEl = document.getElementById('lobby-avatar');
        if (avatarEl) {
            if (this.activeLobbyGame === 'uno') {
                avatarEl.innerHTML = `<svg class="okey-svg" viewBox="0 0 48 48" fill="none"><rect x="10" y="9" width="18" height="28" rx="3.5" transform="rotate(-12 19 23)" fill="#c92a2a" stroke="#fff" stroke-width="2"/><rect x="19" y="9" width="18" height="28" rx="3.5" transform="rotate(10 28 23)" fill="#1c64b0" stroke="#fff" stroke-width="2"/><ellipse cx="28" cy="23" rx="5" ry="9" transform="rotate(-12 28 23)" stroke="#fde047" stroke-width="1.8"/></svg>`;
            } else if (this.activeLobbyGame === 'monopoly') {
                const tIdx = window.__MONO_HUMAN_TOKEN_IDX__ ?? 0;
                avatarEl.innerHTML = (window.monopolyGame && window.monopolyGame.getTokenSVG)
                    ? window.monopolyGame.getTokenSVG(tIdx).replace('class="mono-gui-svg"', 'style="width:34px;height:34px;"')
                    : `<img src="assets/masaverse_logo.png" alt="Monopoly" style="width:36px;height:36px;border-radius:8px;">`;
            } else {
                const eq = this.profile.rewardsCatalog.find(r => r.id === d.equippedItem);
                if (eq) avatarEl.innerHTML = eq.icon;
            }
        }

        // Hub üst barını da senkronize et
        const hubName = document.getElementById('hub-profile-name');
        const hubLvl = document.getElementById('hub-level-badge');
        const hubCoins = document.getElementById('hub-coins-val');
        if (hubName) hubName.innerText = d.name || 'Usta Oyuncu';
        if (hubLvl) hubLvl.innerText = `Lv.${d.level}`;
        if (hubCoins) hubCoins.innerText = d.coins.toLocaleString();
    }

    initLobbyEffects(gameKey = 'okey') {
        if (this.lobbyOverlay) {
            this.lobbyOverlay.setAttribute('data-lobby-game', gameKey);
        }

        // 1. Oyuna özel havada süzülen arka plan öğeleri (Okey taşı / UNO kartı / Monopoly ev-otel-piyon)
        const floatingContainer = document.getElementById('lobby-floating-tiles');
        if (floatingContainer) {
            floatingContainer.innerHTML = '';
            const positions = [
                { top: '7%', left: '3%', scale: 1.04, rot: -8, anim: 'floatDriftA', dur: '8.5s', delay: '0s', opacity: 0.86 },
                { top: '30%', left: '6.5%', scale: 0.9, rot: 12, anim: 'floatDriftB', dur: '10s', delay: '1.2s', opacity: 0.78 },
                { top: '56%', left: '2.5%', scale: 1.02, rot: -14, anim: 'floatDriftC', dur: '9.2s', delay: '2.5s', opacity: 0.88 },
                { top: '78%', left: '5.5%', scale: 0.86, rot: 9, anim: 'floatDriftA', dur: '11s', delay: '0.8s', opacity: 0.72 },
                { top: '8%', right: '3.5%', scale: 1.04, rot: 10, anim: 'floatDriftB', dur: '9.5s', delay: '0.4s', opacity: 0.86 },
                { top: '32%', right: '7%', scale: 0.88, rot: -11, anim: 'floatDriftC', dur: '8.8s', delay: '2.1s', opacity: 0.78 },
                { top: '58%', right: '2.8%', scale: 1.08, rot: 15, anim: 'floatDriftA', dur: '10.2s', delay: '1.6s', opacity: 0.88 },
                { top: '80%', right: '6.5%', scale: 0.84, rot: -7, anim: 'floatDriftB', dur: '12s', delay: '3.0s', opacity: 0.70 },
                { top: '3%', left: '28%', scale: 0.76, rot: 5, anim: 'floatDriftC', dur: '11s', delay: '1.8s', opacity: 0.50 },
                { top: '3.5%', right: '27%', scale: 0.76, rot: -6, anim: 'floatDriftA', dur: '10.5s', delay: '2.6s', opacity: 0.50 },
                { bottom: '3%', left: '26%', scale: 0.74, rot: -8, anim: 'floatDriftB', dur: '9.5s', delay: '0.9s', opacity: 0.50 },
                { bottom: '2.5%', right: '25%', scale: 0.74, rot: 10, anim: 'floatDriftC', dur: '11.8s', delay: '3.4s', opacity: 0.50 }
            ];

            if (gameKey === 'uno') {
                const unoCards = [
                    { color: 'red', val: '9' }, { color: 'blue', val: '4' }, { color: 'wild', val: '+4' }, { color: 'yellow', val: '5' },
                    { color: 'green', val: '8' }, { color: 'blue', val: '+2' }, { color: 'red', val: '3' }, { color: 'yellow', val: '2' },
                    { color: 'green', val: '⇄' }, { color: 'red', val: '7' }, { color: 'blue', val: '9' }, { color: 'wild', val: '🌈' }
                ];
                positions.forEach((p, idx) => {
                    const c = unoCards[idx % unoCards.length];
                    const el = document.createElement('div');
                    el.className = `lobby-uno-float uno-matte-${c.color}`;
                    Object.assign(el.style, {
                        top: p.top || '', bottom: p.bottom || '', left: p.left || '', right: p.right || '',
                        opacity: String(p.opacity), transform: `scale(${p.scale}) rotate(${p.rot}deg)`,
                        animation: `${p.anim} ${p.dur} ease-in-out infinite`, animationDelay: p.delay
                    });
                    el.innerHTML = `<span class="luf-tl">${c.val}</span><span class="luf-oval"><span>${c.val}</span></span><span class="luf-br">${c.val}</span>`;
                    floatingContainer.appendChild(el);
                });
            } else if (gameKey === 'monopoly') {
                const monoItems = [
                    { icon: '🏠', bg: '#16a34a', border: '#86efac', label: 'EV' },
                    { icon: '🏨', bg: '#dc2626', border: '#fca5a5', label: 'OTEL' },
                    { icon: '🚗', bg: '#e11d48', border: '#fda4af', label: 'PİYON' },
                    { icon: '🎩', bg: '#d97706', border: '#fde047', label: 'PİYON' },
                    { icon: '🚢', bg: '#2563eb', border: '#93c5fd', label: 'PİYON' },
                    { icon: '🎲', bg: '#475569', border: '#e2e8f0', label: 'ZAR' },
                    { icon: '🏠', bg: '#059669', border: '#6ee7b7', label: 'EV' },
                    { icon: '🏨', bg: '#b91c1c', border: '#fca5a5', label: 'OTEL' },
                    { icon: '💎', bg: '#0284c7', border: '#7dd3fc', label: 'TAPU' },
                    { icon: '🐕', bg: '#9333ea', border: '#d8b4fe', label: 'PİYON' },
                    { icon: '🏛️', bg: '#0d9488', border: '#5eead4', label: 'FON' },
                    { icon: '❓', bg: '#ea580c', border: '#fdba74', label: 'ŞANS' }
                ];
                positions.forEach((p, idx) => {
                    const m = monoItems[idx % monoItems.length];
                    const el = document.createElement('div');
                    el.className = 'lobby-mono-float';
                    Object.assign(el.style, {
                        top: p.top || '', bottom: p.bottom || '', left: p.left || '', right: p.right || '',
                        opacity: String(p.opacity), transform: `scale(${p.scale}) rotate(${p.rot}deg)`,
                        animation: `${p.anim} ${p.dur} ease-in-out infinite`, animationDelay: p.delay,
                        background: `linear-gradient(145deg, ${m.bg}, #0f172a)`, borderColor: m.border
                    });
                    el.innerHTML = `<span class="lmf-icon">${m.icon}</span><span class="lmf-lbl">${m.label}</span>`;
                    floatingContainer.appendChild(el);
                });
            } else {
                const sampleTiles = [
                    { color: 'red', val: '8' }, { color: 'blue', val: '11' }, { color: 'fake-okey', val: '★', isFake: true }, { color: 'yellow', val: '7' },
                    { color: 'black', val: '13' }, { color: 'red', val: '1' }, { color: 'blue', val: '5' }, { color: 'yellow', val: '12' },
                    { color: 'black', val: '10' }, { color: 'red', val: '13' }, { color: 'yellow', val: '4' }, { color: 'blue', val: '9' }
                ];
                positions.forEach((p, idx) => {
                    const t = sampleTiles[idx % sampleTiles.length];
                    const el = document.createElement('div');
                    el.className = `lobby-tile-item color-${t.color}`;
                    Object.assign(el.style, {
                        top: p.top || '', bottom: p.bottom || '', left: p.left || '', right: p.right || '',
                        opacity: String(p.opacity), transform: `scale(${p.scale}) rotate(${p.rot}deg)`,
                        animation: `${p.anim} ${p.dur} ease-in-out infinite`, animationDelay: p.delay
                    });
                    el.innerHTML = `<span class="tile-val">${t.isFake ? '★' : t.val}</span><span class="tile-dot"></span>`;
                    floatingContainer.appendChild(el);
                });
            }
        }

        if (this._lobbyParticlesInited) return;
        this._lobbyParticlesInited = true;

        // 2. Parçacık (Işıltı & Kahve Buharı) Canvas Döngüsü
        const canvas = document.getElementById('lobby-particle-canvas');
        if (canvas) {
            const ctx = canvas.getContext('2d');
            let w = canvas.width = window.innerWidth;
            let h = canvas.height = window.innerHeight;

            const onResize = () => {
                if (this.lobbyOverlay && !this.lobbyOverlay.classList.contains('hidden')) {
                    w = canvas.width = window.innerWidth;
                    h = canvas.height = window.innerHeight;
                }
            };
            window.addEventListener('resize', onResize);

            const particles = [];
            const palette = [
                'rgba(241, 196, 15, ',  // Altın ışıltı
                'rgba(230, 126, 34, ',  // Sıcak amber
                'rgba(46, 204, 113, ',  // Çuha yeşili
                'rgba(255, 235, 200, '  // Fildişi buhar
            ];

            for (let i = 0; i < 45; i++) {
                particles.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: Math.random() * 2.4 + 1.1,
                    color: palette[Math.floor(Math.random() * palette.length)],
                    alpha: Math.random() * 0.55 + 0.2,
                    speedY: -(Math.random() * 0.4 + 0.15),
                    speedX: (Math.random() - 0.5) * 0.25,
                    phase: Math.random() * Math.PI * 2,
                    pulseSpeed: Math.random() * 0.03 + 0.015
                });
            }

            const drawLoop = () => {
                if (this.lobbyOverlay && !this.lobbyOverlay.classList.contains('hidden')) {
                    ctx.clearRect(0, 0, w, h);
                    for (let i = 0; i < particles.length; i++) {
                        const p = particles[i];
                        p.y += p.speedY;
                        p.x += p.speedX + Math.sin(p.phase) * 0.22;
                        p.phase += p.pulseSpeed;

                        if (p.y < -12) {
                            p.y = h + 12;
                            p.x = Math.random() * w;
                        }
                        if (p.x < -12) p.x = w + 12;
                        if (p.x > w + 12) p.x = -12;

                        const curAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase));
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                        ctx.fillStyle = p.color + curAlpha + ')';
                        ctx.shadowBlur = 6;
                        ctx.shadowColor = p.color + '0.7)';
                        ctx.fill();
                    }
                }
                requestAnimationFrame(drawLoop);
            };
            requestAnimationFrame(drawLoop);
        }
    }

    openTableSelectModal() {
        const grid = document.getElementById('table-selection-grid');
        const mTitle = document.getElementById('table-modal-title');
        const mSub = document.getElementById('table-modal-subtitle');
        grid.innerHTML = '';

        let tablesList = this.profile.tables;
        if (this.activeLobbyGame === 'uno') {
            if (mTitle) mTitle.innerText = '🃏 Tekno Kart (UNO) Salonları';
            if (mSub) mSub.innerText = 'Seviyene ve bütçene uygun UNO masasını seç, potu topla!';
            tablesList = [
                { id: 'uno_free', name: 'Tekno Antrenman Masası', desc: 'Ücretsiz, risksiz mat deste UNO ısınma masası.', entryFee: 0, rewardChips: 0, rewardXP: 40, minLevel: 1, icon: '🃏' },
                { id: 'uno_fast', name: 'Hızlı Seri Salonu', desc: 'Tempolu renk ve sayı eşleştirme mücadelesi.', entryFee: 250, rewardChips: 1000, rewardXP: 85, minLevel: 1, icon: '⚡' },
                { id: 'uno_pen', name: '+4 Ceza Arenası', desc: 'Yüksek gerilimli +2/+4 ceza zinciri kapışması.', entryFee: 1000, rewardChips: 4000, rewardXP: 160, minLevel: 2, icon: '🔥' },
                { id: 'uno_pro', name: 'Ustalar Kart Kulübü', desc: 'Deneyimli UNO stratejistlerinin büyük pot masası.', entryFee: 5000, rewardChips: 20000, rewardXP: 320, minLevel: 4, icon: '👑' },
                { id: 'uno_vip', name: 'Grand VIP Tekno Arena', desc: 'Sadece en üst seviye şampiyonlar için dev ödüllü masa.', entryFee: 20000, rewardChips: 80000, rewardXP: 650, minLevel: 6, icon: '💎' }
            ];
        } else if (this.activeLobbyGame === 'monopoly') {
            if (mTitle) mTitle.innerText = '🏙️ Türkiye Emlak Yatırım Masaları';
            if (mSub) mSub.innerText = 'Yatırım bütçene uygun emlak masasını seç, şehirleri toplayıp potu kazan!';
            tablesList = [
                { id: 'mono_free', name: 'Anadolu Başlangıç Masası', desc: 'Ücretsiz, risksiz 40 şehirlik Türkiye Emlak turu.', entryFee: 0, rewardChips: 0, rewardXP: 50, minLevel: 1, icon: '🏘️' },
                { id: 'mono_aegean', name: 'Ege & Akdeniz Yatırım', desc: 'Tatil beldeleri ve liman yatırımlarıyla hızlı kazanç.', entryFee: 250, rewardChips: 1000, rewardXP: 95, minLevel: 1, icon: '🌊' },
                { id: 'mono_metro', name: 'Büyükşehir Emlak Borsası', desc: 'Ankara, İzmir ve Bursa hatlarında yüksek kira rekabeti.', entryFee: 1000, rewardChips: 4000, rewardXP: 180, minLevel: 2, icon: '🏙️' },
                { id: 'mono_bosphorus', name: 'Boğaziçi Holding Kulübü', desc: 'Bebek ve Boğaziçi otelleriyle dev sermaye savaşı.', entryFee: 5000, rewardChips: 20000, rewardXP: 360, minLevel: 4, icon: '🌉' },
                { id: 'mono_vip', name: 'Türkiye Emlak VIP Zirvesi', desc: 'Emlak krallarının yarıştığı en yüksek potlu masa.', entryFee: 20000, rewardChips: 80000, rewardXP: 700, minLevel: 6, icon: '👑' }
            ];
        } else {
            if (mTitle) mTitle.innerText = 'Bahisli Kahvehane Masaları';
            if (mSub) mSub.innerText = 'Bütçenize ve seviyenize uygun masayı seçin, potu toplayın!';
        }

        tablesList.forEach(tbl => {
            const isUnlocked = this.profile.data.level >= tbl.minLevel;
            const isCurrent = (this.activeLobbyGame === 'okey') && (this.profile.data.currentTableId === tbl.id);

            const card = document.createElement('div');
            card.className = `table-card ${isCurrent ? 'table-current' : ''} ${!isUnlocked ? 'table-locked' : ''}`;

            card.innerHTML = `
                <div class="table-icon-header">
                    <span class="table-icon">${tbl.icon}</span>
                    <span class="card-chip-tag ${tbl.entryFee === 0 ? 'tag-free' : 'tag-pot'}">
                        ${tbl.entryFee === 0 ? 'ÜCRETSİZ' : 'BAHİSLİ'}
                    </span>
                </div>
                <div class="table-title">${tbl.name}</div>
                <div class="table-desc">${tbl.desc}</div>
                <div class="table-stats-row">
                    <span class="table-stat-label">Giriş:</span>
                    <span class="table-stat-val-coins">${tbl.entryFee === 0 ? 'Bedava' : tbl.entryFee.toLocaleString() + ' Çip'}</span>
                </div>
                <div class="table-stats-row">
                    <span class="table-stat-label">Kazanılacak Pot:</span>
                    <span class="table-stat-val-pot">${tbl.rewardChips === 0 ? 'Risk Yok' : tbl.rewardChips.toLocaleString() + ' Çip'}</span>
                </div>
                <div class="table-stats-row">
                    <span class="table-stat-label">Kazanılacak XP:</span>
                    <span style="color:#2ecc71;">+${tbl.rewardXP} XP</span>
                </div>
                <button class="btn-select-table" ${!isUnlocked ? 'disabled' : ''}>
                    ${!isUnlocked ? `Seviye ${tbl.minLevel} Gerekli` : (isCurrent ? 'Masa Seçili - Oyna' : 'Masaya Otur & Oyna')}
                </button>
            `;

            if (isUnlocked) {
                card.querySelector('.btn-select-table').addEventListener('click', () => {
                    this.modalTables.classList.add('hidden');
                    if (this.activeLobbyGame === 'uno' && window.unoGame) {
                        if (tbl.entryFee > 0 && this.profile.data.coins < tbl.entryFee) {
                            this.notify(`Yetersiz çip! Giriş için ${tbl.entryFee.toLocaleString()} Çip gerekli.`, 'error');
                            return;
                        }
                        if (tbl.entryFee > 0) this.profile.addCoins(-tbl.entryFee);
                        this.lobbyOverlay.classList.add('hidden');
                        window.unoGame.open({ mode: 'bet', entryFee: tbl.entryFee, rewardChips: tbl.rewardChips, rewardXP: tbl.rewardXP, tableName: tbl.name });
                    } else if (this.activeLobbyGame === 'monopoly' && window.monopolyGame) {
                        if (tbl.entryFee > 0 && this.profile.data.coins < tbl.entryFee) {
                            this.notify(`Yetersiz çip! Giriş için ${tbl.entryFee.toLocaleString()} Çip gerekli.`, 'error');
                            return;
                        }
                        if (tbl.entryFee > 0) this.profile.addCoins(-tbl.entryFee);
                        this.lobbyOverlay.classList.add('hidden');
                        window.monopolyGame.open({ mode: 'bet', entryFee: tbl.entryFee, rewardChips: tbl.rewardChips, rewardXP: tbl.rewardXP, tableName: tbl.name });
                    } else {
                        this.startMatch(tbl.id);
                    }
                });
            }

            grid.appendChild(card);
        });

        this.modalTables.classList.remove('hidden');
    }

    openRewardsModal() {
        const grid = document.getElementById('rewards-catalog-grid');
        grid.innerHTML = '';

        this.profile.rewardsCatalog.forEach(reward => {
            const isUnlocked = this.profile.data.level >= reward.minLevel;
            const isEquipped = (this.profile.data.equippedItem === reward.id);

            const card = document.createElement('div');
            card.className = `reward-card ${isEquipped ? 'reward-equipped' : ''} ${!isUnlocked ? 'reward-locked' : ''}`;

            let actionBtnText = 'Masaya Koy';
            let actionBtnDisabled = false;

            if (!isUnlocked) {
                actionBtnText = `Seviye ${reward.minLevel}`;
                actionBtnDisabled = true;
            } else if (isEquipped) {
                actionBtnText = '✓ Masada Aktif';
                actionBtnDisabled = true;
            }

            card.innerHTML = `
                <div class="reward-icon">${reward.icon}</div>
                <div class="reward-name">${reward.name}</div>
                <div class="reward-desc">${reward.desc}</div>
                <div class="reward-buff">${reward.buff}</div>
                <button class="btn-equip-reward ${isEquipped ? 'btn-equipped-active' : ''}" ${actionBtnDisabled ? 'disabled' : ''}>
                    ${actionBtnText}
                </button>
                <button class="btn-preview-3d" title="3D Modeli İncele">${OkeyIcons.zoomIn} <span>3D İncele</span></button>
            `;

            if (isUnlocked && !isEquipped) {
                card.querySelector('.btn-equip-reward').addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.audio) {
                        if (typeof this.audio.playTilePlace === 'function') this.audio.playTilePlace();
                        else if (typeof this.audio.playTileClack === 'function') this.audio.playTileClack(0.6);
                    }
                    this.profile.equipItem(reward.id);
                    if (this.renderer && typeof this.renderer.updateEquippedItem === 'function') {
                        this.renderer.updateEquippedItem(reward.id);
                    }
                    this.updateLobbyUI();
                    this.openRewardsModal(); // Kartları yenile
                    this.notify(`Masanıza ${reward.name} koyuldu!`, 'info');
                });
            }

            const btnPrev = card.querySelector('.btn-preview-3d');
            if (btnPrev) {
                btnPrev.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showCelebrationModal({
                        badge: isUnlocked ? 'KAHVEHANE İKRAMI' : `SEVİYE ${reward.minLevel}`,
                        title: reward.name,
                        subtitle: isUnlocked ? 'Masanızda kullanıma hazır 3D ikram' : `Bu ikram Seviye ${reward.minLevel}'e ulaştığınızda açılır.`,
                        items: [reward]
                    });
                });
            }

            grid.appendChild(card);
        });

        this.renderRackCollection();
        this.modalRewards.classList.remove('hidden');
    }

    renderRackCollection() {
        const rackGrid = document.getElementById('rack-catalog-grid');
        if (!rackGrid) return;
        rackGrid.innerHTML = '';
        const lvl = this.profile.data.level;
        this.profile.getRackCatalog().forEach(rack => {
            const unlocked = lvl >= rack.minLevel;
            const equipped = this.profile.data.equippedRack === rack.id && unlocked;
            const card = document.createElement('div');
            card.className = `rack-card ${equipped ? 'rack-equipped' : ''} ${!unlocked ? 'rack-locked' : ''}`;
            const free = rack.minLevel === 1;
            card.innerHTML = `
                <div class="rack-preview" style="--rw:${rack.swatch[0]};--rd:${rack.swatch[1]};--rt:${rack.swatch[2]}">
                    <div class="rack-preview-row"></div><div class="rack-preview-row"></div>
                </div>
                <div class="rack-name">${rack.icon} <span>${rack.name}</span></div>
                <div class="rack-desc">${rack.desc}</div>
                <span class="rack-tag ${free ? 'rack-tag-free' : 'rack-tag-lvl'}">${free ? 'ÜCRETSİZ' : 'SEVİYE ' + rack.minLevel}</span>
                <button class="btn-equip-reward ${equipped ? 'btn-equipped-active' : ''}" ${(!unlocked || equipped) ? 'disabled' : ''}>
                    ${!unlocked ? 'Seviye ' + rack.minLevel : (equipped ? '✓ Kullanımda' : 'Istakayı Kullan')}
                </button>
                <button class="btn-preview-3d" title="3D Istakayı İncele">${OkeyIcons.zoomIn} <span>3D İncele</span></button>
            `;

            if (unlocked && !equipped) {
                card.querySelector('.btn-equip-reward').addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this.audio) {
                        if (typeof this.audio.playTilePlace === 'function') this.audio.playTilePlace();
                        else if (typeof this.audio.playTileClack === 'function') this.audio.playTileClack(0.6);
                    }
                    this.profile.equipRack(rack.id);
                    if (this.renderer && typeof this.renderer.applyRackSkin === 'function') {
                        this.renderer.applyRackSkin(rack.skin);
                    }
                    this.renderRackCollection();
                    this.notify(`${rack.name} ıstaka seçildi!`, 'info');
                });
            }

            const btnPrevRack = card.querySelector('.btn-preview-3d');
            if (btnPrevRack) {
                btnPrevRack.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.showCelebrationModal({
                        badge: unlocked ? 'ÖZEL ISTAKA' : `SEVİYE ${rack.minLevel}`,
                        title: rack.name,
                        subtitle: unlocked ? 'Koleksiyonunuzdaki özel cilalı Türk ıstakası' : `Bu ıstaka Seviye ${rack.minLevel}'e ulaştığınızda açılır.`,
                        items: [{
                            id: rack.id,
                            name: rack.name,
                            type: 'rack',
                            icon: rack.icon,
                            desc: rack.desc,
                            buff: 'Özel masif ahşap ve altın pervaz',
                            skin: rack.skin
                        }]
                    });
                });
            }

            rackGrid.appendChild(card);
        });
    }

    handleOpenLuckyBox() {
        const result = this.profile.openLuckyBox();
        this.updateLobbyUI();
        this.updateHUD();

        if (result.type === 'item') {
            this.profile.equipItem(result.item.id);
            if (this.renderer && typeof this.renderer.updateEquippedItem === 'function') {
                this.renderer.updateEquippedItem(result.item.id);
            }
            this.showCelebrationModal({
                badge: 'ŞANSLI SANDIK!',
                title: 'Yeni İkram Kazandınız!',
                subtitle: `Sandıktan "${result.item.name}" çıktı ve masanıza eklendi!`,
                items: [result.item]
            });
            this.openRewardsModal();
        } else {
            if (this.audio) this.audio.playWinFanfare();
            this.showCelebrationModal({
                badge: 'ŞANSLI SANDIK!',
                title: `+${result.amount.toLocaleString()} Çip Kazandınız!`,
                subtitle: 'Kahveci çırağı kasanıza bol bereketli çip ikram etti.',
                items: []
            });
        }
    }

    // ==========================================
    // 3D KUTLAMA & TEBRİKLER MODALI (CELEBRATION)
    // ==========================================

    showCelebrationModal(cfg) {
        if (!this.modalCelebration) return;

        const badgeEl = document.getElementById('celeb-badge');
        const titleEl = document.getElementById('celeb-title');
        const subtitleEl = document.getElementById('celeb-subtitle');
        const tabsEl = document.getElementById('celeb-tabs');

        if (badgeEl) badgeEl.innerText = cfg.badge || 'TEBRİKLER!';
        if (titleEl) titleEl.innerText = cfg.title || 'Yeni Seviyeye Ulaştınız!';
        if (subtitleEl) subtitleEl.innerText = cfg.subtitle || '';

        const items = cfg.items && cfg.items.length > 0 ? cfg.items : [];
        this.celebrationItems = items;

        if (tabsEl) {
            tabsEl.innerHTML = '';
            if (items.length > 1) {
                tabsEl.classList.remove('hidden');
                items.forEach((item, idx) => {
                    const tabBtn = document.createElement('button');
                    tabBtn.className = `celeb-tab-btn ${idx === 0 ? 'active' : ''}`;
                    tabBtn.innerHTML = `${item.icon || ''} <span>${item.name}</span>`;
                    tabBtn.addEventListener('click', () => {
                        tabsEl.querySelectorAll('.celeb-tab-btn').forEach(b => b.classList.remove('active'));
                        tabBtn.classList.add('active');
                        this.displayCelebrationItem(item);
                    });
                    tabsEl.appendChild(tabBtn);
                });
            } else {
                tabsEl.classList.add('hidden');
            }
        }

        if (items.length > 0) {
            this.displayCelebrationItem(items[0]);
        } else {
            this.displayCelebrationFallback(cfg);
        }

        if (this.audio) {
            if (typeof this.audio.playLevelUpFanfare === 'function') this.audio.playLevelUpFanfare();
            else if (typeof this.audio.playWinFanfare === 'function') this.audio.playWinFanfare();
        }

        if (this.confettiFX) {
            this.confettiFX.burst(85);
        }

        this.modalCelebration.classList.remove('hidden');
    }

    displayCelebrationItem(item) {
        this.activeCelebrationItem = item;

        const nameEl = document.getElementById('celeb-item-name');
        const iconEl = document.getElementById('celeb-item-icon');
        const tagEl = document.getElementById('celeb-item-tag');
        const descEl = document.getElementById('celeb-item-desc');
        const buffEl = document.getElementById('celeb-item-buff');
        const equipBtn = document.getElementById('btn-celeb-equip');

        if (nameEl) nameEl.innerText = item.name;
        if (iconEl) iconEl.innerHTML = item.icon || OkeyIcons.rewards;
        if (tagEl) tagEl.innerText = item.type === 'rack' ? 'YENİ ISTAKA' : 'KAHVEHANE İKRAMI';
        if (descEl) descEl.innerText = item.desc || '';
        if (buffEl) buffEl.innerText = item.buff ? `${item.buff}` : (item.type === 'rack' ? 'Özel Ahşap Doku ve Altın İşleme' : '');

        let isEquipped = false;
        if (item.type === 'rack') {
            isEquipped = (this.profile.data.equippedRack === item.id);
            if (equipBtn) equipBtn.innerText = isEquipped ? '✓ Istaka Kullanımda' : 'Bu Istakayı Kullan';
        } else {
            isEquipped = (this.profile.data.equippedItem === item.id);
            if (equipBtn) equipBtn.innerText = isEquipped ? '✓ Masada Aktif' : 'Masaya Koy';
        }
        if (equipBtn) equipBtn.disabled = isEquipped;

        if (this.reward3DViewer) {
            this.reward3DViewer.loadModel(item.id, item.type || 'item', item);
        }
    }

    displayCelebrationFallback(cfg) {
        this.activeCelebrationItem = null;
        const nameEl = document.getElementById('celeb-item-name');
        const iconEl = document.getElementById('celeb-item-icon');
        const tagEl = document.getElementById('celeb-item-tag');
        const descEl = document.getElementById('celeb-item-desc');
        const buffEl = document.getElementById('celeb-item-buff');
        const equipBtn = document.getElementById('btn-celeb-equip');

        if (nameEl) nameEl.innerText = cfg.title || 'Tebrikler!';
        if (iconEl) iconEl.innerHTML = OkeyIcons.coin;
        if (tagEl) tagEl.innerText = 'ÇİP İKRAMI';
        if (descEl) descEl.innerText = cfg.subtitle || 'Kasanıza bol şans ve bereketli çipler eklendi.';
        if (buffEl) buffEl.innerText = 'Kasa Güncellendi';
        if (equipBtn) equipBtn.innerText = '✓ Hesaba Eklendi';
        if (equipBtn) equipBtn.disabled = true;

        if (this.reward3DViewer) {
            this.reward3DViewer.loadModel('altin_tas', 'item');
        }
    }

    equipActiveCelebrationItem() {
        if (!this.activeCelebrationItem) return;
        const item = this.activeCelebrationItem;
        if (this.audio) {
            if (typeof this.audio.playTilePlace === 'function') this.audio.playTilePlace();
            else if (typeof this.audio.playTileClack === 'function') this.audio.playTileClack(0.6);
        }

        if (item.type === 'rack') {
            this.profile.equipRack(item.id);
            if (this.renderer && typeof this.renderer.applyRackSkin === 'function') {
                const r = this.profile.getRackCatalog().find(x => x.id === item.id);
                if (r) this.renderer.applyRackSkin(r.skin);
            }
            this.notify(`${item.name} ıstakanız donatıldı!`, 'info');
        } else {
            this.profile.equipItem(item.id);
            if (this.renderer && typeof this.renderer.updateEquippedItem === 'function') {
                this.renderer.updateEquippedItem(item.id);
            }
            this.notify(`Masanıza ${item.name} koyuldu!`, 'info');
        }

        this.updateLobbyUI();
        this.displayCelebrationItem(item);
        // Ödülü kuşanıp aldıktan sonra menüye dön
        setTimeout(() => {
            this.closeCelebrationModal();
            this.showLobby();
        }, 1200);
    }

    closeCelebrationModal() {
        if (this.modalCelebration) {
            this.modalCelebration.classList.add('hidden');
        }
        if (this.reward3DViewer) {
            this.reward3DViewer.stop();
        }
        if (this.confettiFX) {
            this.confettiFX.stop();
        }
        if (typeof this.celebOnCloseCallback === 'function') {
            const cb = this.celebOnCloseCallback;
            this.celebOnCloseCallback = null;
            cb();
        }
    }

    triggerPendingLevelUpCelebration(onCloseCallback = null) {
        if (!this.pendingLevelUp) {
            if (typeof onCloseCallback === 'function') onCloseCallback();
            return;
        }
        const p = this.pendingLevelUp;
        this.pendingLevelUp = null;
        this.celebOnCloseCallback = onCloseCallback;

        const items = [];
        if (p.unlocks) {
            if (Array.isArray(p.unlocks.rewards)) {
                items.push(...p.unlocks.rewards.map(r => Object.assign({ type: 'item' }, r)));
            }
            if (Array.isArray(p.unlocks.racks)) {
                items.push(...p.unlocks.racks.map(rk => Object.assign({ type: 'rack' }, rk)));
            }
        }

        if (items.length === 0) {
            const rList = this.profile.rewardsCatalog.filter(r => r.minLevel === p.newLevel);
            items.push(...rList.map(r => Object.assign({ type: 'item' }, r)));
            const rkList = this.profile.getRackCatalog().filter(r => r.minLevel === p.newLevel);
            items.push(...rkList.map(rk => Object.assign({ type: 'rack' }, rk)));
        }

        this.showCelebrationModal({
            badge: `SEVİYE ${p.newLevel} KUTLAMASI!`,
            title: 'Tebrikler, Seviye Atladınız!',
            subtitle: `Yeni Unvanınız: ${this.profile.getLevelTitle(p.newLevel)}`,
            items
        });
    }

    openSettingsModal() {
        const toggleHeadlook = document.getElementById('toggle-headlook');
        const sliderHeadlook = document.getElementById('slider-headlook');
        const toggleSound = document.getElementById('toggle-sound-setting');
        const soundDesc = document.getElementById('setting-sound-desc');

        const isOkeyCtx = (!this.activeLobbyGame || this.activeLobbyGame === 'okey');
        document.querySelectorAll('[data-okey-only-setting]').forEach(el => {
            el.classList.toggle('hidden', !isOkeyCtx);
        });
        if (soundDesc) {
            soundDesc.innerText = this.activeLobbyGame === 'uno'
                ? 'Kart çekme, kart atma, ceza zinciri ve kazanma sesleri.'
                : this.activeLobbyGame === 'monopoly'
                    ? 'Zar atma, piyon adımı, tapu satın alma ve kart çevirme sesleri.'
                    : 'Kemik taş şakırtısı, taş çekme ve kazanma sesleri.';
        }

        toggleHeadlook.checked = !!this.renderer.headLookEnabled;
        sliderHeadlook.value = this.renderer.headLookSensitivity || 1.0;
        toggleSound.checked = !this.audio.isMuted;

        this.modalSettings.classList.remove('hidden');
    }

    updateCameraUI(mode, showNotification = false) {
        if (!this.btnCamera) return;
        if (mode === 'FIXED_WIDE') {
            this.btnCamera.innerHTML = `${OkeyIcons.camWide} <span>Sabit Açı</span>`;
            this.btnCamera.title = 'Kamera: Sabit Geniş Açı (Değiştirmek için tıkla)';
            if (showNotification) this.notify('Kamera: Sabit Geniş Açı', 'info');
        } else if (mode === 'BUCKSHOT') {
            this.btnCamera.innerHTML = `${OkeyIcons.camFree} <span>Serbest</span>`;
            this.btnCamera.title = 'Kamera: Buckshot Serbest Bakış (Mouse ile organik bakış)';
            if (showNotification) this.notify('Kamera: Serbest Bakış (Mouse ile baş hareketi)', 'info');
        } else if (mode === 'TABLE') {
            this.btnCamera.innerHTML = `${OkeyIcons.camTop} <span>Masa</span>`;
            this.btnCamera.title = 'Kamera: Kuşbakışı Masa Görünümü';
            if (showNotification) this.notify('Kamera: Kuşbakışı Masa Görünümü', 'info');
        }
    }

    saveAndCloseSettings() {
        const toggleHeadlook = document.getElementById('toggle-headlook');
        const sliderHeadlook = document.getElementById('slider-headlook');
        const toggleSound = document.getElementById('toggle-sound-setting');

        if (toggleHeadlook.checked) {
            this.renderer.setCameraMode('BUCKSHOT', true);
            this.renderer.setHeadLook(true, parseFloat(sliderHeadlook.value));
        } else {
            this.renderer.setCameraMode('FIXED_WIDE', true);
            this.renderer.setHeadLook(false, parseFloat(sliderHeadlook.value));
        }
        this.updateCameraUI(this.renderer.cameraMode, false);

        if (toggleSound.checked === this.audio.isMuted) {
            this.audio.toggleMute();
            this.btnSound.innerHTML = this.audio.isMuted ? `${OkeyIcons.soundOff} <span>Sessiz</span>` : `${OkeyIcons.soundOn} <span>Ses</span>`;
        }

        this.modalSettings.classList.add('hidden');
        this.notify('Ayarlar kaydedildi.', 'info');
    }

    // ==========================================
    // MAÇ BAŞLATMA VE EKONOMİ
    // ==========================================

    startMatch(tableId) {
        this.profile.setCurrentTable(tableId);
        this.currentTable = this.profile.getCurrentTable();

        // Çip kontrolü ve masa giriş ücreti
        if (this.currentTable.entryFee > 0) {
            if (this.profile.data.coins < this.currentTable.entryFee) {
                this.notify('Yetersiz çip! Ücretsiz Pratik Masasını seçin veya yöneticiden çip isteyin.', 'error');
                return;
            }

            const deducted = this.profile.deductCoins(this.currentTable.entryFee);
            if (!deducted) {
                this.notify('Yetersiz çip! Lütfen ücretsiz masayı seçin.', 'error');
                return;
            }
            this.currentPot = this.currentTable.rewardChips;
        } else {
            this.currentPot = 0;
        }

        // Masadaki 3D ikram modelini tazele
        this.renderer.updateEquippedItem(this.profile.data.equippedItem || 'cay');
        this.renderer.applyRackSkin(this.profile.getEquippedRackSkin());

        this.hideLobby();
        this.startNewGame();
    }

    generateTablePlayers() {
        const archetypes = (typeof BOT_ARCHETYPES !== 'undefined') ? [...BOT_ARCHETYPES] : [];
        archetypes.sort(() => Math.random() - 0.5);

        // 3 bot için 3 farklı özgün Türk karakter arketipi seç
        const chosenArchs = [];
        const males = archetypes.filter(a => a.gender === 'male');
        const females = archetypes.filter(a => a.gender === 'female');
        males.sort(() => Math.random() - 0.5);
        females.sort(() => Math.random() - 0.5);

        // En az 1 erkek, 1 kadın garanti olsun, 3.sü rastgele seçilsin
        if (males.length > 0) chosenArchs.push(males[0]);
        if (females.length > 0) chosenArchs.push(females[0]);
        const remaining = [...males.slice(1), ...females.slice(1)].sort(() => Math.random() - 0.5);
        if (remaining.length > 0) chosenArchs.push(remaining[0]);
        // Masadaki koltuklara rastgele dağıt
        chosenArchs.sort(() => Math.random() - 0.5);

        const usedNames = new Set();
        const players = [];

        // 0: Oyuncu (Siz)
        players.push({
            name: this.profile && this.profile.data && this.profile.data.name ? this.profile.data.name : 'Siz',
            gender: 'male',
            avatar: OkeyIcons.botPortrait(null)
        });

        // 1, 2, 3: Botlar
        for (let i = 0; i < 3; i++) {
            const arch = chosenArchs[i] || archetypes[i % archetypes.length];
            let name;
            const pool = (arch && arch.namePool && arch.namePool.length > 0) ? arch.namePool : ['Oyuncu'];
            const shuffledPool = [...pool].sort(() => Math.random() - 0.5);
            name = shuffledPool.find(n => !usedNames.has(n)) || pool[0];
            usedNames.add(name);

            players.push({
                name: name,
                gender: arch ? arch.gender : (i === 2 ? 'female' : 'male'),
                avatar: OkeyIcons.botPortrait(arch),
                archetype: arch,
                styleIdx: i
            });
        }

        return players;
    }

    startNewGame() {
        this.isProcessing = false;
        this.renderer.selectSlot(null);
        this.renderer.setCameraMode(this.renderer.cameraMode || 'FIXED_WIDE', false);
        this.updateCameraUI(this.renderer.cameraMode || 'FIXED_WIDE');
        // İnsan oyuncu başlar (Klasik: 15 taş, 101 Okey: 22 taş)
        const variant = this.okeyVariant || 'classic';
        this.engine.initGame(0, variant, this.okey101Fold !== false);
        if (this.renderer.resetPlayerRackMeshes) this.renderer.resetPlayerRackMeshes();
        if (this.renderer.hideOpponentRacks) this.renderer.hideOpponentRacks();
        this.update101PanelUI();

        // Masadaki 4 oyuncu için tamamen birbirinden farklı Türk isimleri ve modelleri
        const tablePlayers = this.generateTablePlayers();
        this.currentTablePlayers = tablePlayers;

        this.engine.players[0].name = `${tablePlayers[0].name} (Siz)`;
        this.engine.players[1].name = tablePlayers[1].name;
        this.engine.players[2].name = tablePlayers[2].name;
        this.engine.players[3].name = tablePlayers[3].name;

        // HUD bot kartlarını güncelle
        const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
        for (let i = 1; i <= 3; i++) {
            const p = tablePlayers[i];
            const card = this.botCards[i];
            if (card) {
                const nameEl = card.querySelector('.bot-name');
                if (nameEl) nameEl.innerText = `${p.name} (${seatLabels[i]})`;
                const roleEl = card.querySelector('.bot-role-badge');
                if (roleEl) {
                    roleEl.className = 'bot-role-badge badge-bot';
                    roleEl.innerText = '🤖 Bot';
                }
                const avatarEl = card.querySelector('.bot-avatar');
                if (avatarEl) avatarEl.innerHTML = p.avatar;
            }
        }
        this.stopTurnTimer();

        // Yandan alma butonu ipucunu güncelle
        if (this.btnDrawDiscard) {
            this.btnDrawDiscard.title = `Solundaki ${tablePlayers[3].name}'nin attığı taşı al`;
        }

        // 3D Maket İnsanları güncelle
        if (this.renderer && this.renderer.updateMatchBots) {
            this.renderer.updateMatchBots({
                1: tablePlayers[1],
                2: tablePlayers[2],
                3: tablePlayers[3]
            });
        }

        this.updateHUD();
        this.renderer.renderGameState();

        this.statusTextEl.innerText = 'Sıra sizde! Oyuna 15 taşla başladınız, lütfen elinizden 1 taş atın.';
        this.updateButtonStates();
        this.notify(`Yeni oyun başladı: ${this.currentTable.name}. İyi şanslar!`);
    }

    updateHUD() {
        // Tablo bilgisi ve ekonomi
        this.hudTableName.innerText = this.currentTable.name;
        this.hudCoinsVal.innerText = this.profile.data.coins.toLocaleString();
        this.hudPotVal.innerText = this.currentPot > 0 ? this.currentPot.toLocaleString() : 'Pratik';
        this.hudLevelVal.innerText = `Lv.${this.profile.data.level} ${this.profile.getLevelTitle(this.profile.data.level).split(' ')[0]}`;

        // Kalan deste sayısı
        this.deckCountEl.innerText = this.engine.deck.length.toString();

        // Gösterge Taşı Görseli
        const ind = this.engine.indicator;
        if (ind) {
            this.renderMiniTile(this.indicatorTileEl, ind);
        }

        // Okey Taşı Bilgisi
        const okey = this.engine.okey;
        if (okey) {
            this.renderMiniTile(this.okeyTileEl, { color: okey.color, value: okey.value, isFake: false }, true);
        }

        // Bot durumları
        for (let i = 1; i <= 3; i++) {
            const card = this.botCards[i];
            if (card) {
                const countEl = card.querySelector('.tile-count');
                if (countEl) countEl.innerText = `${this.engine.players[i].tiles.length} Taş`;
                const statusEl = card.querySelector('.bot-status');
                if (statusEl) statusEl.innerText = 'Bekliyor';
                card.classList.remove('active-bot');
            }
        }
    }

    renderMiniTile(container, tile, isOkeyBadge = false) {
        container.innerHTML = '';
        const mini = document.createElement('div');
        mini.className = `mini-tile tile-color-${tile.color}`;
        if (isOkeyBadge) mini.classList.add('is-okey-badge');

        const num = document.createElement('span');
        num.className = 'mini-tile-num';
        num.innerText = tile.value;
        mini.appendChild(num);

        if (isOkeyBadge) {
            const star = document.createElement('span');
            star.className = 'mini-tile-star';
            star.innerText = '★';
            mini.appendChild(star);
        }

        container.appendChild(mini);
    }

    updateButtonStates() {
        const isMyTurn = (this.engine.currentTurn === 0);
        const phase = this.engine.turnPhase;

        if (this.renderer && this.renderer.setTurnFocus) {
            this.renderer.setTurnFocus(isMyTurn);
        }

        this.update101PanelUI();

        if (!isMyTurn || this.isProcessing) {
            this.btnDrawDeck.disabled = true;
            this.btnDrawDiscard.disabled = true;
            this.btnDiscard.disabled = true;
            this.btnDeclareWin.disabled = true;
            this.turnBadgeEl.innerText = 'Bekleniyor';
            this.turnBadgeEl.className = 'badge badge-waiting';
            return;
        }

        this.turnBadgeEl.innerText = 'Sıra Sizde';
        this.turnBadgeEl.className = 'badge badge-active';

        if (phase === 'DRAW') {
            this.btnDrawDeck.disabled = false;
            // Sol oyuncunun (Ayşe) atma yerinde taş var mı?
            const leftPile = this.engine.discardPiles[3];
            this.btnDrawDiscard.disabled = (leftPile.length === 0);
            this.btnDiscard.disabled = true;
            this.btnDeclareWin.disabled = true;
            const leftName = (this.engine.players[3] && this.engine.players[3].name) ? this.engine.players[3].name : 'Sol Rakip';
            this.statusTextEl.innerText = `Ortadan taş çekin veya ${leftName}'nin attığı taşı yandan alın.`;
        } else if (phase === 'DISCARD') {
            this.btnDrawDeck.disabled = true;
            this.btnDrawDiscard.disabled = true;
            this.btnDiscard.disabled = (this.renderer.selectedSlotIndex === null);
            this.btnDeclareWin.disabled = false;
            this.statusTextEl.innerText = 'Atmak istediğiniz taşı seçip "Taşı At"a tıklayın ya da taşa çift tıklayın.';
        }
    }

    update101PanelUI() {
        const is101 = this.engine && this.engine.variant === '101';
        const panel = document.getElementById('okey101-table-panel');
        const btnOpen = document.getElementById('btn-101-open');
        const btnLayoff = document.getElementById('btn-101-layoff');
        const lblOpen = document.getElementById('btn-101-open-label');

        if (panel) panel.classList.toggle('hidden', !is101);
        if (btnOpen) btnOpen.classList.toggle('hidden', !is101);
        if (btnLayoff) btnLayoff.classList.toggle('hidden', !is101);
        if (!is101) return;

        const isMyDiscard = (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD' && !this.isProcessing);
        const eval101 = this.engine.findBest101Melds(0);
        const alreadyOpened = !!this.engine.playerOpened[0];

        if (btnOpen) {
            btnOpen.disabled = !(isMyDiscard && eval101.canOpen);
        }
        if (lblOpen) {
            if (alreadyOpened) lblOpen.innerText = 'Yeni Per Aç';
            else if (eval101.openType === 'pair') lblOpen.innerText = `5+ Çift Aç`;
            else lblOpen.innerText = `101 Aç (${eval101.totalPoints}p)`;
        }
        if (btnLayoff) {
            const canLay = isMyDiscard && alreadyOpened && !!this.engine.findLayoffTarget101(0);
            btnLayoff.disabled = !canLay;
        }

        const barajEl = document.getElementById('okey101-baraj-badge');
        const penEl = document.getElementById('okey101-penalty-summary');
        const listEl = document.getElementById('okey101-melds-list');
        if (barajEl) barajEl.innerText = `Baraj: ${this.engine.foldMinScore}+`;
        if (penEl) {
            const pSum = this.engine.getHandPenaltyPoints101(0);
            penEl.innerText = alreadyOpened ? `Kalan: ${pSum}p` : `Açılmadı (${pSum}p)`;
        }
        if (listEl) {
            if (this.engine.tableMelds.length === 0) {
                listEl.innerHTML = '<div class="okey101-empty">Henüz masaya per açılmadı (101+ puan veya 5 çift ile açabilirsin).</div>';
            } else {
                listEl.innerHTML = this.engine.tableMelds.map(m => `
                    <div class="okey101-meld-row">
                        <div class="okey101-meld-owner">${m.ownerName || 'Oyuncu'} • ${m.type === 'pair' ? 'Çift' : (m.type === 'group' ? 'Grup' : 'Seri')}</div>
                        <div class="okey101-meld-tiles">
                            ${m.tiles.map(t => `<span class="okey101-mini-tile c-${t.color}">${t.isFake ? '★' : t.value}</span>`).join('')}
                        </div>
                    </div>
                `).join('');
            }
        }
    }

    handleHuman101Open() {
        if (!this.engine || this.engine.variant !== '101') return;
        if (this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DISCARD') return;
        const res = this.engine.open101Hand(0);
        if (!res.ok) {
            this.audio.playError();
            this.notify(res.reason || '101 barajı henüz sağlanmadı!', 'warning');
            return;
        }
        this.audio.playSelect();
        this.renderer.renderGameState();
        this.updateHUD();
        this.updateButtonStates();
        this.notify(
            res.openType === 'pair'
                ? `🔓 Çiftlerden el açtın! (${res.meldsAdded} çift)`
                : `🔓 ${res.totalPoints} puanla 101 el açtın!`,
            'success'
        );
    }

    handleHuman101Layoff() {
        if (!this.engine || this.engine.variant !== '101') return;
        if (this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DISCARD') return;
        let selTileId = null;
        if (this.renderer.selectedSlotIndex !== null) {
            const t = this.engine.players[0].rackSlots[this.renderer.selectedSlotIndex];
            if (t) selTileId = t.id;
        }
        const res = this.engine.layoffTile101(0, selTileId) || this.engine.layoffTile101(0, null);
        if (!res.ok) {
            this.audio.playError();
            this.notify('Masadaki açılmış perlere işleyebilecek uygun taş bulunamadı.', 'warning');
            return;
        }
        this.audio.playTileClick();
        this.renderer.selectSlot(null);
        this.renderer.renderGameState();
        this.updateHUD();
        this.updateButtonStates();
        this.notify(`➕ İşlek taş işlendi: ${res.tile.toString()}`, 'success');
    }

    handleTileSelected(slotIdx) {
        this.updateButtonStates();
    }

    // ==========================================
    // İNSAN OYUNCU HAMLELERİ
    // ==========================================

    drawFromDeck() {
        if (this.isProcessing || this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DRAW') return;

        // Online Client ise Host'a isteği gönder
        if (this.mp && this.mp.isClient()) {
            this.isProcessing = true;
            this.updateButtonStates();
            this.mp.sendToHost({ type: 'ACTION', action: 'DRAW_DECK' });
            return;
        }

        this.isProcessing = true;
        const emptySlot = this.engine.players[0].rackSlots.indexOf(null);
        const result = this.engine.drawFromDeck(0);

        if (!result.success) {
            if (this.engine.gameOver) {
                this.isProcessing = false;
                if (this.mp && this.mp.isHost()) this.mp.broadcastAll({ type: 'GAME_DRAW' });
                this.showDrawModal();
                return;
            }
            this.notify(result.reason, 'error');
            this.audio.playError();
            this.isProcessing = false;
            return;
        }

        this.updateHUD();
        this.updateButtonStates();

        if (this.mp && this.mp.isHost()) {
            this.broadcastOnlineState({
                type: 'DRAW_DECK',
                actorGlobalSeat: 0,
                tile: this.serializeTile(result.tile)
            });
        }

        // 3D Çekme ve Dönme Animasyonu
        this.renderer.animateDrawTile(result.tile, emptySlot !== -1 ? emptySlot : 14, false, () => {
            this.isProcessing = false;
            this.updateButtonStates();
            this.notify(`${result.tile.toString()} çektiniz.`);
        });
    }

    drawFromDiscard() {
        if (this.isProcessing || this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DRAW') return;

        // Online Client ise Host'a isteği gönder
        if (this.mp && this.mp.isClient()) {
            this.isProcessing = true;
            this.updateButtonStates();
            this.mp.sendToHost({ type: 'ACTION', action: 'DRAW_DISCARD' });
            return;
        }

        this.isProcessing = true;
        const emptySlot = this.engine.players[0].rackSlots.indexOf(null);
        const result = this.engine.drawFromDiscard(0);

        if (!result.success) {
            this.notify(result.reason, 'error');
            this.audio.playError();
            this.isProcessing = false;
            return;
        }

        this.updateHUD();
        this.updateButtonStates();

        if (this.mp && this.mp.isHost()) {
            this.broadcastOnlineState({
                type: 'DRAW_DISCARD',
                actorGlobalSeat: 0,
                tile: this.serializeTile(result.tile)
            });
        }

        // 3D Yandan Alma Animasyonu
        this.renderer.animateDrawTile(result.tile, emptySlot !== -1 ? emptySlot : 14, true, () => {
            this.isProcessing = false;
            this.updateButtonStates();
            this.notify(`Yandan ${result.tile.toString()} aldınız.`);
        });
    }

    handleDiscardSlot(slotIdx) {
        if (this.isProcessing || this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DISCARD') return;

        const tile = this.engine.players[0].rackSlots[slotIdx];
        if (!tile) return;

        // Eğer oyuncunun kalan 14 taşı geçerli bir bitiş eli oluşturuyorsa, bu taşı atmak eli otomatik bitirir!
        const pTiles = this.engine.players[0].tiles;
        if (pTiles.length === 15) {
            const candidateHand = pTiles.filter(t => t.id !== tile.id);
            const winCheck = this.engine.isValidWinningHand(candidateHand);
            if (winCheck && winCheck.isWin) {
                this.renderer.selectedSlotIndex = slotIdx;
                this.checkAndDeclareWin();
                return;
            }
        }

        // Online Client ise sıfır gecikmeli (optimistic) 3D taş atma animasyonu oynat ve Host'a hemen bildir!
        if (this.mp && this.mp.isClient()) {
            this.isProcessing = true;
            this._lastOptimisticDiscardId = tile.id;
            this.renderer.selectSlot(null);

            // Istakadan yerel olarak hemen çıkar ki taş havada asılı kalmasın
            this.engine.players[0].rackSlots[slotIdx] = null;
            this.engine.players[0].tiles = this.engine.players[0].tiles.filter(t => t.id !== tile.id);
            this.updateButtonStates();

            // Host'a anında gönder (animasyon bitmesini beklemeden -> sıfır lag!)
            this.mp.sendToHost({ type: 'ACTION', action: 'DISCARD', tileId: tile.id });

            // Client ekranında tam 3D taş atma animasyonunu oynat
            this.renderer.animateDiscardTile(tile, slotIdx, 0, () => {
                this.notify(`${tile.toString()} attınız.`);
            });
            return;
        }

        this.isProcessing = true;
        const result = this.engine.discardTile(0, tile.id);

        if (!result.success) {
            this.notify(result.reason, 'error');
            this.audio.playError();
            this.isProcessing = false;
            return;
        }

        this.renderer.selectSlot(null);

        // Online Host ise diğer oyuncularta lag olmaması için hamleyi ANINDA yayınla!
        if (this.mp && this.mp.isHost()) {
            this.broadcastOnlineState({
                type: 'DISCARD',
                actorGlobalSeat: 0,
                tile: this.serializeTile(result.discardedTile)
            });
        }

        // 3D Taş Atma Animasyonu
        this.renderer.animateDiscardTile(result.discardedTile, slotIdx, 0, () => {
            this.isProcessing = false;
            this.updateHUD();
            this.updateButtonStates();
            this.notify(`${result.discardedTile.toString()} attınız.`);

            // Okey yere atıldıysa veya sahte okey atıldıysa maketler tepki versin
            const isOkey = this.engine.isRealOkey(result.discardedTile);
            if (isOkey) {
                this.renderer.triggerBotReactions('OKEY_DISCARDED');
                this.audio.playBotLaugh();
                this.notify('😂 OKEYİ YERE ATTINIZ! Rakipler kahkaha atıyor!', 'warning');
            } else if (result.discardedTile.isFake) {
                this.renderer.triggerBotReactions('FAKE_OKEY');
                this.audio.playGasp();
                this.notify('😮 Sahte Okey yere atıldı!', 'info');
            }

            if (this.mp && this.mp.isHost()) {
                this.advanceOnlineTurn();
                return;
            }

            // Sıra Bot 1'e geçer
            this.processBotTurns();
        });
    }

    // ==========================================
    // BOTLARIN TUR DÖNGÜSÜ (AI BOT TURNS)
    // ==========================================

    processBotTurns() {
        const cur = this.engine.currentTurn;
        if (cur === 0 || this.engine.gameOver) {
            for (let i = 1; i <= 3; i++) {
                if (this.botCards[i]) this.botCards[i].classList.remove('active-bot');
            }
            this.audio.playTurnNotice();
            this.updateButtonStates();
            this.statusTextEl.innerText = 'Sıra sizde! Ortadan taş çekin veya yandan alın.';
            return;
        }

        // Online Host modunda sıradaki oyuncu gerçek bir arkadaş ise bot oynatma, bekle!
        if (this.mp && this.mp.isHost() && this.mp.seats[cur] && !this.mp.seats[cur].isBot) {
            const friendName = this.engine.players[cur].name;
            for (let i = 1; i <= 3; i++) {
                if (this.botCards[i]) {
                    this.botCards[i].classList.toggle('active-bot', i === cur);
                    const sEl = this.botCards[i].querySelector('.bot-status');
                    if (sEl) sEl.innerText = (i === cur) ? 'Oynuyor...' : 'Bekliyor';
                }
            }
            this.statusTextEl.innerText = `${friendName} oynuyor...`;
            this.updateButtonStates();
            return;
        }

        const botIdx = cur;
        const botName = this.engine.players[botIdx].name;
        const card = this.botCards[botIdx];

        // Aktif botu vurgula
        for (let i = 1; i <= 3; i++) {
            if (this.botCards[i]) {
                this.botCards[i].classList.toggle('active-bot', i === botIdx);
            }
        }

        if (card) {
            const statusEl = card.querySelector('.bot-status');
            if (statusEl) statusEl.innerText = 'Düşünüyor...';
        }
        this.statusTextEl.innerText = `${botName} düşünüyor...`;
        this.updateButtonStates();

        // 3D Maket Bot Düşünme Mimikleri
        this.renderer.animateBotThink(botIdx);

        // Mahalle Kahvehanesi Replikleri (Her 3 turda bir oyuncular doğal kahvehane sohbeti yapar)
        this.turnCounter = (this.turnCounter || 0) + 1;
        if (this.turnCounter % 3 === 0 && Math.random() < 0.7) {
            const banterBot = ((botIdx + Math.floor(Math.random() * 2)) % 3) + 1;
            this.renderer.triggerBotReactions('TUR_BANTER', banterBot);
        }

        const botDrawDelay = window.OKEY_FAST ? 30 : 1000;
        const botDiscardDelay = window.OKEY_FAST ? 30 : 800;

        setTimeout(() => {
            if (this.engine.gameOver) return;

            // 1. Bot Taş Çeker
            const decision = this.engine.getBotTurnDecision(botIdx);
            let drawRes;
            const setStatus = (txt) => {
                if (!card) return;
                const statusEl = card.querySelector('.bot-status');
                if (statusEl) statusEl.innerText = txt;
            };

            const isDrawFromDiscard = decision.drawFromDiscard;
            if (isDrawFromDiscard) {
                drawRes = this.engine.drawFromDiscard(botIdx);
                if (drawRes.success) {
                    setStatus('Yandan aldı');
                    // Eğer Sağdaki Rakip (botIdx=1) bizim attığımız taşı kaptıysa:
                    if (botIdx === 1) {
                        this.renderer.triggerBotReactions('WRONG_DISCARD_FED');
                        this.audio.playBotLaugh();
                        const rightBotName = this.engine.players[1].name;
                        this.notify(`🤦 Yanlış taş attınız, ${rightBotName} taşı kaptı! "Eyvallah komşu!"`, 'warning');
                    }
                } else {
                    drawRes = this.engine.drawFromDeck(botIdx);
                    setStatus('Ortadan çekti');
                }
            } else {
                drawRes = this.engine.drawFromDeck(botIdx);
                setStatus('Ortadan çekti');
            }

            if (!drawRes.success) {
                if (this.engine.deck.length === 0) {
                    if (this.mp && this.mp.isHost()) this.mp.broadcastAll({ type: 'GAME_DRAW' });
                    this.showDrawModal();
                }
                return;
            }

            // Maket insan kol hareketi ile taşı çeker
            this.renderer.animateBotDraw(botIdx, isDrawFromDiscard);
            this.audio.playTileDraw();
            this.renderer.renderGameState();
            this.updateHUD();

            if (this.mp && this.mp.isHost()) {
                this.broadcastOnlineState({
                    type: isDrawFromDiscard ? 'DRAW_DISCARD' : 'DRAW_DECK',
                    actorGlobalSeat: botIdx
                });
            }

            // 2. Bot Taş Atar (101 Okey'de uygunsa önce el açar ve işlek taş atar)
            setTimeout(() => {
                if (this.engine.gameOver) return;

                if (this.engine.variant === '101') {
                    const evalBot = this.engine.findBest101Melds(botIdx);
                    if (evalBot.canOpen) {
                        const openRes = this.engine.open101Hand(botIdx);
                        if (openRes.ok) {
                            this.notify(`🔓 ${this.engine.players[botIdx].name} ${openRes.totalPoints} puanla 101 açtı!`, 'info');
                        }
                    }
                    if (this.engine.playerOpened[botIdx]) {
                        for (let guard = 0; guard < 5 && this.engine.players[botIdx].tiles.length > 1; guard++) {
                            const lay = this.engine.layoffTile101(botIdx);
                            if (!lay.ok) break;
                        }
                    }
                    this.update101PanelUI();
                    if (this.engine.players[botIdx].tiles.length === 1) {
                        const lastT = this.engine.players[botIdx].tiles[0];
                        this.engine.discardTile(botIdx, lastT.id);
                        this.renderer.renderGameState();
                        this.handleBotWin(this.engine.players[botIdx].name, '101 Okey Bitiş!', [], lastT, botIdx);
                        return;
                    }
                }

                const win = this.engine.findWinningDiscard(botIdx);
                if (win) {
                    const winningTiles = this.engine.players[botIdx].tiles.filter(t => t.id !== win.tile.id);
                    this.lastWin = { hand: winningTiles.map(t => t.toString()), okey: this.engine.okey, type: win.result.name };
                    this.engine.discardTile(botIdx, win.tile.id);
                    this.renderer.renderGameState();
                    if (this.mp && this.mp.isHost()) {
                        this.broadcastOnlineWin(botIdx, this.engine.players[botIdx].name, win.result.name, false, winningTiles, win.tile);
                    }
                    this.handleBotWin(this.engine.players[botIdx].name, win.result.name, winningTiles, win.tile, botIdx);
                    return;
                }

                const tileToDiscard = this.engine.chooseBotDiscardTile(botIdx);
                this.engine.discardTile(botIdx, tileToDiscard.id);

                if (card) {
                    const lastEl = card.querySelector('.bot-last-discard');
                    if (lastEl) lastEl.innerText = `Attı: ${tileToDiscard.toString()}`;
                }

                // Maket insan kol hareketi ile taşı atar
                this.renderer.animateBotDiscard(botIdx);

                // Online modda bot taş attığı anda sıfır gecikmeyle yayınla
                if (this.mp && this.mp.isHost()) {
                    this.broadcastOnlineState({
                        type: 'DISCARD',
                        actorGlobalSeat: botIdx,
                        tile: this.serializeTile(tileToDiscard)
                    });
                }

                this.renderer.animateDiscardTile(tileToDiscard, null, botIdx, () => {
                    this.updateHUD();
                    if (this.mp && this.mp.isHost()) {
                        this.advanceOnlineTurn();
                    } else {
                        this.processBotTurns();
                    }
                });

            }, botDiscardDelay);

        }, botDrawDelay);
    }

    // Deste bitince: atılan taşları karıp (her oyuncunun son taşı hariç) ortaya geri ekle ve oyuna devam et
    continueAfterDeckEmpty() {
        if (this.mp && this.mp.isClient()) {
            this.notify('Deste bitti! Masa sahibinin devam etmesi bekleniyor.', 'info');
            return;
        }
        const eng = this.engine;
        const recycled = [];
        for (let p = 0; p < 4; p++) {
            const pile = eng.discardPiles[p];
            if (pile.length > 1) {
                recycled.push(...pile.splice(0, pile.length - 1));
            }
        }
        if (recycled.length === 0) {
            this.notify('Ortaya eklenecek taş kalmadı!', 'error');
            return;
        }
        eng.shuffle(recycled);
        eng.deck.push(...recycled);
        eng.gameOver = false;

        this.modalWin.classList.add('hidden');
        const btnContinue = document.getElementById('btn-continue-game');
        if (btnContinue) btnContinue.classList.add('hidden');

        this.isProcessing = false;
        this.renderer.renderGameState();
        this.updateHUD();
        this.updateButtonStates();
        this.notify(`Ortaya ${recycled.length} taş eklendi, oyun devam ediyor!`, 'success');
        if (this.audio.playTilePlace) this.audio.playTilePlace();

        if (this.mp && this.mp.isHost()) {
            this.mp.broadcastAll({ type: 'NOTIFY', message: `Ortaya ${recycled.length} taş eklendi, oyun devam ediyor!`, level: 'success' });
            this.broadcastOnlineState({ type: 'RECYCLE_DECK', actorGlobalSeat: 0 });
        }

        if (eng.currentTurn !== 0) {
            this.processBotTurns();
        } else {
            this.statusTextEl.innerText = 'Ortaya taş eklendi! Sıra sizde, ortadan çekin.';
        }
    }

    showDrawModal() {
        this.engine.gameOver = true;
        const btnContinue = document.getElementById('btn-continue-game');
        if (btnContinue) btnContinue.classList.remove('hidden');
        const handDetails = document.getElementById('win-hand-details');
        if (handDetails) handDetails.style.display = 'none';
        const ring = document.getElementById('win-avatar-ring');
        if (ring) ring.className = 'win-avatar-glow-ring';
        document.getElementById('win-title').innerText = 'Deste Bitti';
        document.getElementById('win-desc').innerText = 'Destedeki tüm taşlar bitti, kimse bitiremedi. Oyun berabere.';
        document.getElementById('win-icon').innerHTML = OkeyIcons.zar;
        document.getElementById('win-chips-amount').innerText = '0 Çip';
        document.getElementById('win-xp-amount').innerText = '+25 XP (Katılım)';
        
        const xpRes = this.profile.addXP(25);
        const lvlBanner = document.getElementById('win-lvlup-banner');
        if (xpRes.leveledUp) {
            this.pendingLevelUp = xpRes;
            lvlBanner.classList.remove('hidden');
            lvlBanner.style.cursor = 'pointer';
            lvlBanner.innerHTML = `
                TEBRİKLER! SEVİYE ATLADINIZ!
                <div id="win-new-title" class="new-title-text">Yeni Unvan: ${this.profile.getLevelTitle(xpRes.newLevel)}</div>
                <button class="btn-preview-3d" style="margin: 8px auto 0 auto; max-width: 260px; background: rgba(241,196,15,0.25); border-color: #ffd700; color: #fff;">
                    ${OkeyIcons.rewards} <span>Yeni Ödülleri 3D Gör & Kuşan</span>
                </button>
            `;
            lvlBanner.onclick = () => {
                this.modalWin.classList.add('hidden');
                this.triggerPendingLevelUpCelebration(() => {
                    this.showLobby();
                });
            };
        } else {
            lvlBanner.classList.add('hidden');
        }

        this.updateHUD();
        this.modalWin.classList.remove('hidden');
    }

    // ==========================================
    // KAZANMA VE MAÇ SONU İŞLEMLERİ
    // ==========================================

    checkAndDeclareWin() {
        const pTiles = this.engine.players[0].tiles;
        if (this.engine.variant === '101') {
            if (this.engine.playerOpened[0] && pTiles.length === 1) {
                const lastT = pTiles[0];
                const isOk = this.engine.isRealOkey(lastT);
                this.handleHumanWin(isOk ? '101 Okey (Okeyle Bitiş!)' : '101 Okey Bitiş!', isOk, [], lastT);
                return;
            }
            if (!this.engine.playerOpened[0]) {
                const ev = this.engine.findBest101Melds(0);
                if (!ev.canOpen) {
                    this.audio.playError();
                    this.notify(`101 Okey'de bitmek için önce elini açmalısın (Baraj: ${this.engine.foldMinScore}+ puan veya 5 Çift)!`, 'warning');
                    return;
                }
            }
        }
        if (pTiles.length !== 15) {
            this.audio.playError();
            this.notify('Bitebilmek için elinizde 14 per taşı ve 1 adet atılacak bitiş taşı olmalıdır!', 'warning');
            return;
        }

        let finishTile = null;
        let winResult = null;

        // 1) Seçili taş bitiş taşı olarak denenir
        if (this.renderer.selectedSlotIndex !== null) {
            const sel = this.engine.players[0].rackSlots[this.renderer.selectedSlotIndex];
            if (sel) {
                const r = this.engine.isValidWinningHand(pTiles.filter(t => t.id !== sel.id));
                if (r.isWin) { finishTile = sel; winResult = r; }
            }
        }

        // 2) Seçili taş uymuyorsa / seçim yoksa: bitmeyi sağlayan taşı otomatik bul
        if (!finishTile) {
            const w = this.engine.findWinningDiscard(0);
            if (w) { finishTile = w.tile; winResult = w.result; }
        }

        if (!finishTile) {
            this.audio.playError();
            this.notify('Eliniz henüz bitmeye uygun değil. 14 taşınızın tamamı geçerli perlerden ya da 7 çiftten oluşmalıdır.', 'error');
            return;
        }

        const candidateHand = pTiles.filter(t => t.id !== finishTile.id);
        const isOkeyFinish = this.engine.isRealOkey(finishTile);
        const msg = isOkeyFinish ? `${winResult.name} (OKEY ATARAK BİTİŞ!)` : winResult.name;

        // Online Client ise bitiş talebini Host'a gönder
        if (this.mp && this.mp.isClient()) {
            this.isProcessing = true;
            this.mp.sendToHost({
                type: 'ACTION',
                action: 'DECLARE_WIN',
                finishTileId: finishTile.id
            });
            return;
        }

        // Online Host ise tüm odaya kazandığını duyur
        if (this.mp && this.mp.isHost()) {
            const hostName = (this.mp.seats[0] && this.mp.seats[0].name) ? this.mp.seats[0].name : 'Oda Sahibi';
            this.broadcastOnlineWin(0, hostName, msg, isOkeyFinish, candidateHand, finishTile);
        }

        this.handleHumanWin(msg, isOkeyFinish, candidateHand, finishTile);
    }

    renderWinningHandMelds(winningTiles, finishTile, winnerName = 'Siz', isHuman = true) {
        const _cont = document.getElementById('btn-continue-game');
        if (_cont) _cont.classList.add('hidden');
        const _hd = document.getElementById('win-hand-details');
        if (_hd) _hd.style.display = '';
        const topGroove = document.getElementById('win-rack-top-groove');
        const bottomGroove = document.getElementById('win-rack-bottom-groove');
        const legacyContainer = document.getElementById('win-melds-container');
        const finishWrap = document.getElementById('win-finish-tile-wrap');
        const finishBadge = document.getElementById('win-finish-tile-badge');
        const rackOwnerTitle = document.getElementById('win-rack-owner-title');
        const brassText = document.getElementById('win-brass-text');
        const avatarRing = document.getElementById('win-avatar-ring');
        const winIcon = document.getElementById('win-icon');

        // Istaka Sahibi ve Pirinç Levha Başlıkları
        if (rackOwnerTitle) {
            rackOwnerTitle.innerText = isHuman ? 'SİZİN KAZANAN ISTAKANIZ' : `${winnerName.toUpperCase()}'IN KAZANAN ISTAKASI`;
        }
        if (brassText) {
            brassText.innerText = isHuman ? 'ŞAMPİYON EL DİZİLİMİ' : `${winnerName.toUpperCase()}'IN KAZANAN ELİ`;
        }
        if (avatarRing) {
            avatarRing.className = isHuman ? 'win-avatar-glow-ring is-winner' : 'win-avatar-glow-ring is-bot-winner';
        }
        if (winIcon) {
            winIcon.innerHTML = isHuman ? OkeyIcons.kupa : OkeyIcons.botPortrait(null);
        }

        // Bitiş Taşı Gösterimi
        if (finishWrap) {
            if (finishTile) {
                const isRealOkey = this.engine ? this.engine.isRealOkey(finishTile) : false;
                finishWrap.innerHTML = `
                    <div class="win-finish-container ${isRealOkey ? 'is-okey-finish' : ''}">
                        <div class="win-finish-meta">
                            <span class="finish-label">BİTİŞ TAŞI</span>
                            ${isRealOkey ? '<span class="finish-okey-star">★ OKEYLE BİTİŞ!</span>' : ''}
                        </div>
                        <div class="win-finish-tile-pedestal">
                            ${this.createRealisticTileHTML(finishTile, true)}
                        </div>
                    </div>
                `;
            } else {
                finishWrap.innerHTML = '';
            }
        } else if (finishBadge) {
            if (finishTile) {
                finishBadge.innerText = `Bitiş Taşı: ${finishTile.toString()}`;
                finishBadge.style.display = 'inline-block';
            } else {
                finishBadge.style.display = 'none';
            }
        }

        if (topGroove) topGroove.innerHTML = '';
        if (bottomGroove) bottomGroove.innerHTML = '';
        if (legacyContainer) legacyContainer.innerHTML = '';

        if (!winningTiles || winningTiles.length === 0) {
            if (topGroove) topGroove.innerHTML = '<div class="win-rack-empty-notice">Per detayları bulunamadı.</div>';
            return;
        }

        // 14 taştan perleri ayrıştır
        const meldData = this.engine ? this.engine.getWinningHandMelds(winningTiles) : null;
        let melds = (meldData && meldData.melds && meldData.melds.length > 0) ? meldData.melds : null;

        if (!melds) {
            // Per ayrıştırılamadıysa 7-7 olarak ikiye böl
            melds = [
                { type: 'other', name: 'Açılan Taşlar (1. Raf)', tiles: winningTiles.slice(0, 7) },
                { type: 'other', name: 'Açılan Taşlar (2. Raf)', tiles: winningTiles.slice(7) }
            ];
        }

        // 2 Katlı Istakaya En Dengeli ve Doğal Dağıtım (Üst Kat / Alt Kat)
        let bestSplit = 1;
        let bestDiff = 999;
        for (let i = 1; i < melds.length; i++) {
            const topSum = melds.slice(0, i).reduce((sum, m) => sum + m.tiles.length, 0);
            const bottomSum = melds.slice(i).reduce((sum, m) => sum + m.tiles.length, 0);
            const diff = Math.abs(topSum - bottomSum);
            if (diff < bestDiff) {
                bestDiff = diff;
                bestSplit = i;
            }
        }
        const topMelds = melds.length > 1 ? melds.slice(0, bestSplit) : melds;
        const bottomMelds = melds.length > 1 ? melds.slice(bestSplit) : [];

        // Üst Rafı Doldur
        if (topGroove) {
            this.renderShelfMelds(topGroove, topMelds);
        }

        // Alt Rafı Doldur
        if (bottomGroove) {
            if (bottomMelds.length > 0) {
                this.renderShelfMelds(bottomGroove, bottomMelds);
            } else {
                bottomGroove.innerHTML = '<div class="win-rack-empty-tier">Tüm perler üst kata dizildi</div>';
            }
        }
    }

    renderShelfMelds(shelfElement, shelfMelds) {
        shelfElement.innerHTML = '';
        shelfMelds.forEach((meld, idx) => {
            if (idx > 0) {
                // Perler arası doğal ahşap ıstaka boşluğu
                const spacer = document.createElement('div');
                spacer.className = 'win-rack-meld-spacer';
                shelfElement.appendChild(spacer);
            }

            const meldGroup = document.createElement('div');
            meldGroup.className = 'win-rack-meld-group';

            // Per Şerit Başlığı (Ribbon)
            const ribbon = document.createElement('div');
            ribbon.className = `win-meld-ribbon win-ribbon-${meld.type || 'run'}`;
            ribbon.innerHTML = this.formatMeldRibbonText(meld);
            meldGroup.appendChild(ribbon);

            // Per Taşları Sırası
            const tilesRow = document.createElement('div');
            tilesRow.className = 'win-meld-tiles-group';

            meld.tiles.forEach(tile => {
                const tileWrapper = document.createElement('div');
                tileWrapper.innerHTML = this.createRealisticTileHTML(tile, false, meld);
                if (tileWrapper.firstElementChild) {
                    tilesRow.appendChild(tileWrapper.firstElementChild);
                }
            });

            meldGroup.appendChild(tilesRow);
            shelfElement.appendChild(meldGroup);
        });
    }

    formatMeldRibbonText(meld) {
        if (!meld || !meld.tiles || meld.tiles.length === 0) return 'PER';
        const type = meld.type;

        if (type === 'other') {
            return `◆ ${meld.name || 'AÇILAN EL TAŞLARI'}`;
        }

        if (type === 'pair') {
            const baseTile = meld.tiles.find(t => !this.engine.isRealOkey(t)) || meld.tiles[0];
            const eff = this.engine ? this.engine.getEffectiveTile(baseTile) : baseTile;
            const colorName = { red: 'Kırmızı', yellow: 'Sarı', blue: 'Mavi', black: 'Siyah' }[eff.color] || '';
            return `✦ ÇİFT (${colorName} ${eff.value})`;
        }

        if (type === 'group') {
            const baseTile = meld.tiles.find(t => !this.engine.isRealOkey(t) && !t.isFakeOkey) || meld.tiles[0];
            const eff = this.engine ? this.engine.getEffectiveTile(baseTile) : baseTile;
            return `★ ${eff.value}'Lİ RENKLİ GRUP`;
        }

        // Run (Düz Seri)
        const baseTile = meld.tiles.find(t => !this.engine.isRealOkey(t) && !t.isFakeOkey) || meld.tiles[0];
        const eff = this.engine ? this.engine.getEffectiveTile(baseTile) : baseTile;
        const colorName = { red: 'Kırmızı', yellow: 'Sarı', blue: 'Mavi', black: 'Siyah' }[eff.color] || '';
        const valStr = meld.tiles.map(t => {
            if (this.engine && this.engine.isRealOkey(t)) return '★';
            return t.isFakeOkey ? '★' : t.value;
        }).join('-');
        return `◆ ${colorName.toUpperCase()} SERİ (${valStr})`;
    }

    createRealisticTileHTML(tile, isFinish = false, meld = null) {
        if (!tile) return '';
        const isRealOkey = this.engine ? this.engine.isRealOkey(tile) : false;
        const isFake = !!tile.isFakeOkey;
        const color = isFake ? 'fake' : (tile.color || 'black');
        const colorClass = `tile-${color}`;

        let contentHTML = '';

        if (isFake) {
            // Sahte Okey Taşı: Geleneksel kırmızı/altın oyma yıldız ve zarif halka
            const eff = this.engine ? this.engine.getEffectiveTile(tile) : null;
            const subVal = eff ? eff.value : '';
            contentHTML = `
                <div class="rack-fake-ornament">
                    <span class="rack-fake-star">★</span>
                </div>
                ${subVal ? `<div class="rack-fake-val-tag" title="Sahte Okey (${subVal})">★ ${subVal}</div>` : ''}
            `;
        } else {
            // Standart veya Gerçek Okey Taşı (Otantik Oyuk Çukur ile)
            const displayVal = tile.value;
            contentHTML = `
                <div class="rack-tile-num">${displayVal}</div>
                <div class="rack-tile-dots">
                    <span class="dot dot-center"></span>
                </div>
            `;
        }

        const okeyBanner = isRealOkey ? `
            <div class="rack-okey-pill">
                <span class="okey-star">★</span> OKEY
            </div>
        ` : '';

        const finishClass = isFinish ? 'is-finish-tile' : '';
        const realOkeyClass = isRealOkey ? 'is-real-okey' : '';
        const fakeClass = isFake ? 'is-fake-okey' : '';

        return `
            <div class="rack-tile ${colorClass} ${realOkeyClass} ${fakeClass} ${finishClass}" title="${tile.toString()}">
                ${okeyBanner}
                ${contentHTML}
            </div>
        `;
    }

    handleHumanWin(winType, isOkeyFinish, candidateHand = null, finishTile = null) {
        this.engine.gameOver = true;
        this.audio.playWinFanfare();
        if (this.renderer) {
            this.renderer.triggerBotReactions('WIN');
        }

        // Kazanç hesaplama
        let wonChips = this.currentTable.rewardChips;
        let wonXP = this.currentTable.rewardXP;

        // Bufflar
        if (this.profile.data.equippedItem === 'oralet') {
            wonChips = Math.round(wonChips * 1.15); // +%15 Oralet çip bonusu
        }
        if (this.profile.data.equippedItem === 'cay' || this.profile.data.equippedItem === 'kahve') {
            wonXP = Math.round(wonXP * 1.2); // +%20 Kahve/Çay XP bonusu
        }
        if (isOkeyFinish) {
            wonChips *= 2;
            wonXP = Math.round(wonXP * 1.5);
        }

        // Ödülleri ekle
        if (wonChips > 0) {
            this.profile.addCoins(wonChips);
        }
        const xpRes = this.profile.addXP(wonXP);

        this.profile.data.stats.gamesWon++;
        this.profile.data.stats.gamesPlayed++;
        if (isOkeyFinish) this.profile.data.stats.okeyFinishes++;
        this.profile.saveProfile();

        if (this.steam) {
            this.steam.unlockAchievement('FIRST_WIN');
            if (isOkeyFinish) this.steam.unlockAchievement('OKEY_FINISH');
            if (String(winType).indexOf('7 Çift') !== -1) this.steam.unlockAchievement('SEVEN_PAIRS');
            this.steam.syncCloudSave(JSON.stringify(this.profile.data));
        }

        // Modalı doldur
        document.getElementById('win-icon').innerHTML = OkeyIcons.kupa;
        document.getElementById('win-title').innerText = 'Tebrikler, Kazandınız!';
        document.getElementById('win-desc').innerText = `Bitiş Türü: ${winType}`;
        document.getElementById('win-chips-amount').innerText = `+${wonChips.toLocaleString()} Çip`;
        document.getElementById('win-xp-amount').innerText = `+${wonXP} XP`;

        // Kazanan elin perlerini göster
        const pTiles = candidateHand || this.engine.players[0].tiles.slice(0, 14);
        this.renderWinningHandMelds(pTiles, finishTile, 'Siz', true);

        const lvlBanner = document.getElementById('win-lvlup-banner');
        if (xpRes.leveledUp) {
            this.pendingLevelUp = xpRes;
            lvlBanner.classList.remove('hidden');
            lvlBanner.style.cursor = 'pointer';
            lvlBanner.innerHTML = `
                TEBRİKLER! SEVİYE ATLADINIZ!
                <div id="win-new-title" class="new-title-text">Yeni Unvan: ${this.profile.getLevelTitle(xpRes.newLevel)}</div>
                <button class="btn-preview-3d" style="margin: 8px auto 0 auto; max-width: 260px; background: rgba(241,196,15,0.25); border-color: #ffd700; color: #fff;">
                    ${OkeyIcons.rewards} <span>Yeni Ödülleri 3D Gör & Kuşan</span>
                </button>
            `;
            lvlBanner.onclick = () => {
                this.modalWin.classList.add('hidden');
                this.triggerPendingLevelUpCelebration(() => {
                    this.showLobby();
                });
            };
        } else {
            lvlBanner.classList.add('hidden');
        }

        this.updateHUD();
        this.modalWin.classList.remove('hidden');
    }

    handleBotWin(botName, winType, winningTiles = null, finishTile = null, botIdx = null) {
        this.engine.gameOver = true;
        this.audio.playError();
        const foundIdx = botIdx !== null ? botIdx : this.engine.players.findIndex(p => p.name === botName);
        if (this.renderer) {
            this.renderer.triggerBotReactions('BOT_WIN', foundIdx > 0 ? foundIdx : 2);
            if (foundIdx > 0 && winningTiles) {
                this.renderer.revealOpponentWinningHand(foundIdx, winningTiles);
            }
        }

        this.profile.data.stats.gamesPlayed++;
        const xpRes = this.profile.addXP(30); // Katılım XP
        this.profile.saveProfile();

        const botArch = (this.currentTablePlayers && foundIdx > 0 && this.currentTablePlayers[foundIdx]) ? this.currentTablePlayers[foundIdx].archetype : null;
        document.getElementById('win-icon').innerHTML = OkeyIcons.botPortrait(botArch);
        document.getElementById('win-title').innerText = `${botName} Kazandı!`;
        document.getElementById('win-desc').innerText = `Bitiş Türü: ${winType}. ${botName} elini başarıyla tamamladı.`;
        document.getElementById('win-chips-amount').innerText = `-${this.currentTable.entryFee.toLocaleString()} Çip`;
        document.getElementById('win-xp-amount').innerText = '+30 XP (Katılım)';

        // Kazanan botun elindeki perleri göster
        const bTiles = winningTiles || (foundIdx > 0 ? this.engine.players[foundIdx].tiles.slice(0, 14) : null);
        this.renderWinningHandMelds(bTiles, finishTile, botName, false);
        if (botArch) {
            document.getElementById('win-icon').innerHTML = OkeyIcons.botPortrait(botArch);
        }

        const lvlBanner = document.getElementById('win-lvlup-banner');
        if (xpRes.leveledUp) {
            this.pendingLevelUp = xpRes;
            lvlBanner.classList.remove('hidden');
            lvlBanner.style.cursor = 'pointer';
            lvlBanner.innerHTML = `
                TEBRİKLER! SEVİYE ATLADINIZ!
                <div id="win-new-title" class="new-title-text">Yeni Unvan: ${this.profile.getLevelTitle(xpRes.newLevel)}</div>
                <button class="btn-preview-3d" style="margin: 8px auto 0 auto; max-width: 260px; background: rgba(241,196,15,0.25); border-color: #ffd700; color: #fff;">
                    ${OkeyIcons.rewards} <span>Yeni Ödülleri 3D Gör & Kuşan</span>
                </button>
            `;
            lvlBanner.onclick = () => {
                this.modalWin.classList.add('hidden');
                this.triggerPendingLevelUpCelebration(() => {
                    this.showLobby();
                });
            };
        } else {
            lvlBanner.classList.add('hidden');
        }

        this.updateHUD();
        this.modalWin.classList.remove('hidden');
    }

    // ==========================================
    // ONLINE ÇOK OYUNCULU (ARKADAŞLARLA OYNA)
    // ==========================================

    initOnlineUI() {
        const btnMenuOnline = document.getElementById('menu-btn-online');
        const modalOnline = document.getElementById('online-modal');
        if (!btnMenuOnline || !modalOnline || !this.mp) return;

        this.modalOnline = modalOnline;
        const nameInput = document.getElementById('online-player-name');
        const joinCodeInput = document.getElementById('online-join-code');
        const btnCreate = document.getElementById('btn-online-create');
        const btnJoin = document.getElementById('btn-online-join');
        const btnCopyCode = document.getElementById('btn-copy-room-code');
        const btnCopyLink = document.getElementById('btn-copy-invite-link');
        const btnStartMatch = document.getElementById('btn-online-start-match');
        const btnReady = document.getElementById('btn-online-ready');
        const timerSelect = document.getElementById('online-turn-timer-select');
        const btnTreatCay = document.getElementById('btn-online-treat-cay');
        const btnLeaveRoom = document.getElementById('btn-online-leave-room');
        const btnCloseOnline = document.getElementById('btn-close-online');

        // Lobi sohbeti
        const lobbyChatInput = document.getElementById('online-lobby-chat-input');
        const btnSendLobbyChat = document.getElementById('btn-send-lobby-chat');

        // Oyun içi sohbet
        const hudRoomPill = document.getElementById('online-hud-room-pill');
        const btnToggleChat = document.getElementById('btn-toggle-online-chat');
        const chatDrawer = document.getElementById('online-chat-drawer');
        const btnCloseChatDrawer = document.getElementById('btn-close-chat-drawer');
        const ingameChatInput = document.getElementById('online-ingame-chat-input');
        const btnSendIngameChat = document.getElementById('btn-send-ingame-chat');

        if (nameInput) nameInput.value = this.mp.myName;

        btnMenuOnline.addEventListener('click', () => {
            if (this.mp) {
                this.mp.roomGameType = this.activeLobbyGame || 'okey';
            }
            this.openOnlineModal();
        });

        btnCreate.addEventListener('click', () => {
            const pName = nameInput ? nameInput.value : 'Oyuncu';
            this.mp.createRoom(pName);
        });

        btnJoin.addEventListener('click', () => {
            const pName = nameInput ? nameInput.value : 'Oyuncu';
            const code = joinCodeInput ? joinCodeInput.value : '';
            this.mp.joinRoom(code, pName);
        });

        if (joinCodeInput) {
            joinCodeInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') btnJoin.click();
            });
        }

        btnCopyCode.addEventListener('click', () => {
            if (!this.mp.roomCode) return;
            this.copyTextToClipboard(this.mp.roomCode, `Oda kodu kopyalandı: ${this.mp.roomCode}`);
        });

        btnCopyLink.addEventListener('click', () => {
            if (!this.mp.roomCode) return;
            const host = window.location.hostname;
            const isLocal = (window.location.protocol === 'file:' || host === '127.0.0.1' || host === 'localhost' || !host);
            if (isLocal) {
                const tableObj = this.profile.tables.find(t => t.id === (this.mp.selectedTableId || 'pratik')) || this.profile.tables[0];
                const inviteMsg = `🎴 Okey 3D masama davetlisin!\n🪑 Masa: ${tableObj.name}\n🔑 Oda Kodu: ${this.mp.roomCode}\n👉 Okey 3D'yi aç -> Online Oyna -> Odaya Katıl -> Kodu yaz!`;
                this.copyTextToClipboard(inviteMsg, `Davet mesajı kopyalandı! WhatsApp/Discord'dan arkadaşına yapıştır.`);
            } else {
                const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${this.mp.roomCode}`;
                this.copyTextToClipboard(inviteUrl, 'Davet linki kopyalandı! Arkadaşlarına gönder.');
            }
        });

        const tableSelect = document.getElementById('online-table-select');
        if (tableSelect) {
            tableSelect.addEventListener('change', () => {
                if (this.mp && this.mp.isHost()) {
                    this.mp.selectedTableId = tableSelect.value || 'pratik';
                    this.mp._broadcastRoomState();
                }
            });
        }

        if (timerSelect) {
            timerSelect.addEventListener('change', () => {
                if (this.mp && this.mp.isHost()) {
                    this.mp.turnTimeLimit = parseInt(timerSelect.value, 10) || 0;
                    this.mp._broadcastRoomState();
                }
            });
        }

        if (btnReady) {
            btnReady.addEventListener('click', () => {
                if (this.mp && this.mp.isClient()) {
                    this.mp.toggleReady();
                }
            });
        }

        if (btnTreatCay) {
            btnTreatCay.addEventListener('click', () => {
                if (this.mp && this.mp.isOnline()) {
                    const treats = ['cay', 'simit', 'kahve'];
                    const pick = treats[Math.floor(Math.random() * treats.length)];
                    this.mp.sendTreat(pick);
                }
            });
        }

        btnStartMatch.addEventListener('click', () => {
            if (this.mp.isHost()) {
                this.onlineRoundStarter = 0;
                this.startOnlineMatchAsHost(false);
            }
        });

        btnLeaveRoom.addEventListener('click', () => {
            this.stopTurnTimer();
            this.mp.disconnect(false);
            this.setOnlineStatus('Odadan ayrıldınız.', 'info');
            this.renderOnlineRoomUI();
        });

        btnCloseOnline.addEventListener('click', () => {
            if (this.mp && (this.mp.isOnline() || this.mp.roomCode)) {
                this.stopTurnTimer();
                this.mp.disconnect(false);
            }
            this.modalOnline.classList.add('hidden');
            this.renderOnlineRoomUI();
        });

        const okeyVarSel = document.getElementById('online-okey-variant-select');
        if (okeyVarSel) {
            okeyVarSel.addEventListener('change', () => {
                this.okeyVariant = okeyVarSel.value || 'classic';
                if (this.mp && this.mp.isHost()) {
                    this.mp.roomOkeyVariant = this.okeyVariant;
                    this.mp._broadcastRoomState();
                }
            });
        }

        // Lobi Sohbet Gönderimi
        const sendLobbyMsg = () => {
            if (!lobbyChatInput) return;
            const txt = lobbyChatInput.value.trim();
            if (!txt) return;
            this.mp.sendChat(txt);
            lobbyChatInput.value = '';
        };
        if (btnSendLobbyChat) btnSendLobbyChat.addEventListener('click', sendLobbyMsg);
        if (lobbyChatInput) lobbyChatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendLobbyMsg(); });

        // Oyun İçi Oda Kodu Kopyala & Sohbet Aç/Kapa
        if (hudRoomPill) {
            hudRoomPill.addEventListener('click', () => {
                if (this.mp.roomCode) {
                    this.copyTextToClipboard(this.mp.roomCode, `Oda kodu kopyalandı: ${this.mp.roomCode}`);
                }
            });
        }

        if (btnToggleChat && chatDrawer) {
            btnToggleChat.addEventListener('click', () => {
                chatDrawer.classList.toggle('hidden');
                if (!chatDrawer.classList.contains('hidden')) {
                    this.onlineUnreadChat = 0;
                    const badge = document.getElementById('online-chat-unread');
                    if (badge) badge.classList.add('hidden');
                    if (ingameChatInput) ingameChatInput.focus();
                }
            });
        }

        if (btnCloseChatDrawer && chatDrawer) {
            btnCloseChatDrawer.addEventListener('click', () => chatDrawer.classList.add('hidden'));
        }

        const sendIngameMsg = () => {
            if (!ingameChatInput) return;
            const txt = ingameChatInput.value.trim();
            if (!txt) return;
            this.mp.sendChat(txt);
            ingameChatInput.value = '';
        };
        if (btnSendIngameChat) btnSendIngameChat.addEventListener('click', sendIngameMsg);
        if (ingameChatInput) ingameChatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendIngameMsg(); });

        document.querySelectorAll('.quick-phrase-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const msg = btn.getAttribute('data-msg');
                if (msg) this.mp.sendChat(msg);
            });
        });

        // Multiplayer Olay Dinleyicileri
        this.mp.onStatusChange = (text, type) => this.setOnlineStatus(text, type);
        this.mp.onRoomUpdate = () => {
            this.renderOnlineRoomUI();
            if (this.adminUnlocked) this.refreshAdminLiveStats();
        };
        this.mp.onChatMessage = (senderName, text, senderSeat) => this.appendOnlineChatMessage(senderName, text, senderSeat);
        this.mp.onPingUpdate = (ms) => {
            const pingEl = document.getElementById('online-ping-val');
            if (pingEl) pingEl.innerText = `${ms} ms`;
        };

        // Canlı Admin Radarı / Oyuncu Varlık İşaretçisini Başlat
        if (this.mp.initPresenceSystem) {
            this.mp.initPresenceSystem();
        }
    }

    openOnlineModal(prefillCode = '') {
        if (!this.modalOnline) return;
        const nameInput = document.getElementById('online-player-name');
        const joinCodeInput = document.getElementById('online-join-code');
        const titleEl = this.modalOnline.querySelector('.online-hero-title');
        if (titleEl && this.mp) {
            const gt = this.mp.roomGameType || this.activeLobbyGame || 'okey';
            titleEl.innerText = gt === 'uno'
                ? 'Online Tekno Kart (UNO) Masası'
                : gt === 'monopoly'
                    ? 'Online Türkiye Emlak (Monopoly) Masası'
                    : gt === 'chess'
                        ? 'Online Satranç 3D (1v1 VIP) Masası'
                        : (this.okeyVariant === '101' ? 'Online 101 Okey Masası' : 'Online Arkadaş Masası');
        }
        if (nameInput && this.mp) nameInput.value = this.mp.myName;
        if (joinCodeInput && prefillCode) {
            joinCodeInput.value = prefillCode;
            this.setOnlineStatus(`Davet linkinden "${prefillCode}" odası algılandı. Adını yazıp Katıl'a bas!`, 'success');
        } else {
            const banner = document.getElementById('online-status-banner');
            if (banner) banner.classList.add('hidden');
        }
        this.renderOnlineRoomUI();
        this.modalOnline.classList.remove('hidden');
    }

    setOnlineStatus(text, type = 'info') {
        const banner = document.getElementById('online-status-banner');
        if (!banner) return;
        banner.innerText = text;
        banner.className = `online-status-banner status-${type}`;
        banner.classList.remove('hidden');
    }

    renderOnlineRoomUI() {
        const setupView = document.getElementById('online-setup-view');
        const roomView = document.getElementById('online-room-view');
        const codeDisplay = document.getElementById('online-room-code-display');
        const seatsGrid = document.getElementById('online-seats-grid');
        const btnStart = document.getElementById('btn-online-start-match');
        const btnReady = document.getElementById('btn-online-ready');
        const timerSelect = document.getElementById('online-turn-timer-select');
        const scoreSummary = document.getElementById('online-room-score-summary');
        const waitNote = document.getElementById('online-wait-host-note');

        if (!this.mp || !this.mp.isOnline() || !this.mp.roomCode) {
            if (setupView) setupView.classList.remove('hidden');
            if (roomView) roomView.classList.add('hidden');
            return;
        }

        if (setupView) setupView.classList.add('hidden');
        if (roomView) roomView.classList.remove('hidden');
        if (codeDisplay) codeDisplay.innerText = this.mp.roomCode;

        if (timerSelect) {
            timerSelect.value = String(this.mp.turnTimeLimit ?? 35);
            timerSelect.disabled = !this.mp.isHost();
        }

        const tableSelect = document.getElementById('online-table-select');
        if (tableSelect) {
            tableSelect.value = this.mp.selectedTableId || 'pratik';
            tableSelect.disabled = !this.mp.isHost();
        }

        if (scoreSummary && this.mp.scores) {
            const totalWins = this.mp.scores.reduce((a, b) => a + b, 0);
            if (totalWins === 0) {
                scoreSummary.innerText = '🏆 Oda Skoru: İlk el hazır';
            } else {
                const parts = this.mp.seats.map((s, idx) => s ? `${s.name}: ${this.mp.scores[idx] || 0}` : null).filter(Boolean);
                scoreSummary.innerText = `🏆 Skor: ${parts.join(' • ')}`;
            }
        }

        if (this.mp.isHost()) {
            if (btnStart) btnStart.classList.remove('hidden');
            if (btnReady) btnReady.classList.add('hidden');
            if (waitNote) waitNote.classList.add('hidden');
        } else {
            if (btnStart) btnStart.classList.add('hidden');
            if (btnReady) {
                btnReady.classList.remove('hidden');
                const mySeatObj = this.mp.seats[this.mp.mySeat];
                const isRdy = mySeatObj ? !!mySeatObj.ready : true;
                btnReady.innerText = isRdy ? '✅ Hazırım (İptal)' : '⏳ Hazır Ol';
            }
            if (waitNote) waitNote.classList.remove('hidden');
        }

        const okeyVarChip = document.getElementById('online-okey-variant-chip');
        const okeyVarSel = document.getElementById('online-okey-variant-select');
        const rType = this.mp.roomGameType || 'okey';
        if (okeyVarChip) okeyVarChip.classList.toggle('hidden', rType !== 'okey');
        if (okeyVarSel) {
            okeyVarSel.value = this.mp.roomOkeyVariant || this.okeyVariant || 'classic';
            okeyVarSel.disabled = !this.mp.isHost();
        }

        if (seatsGrid) {
            seatsGrid.innerHTML = '';
            const maxSeats = (rType === 'chess') ? 2 : 4;
            seatsGrid.style.gridTemplateColumns = (rType === 'chess') ? 'repeat(2, 1fr)' : '';
            const seatTitles = (rType === 'chess')
                ? ['1. Koltuk (Beyaz • Masa Sahibi)', '2. Koltuk (Siyah • Rakip)']
                : ['1. Koltuk (Masa Sahibi)', '2. Koltuk (Sağ)', '3. Koltuk (Karşı)', '4. Koltuk (Sol)'];
            const svgCrown = `<svg class="online-seat-svg" viewBox="0 0 36 36" fill="none"><path d="M6 25 L9 12 L15 18 L18 10 L21 18 L27 12 L30 25 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="1.6" stroke-linejoin="round"/><rect x="8" y="26" width="20" height="3.5" rx="1.5" fill="#fde047"/></svg>`;
            const svgPlayer = `<svg class="online-seat-svg" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="12" r="5" fill="#34d399" stroke="#ecfdf5" stroke-width="1.6"/><path d="M8 29 C8 22.5, 12.5 19.5, 18 19.5 C23.5 19.5, 28 22.5, 28 29" fill="rgba(16,185,129,0.28)" stroke="#34d399" stroke-width="1.8" stroke-linecap="round"/></svg>`;
            const svgBot = `<svg class="online-seat-svg" viewBox="0 0 36 36" fill="none"><rect x="9" y="11" width="18" height="14" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/><line x1="18" y1="6" x2="18" y2="11" stroke="#38bdf8" stroke-width="1.8"/><circle cx="18" cy="5.5" r="2" fill="#38bdf8"/><circle cx="14" cy="17.5" r="2" fill="#fde047"/><circle cx="22" cy="17.5" r="2" fill="#fde047"/><path d="M14 21.5 H22" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/></svg>`;

            for (let i = 0; i < maxSeats; i++) {
                const s = this.mp.seats[i];
                const card = document.createElement('div');
                card.className = 'online-seat-card';
                if (s && i === 0) card.classList.add('seat-host');
                else if (s) card.classList.add('seat-filled');

                if (s) {
                    const isMe = (i === this.mp.mySeat);
                    const rdyTxt = i === 0 ? 'ODA SAHİBİ' : (s.ready ? 'HAZIR' : 'HAZIRLANIYOR');
                    const wins = (this.mp.scores && this.mp.scores[i]) ? ` • ★${this.mp.scores[i]}` : '';
                    card.innerHTML = `
                        <div class="online-seat-icon">${i === 0 ? svgCrown : svgPlayer}</div>
                        <div class="online-seat-name">${s.name}${isMe ? ' (Sen)' : ''}</div>
                        <div class="online-seat-role">${rdyTxt}${wins}</div>
                    `;
                } else {
                    card.innerHTML = `
                        <div class="online-seat-icon">${svgBot}</div>
                        <div class="online-seat-name">Boş Koltuk</div>
                        <div class="online-seat-role">${seatTitles[i].split(' ')[0]} • BOT DOLAR</div>
                    `;
                }
                seatsGrid.appendChild(card);
            }
        }
    }

    appendOnlineChatMessage(senderName, text, senderSeat) {
        const targets = [
            document.getElementById('online-lobby-chat-log'),
            document.getElementById('online-ingame-chat-log')
        ];
        targets.forEach(logEl => {
            if (!logEl) return;
            const line = document.createElement('div');
            line.className = (senderSeat === -1) ? 'chat-line chat-system' : 'chat-line';
            if (senderSeat === -1) {
                line.innerText = `• ${text}`;
            } else {
                const authorSpan = document.createElement('span');
                authorSpan.className = 'chat-author';
                authorSpan.innerText = `${senderName}:`;
                line.appendChild(authorSpan);
                line.appendChild(document.createTextNode(text));
            }
            logEl.appendChild(line);
            logEl.scrollTop = logEl.scrollHeight;
        });

        // Oyun içi sohbet kapalıysa okunmamış rozetini artır
        const drawer = document.getElementById('online-chat-drawer');
        if (this.mp && this.mp.inMatch && drawer && drawer.classList.contains('hidden') && senderSeat !== this.mp.mySeat) {
            this.onlineUnreadChat++;
            const badge = document.getElementById('online-chat-unread');
            if (badge) {
                badge.innerText = this.onlineUnreadChat.toString();
                badge.classList.remove('hidden');
            }
        }
    }

    copyTextToClipboard(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                this.notify(successMsg, 'success');
            }).catch(() => {
                this._fallbackCopy(text, successMsg);
            });
        } else {
            this._fallbackCopy(text, successMsg);
        }
    }

    _fallbackCopy(text, successMsg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        this.notify(successMsg, 'success');
    }

    // ==========================================
    // ONLINE MAÇ AKIŞI (HOST TARAF)
    // ==========================================

    serializeTile(tile) {
        if (!tile) return null;
        return { id: tile.id, color: tile.color, value: tile.value, isFake: !!tile.isFake };
    }

    deserializeTile(obj) {
        if (!obj) return null;
        return new Tile(obj.id, obj.color, obj.value, !!obj.isFake);
    }

    startOnlineMatchAsHost(isRematch = false) {
        if (!this.mp || !this.mp.isHost()) return;

        this.mp.inMatch = true;
        const chosenTable = this.profile.tables.find(t => t.id === (this.mp.selectedTableId || 'pratik')) || this.profile.tables[0];
        this.currentTable = chosenTable;
        this.currentPot = chosenTable.rewardChips || 0;

        // Boş koltukları botlarla doldur
        const fallbackBots = this.generateTablePlayers();
        for (let i = 1; i <= 3; i++) {
            if (!this.mp.seats[i]) {
                const b = fallbackBots[i];
                this.mp.seats[i] = {
                    seat: i,
                    name: `${b.name} (Bot)`,
                    isBot: true,
                    peerId: null,
                    archetypeIdx: i
                };
            }
        }

        const roomGame = this.mp.roomGameType || this.activeLobbyGame || 'okey';
        if (roomGame === 'uno' && window.unoGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            window.unoGame.startOnlineAsHost(this.mp);
            return;
        }
        if (roomGame === 'monopoly' && window.monopolyGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            window.monopolyGame.startOnlineAsHost(this.mp);
            return;
        }
        if (roomGame === 'chess' && window.chessGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            const whiteName = this.mp.seats[0]?.name || 'Beyaz';
            const blackName = this.mp.seats[1]?.name || 'Rakip';
            this.mp.broadcastAll({
                type: 'MATCH_START',
                gameType: 'chess',
                roomCode: this.mp.roomCode,
                seats: this.mp.seats,
                scores: this.mp.scores,
                roundNumber: this.mp.roundNumber,
                selectedTableId: this.mp.selectedTableId || 'pratik'
            });
            window.chessGame.startOnlineGame(true, 'w', whiteName, blackName);
            return;
        }

        // Oyun motorunu başlat
        this.isProcessing = false;
        this.renderer.selectSlot(null);
        this.renderer.setCameraMode(this.renderer.cameraMode || 'FIXED_WIDE', false);
        this.updateCameraUI(this.renderer.cameraMode || 'FIXED_WIDE');
        this.renderer.updateEquippedItem(this.profile.data.equippedItem || 'cay');
        this.renderer.applyRackSkin(this.profile.getEquippedRackSkin());

        const starter = this.onlineRoundStarter % 4;
        const okeyVar = this.mp.roomOkeyVariant || this.okeyVariant || 'classic';
        this.engine.initGame(starter, okeyVar, this.okey101Fold !== false);
        if (this.renderer.resetPlayerRackMeshes) this.renderer.resetPlayerRackMeshes();
        if (this.renderer.hideOpponentRacks) this.renderer.hideOpponentRacks();
        this.update101PanelUI();

        // Oyuncu isimleri ve 3D maketler
        const archetypes = (typeof BOT_ARCHETYPES !== 'undefined') ? BOT_ARCHETYPES : [];
        const tablePlayers = [];
        for (let i = 0; i < 4; i++) {
            const seat = this.mp.seats[i];
            const arch = archetypes.length > 0 ? archetypes[(seat.archetypeIdx || i) % archetypes.length] : null;
            this.engine.players[i].name = seat.name;
            this.engine.players[i].isHuman = !seat.isBot;
            tablePlayers.push({
                name: seat.name,
                gender: arch ? arch.gender : 'male',
                avatar: OkeyIcons.botPortrait(arch),
                archetype: arch,
                styleIdx: i,
                isBot: seat.isBot
            });
        }
        this.currentTablePlayers = tablePlayers;

        const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
        for (let i = 1; i <= 3; i++) {
            const p = tablePlayers[i];
            const card = this.botCards[i];
            if (card) {
                const nameEl = card.querySelector('.bot-name');
                if (nameEl) nameEl.innerText = `${p.name} (${seatLabels[i]})`;
                const avatarEl = card.querySelector('.bot-avatar');
                if (avatarEl) avatarEl.innerHTML = p.avatar;
                const lastEl = card.querySelector('.bot-last-discard');
                if (lastEl) lastEl.innerText = '';
                const roleBadge = card.querySelector('.bot-role-badge');
                if (roleBadge) {
                    roleBadge.innerText = p.isBot ? '🤖 Bot' : '🟢 Canlı';
                    roleBadge.className = `bot-role-badge ${p.isBot ? 'badge-bot' : 'badge-human'}`;
                }
            }
        }

        if (this.renderer && this.renderer.updateMatchBots) {
            this.renderer.updateMatchBots({
                1: tablePlayers[1],
                2: tablePlayers[2],
                3: tablePlayers[3]
            });
        }

        if (!isRematch) {
            this.mp.scores = [0, 0, 0, 0];
            this.mp.roundNumber = 1;
        } else {
            this.mp.roundNumber = (this.mp.roundNumber || 1) + 1;
        }
        this.updateOnlineScorePill();

        // UI göster
        if (this.modalOnline) this.modalOnline.classList.add('hidden');
        this.hideLobby();
        this._showOnlineInGameBar();

        this.updateHUD();
        this.hudTableName.innerText = `${this.currentTable.name} • Oda: ${this.mp.roomCode}`;
        this.renderer.renderGameState();
        this.updateButtonStates();

        // Bağlı arkadaşlara MATCH_START + ilk STATE_SYNC gönder
        for (let seatIdx = 1; seatIdx <= 3; seatIdx++) {
            if (this.mp.connections[seatIdx]) {
                const payload = {
                    type: 'MATCH_START',
                    roomCode: this.mp.roomCode,
                    seats: this.mp.seats,
                    scores: this.mp.scores,
                    roundNumber: this.mp.roundNumber,
                    turnTimeLimit: this.mp.turnTimeLimit,
                    selectedTableId: this.mp.selectedTableId || 'pratik',
                    state: this._buildStateForSeat(seatIdx, null)
                };
                this.mp.sendToSeat(seatIdx, payload);
            }
        }

        this.notify(isRematch ? `Yeni online el başladı! (Tur ${this.mp.roundNumber})` : `Online masa başladı! Oda: ${this.mp.roomCode}`, 'success');
        this.advanceOnlineTurn();
    }

    _showOnlineInGameBar() {
        const bar = document.getElementById('online-ingame-bar');
        const codeEl = document.getElementById('online-hud-room-code');
        if (bar) bar.classList.remove('hidden');
        if (codeEl && this.mp) codeEl.innerText = this.mp.roomCode || '----';
        this.updateOnlineScorePill();
    }

    updateOnlineScorePill() {
        const scoreEl = document.getElementById('online-score-val');
        if (!scoreEl || !this.mp) return;
        const round = this.mp.roundNumber || 1;
        const mySeat = this.mp.mySeat || 0;
        const myScore = (Array.isArray(this.mp.scores) ? this.mp.scores[mySeat] : 0) || 0;
        scoreEl.innerText = `Tur ${round} • Skor: ${myScore}`;
    }

    _buildStateForSeat(targetSeat, lastAction = null) {
        const eng = this.engine;
        const playersMapped = [];
        const discardsMapped = [];

        for (let local = 0; local < 4; local++) {
            const global = (local + targetSeat) % 4;
            const seatInfo = this.mp.seats[global] || { name: eng.players[global].name, isBot: true, archetypeIdx: global };
            playersMapped.push({
                name: seatInfo.name,
                isBot: !!seatInfo.isBot,
                tileCount: eng.players[global].tiles.length,
                archetypeIdx: seatInfo.archetypeIdx || global
            });
            discardsMapped.push(eng.discardPiles[global].map(t => this.serializeTile(t)));
        }

        let mappedAction = null;
        if (lastAction) {
            mappedAction = {
                type: lastAction.type,
                actorLocalSeat: ((lastAction.actorGlobalSeat - targetSeat) % 4 + 4) % 4,
                tile: lastAction.tile || null
            };
        }

        return {
            indicator: this.serializeTile(eng.indicator),
            okey: eng.okey,
            deckCount: eng.deck.length,
            currentTurn: ((eng.currentTurn - targetSeat) % 4 + 4) % 4,
            turnPhase: eng.turnPhase,
            gameOver: eng.gameOver,
            myHand: eng.players[targetSeat].tiles.map(t => this.serializeTile(t)),
            players: playersMapped,
            discardPiles: discardsMapped,
            lastAction: mappedAction,
            scores: this.mp.scores,
            roundNumber: this.mp.roundNumber,
            turnTimeLimit: this.mp.turnTimeLimit
        };
    }

    broadcastOnlineState(lastAction = null) {
        if (!this.mp || !this.mp.isHost()) return;
        for (let seatIdx = 1; seatIdx <= 3; seatIdx++) {
            if (this.mp.connections[seatIdx]) {
                const state = this._buildStateForSeat(seatIdx, lastAction);
                this.mp.sendToSeat(seatIdx, { type: 'STATE_SYNC', state });
            }
        }
    }

    broadcastOnlineWin(winnerGlobalSeat, winnerName, winType, isOkeyFinish, winningTiles, finishTile) {
        if (!this.mp || !this.mp.isHost()) return;
        this.stopTurnTimer();
        const pts = isOkeyFinish ? 2 : 1;
        this.mp.scores[winnerGlobalSeat] = (this.mp.scores[winnerGlobalSeat] || 0) + pts;
        this.updateOnlineScorePill();

        this.mp.broadcastAll({
            type: 'GAME_WIN',
            winnerGlobalSeat,
            winnerName,
            winType,
            isOkeyFinish,
            scores: this.mp.scores,
            roundNumber: this.mp.roundNumber,
            winningTiles: (winningTiles || []).map(t => this.serializeTile(t)),
            finishTile: this.serializeTile(finishTile)
        });
    }

    advanceOnlineTurn() {
        if (!this.mp || !this.mp.isHost() || this.engine.gameOver) {
            this.stopTurnTimer();
            return;
        }
        const cur = this.engine.currentTurn;

        if (cur === 0) {
            for (let i = 1; i <= 3; i++) {
                if (this.botCards[i]) this.botCards[i].classList.remove('active-bot');
            }
            this.audio.playTurnNotice();
            this.updateButtonStates();
            this.statusTextEl.innerText = (this.engine.turnPhase === 'DISCARD')
                ? 'Sıra sizde! Elinizden 1 taş atın.'
                : 'Sıra sizde! Ortadan taş çekin veya yandan alın.';
            this.startTurnTimer(this.mp.turnTimeLimit || 35);
            return;
        }

        const seat = this.mp.seats[cur];
        if (seat && seat.isBot) {
            this.stopTurnTimer();
            this.processBotTurns();
        } else {
            // Bağlı insan arkadaşın sırası -> bekle
            const friendName = this.engine.players[cur].name;
            for (let i = 1; i <= 3; i++) {
                if (this.botCards[i]) {
                    this.botCards[i].classList.toggle('active-bot', i === cur);
                    const sEl = this.botCards[i].querySelector('.bot-status');
                    if (sEl) sEl.innerText = (i === cur) ? 'Oynuyor...' : 'Bekliyor';
                }
            }
            this.statusTextEl.innerText = `${friendName} oynuyor...`;
            this.updateButtonStates();
            this.startTurnTimer(this.mp.turnTimeLimit || 35);
        }
    }

    startTurnTimer(seconds = 35) {
        this.stopTurnTimer();
        if (!seconds || seconds <= 0) return;

        const badge = document.getElementById('turn-timer-badge');
        const valEl = document.getElementById('turn-timer-val');
        let remaining = seconds;
        if (badge) {
            badge.classList.remove('hidden', 'timer-urgent');
            if (valEl) valEl.innerText = `${remaining}s`;
        }

        this._turnTimerInterval = setInterval(() => {
            if (!this.engine || this.engine.gameOver) {
                this.stopTurnTimer();
                return;
            }
            remaining--;
            if (valEl) valEl.innerText = `${Math.max(0, remaining)}s`;
            if (badge) badge.classList.toggle('timer-urgent', remaining <= 8);

            if (remaining <= 0) {
                this.stopTurnTimer();
                this._handleTurnTimeout();
            }
        }, 1000);
    }

    stopTurnTimer() {
        if (this._turnTimerInterval) {
            clearInterval(this._turnTimerInterval);
            this._turnTimerInterval = null;
        }
        const badge = document.getElementById('turn-timer-badge');
        if (badge) badge.classList.add('hidden');
    }

    _handleTurnTimeout() {
        if (!this.mp || !this.mp.isHost() || this.engine.gameOver) return;
        const cur = this.engine.currentTurn;
        const p = this.engine.players[cur];
        if (!p) return;

        if (cur === 0) {
            this.notify('⏱️ Hamle süreniz doldu, otomatik hamle yapıldı!', 'warning');
            if (this.engine.turnPhase === 'DRAW') {
                const drawRes = this.engine.drawFromDeck(0);
                if (!drawRes.success) return;
                this.renderer.placeTileInFirstEmptySlot(drawRes.tile);
                this.renderer.renderGameState();
            }
            if (this.engine.turnPhase === 'DISCARD') {
                const slotIdx = p.rackSlots.findIndex(t => t !== null && !this.engine.isRealOkey(t));
                const pickSlot = slotIdx !== -1 ? slotIdx : p.rackSlots.findIndex(t => t !== null);
                if (pickSlot !== -1) this.handleDiscardSlot(pickSlot);
            }
        } else {
            this.notify(`⏱️ ${p.name} süresi doldu, otomatik hamle yapıldı.`, 'info');
            if (this.engine.turnPhase === 'DRAW') {
                const drawRes = this.engine.drawFromDeck(cur);
                if (!drawRes.success) return;
                this.broadcastOnlineState({
                    type: 'DRAW_DECK',
                    actorGlobalSeat: cur,
                    tile: this.serializeTile(drawRes.tile)
                });
            }
            if (this.engine.turnPhase === 'DISCARD') {
                const tileToDiscard = p.tiles.find(t => !this.engine.isRealOkey(t)) || p.tiles[0];
                if (tileToDiscard) {
                    this.handleOnlineActionFromClient(cur, { action: 'DISCARD', tileId: tileToDiscard.id });
                }
            }
        }
    }

    handleOnlineActionFromClient(senderSeat, data) {
        if (!this.mp || !this.mp.isHost() || this.engine.gameOver) return;
        if (this.engine.currentTurn !== senderSeat) return;

        const actorName = this.engine.players[senderSeat].name;
        const card = this.botCards[senderSeat];

        if (data.action === 'DRAW_DECK') {
            if (this.engine.turnPhase !== 'DRAW') return;
            const res = this.engine.drawFromDeck(senderSeat);
            if (!res.success) {
                if (this.engine.deck.length === 0) {
                    this.mp.broadcastAll({ type: 'GAME_DRAW' });
                    this.showDrawModal();
                }
                return;
            }
            // ANINDA Client'a ve diğer oyunculara bildir (gecikmesiz 3D taş çekme animasyonu için)
            this.broadcastOnlineState({
                type: 'DRAW_DECK',
                actorGlobalSeat: senderSeat,
                tile: this.serializeTile(res.tile)
            });
            this.renderer.animateBotDraw(senderSeat, false);
            this.audio.playTileDraw();
            this.renderer.renderGameState();
            this.updateHUD();
            if (card) {
                const sEl = card.querySelector('.bot-status');
                if (sEl) sEl.innerText = 'Ortadan çekti';
            }
            return;
        }

        if (data.action === 'DRAW_DISCARD') {
            if (this.engine.turnPhase !== 'DRAW') return;
            const res = this.engine.drawFromDiscard(senderSeat);
            if (!res.success) return;
            this.broadcastOnlineState({
                type: 'DRAW_DISCARD',
                actorGlobalSeat: senderSeat,
                tile: this.serializeTile(res.tile)
            });
            this.renderer.animateBotDraw(senderSeat, true);
            this.audio.playTileDraw();
            this.renderer.renderGameState();
            this.updateHUD();
            if (card) {
                const sEl = card.querySelector('.bot-status');
                if (sEl) sEl.innerText = 'Yandan aldı';
            }
            return;
        }

        if (data.action === 'DISCARD') {
            if (this.engine.turnPhase !== 'DISCARD') return;
            const pTilesBefore = this.engine.players[senderSeat].tiles;
            const finishCand = pTilesBefore.find(t => t.id === data.tileId);
            if (finishCand && pTilesBefore.length === 15) {
                const candidateHand = pTilesBefore.filter(t => t.id !== finishCand.id);
                const winRes = this.engine.isValidWinningHand(candidateHand);
                if (winRes && winRes.isWin) {
                    const isOkeyFinish = this.engine.isRealOkey(finishCand);
                    const msg = isOkeyFinish ? `${winRes.name} (OKEY ATARAK BİTİŞ!)` : winRes.name;
                    this.engine.discardTile(senderSeat, finishCand.id);
                    this.renderer.renderGameState();
                    this.broadcastOnlineWin(senderSeat, actorName, msg, isOkeyFinish, candidateHand, finishCand);
                    this.handleBotWin(actorName, msg, candidateHand, finishCand, senderSeat);
                    return;
                }
            }
            const res = this.engine.discardTile(senderSeat, data.tileId);
            if (!res.success) return;

            if (card) {
                const lastEl = card.querySelector('.bot-last-discard');
                if (lastEl) lastEl.innerText = `Attı: ${res.discardedTile.toString()}`;
            }
            // ANINDA yayınla ki Client 450ms Host animasyonunu beklemesin (0 lag!)
            this.broadcastOnlineState({
                type: 'DISCARD',
                actorGlobalSeat: senderSeat,
                tile: this.serializeTile(res.discardedTile)
            });
            this.renderer.animateBotDiscard(senderSeat);
            this.renderer.animateDiscardTile(res.discardedTile, null, senderSeat, () => {
                this.updateHUD();
                this.advanceOnlineTurn();
            });
            return;
        }

        if (data.action === 'DECLARE_WIN') {
            if (this.engine.turnPhase !== 'DISCARD') return;
            const pTiles = this.engine.players[senderSeat].tiles;
            const finishTile = pTiles.find(t => t.id === data.finishTileId);
            if (!finishTile || pTiles.length !== 15) return;

            const candidateHand = pTiles.filter(t => t.id !== finishTile.id);
            const winRes = this.engine.isValidWinningHand(candidateHand);
            if (!winRes || !winRes.isWin) {
                this.mp.sendToSeat(senderSeat, { type: 'NOTIFY', message: 'Eliniz geçerli bir bitiş değil!', level: 'error' });
                return;
            }

            const isOkeyFinish = this.engine.isRealOkey(finishTile);
            const msg = isOkeyFinish ? `${winRes.name} (OKEY ATARAK BİTİŞ!)` : winRes.name;
            this.engine.discardTile(senderSeat, finishTile.id);
            this.renderer.renderGameState();

            this.broadcastOnlineWin(senderSeat, actorName, msg, isOkeyFinish, candidateHand, finishTile);
            this.handleBotWin(actorName, msg, candidateHand, finishTile, senderSeat);
        }
    }

    handleOnlinePeerDisconnect(seatIdx, leftName) {
        this.notify(`${leftName} ayrıldı, yerine Bot devraldı!`, 'warning');
        if (this.engine.players[seatIdx]) {
            this.engine.players[seatIdx].name = `${leftName} (Bot)`;
            this.engine.players[seatIdx].isHuman = false;
        }
        const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
        const card = this.botCards[seatIdx];
        if (card) {
            const nameEl = card.querySelector('.bot-name');
            if (nameEl) nameEl.innerText = `${leftName} (Bot) (${seatLabels[seatIdx]})`;
            const roleBadge = card.querySelector('.bot-role-badge');
            if (roleBadge) {
                roleBadge.innerText = '🤖 Bot';
                roleBadge.className = 'bot-role-badge badge-bot';
            }
        }
        this.broadcastOnlineState(null);
        this.refreshAdminLiveStats();
        if (this.engine.currentTurn === seatIdx && !this.engine.gameOver) {
            this.processBotTurns();
        }
    }

    // ==========================================
    // ONLINE MAÇ AKIŞI (CLIENT TARAF)
    // ==========================================

    onOnlineMatchStartAsClient(data) {
        if (data && data.gameType === 'uno' && window.unoGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            this.hideIntroAndHub();
            window.unoGame.startOnlineAsClient(this.mp, data);
            return;
        }
        if (data && data.gameType === 'monopoly' && window.monopolyGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            this.hideIntroAndHub();
            window.monopolyGame.startOnlineAsClient(this.mp, data);
            return;
        }
        if (data && data.gameType === 'chess' && window.chessGame) {
            if (this.modalOnline) this.modalOnline.classList.add('hidden');
            if (this.lobbyOverlay) this.lobbyOverlay.classList.add('hidden');
            this.hideIntroAndHub();
            const whiteName = (data.seats && data.seats[0]?.name) || 'Beyaz';
            const blackName = (data.seats && data.seats[1]?.name) || 'Siyah';
            window.chessGame.startOnlineGame(false, 'b', whiteName, blackName);
            return;
        }

        const tableId = data.selectedTableId || (this.mp && this.mp.selectedTableId) || 'pratik';
        const chosenTable = this.profile.tables.find(t => t.id === tableId) || this.profile.tables[0];
        this.currentTable = chosenTable;
        this.currentPot = chosenTable.rewardChips || 0;
        this.isProcessing = false;
        this._lastOptimisticDiscardId = null;

        if (Array.isArray(data.scores) && this.mp) this.mp.scores = data.scores;
        if (typeof data.roundNumber === 'number' && this.mp) this.mp.roundNumber = data.roundNumber;
        if (typeof data.turnTimeLimit === 'number' && this.mp) this.mp.turnTimeLimit = data.turnTimeLimit;

        if (this.modalOnline) this.modalOnline.classList.add('hidden');
        if (this.modalWin) this.modalWin.classList.add('hidden');
        this.hideLobby();
        this._showOnlineInGameBar();

        this.renderer.selectSlot(null);
        this.renderer.setCameraMode(this.renderer.cameraMode || 'FIXED_WIDE', false);
        this.updateCameraUI(this.renderer.cameraMode || 'FIXED_WIDE');
        this.renderer.updateEquippedItem(this.profile.data.equippedItem || 'cay');
        this.renderer.applyRackSkin(this.profile.getEquippedRackSkin());

        this.engine.reset();
        if (this.renderer.resetPlayerRackMeshes) this.renderer.resetPlayerRackMeshes();
        if (this.renderer.hideOpponentRacks) this.renderer.hideOpponentRacks();

        // Client bakış açısına göre 3D maketleri ve kartları ayarla
        const archetypes = (typeof BOT_ARCHETYPES !== 'undefined') ? BOT_ARCHETYPES : [];
        const players = data.state.players || [];
        const tablePlayers = [];
        for (let i = 0; i < 4; i++) {
            const p = players[i] || { name: `Oyuncu ${i + 1}`, archetypeIdx: i, isBot: true };
            const arch = archetypes.length > 0 ? archetypes[(p.archetypeIdx || i) % archetypes.length] : null;
            tablePlayers.push({
                name: p.name,
                gender: arch ? arch.gender : 'male',
                avatar: OkeyIcons.botPortrait(arch),
                archetype: arch,
                styleIdx: i,
                isBot: !!p.isBot
            });
        }
        this.currentTablePlayers = tablePlayers;

        const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
        for (let i = 1; i <= 3; i++) {
            const p = tablePlayers[i];
            const card = this.botCards[i];
            if (card) {
                const nameEl = card.querySelector('.bot-name');
                if (nameEl) nameEl.innerText = `${p.name} (${seatLabels[i]})`;
                const avatarEl = card.querySelector('.bot-avatar');
                if (avatarEl) avatarEl.innerHTML = p.avatar;
                const lastEl = card.querySelector('.bot-last-discard');
                if (lastEl) lastEl.innerText = '';
                const roleBadge = card.querySelector('.bot-role-badge');
                if (roleBadge) {
                    roleBadge.innerText = p.isBot ? '🤖 Bot' : '🟢 Canlı';
                    roleBadge.className = `bot-role-badge ${p.isBot ? 'badge-bot' : 'badge-human'}`;
                }
            }
        }

        if (this.renderer && this.renderer.updateMatchBots) {
            this.renderer.updateMatchBots({
                1: tablePlayers[1],
                2: tablePlayers[2],
                3: tablePlayers[3]
            });
        }

        this.onOnlineStateSyncAsClient({ state: data.state, isInitial: true });
        this.notify(`Online oyun başladı! Oda: ${this.mp.roomCode}`, 'success');
    }

    onOnlineStateSyncAsClient(payload) {
        const state = payload.state || payload;
        if (!state) return;

        const eng = this.engine;
        const prevTurn = eng.currentTurn;

        if (Array.isArray(state.scores) && this.mp) {
            this.mp.scores = state.scores;
            this.mp.roundNumber = state.roundNumber || this.mp.roundNumber || 1;
            this.updateOnlineScorePill();
        }
        if (typeof state.turnTimeLimit === 'number' && this.mp) {
            this.mp.turnTimeLimit = state.turnTimeLimit;
        }

        eng.indicator = this.deserializeTile(state.indicator);
        eng.okey = state.okey;
        eng.deck = new Array(state.deckCount).fill(null);
        eng.currentTurn = state.currentTurn;
        eng.turnPhase = state.turnPhase;
        eng.gameOver = state.gameOver;

        // Kendi elimizi mevcut ıstaka sırasını koruyarak güncelle
        const newHand = (state.myHand || []).map(t => this.deserializeTile(t));
        eng.players[0].tiles = newHand;
        eng.players[0].name = (state.players && state.players[0]) ? state.players[0].name : this.mp.myName;

        const newIdMap = new Map(newHand.map(t => [t.id, t]));
        const oldSlots = eng.players[0].rackSlots || new Array(30).fill(null);
        const updatedSlots = new Array(30).fill(null);
        const placedIds = new Set();

        if (!payload.isInitial) {
            for (let i = 0; i < 30; i++) {
                const oldT = oldSlots[i];
                if (oldT && newIdMap.has(oldT.id)) {
                    updatedSlots[i] = newIdMap.get(oldT.id);
                    placedIds.add(oldT.id);
                }
            }
        }

        // Yeni gelen taşları boş slotlara yerleştir ve yeni çekilen taşın slotunu kaydet
        let newlyPlacedSlot = -1;
        let newlyPlacedTile = null;
        for (const tile of newHand) {
            if (!placedIds.has(tile.id)) {
                const emptyIdx = updatedSlots.indexOf(null);
                if (emptyIdx !== -1) {
                    updatedSlots[emptyIdx] = tile;
                    placedIds.add(tile.id);
                    newlyPlacedSlot = emptyIdx;
                    newlyPlacedTile = tile;
                }
            }
        }
        eng.players[0].rackSlots = updatedSlots;

        // Diğer 3 oyuncunun taş sayısı, isimleri ve Canlı/Bot rozetleri
        const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
        for (let i = 1; i <= 3; i++) {
            const pInfo = state.players[i];
            if (pInfo) {
                eng.players[i].name = pInfo.name;
                eng.players[i].tiles = new Array(pInfo.tileCount).fill(null);
                const card = this.botCards[i];
                if (card) {
                    const nameEl = card.querySelector('.bot-name');
                    if (nameEl) nameEl.innerText = `${pInfo.name} (${seatLabels[i]})`;
                    const roleBadge = card.querySelector('.bot-role-badge');
                    if (roleBadge) {
                        roleBadge.innerText = pInfo.isBot ? '🤖 Bot' : '🟢 Canlı';
                        roleBadge.className = `bot-role-badge ${pInfo.isBot ? 'badge-bot' : 'badge-human'}`;
                    }
                }
            }
        }

        // Atılan taş yığınları
        for (let i = 0; i < 4; i++) {
            eng.discardPiles[i] = (state.discardPiles[i] || []).map(t => this.deserializeTile(t));
        }

        let handledRenderViaTween = false;

        // Ses ve 3D Taş Çekme / Atma Animasyonları (Client'ta da Host ile birebir çalışır!)
        if (state.lastAction && !payload.isInitial) {
            const act = state.lastAction;
            if (act.type === 'DRAW_DECK' || act.type === 'DRAW_DISCARD') {
                this.audio.playTileDraw();
                const fromDiscard = (act.type === 'DRAW_DISCARD');
                if (act.actorLocalSeat === 0 && newlyPlacedTile && newlyPlacedSlot !== -1) {
                    this.renderer.renderGameState();
                    this.renderer.animateDrawTile(newlyPlacedTile, newlyPlacedSlot, fromDiscard);
                    handledRenderViaTween = true;
                } else if (act.actorLocalSeat >= 1 && act.actorLocalSeat <= 3) {
                    this.renderer.animateBotDraw(act.actorLocalSeat, fromDiscard);
                }
            } else if (act.type === 'DISCARD') {
                const tObj = act.tile ? this.deserializeTile(act.tile) : null;
                if (act.actorLocalSeat === 0) {
                    // Eğer Client zaten iyimser (optimistic) taş atma animasyonunu oynattıysa tekrar oynatma
                    if (tObj && this._lastOptimisticDiscardId === tObj.id) {
                        this._lastOptimisticDiscardId = null;
                    } else if (tObj) {
                        this.audio.playTilePlace();
                        this.renderer.animateDiscardTile(tObj, null, 0);
                        handledRenderViaTween = true;
                    }
                } else if (act.actorLocalSeat >= 1 && act.actorLocalSeat <= 3) {
                    this.audio.playTilePlace();
                    this.renderer.animateBotDiscard(act.actorLocalSeat);
                    const card = this.botCards[act.actorLocalSeat];
                    if (card && tObj) {
                        const lastEl = card.querySelector('.bot-last-discard');
                        if (lastEl) lastEl.innerText = `Attı: ${tObj.toString()}`;
                    }
                    if (tObj) {
                        this.renderer.animateDiscardTile(tObj, null, act.actorLocalSeat);
                        handledRenderViaTween = true;
                    }
                }
            }
        }

        this.isProcessing = false;
        if (!handledRenderViaTween) {
            this.renderer.renderGameState();
        }
        this.updateHUD();
        this.hudTableName.innerText = `Online Oda: ${this.mp.roomCode}`;

        // Aktif oyuncu vurgusu
        for (let i = 1; i <= 3; i++) {
            if (this.botCards[i]) {
                this.botCards[i].classList.toggle('active-bot', eng.currentTurn === i);
                const sEl = this.botCards[i].querySelector('.bot-status');
                if (sEl) sEl.innerText = (eng.currentTurn === i) ? 'Oynuyor...' : 'Bekliyor';
            }
        }

        if (eng.currentTurn === 0 && prevTurn !== 0) {
            this.audio.playTurnNotice();
        }

        if (prevTurn !== eng.currentTurn || payload.isInitial) {
            this.startTurnTimer(this.mp.turnTimeLimit || 35);
        }

        this.updateButtonStates();
        if (eng.currentTurn !== 0) {
            const curName = eng.players[eng.currentTurn]?.name || 'Oyuncu';
            this.statusTextEl.innerText = `${curName} oynuyor...`;
        }
    }

    onOnlineGameWinAsClient(data) {
        this.stopTurnTimer();
        if (Array.isArray(data.scores) && this.mp) {
            this.mp.scores = data.scores;
            this.mp.roundNumber = data.roundNumber || this.mp.roundNumber || 1;
            this.updateOnlineScorePill();
        }
        const winnerLocal = this.mp.toLocalSeat(data.winnerGlobalSeat);
        const winningTiles = (data.winningTiles || []).map(t => this.deserializeTile(t));
        const finishTile = this.deserializeTile(data.finishTile);

        if (winnerLocal === 0) {
            this.handleHumanWin(data.winType, data.isOkeyFinish, winningTiles, finishTile);
        } else {
            this.handleBotWin(data.winnerName, data.winType, winningTiles, finishTile, winnerLocal);
        }
    }

    onOnlineGameDrawAsClient() {
        this.stopTurnTimer();
        this.showDrawModal();
    }

    // ==========================================
    // EMEĞİ GEÇENLER & ADMİN PANELİ YÖNETİMİ
    // ==========================================

    initCreditsAndAdminUI() {
        this.modalCredits = document.getElementById('credits-modal');
        this.modalAdmin = document.getElementById('admin-modal');
        this.adminUnlocked = false;
        this.adminXrayVisible = false;

        // Emeği Geçenler Butonları
        const btnLobbyCredits = document.getElementById('lobby-btn-credits');
        const btnCloseCredits = document.getElementById('btn-close-credits');
        const btnApplause = document.getElementById('btn-honor-applause');
        const applauseCountEl = document.getElementById('honor-applause-count');

        const savedApplause = (this.mp && this.mp.globalApplauseCount)
            ? this.mp.globalApplauseCount
            : parseInt(localStorage.getItem('okey3d_honor_applause') || '1', 10);
        if (applauseCountEl) applauseCountEl.innerText = savedApplause.toLocaleString();

        if (this.mp) {
            this.mp.onApplauseUpdate = (liveCount) => {
                if (applauseCountEl) applauseCountEl.innerText = Number(liveCount || 1).toLocaleString();
            };
        }

        if (btnLobbyCredits) btnLobbyCredits.addEventListener('click', () => this.openCreditsModal());
        if (btnCloseCredits && this.modalCredits) {
            btnCloseCredits.addEventListener('click', () => this.modalCredits.classList.add('hidden'));
        }
        if (btnApplause) {
            btnApplause.addEventListener('click', () => {
                const next = (this.mp && this.mp.incrementGlobalApplause)
                    ? this.mp.incrementGlobalApplause()
                    : (parseInt(localStorage.getItem('okey3d_honor_applause') || '1', 10) + 1);
                localStorage.setItem('okey3d_honor_applause', String(next));
                if (applauseCountEl) applauseCountEl.innerText = next.toLocaleString();
                if (this.audio && this.audio.playWinFanfare) this.audio.playWinFanfare();
                this.spawnHonorSparkles();
                this.notify('👑 Furkan Yasin Yanılmaz onurlandırıldı! Canlı sayaç tüm oyuncularda güncellendi!', 'success');
            });
        }

        // Oyuncu paylaşım paketinde Admin Paneli tamamen devre dışı bırakılır
        if (window.__OKEY_PLAYER_BUILD__) {
            const btnLobbyAdminP = document.getElementById('lobby-btn-admin');
            const btnIngameAdminP = document.getElementById('btn-ingame-admin');
            if (btnLobbyAdminP) btnLobbyAdminP.remove();
            if (btnIngameAdminP) btnIngameAdminP.remove();
            if (this.modalAdmin) this.modalAdmin.remove();
            this.modalAdmin = null;
            return;
        }

        // Admin Paneli Butonları
        const btnLobbyAdmin = document.getElementById('lobby-btn-admin');
        const btnIngameAdmin = document.getElementById('btn-ingame-admin');
        const btnCloseAdmin = document.getElementById('btn-close-admin');
        const pinInput = document.getElementById('admin-pin-input');
        const btnUnlock = document.getElementById('btn-admin-unlock');

        if (btnLobbyAdmin) btnLobbyAdmin.addEventListener('click', () => this.openAdminModal());
        if (btnIngameAdmin) btnIngameAdmin.addEventListener('click', () => this.openAdminModal());
        if (btnCloseAdmin && this.modalAdmin) {
            btnCloseAdmin.addEventListener('click', () => this.modalAdmin.classList.add('hidden'));
        }

        // Kısayol: Ctrl + Shift + A (Sadece Admin sürümünde)
        document.addEventListener('keydown', (e) => {
            if (window.__OKEY_PLAYER_BUILD__) return;
            if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
                e.preventDefault();
                this.openAdminModal();
            }
        });

        const tryUnlock = () => {
            const expectedPin = localStorage.getItem('okey3d_admin_pin') || '2026';
            const entered = pinInput ? pinInput.value.trim() : '';
            const errEl = document.getElementById('admin-pin-error');
            if (entered === expectedPin) {
                this.adminUnlocked = true;
                if (errEl) errEl.classList.add('hidden');
                if (pinInput) pinInput.value = '';
                if (btnIngameAdmin) btnIngameAdmin.classList.remove('hidden');
                this.renderAdminView();
                if (this.audio && this.audio.playTurnNotice) this.audio.playTurnNotice();
                this.notify('🛡️ Yönetici Paneli açıldı!', 'success');
            } else {
                if (errEl) errEl.classList.remove('hidden');
                if (this.audio && this.audio.playError) this.audio.playError();
            }
        };

        if (btnUnlock) btnUnlock.addEventListener('click', tryUnlock);
        if (pinInput) pinInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryUnlock(); });

        // Sekme Geçişleri
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-admin-tab');
                document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.admin-tab-panel').forEach(p => p.classList.add('hidden'));
                const panel = document.getElementById(`admin-panel-${target}`);
                if (panel) panel.classList.remove('hidden');
                this.refreshAdminLiveStats();
            });
        });

        // Sekme 1: Ekonomi & Profil Kontrolleri
        const btnSaveName = document.getElementById('btn-admin-save-name');
        const nameInput = document.getElementById('admin-player-name');
        if (btnSaveName && nameInput) {
            btnSaveName.addEventListener('click', () => {
                const clean = nameInput.value.trim().slice(0, 18) || 'Usta Oyuncu';
                this.profile.data.name = clean;
                this.profile.saveProfile();
                if (this.mp) this.mp.setPlayerName(clean);
                this.updateLobbyUI();
                this.notify(`Oyuncu adı güncellendi: ${clean}`, 'success');
            });
        }

        // Sadece Admin: Oyuncu Adı Girerek Çip Gönderme
        const targetPlayerInput = document.getElementById('admin-target-player-name');
        const targetAmountInput = document.getElementById('admin-target-coins-amount');
        const btnSendCoins = document.getElementById('btn-admin-send-coins');

        const executeAdminCoinGrant = (overrideAmount = null) => {
            const targetName = targetPlayerInput ? targetPlayerInput.value.trim() : '';
            const amount = overrideAmount !== null
                ? overrideAmount
                : (targetAmountInput ? parseInt(targetAmountInput.value, 10) || 0 : 0);

            if (!targetName) {
                this.notify('Lütfen çip verilecek oyuncunun adını yazın!', 'warning');
                if (targetPlayerInput) targetPlayerInput.focus();
                return;
            }
            if (amount <= 0) {
                this.notify('Lütfen 0\'dan büyük bir çip miktarı girin!', 'warning');
                return;
            }

            const myNames = [
                (this.profile.data.name || '').trim().toLocaleLowerCase('tr-TR'),
                (this.mp ? this.mp.myName : '').trim().toLocaleLowerCase('tr-TR')
            ].filter(Boolean);
            const normTarget = targetName.toLocaleLowerCase('tr-TR');

            if (myNames.includes(normTarget)) {
                this.profile.addCoins(amount);
                this.updateLobbyUI();
                this.updateHUD();
                this.refreshAdminLiveStats();
                this.notify(`🪙 Kendi hesabına (${targetName}) +${amount.toLocaleString()} Çip eklendi!`, 'success');
                return;
            }

            if (this.mp && this.mp.grantCoinsToPlayer) {
                const res = this.mp.grantCoinsToPlayer(targetName, amount);
                if (res.sent) {
                    this.refreshAdminLiveStats();
                    this.notify(`🪙 "${res.matchedName}" oyuncusuna +${amount.toLocaleString()} Çip gönderildi!`, 'success');
                    return;
                }
            }

            this.notify(`"${targetName}" adlı çevrimiçi oyuncu bulunamadı! Arkadaşının oyunu açmış olması gerekir.`, 'error');
        };

        if (btnSendCoins) {
            btnSendCoins.addEventListener('click', () => executeAdminCoinGrant(null));
        }

        document.querySelectorAll('[data-quick-grant]').forEach(btn => {
            btn.addEventListener('click', () => {
                const amt = parseInt(btn.getAttribute('data-quick-grant'), 10) || 0;
                if (targetAmountInput) targetAmountInput.value = String(amt);
                if (targetPlayerInput && targetPlayerInput.value.trim()) {
                    executeAdminCoinGrant(amt);
                } else {
                    this.notify(`Miktar +${amt.toLocaleString()} seçildi. Şimdi oyuncu adını yazıp "Çip Gönder"e bas.`, 'info');
                    if (targetPlayerInput) targetPlayerInput.focus();
                }
            });
        });

        const btnLvlUp = document.getElementById('btn-admin-lvl-up');
        if (btnLvlUp) {
            btnLvlUp.addEventListener('click', () => {
                const nextLvl = Math.min(10, (this.profile.data.level || 1) + 1);
                this.profile.setLevel(nextLvl);
                this.updateLobbyUI();
                this.updateHUD();
                this.refreshAdminLiveStats();
                this.notify(`Seviye ${nextLvl} yapıldı!`, 'success');
            });
        }

        const btnLvlMax = document.getElementById('btn-admin-lvl-max');
        if (btnLvlMax) {
            btnLvlMax.addEventListener('click', () => {
                this.profile.setLevel(7);
                this.updateLobbyUI();
                this.updateHUD();
                this.refreshAdminLiveStats();
                this.notify('Maksimum Seviye (Lv.7 Grandmaster) aktif!', 'success');
            });
        }

        const btnUnlockAll = document.getElementById('btn-admin-unlock-all');
        if (btnUnlockAll) {
            btnUnlockAll.addEventListener('click', () => {
                this.profile.unlockAllCollection();
                this.updateLobbyUI();
                this.updateHUD();
                this.refreshAdminLiveStats();
                if (this.audio && this.audio.playWinFanfare) this.audio.playWinFanfare();
                this.notify('🔓 Tüm kahvehane ikramları ve özel ıstakalar açıldı!', 'success');
            });
        }

        // Sekme 2: Canlı Masa & Test Araçları
        const btnGiveOkey = document.getElementById('btn-admin-give-okey');
        if (btnGiveOkey) {
            btnGiveOkey.addEventListener('click', () => this.adminGiveRealOkey());
        }

        const btnToggleXray = document.getElementById('btn-admin-toggle-xray');
        if (btnToggleXray) {
            btnToggleXray.addEventListener('click', () => {
                this.adminXrayVisible = !this.adminXrayVisible;
                const box = document.getElementById('admin-xray-container');
                if (box) box.classList.toggle('hidden', !this.adminXrayVisible);
                btnToggleXray.innerText = this.adminXrayVisible ? '👁️ Rakip Ellerini Gizle' : '👁️ Rakip Ellerini Gör (X-Ray)';
                this.refreshAdminLiveStats();
            });
        }

        const btnToggleFast = document.getElementById('btn-admin-toggle-fast');
        if (btnToggleFast) {
            btnToggleFast.addEventListener('click', () => {
                window.OKEY_FAST = !window.OKEY_FAST;
                btnToggleFast.innerText = window.OKEY_FAST ? '⚡ Hızlı Bot: Açık' : '⚡ Hızlı Bot: Kapalı';
                this.notify(`Hızlı Bot Modu: ${window.OKEY_FAST ? 'AÇIK' : 'KAPALI'}`, 'info');
            });
        }

        const btnInstantWin = document.getElementById('btn-admin-instant-win');
        if (btnInstantWin) {
            btnInstantWin.addEventListener('click', () => {
                if (this.modalAdmin) this.modalAdmin.classList.add('hidden');
                this.triggerSampleWinModal();
            });
        }

        // Sekme 3: Online & Sistem
        const btnAnnounce = document.getElementById('btn-admin-announce');
        const announceInput = document.getElementById('admin-announce-input');
        if (btnAnnounce && announceInput) {
            btnAnnounce.addEventListener('click', () => {
                const txt = announceInput.value.trim();
                if (!txt) return;
                if (this.mp) {
                    if (this.mp.isOnline()) {
                        if (this.mp.isHost()) {
                            this.mp.broadcastAll({ type: 'NOTIFY', message: `📢 [ADMİN]: ${txt}`, level: 'warning' });
                            this.mp._broadcastChat('Sistem', `📢 [ADMİN DUYURUSU]: ${txt}`, -1);
                        } else {
                            this.mp.sendChat(`📢 ${txt}`);
                        }
                    }
                    if (this.mp.broadcastAdminAnnounce) {
                        this.mp.broadcastAdminAnnounce(txt);
                    }
                }
                this.notify(`📢 [ADMİN]: ${txt}`, 'warning');
                announceInput.value = '';
            });
        }

        const btnChangePin = document.getElementById('btn-admin-change-pin');
        const newPinInput = document.getElementById('admin-new-pin');
        if (btnChangePin && newPinInput) {
            btnChangePin.addEventListener('click', () => {
                const np = newPinInput.value.trim();
                if (np.length < 3) {
                    this.notify('Yeni PIN en az 3 karakter olmalıdır.', 'warning');
                    return;
                }
                localStorage.setItem('okey3d_admin_pin', np);
                newPinInput.value = '';
                this.notify('🔐 Yönetici şifresi güncellendi!', 'success');
            });
        }

        const btnAdminCredits = document.getElementById('btn-admin-open-credits');
        if (btnAdminCredits) {
            btnAdminCredits.addEventListener('click', () => {
                if (this.modalAdmin) this.modalAdmin.classList.add('hidden');
                this.openCreditsModal();
            });
        }

        const btnLockPanel = document.getElementById('btn-admin-lock-panel');
        if (btnLockPanel) {
            btnLockPanel.addEventListener('click', () => {
                this.adminUnlocked = false;
                if (btnIngameAdmin) btnIngameAdmin.classList.add('hidden');
                this.renderAdminView();
                this.notify('🔒 Admin Paneli kilitlendi.', 'info');
            });
        }

        // Admin paneli açıkken anlık oyuncu listesi ve ping değerlerini canlı güncelle
        setInterval(() => {
            if (this.adminUnlocked && this.modalAdmin && !this.modalAdmin.classList.contains('hidden')) {
                this.refreshAdminLiveStats();
            }
        }, 2000);
    }

    openCreditsModal() {
        if (!this.modalCredits) return;
        this.modalCredits.classList.remove('hidden');
        this.spawnHonorSparkles();
    }

    spawnHonorSparkles() {
        const container = document.getElementById('honor-sparkles');
        if (!container) return;
        const icons = ['✨', '👑', '⭐', '🌟', '👏'];
        for (let i = 0; i < 12; i++) {
            const sp = document.createElement('span');
            sp.className = 'honor-sparkle-pop';
            sp.innerText = icons[i % icons.length];
            sp.style.left = `${8 + Math.random() * 84}%`;
            sp.style.bottom = `${10 + Math.random() * 45}%`;
            sp.style.animationDelay = `${Math.random() * 0.25}s`;
            container.appendChild(sp);
            setTimeout(() => sp.remove(), 1450);
        }
    }

    openAdminModal() {
        if (window.__OKEY_PLAYER_BUILD__ || !this.modalAdmin) return;
        this.renderAdminView();
        this.refreshAdminLiveStats();
        this.modalAdmin.classList.remove('hidden');
        if (!this.adminUnlocked) {
            const pinInput = document.getElementById('admin-pin-input');
            if (pinInput) setTimeout(() => pinInput.focus(), 60);
        }
    }

    triggerSampleWinModal() {
        // Eğer aktif maçta oyuncunun gerçek eli zaten geçerli bir bitiş eli ise onu göster
        if (this.engine && this.engine.players && this.engine.players[0] && this.engine.players[0].tiles.length >= 14) {
            const pTiles = this.engine.players[0].tiles;
            const hand14 = pTiles.slice(0, 14);
            const finishTile = pTiles[14] || pTiles[0];
            const chk = this.engine.isValidWinningHand(hand14);
            if (chk && chk.isWin) {
                this.handleHumanWin(chk.name, false, hand14, finishTile);
                return;
            }
        }

        // Lobide veya test amaçlı basıldığında gerçek 4 perli örnek şampiyon eli oluştur
        if (this.engine && !this.engine.okey) {
            this.engine.indicator = new Tile('sample_ind', 'yellow', 11, false);
            this.engine.okey = { color: 'yellow', value: 12 };
        }
        const sampleHand14 = [
            new Tile('s1', 'black', 10, false),
            new Tile('s2', 'black', 11, false),
            new Tile('s3', 'black', 12, false),
            new Tile('s4', 'black', 13, false),
            new Tile('s5', 'red', 3, false),
            new Tile('s6', 'red', 4, false),
            new Tile('s7', 'red', 5, false),
            new Tile('s8', 'blue', 7, false),
            new Tile('s9', 'blue', 8, false),
            new Tile('s10', 'blue', 9, false),
            new Tile('s11', 'red', 6, false),
            new Tile('s12', 'yellow', 6, false),
            new Tile('s13', 'blue', 6, false),
            new Tile('s14', 'black', 6, false)
        ];
        const sampleFinish = new Tile('s15', 'yellow', 10, false);
        this.handleHumanWin('Normal Perler (4 Per)', false, sampleHand14, sampleFinish);
    }

    renderAdminView() {
        const lockView = document.getElementById('admin-lock-view');
        const dashView = document.getElementById('admin-dashboard-view');
        if (!lockView || !dashView) return;
        if (this.adminUnlocked) {
            lockView.classList.add('hidden');
            dashView.classList.remove('hidden');
            this.refreshAdminLiveStats();
        } else {
            lockView.classList.remove('hidden');
            dashView.classList.add('hidden');
        }
    }

    refreshAdminLiveStats() {
        const nameInput = document.getElementById('admin-player-name');
        const liveCoins = document.getElementById('admin-live-coins');
        const liveLevel = document.getElementById('admin-live-level');
        const matchSummary = document.getElementById('admin-match-summary');
        const onlineInfo = document.getElementById('admin-online-info');
        const btnToggleFast = document.getElementById('btn-admin-toggle-fast');

        if (nameInput && document.activeElement !== nameInput) {
            nameInput.value = this.profile.data.name || 'Usta Oyuncu';
        }
        if (liveCoins) liveCoins.innerText = `${this.profile.data.coins.toLocaleString()} Çip`;
        if (liveLevel) liveLevel.innerText = `Seviye ${this.profile.data.level} • ${this.profile.getLevelTitle(this.profile.data.level)}`;
        if (btnToggleFast) btnToggleFast.innerText = window.OKEY_FAST ? '⚡ Hızlı Bot: Açık' : '⚡ Hızlı Bot: Kapalı';

        // Aktif Masa Özeti
        if (matchSummary) {
            const eng = this.engine;
            if (eng && eng.okey && eng.indicator) {
                const colorTR = { red: 'Kırmızı', yellow: 'Sarı', blue: 'Mavi', black: 'Siyah' }[eng.okey.color] || eng.okey.color;
                const curName = eng.players[eng.currentTurn]?.name || 'Oyuncu';
                matchSummary.innerHTML = `
                    <b>Gösterge:</b> ${eng.indicator.toString()} &nbsp;|&nbsp;
                    <b>Gerçek Okey:</b> ⭐ ${colorTR} ${eng.okey.value}<br>
                    <b>Kalan Deste:</b> ${eng.deck.length} taş &nbsp;|&nbsp;
                    <b>Sıra:</b> ${curName} (${eng.turnPhase})
                `;
            } else {
                matchSummary.innerText = 'Şu anda aktif bir maç yok. Bir masaya girdiğinde burada gösterge, gerçek okey ve deste bilgisi görünür.';
            }
        }

        // X-Ray Rakip Elleri
        if (this.adminXrayVisible) {
            const xrayHands = document.getElementById('admin-xray-hands');
            if (xrayHands && this.engine) {
                xrayHands.innerHTML = '';
                for (let i = 1; i <= 3; i++) {
                    const p = this.engine.players[i];
                    if (!p) continue;
                    const block = document.createElement('div');
                    block.className = 'xray-player-block';
                    const hasRealTiles = p.tiles && p.tiles.some(t => t !== null);
                    let html = `<div class="xray-player-name">${p.name} (${p.tiles.length} taş)</div><div class="xray-tiles-row">`;
                    if (hasRealTiles) {
                        p.tiles.forEach(t => {
                            if (!t) return;
                            const isOk = this.engine.isRealOkey(t);
                            const label = t.isFake ? '★' : t.value;
                            html += `<span class="xray-tile-chip c-${t.color}">${isOk ? '⭐' : ''}${label}</span>`;
                        });
                    } else {
                        html += `<span style="color:#94a3b8;font-size:12px;">Client modunda rakiplerin taşları gizli tutulur (Host görebilir).</span>`;
                    }
                    html += '</div>';
                    block.innerHTML = html;
                    xrayHands.appendChild(block);
                }
            }
        }

        // Online Bilgisi
        const roomBadge = document.getElementById('admin-live-room-badge');
        if (onlineInfo) {
            if (this.mp && this.mp.isOnline()) {
                const seatList = this.mp.seats.map((s, idx) => s ? `${idx + 1}. ${s.name}${s.isBot ? ' (Bot)' : ''}` : `${idx + 1}. Boş`).join(' | ');
                onlineInfo.innerHTML = `<b>Mod:</b> ${this.mp.isHost() ? 'Oda Sahibi (Host)' : 'Katılımcı'} &nbsp;|&nbsp; <b>Oda Kodu:</b> ${this.mp.roomCode} &nbsp;|&nbsp; <b>Tur:</b> ${this.mp.roundNumber || 1}<br><b>Koltuklar:</b> ${seatList}`;
                if (roomBadge) roomBadge.innerText = `🟢 Oda: ${this.mp.roomCode}`;
            } else {
                onlineInfo.innerText = 'Online mod aktif değil (Tek kişilik / Lobi).';
                if (roomBadge) roomBadge.innerText = 'Çevrimdışı / Lobi';
            }
        }

        // Oyunu Açan Online Arkadaşlar (Canlı Radar)
        this.renderAdminRadarPlayers();

        // Aktif Masa Koltukları (Arkadaşlar & Botlar)
        this.renderAdminLivePlayers();
    }

    renderAdminRadarPlayers() {
        const listEl = document.getElementById('admin-radar-players-list');
        const badgeEl = document.getElementById('admin-radar-status-badge');
        if (!listEl) return;

        if (!this.mp) {
            listEl.innerHTML = '<div class="admin-match-summary">Online modülü yüklenemedi.</div>';
            return;
        }

        const now = Date.now();
        const clients = Object.values(this.mp.radarClients || {}).filter(c => c && (now - (c.lastSeen || 0)) < 35000);

        // Eğer aynı online odada bağlı insan arkadaş varsa ve radarda yoksa listeye ekle
        if (this.mp.isOnline() && Array.isArray(this.mp.seats)) {
            this.mp.seats.forEach((s, idx) => {
                if (!s || s.isBot || idx === this.mp.mySeat) return;
                const exists = clients.some(c => (c.name || '').toLocaleLowerCase('tr-TR') === (s.name || '').toLocaleLowerCase('tr-TR'));
                if (!exists) {
                    clients.push({
                        name: s.name,
                        level: 1,
                        coins: 0,
                        status: `Online Odada (${this.mp.roomCode})`,
                        fromRoom: true
                    });
                }
            });
        }

        if (badgeEl) {
            badgeEl.innerText = `${this.mp.radarStatus || 'Aktif'} (${clients.length} Arkadaş)`;
        }

        if (clients.length === 0) {
            listEl.innerHTML = `<div class="admin-match-summary">Şu anda oyunu açık olan arkadaşın görünmüyor. Arkadaşın gönderdiğin <b>Okey3D.exe</b>'yi açtığında birkaç saniye içinde otomatik olarak burada listelenir.</div>`;
            return;
        }

        let html = '';
        clients.forEach(c => {
            const metaStats = c.fromRoom ? 'Aynı Odada' : `Lv.${c.level} • 🪙 ${(c.coins || 0).toLocaleString()}`;
            html += `
                <div class="admin-live-player-row is-human">
                    <div class="admin-live-player-info">
                        <div class="admin-live-player-top">
                            <span class="admin-live-player-name">${c.name}</span>
                            <span class="admin-player-badge human">🟢 Çevrimiçi</span>
                            <span class="admin-player-ping">${metaStats}</span>
                        </div>
                        <div class="admin-live-player-meta">
                            Durum: <b>${c.status}</b>
                        </div>
                    </div>
                    <div class="admin-live-player-actions">
                        <button class="btn btn-bs55 btn-warning btn-bs55-xs" data-radar-give-coins="${c.name}">🪙 Çip Gönder</button>
                    </div>
                </div>
            `;
        });
        listEl.innerHTML = html;

        listEl.querySelectorAll('[data-radar-give-coins]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetName = btn.getAttribute('data-radar-give-coins') || '';
                const nameInput = document.getElementById('admin-target-player-name');
                if (nameInput) nameInput.value = targetName;
                const econTabBtn = document.querySelector('[data-admin-tab="economy"]');
                if (econTabBtn) econTabBtn.click();
                const amtInput = document.getElementById('admin-target-coins-amount');
                if (amtInput) amtInput.focus();
                this.notify(`🎯 "${targetName}" seçildi. Miktarı girip "Çip Gönder"e bas!`, 'info');
            });
        });
    }

    renderAdminLivePlayers() {
        const listEl = document.getElementById('admin-live-players-list');
        const cardEl = document.getElementById('admin-active-table-card');
        if (!listEl) return;

        const isOnline = !!(this.mp && this.mp.isOnline());
        const isHost = !!(this.mp && this.mp.isHost());
        const eng = this.engine;
        const hasMatch = !!(eng && eng.okey && eng.players && eng.players[0] && this.lobbyOverlay && this.lobbyOverlay.classList.contains('hidden'));

        if (cardEl) {
            cardEl.classList.toggle('hidden', !isOnline && !hasMatch);
        }
        if (!isOnline && !hasMatch) {
            listEl.innerHTML = '';
            return;
        }
        const seatLabels = ['1. Koltuk (Sen / Masa Sahibi)', '2. Koltuk (Sağ)', '3. Koltuk (Karşı)', '4. Koltuk (Sol)'];

        let html = '';
        for (let idx = 0; idx < 4; idx++) {
            let pName = `Oyuncu ${idx + 1}`;
            let isHuman = (idx === 0);
            let isConnectedPeer = false;
            let pingVal = 0;
            let tileCount = 0;
            let isTurn = (hasMatch && eng.currentTurn === idx && !eng.gameOver);
            let scoreVal = (this.mp && Array.isArray(this.mp.scores)) ? (this.mp.scores[idx] || 0) : 0;

            if (isOnline) {
                const seat = this.mp.seats[idx];
                if (seat) {
                    pName = seat.name;
                    isHuman = !seat.isBot;
                    pingVal = seat.ping || (this.mp.peerPings && this.mp.peerPings[idx]) || 0;
                    isConnectedPeer = isHuman && (idx === this.mp.mySeat || !!(this.mp.connections && this.mp.connections[idx]) || !isHost);
                } else {
                    pName = 'Boş Koltuk (Bekleniyor)';
                    isHuman = false;
                }
            } else if (hasMatch && eng.players[idx]) {
                pName = eng.players[idx].name;
                isHuman = !!eng.players[idx].isHuman;
            }

            if (hasMatch && eng.players[idx] && Array.isArray(eng.players[idx].tiles)) {
                tileCount = eng.players[idx].tiles.length;
            }

            const statusBadge = isHuman
                ? `<span class="admin-player-badge human">🟢 ${idx === (isOnline ? this.mp.mySeat : 0) ? 'Sen (Kurucu)' : 'Canlı Arkadaş'}</span>`
                : `<span class="admin-player-badge bot">🤖 Yapay Zeka Bot</span>`;

            const pingBadge = (isOnline && isHuman && idx !== this.mp.mySeat)
                ? `<span class="admin-player-ping">📶 ${pingVal > 0 ? pingVal + ' ms' : 'Bağlı'}</span>`
                : '';

            const turnBadge = isTurn
                ? `<span class="admin-player-turn">🎲 Oynuyor (${eng.turnPhase})</span>`
                : '';

            let actionsHtml = '';
            if (hasMatch && (!isOnline || isHost)) {
                if (idx >= 1) {
                    actionsHtml += `<button class="btn btn-bs55 btn-bs55-secondary btn-bs55-xs" data-admin-peek="${idx}">👁️ Elini Gör</button>`;
                }
                actionsHtml += `<button class="btn btn-bs55 btn-bs55-warning btn-bs55-xs" data-admin-give-okey-seat="${idx}">⭐ Okey Ver</button>`;
            }
            if (isOnline && isHost && idx >= 1 && isHuman && this.mp.connections[idx]) {
                actionsHtml += `<button class="btn btn-bs55 btn-bs55-danger btn-bs55-xs" data-admin-kick-seat="${idx}">👢 Masadan At</button>`;
            }

            html += `
                <div class="admin-live-player-row ${isHuman ? 'is-human' : 'is-bot'} ${isTurn ? 'is-turn' : ''}">
                    <div class="admin-live-player-info">
                        <div class="admin-live-player-top">
                            <span class="admin-live-player-name">${pName}</span>
                            ${statusBadge}
                            ${pingBadge}
                            ${turnBadge}
                        </div>
                        <div class="admin-live-player-meta">
                            ${seatLabels[idx]} &nbsp;•&nbsp; ${hasMatch ? `${tileCount} Taş` : 'Lobide'} ${isOnline ? `&nbsp;•&nbsp; 🏆 Skor: ${scoreVal}` : ''}
                        </div>
                    </div>
                    <div class="admin-live-player-actions">${actionsHtml}</div>
                </div>
            `;
        }

        listEl.innerHTML = html;

        // Dinamik aksiyon butonları
        listEl.querySelectorAll('[data-admin-peek]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.adminXrayVisible = true;
                const box = document.getElementById('admin-xray-container');
                if (box) box.classList.remove('hidden');
                const matchTabBtn = document.querySelector('[data-admin-tab="match"]');
                if (matchTabBtn) matchTabBtn.click();
                this.notify('👁️ Rakip elleri X-Ray görünümünde açıldı!', 'info');
            });
        });

        listEl.querySelectorAll('[data-admin-give-okey-seat]').forEach(btn => {
            btn.addEventListener('click', () => {
                const seatIdx = parseInt(btn.getAttribute('data-admin-give-okey-seat'), 10) || 0;
                this.adminGiveRealOkey(seatIdx);
            });
        });

        listEl.querySelectorAll('[data-admin-kick-seat]').forEach(btn => {
            btn.addEventListener('click', () => {
                const seatIdx = parseInt(btn.getAttribute('data-admin-kick-seat'), 10);
                if (this.mp && this.mp.isHost()) {
                    const pName = this.mp.seats[seatIdx]?.name || 'Oyuncu';
                    this.mp.kickSeat(seatIdx);
                    this.refreshAdminLiveStats();
                    this.notify(`👢 ${pName} masadan çıkarıldı.`, 'warning');
                }
            });
        });
    }

    adminGiveRealOkey(targetSeatIdx = 0) {
        const eng = this.engine;
        if (!eng || !eng.okey || !eng.players[targetSeatIdx] || eng.players[targetSeatIdx].tiles.length === 0) {
            this.notify('Önce bir masa başlatmalısınız!', 'warning');
            return;
        }
        if (this.mp && this.mp.isClient()) {
            this.notify('Taş verme aracı sadece Tek Kişilik veya Oda Sahibi (Host) modunda çalışır.', 'warning');
            return;
        }

        const targetPlayer = eng.players[targetSeatIdx];
        const targetName = targetSeatIdx === 0 ? 'Sizin elinize' : `${targetPlayer.name} eline`;

        // Hedefte zaten gerçek okey olmayan bir taş seç
        let oldTile = null;
        let swapSlot = -1;
        if (targetSeatIdx === 0) {
            swapSlot = targetPlayer.rackSlots.findIndex(t => t && !eng.isRealOkey(t));
            if (swapSlot === -1) return;
            oldTile = targetPlayer.rackSlots[swapSlot];
        } else {
            const tIdx = targetPlayer.tiles.findIndex(t => t && !eng.isRealOkey(t));
            if (tIdx === -1) return;
            oldTile = targetPlayer.tiles[tIdx];
        }

        // 1) Destede gerçek okey varsa takas et
        const okeyIdxInDeck = eng.deck.findIndex(t => t && eng.isRealOkey(t));
        if (okeyIdxInDeck !== -1) {
            const okeyTile = eng.deck.splice(okeyIdxInDeck, 1, oldTile)[0];
            const pTileIdx = targetPlayer.tiles.findIndex(t => t.id === oldTile.id);
            if (pTileIdx !== -1) targetPlayer.tiles[pTileIdx] = okeyTile;
            if (targetSeatIdx === 0 && swapSlot !== -1) targetPlayer.rackSlots[swapSlot] = okeyTile;
            this.renderer.renderGameState();
            if (this.mp && this.mp.isHost()) this.broadcastOnlineState(null);
            this.refreshAdminLiveStats();
            this.notify(`⭐ Desteden Gerçek Okey (${okeyTile.toString()}) ${targetName} verildi!`, 'success');
            return;
        }

        // 2) Diğer oyunculardan birinde varsa takas et
        for (let b = 0; b < 4; b++) {
            if (b === targetSeatIdx) continue;
            const bp = eng.players[b];
            const idx = bp.tiles.findIndex(t => t && eng.isRealOkey(t));
            if (idx !== -1) {
                const okeyTile = bp.tiles[idx];
                bp.tiles[idx] = oldTile;
                if (b === 0) {
                    const rIdx = bp.rackSlots.findIndex(t => t && t.id === okeyTile.id);
                    if (rIdx !== -1) bp.rackSlots[rIdx] = oldTile;
                }
                const pTileIdx = targetPlayer.tiles.findIndex(t => t.id === oldTile.id);
                if (pTileIdx !== -1) targetPlayer.tiles[pTileIdx] = okeyTile;
                if (targetSeatIdx === 0 && swapSlot !== -1) targetPlayer.rackSlots[swapSlot] = okeyTile;
                this.renderer.renderGameState();
                if (this.mp && this.mp.isHost()) this.broadcastOnlineState(null);
                this.refreshAdminLiveStats();
                this.notify(`⭐ Gerçek Okey (${okeyTile.toString()}) ${targetName} aktarıldı!`, 'success');
                return;
            }
        }

        this.notify('Okey taşı zaten bu oyuncunun elinde veya masaya atılmış durumda!', 'info');
    }

    initDOMProtection() {
        // 1) Sağ Tık (ContextMenu) ve İncele (DevTools) Kısayollarını Capture Fazında Engelle
        const blockContext = (e) => {
            e.preventDefault();
            e.stopPropagation();
            return false;
        };
        window.addEventListener('contextmenu', blockContext, true);
        document.addEventListener('contextmenu', blockContext, true);

        const blockKeys = (e) => {
            const k = (e.key || '').toUpperCase();
            if (
                e.key === 'F12' || e.keyCode === 123 ||
                (e.ctrlKey && e.shiftKey && (k === 'I' || k === 'J' || k === 'C' || k === 'K')) ||
                (e.ctrlKey && (k === 'U' || k === 'S')) ||
                (e.shiftKey && e.key === 'F10')
            ) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
        };
        window.addEventListener('keydown', blockKeys, true);

        // 2) DOM Tamper Koruması (MutationObserver + Periyodik Doğrulama)
        // Arkadaşın bir şekilde konsoldan veya DOM üzerinden oyuncu ismini / kurucu imzasını değiştirirse
        // oyun motorundaki gerçek (authoritative) veriden saniyesinde geri yükler.
        this._domGuardBusy = false;
        const enforceAuthoritativeDOM = () => {
            if (this._domGuardBusy) return;
            this._domGuardBusy = true;
            try {
                // Kurucu İmza Koruması
                const honorNames = document.querySelectorAll('.honor-name');
                honorNames.forEach(el => {
                    if (el.innerText !== 'Furkan Yasin Yanılmaz') {
                        el.innerText = 'Furkan Yasin Yanılmaz';
                    }
                });
                const sigStr = document.querySelector('.lobby-creator-signature strong');
                if (sigStr && sigStr.innerText !== 'Furkan Yasin Yanılmaz') {
                    sigStr.innerText = 'Furkan Yasin Yanılmaz';
                }

                // Masadaki Oyuncu Kartları (.bot-name) Koruması
                const seatLabels = ['', 'Sağ', 'Karşı', 'Sol'];
                if (this.currentTablePlayers && this.botCards) {
                    for (let i = 1; i <= 3; i++) {
                        const card = this.botCards[i];
                        if (!card) continue;
                        const nameEl = card.querySelector('.bot-name');
                        const authName = (this.engine && this.engine.players && this.engine.players[i] && this.engine.players[i].name)
                            ? this.engine.players[i].name
                            : (this.currentTablePlayers[i] ? this.currentTablePlayers[i].name : null);
                        if (nameEl && authName) {
                            const expected = `${authName} (${seatLabels[i]})`;
                            if (nameEl.innerText !== expected) {
                                nameEl.innerText = expected;
                            }
                        }
                    }
                }

                // Lobi Profil İsmi Koruması
                const lobbyNameEl = document.getElementById('lobby-profile-name');
                if (lobbyNameEl && this.profile && this.profile.data && this.profile.data.name) {
                    if (lobbyNameEl.innerText !== this.profile.data.name) {
                        lobbyNameEl.innerText = this.profile.data.name;
                    }
                }
            } finally {
                this._domGuardBusy = false;
            }
        };

        const observer = new MutationObserver(() => enforceAuthoritativeDOM());
        if (document.body) {
            observer.observe(document.body, {
                childList: true,
                characterData: true,
                subtree: true
            });
        }
        setInterval(enforceAuthoritativeDOM, 900);
    }

    notify(message, type = 'info') {
        const notifEl = document.getElementById('notification-toast');
        if (!notifEl) return;

        notifEl.innerText = message;
        notifEl.className = `toast toast-${type} show`;

        clearTimeout(this._toastTimeout);
        this._toastTimeout = setTimeout(() => {
            notifEl.className = 'toast hidden';
        }, 3200);
    }
}

// Sayfa yüklendiğinde başlat
window.addEventListener('DOMContentLoaded', () => {
    window.game = new OkeyGame();
});
