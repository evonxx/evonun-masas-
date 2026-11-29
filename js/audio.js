/**
 * Okey 3D - Web Audio API Sound Synthesizer
 * Gerçekçi taş sesi, masa vuruşu, zar/çekiş ve zafer sesleri üretir.
 */
class OkeyAudio {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.initialized = true;
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    ensureContext() {
        if (!this.initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }

    // Taşın ıstakaya veya masaya oturma sesi (kemik/tahta tıkırtısı)
    playTileClack(volume = 0.6) {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Kısa, sert klik frekansı
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600 + Math.random() * 200, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);

        gain.gain.setValueAtTime(volume * 0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        // Gürültü filtresi (kemik/ahşap dokusu için)
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1800;
        filter.Q.value = 3;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.06);

        // İkincil hafif rezonans
        setTimeout(() => {
            if (this.muted || !this.ctx) return;
            const now2 = this.ctx.currentTime;
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(320, now2);
            gain2.gain.setValueAtTime(volume * 0.2, now2);
            gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.03);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start(now2);
            osc2.stop(now2 + 0.03);
        }, 15);
    }

    // Eşyayı masaya koyma / donatma sesi (tok ve net masa tıkırtısı)
    playTilePlace(volume = 0.6) {
        this.playTileClack(volume);
    }

    // Seviye atlama / ödül açılma tebrik melodisi (parıltılı zafer arpeji)
    playLevelUpFanfare() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                if (this.muted || !this.ctx) return;
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.25, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.4);
            }, idx * 75);
        });
    }

    // Taş çekme sesi (kayma ve hafif esinti)
    playTileDraw() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);

        setTimeout(() => this.playTileClack(0.4), 70);
    }

    // Taş atma sesi (masaya bırakma sesi)
    playTileDiscard() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        this.playTileClack(0.7);

        // Tok masa darbesi
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.09);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    // Seri/Çift dizme sesi (ardışık şıkırtı)
    playSortShuffle() {
        if (this.muted) return;
        let count = 0;
        const interval = setInterval(() => {
            this.playTileClack(0.3 + count * 0.05);
            count++;
            if (count >= 5) clearInterval(interval);
        }, 40);
    }

    // Sıra oyuncuya geldiğinde uyarı sesi
    playTurnNotice() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.09); // E5

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Kazanma / Bitiş zafer melodisi
    playWinFanfare() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(0.3, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 0.45);
            }, idx * 110);
        });
    }

    // Hata / Geçersiz hamle sesi
    playError() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(120, now + 0.15);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.2);
    }

    // Botların kahkaha atma sesi (Okey yere atıldığında veya komik hamlelerde "ha-ha-ha-ha!")
    playBotLaugh() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        // 4 ardışık staccato hece: Ha - Ha - Ha - Ha!
        const pitches = [420, 480, 440, 390];
        pitches.forEach((freq, idx) => {
            setTimeout(() => {
                if (this.muted || !this.ctx) return;
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, now);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.75, now + 0.12);

                const filter = this.ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.value = 1200;
                filter.Q.value = 2.0;

                gain.gain.setValueAtTime(0.22, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

                osc.connect(filter);
                filter.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 0.15);
            }, idx * 130);
        });
    }

    // Botların şaşırma / nefes alma sesi ("Ooo!", "Vay!")
    playGasp() {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Masadaki 3D İkram Etkileşim Sesleri (Çay kaşığı şıngırtısı + yudum, nargile fokurtusu, tesbih şıkırtısı vb.)
    playItemInteractSound(itemId = 'cay') {
        if (this.muted) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;

        if (itemId === 'nargile') {
            // Nargile su fokurtusu (6 ardışık su baloncuğu sesi)
            for (let i = 0; i < 6; i++) {
                const t = now + i * 0.085;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                const baseF = 150 + (i % 3) * 45;
                osc.frequency.setValueAtTime(baseF, t);
                osc.frequency.exponentialRampToValueAtTime(baseF * 2.1, t + 0.065);
                gain.gain.setValueAtTime(0.18, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.08);
            }
            return;
        }

        if (itemId === 'tesbih') {
            // Kehribar tesbih çekme şıkırtısı (3 ardışık taş sesi)
            [0, 140, 280].forEach(delay => {
                setTimeout(() => this.playTileClack(0.45), delay);
            });
            return;
        }

        // Çay / Kahve / Oralet / Gazoz: İnce cam/porselen kaşık şıngırtısı + yudumlama sesi
        [2480, 3320].forEach((freq, idx) => {
            const t = now + idx * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.14, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.24);
        });

        // Yumuşak yudum / nefes efekti (0.28sn sonra)
        setTimeout(() => {
            if (this.muted || !this.ctx) return;
            const t2 = this.ctx.currentTime;
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(260, t2);
            osc2.frequency.exponentialRampToValueAtTime(420, t2 + 0.22);
            gain2.gain.setValueAtTime(0.12, t2);
            gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.25);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start(t2);
            osc2.stop(t2 + 0.26);
        }, 280);
    }

    // ==========================================
    // VIP KULÜP MENÜ MÜZİĞİ (YUMUŞAK LOUNGE SENTEZİ)
    // ==========================================

    startMenuMusic() {
        if (this._menuMusicTimer) return;
        this.ensureContext();
        if (!this.ctx) return;
        this._menuMusicStep = 0;

        // Sıcak caz/lounge akor yürüyüşü (Cmaj9 -> Am9 -> Fmaj7 -> G13)
        const chords = [
            [261.63, 329.63, 392.00, 493.88, 587.33],
            [220.00, 261.63, 329.63, 392.00, 493.88],
            [174.61, 220.00, 261.63, 329.63, 392.00],
            [196.00, 246.94, 293.66, 349.23, 440.00]
        ];
        const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88];

        const playBar = () => {
            if (this.muted || !this.ctx) return;
            if (this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
                return;
            }
            const now = this.ctx.currentTime;
            const ch = chords[this._menuMusicStep % chords.length];

            // Yumuşak pad akoru
            ch.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = idx === 0 ? 'sine' : 'triangle';
                osc.frequency.setValueAtTime(freq * 0.5, now);
                g.gain.setValueAtTime(0.0001, now);
                g.gain.linearRampToValueAtTime(idx === 0 ? 0.032 : 0.016, now + 0.45);
                g.gain.exponentialRampToValueAtTime(0.0008, now + 2.55);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 2.65);
            });

            // İnce Rhodes / Piyano arpej notaları
            for (let b = 0; b < 4; b++) {
                const t = now + b * 0.62;
                const noteFreq = melody[(this._menuMusicStep * 2 + b) % melody.length];
                const osc = this.ctx.createOscillator();
                const g = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(noteFreq, t);
                g.gain.setValueAtTime(0.0001, t);
                g.gain.linearRampToValueAtTime(0.022, t + 0.04);
                g.gain.exponentialRampToValueAtTime(0.0006, t + 0.55);
                osc.connect(g);
                g.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.6);
            }

            this._menuMusicStep++;
        };

        playBar();
        this._menuMusicTimer = setInterval(playBar, 2500);
    }

    stopMenuMusic() {
        if (this._menuMusicTimer) {
            clearInterval(this._menuMusicTimer);
            this._menuMusicTimer = null;
        }
    }
}

window.OkeyAudio = OkeyAudio;
