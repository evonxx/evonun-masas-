class OkeyAudio {
constructor() {
this.ctx = null;
this.muted = false;
this.musicMuted = false;
try {
this.muted = localStorage.getItem('mv_muted') === '1';
this.musicMuted = localStorage.getItem('mv_music_muted') === '1';
} catch (e) {}
this._musicWanted = false;
this._musicMasterGain = null;
this.initialized = false;
}
get isMuted() {
return this.muted;
}
get isMusicMuted() {
return this.musicMuted;
}
setMuted(value) {
this.muted = !!value;
try { localStorage.setItem('mv_muted', this.muted ? '1' : '0'); } catch (e) {}
if (this.muted) {
this._silenceMusicGain();
this._clearMusicTimer();
if (this.ctx && this.ctx.state === 'running') {
this.ctx.suspend().catch(() => {});
}
} else {
if (this.ctx && this.ctx.state === 'suspended') {
this.ctx.resume().catch(() => {});
}
if (this._musicWanted && !this.musicMuted) this.startMenuMusic();
}
return this.muted;
}
setMusicMuted(value) {
this.musicMuted = !!value;
try { localStorage.setItem('mv_music_muted', this.musicMuted ? '1' : '0'); } catch (e) {}
if (this.musicMuted) {
this._silenceMusicGain();
this._clearMusicTimer();
} else if (!this.muted && this._musicWanted) {
this.startMenuMusic();
}
return this.musicMuted;
}
toggleMusicMute() {
return this.setMusicMuted(!this.musicMuted);
}
_silenceMusicGain() {
if (this._musicMasterGain && this.ctx) {
try {
const now = this.ctx.currentTime;
this._musicMasterGain.gain.cancelScheduledValues(now);
this._musicMasterGain.gain.setValueAtTime(0, now);
this._musicMasterGain.disconnect();
} catch (e) {}
this._musicMasterGain = null;
}
}
_clearMusicTimer() {
if (this._menuMusicTimer) {
clearInterval(this._menuMusicTimer);
this._menuMusicTimer = null;
}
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
return this.setMuted(!this.muted);
}
playTileClack(volume = 0.6) {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const gain = this.ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(600 + Math.random() * 200, now);
osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);
gain.gain.setValueAtTime(volume * 0.8, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
const filter = this.ctx.createBiquadFilter();
filter.type = 'bandpass';
filter.frequency.value = 1800;
filter.Q.value = 3;
osc.connect(filter);
filter.connect(gain);
gain.connect(this.ctx.destination);
osc.start(now);
osc.stop(now + 0.06);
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
playTilePlace(volume = 0.6) {
this.playTileClack(volume);
}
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
playTileDiscard() {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
this.playTileClack(0.7);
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
playSortShuffle() {
if (this.muted) return;
let count = 0;
const interval = setInterval(() => {
this.playTileClack(0.3 + count * 0.05);
count++;
if (count >= 5) clearInterval(interval);
}, 40);
}
playTurnNotice() {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const gain = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(523.25, now);
osc.frequency.setValueAtTime(659.25, now + 0.09);
gain.gain.setValueAtTime(0.2, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
osc.connect(gain);
gain.connect(this.ctx.destination);
osc.start(now);
osc.stop(now + 0.25);
}
playWinFanfare() {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
const notes = [523.25, 659.25, 783.99, 1046.50];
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
playBotLaugh() {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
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
playItemInteractSound(itemId = 'cay') {
if (this.muted) return;
this.ensureContext();
if (!this.ctx) return;
const now = this.ctx.currentTime;
if (itemId === 'nargile') {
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
[0, 140, 280].forEach(delay => {
setTimeout(() => this.playTileClack(0.45), delay);
});
return;
}
if (itemId === 'gazoz') {
for (let i = 0; i < 5; i++) {
const t = now + i * 0.06;
const osc = this.ctx.createOscillator();
const gain = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(520 + i * 190, t);
osc.frequency.exponentialRampToValueAtTime(1100 + i * 160, t + 0.05);
gain.gain.setValueAtTime(0.11, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
osc.connect(gain);
gain.connect(this.ctx.destination);
osc.start(t);
osc.stop(t + 0.06);
}
return;
}
if (itemId === 'baklava' || itemId === 'lahmacun') {
[0, 110].forEach((delay, idx) => {
setTimeout(() => this.playTileClack(idx === 0 ? 0.38 : 0.28), delay);
});
return;
}
if (itemId === 'semaver') {
[2100, 2950, 3400].forEach((freq, idx) => {
const t = now + idx * 0.08;
const osc = this.ctx.createOscillator();
const gain = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(freq, t);
gain.gain.setValueAtTime(0.11, t);
gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
osc.connect(gain);
gain.connect(this.ctx.destination);
osc.start(t);
osc.stop(t + 0.25);
});
return;
}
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
startMenuMusic() {
this._musicWanted = true;
if (this.muted || this.musicMuted) return;
if (this._menuMusicTimer) return;
this.ensureContext();
if (!this.ctx) return;
if (!this._musicMasterGain) {
this._musicMasterGain = this.ctx.createGain();
this._musicMasterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
this._musicMasterGain.connect(this.ctx.destination);
}
this._menuMusicStep = 0;
const chords = [
[261.63, 329.63, 392.00, 493.88, 587.33],
[220.00, 261.63, 329.63, 392.00, 493.88],
[174.61, 220.00, 261.63, 329.63, 392.00],
[196.00, 246.94, 293.66, 349.23, 440.00]
];
const melody = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88];
const playBar = () => {
if (this.muted || this.musicMuted || !this.ctx || !this._musicMasterGain) return;
if (this.ctx.state === 'suspended') {
this.ctx.resume().catch(() => {});
return;
}
const now = this.ctx.currentTime;
const ch = chords[this._menuMusicStep % chords.length];
const outGain = this._musicMasterGain;
ch.forEach((freq, idx) => {
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = idx === 0 ? 'sine' : 'triangle';
osc.frequency.setValueAtTime(freq * 0.5, now);
g.gain.setValueAtTime(0.0001, now);
g.gain.linearRampToValueAtTime(idx === 0 ? 0.032 : 0.016, now + 0.45);
g.gain.exponentialRampToValueAtTime(0.0008, now + 2.55);
osc.connect(g);
g.connect(outGain);
osc.start(now);
osc.stop(now + 2.65);
});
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
g.connect(outGain);
osc.start(t);
osc.stop(t + 0.6);
}
this._menuMusicStep++;
};
playBar();
this._menuMusicTimer = setInterval(playBar, 2500);
}
stopMenuMusic() {
this._musicWanted = false;
this._silenceMusicGain();
this._clearMusicTimer();
}
}
window.OkeyAudio = OkeyAudio;