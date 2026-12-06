/**
 * MasaVerse 3D - Tekno Kart 3D (UNO Tarzı Kart Oyunu)
 * Mat kart tasarımları, yakınlaştırılmış masa kamerası, +2/+4 ceza biriktirme,
 * "TEK!" (UNO) dememe cezası (+2 kart), süre cezası ve 3 akıllı bot rakip.
 */

class UnoGame {
    constructor(app) {
        this.app = app;
        this.overlay = document.getElementById('uno-overlay');
        this.colors = ['red', 'blue', 'green', 'yellow'];
        this.colorLabels = { red: 'Kırmızı', blue: 'Mavi', green: 'Yeşil', yellow: 'Sarı', wild: 'Siyah' };

        this.deck = [];
        this.discardPile = [];
        this.players = [];
        this.currentTurn = 0;
        this.direction = 1; // 1: Saat yönü, -1: Ters
        this.activeColor = 'red';
        this.pendingPenalty = 0;
        this.gameOver = false;
        this.isBusy = false;
        this.calledUno = false;
        this.pendingWildCardIdx = null;
        this._turnTimer = null;
        this._turnSeconds = 20;

        this.bindUI();
    }

    bindUI() {
        const btnExit = document.getElementById('btn-uno-exit');
        const btnRestart = document.getElementById('btn-uno-restart');
        const btnDraw = document.getElementById('btn-uno-draw');
        const btnSayUno = document.getElementById('btn-uno-say-uno');
        const deckEl = document.getElementById('uno-draw-pile');

        if (btnExit) btnExit.addEventListener('click', () => this.close());
        const btnTauntToggle = document.getElementById('btn-uno-taunt-toggle');
        const tauntBarEl = document.getElementById('uno-taunt-bar');
        if (btnTauntToggle && tauntBarEl) {
            btnTauntToggle.addEventListener('click', () => tauntBarEl.classList.toggle('is-mobile-open'));
            tauntBarEl.querySelectorAll('[data-uno-taunt]').forEach(b => {
                b.addEventListener('click', () => tauntBarEl.classList.remove('is-mobile-open'));
            });
        }
        if (btnRestart) btnRestart.addEventListener('click', () => this.startNewMatch());
        if (btnDraw) btnDraw.addEventListener('click', () => this.humanDraw());
        if (deckEl) deckEl.addEventListener('click', () => this.humanDraw());

        if (btnSayUno) {
            btnSayUno.addEventListener('click', () => {
                if (this.gameOver) return;
                this.calledUno = true;
                btnSayUno.classList.add('uno-called');
                if (this.app && this.app.audio) this.app.audio.playTurnNotice();
                if (this.isOnline && this.mp && !this.mp.isHost()) {
                    this.mp.sendToHost({ type: 'UNO_ACTION', action: 'SAY_UNO' });
                }
                this.showTauntBubble(0, 'TEK! (UNO) 🔥');
                this.setLog('🔥 TEK! (UNO) dedin! Son kartın güvende.');
            });
        }

        // Yandan Laf Atma Butonları (+2 / +4 Ceza Anlarında ve Oyun Boyunca)
        document.querySelectorAll('[data-uno-taunt]').forEach(btn => {
            btn.addEventListener('click', () => {
                const txt = btn.getAttribute('data-uno-taunt');
                if (txt) this.sendHumanTaunt(txt);
            });
        });

        document.querySelectorAll('.uno-color-choice').forEach(btn => {
            btn.addEventListener('click', () => {
                const chosen = btn.getAttribute('data-color');
                const modal = document.getElementById('uno-color-modal');
                if (modal) modal.classList.add('hidden');
                if (this.pendingWildCardIdx !== null) {
                    const idx = this.pendingWildCardIdx;
                    this.pendingWildCardIdx = null;
                    this._executeHumanPlay(idx, chosen);
                }
            });
        });
    }

    sendHumanTaunt(text) {
        if (this.gameOver || !text) return;
        const now = Date.now();
        if (this._lastTauntAt && now - this._lastTauntAt < 700) return;
        this._lastTauntAt = now;

        if (this.isOnline && this.mp) {
            if (this.mp.isHost()) {
                this._broadcastOnlineTaunt(0, text);
            } else {
                this.mp.sendToHost({ type: 'UNO_ACTION', action: 'TAUNT', text });
                this.showTauntBubble(0, text);
                return;
            }
        }

        this.showTauntBubble(0, text);

        // Eğer masada ceza varsa veya sıra bir bottaysa bot komik karşılık verir!
        const targetSeat = this.currentTurn;
        if (targetSeat >= 1 && targetSeat <= 3 && this.players[targetSeat] && !this.players[targetSeat].isHuman) {
            const replies = this.pendingPenalty > 0
                ? ['Oof yaktın bizi! 😤', 'İnsaf be usta! 😩', 'Bunun intikamı acı olacak! 👀', 'Çekiyoruz bakalım... 😒']
                : ['Dur bakalım, son gülen iyi güler! 😏', 'Elimde sürprizler var! 😎', 'Bize sökmez komşu! 🔥'];
            const pick = replies[Math.floor(Math.random() * replies.length)];
            const sid = this._sessionId;
            if (this._replyTimer) clearTimeout(this._replyTimer);
            this._replyTimer = setTimeout(() => {
                this._replyTimer = null;
                if (this.isActive && !this.gameOver && sid === this._sessionId) this.showTauntBubble(targetSeat, pick, true);
            }, 650);
        }
    }

