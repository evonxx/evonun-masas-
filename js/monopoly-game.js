/**
 * MasaVerse 3D - Türkiye Emlak (Monopoly Tarzı Masa Oyunu)
 * 40 karelik Türkiye şehirleri tahtası, 100'er adet Şans & Kamu Fonu kartı,
 * Ev/Otel kurma, kira toplama, hapishane, iflas ve akıllı bot rakipler.
 */

class MonopolyGame {
    constructor(app) {
        this.app = app;
        this.overlay = document.getElementById('monopoly-overlay');

        this.board = this.buildBoard();
        this.players = [];
        this.currentTurn = 0;
        this.gameOver = false;
        this.isBusy = false;
        this.hasRolled = false;
        this.pendingDebt = null;
        this.lastMoveMode = 'forward';
        this.MAX_BANK_CREDIT = 10000;
        this.chanceIdx = 0;
        this.commIdx = 0;
        this.chanceDeck = [];
        this.commDeck = [];

        this.bindUI();
    }

    buildBoard() {
        return [
            { id: 0, name: 'BAŞLANGIÇ', sub: '+2.000₺ Maaş', type: 'go', icon: '🏁' },
            { id: 1, name: 'Edirne', type: 'prop', group: 'brown', color: '#8b5a2b', price: 600, rent: 60, houseCost: 1000, hotelCost: 1600, owner: null, houses: 0 },
            { id: 2, name: 'Kamu Fonu', type: 'comm', icon: '🏛️' },
            { id: 3, name: 'Tekirdağ', type: 'prop', group: 'brown', color: '#8b5a2b', price: 700, rent: 75, houseCost: 1000, hotelCost: 1600, owner: null, houses: 0 },
            { id: 4, name: 'Gelir Vergisi', sub: '-1.000₺', type: 'tax', amount: 1000, icon: '💸' },
            { id: 5, name: 'Haydarpaşa Garı', type: 'rail', color: '#334155', price: 1500, rent: 250, owner: null, icon: '🚂' },
            { id: 6, name: 'Trabzon', type: 'prop', group: 'cyan', color: '#38bdf8', price: 1000, rent: 100, houseCost: 1350, hotelCost: 2100, owner: null, houses: 0 },
            { id: 7, name: 'Şans', type: 'chance', icon: '❓' },
            { id: 8, name: 'Rize', type: 'prop', group: 'cyan', color: '#38bdf8', price: 1050, rent: 105, houseCost: 1350, hotelCost: 2100, owner: null, houses: 0 },
            { id: 9, name: 'Samsun', type: 'prop', group: 'cyan', color: '#38bdf8', price: 1200, rent: 120, houseCost: 1350, hotelCost: 2100, owner: null, houses: 0 },
            { id: 10, name: 'HAPİSHANE', sub: '3 Tur Oynanamaz', type: 'jail_cell', icon: '⛓️' },
            { id: 11, name: 'Konya', type: 'prop', group: 'pink', color: '#ec4899', price: 1400, rent: 140, houseCost: 1750, hotelCost: 2700, owner: null, houses: 0 },
            { id: 12, name: 'TEDAŞ Elektrik', type: 'util', color: '#f59e0b', price: 1300, rent: 200, owner: null, icon: '⚡' },
            { id: 13, name: 'Kayseri', type: 'prop', group: 'pink', color: '#ec4899', price: 1450, rent: 150, houseCost: 1750, hotelCost: 2700, owner: null, houses: 0 },
            { id: 14, name: 'Gaziantep', type: 'prop', group: 'pink', color: '#ec4899', price: 1600, rent: 170, houseCost: 1750, hotelCost: 2700, owner: null, houses: 0 },
            { id: 15, name: 'Ankara Garı', type: 'rail', color: '#334155', price: 1500, rent: 250, owner: null, icon: '🚂' },
            { id: 16, name: 'Antalya', type: 'prop', group: 'orange', color: '#f97316', price: 1800, rent: 190, houseCost: 2200, hotelCost: 3400, owner: null, houses: 0 },
            { id: 17, name: 'Kamu Fonu', type: 'comm', icon: '🏛️' },
            { id: 18, name: 'Muğla', type: 'prop', group: 'orange', color: '#f97316', price: 1850, rent: 200, houseCost: 2200, hotelCost: 3400, owner: null, houses: 0 },
            { id: 19, name: 'Mersin', type: 'prop', group: 'orange', color: '#f97316', price: 2000, rent: 220, houseCost: 2200, hotelCost: 3400, owner: null, houses: 0 },
            { id: 20, name: 'Ücretsiz Otopark', type: 'free_park', icon: '🅿️' },
            { id: 21, name: 'Bursa', type: 'prop', group: 'red', color: '#ef4444', price: 2200, rent: 240, houseCost: 2700, hotelCost: 4200, owner: null, houses: 0 },
            { id: 22, name: 'Şans', type: 'chance', icon: '❓' },
            { id: 23, name: 'Eskişehir', type: 'prop', group: 'red', color: '#ef4444', price: 2250, rent: 250, houseCost: 2700, hotelCost: 4200, owner: null, houses: 0 },
            { id: 24, name: 'Kocaeli', type: 'prop', group: 'red', color: '#ef4444', price: 2400, rent: 270, houseCost: 2700, hotelCost: 4200, owner: null, houses: 0 },
            { id: 25, name: 'Alsancak Garı', type: 'rail', color: '#334155', price: 1500, rent: 250, owner: null, icon: '🚂' },
            { id: 26, name: 'İzmir Alsancak', type: 'prop', group: 'yellow', color: '#eab308', price: 2600, rent: 290, houseCost: 3200, hotelCost: 5000, owner: null, houses: 0 },
            { id: 27, name: 'İzmir Çeşme', type: 'prop', group: 'yellow', color: '#eab308', price: 2650, rent: 300, houseCost: 3200, hotelCost: 5000, owner: null, houses: 0 },
            { id: 28, name: 'İSKİ Su İdaresi', type: 'util', color: '#0ea5e9', price: 1300, rent: 200, owner: null, icon: '💧' },
            { id: 29, name: 'Adana', type: 'prop', group: 'yellow', color: '#eab308', price: 2800, rent: 320, houseCost: 3200, hotelCost: 5000, owner: null, houses: 0 },
            { id: 30, name: 'HAPSE GİT!', type: 'goto_jail', icon: '🚓' },
            { id: 31, name: 'Ankara Çankaya', type: 'prop', group: 'green', color: '#22c55e', price: 3000, rent: 350, houseCost: 3800, hotelCost: 6000, owner: null, houses: 0 },
            { id: 32, name: 'Ankara Kızılay', type: 'prop', group: 'green', color: '#22c55e', price: 3100, rent: 360, houseCost: 3800, hotelCost: 6000, owner: null, houses: 0 },
            { id: 33, name: 'Kamu Fonu', type: 'comm', icon: '🏛️' },
            { id: 34, name: 'Ankara Oran', type: 'prop', group: 'green', color: '#22c55e', price: 3200, rent: 380, houseCost: 3800, hotelCost: 6000, owner: null, houses: 0 },
            { id: 35, name: 'İstanbul Havalimanı', type: 'rail', color: '#334155', price: 1800, rent: 300, owner: null, icon: '✈️' },
            { id: 36, name: 'Şans', type: 'chance', icon: '❓' },
            { id: 37, name: 'İstanbul Bebek', type: 'prop', group: 'darkblue', color: '#3b82f6', price: 3600, rent: 440, houseCost: 4600, hotelCost: 7200, owner: null, houses: 0 },
            { id: 38, name: 'Lüks Vergisi', sub: '-1.500₺', type: 'tax', amount: 1500, icon: '💎' },
            { id: 39, name: 'İstanbul Boğaziçi', type: 'prop', group: 'darkblue', color: '#3b82f6', price: 4200, rent: 550, houseCost: 4600, hotelCost: 7200, owner: null, houses: 0 }
        ];
    }

    getBuildCost(sq) {
        if (!sq || !sq.houseCost) return 0;
        const houses = sq.houses || 0;
        return houses === 4 ? (sq.hotelCost || Math.round(sq.houseCost * 1.55)) : sq.houseCost;
    }

    bindUI() {
        const btnExit = document.getElementById('btn-mono-exit');
        const btnRestart = document.getElementById('btn-mono-restart');
        const btnRoll = document.getElementById('btn-mono-roll');
        const btnBuy = document.getElementById('btn-mono-buy');
        const btnBuildHere = document.getElementById('btn-mono-build-here');
        const btnPayRent = document.getElementById('btn-mono-pay-rent');
        const btnOffer = document.getElementById('btn-mono-offer');
        const btnLoan = document.getElementById('btn-mono-loan');
        const btnBankrupt = document.getElementById('btn-mono-bankrupt');
        const btnEnd = document.getElementById('btn-mono-endturn');

        if (btnExit) btnExit.addEventListener('click', () => this.close());
        if (btnRestart) btnRestart.addEventListener('click', () => this.startNewMatch());
        const btnMobileDrawer = document.getElementById('btn-mono-mobile-drawer');
        if (btnMobileDrawer) {
            btnMobileDrawer.addEventListener('click', () => {
                const sp = document.querySelector('#monopoly-overlay .mono-side-panel');
                if (sp) sp.classList.toggle('is-mobile-open');
            });
        }
        if (btnRoll) btnRoll.addEventListener('click', () => this.humanRoll());
        if (btnBuy) btnBuy.addEventListener('click', () => this.humanBuyCurrent());
        if (btnBuildHere) btnBuildHere.addEventListener('click', () => {
            const myIdx = this.mySeat || 0;
            const p = this.players[myIdx];
            if (p) this.humanBuildHouse(p.pos);
        });
        if (btnPayRent) btnPayRent.addEventListener('click', () => this.humanPayObligation());
        if (btnOffer) btnOffer.addEventListener('click', () => this.openTradeModal());
        if (btnLoan) btnLoan.addEventListener('click', () => this.openBankModal());
        if (btnBankrupt) btnBankrupt.addEventListener('click', () => this.openBankruptModal());
        if (btnEnd) btnEnd.addEventListener('click', () => this.humanEndTurn());

        // Basılı Tutulan Tapu Önizleme Kartını Bırakınca Kapat
        const releaseHold = () => this.closeDeedInspectHold();
        window.addEventListener('pointerup', releaseHold);
        window.addEventListener('pointercancel', releaseHold);
        window.addEventListener('blur', releaseHold);

        // Mülk Satın Alma Teklifi Modalı Kontrolleri
        const btnTradeClose = document.getElementById('btn-mono-trade-close');
        const tradeSlider = document.getElementById('mono-trade-slider');
        const tradeInput = document.getElementById('mono-trade-amount-input');
        const btnPresetMin = document.getElementById('btn-trade-preset-min');
        const btnPresetMid = document.getElementById('btn-trade-preset-mid');
        const btnPresetMax = document.getElementById('btn-trade-preset-max');
        const btnSendOffer = document.getElementById('btn-mono-send-offer');
        const btnOfferAccept = document.getElementById('btn-mono-offer-accept');
        const btnOfferReject = document.getElementById('btn-mono-offer-reject');

        if (btnTradeClose) btnTradeClose.addEventListener('click', () => this.closeTradeModal());
        if (tradeSlider) tradeSlider.addEventListener('input', () => this._syncTradePriceInputs('slider'));
        if (tradeInput) tradeInput.addEventListener('change', () => this._syncTradePriceInputs('input'));
        if (btnPresetMin) btnPresetMin.addEventListener('click', () => this._setTradeOfferPreset('min'));
        if (btnPresetMid) btnPresetMid.addEventListener('click', () => this._setTradeOfferPreset('mid'));
        if (btnPresetMax) btnPresetMax.addEventListener('click', () => this._setTradeOfferPreset('max'));
        if (btnSendOffer) btnSendOffer.addEventListener('click', () => this.humanSendTradeOffer());
        if (btnOfferAccept) btnOfferAccept.addEventListener('click', () => this.humanRespondIncomingOffer(true));
        if (btnOfferReject) btnOfferReject.addEventListener('click', () => this.humanRespondIncomingOffer(false));

        // Merkez Bankası Kredi & Borç Modalı Kontrolleri
        const btnCloseBank = document.getElementById('btn-mono-bank-close');
        const btnBorrow2500 = document.getElementById('btn-mono-borrow-2500');
        const btnBorrow5000 = document.getElementById('btn-mono-borrow-5000');
        const btnBorrowNeed = document.getElementById('btn-mono-borrow-need');
        const btnRepay1000 = document.getElementById('btn-mono-repay-1000');
        const btnRepayAll = document.getElementById('btn-mono-repay-all');
        if (btnCloseBank) btnCloseBank.addEventListener('click', () => this.closeBankModal());
        if (btnBorrow2500) btnBorrow2500.addEventListener('click', () => this.humanTakeLoan(2500));
        if (btnBorrow5000) btnBorrow5000.addEventListener('click', () => this.humanTakeLoan(5000));
        if (btnBorrowNeed) btnBorrowNeed.addEventListener('click', () => {
            const need = parseInt(btnBorrowNeed.getAttribute('data-borrow-amt') || '0', 10);
            if (need > 0) this.humanTakeLoan(need);
        });
        if (btnRepay1000) btnRepay1000.addEventListener('click', () => this.humanRepayLoan(1000));
        if (btnRepayAll) btnRepayAll.addEventListener('click', () => this.humanRepayLoan(999999));

        // İflas Onay Modalı Kontrolleri
        const btnBankruptConfirm = document.getElementById('btn-mono-bankrupt-confirm');
        const btnBankruptCancel = document.getElementById('btn-mono-bankrupt-cancel');
        if (btnBankruptConfirm) btnBankruptConfirm.addEventListener('click', () => this.humanConfirmBankrupt());
        if (btnBankruptCancel) btnBankruptCancel.addEventListener('click', () => this.closeBankruptModal());

        // Etkileşimli 3D Şans / Kamu Fonu Kart Çevirme & Devam Et Kontrolleri
        const flipCard = document.getElementById('mono-flip-card');
        const btnCardContinue = document.getElementById('btn-mono-card-continue');
        if (flipCard) {
            flipCard.addEventListener('click', () => this._flipInteractiveCard());
        }
        if (btnCardContinue) {
            btnCardContinue.addEventListener('click', () => this._confirmInteractiveCardContinue());
        }
    }

