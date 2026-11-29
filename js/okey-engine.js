/**
 * Okey 3D - Kapsamlı Oyun Motoru ve Mantık Çekirdeği
 * 106 taş, Okey & Sahte Okey tespiti, per kontrolü, bot yapay zekası ve tur döngüsü.
 */

const OkeyColor = {
    RED: 'red',       // Kırmızı
    YELLOW: 'yellow', // Sarı
    BLUE: 'blue',     // Mavi
    BLACK: 'black',   // Siyah
    FAKE: 'fake'      // Sahte Okey
};

const ColorNamesTR = {
    'red': 'Kırmızı',
    'yellow': 'Sarı',
    'blue': 'Mavi',
    'black': 'Siyah',
    'fake': 'Sahte Okey'
};

class Tile {
    constructor(id, color, value, isFake = false) {
        this.id = id;
        this.color = color;
        this.value = value; // 1 - 13, sahte okey için 0
        this.isFake = isFake;
    }

    clone() {
        return new Tile(this.id, this.color, this.value, this.isFake);
    }

    toString() {
        if (this.isFake) return 'Sahte Okey';
        return `${ColorNamesTR[this.color]} ${this.value}`;
    }
}

class OkeyEngine {
    constructor() {
        this.reset();
    }

    reset() {
        this.tiles = [];
        this.deck = [];
        this.indicator = null; // Gösterge taşı
        this.okey = null;      // Okey olan taş (renk ve değer)
        this.players = [
            { id: 0, name: 'Siz', isHuman: true, tiles: [], rackSlots: new Array(30).fill(null) },
            { id: 1, name: 'Ahmet (Sağ)', isHuman: false, tiles: [], rackSlots: new Array(30).fill(null) },
            { id: 2, name: 'Mehmet (Karşı)', isHuman: false, tiles: [], rackSlots: new Array(30).fill(null) },
            { id: 3, name: 'Ayşe (Sol)', isHuman: false, tiles: [], rackSlots: new Array(30).fill(null) }
        ];
        this.discardPiles = [[], [], [], []]; // Her oyuncunun sağındaki atma alanı
        this.currentTurn = 0; // 0, 1, 2, 3
        this.turnPhase = 'DISCARD'; // 'DRAW' veya 'DISCARD'
        this.isFirstTurn = true;
        this.winner = null;
        this.gameOver = false;
        this.history = [];
        this.variant = 'classic'; // 'classic' | '101'
        this.katlamali = true;
        this.tableMelds = []; // { id, ownerIdx, type: 'run'|'group'|'pair', tiles: [] }
        this.playerOpened = [false, false, false, false];
        this.playerOpenType = [null, null, null, null]; // 'score' | 'pair'
        this.penalties = [0, 0, 0, 0];
        this.foldMinScore = 101;
    }