    showTauntBubble(seatIdx, text, isReply = false) {
        const el = document.getElementById(`uno-taunt-bubble-${seatIdx}`);
        const speaker = this.players[seatIdx] ? this.players[seatIdx].name : 'Oyuncu';
        if (el) {
            el.innerHTML = `<span class="utb-speaker">${speaker}:</span> <span class="utb-text">"${text}"</span>`;
            el.classList.remove('hidden', 'is-pop', 'is-reply');
            void el.offsetWidth;
            el.classList.add('is-pop');
            if (isReply) el.classList.add('is-reply');

            if (!this._bubbleTimers) this._bubbleTimers = {};
            clearTimeout(this._bubbleTimers[seatIdx]);
            this._bubbleTimers[seatIdx] = setTimeout(() => {
                el.classList.add('hidden');
            }, 3400);
        }
        if (seatIdx >= 1 && seatIdx <= 3 && this.app && this.app.renderer && this.app.renderer.mannequinManager) {
            const botObj = this.app.renderer.mannequinManager.bots && this.app.renderer.mannequinManager.bots[seatIdx];
            if (botObj && typeof botObj.animateThink === 'function') {
                botObj.animateThink();
                setTimeout(() => { if (botObj.stopThinking) botObj.stopThinking(); }, 900);
            }
        }
        if (this.app && this.app.audio) {
            this.app.audio.playTurnNotice();
        }
    }

    open(opts = {}) {
        if (!this.overlay) return;
        this.matchOpts = opts || {};
        this.overlay.classList.remove('hidden');
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('uno');
            this.app.renderer.updateMatchBots([
                { name: 'Efe', botStyle: { shirt: 0x2563eb, skin: 0xf1c27d } },
                { name: 'Selin', botStyle: { shirt: 0x16a34a, skin: 0xf5cba7 } },
                { name: 'Kaan', botStyle: { shirt: 0x9333ea, skin: 0xe0ac69 } }
            ]);
        }
        this.startNewMatch();