    open(opts = {}) {
        if (!this.overlay) return;
        this.matchOpts = opts || {};
        this.overlay.classList.remove('hidden');
        this.startNewMatch();
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('monopoly', this.board);
            this.app.renderer.updateMatchBots([
                { name: 'Demir Bey (Sağ)', botStyle: { shirt: 0x0284c7, skin: 0xf1c27d } },
                { name: 'Defne Hanım (Karşı)', botStyle: { shirt: 0xd97706, skin: 0xf5cba7 } },
                { name: 'Arda (Sol)', botStyle: { shirt: 0x059669, skin: 0xe0ac69 } }
            ]);
        }
        const up = new URLSearchParams(window.location.search);
        if (up.has('deedpreview')) {
            if (this.board[1]) { this.board[1].owner = 0; this.board[1].houses = 5; }
            if (this.board[3]) { this.board[3].owner = 0; this.board[3].houses = 3; }
            if (this.board[6]) { this.board[6].owner = 0; this.board[6].houses = 0; }
            if (this.board[8]) { this.board[8].owner = 0; this.board[8].houses = 1; }
            this.render();
        }
        if (up.has('cardpreview') && this.chanceDeck.length > 0) {
            this._openInteractiveCardModal(0, up.get('deck') || 'chance', this.chanceDeck[0], () => {});
            if (up.get('cardpreview') === 'front') {
                this._flipInteractiveCard();
                const inner = document.getElementById('mono-flip-inner');
                if (inner) inner.style.transition = 'none';
            }
        }
        if (up.has('rentpreview')) {
            if (this.board[16]) { this.board[16].owner = 1; this.board[16].houses = 2; }
            this.players[0].pos = 16;
            this.hasRolled = true;
            this.pendingDebt = { debtorIdx: 0, creditorIdx: 1, amount: this.calcRent(this.board[16]), kind: 'rent', label: 'Antalya Kirası (Demir Bey)' };
            this.render();
        }
        if (up.has('bankpreview')) {
            this.players[0].bankPrincipal = 2500;
            this.players[0].bankDebt = 3000;
            this.openBankModal();
        }
        if (up.has('holdpreview')) {
            if (this.board[39]) { this.board[39].owner = 0; this.board[39].houses = 2; }
            this.players[0].pos = 39;
            this.hasRolled = true;
            this.render();
            this.openDeedInspectHold(39);
        }
        if (up.has('tradepreview')) {
            if (this.board[31]) { this.board[31].owner = 1; this.board[31].houses = 0; } // Ankara Çankaya 3000₺ -> Min 2000, Max 4000!
            if (this.board[37]) { this.board[37].owner = 2; this.board[37].houses = 1; } // İstanbul Bebek + 1 Ev
            this.render();
            this.openTradeModal();
        }
    }

    close() {
        this._sessionId = (this._sessionId || 0) + 1;
        this.gameOver = true;
        this.isBusy = false;
        this._closeInteractiveCardModal();
        this._stopHumanTurnTimer();
        if (this._botCardFlipTimer) { clearTimeout(this._botCardFlipTimer); this._botCardFlipTimer = null; }
        if (this._botCardAutoDoneTimer) { clearTimeout(this._botCardAutoDoneTimer); this._botCardAutoDoneTimer = null; }
        if (this._botActionTimer) { clearTimeout(this._botActionTimer); this._botActionTimer = null; }
        this.closeDeedInspectHold();
        this.closeTradeModal();
        this.closeIncomingOfferModal();
        this.closeBankModal();
        this.closeBankruptModal();
        if (this.overlay) this.overlay.classList.add('hidden');
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('okey');
        }
        if (this.app && this.app.openGameLobby) {
            this.app.openGameLobby('monopoly');
        } else if (this.app && this.app.showHub) {
            this.app.showHub();
        }
    }

    shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    startNewMatch() {
        this._closeInteractiveCardModal();
        this._stopHumanTurnTimer();
        this.closeBankModal();
        this.closeBankruptModal();
        this.board = this.buildBoard();
        this.chanceDeck = this.shuffle(typeof TR_CHANCE_CARDS !== 'undefined' ? TR_CHANCE_CARDS : []);
        this.commDeck = this.shuffle(typeof TR_COMMUNITY_CARDS !== 'undefined' ? TR_COMMUNITY_CARDS : []);
        this.chanceIdx = 0;
        this.commIdx = 0;
        this.pendingDebt = null;
        this.lastMoveMode = 'forward';

        const myName = (this.app && this.app.profile && this.app.profile.data.name) || 'Sen';
        this.players = [
            { id: 0, name: myName, isHuman: true, token: '🏎️', color: '#f1c40f', money: 15000, pos: 0, inJail: false, jailTurns: 0, jailFree: 0, bankPrincipal: 0, bankDebt: 0, bankrupt: false },
            { id: 1, name: 'Demir Bey', isHuman: false, token: '👠', color: '#ef4444', money: 15000, pos: 0, inJail: false, jailTurns: 0, jailFree: 0, bankPrincipal: 0, bankDebt: 0, bankrupt: false },
            { id: 2, name: 'Defne Hanım', isHuman: false, token: '✈️', color: '#38bdf8', money: 15000, pos: 0, inJail: false, jailTurns: 0, jailFree: 0, bankPrincipal: 0, bankDebt: 0, bankrupt: false },
            { id: 3, name: 'Arda', isHuman: false, token: '🚢', color: '#22c55e', money: 15000, pos: 0, inJail: false, jailTurns: 0, jailFree: 0, bankPrincipal: 0, bankDebt: 0, bankrupt: false }
        ];

        this.currentTurn = 0;
        this.gameOver = false;
        this.isBusy = false;
        this.hasRolled = false;

        const dEl = document.getElementById('mono-dice-display');
        if (dEl) dEl.innerHTML = `${this.getGuiIconSVG('dice')}<span>Zar Atmaya Hazır</span>`;

        const winBox = document.getElementById('mono-win-banner');
        if (winBox) winBox.classList.add('hidden');

        this.addLog('🇹🇷 Türkiye Emlak (Monopoly) başladı! Herkese 15.000₺ başlangıç sermayesi dağıtıldı.');
        this.addLog(`🃏 Destelerde ${this.chanceDeck.length} Şans ve ${this.commDeck.length} Kamu Fonu kartı hazır!`);
        if (this.app && this.app.renderer && this.overlay && !this.overlay.classList.contains('hidden')) {
            this.app.renderer.setTableMode('monopoly', this.board);
        }
        this.render();
        this._startHumanTurnTimer(15);
    }

    getBoardGridCoords(idx) {
        if (idx <= 10) return { row: 11, col: 11 - idx };
        if (idx <= 20) return { row: 11 - (idx - 10), col: 1 };
        if (idx <= 30) return { row: 1, col: 1 + (idx - 20) };
        return { row: 1 + (idx - 30), col: 11 };
    }

    calcRent(sq) {
        if (!sq || sq.owner === null) return 0;
        if (sq.type === 'rail') {
            const count = this.board.filter(b => b.type === 'rail' && b.owner === sq.owner).length;
            return sq.rent * count;
        }
        if (sq.type === 'util') {
            const count = this.board.filter(b => b.type === 'util' && b.owner === sq.owner).length;
            return sq.rent * count;
        }
        if (sq.type === 'prop') {
            const sameGroup = this.board.filter(b => b.group === sq.group);
            const ownsAll = sameGroup.every(b => b.owner === sq.owner);
            const mult = [1, 2.8, 5.8, 9.5, 13.5, 18][sq.houses || 0] || 1;
            const base = Math.round(sq.rent * mult);
            return (ownsAll && (sq.houses || 0) === 0) ? base * 2 : base;
        }
        return 0;
    }

    _collectSalaryPassGo(pIdx) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt) return;
        p.money += 2000;
        if (p.bankDebt > 0) {
            const installment = Math.min(600, p.bankDebt);
            p.money -= installment;
            p.bankDebt -= installment;
            p.bankPrincipal = p.bankDebt <= 0 ? 0 : Math.max(0, Math.round(p.bankDebt / 1.2));
            this.addLog(`💵 ${p.name} Başlangıçtan geçti (+2.000₺ maaş aldı, -${installment.toLocaleString()}₺ banka kredi taksiti kesildi).`);
        } else {
            this.addLog(`💵 ${p.name} Başlangıçtan geçti ve +2.000₺ maaş aldı!`);
        }
    }

    humanRoll() {
        if (this.gameOver || this.isBusy || this.pendingDebt) return;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            if (this.currentTurn !== this.mySeat || this.hasRolled) return;
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'ROLL' });
            return;
        }
        if (this.currentTurn !== 0 || this.hasRolled) return;
        this.rollDiceForPlayer(0);
    }

    humanPayBail() {
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            if (this.currentTurn !== this.mySeat || this.hasRolled) return;
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'BAIL' });
            return;
        }
        this._payBailForPlayer(0);
    }

    _payBailForPlayer(pIdx) {
        const p = this.players[pIdx];
        if (!p || !p.inJail || this.currentTurn !== pIdx || this.hasRolled) return;
        if (p.jailFree > 0) {
            p.jailFree--;
            p.inJail = false;
            p.jailTurns = 0;
            this.addLog(`🪪 ${p.name} Hapisten Çıkış Kartını kullandı ve özgür!`);
        } else if (p.money >= 500) {
            p.money -= 500;
            p.inJail = false;
            p.jailTurns = 0;
            this.addLog(`💰 ${p.name} 500₺ kefalet ödedi ve hapisten çıktı!`);
        } else {
            this.addLog('⚠️ Kefalet için yeterli nakit yok (500₺ gerekli). Bankadan Borç Alabilirsin!');
        }
        this.render();
        this.broadcastOnlineState();
    }

    humanBuyCurrent() {
        if (this.pendingDebt) {
            this.addLog('⚠️ Önce bekleyen kira/vergi borcunu ödemelisin!');
            return;
        }
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            if (this.currentTurn !== this.mySeat || !this.hasRolled) return;
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'BUY' });
            return;
        }
        this._buyCurrentForPlayer(0);
    }

    _buyCurrentForPlayer(pIdx) {
        if (this.gameOver || this.isBusy || this.pendingDebt || this.currentTurn !== pIdx || !this.hasRolled) return;
        const p = this.players[pIdx];
        const sq = this.board[p.pos];
        if (!sq || (sq.type !== 'prop' && sq.type !== 'rail' && sq.type !== 'util')) return;
        if (sq.owner !== null) return;
        if (p.money < sq.price) {
            this.addLog(`⚠️ ${sq.name} için nakit yetersiz (${sq.price.toLocaleString()}₺ gerekli). Bankadan kredi çekebilirsin!`);
            return;
        }
        p.money -= sq.price;
        sq.owner = pIdx;
        if (this.app && this.app.audio) this.app.audio.playTilePlace();
        if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyDeedPurchase === 'function') {
            this.app.renderer.animateMonopolyDeedPurchase(pIdx, sq);
        }
        this.addLog(`🏠 ${p.name}, ${sq.name} tapusunu ${sq.price.toLocaleString()}₺ karşılığında satın aldı!`);
        this.render();
        this.broadcastOnlineState();
    }

    humanBuildHouse(sqId) {
        if (this.pendingDebt || this.isBusy) return;
        const myIdx = this.mySeat || 0;
        const p = this.players[myIdx];
        if (!p || p.pos !== sqId) {
            const sq = this.board[sqId];
            this.addLog(`⚠️ Uzaktan inşaat yapılamaz! Ev veya otel dikmek için piyonunla ${sq ? sq.name : 'o mülkün'} üzerine gelmelisin.`);
            if (this.app && this.app.audio) this.app.audio.playError();
            return;
        }
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            if (this.currentTurn !== this.mySeat) return;
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'BUILD', sqId });
            return;
        }
        this._buildHouseForPlayer(0, sqId);
    }

    _buildHouseForPlayer(pIdx, sqId) {
        if (this.gameOver || this.pendingDebt || this.currentTurn !== pIdx || !this.hasRolled) return;
        const p = this.players[pIdx];
        const sq = this.board[sqId];
        if (!sq || sq.type !== 'prop' || sq.owner !== pIdx) return;
        // SADECE piyon o mülkün tam üzerindeyken ev veya otel dikilebilir!
        if (p.pos !== sq.id) {
            this.addLog(`⚠️ ${sq.name} üzerine bina dikmek için o karede bulunmalısın!`);
            return;
        }
        if ((sq.houses || 0) >= 5) return;
        const buildCost = this.getBuildCost(sq);
        if (p.money < buildCost) {
            this.addLog(`⚠️ İnşaat için ${buildCost.toLocaleString()}₺ gerekli.`);
            return;
        }
        p.money -= buildCost;
        sq.houses = (sq.houses || 0) + 1;
        if (this.app && this.app.audio) this.app.audio.playTilePlace();
        this.addLog(sq.houses === 5
            ? `🏨 ${p.name}, ${sq.name} karesindeyken ${buildCost.toLocaleString()}₺ ödeyerek OTEL dikti!`
            : `🏠 ${p.name}, ${sq.name} karesindeyken ${buildCost.toLocaleString()}₺ ödeyerek ${sq.houses}. evi kurdu!`);
        this.render();
        this.broadcastOnlineState();
    }

    // ==========================================
    // BASILI TUTARAK TAPU & KİRA TABLOSU GÖRÜNTÜLEME
    // ==========================================

    openDeedInspectHold(sqId) {
        const sq = this.board[sqId];
        const overlay = document.getElementById('mono-deed-inspect-overlay');
        const hdr = document.getElementById('mono-inspect-header');
        const titleEl = document.getElementById('mono-inspect-title');
        const ownerEl = document.getElementById('mono-inspect-owner');
        const bodyEl = document.getElementById('mono-inspect-body');
        if (!sq || !overlay || !bodyEl) return;

        if (hdr) hdr.style.background = sq.color || '#334155';
        if (titleEl) titleEl.innerText = sq.name.toUpperCase();
        const ownerName = (sq.owner !== null && this.players[sq.owner]) ? this.players[sq.owner].name : 'Banka (Sahipsiz)';
        if (ownerEl) ownerEl.innerText = `Sahibi: ${ownerName} • Tapu: ${(sq.price || 0).toLocaleString()}₺`;

        const houses = sq.houses || 0;
        let rowsHtml = '';
        if (sq.type === 'prop') {
            const mults = [1, 2.8, 5.8, 9.5, 13.5, 18];
            const hotelCost = sq.hotelCost || Math.round(sq.houseCost * 1.55);
            const sameGroup = this.board.filter(b => b.group === sq.group);
            const ownsAll = sq.owner !== null && sameGroup.every(b => b.owner === sq.owner);

            rowsHtml = `
                <div class="mono-inspect-row ${houses === 0 && !ownsAll ? 'is-active-tier' : ''}"><span>Arsa Kirası (Binasız)</span><span>${sq.rent.toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 0 && ownsAll ? 'is-active-tier' : ''}"><span>Tam Renk Grubu (2x)</span><span>${(sq.rent * 2).toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 1 ? 'is-active-tier' : ''}"><span>🏠 1 Ev Kuruluysa</span><span>${Math.round(sq.rent * mults[1]).toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 2 ? 'is-active-tier' : ''}"><span>🏠🏠 2 Ev Kuruluysa</span><span>${Math.round(sq.rent * mults[2]).toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 3 ? 'is-active-tier' : ''}"><span>🏠🏠🏠 3 Ev Kuruluysa</span><span>${Math.round(sq.rent * mults[3]).toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 4 ? 'is-active-tier' : ''}"><span>🏠🏠🏠🏠 4 Ev Kuruluysa</span><span>${Math.round(sq.rent * mults[4]).toLocaleString()}₺</span></div>
                <div class="mono-inspect-row ${houses === 5 ? 'is-active-tier' : ''}"><span>🏨 OTEL Kuruluysa</span><span>${Math.round(sq.rent * mults[5]).toLocaleString()}₺</span></div>
                <div class="mono-inspect-divider"></div>
                <div class="mono-inspect-row"><span>🔨 1 Ev Dikiş Bedeli</span><span>${sq.houseCost.toLocaleString()}₺</span></div>
                <div class="mono-inspect-row"><span>🏨 Otel Dikiş Bedeli</span><span>${hotelCost.toLocaleString()}₺</span></div>
            `;
        } else if (sq.type === 'rail') {
            const cnt = sq.owner !== null ? this.board.filter(b => b.type === 'rail' && b.owner === sq.owner).length : 1;
            rowsHtml = [1, 2, 3, 4].map(n => `
                <div class="mono-inspect-row ${cnt === n ? 'is-active-tier' : ''}"><span>🚂 ${n} Gar/Havalimanı Sende</span><span>${(sq.rent * n).toLocaleString()}₺</span></div>
            `).join('');
        } else if (sq.type === 'util') {
            const cnt = sq.owner !== null ? this.board.filter(b => b.type === 'util' && b.owner === sq.owner).length : 1;
            rowsHtml = [1, 2].map(n => `
                <div class="mono-inspect-row ${cnt === n ? 'is-active-tier' : ''}"><span>⚡ ${n} Kamu İdaresi Sende</span><span>${(sq.rent * n).toLocaleString()}₺</span></div>
            `).join('');
        }

        bodyEl.innerHTML = rowsHtml;
        overlay.classList.remove('hidden');
    }

    closeDeedInspectHold() {
        const up = new URLSearchParams(window.location.search);
        if (up.has('holdpreview')) return;
        const overlay = document.getElementById('mono-deed-inspect-overlay');
        if (overlay && !overlay.classList.contains('hidden')) {
            overlay.classList.add('hidden');
        }
    }

    // ==========================================
    // ARKADAŞA / RAKİBE MÜLK SATIN ALMA TEKLİFİ (MİN-MAKS FİYAT BAREMLİ)
    // ==========================================

    getPropertyTradeBounds(sq) {
        if (!sq || !sq.price) return { val: 0, min: 0, max: 0 };
        const houses = sq.houses || 0;
        let invested = 0;
        if (sq.type === 'prop' && sq.houseCost) {
            const hotelCost = sq.hotelCost || Math.round(sq.houseCost * 1.55);
            invested = houses === 5 ? (4 * sq.houseCost + hotelCost) : (houses * sq.houseCost);
        }
        const val = sq.price + invested;
        // Örn: 3.000₺ için Min 2.000₺ (2/3), Maks 4.000₺ (4/3); ev/otel eklenince otomatik yükselir!
        const min = Math.max(100, Math.round((val * (2 / 3)) / 50) * 50);
        const max = Math.max(min + 100, Math.round((val * (4 / 3)) / 50) * 50);
        return { val, min, max, invested };
    }

    openTradeModal() {
        if (this.gameOver) return;
        const modal = document.getElementById('mono-trade-modal');
        const listEl = document.getElementById('mono-trade-props-list');
        const emptyEl = document.getElementById('mono-trade-empty');
        const formWrap = document.getElementById('mono-trade-form-wrap');
        const pricingBox = document.getElementById('mono-trade-pricing-box');
        if (!modal || !listEl) return;

        const myIdx = this.mySeat || 0;
        const rivalProps = this.board.filter(sq => sq.owner !== null && sq.owner !== myIdx && this.players[sq.owner] && !this.players[sq.owner].bankrupt);

        if (rivalProps.length === 0) {
            if (emptyEl) emptyEl.classList.remove('hidden');
            if (formWrap) formWrap.classList.add('hidden');
            modal.classList.remove('hidden');
            return;
        }

        if (emptyEl) emptyEl.classList.add('hidden');
        if (formWrap) formWrap.classList.remove('hidden');

        if (!this._selectedTradeSqId || !rivalProps.some(s => s.id === this._selectedTradeSqId)) {
            this._selectedTradeSqId = rivalProps[0].id;
        }

        listEl.innerHTML = rivalProps.map(sq => {
            const owner = this.players[sq.owner];
            const b = this.getPropertyTradeBounds(sq);
            const hTag = sq.houses === 5 ? '🏨 Otel' : (sq.houses > 0 ? `🏠 ${sq.houses} Ev` : 'Arsa');
            return `
                <div class="mono-trade-prop-item ${sq.id === this._selectedTradeSqId ? 'is-selected' : ''}" data-trade-sq="${sq.id}">
                    <div style="display:flex;align-items:center;gap:6px;">
                        <span style="width:10px;height:10px;border-radius:50%;background:${sq.color || '#64748b'};display:inline-block;"></span>
                        <strong style="font-size:12.5px;color:#fff;">${sq.name}</strong>
                    </div>
                    <div style="font-size:11px;color:#94a3b8;margin-top:2px;">Sahip: ${owner.name} • ${hTag}</div>
                    <div style="font-size:11px;color:#fde047;font-weight:800;margin-top:2px;">Barem: ${b.min.toLocaleString()}₺ – ${b.max.toLocaleString()}₺</div>
                </div>
            `;
        }).join('');

        listEl.querySelectorAll('[data-trade-sq]').forEach(item => {
            item.addEventListener('click', () => {
                this._selectedTradeSqId = parseInt(item.getAttribute('data-trade-sq'), 10);
                this.openTradeModal();
            });
        });

        if (pricingBox) pricingBox.classList.remove('hidden');
        this._populateSelectedTradePricing();
        modal.classList.remove('hidden');
    }

    _populateSelectedTradePricing() {
        const sq = this.board[this._selectedTradeSqId];
        if (!sq) return;
        const b = this.getPropertyTradeBounds(sq);
        this._curTradeBounds = b;

        const selLbl = document.getElementById('mono-trade-selected-label');
        const minLbl = document.getElementById('mono-trade-min-lbl');
        const valLbl = document.getElementById('mono-trade-val-lbl');
        const maxLbl = document.getElementById('mono-trade-max-lbl');
        const slider = document.getElementById('mono-trade-slider');
        const numInput = document.getElementById('mono-trade-amount-input');
        const owner = this.players[sq.owner];
        const bldgNote = sq.houses === 5 ? ' (+Otel Dahil)' : (sq.houses > 0 ? ` (+${sq.houses} Ev Dahil)` : '');

        if (selLbl) selLbl.innerText = `${sq.name}${bldgNote} — Sahibi: ${owner ? owner.name : ''}`;
        if (minLbl) minLbl.innerText = `${b.min.toLocaleString()}₺`;
        if (valLbl) valLbl.innerText = `${b.val.toLocaleString()}₺`;
        if (maxLbl) maxLbl.innerText = `${b.max.toLocaleString()}₺`;

        if (slider) {
            slider.min = String(b.min);
            slider.max = String(b.max);
            slider.value = String(b.val);
        }
        if (numInput) {
            numInput.min = String(b.min);
            numInput.max = String(b.max);
            numInput.value = String(b.val);
        }
        this._validateTradeCash(b.val);
    }

    _syncTradePriceInputs(source) {
        const b = this._curTradeBounds || { min: 100, max: 10000, val: 1000 };
        const slider = document.getElementById('mono-trade-slider');
        const numInput = document.getElementById('mono-trade-amount-input');
        let raw = source === 'slider' ? Number(slider?.value || b.val) : Number(numInput?.value || b.val);
        if (isNaN(raw)) raw = b.val;
        const clamped = Math.max(b.min, Math.min(b.max, Math.round(raw / 50) * 50));
        if (slider) slider.value = String(clamped);
        if (numInput) numInput.value = String(clamped);
        this._validateTradeCash(clamped);
    }

    _setTradeOfferPreset(which) {
        const b = this._curTradeBounds;
        if (!b) return;
        const val = which === 'min' ? b.min : (which === 'max' ? b.max : b.val);
        const slider = document.getElementById('mono-trade-slider');
        const numInput = document.getElementById('mono-trade-amount-input');
        if (slider) slider.value = String(val);
        if (numInput) numInput.value = String(val);
        this._validateTradeCash(val);
    }

    _validateTradeCash(amount) {
        const myIdx = this.mySeat || 0;
        const pMe = this.players[myIdx];
        const warn = document.getElementById('mono-trade-cash-warn');
        const btn = document.getElementById('btn-mono-send-offer');
        const enough = !!(pMe && pMe.money >= amount);
        if (warn) warn.classList.toggle('hidden', enough);
        if (btn) btn.disabled = !enough;
    }

    closeTradeModal() {
        const modal = document.getElementById('mono-trade-modal');
        if (modal) modal.classList.add('hidden');
    }

    humanSendTradeOffer() {
        const sq = this.board[this._selectedTradeSqId];
        if (!sq || sq.owner === null) return;
        const b = this.getPropertyTradeBounds(sq);
        const numInput = document.getElementById('mono-trade-amount-input');
        const raw = Number(numInput ? numInput.value : b.val) || b.val;
        const amount = Math.max(b.min, Math.min(b.max, Math.round(raw / 50) * 50));
        const myIdx = this.mySeat || 0;
        const pMe = this.players[myIdx];
        if (!pMe || pMe.money < amount) return;

        this.closeTradeModal();

        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'SEND_OFFER', sqId: sq.id, amount });
            this.addLog(`📨 ${sq.name} için ${amount.toLocaleString()}₺ satın alma teklifi gönderildi...`);
            return;
        }
        this._initiateTradeOffer(myIdx, sq.id, amount);
    }

    _initiateTradeOffer(buyerIdx, sqId, rawAmount) {
        const sq = this.board[sqId];
        const buyer = this.players[buyerIdx];
        if (!sq || sq.owner === null || sq.owner === buyerIdx || !buyer || buyer.bankrupt) return;
        const sellerIdx = sq.owner;
        const seller = this.players[sellerIdx];
        if (!seller || seller.bankrupt) return;

        const b = this.getPropertyTradeBounds(sq);
        const amount = Math.max(b.min, Math.min(b.max, Math.round((Number(rawAmount) || b.val) / 50) * 50));
        if (buyer.money < amount) return;

        // Satıcı gerçek online arkadaşsa canlı onay penceresi gönder!
        if (seller.isHuman) {
            this.pendingTradeOffer = {
                id: Date.now(),
                buyerIdx,
                sellerIdx,
                sqId,
                amount,
                min: b.min,
                max: b.max
            };
            this.addLog(`📨 ${buyer.name}, ${seller.name}'a ${sq.name} için ${amount.toLocaleString()}₺ teklif etti!`);
            if (sellerIdx === (this.mySeat || 0)) {
                this._showIncomingOfferModal(this.pendingTradeOffer);
            }
            this.broadcastOnlineState();
            return;
        }

        // Satıcı Bot ise teklif baremine göre gerçekçi değerlendirir
        this.addLog(`🤝 ${buyer.name}, ${seller.name}'a ${sq.name} tapusu için ${amount.toLocaleString()}₺ teklif etti...`);
        const span = Math.max(1, b.max - b.min);
        const ratio = (amount - b.min) / span; // 0.0 (Min) .. 0.5 (Değerinde) .. 1.0 (Maks)
        let acceptChance = 0.12 + ratio * 0.80;
        if (seller.money < 2200) acceptChance += 0.25; // Nakde sıkışık bot daha kolay satar
        if (sq.houses >= 3) acceptChance -= 0.15;

        setTimeout(() => {
            if (this.gameOver || sq.owner !== sellerIdx || buyer.money < amount) return;
            if (this._cryptoFloat() <= acceptChance) {
                this._executeTradeTransfer(buyerIdx, sellerIdx, sqId, amount);
            } else {
                if (this.app && this.app.audio) this.app.audio.playError();
                this.addLog(`❌ ${seller.name}, ${sq.name} için verilen ${amount.toLocaleString()}₺ teklifi reddetti!`);
                this.render();
                this.broadcastOnlineState();
            }
        }, 850);
    }

    _executeTradeTransfer(buyerIdx, sellerIdx, sqId, amount) {
        const sq = this.board[sqId];
        const buyer = this.players[buyerIdx];
        const seller = this.players[sellerIdx];
        if (!sq || !buyer || !seller || sq.owner !== sellerIdx || buyer.money < amount) return;

        buyer.money -= amount;
        seller.money += amount;
        sq.owner = buyerIdx;
        this.pendingTradeOffer = null;

        if (this.app && this.app.audio) this.app.audio.playWinFanfare();
        if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyDeedPurchase === 'function') {
            this.app.renderer.animateMonopolyDeedPurchase(buyerIdx, sq);
        }
        this.addLog(`✅ ANLAŞMA TAMAM! ${buyer.name}, ${seller.name}'dan ${sq.name} tapusunu ${amount.toLocaleString()}₺ karşılığında satın aldı!`);
        this.render();
        this.broadcastOnlineState();
    }

    _showIncomingOfferModal(offer) {
        const modal = document.getElementById('mono-trade-incoming-modal');
        const desc = document.getElementById('mono-trade-incoming-desc');
        const sq = this.board[offer.sqId];
        const buyer = this.players[offer.buyerIdx];
        if (!modal || !desc || !sq || !buyer) return;
        desc.innerHTML = `<b>${buyer.name}</b>, senin <b>${sq.name}</b> tapunu satın almak için <b style="color:#fde047;">${offer.amount.toLocaleString()}₺</b> teklif ediyor!<br><small style="color:#94a3b8;">(İzin verilen aralık: ${offer.min.toLocaleString()}₺ – ${offer.max.toLocaleString()}₺)</small>`;
        if (this.app && this.app.audio) this.app.audio.playTurnNotice();
        modal.classList.remove('hidden');
    }

    closeIncomingOfferModal() {
        const modal = document.getElementById('mono-trade-incoming-modal');
        if (modal) modal.classList.add('hidden');
    }

    humanRespondIncomingOffer(accepted) {
        this.closeIncomingOfferModal();
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'RESPOND_OFFER', accepted: !!accepted });
            return;
        }
        this._resolveIncomingOffer(this.mySeat || 0, !!accepted);
    }

    _resolveIncomingOffer(responderSeat, accepted) {
        const off = this.pendingTradeOffer;
        if (!off || off.sellerIdx !== responderSeat) return;
        const sq = this.board[off.sqId];
        const seller = this.players[off.sellerIdx];
        this.pendingTradeOffer = null;
        if (accepted) {
            this._executeTradeTransfer(off.buyerIdx, off.sellerIdx, off.sqId, off.amount);
        } else {
            if (this.app && this.app.audio) this.app.audio.playError();
            this.addLog(`❌ ${seller ? seller.name : 'Oyuncu'}, ${sq ? sq.name : 'mülk'} için yapılan ${off.amount.toLocaleString()}₺ teklifi reddetti.`);
            this.render();
            this.broadcastOnlineState();
        }
    }

    // ==========================================
    // KİRA ÖDE, MERKEZ BANKASI KREDİSİ & İFLAS SİSTEMİ
    // ==========================================

    humanPayObligation() {
        const myIdx = this.mySeat || 0;
        if (!this.pendingDebt || this.pendingDebt.debtorIdx !== myIdx) return;
        const p = this.players[myIdx];
        if (p && p.money < this.pendingDebt.amount) {
            const remCredit = Math.max(0, this.MAX_BANK_CREDIT - (p.bankPrincipal || 0));
            if (remCredit > 0) {
                this.addLog(`⚠️ Nakit yetersiz (${this.pendingDebt.amount.toLocaleString()}₺ gerekli)! Ödeme için Merkez Bankası penceresi açıldı.`);
                this.openBankModal();
            } else {
                this.addLog(`⚠️ Nakit ve banka kredi limitin tükendi! "İflas Et" butonuyla iflas ilan etmelisin.`);
                if (this.app && this.app.audio) this.app.audio.playError();
            }
            this.render();
            return;
        }
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'PAY_DEBT' });
            return;
        }
        this._payObligationForPlayer(myIdx);
    }

    _payObligationForPlayer(pIdx) {
        if (!this.pendingDebt || this.pendingDebt.debtorIdx !== pIdx) return;
        const p = this.players[pIdx];
        const debt = this.pendingDebt;
        if (!p || p.money < debt.amount) return;

        p.money -= debt.amount;
        if (debt.creditorIdx === 'all') {
            const each = debt.perPlayer || 0;
            this.players.forEach((other, oi) => {
                if (oi !== pIdx && !other.bankrupt) other.money += each;
            });
            this.addLog(`💳 ${p.name} masadaki oyunculara toplam ${debt.amount.toLocaleString()}₺ ödemesini yaptı.`);
        } else if (typeof debt.creditorIdx === 'number' && this.players[debt.creditorIdx]) {
            const owner = this.players[debt.creditorIdx];
            owner.money += debt.amount;
            this.addLog(`💳 ${p.name}, ${owner.name}'a ${debt.label} ödedi: ${debt.amount.toLocaleString()}₺.`);
        } else {
            this.addLog(`💸 ${p.name}, ${debt.label} ödemesini tamamladı: -${debt.amount.toLocaleString()}₺.`);
        }

        this.pendingDebt = null;
        if (this.app && this.app.audio) this.app.audio.playTilePlace();
        this.render();
        this.broadcastOnlineState();
    }

    openBankModal() {
        if (this.gameOver) return;
        const modal = document.getElementById('mono-bank-modal');
        if (!modal) return;
        this.renderBankModal();
        modal.classList.remove('hidden');
    }

    closeBankModal() {
        const modal = document.getElementById('mono-bank-modal');
        if (modal) modal.classList.add('hidden');
    }

    renderBankModal() {
        const myIdx = this.mySeat || 0;
        const p = this.players[myIdx];
        if (!p) return;
        const remCredit = Math.max(0, this.MAX_BANK_CREDIT - (p.bankPrincipal || 0));
        const isMyTurn = (this.currentTurn === myIdx && !this.gameOver && !p.bankrupt);

        const cashEl = document.getElementById('mono-bank-cash');
        const limitEl = document.getElementById('mono-bank-limit');
        const debtEl = document.getElementById('mono-bank-debt');
        const noteEl = document.getElementById('mono-bank-urgent-note');

        if (cashEl) cashEl.innerText = `${p.money.toLocaleString()}₺`;
        if (limitEl) limitEl.innerText = `${remCredit.toLocaleString()}₺ / ${this.MAX_BANK_CREDIT.toLocaleString()}₺`;
        if (debtEl) debtEl.innerText = `${(p.bankDebt || 0).toLocaleString()}₺`;

        const btn2500 = document.getElementById('btn-mono-borrow-2500');
        const btn5000 = document.getElementById('btn-mono-borrow-5000');
        const btnNeed = document.getElementById('btn-mono-borrow-need');
        const btnRepay1000 = document.getElementById('btn-mono-repay-1000');
        const btnRepayAll = document.getElementById('btn-mono-repay-all');

        if (btn2500) btn2500.disabled = (!isMyTurn || remCredit < 2500);
        if (btn5000) btn5000.disabled = (!isMyTurn || remCredit < 5000);

        if (this.pendingDebt && this.pendingDebt.debtorIdx === myIdx && p.money < this.pendingDebt.amount) {
            const shortfall = this.pendingDebt.amount - p.money;
            const roundedNeed = Math.min(remCredit, Math.ceil(shortfall / 500) * 500);
            if (noteEl) {
                noteEl.classList.remove('hidden');
                noteEl.innerText = remCredit >= shortfall
                    ? `🔔 Bekleyen ${this.pendingDebt.label} (${this.pendingDebt.amount.toLocaleString()}₺) için en az ${shortfall.toLocaleString()}₺ nakit eksiğin var.`
                    : `⚠️ Kalan kredi limitin (${remCredit.toLocaleString()}₺), ${this.pendingDebt.amount.toLocaleString()}₺ borcu kapatmaya yetmiyor!`;
            }
            if (btnNeed) {
                if (roundedNeed > 0 && remCredit >= shortfall) {
                    btnNeed.classList.remove('hidden');
                    btnNeed.setAttribute('data-borrow-amt', String(roundedNeed));
                    btnNeed.disabled = !isMyTurn;
                    btnNeed.innerText = `⚡ Acil Kira Kredisi Çek (+${roundedNeed.toLocaleString()}₺)`;
                } else {
                    btnNeed.classList.add('hidden');
                }
            }
        } else {
            if (noteEl) noteEl.classList.add('hidden');
            if (btnNeed) btnNeed.classList.add('hidden');
        }

        if (btnRepay1000) btnRepay1000.disabled = (!isMyTurn || (p.bankDebt || 0) <= 0 || p.money < Math.min(1000, p.bankDebt || 0));
        if (btnRepayAll) {
            const d = p.bankDebt || 0;
            btnRepayAll.disabled = (!isMyTurn || d <= 0 || p.money < d);
            btnRepayAll.innerText = d > 0 ? `Tüm Borcu Kapat (${d.toLocaleString()}₺)` : 'Aktif Banka Borcu Yok';
        }
    }

    humanTakeLoan(amount) {
        const myIdx = this.mySeat || 0;
        if (this.currentTurn !== myIdx || this.gameOver) return;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'TAKE_LOAN', amount });
            return;
        }
        this._takeBankLoanForPlayer(myIdx, amount);
        this.renderBankModal();
    }

    _takeBankLoanForPlayer(pIdx, amount, silentModal = false) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt || amount <= 0) return false;
        const remCredit = Math.max(0, this.MAX_BANK_CREDIT - (p.bankPrincipal || 0));
        const actual = Math.min(amount, remCredit);
        if (actual <= 0) return false;
        const payback = Math.round(actual * 1.2);
        p.money += actual;
        p.bankPrincipal = (p.bankPrincipal || 0) + actual;
        p.bankDebt = (p.bankDebt || 0) + payback;
        if (this.app && this.app.audio) this.app.audio.playTileDraw();
        this.addLog(`🏦 ${p.name}, Merkez Bankası'ndan +${actual.toLocaleString()}₺ kredi çekti (%20 faizli geri ödeme: ${payback.toLocaleString()}₺).`);
        if (!silentModal) this.render();
        this.broadcastOnlineState();
        return true;
    }

    humanRepayLoan(amount) {
        const myIdx = this.mySeat || 0;
        if (this.currentTurn !== myIdx || this.gameOver) return;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'REPAY_LOAN', amount });
            return;
        }
        this._repayBankLoanForPlayer(myIdx, amount);
        this.renderBankModal();
    }

    _repayBankLoanForPlayer(pIdx, amount) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt || (p.bankDebt || 0) <= 0) return;
        const pay = Math.min(amount, p.bankDebt);
        if (p.money < pay) return;
        p.money -= pay;
        p.bankDebt -= pay;
        p.bankPrincipal = p.bankDebt <= 0 ? 0 : Math.max(0, Math.round(p.bankDebt / 1.2));
        if (this.app && this.app.audio) this.app.audio.playTilePlace();
        this.addLog(`🏦 ${p.name}, Merkez Bankası'na ${pay.toLocaleString()}₺ kredi borcu ödedi (Kalan borç: ${p.bankDebt.toLocaleString()}₺).`);
        this.render();
        this.broadcastOnlineState();
    }

    openBankruptModal() {
        const myIdx = this.mySeat || 0;
        if (this.gameOver || this.currentTurn !== myIdx) return;
        const modal = document.getElementById('mono-bankrupt-modal');
        const desc = document.getElementById('mono-bankrupt-desc');
        const p = this.players[myIdx];
        if (desc && p) {
            desc.innerText = this.pendingDebt && this.pendingDebt.debtorIdx === myIdx
                ? `Ödenmemiş ${this.pendingDebt.amount.toLocaleString()}₺ (${this.pendingDebt.label}) borcun var. İflas ilan edersen tüm tapuların bankaya devredilir ve elenirsin.`
                : `Şu anda ${p.money.toLocaleString()}₺ nakdin var. Yine de masadan çekilip iflas ilan etmek istediğine emin misin?`;
        }
        if (modal) modal.classList.remove('hidden');
    }

    closeBankruptModal() {
        const modal = document.getElementById('mono-bankrupt-modal');
        if (modal) modal.classList.add('hidden');
    }

    humanConfirmBankrupt() {
        this.closeBankruptModal();
        this.closeBankModal();
        const myIdx = this.mySeat || 0;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'DECLARE_BANKRUPT' });
            return;
        }
        this._declareBankruptcyForPlayer(myIdx);
    }

    _declareBankruptcyForPlayer(pIdx, creditorLabel = null) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt) return;

        if (this.pendingDebt && this.pendingDebt.debtorIdx === pIdx) {
            if (typeof this.pendingDebt.creditorIdx === 'number' && this.players[this.pendingDebt.creditorIdx]) {
                const cred = this.players[this.pendingDebt.creditorIdx];
                if (p.money > 0) cred.money += p.money;
                creditorLabel = cred.name;
            }
            this.pendingDebt = null;
        }

        p.money = 0;
        p.bankDebt = 0;
        p.bankPrincipal = 0;
        p.bankrupt = true;

        this.board.forEach(sq => {
            if (sq.owner === pIdx) {
                sq.owner = null;
                sq.houses = 0;
            }
        });

        if (this.app && this.app.audio) this.app.audio.playError();
        this.addLog(creditorLabel
            ? `💀 ${p.name}, ${creditorLabel} karşısında borcunu ödeyemedi ve İFLAS ETTİ! Tapuları boşa çıktı.`
            : `💀 ${p.name} İFLAS İLAN ETTİ! Tüm mülkleri bankaya devredildi.`);

        const alive = this.players.filter(pl => !pl.bankrupt);
        if (alive.length <= 1) {
            this.finishMatch(alive[0] ? alive[0].id : 0);
            return;
        }

        // Tek kişilik modda insan oyuncu iflas ettiyse kalan en zengin bot kazanır
        if (!this.isOnline && pIdx === 0) {
            const richest = [...alive].sort((a, b) => b.money - a.money)[0];
            this.finishMatch(richest ? richest.id : 1);
            return;
        }

        if (this.currentTurn === pIdx) {
            this.isBusy = false;
            this.advanceTurn();
        } else {
            this.render();
            this.broadcastOnlineState();
        }
    }

    _settleBotObligation(botIdx, creditorIdx, amount, reasonLabel) {
        const bot = this.players[botIdx];
        if (!bot || bot.bankrupt || amount <= 0) return;

        if (bot.money < amount) {
            const shortfall = amount - bot.money;
            const remCredit = Math.max(0, this.MAX_BANK_CREDIT - (bot.bankPrincipal || 0));
            if (remCredit >= shortfall) {
                const borrowAmt = Math.min(remCredit, Math.max(1000, Math.ceil(shortfall / 500) * 500));
                this._takeBankLoanForPlayer(botIdx, borrowAmt, true);
            }
        }

        if (bot.money >= amount) {
            bot.money -= amount;
            if (creditorIdx === 'all') {
                const aliveOthers = this.players.filter((_, oi) => oi !== botIdx && !this.players[oi].bankrupt);
                const each = aliveOthers.length > 0 ? Math.round(amount / aliveOthers.length) : 0;
                aliveOthers.forEach(o => { o.money += each; });
                this.addLog(`💳 ${bot.name}, diğer oyunculara toplam ${amount.toLocaleString()}₺ ödedi.`);
                const myIdx = this.isOnline ? this.mySeat : 0;
                if (each > 0 && botIdx !== myIdx && this.players[myIdx] && !this.players[myIdx].bankrupt) {
                    const msg = `💰 ${bot.name} herkese ödeme yaptı: Kasana +${each.toLocaleString()}₺ eklendi!`;
                    if (this.app && this.app.notify) this.app.notify(msg, 'success');
                    this.showCardBanner('💰 HESABINA PARA YATTI!', msg, 'comm');
                }
            } else if (typeof creditorIdx === 'number' && this.players[creditorIdx]) {
                const owner = this.players[creditorIdx];
                owner.money += amount;
                this.addLog(`💳 ${bot.name}, ${owner.name}'a ${reasonLabel} ödedi: ${amount.toLocaleString()}₺.`);
                const myIdx = this.isOnline ? this.mySeat : 0;
                if (creditorIdx === myIdx) {
                    const msg = `💰 ${bot.name}, ${reasonLabel} için sana +${amount.toLocaleString()}₺ kira ödedi!`;
                    if (this.app && this.app.notify) this.app.notify(msg, 'success');
                    this.showCardBanner('💰 KİRA GELİRİ!', msg, 'comm');
                    if (this.app && this.app.audio) this.app.audio.playTileDraw();
                }
            } else {
                this.addLog(`💸 ${bot.name}, ${reasonLabel} ödedi: -${amount.toLocaleString()}₺.`);
            }
        } else {
            if (typeof creditorIdx === 'number' && this.players[creditorIdx] && bot.money > 0) {
                this.players[creditorIdx].money += bot.money;
            }
            this._declareBankruptcyForPlayer(botIdx, typeof creditorIdx === 'number' && this.players[creditorIdx] ? this.players[creditorIdx].name : null);
        }
    }

    humanEndTurn() {
        if (this.gameOver || this.isBusy || !this.hasRolled || this.pendingDebt) return;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            if (this.currentTurn !== this.mySeat) return;
            this.mp.sendToHost({ type: 'MONO_ACTION', action: 'END_TURN' });
            return;
        }
        if (this.currentTurn !== 0) return;
        this.advanceTurn();
    }

    _cryptoInt(maxExclusive) {
        if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
            const arr = new Uint32Array(1);
            window.crypto.getRandomValues(arr);
            return arr[0] % maxExclusive;
        }
        return Math.floor(Math.random() * maxExclusive);
    }

    _cryptoFloat() {
        return this._cryptoInt(1000000) / 1000000;
    }

    _rollVariedDice(pIdx) {
        // Kriptografik entropi + düşük/orta/yüksek toplamları dengeleyen ve art arda aynı sayıyı engelleyen zar havuzu
        if (!this._dicePool || this._dicePool.length === 0) {
            const pool = [];
            for (let a = 1; a <= 6; a++) {
                for (let b = 1; b <= 6; b++) {
                    const sum = a + b;
                    // Klasik 6-7-8 yığılmasını kırıp 2..5 ve 9..12 sayılarını da dengeli çıkar
                    const weight = (sum <= 4 || sum >= 10) ? 3 : (sum === 5 || sum === 9 ? 2 : 1);
                    for (let w = 0; w < weight; w++) pool.push([a, b]);
                }
            }
            for (let i = pool.length - 1; i > 0; i--) {
                const j = this._cryptoInt(i + 1);
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            this._dicePool = pool;
        }

        const p = this.players[pIdx];
        let picked = this._dicePool.pop();
        let guard = 0;
        while (
            this._dicePool.length > 0 &&
            guard < 8 &&
            ((picked[0] + picked[1]) === this._lastTableDiceTotal ||
             (p && (picked[0] + picked[1]) === p._lastPersonalTotal) ||
             (picked[0] === this._lastD1 && picked[1] === this._lastD2))
        ) {
            const swapIdx = this._cryptoInt(this._dicePool.length);
            const alt = this._dicePool[swapIdx];
            this._dicePool[swapIdx] = picked;
            picked = alt;
            guard++;
        }

        const [d1, d2] = picked;
        this._lastD1 = d1;
        this._lastD2 = d2;
        this._lastTableDiceTotal = d1 + d2;
        if (p) p._lastPersonalTotal = d1 + d2;
        return { d1, d2, total: d1 + d2, isDouble: d1 === d2 };
    }

    rollDiceForPlayer(pIdx) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt || this.gameOver || p.inJail) return;

        const { d1, d2, total, isDouble } = this._rollVariedDice(pIdx);

        const dEl = document.getElementById('mono-dice-display');
        if (dEl) dEl.innerHTML = `${this.getGuiIconSVG('dice')}<span>${d1} + ${d2} = ${total}${isDouble ? ' (ÇİFT!)' : ''}</span>`;
        if (this.app && this.app.audio) this.app.audio.playTileDraw();

        this.hasRolled = true;
        this.isBusy = true;
        this.lastMoveMode = 'forward';
        this.render();

        const finishMove = () => {
            const oldPos = p.pos;
            const newPos = (oldPos + total) % 40;
            if (newPos < oldPos) {
                this._collectSalaryPassGo(pIdx);
            }
            p.pos = newPos;

            const afterPawn = () => {
                this.resolveSquare(pIdx, newPos);
            };

            if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyPawnMove === 'function') {
                this.app.renderer.animateMonopolyPawnMove(pIdx, oldPos, newPos, afterPawn, 'forward');
            } else {
                afterPawn();
            }
        };

        if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyDice === 'function') {
            this.app.renderer.animateMonopolyDice(d1, d2, finishMove);
        } else {
            finishMove();
        }
    }

    _finishSquareResolution(pIdx, prevPos, moveMode = 'forward', autoAdvanceHuman = false) {
        const p = this.players[pIdx];
        this.lastMoveMode = moveMode;
        const finalize = () => {
            if (!p || p.bankrupt || this.gameOver) {
                this.isBusy = false;
                this.render();
                this.broadcastOnlineState();
                return;
            }
            this.checkBankruptcy(pIdx);
            const shouldAutoEndHuman = !!(p.isHuman && !p.bankrupt && !this.gameOver && !this.pendingDebt && (autoAdvanceHuman || p.inJail));
            this.isBusy = shouldAutoEndHuman;
            this.render();
            this.broadcastOnlineState();

            if (!this.gameOver && !p.isHuman && !p.bankrupt) {
                const sid = this._sessionId || 0;
                this._botActionTimer = setTimeout(() => {
                    if (this.gameOver || sid !== (this._sessionId || 0)) return;
                    this.botPostMove(pIdx);
                }, 1350);
            } else if (shouldAutoEndHuman) {
                this._stopHumanTurnTimer();
                const sid = this._sessionId || 0;
                this._botActionTimer = setTimeout(() => {
                    if (!this.gameOver && sid === (this._sessionId || 0) && this.currentTurn === pIdx) {
                        this.isBusy = false;
                        this.advanceTurn();
                    }
                }, 1150);
            }
        };

        if (p && p.pos !== prevPos && this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyPawnMove === 'function') {
            this.app.renderer.animateMonopolyPawnMove(pIdx, prevPos, p.pos, finalize, moveMode);
        } else {
            finalize();
        }
    }

    resolveSquare(pIdx, pos) {
        const p = this.players[pIdx];
        const sq = this.board[pos];
        if (!p || !sq || p.bankrupt || this.gameOver) {
            this.isBusy = false;
            this.render();
            return;
        }

        this.addLog(`${p.token} ${p.name} -> ${sq.name} karesine geldi.`);

        if (sq.type === 'chance' || sq.type === 'comm') {
            this.drawEventCard(pIdx, sq.type, pos);
            return;
        }

        if (sq.type === 'goto_jail' || sq.type === 'jail_cell') {
            p.pos = 10;
            p.inJail = true;
            p.jailTurns = 3;
            const jailMsg = `⛓️ ${p.name} Hapishaneye girdi! Tam 3 tur boyunca oynayamayacak!`;
            this.addLog(jailMsg);
            if (p.isHuman && this.app && this.app.notify) this.app.notify(jailMsg, 'warning');
            this._finishSquareResolution(pIdx, pos, pos === 10 ? 'forward' : 'direct', true);
            return;
        }

        if (sq.type === 'tax') {
            if (p.isHuman) {
                this.pendingDebt = { debtorIdx: pIdx, creditorIdx: null, amount: sq.amount, kind: 'tax', label: sq.name };
                this.addLog(`🔔 ${p.name}, ${sq.name} karesinde! Devam etmek için ${sq.amount.toLocaleString()}₺ ödemelisin.`);
            } else {
                this._settleBotObligation(pIdx, null, sq.amount, sq.name);
            }
        } else if ((sq.type === 'prop' || sq.type === 'rail' || sq.type === 'util') && sq.owner !== null && sq.owner !== pIdx) {
            const owner = this.players[sq.owner];
            if (owner && !owner.bankrupt) {
                const rent = this.calcRent(sq);
                if (p.isHuman) {
                    this.pendingDebt = {
                        debtorIdx: pIdx,
                        creditorIdx: sq.owner,
                        amount: rent,
                        kind: 'rent',
                        label: `${sq.name} Kirası (${owner.name})`
                    };
                    this.addLog(`🔔 ${p.name}, ${owner.name}'a ait ${sq.name} mülküne geldi! "Kira Öde (${rent.toLocaleString()}₺)" butonuna basmalısın.`);
                    if (this.app && this.app.audio) this.app.audio.playTurnNotice();
                } else {
                    this._settleBotObligation(pIdx, sq.owner, rent, `${sq.name} kirası`);
                }
            }
        }

        this._finishSquareResolution(pIdx, pos, 'forward');
    }

    _describeCardEffect(card) {
        if (!card) return '';
        if (card.effect === 'money') {
            return card.amount >= 0
                ? `💰 Kasana +${card.amount.toLocaleString()}₺ Eklenecek`
                : `💸 Kasandan ${Math.abs(card.amount).toLocaleString()}₺ Ödenecek`;
        }
        if (card.effect === 'jail_free') return '🪪 Hapisten Ücretsiz Çıkış Kartı Envantere Eklenir';
        if (card.effect === 'jail') return '🚓 Doğrudan Hapishaneye Gönderilirsin (3 Tur)';
        if (card.effect === 'move') {
            const tSq = this.board[card.target];
            return `📍 ${tSq ? tSq.name : 'Hedef'} Karesine İlerlenir`;
        }
        if (card.effect === 'move_rel') {
            return card.steps >= 0 ? `⏩ ${card.steps} Kare İleri Gidilir` : `⏪ ${Math.abs(card.steps)} Kare Geri Gidilir`;
        }
        if (card.effect === 'collect_all') return `🤝 Her Oyuncudan +${card.amount.toLocaleString()}₺ Tahsil Edilir`;
        if (card.effect === 'pay_all') return `🎁 Her Oyuncuya ${card.amount.toLocaleString()}₺ Ödenir`;
        if (card.effect === 'repair') return `🔧 Ev Başı ${card.house}₺ / Otel Başı ${card.hotel}₺ Tadilat`;
        return '✨ Kart Etkisi Uygulanır';
    }

    _executeCardAndContinue(pIdx, card, landedPos) {
        const p = this.players[pIdx];
        if (!p || !card || p.bankrupt) {
            this._finishSquareResolution(pIdx, landedPos, 'forward');
            return;
        }

        // 1. Hareket Kartları (İleri Hedef, İleri/Geri Adım, Doğrudan Hapis)
        if (card.effect === 'jail') {
            p.pos = 10;
            p.inJail = true;
            p.jailTurns = 3;
            const jm = `🚓 ${p.name} kart cezasıyla doğrudan Hapishaneye gönderildi! (3 tur)`;
            this.addLog(jm);
            if (p.isHuman && this.app && this.app.notify) this.app.notify(jm, 'warning');
            this._finishSquareResolution(pIdx, landedPos, 'direct', true);
            return;
        }

        if (card.effect === 'move') {
            const target = Number(card.target) || 0;
            if (target < landedPos && target !== 10) {
                this._collectSalaryPassGo(pIdx);
            }
            p.pos = target;
            this.lastMoveMode = 'forward';
            if (p.pos !== landedPos && this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyPawnMove === 'function') {
                this.app.renderer.animateMonopolyPawnMove(pIdx, landedPos, p.pos, () => {
                    this.resolveSquare(pIdx, p.pos);
                }, 'forward');
            } else {
                this.resolveSquare(pIdx, p.pos);
            }
            return;
        }

        if (card.effect === 'move_rel') {
            const steps = Number(card.steps) || 0;
            const isBack = (steps < 0);
            if (!isBack && (landedPos + steps) >= 40) {
                this._collectSalaryPassGo(pIdx);
            }
            p.pos = (((landedPos + steps) % 40) + 40) % 40;
            const mode = isBack ? 'backward' : 'forward';
            this.lastMoveMode = mode;
            if (p.pos !== landedPos && this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyPawnMove === 'function') {
                this.app.renderer.animateMonopolyPawnMove(pIdx, landedPos, p.pos, () => {
                    this.resolveSquare(pIdx, p.pos);
                }, mode);
            } else {
                this.resolveSquare(pIdx, p.pos);
            }
            return;
        }

        // 2. Nakit, Tahsilat, Ödeme ve Tadilat Kartları
        const myIdx = this.isOnline ? this.mySeat : 0;
        if (card.effect === 'money') {
            if (card.amount >= 0) {
                p.money += card.amount;
                const msg = `💰 ${p.name} +${card.amount.toLocaleString()}₺ kazandı!`;
                this.addLog(msg);
                if (pIdx === myIdx) {
                    if (this.app && this.app.notify) this.app.notify(`🎁 Kart Geliri: Kasana +${card.amount.toLocaleString()}₺ eklendi!`, 'success');
                    this.showCardBanner('💰 KART GELİRİ!', `Kasana +${card.amount.toLocaleString()}₺ eklendi!`, 'comm');
                }
            } else {
                const cost = Math.abs(card.amount);
                if (p.isHuman && p.money < cost) {
                    this.pendingDebt = { debtorIdx: pIdx, creditorIdx: null, amount: cost, kind: 'card', label: 'Kart Cezası' };
                    this.addLog(`⚠️ ${p.name} için ${cost.toLocaleString()}₺ kart ödemesi oluştu! Kredi çekip ödeyebilirsin.`);
                } else if (!p.isHuman) {
                    this._settleBotObligation(pIdx, null, cost, 'kart ödemesi');
                } else {
                    p.money -= cost;
                    this.addLog(`💸 ${p.name} -${cost.toLocaleString()}₺ kart ödemesi yaptı.`);
                    if (pIdx === myIdx && this.app && this.app.notify) {
                        this.app.notify(`💸 Kart Ödemesi: -${cost.toLocaleString()}₺ düşüldü.`, 'warning');
                    }
                }
            }
        } else if (card.effect === 'jail_free') {
            p.jailFree = (p.jailFree || 0) + 1;
            this.addLog(`🪪 ${p.name} Hapisten Ücretsiz Çıkış Kartı kazandı!`);
            if (pIdx === myIdx && this.app && this.app.notify) this.app.notify('🪪 Hapisten Ücretsiz Çıkış Kartı kazandın!', 'success');
        } else if (card.effect === 'collect_all') {
            let collected = 0;
            this.players.forEach((other, oi) => {
                if (oi !== pIdx && !other.bankrupt) {
                    const give = Math.min(other.money, card.amount);
                    other.money -= give;
                    collected += give;
                }
            });
            p.money += collected;
            this.addLog(`🤝 ${p.name} diğer oyunculardan toplam +${collected.toLocaleString()}₺ topladı!`);
            if (pIdx === myIdx) {
                if (this.app && this.app.notify) this.app.notify(`🤝 Her oyuncudan tahsilat: +${collected.toLocaleString()}₺ kazandın!`, 'success');
                this.showCardBanner('🤝 TOPLU TAHSİLAT!', `Diğer oyunculardan toplam +${collected.toLocaleString()}₺ kazandın!`, 'comm');
            }
        } else if (card.effect === 'pay_all') {
            const aliveOthers = this.players.filter((o, oi) => oi !== pIdx && !o.bankrupt);
            const total = card.amount * aliveOthers.length;
            if (total > 0) {
                if (p.isHuman && p.money < total) {
                    this.pendingDebt = { debtorIdx: pIdx, creditorIdx: 'all', perPlayer: card.amount, amount: total, kind: 'pay_all', label: 'Oyunculara Kart Ödemesi' };
                    this.addLog(`⚠️ Masadaki oyunculara toplam ${total.toLocaleString()}₺ ödeme bekliyor!`);
                } else if (!p.isHuman) {
                    this._settleBotObligation(pIdx, 'all', total, 'oyunculara ikram ödemesi');
                } else {
                    p.money -= total;
                    aliveOthers.forEach(o => { o.money += card.amount; });
                    this.addLog(`🎁 ${p.name} her oyuncuya ${card.amount}₺ (toplam ${total.toLocaleString()}₺) ödedi.`);
                }
            }
        } else if (card.effect === 'repair') {
            let totalCost = 0;
            this.board.forEach(sq => {
                if (sq.owner === pIdx && sq.type === 'prop') {
                    if (sq.houses === 5) totalCost += card.hotel;
                    else totalCost += (sq.houses || 0) * card.house;
                }
            });
            if (totalCost === 0) {
                this.addLog(`🔧 ${p.name}'ın henüz kurulu evi/oteli olmadığı için tadilat masrafı çıkmadı (0₺).`);
            } else if (p.isHuman && p.money < totalCost) {
                this.pendingDebt = { debtorIdx: pIdx, creditorIdx: null, amount: totalCost, kind: 'card', label: 'Bina Tadilat Bedeli' };
                this.addLog(`⚠️ ${totalCost.toLocaleString()}₺ bina tadilat borcu oluştu!`);
            } else if (!p.isHuman) {
                this._settleBotObligation(pIdx, null, totalCost, 'bina tadilat masrafı');
            } else {
                p.money -= totalCost;
                this.addLog(`🔧 ${p.name} tadilat masrafı ödedi: -${totalCost.toLocaleString()}₺.`);
            }
        }

        this._finishSquareResolution(pIdx, landedPos, 'forward', true);
    }

    drawEventCard(pIdx, deckType, landedPos) {
        const p = this.players[pIdx];
        let card;
        if (deckType === 'chance') {
            card = this.chanceDeck[this.chanceIdx % this.chanceDeck.length];
            this.chanceIdx++;
        } else {
            card = this.commDeck[this.commIdx % this.commDeck.length];
            this.commIdx++;
        }
        if (!card || !p) {
            this._finishSquareResolution(pIdx, landedPos, 'forward');
            return;
        }

        this.isBusy = true;
        this.render();

        const openReveal = () => {
            this._openInteractiveCardModal(pIdx, deckType, card, () => {
                const title = deckType === 'chance' ? `❓ ŞANS KARTI (#${card.id}/100)` : `🏛️ KAMU FONU (#${card.id}/100)`;
                this.addLog(`${title}: "${card.text}"`);
                this._executeCardAndContinue(pIdx, card, landedPos);
            });
        };

        if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyCardDraw === 'function') {
            this.app.renderer.animateMonopolyCardDraw(deckType, openReveal);
        } else {
            openReveal();
        }
    }

    _openInteractiveCardModal(pIdx, deckType, card, onContinue) {
        const modal = document.getElementById('mono-card-reveal-modal');
        const flipCard = document.getElementById('mono-flip-card');
        const flipInner = document.getElementById('mono-flip-inner');
        const drawerBadge = document.getElementById('mono-card-drawer-badge');
        const backIcon = document.getElementById('mono-flip-back-icon');
        const backTitle = document.getElementById('mono-flip-back-title');
        const frontHeader = document.getElementById('mono-flip-front-header');
        const frontText = document.getElementById('mono-flip-front-text');
        const frontEffect = document.getElementById('mono-flip-front-effect');
        const preHint = document.getElementById('mono-card-pre-hint');
        const btnContinue = document.getElementById('btn-mono-card-continue');

        if (!modal || !flipCard || !flipInner) {
            if (onContinue) onContinue();
            return;
        }

        const p = this.players[pIdx];
        const isChance = (deckType === 'chance');
        this._cardFlipped = false;
        this._pendingCardContinue = onContinue;

        flipCard.className = `mono-flip-card ${isChance ? 'is-chance' : 'is-comm'}`;
        flipInner.classList.remove('is-flipped');

        if (drawerBadge && p) {
            drawerBadge.innerHTML = `${this.getTokenSVG(pIdx)} <span><b>${p.name}</b> bir <b>${isChance ? 'Şans Kartı' : 'Kamu Fonu Kartı'}</b> çekti!</span>`;
        }
        if (backIcon) {
            backIcon.innerHTML = isChance
                ? `<svg viewBox="0 0 64 64" width="66" height="66"><circle cx="32" cy="32" r="28" fill="#fde047" stroke="#7c2d12" stroke-width="3"/><text x="32" y="45" text-anchor="middle" font-size="42" font-weight="900" fill="#7c2d12" font-family="Georgia,serif">?</text></svg>`
                : `<svg viewBox="0 0 64 64" width="66" height="66"><rect x="10" y="26" width="44" height="26" rx="5" fill="#0284c7" stroke="#0f172a" stroke-width="3"/><path d="M8 26C8 17 16 13 32 13C48 13 56 17 56 26Z" fill="#38bdf8" stroke="#0f172a" stroke-width="3"/><rect x="10" y="25" width="44" height="5" fill="#facc15"/><rect x="26" y="22" width="12" height="12" rx="3" fill="#facc15" stroke="#0f172a" stroke-width="2.5"/></svg>`;
        }
        if (backTitle) backTitle.innerText = isChance ? '✦ ŞANS KARTI ✦' : '✦ KAMU FONU ✦';
        if (frontHeader) frontHeader.innerText = isChance ? `❓ ŞANS KARTI • #${card.id}` : `🏛️ KAMU FONU • #${card.id}`;
        if (frontText) frontText.innerText = card.text;
        if (frontEffect) frontEffect.innerText = this._describeCardEffect(card);

        if (preHint) {
            preHint.classList.remove('hidden');
            preHint.innerText = (p && !p.isHuman)
                ? `${p.name} kartı açıyor...`
                : 'İçeriği öğrenmek için kartın üzerine tıklayın';
        }
        if (btnContinue) {
            btnContinue.classList.add('hidden');
            btnContinue.innerText = (p && !p.isHuman) ? '▶ Hemen Geç' : '▶ Uygula & Devam Et';
        }

        modal.classList.remove('hidden');
        if (this.app && this.app.audio) this.app.audio.playTurnNotice();

        // Bot oyuncu kart çektiyse kart önce görünür, sonra kendi kendine döner ve okunup otomatik devam eder!
        clearTimeout(this._botCardFlipTimer);
        clearTimeout(this._botCardAutoDoneTimer);
        if (p && !p.isHuman) {
            this._botCardFlipTimer = setTimeout(() => {
                this._flipInteractiveCard();
                this._botCardAutoDoneTimer = setTimeout(() => {
                    if (this._pendingCardContinue) {
                        this._confirmInteractiveCardContinue();
                    }
                }, 2600);
            }, 950);
        }
    }

    _flipInteractiveCard() {
        if (this._cardFlipped) return;
        const flipInner = document.getElementById('mono-flip-inner');
        const preHint = document.getElementById('mono-card-pre-hint');
        const btnContinue = document.getElementById('btn-mono-card-continue');
        if (!flipInner) return;

        this._cardFlipped = true;
        flipInner.classList.add('is-flipped');
        if (this.app && this.app.audio) this.app.audio.playTileDraw();
        if (preHint) preHint.classList.add('hidden');
        if (btnContinue) btnContinue.classList.remove('hidden');
    }

    _confirmInteractiveCardContinue() {
        clearTimeout(this._botCardFlipTimer);
        clearTimeout(this._botCardAutoDoneTimer);
        if (!this._cardFlipped) {
            this._flipInteractiveCard();
            return;
        }
        const cb = this._pendingCardContinue;
        this._closeInteractiveCardModal();
        this._stopHumanTurnTimer();
        if (this.app && this.app.audio) this.app.audio.playTilePlace();
        if (cb) cb();
    }

    _closeInteractiveCardModal() {
        clearTimeout(this._botCardFlipTimer);
        clearTimeout(this._botCardAutoDoneTimer);
        this._pendingCardContinue = null;
        this._cardFlipped = false;
        const modal = document.getElementById('mono-card-reveal-modal');
        if (modal) modal.classList.add('hidden');
    }

    showCardBanner(title, text, deckType = 'chance') {
        const box = document.getElementById('mono-drawn-card-box');
        const tEl = document.getElementById('mono-drawn-card-title');
        const bEl = document.getElementById('mono-drawn-card-text');
        if (tEl) tEl.innerText = title;
        if (bEl) bEl.innerText = text;
        if (box) {
            box.classList.remove('hidden', 'mono-card-pop', 'is-chance', 'is-comm');
            void box.offsetWidth;
            box.classList.add('mono-card-pop', deckType === 'chance' ? 'is-chance' : 'is-comm');
            clearTimeout(this._cardHideTimer);
            this._cardHideTimer = setTimeout(() => {
                box.classList.add('hidden');
            }, 6000);
        }
    }

    botPostMove(botIdx) {
        if (this.gameOver || this.currentTurn !== botIdx) return;
        if (this.app && this.app.renderer) {
            this.app.renderer.animateBotDiscard(botIdx);
        }
        const bot = this.players[botIdx];
        if (bot && !bot.bankrupt) {
            // Bot fazla nakdi varsa banka borcunu kapatır
            if ((bot.bankDebt || 0) > 0 && bot.money >= bot.bankDebt + 3500) {
                this._repayBankLoanForPlayer(botIdx, bot.bankDebt);
            }
            const sq = this.board[bot.pos];
            if (sq && (sq.type === 'prop' || sq.type === 'rail' || sq.type === 'util') && sq.owner === null && bot.money >= sq.price + 1200) {
                bot.money -= sq.price;
                sq.owner = botIdx;
                if (this.app && this.app.renderer && typeof this.app.renderer.animateMonopolyDeedPurchase === 'function') {
                    this.app.renderer.animateMonopolyDeedPurchase(botIdx, sq);
                }
                this.addLog(`🏠 ${bot.name}, ${sq.name} mülkünü satın aldı!`);
            } else if (sq && sq.type === 'prop' && sq.owner === botIdx && (sq.houses || 0) < 5) {
                // Bot da SADECE kendi mülkünün üstüne geldiğinde ev/otel dikebilir (uzaktan dikemez!)
                const bCost = this.getBuildCost(sq);
                if (bot.money >= bCost + 2000) {
                    bot.money -= bCost;
                    sq.houses = (sq.houses || 0) + 1;
                    this.addLog(sq.houses === 5
                        ? `🏨 ${bot.name}, ${sq.name} karesine gelince OTEL dikti!`
                        : `🏗️ ${bot.name}, ${sq.name} karesine gelince ${sq.houses}. evi dikti!`);
                }
            }
        }
        this.render();
        setTimeout(() => this.advanceTurn(), 1500);
    }

    checkBankruptcy(pIdx) {
        const p = this.players[pIdx];
        if (!p || p.bankrupt) return;
        if (p.money < 0) {
            this._declareBankruptcyForPlayer(pIdx);
        }
    }

    _stopHumanTurnTimer() {
        if (this._humanTurnInterval) {
            clearInterval(this._humanTurnInterval);
            this._humanTurnInterval = null;
        }
        const tEl = document.getElementById('mono-turn-timer');
        if (tEl) tEl.classList.add('hidden');
    }

    _startHumanTurnTimer(seconds = 15) {
        this._stopHumanTurnTimer();
        if (this.gameOver) return;
        const myIdx = this.isOnline ? this.mySeat : 0;
        if (this.currentTurn !== myIdx) return;
        const pMe = this.players[myIdx];
        if (!pMe || pMe.bankrupt || pMe.inJail) return;

        this._turnSecondsLeft = seconds;
        const tEl = document.getElementById('mono-turn-timer');
        const updateBadge = () => {
            if (!tEl) return;
            tEl.classList.remove('hidden');
            tEl.innerText = `⏱️ ${this._turnSecondsLeft}s`;
            tEl.classList.toggle('is-urgent', this._turnSecondsLeft <= 5);
        };
        updateBadge();

        this._humanTurnInterval = setInterval(() => {
            if (this.gameOver || this.currentTurn !== myIdx) {
                this._stopHumanTurnTimer();
                return;
            }
            const cardOpen = !document.getElementById('mono-card-reveal-modal')?.classList.contains('hidden');
            if (this.isBusy || cardOpen) return;

            this._turnSecondsLeft--;
            updateBadge();
            if (this._turnSecondsLeft <= 0) {
                this._stopHumanTurnTimer();
                if (!this.hasRolled) {
                    this.addLog('⏱️ Süre doldu! Otomatik zar atılıyor...');
                    this.rollDiceForPlayer(myIdx);
                } else {
                    if (this.pendingDebt && this.pendingDebt.debtorIdx === myIdx) {
                        if (pMe.money >= this.pendingDebt.amount) {
                            this.humanPayObligation();
                        }
                    }
                    if (!this.pendingDebt && this.currentTurn === myIdx && !this.isBusy) {
                        this.addLog('⏱️ Süre doldu! Tur otomatik geçti.');
                        this.advanceTurn();
                    }
                }
            }
        }, 1000);
    }

    advanceTurn() {
        this._stopHumanTurnTimer();
        if (this.gameOver) return;
        let next = (this.currentTurn + 1) % 4;
        let guard = 0;
        while (this.players[next].bankrupt && guard < 4) {
            next = (next + 1) % 4;
            guard++;
        }
        this.currentTurn = next;
        this.hasRolled = false;
        this.pendingDebt = null;

        const nextP = this.players[this.currentTurn];

        // HAPİSHANE 3 TUR OYNAMAMA KURALI: Sırası gelen oyuncu hapisteyse 3 tam tur boyunca zar atamaz, turu otomatik atlanır!
        if (nextP && !nextP.bankrupt && nextP.inJail) {
            if (nextP.jailFree > 0) {
                nextP.jailFree--;
                nextP.inJail = false;
                nextP.jailTurns = 0;
                this.addLog(`🪪 ${nextP.name} Hapisten Ücretsiz Çıkış Kartını kullandı ve cezasız kurtuldu!`);
            } else {
                const rem = (typeof nextP.jailTurns === 'number' && nextP.jailTurns > 0) ? nextP.jailTurns : 3;
                nextP.jailTurns = rem - 1;
                const waited = 3 - nextP.jailTurns;
                const dEl = document.getElementById('mono-dice-display');
                if (nextP.jailTurns <= 0) {
                    nextP.inJail = false;
                    nextP.jailTurns = 0;
                    if (dEl) dEl.innerHTML = `${this.getGuiIconSVG('jail')}<span>${nextP.name}: 3/3 Ceza Bitti!</span>`;
                    this.addLog(`🔓 ${nextP.name} hapisteki 3. turunu da bekledi! Sonraki tur oynayabilecek.`);
                } else {
                    if (dEl) dEl.innerHTML = `${this.getGuiIconSVG('jail')}<span>${nextP.name}: Hapiste (${waited}/3 Tur)</span>`;
                    this.addLog(`⛓️ ${nextP.name} hapiste olduğu için bu tur oynayamaz! (${waited}/3 tur beklendi, kalan: ${nextP.jailTurns} tur)`);
                }
                if (this.app && this.app.audio) this.app.audio.playError();
                this.hasRolled = true;
                this.isBusy = true;
                this.render();
                this.broadcastOnlineState();
                const sid = this._sessionId || 0;
                this._botActionTimer = setTimeout(() => {
                    if (this.gameOver || sid !== (this._sessionId || 0)) return;
                    this.isBusy = false;
                    this.advanceTurn();
                }, 1450);
                return;
            }
        }

        this.render();
        this.broadcastOnlineState();

        if (this.gameOver) return;
        if (nextP && !nextP.isHuman) {
            this.isBusy = true;
            const sid = this._sessionId || 0;
            this._botActionTimer = setTimeout(() => {
                if (this.gameOver || sid !== (this._sessionId || 0)) return;
                this.isBusy = false;
                this.rollDiceForPlayer(this.currentTurn);
            }, 1400);
        } else if (nextP && nextP.isHuman && !nextP.inJail) {
            this._startHumanTurnTimer(15);
        } else if (this.currentTurn === (this.mySeat || 0)) {
            if (this.app && this.app.audio) this.app.audio.playTurnNotice();
        }
    }

    finishMatch(winnerIdx) {
        this.gameOver = true;
        this.pendingDebt = null;
        this.closeBankModal();
        this.closeBankruptModal();
        const winner = this.players[winnerIdx] || this.players[0];
        const myIdx = this.mySeat || 0;
        const isHuman = (winnerIdx === myIdx);
        const opts = this.matchOpts || {};
        const winCoins = (opts.rewardChips && opts.rewardChips > 0) ? opts.rewardChips : 3000;
        const winXP = (opts.rewardXP && opts.rewardXP > 0) ? opts.rewardXP : 200;

        if (this.app && this.app.profile) {
            if (isHuman) {
                this.app.profile.addCoins(winCoins);
                this.app.profile.addXP(winXP);
                if (this.app.audio) this.app.audio.playWinFanfare();
            } else {
                this.app.profile.addXP(50);
            }
            this.app.updateLobbyUI();
        }

        const winBox = document.getElementById('mono-win-banner');
        const winTitle = document.getElementById('mono-win-title');
        const winSub = document.getElementById('mono-win-sub');
        if (winTitle) winTitle.innerText = isHuman ? '🏆 Türkiye Emlak Kralı Sensin!' : `😔 ${winner.name} Oyunu Kazandı!`;
        if (winSub) winSub.innerText = isHuman ? `+${winCoins.toLocaleString()} Çip & +${winXP} XP kazandın!` : '+50 Katılım XP kazandın.';
        if (winBox) winBox.classList.remove('hidden');
        this.render();
        this._startHumanTurnTimer(15);
    }

    addLog(msg) {
        const logEl = document.getElementById('mono-action-log');
        if (!logEl) return;
        const line = document.createElement('div');
        line.className = 'mono-log-line';
        line.innerText = `• ${msg}`;
        logEl.prepend(line);
        while (logEl.children.length > 25) {
            logEl.removeChild(logEl.lastChild);
        }
    }

    getPlayerFigureOrder() {
        const humanChoice = (typeof window.__MONO_HUMAN_TOKEN_IDX__ === 'number') ? window.__MONO_HUMAN_TOKEN_IDX__ : 0;
        return [humanChoice, ...[0, 1, 2, 3].filter(x => x !== humanChoice)];
    }

    getTokenSVG(idx) {
        const order = this.getPlayerFigureOrder();
        const figIdx = order[idx % 4] ?? (idx % 4);
        const svgs = [
            `<svg class="mono-gui-svg" viewBox="0 0 36 36" fill="none"><path d="M4 22L5.5 16C8 15.5 10.5 11 12.5 11H22C24.5 11 27.5 15.2 31.5 16L32.5 22H4Z" fill="#fbbf24" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 13H21.2L24 16.5H11L13 13Z" fill="#38bdf8"/><circle cx="10.5" cy="22.5" r="3.8" fill="#0f172a" stroke="#fde047" stroke-width="1.4"/><circle cx="25.5" cy="22.5" r="3.8" fill="#0f172a" stroke="#fde047" stroke-width="1.4"/></svg>`,
            `<svg class="mono-gui-svg" viewBox="0 0 36 36" fill="none"><path d="M7 8C10 15 13 19.5 16 22C21 24.5 27 24.5 30 24.5C30.5 26.5 28 27.5 25 27.5H17C14 23.5 11.5 20.5 9.5 18.5V27.5H7V8Z" fill="#fb7185" stroke="#881337" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
            `<svg class="mono-gui-svg" viewBox="0 0 36 36" fill="none"><path d="M18 4L20.5 12.5L31 18.5V21.5L20.5 19L19.8 26.5L24 29.5V31.5L18 30L12 31.5V29.5L16.2 26.5L15.5 19L5 21.5V18.5L15.5 12.5L18 4Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
            `<svg class="mono-gui-svg" viewBox="0 0 36 36" fill="none"><path d="M4 20L32 18.5L28 26.5H7.5L4 20Z" fill="#34d399" stroke="#064e3b" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 19.5L13.5 13.5H23.5L26 19L11 19.5Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.4"/><rect x="16.5" y="9" width="4" height="4.5" rx="1" fill="#fbbf24" stroke="#78350f" stroke-width="1.2"/></svg>`
        ];
        return svgs[figIdx % 4];
    }

    getGuiIconSVG(name) {
        const icons = {
            dice: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><g transform="translate(2,5) rotate(-10)"><rect x="0" y="0" width="13" height="13" rx="3" fill="#fffbeb" stroke="#78350f" stroke-width="1.5"/><circle cx="4" cy="4" r="1.4" fill="#1e293b"/><circle cx="6.5" cy="6.5" r="1.4" fill="#dc2626"/><circle cx="9" cy="9" r="1.4" fill="#1e293b"/></g><g transform="translate(13,8) rotate(11)"><rect x="0" y="0" width="13" height="13" rx="3" fill="#fef3c7" stroke="#92400e" stroke-width="1.5"/><circle cx="3.8" cy="3.8" r="1.3" fill="#1e293b"/><circle cx="9.2" cy="3.8" r="1.3" fill="#1e293b"/><circle cx="6.5" cy="6.5" r="1.3" fill="#dc2626"/><circle cx="3.8" cy="9.2" r="1.3" fill="#1e293b"/><circle cx="9.2" cy="9.2" r="1.3" fill="#1e293b"/></g></svg>`,
            jail: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><path d="M8 12V8.5C8 5.2 10.7 3 14 3C17.3 3 20 5.2 20 8.5V12" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><rect x="5" y="12" width="18" height="13" rx="3" fill="#f59e0b" stroke="#78350f" stroke-width="1.6"/><circle cx="14" cy="17.5" r="2" fill="#1e293b"/><path d="M14 19.5V22" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/></svg>`,
            deed: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><rect x="4" y="3" width="15" height="21" rx="2.5" fill="#fffef8" stroke="#1e293b" stroke-width="1.5"/><rect x="6" y="5" width="11" height="4.5" rx="1" fill="#38bdf8"/><path d="M13 15L19.5 10L26 15H13Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1.3" stroke-linejoin="round"/><rect x="14.8" y="15" width="9.4" height="8.5" rx="1" fill="#fef08a" stroke="#854d0e" stroke-width="1.3"/><rect x="18.2" y="18.5" width="2.6" height="5" fill="#92400e"/></svg>`,
            rent: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><rect x="2" y="8" width="18" height="11" rx="2.2" fill="#22c55e" stroke="#064e3b" stroke-width="1.5"/><circle cx="11" cy="13.5" r="3.2" fill="#bbf7d0" stroke="#065f46" stroke-width="1.2"/><circle cx="20.5" cy="19.5" r="5.5" fill="#facc15" stroke="#78350f" stroke-width="1.5"/><text x="20.5" y="22.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#78350f">₺</text></svg>`,
            bank: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><path d="M3 10.5L14 3.5L25 10.5H3Z" fill="#fde047" stroke="#78350f" stroke-width="1.5" stroke-linejoin="round"/><rect x="5" y="10.5" width="18" height="2.2" fill="#e2e8f0"/><rect x="6.5" y="12.7" width="3" height="8.5" fill="#f8fafc" stroke="#475569" stroke-width="1"/><rect x="12.5" y="12.7" width="3" height="8.5" fill="#f8fafc" stroke="#475569" stroke-width="1"/><rect x="18.5" y="12.7" width="3" height="8.5" fill="#f8fafc" stroke="#475569" stroke-width="1"/><rect x="3.5" y="21.2" width="21" height="3.3" rx="1" fill="#f59e0b" stroke="#78350f" stroke-width="1.3"/></svg>`,
            bail: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><circle cx="9.5" cy="14" r="5.5" fill="#fde047" stroke="#78350f" stroke-width="1.8"/><circle cx="9.5" cy="14" r="2" fill="#1e293b"/><path d="M15 14H25V18.5M21 14V17.5" stroke="#fde047" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
            offer: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><path d="M4 15L9.5 10.5C11.5 9 14 9.5 16 11L23 11C24.5 11 25.5 12.2 25 13.6L22.5 19.5C21.8 21 20 22 18 22H10.5C8.5 22 6.8 20.8 6 19L4 15Z" fill="#fde047" stroke="#78350f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8" cy="8" r="3.5" fill="#a855f7" stroke="#fff" stroke-width="1.2"/></svg>`,
            endturn: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="11" fill="#1e293b" stroke="#facc15" stroke-width="1.6"/><path d="M9.5 9.5L15 14L9.5 18.5V9.5Z" fill="#fde047"/><path d="M15.2 9.5L20.7 14L15.2 18.5V9.5Z" fill="#fb923c"/></svg>`,
            bankrupt: `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><path d="M14 3L25 22.5H3L14 3Z" fill="#ef4444" stroke="#fecaca" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 10V16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="19.5" r="1.4" fill="#fff"/></svg>`
        };
        return icons[name] || icons.dice;
    }

    getBuildingSVG(isHotel = false) {
        if (isHotel) {
            return `<svg class="mono-bldg-svg" viewBox="0 0 28 28" fill="none"><path d="M3 11L14 3L25 11H3Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5" stroke-linejoin="round"/><rect x="5" y="11" width="18" height="14" rx="1.5" fill="#fff1f2" stroke="#991b1b" stroke-width="1.5"/><rect x="8" y="13.5" width="3.5" height="3.5" fill="#facc15"/><rect x="16.5" y="13.5" width="3.5" height="3.5" fill="#facc15"/><rect x="11.5" y="19" width="5" height="6" fill="#dc2626"/></svg>`;
        }
        return `<svg class="mono-bldg-svg" viewBox="0 0 24 24" fill="none"><path d="M3 11L12 3.5L21 11H3Z" fill="#16a34a" stroke="#14532d" stroke-width="1.5" stroke-linejoin="round"/><rect x="5.5" y="11" width="13" height="10" rx="1" fill="#fefce8" stroke="#166534" stroke-width="1.4"/><rect x="10" y="14.5" width="4" height="6.5" fill="#92400e"/></svg>`;
    }

    render() {
        if (this.app && this.app.renderer && typeof this.app.renderer.syncMonopoly3DProperties === 'function') {
            this.app.renderer.syncMonopoly3DProperties(this.board);
        }

        const myIdx = this.mySeat || 0;
        const pMe = this.players[myIdx];
        const activeP = this.players[this.currentTurn];

        // 1. Üst Konsol Durum Rozetleri (Aktif Kare & Banka Kredi Durumu)
        const sqInfoEl = document.getElementById('mono-current-square');
        if (sqInfoEl && activeP && this.board[activeP.pos]) {
            const csq = this.board[activeP.pos];
            if (this.pendingDebt && this.pendingDebt.debtorIdx === myIdx) {
                sqInfoEl.className = 'mono-square-pill is-debt-alert';
                sqInfoEl.innerHTML = `${this.getGuiIconSVG('rent')}<span>Ödeme Bekliyor: ${this.pendingDebt.amount.toLocaleString()}₺</span>`;
            } else {
                sqInfoEl.className = 'mono-square-pill';
                sqInfoEl.innerHTML = `${this.getTokenSVG(activeP.id ?? this.currentTurn)}<span>${activeP.name}: ${csq.name}${csq.price ? ' (' + csq.price.toLocaleString() + '₺)' : ''}</span>`;
            }
        }

        const loanPill = document.getElementById('mono-loan-pill');
        if (loanPill && pMe) {
            const debtVal = pMe.bankDebt || 0;
            loanPill.classList.toggle('hidden', debtVal <= 0);
            if (debtVal > 0) {
                loanPill.innerHTML = `${this.getGuiIconSVG('bank')}<span>Banka Borcu: ${debtVal.toLocaleString()}₺</span>`;
            }
        }

        // 2. Oyuncu bakiyeleri
        const statsEl = document.getElementById('mono-players-bar');
        if (statsEl) {
            statsEl.innerHTML = this.players.map((p, idx) => `
                <div class="mono-player-chip ${this.currentTurn === idx && !this.gameOver ? 'is-turn' : ''} ${p.bankrupt ? 'is-bankrupt' : ''}">
                    <span class="mono-p-token" style="border-color:${p.color}">${this.getTokenSVG(idx)}</span>
                    <div>
                        <div class="mono-p-name">${p.name} ${p.inJail ? `<span class="mono-jail-tag">${p.jailTurns || 1}T</span>` : ''}</div>
                        <div class="mono-p-money">${p.bankrupt ? 'İFLAS' : p.money.toLocaleString() + '₺'}${!p.bankrupt && p.bankDebt > 0 ? ` <small class="mono-p-loan-mini">(-${p.bankDebt.toLocaleString()}₺)</small>` : ''}</div>
                    </div>
                </div>
            `).join('');
        }

        // 3. Özel GUI Çizim Kontrol Konsolu Butonları
        const curSq = pMe ? this.board[pMe.pos] : null;
        const hasMyDebt = !!(this.pendingDebt && this.pendingDebt.debtorIdx === myIdx);
        const canBuy = (this.currentTurn === myIdx && !this.gameOver && !hasMyDebt && this.hasRolled && pMe && !pMe.inJail && curSq && (curSq.type === 'prop' || curSq.type === 'rail' || curSq.type === 'util') && curSq.owner === null && pMe.money >= curSq.price);
        const onMyUpgradableProp = !!(this.currentTurn === myIdx && !this.gameOver && !hasMyDebt && this.hasRolled && pMe && !pMe.inJail && curSq && curSq.type === 'prop' && curSq.owner === myIdx && (curSq.houses || 0) < 5);

        const btnRoll = document.getElementById('btn-mono-roll');
        const btnBuy = document.getElementById('btn-mono-buy');
        const btnBuildHere = document.getElementById('btn-mono-build-here');
        const btnPayRent = document.getElementById('btn-mono-pay-rent');
        const btnOffer = document.getElementById('btn-mono-offer');
        const btnLoan = document.getElementById('btn-mono-loan');
        const btnBankrupt = document.getElementById('btn-mono-bankrupt');
        const btnEnd = document.getElementById('btn-mono-endturn');

        if (btnRoll) {
            btnRoll.disabled = (this.currentTurn !== myIdx || this.hasRolled || hasMyDebt || (pMe && pMe.inJail) || this.gameOver || this.isBusy);
            if (pMe && pMe.inJail) {
                btnRoll.innerHTML = `${this.getGuiIconSVG('jail')}<span>Hapiste (${pMe.jailTurns || 1}T)</span>`;
            } else {
                btnRoll.innerHTML = `${this.getGuiIconSVG('dice')}<span>Zar At</span>`;
            }
        }
        if (btnBuy) {
            btnBuy.disabled = !canBuy;
            const buyTxt = (curSq && curSq.price && curSq.owner === null) ? `Satın Al (${curSq.price.toLocaleString()}₺)` : 'Satın Al';
            btnBuy.innerHTML = `${this.getGuiIconSVG('deed')}<span>${buyTxt}</span>`;
        }
        if (btnBuildHere) {
            btnBuildHere.classList.toggle('hidden', !onMyUpgradableProp);
            if (onMyUpgradableProp && curSq) {
                const bc = this.getBuildCost(curSq);
                const isH = (curSq.houses || 0) === 4;
                btnBuildHere.disabled = (pMe.money < bc || this.isBusy);
                btnBuildHere.innerHTML = `${this.getBuildingSVG(isH)}<span>+${isH ? 'Otel' : 'Ev'} Dik (${bc.toLocaleString()}₺)</span>`;
            }
        }
        if (btnPayRent) {
            btnPayRent.disabled = (!hasMyDebt || this.gameOver || this.isBusy);
            btnPayRent.classList.toggle('is-urgent-pulse', hasMyDebt);
            if (hasMyDebt) {
                const prefix = this.pendingDebt.kind === 'rent' ? 'Kira Öde' : 'Borç Öde';
                btnPayRent.innerHTML = `${this.getGuiIconSVG('rent')}<span>${prefix} (${this.pendingDebt.amount.toLocaleString()}₺)</span>`;
            } else {
                btnPayRent.innerHTML = `${this.getGuiIconSVG('rent')}<span>Kira Öde</span>`;
            }
        }
        if (btnOffer) {
            const anyRivalProp = this.board.some(sq => sq.owner !== null && sq.owner !== myIdx && this.players[sq.owner] && !this.players[sq.owner].bankrupt);
            btnOffer.disabled = (this.gameOver || this.isBusy || !anyRivalProp || (pMe && pMe.bankrupt));
            btnOffer.innerHTML = `${this.getGuiIconSVG('offer')}<span>Teklif Yap</span>`;
        }
        if (btnLoan) {
            btnLoan.disabled = (this.currentTurn !== myIdx || this.gameOver || this.isBusy || (pMe && pMe.bankrupt));
            const remCr = pMe ? Math.max(0, this.MAX_BANK_CREDIT - (pMe.bankPrincipal || 0)) : 0;
            btnLoan.classList.toggle('is-loan-suggest', !!(hasMyDebt && pMe && pMe.money < this.pendingDebt.amount && remCr > 0));
            btnLoan.innerHTML = `${this.getGuiIconSVG('bank')}<span>Bankadan Borç Al</span>`;
        }
        if (btnEnd) {
            btnEnd.disabled = (this.currentTurn !== myIdx || !this.hasRolled || hasMyDebt || (pMe && pMe.inJail) || this.gameOver || this.isBusy);
            btnEnd.innerHTML = `${this.getGuiIconSVG('endturn')}<span>Turu Bitir</span>`;
        }
        if (btnBankrupt) {
            const remCr = pMe ? Math.max(0, this.MAX_BANK_CREDIT - (pMe.bankPrincipal || 0)) : 0;
            const forcedBankrupt = !!(hasMyDebt && pMe && (pMe.money + remCr) < this.pendingDebt.amount);
            btnBankrupt.disabled = (this.currentTurn !== myIdx || this.gameOver || this.isBusy || (pMe && pMe.bankrupt));
            btnBankrupt.classList.toggle('is-forced-bankrupt', forcedBankrupt);
            btnBankrupt.innerHTML = `${this.getGuiIconSVG('bankrupt')}<span>İflas Et</span>`;
        }

        // 4. Oyuncunun sahip olduğu tapular (Sadece Üstüne Gelince İnşa + Basılı Tutunca Tapu Detayı!)
        const propsEl = document.getElementById('mono-my-props');
        if (propsEl) {
            const mine = this.board.filter(b => b.owner === myIdx);
            if (mine.length === 0) {
                propsEl.innerHTML = '<div class="mono-empty-props">Henüz tapun yok. Satın aldığın yerlerin tapu kartları hem masanın önüne düşer hem burada listelenir!</div>';
            } else {
                propsEl.innerHTML = mine.map(sq => {
                    const houses = sq.houses || 0;
                    const buildCost = this.getBuildCost(sq);
                    const isStandingHere = !!(pMe && pMe.pos === sq.id);
                    const canBuild = (sq.type === 'prop' && houses < 5 && isStandingHere && this.hasRolled && !hasMyDebt && this.currentTurn === myIdx && !this.isBusy && pMe && pMe.money >= buildCost);
                    const bldgIcons = houses > 0
                        ? (houses === 5 ? this.getBuildingSVG(true) : Array.from({ length: houses }, () => this.getBuildingSVG(false)).join(''))
                        : '';
                    const nextIsHotel = (houses === 4);
                    return `
                        <div class="mono-deed-mini-card ${isStandingHere ? 'is-standing-here' : ''}" data-hold-deed="${sq.id}" title="Basılı tutarak kira ve otel detaylarını gör">
                            <div class="mono-deed-mini-bar" style="background:${sq.color || '#475569'}">
                                <span class="mono-deed-mini-title">${sq.name} ${isStandingHere ? '📍' : ''}</span>
                                <span class="mono-deed-mini-rent">Kira: ${this.calcRent(sq).toLocaleString()}₺</span>
                            </div>
                            <div class="mono-deed-mini-body">
                                <div class="mono-deed-bldgs">${bldgIcons || '<span class="mono-no-bldg">Arsa (Bina Yok)</span>'}</div>
                                ${sq.type === 'prop' && houses < 5
                                    ? (isStandingHere
                                        ? `<button class="mono-build-btn ${nextIsHotel ? 'is-hotel-btn' : ''}" data-build-sq="${sq.id}" ${canBuild ? '' : 'disabled'}>
                                            ${this.getBuildingSVG(nextIsHotel)}
                                            <span>+${nextIsHotel ? 'Otel' : 'Ev'} (${buildCost.toLocaleString()}₺)</span>
                                           </button>`
                                        : `<span class="mono-loc-lock-tag">📍 Üstüne Gelince İnşa</span>`)
                                    : `<span class="mono-max-bldg">${houses === 5 ? '★ OTEL KURULU' : 'İşletme'}</span>`
                                }
                            </div>
                        </div>
                    `;
                }).join('');

                propsEl.querySelectorAll('[data-build-sq]').forEach(btn => {
                    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        const sid = parseInt(btn.getAttribute('data-build-sq'), 10);
                        this.humanBuildHouse(sid);
                    });
                });

                propsEl.querySelectorAll('[data-hold-deed]').forEach(cardEl => {
                    cardEl.addEventListener('pointerdown', (e) => {
                        if (e.target && e.target.closest('[data-build-sq]')) return;
                        const sid = parseInt(cardEl.getAttribute('data-hold-deed'), 10);
                        this.openDeedInspectHold(sid);
                    });
                });
            }
        }

        // Alt konsolun hemen üstündeki kompakt "Tapu Kartlarım" şeridi (basılı tutunca detaylı tapu açılır)
        const dockStrip = document.getElementById('mono-dock-deeds-strip');
        if (dockStrip) {
            const mine = this.board.filter(b => b.owner === myIdx);
            if (mine.length === 0) {
                dockStrip.classList.add('hidden');
                dockStrip.innerHTML = '';
            } else {
                dockStrip.classList.remove('hidden');
                dockStrip.innerHTML = mine.map(sq => {
                    const houses = sq.houses || 0;
                    const badge = houses === 5 ? '🏨 Otel' : (houses > 0 ? `🏠×${houses}` : 'Tapu');
                    return `
                        <div class="mono-mini-deed-card" data-hold-deed="${sq.id}" title="${sq.name} — Basılı tut: Kira & Otel tablosu">
                            <div class="mono-mini-deed-band" style="background:${sq.color || '#475569'}">${badge}</div>
                            <div class="mono-mini-deed-name">${sq.name}</div>
                            <div class="mono-mini-deed-meta">${this.calcRent(sq).toLocaleString()}₺</div>
                        </div>
                    `;
                }).join('');
                dockStrip.querySelectorAll('[data-hold-deed]').forEach(el => {
                    el.addEventListener('pointerdown', () => {
                        const sid = parseInt(el.getAttribute('data-hold-deed'), 10);
                        this.openDeedInspectHold(sid);
                    });
                });
            }
        }
    }

    // ==========================================
    // ONLINE ÇOK OYUNCULU MONOPOLY
    // ==========================================

    startOnlineAsHost(mp) {
        this.isOnline = true;
        this.mp = mp;
        this.mySeat = 0;
        this.open({ mode: 'online', rewardChips: 3000, rewardXP: 200 });

        for (let i = 0; i < 4; i++) {
            const seat = mp.seats[i];
            if (seat && this.players[i]) {
                this.players[i].name = seat.name;
                this.players[i].isHuman = !seat.isBot;
            }
        }
        this.render();

        for (let s = 1; s <= 3; s++) {
            if (mp.seats[s] && !mp.seats[s].isBot) {
                mp.sendToSeat(s, {
                    type: 'MATCH_START',
                    gameType: 'monopoly',
                    seats: mp.seats,
                    selectedTableId: mp.selectedTableId || 'pratik',
                    monoState: this._buildOnlineState()
                });
            }
        }
    }

    startOnlineAsClient(mp, data) {
        this.isOnline = true;
        this.mp = mp;
        this.mySeat = mp.mySeat || 0;
        if (!this.overlay) return;
        this.overlay.classList.remove('hidden');
        this.board = this.buildBoard();
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('monopoly', this.board);
        }
        if (data && data.monoState) {
            this.applyOnlineState(data.monoState);
        }
    }

    _buildOnlineState(lastAnim = null) {
        const dEl = document.getElementById('mono-dice-display');
        return {
            players: this.players,
            boardOwners: this.board.map(sq => ({ owner: sq.owner ?? null, houses: sq.houses ?? 0 })),
            currentTurn: this.currentTurn,
            hasRolled: this.hasRolled,
            pendingDebt: this.pendingDebt,
            pendingTradeOffer: this.pendingTradeOffer || null,
            lastMoveMode: this.lastMoveMode || 'forward',
            gameOver: this.gameOver,
            diceHtml: dEl ? dEl.innerHTML : '',
            lastAnim
        };
    }

    broadcastOnlineState(lastAnim = null) {
        if (!this.isOnline || !this.mp || !this.mp.isHost()) return;
        const st = this._buildOnlineState(lastAnim);
        for (let s = 1; s <= 3; s++) {
            if (this.mp.seats[s] && !this.mp.seats[s].isBot) {
                this.mp.sendToSeat(s, { type: 'MONO_SYNC', state: st });
            }
        }
    }

    handleOnlineAction(senderSeat, data) {
        if (!this.isOnline || !this.mp || !this.mp.isHost() || this.gameOver) return;
        // Satın alma teklifi gönderme ve yanıtlama sıra beklemeden de çalışır
        if (data.action === 'SEND_OFFER') {
            this._initiateTradeOffer(senderSeat, Number(data.sqId), Number(data.amount));
            return;
        }
        if (data.action === 'RESPOND_OFFER') {
            this._resolveIncomingOffer(senderSeat, !!data.accepted);
            return;
        }
        if (this.currentTurn !== senderSeat) return;
        if (data.action === 'ROLL' && !this.hasRolled && !this.isBusy && !this.pendingDebt) {
            this.hasRolled = true;
            this.rollDiceForPlayer(senderSeat);
        } else if (data.action === 'BUY') {
            this._buyCurrentForPlayer(senderSeat);
        } else if (data.action === 'PAY_DEBT') {
            this._payObligationForPlayer(senderSeat);
        } else if (data.action === 'TAKE_LOAN') {
            this._takeBankLoanForPlayer(senderSeat, Number(data.amount) || 2500);
        } else if (data.action === 'REPAY_LOAN') {
            this._repayBankLoanForPlayer(senderSeat, Number(data.amount) || 1000);
        } else if (data.action === 'DECLARE_BANKRUPT') {
            this._declareBankruptcyForPlayer(senderSeat);
        } else if (data.action === 'BUILD') {
            this._buildHouseForPlayer(senderSeat, data.sqId);
        } else if (data.action === 'END_TURN' && this.hasRolled && !this.isBusy && !this.pendingDebt) {
            this.advanceTurn();
        }
    }

    applyOnlineState(state) {
        if (!state) return;
        const prevPositions = (this.players || []).map(p => p.pos);
        this.players = state.players || this.players;
        if (Array.isArray(state.boardOwners)) {
            state.boardOwners.forEach((bo, i) => {
                if (this.board[i]) {
                    this.board[i].owner = bo.owner;
                    this.board[i].houses = bo.houses;
                }
            });
        }
        this.currentTurn = state.currentTurn;
        this.hasRolled = !!state.hasRolled;
        this.pendingDebt = state.pendingDebt || null;
        this.pendingTradeOffer = state.pendingTradeOffer || null;
        if (this.pendingTradeOffer && this.pendingTradeOffer.sellerIdx === (this.mySeat || 0) && this.pendingTradeOffer.id !== this._seenOfferId) {
            this._seenOfferId = this.pendingTradeOffer.id;
            this._showIncomingOfferModal(this.pendingTradeOffer);
        } else if (!this.pendingTradeOffer) {
            this.closeIncomingOfferModal();
        }
        this.gameOver = !!state.gameOver;
        const dEl = document.getElementById('mono-dice-display');
        if (dEl && state.diceHtml) dEl.innerHTML = state.diceHtml;

        if (this.app && this.app.renderer) {
            const moveMode = state.lastMoveMode || 'forward';
            this.players.forEach((p, idx) => {
                if (prevPositions[idx] !== undefined && prevPositions[idx] !== p.pos) {
                    this.app.renderer.animateMonopolyPawnMove(idx, prevPositions[idx], p.pos, null, moveMode);
                }
            });
        }
        this.render();
        this._startHumanTurnTimer(15);
    }
}

window.MonopolyGame = MonopolyGame;
