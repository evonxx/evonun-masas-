/**
 * Okey 3D - Bulut Röleli (Cloud WSS Relay) Online Çok Oyunculu & Canlı Senkronizasyon Yöneticisi
 * CGNAT, Symmetric NAT, Güvenlik Duvarı ve VPN (SplitWire / WireSock / WARP / Fortinet) engellerine
 * %100 takılmayan çift yönlü şifreli WebSocket (TLS WSS) altyapısı.
 * - Her oyuncunun kurduğu odaya herkes sorunsuz katılabilir.
 * - Onur Köşesi (Alkış) sayacı tüm oyuncular arasında canlı ve kalıcı (retained) senkronize edilir.
 * - Admin Canlı Radar ve uzaktan çip gönderimi kesintisiz çalışır.
 */

class OkeyMultiplayer {
    constructor(game) {
        this.game = game;
        this.NS = 'okey3d_fyy_v22';
        this.clientId = 'ok_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
        this.mqttClient = null;
        this.brokerIdx = 0;
        this.brokers = [
            'wss://broker.emqx.io:8084/mqtt',
            'wss://broker.hivemq.com:8884/mqtt'
        ];

        this.mode = null; // 'host' | 'client' | null
        this.roomCode = null;
        this.mySeat = 0; // Global koltuk (0: Host, 1..3: Katılanlar)
        this.myName = localStorage.getItem('okey3d_online_name') || 'Oyuncu';

        // Host tarafı bağlantıları (game.js uyumluluğu için seatIdx -> sanal bağlantı nesnesi)
        this.connections = {};
        this.seats = [null, null, null, null];
        this.scores = [0, 0, 0, 0];
        this.roundNumber = 1;
        this.turnTimeLimit = 35;
        this.selectedTableId = 'pratik';
        this.roomOkeyVariant = 'classic';

        // Client tarafı durum ve ping
        this.hostConn = null;
        this.inMatch = false;
        this.myPingMs = 0;
        this._pingInterval = null;
        this._joinTimeout = null;
        this._subscribedRoomTopics = [];

        // Event callbackleri (UI güncellemesi için)
        this.onStatusChange = null;
        this.onRoomUpdate = null;
        this.onChatMessage = null;
        this.onPingUpdate = null;
        this.onApplauseUpdate = null;

        // Global Canlı Alkış Sayacı (Varsayılan yerel değer, buluttan gelen yüksek değerle anında eşitlenir)
        const savedLocalApplause = parseInt(localStorage.getItem('okey3d_honor_applause') || '1', 10);
        this.globalApplauseCount = Math.max(1, savedLocalApplause);
        this._receivedCloudApplause = false;

        // Admin Canlı Radar & Oyuncu Varlık (Presence) Sistemi
        this.radarClients = {}; // clientId -> { peerId, conn, name, coins, level, status, roomCode, lastSeen }
        this.radarStatus = 'Bağlanıyor...';
        this._beaconInterval = null;

        // Arka planda Bulut WSS bağlantısını hemen başlat
        this._ensureCloudClient();
    }

    isOnline() {
        return this.mode === 'host' || this.mode === 'client';
    }

    isHost() {
        return this.mode === 'host';
    }

    isClient() {
        return this.mode === 'client';
    }

    setPlayerName(name) {
        const clean = (name || '').trim().slice(0, 18) || 'Oyuncu';
        this.myName = clean;
        localStorage.setItem('okey3d_online_name', clean);
        this._publishPresenceNow();
    }

    generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 4; i++) {
            code += chars[Math.floor(Math.random() * chars.length)];
        }
        return code;
    }

    // ==========================================
    // BULUT WSS MOTORU (CGNAT & VPN GEÇİŞLİ)
    // ==========================================

    _ensureCloudClient(onReadyCallback = null) {
        if (typeof mqtt === 'undefined') {
            if (onReadyCallback) {
                setTimeout(() => this._ensureCloudClient(onReadyCallback), 400);
            }
            return;
        }

        if (this.mqttClient && this.mqttClient.connected) {
            if (onReadyCallback) onReadyCallback();
            return;
        }

        if (this.mqttClient) {
            if (onReadyCallback) {
                this.mqttClient.once('connect', () => onReadyCallback());
            }
            return;
        }

        this._connectBroker(0, onReadyCallback);
    }

    _connectBroker(idx, onReadyCallback = null) {
        this.brokerIdx = idx % this.brokers.length;
        const url = this.brokers[this.brokerIdx];

        try {
            this.mqttClient = mqtt.connect(url, {
                clientId: this.clientId,
                clean: true,
                connectTimeout: 6000,
                reconnectPeriod: 2500,
                keepalive: 30,
                will: {
                    topic: `${this.NS}/radar/presence`,
                    payload: JSON.stringify({ type: 'OFFLINE', peerId: this.clientId }),
                    qos: 0,
                    retain: false
                }
            });
        } catch (err) {
            this.radarStatus = 'Bağlantı Hatası';
            return;
        }

        let switchedFallback = false;
        const connWatchdog = setTimeout(() => {
            if (this.mqttClient && !this.mqttClient.connected && !switchedFallback && this.brokers.length > 1) {
                switchedFallback = true;
                try { this.mqttClient.end(true); } catch (e) {}
                this.mqttClient = null;
                this._connectBroker(this.brokerIdx + 1, onReadyCallback);
            }
        }, 6500);

        this.mqttClient.on('connect', () => {
            clearTimeout(connWatchdog);
            this.radarStatus = '🟢 Bulut Radar Aktif';

            // 1) Canlı Onur / Alkış sayacı aboneliği (Retained)
            this.mqttClient.subscribe(`${this.NS}/global/honor_applause`, { qos: 1 });

            // 2) Kişisel Admin Komut ve Genel Duyuru abonelikleri
            this.mqttClient.subscribe(`${this.NS}/radar/cmd/${this.clientId}`, { qos: 1 });
            this.mqttClient.subscribe(`${this.NS}/radar/announce`, { qos: 0 });

            // 3) Admin sürümündeyse tüm oyuncuların radar varlığını dinle
            if (!window.__OKEY_PLAYER_BUILD__) {
                this.mqttClient.subscribe(`${this.NS}/radar/presence`, { qos: 0 });
            }

            // 4) Aktif bir oda varsa oda kanallarını yeniden abone et
            this._resubscribeActiveRoom();

            // 5) Bulutta henüz alkış kaydı yoksa veya Admin'in yerel sayacı daha yüksekse buluta yaz
            setTimeout(() => {
                if (!this._receivedCloudApplause && this.globalApplauseCount > 1) {
                    this._publishApplauseToCloud(this.globalApplauseCount);
                }
            }, 1400);

            this._publishPresenceNow();
            if (this.game && this.game.refreshAdminLiveStats) {
                this.game.refreshAdminLiveStats();
            }

            if (onReadyCallback) {
                const cb = onReadyCallback;
                onReadyCallback = null;
                cb();
            }
        });

        this.mqttClient.on('message', (topic, rawBuf) => {
            let data = null;
            try {
                const str = rawBuf.toString();
                if (!str) return;
                data = JSON.parse(str);
            } catch (e) {
                return;
            }
            if (!data) return;
            this._routeMqttMessage(topic, data);
        });

        this.mqttClient.on('offline', () => {
            this.radarStatus = 'Yeniden Bağlanıyor...';
        });

        this.mqttClient.on('error', () => {});
    }

    _publish(topic, payload, opts = { qos: 0, retain: false }) {
        if (!this.mqttClient || !this.mqttClient.connected) return false;
        try {
            const msg = typeof payload === 'string' ? payload : JSON.stringify(payload);
            this.mqttClient.publish(topic, msg, opts);
            return true;
        } catch (e) {
            return false;
        }
    }

    _subscribeRoomTopic(topic, qos = 1) {
        if (!this._subscribedRoomTopics.includes(topic)) {
            this._subscribedRoomTopics.push(topic);
        }
        if (this.mqttClient && this.mqttClient.connected) {
            this.mqttClient.subscribe(topic, { qos });
        }
    }

    _clearRoomSubscriptions() {
        if (this.mqttClient && this.mqttClient.connected && this._subscribedRoomTopics.length > 0) {
            try {
                this.mqttClient.unsubscribe(this._subscribedRoomTopics);
            } catch (e) {}
        }
        this._subscribedRoomTopics = [];
    }

    _resubscribeActiveRoom() {
        if (!this.mqttClient || !this.mqttClient.connected) return;
        this._subscribedRoomTopics.forEach(t => {
            try { this.mqttClient.subscribe(t, { qos: 1 }); } catch (e) {}
        });
    }

    _routeMqttMessage(topic, data) {
        // A) Canlı Global Alkış Sayacı
        if (topic === `${this.NS}/global/honor_applause`) {
            this._receivedCloudApplause = true;
            const cloudCount = parseInt(data.count, 10) || 1;
            if (cloudCount > this.globalApplauseCount) {
                this.globalApplauseCount = cloudCount;
                localStorage.setItem('okey3d_honor_applause', String(cloudCount));
                if (this.onApplauseUpdate) this.onApplauseUpdate(cloudCount, data.by);
            } else if (!window.__OKEY_PLAYER_BUILD__ && this.globalApplauseCount > cloudCount) {
                // Admin bilgisayarındaki mevcut yüksek sayıyı (örn: 12) buluta eşitle
                this._publishApplauseToCloud(this.globalApplauseCount);
            } else if (this.onApplauseUpdate) {
                this.onApplauseUpdate(this.globalApplauseCount, null);
            }
            return;
        }

        // B) Kişisel Admin Komutu (Uzaktan Çip Gönderimi)
        if (topic === `${this.NS}/radar/cmd/${this.clientId}`) {
            if (data.type === 'ADMIN_GRANT_COINS') {
                this._applyIncomingCoinGrant(data.amount, data.fromAdmin);
                this._publishPresenceNow();
            }
            return;
        }

        // C) Genel Admin Duyurusu
        if (topic === `${this.NS}/radar/announce`) {
            if (data.senderId !== this.clientId && data.message && this.game) {
                this.game.notify(`📢 [ADMİN]: ${data.message}`, 'warning');
            }
            return;
        }

        // D) Admin Canlı Radar Varlık Bildirimi
        if (topic === `${this.NS}/radar/presence`) {
            if (data.peerId === this.clientId) return;
            if (data.type === 'OFFLINE') {
                delete this.radarClients[data.peerId];
                if (this.game && this.game.refreshAdminLiveStats) this.game.refreshAdminLiveStats();
                return;
            }
            if (data.type === 'PRESENCE') {
                const cid = data.peerId;
                this.radarClients[cid] = {
                    peerId: cid,
                    conn: {
                        open: true,
                        send: (cmdPayload) => this._publish(`${this.NS}/radar/cmd/${cid}`, cmdPayload, { qos: 1, retain: false })
                    },
                    name: (data.name || 'Oyuncu').trim().slice(0, 24),
                    coins: Number(data.coins) || 0,
                    level: Number(data.level) || 1,
                    status: data.status || 'Lobide',
                    roomCode: data.roomCode || '',
                    lastSeen: Date.now()
                };
                if (this.game && this.game.refreshAdminLiveStats) this.game.refreshAdminLiveStats();
            }
            return;
        }

        // E) Oda İçi Mesajlar (Host ve Client)
        if (!this.roomCode) return;
        const toHostTopic = `${this.NS}/room/${this.roomCode}/to_host`;
        const broadcastTopic = `${this.NS}/room/${this.roomCode}/broadcast`;
        const myDirectTopic = `${this.NS}/room/${this.roomCode}/client/${this.clientId}`;

        if (this.isHost() && topic === toHostTopic) {
            this._handleHostIncomingPacket(data);
        } else if (this.isClient() && (topic === broadcastTopic || topic === myDirectTopic)) {
            this._handleHostMessage(data);
        }
    }

    // ==========================================
    // CANLI GLOBAL ALKIŞ SAYACI API
    // ==========================================

    _publishApplauseToCloud(countVal) {
        this._publish(`${this.NS}/global/honor_applause`, {
            count: countVal,
            by: this.myName || 'Oyuncu',
            ts: Date.now()
        }, { qos: 1, retain: true });
    }

    incrementGlobalApplause() {
        this.globalApplauseCount = (this.globalApplauseCount || 1) + 1;
        localStorage.setItem('okey3d_honor_applause', String(this.globalApplauseCount));
        this._publishApplauseToCloud(this.globalApplauseCount);
        if (this.onApplauseUpdate) this.onApplauseUpdate(this.globalApplauseCount, this.myName);
        return this.globalApplauseCount;
    }

    // ==========================================
    // ODA KUR (HOST) — %100 HER AĞDAN ERİŞİLEBİLİR
    // ==========================================

    createRoom(playerName) {
        this.disconnect(true);
        this.setPlayerName(playerName);

        this.mode = 'host';
        this.mySeat = 0;
        this.inMatch = false;
        this.scores = [0, 0, 0, 0];
        this.roundNumber = 1;
        this.roomCode = this.generateRoomCode();

        this._emitStatus('Bulut sunucusu üzerinden oda açılıyor...', 'info');

        this._ensureCloudClient(() => {
            if (this.mode !== 'host') return;
            const toHostTopic = `${this.NS}/room/${this.roomCode}/to_host`;
            this._subscribeRoomTopic(toHostTopic, 1);

            this.seats = [
                { seat: 0, name: this.myName, isBot: false, peerId: this.clientId, archetypeIdx: 0, ready: true, ping: 1, connectedAt: Date.now() },
                null,
                null,
                null
            ];

            this._startPingLoop();
            this._publishPresenceNow();
            this._emitStatus(`Oda hazır! Arkadaşına bu kodu ver: ${this.roomCode}`, 'success');
            this._emitRoomUpdate();

            if (this.game && this.game.steam) {
                this.game.steam.unlockAchievement('SOCIAL_HOST');
                this.game.steam.setRichPresence(`Online Oda: ${this.roomCode}`, 1, 4);
            }
        });
    }

    _startPingLoop() {
        if (this._pingInterval) clearInterval(this._pingInterval);
        this._pingInterval = setInterval(() => {
            if (!this.isOnline()) return;
            if (this.isHost()) {
                const now = Date.now();
                // 22 saniyedir cevap vermeyen kopmuş istemcileri temizle
                for (const k of Object.keys(this.connections)) {
                    const seatIdx = parseInt(k, 10);
                    const conn = this.connections[seatIdx];
                    if (conn && (now - (conn.lastSeen || now)) > 22000) {
                        this._handleClientSeatLeft(seatIdx);
                    }
                }
                this.broadcastAll({ type: 'PING', ts: now, scores: this.scores, seats: this.seats });
                if (this.onPingUpdate) this.onPingUpdate(8);
            }
        }, 2500);
    }

    _handleHostIncomingPacket(data) {
        if (!data || !data.type || !data.senderId) return;
        const senderId = data.senderId;

        if (data.type === 'JOIN') {
            const directTopic = `${this.NS}/room/${this.roomCode}/client/${senderId}`;

            // Aynı istemci zaten koltuktaysa tekrar JOINED gönder (idempotent)
            const existingSeat = this._findSeatByClientId(senderId);
            if (existingSeat !== -1) {
                this._publish(directTopic, {
                    type: 'JOINED',
                    seat: existingSeat,
                    roomCode: this.roomCode,
                    seats: this.seats,
                    scores: this.scores,
                    turnTimeLimit: this.turnTimeLimit,
                    selectedTableId: this.selectedTableId
                }, { qos: 1, retain: false });
                return;
            }

            if (this.inMatch) {
                this._publish(directTopic, { type: 'ERROR', message: 'Bu masada oyun zaten başlamış!' }, { qos: 1, retain: false });
                return;
            }

            const emptySeat = this.seats.findIndex((s, idx) => idx > 0 && s === null);
            if (emptySeat === -1) {
                this._publish(directTopic, { type: 'ERROR', message: 'Oda dolu (4/4 oyuncu)!' }, { qos: 1, retain: false });
                return;
            }

            const cleanName = (data.name || 'Arkadaş').trim().slice(0, 18) || `Oyuncu ${emptySeat + 1}`;
            this.connections[emptySeat] = {
                clientId: senderId,
                open: true,
                lastSeen: Date.now(),
                send: (payload) => this.sendToSeat(emptySeat, payload),
                close: () => {}
            };

            this.seats[emptySeat] = {
                seat: emptySeat,
                name: cleanName,
                isBot: false,
                peerId: senderId,
                archetypeIdx: emptySeat,
                ready: true,
                ping: 18,
                connectedAt: Date.now()
            };

            this.sendToSeat(emptySeat, {
                type: 'JOINED',
                seat: emptySeat,
                roomCode: this.roomCode,
                seats: this.seats,
                scores: this.scores,
                turnTimeLimit: this.turnTimeLimit,
                selectedTableId: this.selectedTableId,
                gameType: this.roomGameType || 'okey'
            });

            this._broadcastRoomState();
            this._emitRoomUpdate();
            this._broadcastChat('Sistem', `${cleanName} masaya oturdu!`, -1);
            if (this.game && this.game.refreshAdminLiveStats) {
                this.game.refreshAdminLiveStats();
            }
            return;
        }

        const senderSeat = this._findSeatByClientId(senderId);
        if (senderSeat === -1) return;

        if (this.connections[senderSeat]) {
            this.connections[senderSeat].lastSeen = Date.now();
        }

        if (data.type === 'CLIENT_LEAVE') {
            this._handleClientSeatLeft(senderSeat);
            return;
        }

        if (data.type === 'PONG') {
            const rtt = Math.max(5, Date.now() - (data.ts || Date.now()));
            if (this.seats[senderSeat]) {
                this.seats[senderSeat].ping = rtt;
            }
            this.sendToSeat(senderSeat, { type: 'PING_ACK', ping: rtt });
            if (this.game && this.game.refreshAdminLiveStats) {
                this.game.refreshAdminLiveStats();
            }
            return;
        }

        if (data.type === 'TOGGLE_READY') {
            if (this.seats[senderSeat]) {
                this.seats[senderSeat].ready = !this.seats[senderSeat].ready;
                this._broadcastRoomState();
                this._emitRoomUpdate();
            }
            return;
        }

        if (data.type === 'TREAT') {
            const senderName = this.seats[senderSeat]?.name || 'Oyuncu';
            this._broadcastTreat(senderName, data.treatType || 'cay', senderSeat);
            return;
        }

        if (data.type === 'CHAT') {
            const text = (data.text || '').trim().slice(0, 120);
            if (!text) return;
            const senderName = this.seats[senderSeat]?.name || 'Oyuncu';
            this._broadcastChat(senderName, text, senderSeat);
            return;
        }

        if (data.type === 'ACTION') {
            if (this.game && this.game.handleOnlineActionFromClient) {
                this.game.handleOnlineActionFromClient(senderSeat, data);
            }
            return;
        }

        if (data.type === 'UNO_ACTION' && window.unoGame && window.unoGame.handleOnlineAction) {
            window.unoGame.handleOnlineAction(senderSeat, data);
            return;
        }

        if (data.type === 'MONO_ACTION' && window.monopolyGame && window.monopolyGame.handleOnlineAction) {
            window.monopolyGame.handleOnlineAction(senderSeat, data);
            return;
        }

        if (data.type === 'CHESS_ACTION' && window.chessGame && window.chessGame.handleRemoteAction) {
            this.broadcastAll(data);
            window.chessGame.handleRemoteAction(data, senderSeat);
            return;
        }
    }

    _findSeatByClientId(cid) {
        for (const k of Object.keys(this.connections)) {
            if (this.connections[k] && this.connections[k].clientId === cid) {
                return parseInt(k, 10);
            }
        }
        return -1;
    }

    _handleClientSeatLeft(seatIdx) {
        if (seatIdx <= 0 || !this.connections[seatIdx]) return;
        const leftName = this.seats[seatIdx]?.name || 'Oyuncu';
        delete this.connections[seatIdx];

        if (!this.inMatch) {
            this.seats[seatIdx] = null;
            this._broadcastRoomState();
            this._emitRoomUpdate();
            this._broadcastChat('Sistem', `${leftName} odadan ayrıldı.`, -1);
        } else {
            if (this.seats[seatIdx]) {
                this.seats[seatIdx].isBot = true;
                this.seats[seatIdx].name = `${leftName} (Bot)`;
            }
            this._broadcastChat('Sistem', `${leftName} bağlantısı koptu, yerine Bot devraldı!`, -1);
            if (this.game && this.game.handleOnlinePeerDisconnect) {
                this.game.handleOnlinePeerDisconnect(seatIdx, leftName);
            }
        }
        if (this.game && this.game.refreshAdminLiveStats) {
            this.game.refreshAdminLiveStats();
        }
    }

    kickSeat(seatIdx) {
        if (!this.isHost() || seatIdx <= 0 || seatIdx > 3) return false;
        const s = this.seats[seatIdx];
        if (!s || s.isBot) return false;
        const kickedName = s.name;
        this.sendToSeat(seatIdx, { type: 'ERROR', message: 'Masa sahibi tarafından odadan çıkarıldınız.' });
        delete this.connections[seatIdx];

        if (!this.inMatch) {
            this.seats[seatIdx] = null;
            this._broadcastRoomState();
            this._emitRoomUpdate();
            this._broadcastChat('Sistem', `${kickedName} masadan çıkarıldı.`, -1);
        } else {
            this.seats[seatIdx].isBot = true;
            this.seats[seatIdx].name = `${kickedName} (Bot)`;
            this._broadcastChat('Sistem', `${kickedName} masadan çıkarıldı, yerine Bot devraldı.`, -1);
            if (this.game && this.game.handleOnlinePeerDisconnect) {
                this.game.handleOnlinePeerDisconnect(seatIdx, kickedName);
            }
        }
        return true;
    }

    // ==========================================
    // ODAYA KATIL (CLIENT) — %100 ÇİFT YÖNLÜ
    // ==========================================

    joinRoom(roomCode, playerName) {
        const cleanCode = (roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (cleanCode.length < 4) {
            this._emitStatus('Lütfen 4 haneli geçerli bir oda kodu girin!', 'error');
            return;
        }

        this.disconnect(true);
        this.setPlayerName(playerName);

        this.mode = 'client';
        this.roomCode = cleanCode;
        this.inMatch = false;

        this._emitStatus(`${cleanCode} odasına bağlanılıyor...`, 'info');

        this._ensureCloudClient(() => {
            if (this.mode !== 'client' || this.roomCode !== cleanCode) return;

            const broadcastTopic = `${this.NS}/room/${cleanCode}/broadcast`;
            const myDirectTopic = `${this.NS}/room/${cleanCode}/client/${this.clientId}`;
            this._subscribeRoomTopic(broadcastTopic, 1);
            this._subscribeRoomTopic(myDirectTopic, 1);

            this.hostConn = {
                open: true,
                send: (p) => this.sendToHost(p),
                close: () => {}
            };

            let joinedConfirmed = false;
            this._onJoinedHook = () => { joinedConfirmed = true; };

            // JOIN paketini gönder (paket kaybına karşı 1.5sn sonra gerekirse 1 kez tekrar dene)
            this.sendToHost({ type: 'JOIN', name: this.myName });
            setTimeout(() => {
                if (!joinedConfirmed && this.mode === 'client' && this.roomCode === cleanCode) {
                    this.sendToHost({ type: 'JOIN', name: this.myName });
                }
            }, 1600);

            if (this._joinTimeout) clearTimeout(this._joinTimeout);
            this._joinTimeout = setTimeout(() => {
                if (!joinedConfirmed && this.mode === 'client') {
                    this._emitStatus(`"${cleanCode}" kodlu aktif oda bulunamadı! Oda sahibinin odayı açık tuttuğundan emin olun.`, 'error');
                    this.disconnect(true);
                }
            }, 8500);
        });
    }

    _handleHostMessage(data) {
        if (!data || !data.type) return;

        switch (data.type) {
            case 'ERROR':
                if (this._joinTimeout) clearTimeout(this._joinTimeout);
                this._emitStatus(data.message || 'Odaya girilemedi.', 'error');
                if (this.game) this.game.notify(data.message || 'Odadan çıkarıldınız.', 'error');
                this.disconnect(true);
                break;

            case 'HOST_CLOSED': {
                const wasInMatch = this.inMatch;
                this._emitStatus('Oda sahibi odayı kapattı.', 'error');
                this.disconnect(true);
                if (wasInMatch && this.game) {
                    this.game.notify('Oda sahibi masayı kapattı. Lobiye dönülüyor.', 'error');
                    this.game.showLobby();
                } else {
                    this._emitRoomUpdate();
                }
                break;
            }

            case 'JOINED':
                if (this._joinTimeout) clearTimeout(this._joinTimeout);
                if (this._onJoinedHook) this._onJoinedHook();
                this.mySeat = data.seat;
                this.roomCode = data.roomCode;
                this.seats = data.seats || this.seats;
                this.scores = data.scores || [0, 0, 0, 0];
                this.turnTimeLimit = data.turnTimeLimit ?? 35;
                if (data.selectedTableId) this.selectedTableId = data.selectedTableId;
                this.roomGameType = data.gameType || 'okey';
                this._publishPresenceNow();
                this._emitStatus('Odaya bağlandınız! Masa sahibinin başlatması bekleniyor...', 'success');
                this._emitRoomUpdate();
                break;

            case 'ROOM_STATE':
                this.seats = data.seats || this.seats;
                if (data.scores) this.scores = data.scores;
                if (data.turnTimeLimit !== undefined) this.turnTimeLimit = data.turnTimeLimit;
                if (data.selectedTableId) this.selectedTableId = data.selectedTableId;
                if (data.gameType) this.roomGameType = data.gameType;
                if (data.okeyVariant) this.roomOkeyVariant = data.okeyVariant;
                this._emitRoomUpdate();
                break;

            case 'PING':
                if (data.scores) this.scores = data.scores;
                if (data.seats) this.seats = data.seats;
                this.sendToHost({ type: 'PONG', ts: data.ts });
                break;

            case 'PING_ACK':
                this.myPingMs = data.ping || 18;
                if (this.onPingUpdate) this.onPingUpdate(this.myPingMs);
                break;

            case 'TREAT':
                this._handleIncomingTreat(data.senderName, data.treatType, data.senderGlobalSeat);
                break;

            case 'CHAT':
                this._handleIncomingChat(data.senderName, data.text, data.senderGlobalSeat);
                break;

            case 'MATCH_START':
                this.inMatch = true;
                this.seats = data.seats || this.seats;
                if (data.scores) this.scores = data.scores;
                if (data.roundNumber) this.roundNumber = data.roundNumber;
                if (data.turnTimeLimit !== undefined) this.turnTimeLimit = data.turnTimeLimit;
                if (data.selectedTableId) this.selectedTableId = data.selectedTableId;
                if (data.gameType) this.roomGameType = data.gameType;
                if (data.okeyVariant) this.roomOkeyVariant = data.okeyVariant;
                this._publishPresenceNow();
                if (this.game && this.game.onOnlineMatchStartAsClient) {
                    this.game.onOnlineMatchStartAsClient(data);
                }
                break;

            case 'UNO_SYNC':
                if (window.unoGame && window.unoGame.applyOnlineState) {
                    window.unoGame.applyOnlineState(data.state);
                }
                break;

            case 'MONO_SYNC':
                if (window.monopolyGame && window.monopolyGame.applyOnlineState) {
                    window.monopolyGame.applyOnlineState(data.state);
                }
                break;

            case 'CHESS_ACTION':
                if (window.chessGame && window.chessGame.handleRemoteAction && data.senderSeat !== this.mySeat) {
                    window.chessGame.handleRemoteAction(data, data.senderSeat);
                }
                break;

            case 'STATE_SYNC':
                if (data.scores) this.scores = data.scores;
                if (this.game && this.game.onOnlineStateSyncAsClient) {
                    this.game.onOnlineStateSyncAsClient(data);
                }
                break;

            case 'GAME_WIN':
                if (data.scores) this.scores = data.scores;
                if (this.game && this.game.onOnlineGameWinAsClient) {
                    this.game.onOnlineGameWinAsClient(data);
                }
                break;

            case 'GAME_DRAW':
                if (this.game && this.game.onOnlineGameDrawAsClient) {
                    this.game.onOnlineGameDrawAsClient(data);
                }
                break;

            case 'NOTIFY':
                if (this.game) {
                    this.game.notify(data.message, data.level || 'info');
                }
                break;

            case 'ADMIN_GRANT_COINS':
                this._applyIncomingCoinGrant(data.amount, data.fromAdmin);
                break;
        }
    }

    // ==========================================
    // MESAJLAŞMA, HAZIR & İKRAM GÖNDERİMİ
    // ==========================================

    toggleReady() {
        if (this.isClient()) {
            this.sendToHost({ type: 'TOGGLE_READY' });
        }
    }

    sendTreat(treatType = 'cay') {
        if (this.isHost()) {
            this._broadcastTreat(this.myName, treatType, 0);
        } else if (this.isClient()) {
            this.sendToHost({ type: 'TREAT', treatType });
        }
    }

    _broadcastTreat(senderName, treatType, senderGlobalSeat) {
        const msg = { type: 'TREAT', senderName, treatType, senderGlobalSeat };
        this.broadcastAll(msg);
        this._handleIncomingTreat(senderName, treatType, senderGlobalSeat);
    }

    _handleIncomingTreat(senderName, treatType, senderGlobalSeat) {
        const labels = {
            cay: { icon: '☕', name: 'Tavşan Kanı Çay', text: 'Masaya taze demli çaylar benden! ☕' },
            simit: { icon: '🥯', name: 'Sıcak Sokak Simidi', text: 'Sıcak çıtır simitler geldi, afiyet olsun! 🥯' },
            kahve: { icon: '☕', name: 'Közde Türk Kahvesi', text: 'Közde köpüklü kahveler benden komşular! ☕' }
        };
        const info = labels[treatType] || labels.cay;
        if (this.game) {
            this.game.notify(`${info.icon} ${senderName} tüm masaya "${info.name}" ısmarladı!`, 'success');
            if (this.game.audio && this.game.audio.playTurnNotice) {
                this.game.audio.playTurnNotice();
            }
            if (this.inMatch && senderGlobalSeat >= 0 && this.game.renderer) {
                const localSeat = this.toLocalSeat(senderGlobalSeat);
                if (localSeat >= 1 && localSeat <= 3) {
                    this.game.renderer.triggerBotReactions('CUSTOM_CHAT', localSeat, info.text);
                }
            }
        }
        if (this.onChatMessage) {
            this.onChatMessage('Kahveci', `${senderName} tüm masaya ${info.name} ikram etti! ${info.icon}`, -1);
        }
    }

    sendToHost(payload) {
        if (!this.roomCode) return;
        const pkt = Object.assign({}, payload, { senderId: this.clientId });
        this._publish(`${this.NS}/room/${this.roomCode}/to_host`, pkt, { qos: 1, retain: false });
    }

    sendToSeat(seatIdx, payload) {
        const conn = this.connections[seatIdx];
        if (!conn || !conn.clientId || !this.roomCode) return;
        this._publish(`${this.NS}/room/${this.roomCode}/client/${conn.clientId}`, payload, { qos: 1, retain: false });
    }

    broadcastAll(payload) {
        if (!this.roomCode) return;
        this._publish(`${this.NS}/room/${this.roomCode}/broadcast`, payload, { qos: 1, retain: false });
    }

    _broadcastRoomState() {
        this.broadcastAll({
            type: 'ROOM_STATE',
            seats: this.seats,
            scores: this.scores,
            turnTimeLimit: this.turnTimeLimit,
            selectedTableId: this.selectedTableId,
            gameType: this.roomGameType || 'okey',
            okeyVariant: this.roomOkeyVariant || 'classic'
        });
    }

    broadcastChessAction(payload) {
        if (!this.isOnline() || !this.roomCode) return;
        const msg = Object.assign({ type: 'CHESS_ACTION', senderSeat: this.mySeat }, payload);
        if (this.isHost()) {
            this.broadcastAll(msg);
        } else {
            this.sendToHost(msg);
        }
    }

    sendChat(text) {
        const clean = (text || '').trim().slice(0, 120);
        if (!clean) return;
        if (this.isHost()) {
            this._broadcastChat(this.myName, clean, 0);
        } else if (this.isClient()) {
            this.sendToHost({ type: 'CHAT', text: clean });
        }
    }

    _broadcastChat(senderName, text, senderGlobalSeat) {
        const msg = { type: 'CHAT', senderName, text, senderGlobalSeat };
        this.broadcastAll(msg);
        this._handleIncomingChat(senderName, text, senderGlobalSeat);
    }

    _handleIncomingChat(senderName, text, senderGlobalSeat) {
        if (this.onChatMessage) {
            this.onChatMessage(senderName, text, senderGlobalSeat);
        }
        if (this.inMatch && senderGlobalSeat >= 0 && this.game && this.game.renderer) {
            const localSeat = this.toLocalSeat(senderGlobalSeat);
            if (localSeat >= 1 && localSeat <= 3) {
                this.game.renderer.triggerBotReactions('CUSTOM_CHAT', localSeat, text);
            }
        }
    }

    // ==========================================
    // KOLTUK DÖNÜŞÜMLERİ (PERSPEKTİF)
    // ==========================================

    toLocalSeat(globalSeat) {
        return ((globalSeat - this.mySeat) % 4 + 4) % 4;
    }

    toGlobalSeat(localSeat) {
        return (localSeat + this.mySeat) % 4;
    }

    // ==========================================
    // BAĞLANTIYI KAPAT
    // ==========================================

    disconnect(silent = false) {
        if (this._joinTimeout) {
            clearTimeout(this._joinTimeout);
            this._joinTimeout = null;
        }
        if (this._pingInterval) {
            clearInterval(this._pingInterval);
            this._pingInterval = null;
        }

        // Karşı tarafa temiz ayrılma sinyali gönder
        if (this.roomCode && this.mqttClient && this.mqttClient.connected) {
            if (this.isHost()) {
                this.broadcastAll({ type: 'HOST_CLOSED' });
            } else if (this.isClient()) {
                this.sendToHost({ type: 'CLIENT_LEAVE' });
            }
        }

        this._clearRoomSubscriptions();
        this.inMatch = false;
        this.hostConn = null;
        this.connections = {};
        this.mode = null;
        this.roomCode = null;
        this.mySeat = 0;
        this.seats = [null, null, null, null];
        this.scores = [0, 0, 0, 0];
        this.roundNumber = 1;

        this._publishPresenceNow();
        if (!silent) {
            this._emitRoomUpdate();
        }
    }

    _emitStatus(text, type = 'info') {
        if (this.onStatusChange) this.onStatusChange(text, type);
    }

    _emitRoomUpdate() {
        if (this.onRoomUpdate) this.onRoomUpdate(this.seats, this.roomCode, this.mode);
    }

    // ==========================================
    // ADMİN CANLI RADAR & OYUNCU VARLIK (PRESENCE)
    // ==========================================

    initPresenceSystem() {
        this._ensureCloudClient(() => {
            this._publishPresenceNow();
        });
        if (this._beaconInterval) clearInterval(this._beaconInterval);
        this._beaconInterval = setInterval(() => {
            this._publishPresenceNow();
        }, 5000);

        window.addEventListener('beforeunload', () => {
            if (this.isOnline()) this.disconnect(true);
            this._publish(`${this.NS}/radar/presence`, { type: 'OFFLINE', peerId: this.clientId });
        });
    }

    _publishPresenceNow() {
        if (!this.mqttClient || !this.mqttClient.connected || !this.game || !this.game.profile) return;
        const prof = this.game.profile.data;
        let status = 'Lobide';
        if (this.isOnline() && this.inMatch) status = `Online Maçta (${this.roomCode})`;
        else if (this.isOnline() && this.roomCode) status = `Online Odada (${this.roomCode})`;
        else if (this.game.lobbyOverlay && this.game.lobbyOverlay.classList.contains('hidden')) status = 'Tek Kişilik Maçta';

        this._publish(`${this.NS}/radar/presence`, {
            type: 'PRESENCE',
            peerId: this.clientId,
            name: this.myName || prof.name || 'Oyuncu',
            coins: prof.coins || 0,
            level: prof.level || 1,
            status,
            roomCode: this.roomCode || ''
        }, { qos: 0, retain: false });
    }

    _applyIncomingCoinGrant(amount, fromAdmin = 'Furkan Yasin Yanılmaz') {
        const val = parseInt(amount, 10) || 0;
        if (val <= 0 || !this.game || !this.game.profile) return;
        this.game.profile.addCoins(val);
        this.game.updateLobbyUI();
        this.game.updateHUD();
        if (this.game.audio && this.game.audio.playWinFanfare) this.game.audio.playWinFanfare();
        this.game.notify(`👑 Admin ${fromAdmin} hesabına +${val.toLocaleString()} Çip gönderdi!`, 'success');
    }

    grantCoinsToPlayer(targetName, amount) {
        const normTarget = (targetName || '').trim().toLocaleLowerCase('tr-TR');
        if (!normTarget) return { sent: false, count: 0 };
        let count = 0;
        let matchedName = targetName.trim();

        // 1) Canlı Bulut Radardaki arkadaşlara gönder
        for (const pid of Object.keys(this.radarClients)) {
            const client = this.radarClients[pid];
            if (!client || !client.conn) continue;
            if ((client.name || '').trim().toLocaleLowerCase('tr-TR') === normTarget) {
                client.conn.send({ type: 'ADMIN_GRANT_COINS', amount, fromAdmin: 'Furkan Yasin Yanılmaz' });
                client.coins = (client.coins || 0) + amount;
                matchedName = client.name;
                count++;
            }
        }

        // 2) Aktif online odadaki koltuklardan gönder
        if (count === 0 && this.isHost()) {
            for (let i = 1; i <= 3; i++) {
                const s = this.seats[i];
                if (s && !s.isBot && this.connections[i] && (s.name || '').trim().toLocaleLowerCase('tr-TR') === normTarget) {
                    this.sendToSeat(i, { type: 'ADMIN_GRANT_COINS', amount, fromAdmin: 'Furkan Yasin Yanılmaz' });
                    matchedName = s.name;
                    count++;
                }
            }
        }

        return { sent: count > 0, count, matchedName };
    }

    broadcastAdminAnnounce(text) {
        this._publish(`${this.NS}/radar/announce`, {
            senderId: this.clientId,
            message: text,
            ts: Date.now()
        }, { qos: 0, retain: false });
    }
}