        const up = new URLSearchParams(window.location.search);
        if (up.has('tauntpreview')) {
            // Örnek birikmiş orta kartlar + ceza laf atma görünümü
            for (let k = 0; k < 5; k++) {
                const extra = this.drawFromDeckRaw();
                if (extra) {
                    this.discardPile.push(extra);
                    if (this.app && this.app.renderer) {
                        this.app.renderer.updateUno3DTopCard(extra, extra.color === 'wild' ? 'red' : extra.color, (k % 3) + 1);
                    }
                }
            }
            const plusCard = { id: 'preview_p4', color: 'wild', value: 'wild4', label: '+4', sub: 'SÜPER', type: 'wild' };
            this.discardPile.push(plusCard);
            this.activeColor = 'red';
            this.lastPlayedSeat = 0;
            this.pendingPenalty = 4;
            this.currentTurn = 1;
            this.stopTurnTimer();
            this.setLog('💥 Sen +4 attın (Kırmızı)! Efe +4 ceza kartı çekecek!');
            this.render();
            this.showTauntBubble(0, 'Al sana! Çek bakalım! 🔥');
            this.showTauntBubble(1, 'Oof yaktın bizi! 😤', true);
        }
    }

    close() {
        this._sessionId = (this._sessionId || 0) + 1;
        this.isActive = false;
        this.gameOver = true;
        this.isBusy = false;
        this.stopTurnTimer();
        if (this._botTimer) {
            clearTimeout(this._botTimer);
            this._botTimer = null;
        }
        if (this._tauntGlowTimer) {
            clearTimeout(this._tauntGlowTimer);
            this._tauntGlowTimer = null;
        }
        if (this._replyTimer) {
            clearTimeout(this._replyTimer);
            this._replyTimer = null;
        }
        if (this._bubbleTimers) {
            Object.values(this._bubbleTimers).forEach(t => clearTimeout(t));
            this._bubbleTimers = {};
        }
        if (this.app && this.app.renderer && typeof this.app.renderer.stopBotThink === 'function') {
            for (let i = 1; i <= 3; i++) this.app.renderer.stopBotThink(i);
        }
        const colorModal = document.getElementById('uno-color-modal');
        if (colorModal) colorModal.classList.add('hidden');
        if (this.overlay) this.overlay.classList.add('hidden');
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('okey');
        }
        if (this.app && this.app.openGameLobby) {
            this.app.openGameLobby('uno');
        } else if (this.app && this.app.showHub) {
            this.app.showHub();
        }
    }

    buildDeck() {
        const deck = [];
        let id = 1;
        for (const c of this.colors) {
            deck.push({ id: `u_${id++}`, color: c, value: '0', label: '0', type: 'num' });
            for (let copy = 0; copy < 2; copy++) {
                for (let n = 1; n <= 9; n++) {
                    deck.push({ id: `u_${id++}`, color: c, value: String(n), label: String(n), type: 'num' });
                }
                deck.push({ id: `u_${id++}`, color: c, value: 'skip', label: '⛔', sub: 'PAS', type: 'action' });
                deck.push({ id: `u_${id++}`, color: c, value: 'reverse', label: '🔄', sub: 'YÖN', type: 'action' });
                deck.push({ id: `u_${id++}`, color: c, value: 'draw2', label: '+2', sub: 'CEZA', type: 'action' });
            }
        }
        for (let w = 0; w < 4; w++) {
            deck.push({ id: `u_${id++}`, color: 'wild', value: 'wild', label: '🌈', sub: 'RENK', type: 'wild' });
            deck.push({ id: `u_${id++}`, color: 'wild', value: 'wild4', label: '+4', sub: 'SÜPER', type: 'wild' });
        }
        return this.shuffle(deck);
    }

    shuffle(arr) {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    drawFromDeckRaw() {
        if (this.deck.length === 0) {
            if (this.discardPile.length <= 1) return null;
            const top = this.discardPile.pop();
            this.deck = this.shuffle(this.discardPile);
            this.discardPile = [top];
        }
        return this.deck.pop();
    }

    startNewMatch() {
        this.stopTurnTimer();
        this.deck = this.buildDeck();
        this.discardPile = [];
        this._sessionId = (this._sessionId || 0) + 1;
        if (this._botTimer) { clearTimeout(this._botTimer); this._botTimer = null; }
        this.isActive = true;
        this.direction = 1;
        this.pendingPenalty = 0;
        this.gameOver = false;
        this.isBusy = false;
        this.calledUno = false;
        this.pendingWildCardIdx = null;

        const botNames = ['Efe', 'Selin', 'Kaan'];
        const myName = (this.app && this.app.profile && this.app.profile.data.name) || 'Sen';
        this.players = [
            { name: myName, isHuman: true, hand: [], avatar: '👑' },
            { name: botNames[0], isHuman: false, hand: [], avatar: '🕶️' },
            { name: botNames[1], isHuman: false, hand: [], avatar: '🎧' },
            { name: botNames[2], isHuman: false, hand: [], avatar: '🎩' }
        ];

        for (let r = 0; r < 7; r++) {
            for (let p = 0; p < 4; p++) {
                this.players[p].hand.push(this.drawFromDeckRaw());
            }
        }

        // İlk açık kart sayı kartı olsun
        let firstCard = this.drawFromDeckRaw();
        while (firstCard && firstCard.type !== 'num') {
            this.deck.unshift(firstCard);
            firstCard = this.drawFromDeckRaw();
        }
        this.discardPile.push(firstCard);
        this.activeColor = firstCard.color;
        this.currentTurn = 0;
        this.lastPlayedSeat = 0;

        if (this.app && this.app.renderer && typeof this.app.renderer.resetUno3DDiscardPile === 'function') {
            this.app.renderer.resetUno3DDiscardPile();
        }

        const winBox = document.getElementById('uno-win-banner');
        if (winBox) winBox.classList.add('hidden');
        const btnUno = document.getElementById('btn-uno-say-uno');
        if (btnUno) btnUno.classList.remove('uno-called');

        this.setLog(`Masa hazır! Başlangıç rengi: ${this.colorLabels[this.activeColor]}. Sıra sende!`);
        this.render();
        this.startTurnTimer();
    }

    canPlayCard(card) {
        if (!card || this.discardPile.length === 0) return false;
        const top = this.discardPile[this.discardPile.length - 1];

        // Ceza zinciri aktifken sadece +2 (aynı/üzeri) veya +4 atılabilir!
        if (this.pendingPenalty > 0) {
            if (top.value === 'draw2') {
                return card.value === 'draw2' || card.value === 'wild4';
            }
            if (top.value === 'wild4') {
                return card.value === 'wild4';
            }
        }

        if (card.color === 'wild') return true;
        if (card.color === this.activeColor) return true;
        if (card.value === top.value) return true;
        return false;
    }

    humanPlayCard(idx) {
        if (this.gameOver || this.isBusy || this.currentTurn !== 0) return;
        const card = this.players[0].hand[idx];
        if (!card) return;

        if (!this.canPlayCard(card)) {
            if (this.app && this.app.audio) this.app.audio.playError();
            if (this.pendingPenalty > 0) {
                this.setLog(`⚠️ Masada +${this.pendingPenalty} ceza var! +2 / +4 at ya da "Ceza Çek" butonuna bas.`);
            } else {
                this.setLog('⚠️ Bu kart rengi veya sayısıyla eşleşmiyor!');
            }
            return;
        }

        if (card.color === 'wild') {
            this.pendingWildCardIdx = idx;
            const modal = document.getElementById('uno-color-modal');
            if (modal) modal.classList.remove('hidden');
            return;
        }

        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'UNO_ACTION', action: 'PLAY', cardIdx: idx, chosenColor: card.color });
            return;
        }
        this._executePlayerPlay(0, idx, card.color);
    }

    _executeHumanPlay(idx, chosenColor) {
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'UNO_ACTION', action: 'PLAY', cardIdx: idx, chosenColor });
            return;
        }
        this._executePlayerPlay(0, idx, chosenColor);
    }

    _executePlayerPlay(actorIdx, idx, chosenColor) {
        this.stopTurnTimer();
        const p = this.players[actorIdx];
        if (!p) return;
        const card = p.hand.splice(idx, 1)[0];
        if (!card) return;
        this.discardPile.push(card);
        this.activeColor = chosenColor || card.color;
        this.lastPlayedSeat = actorIdx;

        if (this.app && this.app.audio) this.app.audio.playTilePlace();

        // Ceza kontrolü: 2 karttan 1 karta düşerken "TEK!" demediysen +2 CEZA!
        if (p.hand.length === 1 && !p.saidUno && !(actorIdx === 0 && this.calledUno)) {
            for (let k = 0; k < 2; k++) {
                const c = this.drawFromDeckRaw();
                if (c) p.hand.push(c);
            }
            if (this.app && this.app.audio) this.app.audio.playError();
            this.setLog(`🚨 CEZA! ${p.name} "TEK! (UNO)" demediği için +2 ceza kartı çekti!`);
        } else {
            p.saidUno = false;
            if (actorIdx === 0) {
                this.calledUno = false;
                const btnUno = document.getElementById('btn-uno-say-uno');
                if (btnUno) btnUno.classList.remove('uno-called');
            }
        }

        if (p.hand.length === 0) {
            this.finishMatch(actorIdx);
            return;
        }

        this.applyCardEffectAndAdvance(actorIdx, card);
    }

    humanDraw() {
        if (this.gameOver || this.isBusy || this.currentTurn !== 0) return;
        if (this.isOnline && this.mp && !this.mp.isHost()) {
            this.mp.sendToHost({ type: 'UNO_ACTION', action: 'DRAW' });
            return;
        }
        this._executePlayerDraw(0);
    }

    _executePlayerDraw(actorIdx) {
        this.stopTurnTimer();
        const p = this.players[actorIdx];
        if (!p) return;
        if (this.pendingPenalty > 0) {
            const cnt = this.pendingPenalty;
            for (let i = 0; i < cnt; i++) {
                const c = this.drawFromDeckRaw();
                if (c) p.hand.push(c);
            }
            this.pendingPenalty = 0;
            if (actorIdx === 0) this.calledUno = false;
            p.saidUno = false;
            if (this.app && this.app.audio) this.app.audio.playError();
            this.setLog(`💥 ${p.name} +${cnt} ceza kartı çekti! Sıra bir sonraki oyuncuda.`);
            this.advanceTurn(1);
            return;
        }

        const drawn = this.drawFromDeckRaw();
        if (drawn) {
            p.hand.push(drawn);
            if (actorIdx === 0) this.calledUno = false;
            p.saidUno = false;
            if (this.app && this.app.audio) this.app.audio.playTileDraw();
            this.setLog(actorIdx === 0
                ? `Desteden ${this.colorLabels[drawn.color]} ${drawn.label} çektin.`
                : `${p.name} desteden kart çekti.`);
        }
        this.advanceTurn(1);
    }

    applyCardEffectAndAdvance(actorIdx, card) {
        const actorName = this.players[actorIdx].name;
        let step = 1;

        if (card.value === 'reverse') {
            this.direction *= -1;
            this.setLog(`🔄 ${actorName} yönü değiştirdi!`);
        } else if (card.value === 'skip') {
            step = 2;
            const skippedIdx = ((actorIdx + this.direction) % 4 + 4) % 4;
            this.setLog(`⛔ ${actorName} pas attı! ${this.players[skippedIdx].name} tur atladı.`);
        } else if (card.value === 'draw2') {
            this.pendingPenalty += 2;
            this.setLog(`🔥 ${actorName} +2 attı! Masadaki toplam ceza: +${this.pendingPenalty} kart! Yandan laf çakabilirsin!`);
            this._triggerPlusCardTauntPrompt(actorIdx);
        } else if (card.value === 'wild4') {
            this.pendingPenalty += 4;
            this.setLog(`💥 ${actorName} +4 attı (${this.colorLabels[this.activeColor]})! Toplam ceza: +${this.pendingPenalty} kart! Yandan laf çakabilirsin!`);
            this._triggerPlusCardTauntPrompt(actorIdx);
        } else if (card.value === 'wild') {
            this.setLog(`🌈 ${actorName} rengi ${this.colorLabels[this.activeColor]} yaptı!`);
        } else {
            this.setLog(`${actorName}: ${this.colorLabels[this.activeColor]} ${card.label} oynadı.`);
        }

        this.advanceTurn(step);
    }

    _triggerPlusCardTauntPrompt(actorIdx) {
        if (actorIdx >= 1 && actorIdx <= 3 && this.players[actorIdx] && !this.players[actorIdx].isHuman) {
            const botTaunts = ['Al sana! 🔥', 'Çek bakalım! 😈', 'Afiyet olsun! 😎', 'Üstüne ekle bakalım! 💣'];
            const line = botTaunts[Math.floor(Math.random() * botTaunts.length)];
            this.showTauntBubble(actorIdx, line);
        }
        const tauntBar = document.getElementById('uno-taunt-bar');
        const tauntHdr = document.getElementById('uno-taunt-header');
        if (tauntBar) {
            tauntBar.classList.add('is-plus-active');
            if (tauntHdr) tauntHdr.innerText = actorIdx === 0 ? '🔥 CEZA ATTIN! LAF ÇAK:' : '💬 KARŞILIK VER:';
            clearTimeout(this._tauntGlowTimer);
            this._tauntGlowTimer = setTimeout(() => {
                tauntBar.classList.remove('is-plus-active');
                if (tauntHdr) tauntHdr.innerText = '💬 YANDAN LAF AT';
            }, 6000);
        }
    }

    advanceTurn(step = 1) {
        this.currentTurn = ((this.currentTurn + step * this.direction) % 4 + 4) % 4;
        this.render();
        if (this.isOnline && this.mp && this.mp.isHost()) {
            this.broadcastOnlineState();
        }

        if (!this.isActive || this.gameOver) return;
        const activeP = this.players[this.currentTurn];
        if (this.currentTurn === 0) {
            if (this.app && this.app.audio) this.app.audio.playTurnNotice();
            this.startTurnTimer();
        } else if (activeP && activeP.isHuman === false) {
            this.isBusy = true;
            if (this.app && this.app.renderer) {
                this.app.renderer.animateBotThink(this.currentTurn);
            }
            const sid = this._sessionId;
            const turnSeat = this.currentTurn;
            if (this._botTimer) clearTimeout(this._botTimer);
            this._botTimer = setTimeout(() => {
                this._botTimer = null;
                if (!this.isActive || this.gameOver || sid !== this._sessionId) return;
                this.runBotTurn(turnSeat);
            }, 2100);
        } else {
            // Online uzak insan oyuncunun hamlesi bekleniyor
            this.isBusy = false;
        }
    }

    runBotTurn(botIdx) {
        if (!this.isActive || this.gameOver || this.currentTurn !== botIdx) {
            this.isBusy = false;
            return;
        }
        if (this.app && this.app.renderer) {
            this.app.renderer.stopBotThink(botIdx);
            this.app.renderer.animateBotDiscard(botIdx);
        }
        const bot = this.players[botIdx];
        const playableIdx = bot.hand.findIndex(c => this.canPlayCard(c));

        if (playableIdx !== -1) {
            const card = bot.hand.splice(playableIdx, 1)[0];
            this.discardPile.push(card);
            this.lastPlayedSeat = botIdx;

            let chosenColor = card.color;
            if (card.color === 'wild') {
                const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
                bot.hand.forEach(c => { if (counts[c.color] !== undefined) counts[c.color]++; });
                chosenColor = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'red';
            }
            this.activeColor = chosenColor;
            if (this.app && this.app.audio) this.app.audio.playTilePlace();

            if (bot.hand.length === 1) {
                this.setLog(`⚡ ${bot.name}: "TEK! (UNO)" dedi!`);
            }

            if (bot.hand.length === 0) {
                this.isBusy = false;
                this.finishMatch(botIdx);
                return;
            }

            this.isBusy = false;
            this.applyCardEffectAndAdvance(botIdx, card);
            return;
        }

        // Oynayacak kartı yok
        if (this.pendingPenalty > 0) {
            const cnt = this.pendingPenalty;
            for (let i = 0; i < cnt; i++) {
                const c = this.drawFromDeckRaw();
                if (c) bot.hand.push(c);
            }
            this.pendingPenalty = 0;
            if (this.app && this.app.audio) this.app.audio.playTileDraw();
            this.setLog(`💥 ${bot.name} +${cnt} ceza kartı çekti!`);
        } else {
            const c = this.drawFromDeckRaw();
            if (c) bot.hand.push(c);
            if (this.app && this.app.audio) this.app.audio.playTileDraw();
            this.setLog(`${bot.name} yerden 1 kart çekti.`);
        }

        this.isBusy = false;
        this.advanceTurn(1);
    }

    startTurnTimer() {
        this.stopTurnTimer();
        if (this.gameOver || this.currentTurn !== 0) return;
        this._turnSeconds = 20;
        const el = document.getElementById('uno-turn-timer');
        if (el) el.innerText = `⏱️ ${this._turnSeconds}s`;

        this._turnTimer = setInterval(() => {
            if (this.gameOver || this.currentTurn !== 0) {
                this.stopTurnTimer();
                return;
            }
            this._turnSeconds--;
            if (el) el.innerText = `⏱️ ${Math.max(0, this._turnSeconds)}s`;
            if (this._turnSeconds <= 0) {
                this.stopTurnTimer();
                // Süre dolum cezası: +1 ekstra ceza + turu geçir
                const c = this.drawFromDeckRaw();
                if (c) this.players[0].hand.push(c);
                this.setLog('⏱️ Süre doldu! +1 zaman cezası kartı çektin.');
                this.humanDraw();
            }
        }, 1000);
    }

    stopTurnTimer() {
        if (this._turnTimer) {
            clearInterval(this._turnTimer);
            this._turnTimer = null;
        }
    }

    finishMatch(winnerIdx) {
        this.gameOver = true;
        this.stopTurnTimer();
        const winner = this.players[winnerIdx];
        const isHuman = (winnerIdx === 0);
        const opts = this.matchOpts || {};
        const winCoins = (opts.rewardChips && opts.rewardChips > 0) ? opts.rewardChips : 1500;
        const winXP = (opts.rewardXP && opts.rewardXP > 0) ? opts.rewardXP : 120;

        if (this.app && this.app.profile) {
            if (isHuman) {
                this.app.profile.addCoins(winCoins);
                this.app.profile.addXP(winXP);
                if (this.app.audio) this.app.audio.playWinFanfare();
            } else {
                this.app.profile.addXP(30);
                if (this.app.audio) this.app.audio.playError();
            }
            this.app.updateLobbyUI();
        }

        const winBox = document.getElementById('uno-win-banner');
        const winTitle = document.getElementById('uno-win-title');
        const winSub = document.getElementById('uno-win-sub');
        if (winTitle) winTitle.innerText = isHuman ? '🏆 Tebrikler, Tekno Kart Şampiyonusun!' : `😔 ${winner.name} Eli Bitirdi!`;
        if (winSub) winSub.innerText = isHuman ? `+${winCoins.toLocaleString()} Çip & +${winXP} XP kazandın!` : '+30 Katılım XP kazandın. Tekrar dene!';
        if (winBox) winBox.classList.remove('hidden');
        this.render();
    }

    setLog(msg) {
        const el = document.getElementById('uno-status-log');
        if (el) el.innerText = msg;
    }

    render() {
        // 1. Rakip kartları (Üst/Sol/Sağ rozetleri + 3D Karakterlerin Elindeki Kart Sayısı)
        const botHandCounts = [0, 0, 0];
        for (let i = 1; i <= 3; i++) {
            const p = this.players[i];
            const box = document.getElementById(`uno-bot-${i}`);
            if (!p) continue;
            botHandCounts[i - 1] = p.hand.length;
            if (!box) continue;
            box.classList.toggle('active-turn', this.currentTurn === i && !this.gameOver);
            const nameEl = box.querySelector('.uno-bot-name');
            const cntEl = box.querySelector('.uno-bot-count');
            const fanEl = box.querySelector('.uno-bot-fan');
            if (nameEl) nameEl.innerText = `${p.avatar} ${p.name}`;
            if (cntEl) cntEl.innerText = `${p.hand.length} Kart`;
            if (fanEl) {
                const show = Math.min(7, p.hand.length);
                fanEl.innerHTML = Array.from({ length: show }, () => `<span class="uno-mini-back"></span>`).join('');
            }
        }
        if (this.app && this.app.renderer && typeof this.app.renderer.syncUnoBotHandCounts === 'function') {
            this.app.renderer.syncUnoBotHandCounts(botHandCounts);
        }

        // 2. Kendi kağıtlarının üstündeki mini son kart göstergesi & 3D Masadaki Biriken Kart Yığını
        const top = this.discardPile[this.discardPile.length - 1];
        const topEl = document.getElementById('uno-top-card');
        if (top) {
            const displayColor = (top.color === 'wild') ? this.activeColor : top.color;
            if (topEl) {
                topEl.className = `uno-card uno-matte-${displayColor} uno-mini-top-indicator`;
                topEl.innerHTML = `
                    <span class="uno-oval"></span>
                    <span class="uno-center-val">${top.label}</span>
                `;
            }
            if (this.app && this.app.renderer && typeof this.app.renderer.updateUno3DTopCard === 'function') {
                this.app.renderer.updateUno3DTopCard(top, displayColor, this.lastPlayedSeat || 0);
            }
        }

        const dirEl = document.getElementById('uno-dir-badge');
        if (dirEl) dirEl.innerText = this.direction === 1 ? '↻ Saat Yönü' : '↺ Ters Yön';

        const colorDot = document.getElementById('uno-active-color-pill');
        if (colorDot) {
            colorDot.className = `uno-color-pill pill-${this.activeColor}`;
            colorDot.innerText = `Renk: ${this.colorLabels[this.activeColor]}`;
        }

        const penEl = document.getElementById('uno-penalty-pill');
        if (penEl) {
            penEl.classList.toggle('hidden', this.pendingPenalty === 0);
            penEl.innerText = `🔥 CEZA ZİNCİRİ: +${this.pendingPenalty} KART`;
        }

        const drawBtn = document.getElementById('btn-uno-draw');
        if (drawBtn) {
            const drawIcon = this.pendingPenalty > 0
                ? `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><path d="M14 2L17.2 8.8L24.5 6.5L19.8 12.8L26 17.5L18.4 18.2L19.5 25.5L14 20.2L8.5 25.5L9.6 18.2L2 17.5L8.2 12.8L3.5 6.5L10.8 8.8L14 2Z" fill="#fb923c" stroke="#7c2d12" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14" cy="14" r="4.5" fill="#fef08a"/></svg>`
                : `<svg class="gui-btn-svg" viewBox="0 0 28 28" fill="none"><rect x="4" y="5" width="13" height="18" rx="3" transform="rotate(-8 4 5)" fill="#1e293b" stroke="#facc15" stroke-width="1.6"/><rect x="10" y="4" width="13" height="18" rx="3" transform="rotate(6 10 4)" fill="#ef4444" stroke="#ffffff" stroke-width="1.7"/><ellipse cx="16.5" cy="13.5" rx="3.8" ry="5.5" transform="rotate(22 16.5 13.5)" fill="#fde047"/><circle cx="21.5" cy="21" r="5" fill="#10b981" stroke="#fff" stroke-width="1.4"/><path d="M21.5 18.5V23.5M19 21H24" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`;
            const drawLabel = this.pendingPenalty > 0 ? `+${this.pendingPenalty} Ceza Çek` : 'Kart Çek';
            drawBtn.innerHTML = `${drawIcon}<span>${drawLabel}</span>`;
            drawBtn.disabled = (this.currentTurn !== 0 || this.gameOver);
        }

        const sayUnoBtn = document.getElementById('btn-uno-say-uno');
        if (sayUnoBtn) {
            const p0 = this.players[0];
            sayUnoBtn.disabled = (this.gameOver || !p0 || p0.hand.length > 2);
        }

        // 3. Oyuncu eli (Mat kartlar — çok kartta dinamik bindirme ile hepsi ekrana sığar)
        const handEl = document.getElementById('uno-player-hand');
        if (handEl && this.players[0]) {
            handEl.innerHTML = '';
            const count = this.players[0].hand.length;
            let overlap = 0;
            let gap = 8;
            if (count >= 22) { overlap = -44; gap = 0; }
            else if (count >= 16) { overlap = -36; gap = 0; }
            else if (count >= 11) { overlap = -24; gap = 0; }
            handEl.style.setProperty('--uno-overlap', `${overlap}px`);
            handEl.style.gap = `${gap}px`;
            handEl.classList.toggle('is-crowded', count >= 11);

            this.players[0].hand.forEach((card, idx) => {
                const playable = (this.currentTurn === 0 && !this.gameOver && this.canPlayCard(card));
                const btn = document.createElement('button');
                btn.className = `uno-card uno-matte-${card.color} ${playable ? 'is-playable' : 'is-dimmed'}`;
                btn.style.zIndex = String(idx + 1);
                btn.innerHTML = `
                    <span class="uno-oval"></span>
                    <span class="uno-corner tl">${card.label}</span>
                    <span class="uno-center-val">${card.label}</span>
                    ${card.sub ? `<span class="uno-center-sub">${card.sub}</span>` : ''}
                    <span class="uno-corner br">${card.label}</span>
                `;
                btn.addEventListener('click', () => this.humanPlayCard(idx));
                handEl.appendChild(btn);
            });
        }
    }

    // ==========================================
    // ONLINE ÇOK OYUNCULU UNO
    // ==========================================

    startOnlineAsHost(mp) {
        this.isOnline = true;
        this.mp = mp;
        this.mySeat = 0;
        this.open({ mode: 'online', rewardChips: 1500, rewardXP: 120 });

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
                    gameType: 'uno',
                    seats: mp.seats,
                    selectedTableId: mp.selectedTableId || 'pratik',
                    unoState: this._buildStateForSeat(s)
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
        if (this.app && this.app.renderer) {
            this.app.renderer.setTableMode('uno');
        }
        if (data && data.unoState) {
            this.applyOnlineState(data.unoState);
        }
    }

    _buildStateForSeat(targetSeat) {
        const rotatedPlayers = [];
        for (let offset = 0; offset < 4; offset++) {
            const gIdx = (targetSeat + offset) % 4;
            const p = this.players[gIdx];
            rotatedPlayers.push({
                id: offset,
                name: p.name,
                avatar: p.avatar,
                isHuman: p.isHuman,
                count: p.hand.length,
                hand: offset === 0 ? p.hand : []
            });
        }
        const top = this.discardPile[this.discardPile.length - 1] || null;
        const localTurn = ((this.currentTurn - targetSeat) % 4 + 4) % 4;
        const logEl = document.getElementById('uno-status-log');
        const localPlayedSeat = ((this.lastPlayedSeat - targetSeat) % 4 + 4) % 4;
        let localTaunt = null;
        if (this._lastOnlineTaunt) {
            localTaunt = {
                id: this._lastOnlineTaunt.id,
                seat: ((this._lastOnlineTaunt.seat - targetSeat) % 4 + 4) % 4,
                text: this._lastOnlineTaunt.text
            };
        }
        return {
            players: rotatedPlayers,
            topCard: top,
            activeColor: this.activeColor,
            direction: this.direction,
            pendingPenalty: this.pendingPenalty,
            currentTurn: localTurn,
            lastPlayedSeat: localPlayedSeat,
            lastTaunt: localTaunt,
            gameOver: this.gameOver,
            logText: logEl ? logEl.innerText : ''
        };
    }

    broadcastOnlineState() {
        if (!this.isOnline || !this.mp || !this.mp.isHost()) return;
        for (let s = 1; s <= 3; s++) {
            if (this.mp.seats[s] && !this.mp.seats[s].isBot) {
                this.mp.sendToSeat(s, { type: 'UNO_SYNC', state: this._buildStateForSeat(s) });
            }
        }
    }

    _broadcastOnlineTaunt(senderSeat, text) {
        if (!this.isOnline || !this.mp || !this.mp.isHost()) return;
        this._lastOnlineTaunt = { id: Date.now() + Math.random(), seat: senderSeat, text: String(text).slice(0, 60) };
        this.broadcastOnlineState();
    }

    handleOnlineAction(senderSeat, data) {
        if (!this.isOnline || !this.mp || !this.mp.isHost() || this.gameOver) return;
        if (data.action === 'TAUNT' && data.text) {
            const clean = String(data.text).slice(0, 60);
            this.showTauntBubble(senderSeat, clean);
            this._broadcastOnlineTaunt(senderSeat, clean);
            return;
        }
        if (data.action === 'SAY_UNO') {
            if (this.players[senderSeat]) {
                this.players[senderSeat].saidUno = true;
                this.showTauntBubble(senderSeat, 'TEK! (UNO) 🔥');
                this.setLog(`🔥 ${this.players[senderSeat].name} TEK! (UNO) dedi!`);
                this.broadcastOnlineState();
            }
            return;
        }
        if (this.currentTurn !== senderSeat) return;
        if (data.action === 'PLAY') {
            this._executePlayerPlay(senderSeat, data.cardIdx, data.chosenColor);
        } else if (data.action === 'DRAW') {
            this._executePlayerDraw(senderSeat);
        }
    }

    applyOnlineState(state) {
        if (!state) return;
        this.players = state.players.map(p => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            isHuman: p.isHuman,
            hand: p.hand && p.hand.length ? p.hand : new Array(p.count || 0).fill({ id: 'hidden', color: 'back', label: '' })
        }));
        if (state.topCard) this.discardPile = [state.topCard];
        this.activeColor = state.activeColor || 'red';
        this.direction = state.direction || 1;
        this.pendingPenalty = state.pendingPenalty || 0;
        this.currentTurn = state.currentTurn;
        this.lastPlayedSeat = state.lastPlayedSeat || 0;
        this.gameOver = !!state.gameOver;
        this.isBusy = false;
        if (state.logText) this.setLog(state.logText);
        if (state.lastTaunt && state.lastTaunt.id !== this._seenTauntId) {
            this._seenTauntId = state.lastTaunt.id;
            this.showTauntBubble(state.lastTaunt.seat, state.lastTaunt.text);
        }
        if (this.app && this.app.renderer) {
            this.app.renderer.updateMatchBots([
                { name: this.players[1].name, botStyle: { shirt: 0x2563eb, skin: 0xf1c27d } },
                { name: this.players[2].name, botStyle: { shirt: 0x16a34a, skin: 0xf5cba7 } },
                { name: this.players[3].name, botStyle: { shirt: 0x9333ea, skin: 0xe0ac69 } }
            ]);
        }
        this.render();
    }
}

window.UnoGame = UnoGame;