    // 106 taşlık desteyi oluştur ve karıştır
    initGame(startingPlayer = 0, variant = 'classic', katlamali = true) {
        this.reset();
        this.variant = (variant === '101') ? '101' : 'classic';
        this.katlamali = !!katlamali;
        const colors = [OkeyColor.RED, OkeyColor.YELLOW, OkeyColor.BLUE, OkeyColor.BLACK];
        let tileIdCounter = 1;

        // Her renk için 1-13 arası 2'şer adet taş (104 taş)
        for (const color of colors) {
            for (let val = 1; val <= 13; val++) {
                this.tiles.push(new Tile(`tile_${tileIdCounter++}`, color, val, false));
                this.tiles.push(new Tile(`tile_${tileIdCounter++}`, color, val, false));
            }
        }

        // 2 adet Sahte Okey
        this.tiles.push(new Tile(`tile_${tileIdCounter++}`, OkeyColor.FAKE, 0, true));
        this.tiles.push(new Tile(`tile_${tileIdCounter++}`, OkeyColor.FAKE, 0, true));

        // Karıştır (Fisher-Yates)
        this.shuffle(this.tiles);
        this.deck = [...this.tiles];

        // Gösterge taşını belirle (sahte okey çıkarsa normal taş çıkana kadar ara)
        let indicatorIndex = 0;
        while (indicatorIndex < this.deck.length && this.deck[indicatorIndex].isFake) {
            indicatorIndex++;
        }
        this.indicator = this.deck.splice(indicatorIndex, 1)[0];

        // Okey taşını belirle (Göstergenin 1 fazlası, 13 ise 1 olur)
        const nextVal = (this.indicator.value % 13) + 1;
        this.okey = {
            color: this.indicator.color,
            value: nextVal
        };

        // Dağıtım: Klasik Okey'de 15/14, 101 Okey'de 22/21 taş
        const is101 = (this.variant === '101');
        this.currentTurn = startingPlayer;
        for (let i = 0; i < 4; i++) {
            const count = (i === startingPlayer) ? (is101 ? 22 : 15) : (is101 ? 21 : 14);
            const hand = this.deck.splice(0, count);
            this.players[i].tiles = hand;
            // Istaka slotlarına yerleştir
            this.placeTilesInRack(i, hand);
        }

        // Başlayan oyuncu 15 taşla başlar -> hemen taş atma fazında
        this.turnPhase = 'DISCARD';
        this.isFirstTurn = true;

        return {
            indicator: this.indicator,
            okey: this.okey,
            currentTurn: this.currentTurn,
            playerHand: this.players[0].tiles
        };
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // Taşın gerçek okey olup olmadığını kontrol et
    isRealOkey(tile) {
        if (!tile || tile.isFake) return false;
        return tile.color === this.okey.color && tile.value === this.okey.value;
    }

    // Sahte okeyin gerçekte temsil ettiği renk ve sayı
    getEffectiveTile(tile) {
        if (!tile) return null;
        if (tile.isFake) {
            return {
                color: this.okey.color,
                value: this.okey.value,
                isRealOkey: false,
                isFake: true,
                id: tile.id
            };
        }
        return {
            color: tile.color,
            value: tile.value,
            isRealOkey: this.isRealOkey(tile),
            isFake: false,
            id: tile.id
        };
    }

    // Oyuncunun ıstaka slotlarına taşları diz (üst ve alt katlara dağıt)
    placeTilesInRack(playerIdx, tiles) {
        const slots = new Array(30).fill(null);
        const half = Math.ceil(tiles.length / 2);
        for (let i = 0; i < half; i++) {
            slots[i] = tiles[i];
        }
        for (let i = half; i < tiles.length; i++) {
            slots[15 + (i - half)] = tiles[i];
        }
        this.players[playerIdx].rackSlots = slots;
    }

    // Ortadan kapalı taş çekme
    drawFromDeck(playerIdx) {
        if (this.deck.length === 0) {
            this.gameOver = true;
            return { success: false, reason: 'Deste bitti, oyun berabere!' };
        }
        if (this.currentTurn !== playerIdx || this.turnPhase !== 'DRAW') {
            return { success: false, reason: 'Taş çekme sırası değil!' };
        }

        const tile = this.deck.pop();
        this.players[playerIdx].tiles.push(tile);

        // Boş bir ıstaka slotuna ekle
        const emptySlot = this.players[playerIdx].rackSlots.indexOf(null);
        if (emptySlot !== -1) {
            this.players[playerIdx].rackSlots[emptySlot] = tile;
        }

        this.turnPhase = 'DISCARD';
        return { success: true, tile: tile, remainingDeck: this.deck.length };
    }

    // Solundaki oyuncunun attığı son taşı yandan alma
    drawFromDiscard(playerIdx) {
        const leftPlayerIdx = (playerIdx + 3) % 4; // Solundaki oyuncu
        const pile = this.discardPiles[leftPlayerIdx];

        if (pile.length === 0) {
            return { success: false, reason: 'Yanda taş yok!' };
        }
        if (this.currentTurn !== playerIdx || this.turnPhase !== 'DRAW') {
            return { success: false, reason: 'Taş çekme sırası değil!' };
        }

        const tile = pile.pop();
        this.players[playerIdx].tiles.push(tile);

        const emptySlot = this.players[playerIdx].rackSlots.indexOf(null);
        if (emptySlot !== -1) {
            this.players[playerIdx].rackSlots[emptySlot] = tile;
        }

        this.turnPhase = 'DISCARD';
        return { success: true, tile: tile };
    }

    // Taş atma
    discardTile(playerIdx, tileId) {
        if (this.currentTurn !== playerIdx || this.turnPhase !== 'DISCARD') {
            return { success: false, reason: 'Taş atma sırası değil!' };
        }

        const p = this.players[playerIdx];
        const tileIdx = p.tiles.findIndex(t => t && t.id === tileId);
        if (tileIdx === -1) {
            return { success: false, reason: 'Taş oyuncunun elinde bulunamadı!' };
        }

        const discardedTile = p.tiles.splice(tileIdx, 1)[0];

        // Istaka slotundan temizle
        const slotIdx = p.rackSlots.findIndex(t => t && t.id === tileId);
        if (slotIdx !== -1) {
            p.rackSlots[slotIdx] = null;
        }

        // Atılan taşlar destesine ekle
        this.discardPiles[playerIdx].push(discardedTile);

        // Sırayı sonraki oyuncuya geçir
        this.isFirstTurn = false;
        this.currentTurn = (this.currentTurn + 1) % 4;
        this.turnPhase = 'DRAW';

        return {
            success: true,
            discardedTile: discardedTile,
            nextTurn: this.currentTurn
        };
    }

    // Istakada iki taşın yerini değiştir
    swapRackSlots(playerIdx, slotA, slotB) {
        const slots = this.players[playerIdx].rackSlots;
        if (slotA < 0 || slotA >= 30 || slotB < 0 || slotB >= 30) return false;
        const temp = slots[slotA];
        slots[slotA] = slots[slotB];
        slots[slotB] = temp;
        return true;
    }

    // Istaka slotuna taş taşı
    moveRackTile(playerIdx, fromSlot, toSlot) {
        const slots = this.players[playerIdx].rackSlots;
        if (fromSlot === toSlot || !slots[fromSlot]) return false;
        const tile = slots[fromSlot];
        slots[fromSlot] = null;
        slots[toSlot] = tile;
        return true;
    }

    // ==========================================
    // PER KONTROL VE KAZANMA ALGORİTMASI
    // ==========================================

    /**
     * Verilen 14 taşın tamamen geçerli perlere (gruplar ve seriler) ayrılıp ayrılamadığını doğrular.
     * Okey jokeri dinamik olarak eksik taşların yerine kullanılır.
     */
    isValidWinningHand(tiles) {
        if (tiles.length !== 14) return false;

        // 1. Durum: 7 Çift Kontrolü
        if (this.checkSevenPairs(tiles)) {
            return { isWin: true, type: 'pairs', name: '7 Çift' };
        }

        // 2. Durum: Normal Perler (Gruplar ve Seriler)
        const canFinishRuns = this.checkRunSetsPartition(tiles);
        if (canFinishRuns) {
            return { isWin: true, type: 'runs', name: 'Normal Perler' };
        }

        return { isWin: false };
    }

    // 7 Çift kontrolü
    checkSevenPairs(tiles) {
        const effTiles = tiles.map(t => this.getEffectiveTile(t));
        let okeyCount = effTiles.filter(t => t.isRealOkey).length;
        const regulars = effTiles.filter(t => !t.isRealOkey);

        // Düzenli taşları renge ve değere göre grupla
        const counts = {};
        for (const t of regulars) {
            const key = `${t.color}_${t.value}`;
            counts[key] = (counts[key] || 0) + 1;
        }

        let pairsCount = 0;
        let singleCount = 0;

        for (const key in counts) {
            const c = counts[key];
            pairsCount += Math.floor(c / 2);
            if (c % 2 === 1) singleCount++;
        }

        // Tek kalan taşları okey ile tamamla
        while (singleCount > 0 && okeyCount > 0) {
            singleCount--;
            okeyCount--;
            pairsCount++;
        }

        // Kalan okeyler varsa çift oluşturabilir (2 okey = 1 çift)
        pairsCount += Math.floor(okeyCount / 2);

        return pairsCount >= 7;
    }

    // Perlerin tam bölünmesini backtracking ile kontrol et
    checkRunSetsPartition(tiles) {
        const effTiles = tiles.map(t => this.getEffectiveTile(t));
        const okeyCount = effTiles.filter(t => t.isRealOkey).length;
        const regulars = effTiles.filter(t => !t.isRealOkey);

        return this._searchPartition(regulars, okeyCount);
    }

    _searchPartition(tiles, okeysAvailable) {
        if (tiles.length === 0 && okeysAvailable === 0) return true;

        // Kalan taşlar ve okeyler ile oluşturulabilecek tüm olası 3'lü veya 4'lü perleri bul
        const candidateSets = this._findCandidateGroups(tiles, okeysAvailable);

        for (const cand of candidateSets) {
            // cand = { usedTiles: [...], usedOkeys: number }
            const remainingTiles = tiles.filter(t => !cand.usedTiles.some(u => u.id === t.id));
            const remainingOkeys = okeysAvailable - cand.usedOkeys;

            if (this._searchPartition(remainingTiles, remainingOkeys)) {
                return true;
            }
        }

        return false;
    }

    _findCandidateGroups(tiles, okeysAvailable) {
        const candidates = [];
        if (tiles.length === 0) return candidates;

        // İlk taşı baz alarak olası grupları (aynı sayı farklı renk) ve serileri (aynı renk ardışık) dene
        const first = tiles[0];

        // 1. AYNI SAYI FARKLI RENK (GRUP - 3 veya 4 taş)
        const sameValTiles = tiles.filter(t => t.value === first.value);
        // Benzersiz renkler
        const uniqueByColor = [];
        const seenColors = new Set();
        for (const t of sameValTiles) {
            if (!seenColors.has(t.color)) {
                seenColors.add(t.color);
                uniqueByColor.push(t);
            }
        }

        // Grup için en az 3 taş gerekir
        for (let targetSize = 3; targetSize <= 4; targetSize++) {
            // uniqueByColor'dan kombinasyonlar oluştur
            const combos = this._getCombinations(uniqueByColor, Math.min(targetSize, uniqueByColor.length));
            for (const combo of combos) {
                if (!combo.some(c => c.id === first.id)) continue; // first taşını içermeli
                const neededOkeys = targetSize - combo.length;
                if (neededOkeys >= 0 && neededOkeys <= okeysAvailable) {
                    candidates.push({ usedTiles: combo, usedOkeys: neededOkeys });
                }
            }
        }

        // 2. AYNI RENK ARDIŞIK SAYILAR (SERİ - Düz per, 3, 4, 5 taş)
        const sameColorTiles = tiles.filter(t => t.color === first.color);
        // Aynı renk için değerlere göre harita
        const valMap = {};
        sameColorTiles.forEach(t => {
            if (!valMap[t.value]) valMap[t.value] = t;
        });

        // Olası seri aralıkları dene (first.value içeren min uzunluk 3, maks uzunluk 5)
        for (let len = 3; len <= 5; len++) {
            // startVal listesi: normal ardışık başlangıçlar
            const startVals = [];
            for (let s = Math.max(1, first.value - len + 1); s <= Math.min(13, first.value); s++) {
                startVals.push(s);
            }
            // 12-13-1, 11-12-13-1 veya 10-11-12-13-1 gibi 1 ile biten döngüsel seriler:
            // Eğer aranan first taşı 1 ise, başlangıç 14 - len + 1 olur (ör: len=3 -> 12-13-1)
            if (first.value === 1) {
                const wrapStart = 14 - len + 1;
                if (!startVals.includes(wrapStart)) startVals.push(wrapStart);
            }

            for (const startVal of startVals) {
                const used = [];
                let neededOkeys = 0;
                let valid = true;

                for (let v = 0; v < len; v++) {
                    let curVal = startVal + v;
                    if (curVal > 13) {
                        // Okeyde 13'ten sonra 1 gelebilir (11-12-13-1 veya 12-13-1)
                        if (curVal === 14 && v === len - 1) {
                            curVal = 1;
                        } else {
                            valid = false;
                            break;
                        }
                    }

                    if (valMap[curVal]) {
                        used.push(valMap[curVal]);
                    } else {
                        neededOkeys++;
                    }
                }

                if (valid && used.some(u => u.id === first.id) && neededOkeys <= okeysAvailable) {
                    candidates.push({ usedTiles: used, usedOkeys: neededOkeys });
                }
            }
        }

        return candidates;
    }

    _getCombinations(arr, size) {
        if (size === 0) return [[]];
        if (arr.length < size) return [];
        const result = [];
        const [head, ...tail] = arr;
        for (const sub of this._getCombinations(tail, size - 1)) {
            result.push([head, ...sub]);
        }
        for (const sub of this._getCombinations(tail, size)) {
            result.push(sub);
        }
        return result;
    }

    // Kazanan eldeki perleri (seriler, gruplar veya çiftler) ayrıştırıp detaylı liste olarak döndürür
    getWinningHandMelds(tiles) {
        if (!tiles || tiles.length !== 14) return null;

        // 1. Durum: 7 Çift Kontrolü
        if (this.checkSevenPairs(tiles)) {
            const effTiles = tiles.map(t => this.getEffectiveTile(t));
            const pairs = [];
            const used = new Set();
            for (let i = 0; i < tiles.length; i++) {
                if (used.has(tiles[i].id)) continue;
                for (let j = i + 1; j < tiles.length; j++) {
                    if (used.has(tiles[j].id)) continue;
                    const e1 = effTiles[i];
                    const e2 = effTiles[j];
                    if (!e1.isRealOkey && !e2.isRealOkey && e1.color === e2.color && e1.value === e2.value) {
                        used.add(tiles[i].id);
                        used.add(tiles[j].id);
                        pairs.push({
                            type: 'pair',
                            name: `Çift (${ColorNamesTR[e1.color]} ${e1.value})`,
                            tiles: [tiles[i], tiles[j]]
                        });
                        break;
                    }
                }
            }
            const remaining = tiles.filter(t => !used.has(t.id));
            const okeys = remaining.filter(t => this.isRealOkey(t));
            const nonOkeys = remaining.filter(t => !this.isRealOkey(t));
            let oIdx = 0;
            for (const t of nonOkeys) {
                if (oIdx < okeys.length) {
                    pairs.push({
                        type: 'pair',
                        name: `Okeyli Çift (${t.toString()})`,
                        tiles: [t, okeys[oIdx++]]
                    });
                }
            }
            while (oIdx + 1 < okeys.length) {
                pairs.push({
                    type: 'pair',
                    name: 'Çift Okey',
                    tiles: [okeys[oIdx++], okeys[oIdx++]]
                });
            }
            if (pairs.length === 7) {
                return { type: 'pairs', name: '7 Çift', melds: pairs };
            }
        }

        // 2. Durum: Normal Perler (Gruplar ve Seriler)
        const effTiles = tiles.map(t => this.getEffectiveTile(t));
        const okeyTiles = tiles.filter(t => this.isRealOkey(t));
        const regularEffTiles = effTiles.filter(t => !t.isRealOkey);

        const foundMelds = this._searchMeldPartition(regularEffTiles, okeyTiles.length, tiles, okeyTiles);
        if (foundMelds) {
            return { type: 'runs', name: 'Normal Perler', melds: foundMelds };
        }

        return null;
    }

    _searchMeldPartition(effTiles, okeysAvailable, allOriginalTiles, okeyTiles) {
        if (effTiles.length === 0 && okeysAvailable === 0) return [];

        const candidateSets = this._findCandidateGroups(effTiles, okeysAvailable);

        for (const cand of candidateSets) {
            const remainingEff = effTiles.filter(t => !cand.usedTiles.some(u => u.id === t.id));
            const remainingOkeys = okeysAvailable - cand.usedOkeys;
            const remainingOkeyTiles = okeyTiles.slice(cand.usedOkeys);

            const subResult = this._searchMeldPartition(remainingEff, remainingOkeys, allOriginalTiles, remainingOkeyTiles);
            if (subResult !== null) {
                const meldTiles = cand.usedTiles.map(u => allOriginalTiles.find(orig => orig.id === u.id) || u);
                for (let k = 0; k < cand.usedOkeys; k++) {
                    const okeyObj = okeyTiles[k] || new Tile('okey_meld_' + Math.random(), this.okey ? this.okey.color : 'red', this.okey ? this.okey.value : 1, false);
                    meldTiles.push(okeyObj);
                }

                const refEff = cand.usedTiles[0] || { color: 'red', value: 1 };
                const isGroup = (cand.usedTiles.length <= 1) ||
                    (cand.usedTiles.every(u => u.value === refEff.value) && new Set(cand.usedTiles.map(u => u.color)).size === cand.usedTiles.length);
                const meldName = isGroup ? `Grup (${refEff.value}'li)` : `Seri (${ColorNamesTR[refEff.color] || refEff.color})`;

                return [{
                    type: isGroup ? 'group' : 'run',
                    name: meldName,
                    tiles: meldTiles
                }, ...subResult];
            }
        }

        return null;
    }

    // ==========================================
    // OTOMATİK DİZME (SERİ DİZ & ÇİFT DİZ — GERÇEK PER AYIRICILI)
    // ==========================================

    // Yardımcı: Grupları (perleri) 2 katlı 30 slotluk ıstakaya aralarında 1 boşluk bırakarak bölmeksizin yerleştirir
    _placeGroupsOnRack(groups, leftovers) {
        const newSlots = new Array(30).fill(null);
        let row = 0; // 0: 0..14, 1: 15..29
        let col = 0;

        const placeGroup = (grp) => {
            if (!grp || grp.length === 0) return;
            const needGap = (col > 0) ? 1 : 0;
            if (col + needGap + grp.length > 15) {
                if (row === 0) {
                    row = 1;
                    col = 0;
                }
            } else if (needGap) {
                col += 1;
            }

            const base = row * 15;
            for (const tile of grp) {
                if (col >= 15) {
                    if (row === 0) {
                        row = 1;
                        col = 0;
                    } else {
                        break;
                    }
                }
                newSlots[row * 15 + col] = tile;
                col++;
            }
        };

        for (const grp of groups) {
            placeGroup(grp);
        }

        // Kalan tekil taşları mümkünse alt kata (veya boşluk bırakarak devamına) diz
        if (leftovers && leftovers.length > 0) {
            if (row === 0 && col > 0 && leftovers.length <= 15) {
                row = 1;
                col = 0;
            } else if (col > 0 && col + 1 + leftovers.length <= 15) {
                col += 1;
            }
            for (const tile of leftovers) {
                if (col >= 15) {
                    if (row === 0) {
                        row = 1;
                        col = 0;
                    } else {
                        // Son çare: ıstakadaki herhangi bir boş slota koy
                        const anyEmpty = newSlots.indexOf(null);
                        if (anyEmpty !== -1) newSlots[anyEmpty] = tile;
                        continue;
                    }
                }
                newSlots[row * 15 + col] = tile;
                col++;
            }
        }

        return newSlots;
    }

    // Seri Dizme Mantığı: Geçerli Serileri (3+ ardışık aynı renk) ve Grupları (3-4 aynı sayı farklı renk) ayırır,
    // aralarına boşluk koyarak ıstakaya dizer.
    autoSortRuns(playerIdx) {
        const p = this.players[playerIdx];
        const activeTiles = p.tiles.filter(t => t !== null);
        const colorOrder = { [OkeyColor.RED]: 0, [OkeyColor.YELLOW]: 1, [OkeyColor.BLUE]: 2, [OkeyColor.BLACK]: 3, [OkeyColor.FAKE]: 4 };

        const jokers = [];
        const pool = [];
        for (const t of activeTiles) {
            const eff = this.getEffectiveTile(t);
            if (eff.isRealOkey) jokers.push(t);
            else pool.push({ tile: t, color: eff.color, value: eff.value });
        }

        const used = new Set();
        const formedGroups = [];

        // 1) Aynı renkte 3+ ardışık SERİLERİ çıkar (12-13-1 dahil)
        const colors = [OkeyColor.RED, OkeyColor.YELLOW, OkeyColor.BLUE, OkeyColor.BLACK];
        for (const c of colors) {
            let foundRun = true;
            while (foundRun) {
                foundRun = false;
                const avail = pool.filter(x => !used.has(x.tile.id) && x.color === c);
                if (avail.length < 3) break;

                // Değer -> ilk uygun taş haritası
                const byVal = new Map();
                for (const item of avail) {
                    if (!byVal.has(item.value)) byVal.set(item.value, item);
                }

                // En uzun ardışık seriyi bul (1..13 ve 12-13-1)
                let bestRun = [];
                for (let start = 1; start <= 12; start++) {
                    if (!byVal.has(start)) continue;
                    const cur = [byVal.get(start)];
                    let v = start + 1;
                    while (v <= 13 && byVal.has(v)) {
                        cur.push(byVal.get(v));
                        v++;
                    }
                    // 12-13-1 dönüşü kontrolü
                    if (v === 14 && cur.length >= 2 && byVal.has(1) && !cur.some(x => x.value === 1)) {
                        cur.push(byVal.get(1));
                    }
                    if (cur.length >= 3 && cur.length > bestRun.length) {
                        bestRun = cur;
                    }
                }

                if (bestRun.length >= 3) {
                    bestRun.forEach(x => used.add(x.tile.id));
                    formedGroups.push(bestRun.map(x => x.tile));
                    foundRun = true;
                }
            }
        }

        // 2) Kalanlardan aynı sayıda 3-4 farklı renkli GRUPLARI (SET) çıkar
        let foundSet = true;
        while (foundSet) {
            foundSet = false;
            for (let val = 1; val <= 13; val++) {
                const avail = pool.filter(x => !used.has(x.tile.id) && x.value === val);
                const byColor = new Map();
                for (const item of avail) {
                    if (!byColor.has(item.color)) byColor.set(item.color, item);
                }
                if (byColor.size >= 3) {
                    const setItems = Array.from(byColor.values()).sort((a, b) => (colorOrder[a.color] || 0) - (colorOrder[b.color] || 0));
                    setItems.forEach(x => used.add(x.tile.id));
                    formedGroups.push(setItems.map(x => x.tile));
                    foundSet = true;
                }
            }
        }

        // 3) Elde gerçek Okey (joker) varsa 2'li yarı-serileri veya 2'li grupları 3'lü per'e tamamla
        while (jokers.length > 0) {
            let completed = false;

            // 3a) Aynı renkte ardışık veya 1 atlamalı 2 taş ara (örn: 5-6 veya 5-7)
            for (const c of colors) {
                const avail = pool.filter(x => !used.has(x.tile.id) && x.color === c).sort((a, b) => a.value - b.value);
                for (let i = 0; i < avail.length - 1; i++) {
                    const a = avail[i];
                    const b = avail[i + 1];
                    const diff = b.value - a.value;
                    if (diff === 1) {
                        const jk = jokers.pop();
                        used.add(a.tile.id);
                        used.add(b.tile.id);
                        formedGroups.push(b.value < 13 ? [a.tile, b.tile, jk] : [jk, a.tile, b.tile]);
                        completed = true;
                        break;
                    } else if (diff === 2) {
                        const jk = jokers.pop();
                        used.add(a.tile.id);
                        used.add(b.tile.id);
                        formedGroups.push([a.tile, jk, b.tile]);
                        completed = true;
                        break;
                    }
                }
                if (completed) break;
            }
            if (completed) continue;

            // 3b) Aynı sayıda 2 farklı renkli taş ara
            for (let val = 1; val <= 13; val++) {
                const avail = pool.filter(x => !used.has(x.tile.id) && x.value === val);
                const byColor = new Map();
                for (const item of avail) {
                    if (!byColor.has(item.color)) byColor.set(item.color, item);
                }
                if (byColor.size >= 2) {
                    const pair = Array.from(byColor.values()).slice(0, 2);
                    const jk = jokers.pop();
                    pair.forEach(x => used.add(x.tile.id));
                    formedGroups.push([pair[0].tile, pair[1].tile, jk]);
                    completed = true;
                    break;
                }
            }
            if (!completed) break;
        }

        // 4) Kalan tekil taşları renk + sayıya göre sırala, kullanılmayan okeyleri en sona koy
        const leftovers = pool
            .filter(x => !used.has(x.tile.id))
            .sort((a, b) => {
                if (colorOrder[a.color] !== colorOrder[b.color]) return colorOrder[a.color] - colorOrder[b.color];
                return a.value - b.value;
            })
            .map(x => x.tile);

        leftovers.push(...jokers);

        const newSlots = this._placeGroupsOnRack(formedGroups, leftovers);
        p.rackSlots = newSlots;
        return newSlots;
    }

    // Çift Dizme Mantığı: Eşleşen çiftleri aralarında 1 boşluk bırakarak per halinde dizer,
    // tekil kalan taşları alt sıraya ayırır.
    autoSortPairs(playerIdx) {
        const p = this.players[playerIdx];
        const activeTiles = p.tiles.filter(t => t !== null);
        const colorOrder = { [OkeyColor.RED]: 0, [OkeyColor.YELLOW]: 1, [OkeyColor.BLUE]: 2, [OkeyColor.BLACK]: 3, [OkeyColor.FAKE]: 4 };

        const jokers = [];
        const normals = [];
        for (const t of activeTiles) {
            const eff = this.getEffectiveTile(t);
            if (eff.isRealOkey) jokers.push(t);
            else normals.push({ tile: t, color: eff.color, value: eff.value });
        }

        normals.sort((a, b) => {
            if (colorOrder[a.color] !== colorOrder[b.color]) return colorOrder[a.color] - colorOrder[b.color];
            return a.value - b.value;
        });

        const pairGroups = [];
        const singles = [];
        const used = new Set();

        for (let i = 0; i < normals.length; i++) {
            if (used.has(i)) continue;
            const a = normals[i];
            let matched = false;
            for (let j = i + 1; j < normals.length; j++) {
                if (used.has(j)) continue;
                const b = normals[j];
                if (a.color === b.color && a.value === b.value) {
                    pairGroups.push([a.tile, b.tile]);
                    used.add(i);
                    used.add(j);
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                singles.push(a.tile);
                used.add(i);
            }
        }

        // Gerçek Okey varsa tekil taşlarla çift oluştur
        while (jokers.length > 0 && singles.length > 0) {
            const jk = jokers.pop();
            const sTile = singles.shift();
            pairGroups.push([sTile, jk]);
        }
        if (jokers.length === 2) {
            pairGroups.push([jokers.pop(), jokers.pop()]);
        } else if (jokers.length > 0) {
            singles.push(...jokers);
        }

        const newSlots = this._placeGroupsOnRack(pairGroups, singles);
        p.rackSlots = newSlots;
        return newSlots;
    }

    // ==========================================
    // BOT YAPAY ZEKASI (AI KARAR MOTORU)
    // ==========================================

    /**
     * Bot sırası geldiğinde akıllı karar verir:
     * 1. Yandaki taş işine yarıyor mu?
     * 2. Çekilen taştan sonra elindeki en değersiz/izole taşı atar.
     */
    getBotTurnDecision(botIdx) {
        const bot = this.players[botIdx];
        const leftPlayerIdx = (botIdx + 3) % 4;
        const leftDiscardPile = this.discardPiles[leftPlayerIdx];
        const lastDiscard = leftDiscardPile.length > 0 ? leftDiscardPile[leftDiscardPile.length - 1] : null;

        let shouldDrawDiscard = false;

        // Yandaki taş incelenir
        if (lastDiscard) {
            const effLast = this.getEffectiveTile(lastDiscard);
            // Eğer gerçek okey ise mutlaka al!
            if (effLast.isRealOkey) {
                shouldDrawDiscard = true;
            } else {
                // Elindeki taşlarla komşuluk kontrolü (ardışık veya aynı sayı var mı?)
                let matchCount = 0;
                for (const t of bot.tiles) {
                    const eff = this.getEffectiveTile(t);
                    if (eff.color === effLast.color && Math.abs(eff.value - effLast.value) === 1) {
                        matchCount++;
                    }
                    if (eff.value === effLast.value && eff.color !== effLast.color) {
                        matchCount++;
                    }
                }
                if (matchCount >= 2) {
                    shouldDrawDiscard = true;
                }
            }
        }

        return {
            drawFromDiscard: shouldDrawDiscard
        };
    }

    // 15 taşlı elde, atıldığında kalan 14 taşı bitiren taşı bulur (yoksa null)
    findWinningDiscard(playerIdx) {
        const tiles = this.players[playerIdx].tiles;
        if (tiles.length !== 15) return null;
        const tried = new Set();
        for (const t of tiles) {
            const key = t.isFake ? 'fake' : `${t.color}_${t.value}`;
            if (tried.has(key)) continue;
            tried.add(key);
            const rest = tiles.filter(x => x.id !== t.id);
            const res = this.isValidWinningHand(rest);
            if (res.isWin) return { tile: t, result: res };
        }
        return null;
    }

    // Bot için en atılacak (en izole) taşı bulur
    chooseBotDiscardTile(botIdx) {
        const bot = this.players[botIdx];
        const tiles = bot.tiles;

        let worstTile = null;
        let minScore = 9999;

        for (const t of tiles) {
            const eff = this.getEffectiveTile(t);
            // Asla Okey'i atma!
            if (eff.isRealOkey) continue;

            let score = 0;

            for (const other of tiles) {
                if (other.id === t.id) continue;
                const effOther = this.getEffectiveTile(other);

                // Tam çift
                if (eff.color === effOther.color && eff.value === effOther.value) {
                    score += 5;
                }
                // Aynı renk ardışık (seri adayı)
                else if (eff.color === effOther.color && Math.abs(eff.value - effOther.value) === 1) {
                    score += 4;
                }
                // Aynı renk 2 aralıklı (örn. 5 ve 7)
                else if (eff.color === effOther.color && Math.abs(eff.value - effOther.value) === 2) {
                    score += 2;
                }
                // Farklı renk aynı sayı (grup adayı)
                else if (eff.color !== effOther.color && eff.value === effOther.value) {
                    score += 3;
                }
            }

            if (score < minScore) {
                minScore = score;
                worstTile = t;
            }
        }

        return worstTile || tiles[0];
    }

    // ==========================================
    // 101 OKEY MOTORU (PER AÇMA, İŞLEK TAŞ & CEZA)
    // ==========================================

    _calcMeldScore(meldTiles, meldType) {
        if (!meldTiles || meldTiles.length === 0) return 0;
        const effs = meldTiles.map(t => this.getEffectiveTile(t));
        if (meldType === 'group') {
            const nonOk = effs.find(e => !e.isRealOkey);
            const v = nonOk ? nonOk.value : 13;
            return v * meldTiles.length;
        }
        // Seri (run): okeyler boşluğu doldurur, normal taşlardan ardışık değerleri çıkar
        const normals = effs.filter(e => !e.isRealOkey).sort((a, b) => a.value - b.value);
        if (normals.length === 0) return meldTiles.length * 10;
        const startVal = Math.max(1, normals[0].value);
        let sum = 0;
        // Eğer 12-13-1 gibi devirli ise 1 => 14 veya 1 sayılır; basit ve adil: normal taşların değeri + doldurulan slotların değeri
        const normalSum = normals.reduce((s, e) => s + e.value, 0);
        const okeyCount = meldTiles.length - normals.length;
        let okeyEst = 0;
        if (okeyCount > 0) {
            const maxN = normals[normals.length - 1].value;
            for (let k = 1; k <= okeyCount; k++) {
                okeyEst += Math.min(13, maxN + k);
            }
        }
        sum = normalSum + okeyEst;
        return sum || (startVal * meldTiles.length);
    }

    findBest101Melds(playerIdx) {
        const p = this.players[playerIdx];
        if (!p || !p.tiles || p.tiles.length === 0) {
            return { canOpen: false, totalPoints: 0, openType: null, melds: [], pairs: [] };
        }
        const tiles = p.tiles;
        const effTiles = tiles.map(t => this.getEffectiveTile(t));
        const okeyTiles = tiles.filter(t => this.isRealOkey(t));
        let remEff = effTiles.filter(t => !t.isRealOkey);
        let remOkeys = [...okeyTiles];

        // 1) Açgözlü yüksek puanlı per seçimi (maksimum puan için büyük sayı serileri ve grupları önceliklendir)
        const pickedMelds = [];
        let totalPoints = 0;

        for (let guard = 0; guard < 10; guard++) {
            const cands = this._findCandidateGroups(remEff, remOkeys.length);
            if (!cands || cands.length === 0) break;
            let bestCand = null;
            let bestScore = -1;
            let bestType = 'run';
            let bestTiles = [];

            for (const c of cands) {
                const mTiles = c.usedTiles.map(u => tiles.find(orig => orig.id === u.id)).filter(Boolean);
                for (let k = 0; k < c.usedOkeys; k++) {
                    if (remOkeys[k]) mTiles.push(remOkeys[k]);
                }
                const ref = c.usedTiles[0] || { color: 'red', value: 1 };
                const isGrp = (c.usedTiles.length <= 1) ||
                    (c.usedTiles.every(u => u.value === ref.value) && new Set(c.usedTiles.map(u => u.color)).size === c.usedTiles.length);
                const mType = isGrp ? 'group' : 'run';
                const pts = this._calcMeldScore(mTiles, mType);
                // Okey harcamadan puan kazandıranları hafifçe öne al
                const rankScore = pts - (c.usedOkeys * 6);
                if (rankScore > bestScore) {
                    bestScore = rankScore;
                    bestCand = c;
                    bestType = mType;
                    bestTiles = mTiles;
                }
            }
            if (!bestCand) break;
            const pts = this._calcMeldScore(bestTiles, bestType);
            pickedMelds.push({
                type: bestType,
                points: pts,
                tiles: bestTiles
            });
            totalPoints += pts;
            const usedIds = new Set(bestTiles.map(t => t.id));
            remEff = remEff.filter(e => !usedIds.has(e.id));
            remOkeys = remOkeys.filter(o => !usedIds.has(o.id));
        }

        // 2) Çift açma kontrolü (en az 5 çift)
        const pairs = [];
        const usedPairIds = new Set();
        const nonOkeys = tiles.filter(t => !this.isRealOkey(t));
        for (let i = 0; i < nonOkeys.length; i++) {
            if (usedPairIds.has(nonOkeys[i].id)) continue;
            const e1 = this.getEffectiveTile(nonOkeys[i]);
            for (let j = i + 1; j < nonOkeys.length; j++) {
                if (usedPairIds.has(nonOkeys[j].id)) continue;
                const e2 = this.getEffectiveTile(nonOkeys[j]);
                if (e1.color === e2.color && e1.value === e2.value) {
                    usedPairIds.add(nonOkeys[i].id);
                    usedPairIds.add(nonOkeys[j].id);
                    pairs.push({ type: 'pair', points: e1.value * 2, tiles: [nonOkeys[i], nonOkeys[j]] });
                    break;
                }
            }
        }

        const minReq = this.playerOpened[playerIdx] ? 1 : this.foldMinScore;
        const canOpenScore = pickedMelds.length > 0 && (this.playerOpened[playerIdx] ? pickedMelds.length > 0 : totalPoints >= minReq);
        const canOpenPairs = !this.playerOpened[playerIdx] && pairs.length >= 5;

        return {
            canOpen: canOpenScore || canOpenPairs,
            openType: canOpenScore ? 'score' : (canOpenPairs ? 'pair' : null),
            totalPoints,
            minReq,
            melds: canOpenScore ? pickedMelds : [],
            pairs: canOpenPairs ? pairs : []
        };
    }

    open101Hand(playerIdx) {
        const res = this.findBest101Melds(playerIdx);
        if (!res.canOpen) return { ok: false, reason: `Baraj (${this.foldMinScore}p veya 5 Çift) henüz sağlanmadı.` };

        const chosen = res.openType === 'pair' ? res.pairs : res.melds;
        const p = this.players[playerIdx];
        const removeIds = new Set();

        chosen.forEach((m, idx) => {
            m.tiles.forEach(t => removeIds.add(t.id));
            this.tableMelds.push({
                id: `meld_${Date.now()}_${playerIdx}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
                ownerIdx: playerIdx,
                ownerName: p.name,
                type: m.type,
                tiles: [...m.tiles]
            });
        });

        p.tiles = p.tiles.filter(t => !removeIds.has(t.id));
        for (let i = 0; i < 30; i++) {
            if (p.rackSlots[i] && removeIds.has(p.rackSlots[i].id)) p.rackSlots[i] = null;
        }

        const wasOpened = this.playerOpened[playerIdx];
        this.playerOpened[playerIdx] = true;
        if (!wasOpened) {
            this.playerOpenType[playerIdx] = res.openType;
            if (this.katlamali && res.openType === 'score' && res.totalPoints >= this.foldMinScore) {
                this.foldMinScore = res.totalPoints + 1;
            }
        }
        return {
            ok: true,
            openType: res.openType,
            totalPoints: res.totalPoints,
            meldsAdded: chosen.length,
            remainingCount: p.tiles.length
        };
    }

    findLayoffTarget101(playerIdx, tileId = null) {
        if (!this.playerOpened[playerIdx]) return null;
        const p = this.players[playerIdx];
        const candidates = tileId ? p.tiles.filter(t => t.id === tileId) : p.tiles;
        for (const t of candidates) {
            const eff = this.getEffectiveTile(t);
            if (eff.isRealOkey) continue;
            for (const m of this.tableMelds) {
                if (m.type === 'pair') continue;
                const mEffs = m.tiles.map(mt => this.getEffectiveTile(mt)).filter(e => !e.isRealOkey);
                if (mEffs.length === 0) continue;
                if (m.type === 'group') {
                    if (m.tiles.length < 4 && eff.value === mEffs[0].value && !mEffs.some(e => e.color === eff.color)) {
                        return { tile: t, meld: m };
                    }
                } else if (m.type === 'run') {
                    const color = mEffs[0].color;
                    if (eff.color !== color) continue;
                    const vals = mEffs.map(e => e.value).sort((a, b) => a - b);
                    const minV = vals[0];
                    const maxV = vals[vals.length - 1];
                    if (eff.value === minV - 1 || eff.value === maxV + 1) {
                        return { tile: t, meld: m };
                    }
                }
            }
        }
        return null;
    }

    layoffTile101(playerIdx, tileId = null) {
        const hit = this.findLayoffTarget101(playerIdx, tileId);
        if (!hit) return { ok: false };
        const p = this.players[playerIdx];
        hit.meld.tiles.push(hit.tile);
        if (hit.meld.type === 'run') {
            hit.meld.tiles.sort((a, b) => this.getEffectiveTile(a).value - this.getEffectiveTile(b).value);
        }
        p.tiles = p.tiles.filter(t => t.id !== hit.tile.id);
        for (let i = 0; i < 30; i++) {
            if (p.rackSlots[i] && p.rackSlots[i].id === hit.tile.id) p.rackSlots[i] = null;
        }
        return { ok: true, tile: hit.tile, meld: hit.meld, remainingCount: p.tiles.length };
    }

    getHandPenaltyPoints101(playerIdx, multiplier = 1) {
        const p = this.players[playerIdx];
        if (!p) return 0;
        if (p.tiles.length === 0) return 0;
        if (!this.playerOpened[playerIdx]) return 202 * multiplier;
        let sum = 0;
        for (const t of p.tiles) {
            const eff = this.getEffectiveTile(t);
            sum += eff.isRealOkey ? 101 : eff.value;
        }
        return sum * multiplier;
    }
}

window.OkeyEngine = OkeyEngine;
window.OkeyColor = OkeyColor;
