/**
 * Okey 3D - Three.js Görselleştirme ve 3D Animasyon Motoru
 * Yeşil çuha masa, 2 katlı ahşap ıstaka, tut-sürükle-bırak desteği,
 * sıraya göre dinamik kamera yakınlaşması, 4 oyuncunun biriken atma alanları ve dönen kemik taşlar.
 */

class OkeyRenderer {
    constructor(container, engine, audio) {
        this.container = container;
        this.engine = engine;
        this.audio = audio;

        this.scene = null;
        this.camera = null;
        this.renderer = null;

        // Taş boyutları (Türk Okey taşı oranları)
        this.tileWidth = 1.28;
        this.tileHeight = 1.88;
        this.tileDepth = 0.36;

        this.playerRackGroup = null;
        this.opponentRacks = [];
        this.deckMeshGroup = null;
        this.indicatorMesh = null;
        this.discardMeshGroups = [[], [], [], []]; // 4 oyuncunun masada biriken taş nesneleri

        // 30 slot (Üst sıra: 0-14, Alt sıra: 15-29)
        this.playerTileMeshes = new Array(30).fill(null);
        this.slotColliders = []; // Tıklama ve sürükleme algılayıcıları
        this.selectedSlotIndex = null;
        this.hoveredSlotIndex = null;

        // Tut - Sürükle - Bırak (Drag & Drop) durumu
        this.isDragging = false;
        this.draggedSlotIndex = null;
        this.draggedMesh = null;
        this.dragPlane = new THREE.Plane();
        this.planeIntersect = new THREE.Vector3();
        this.pointerDownPos = new THREE.Vector2();
        this.hasMovedPointer = false;
        this.hoverDropSlot = null;
        this.slotHighlightMesh = null;

        // Texture önbelleği
        this.textureCache = {};
        this.woodTexture = null;
        this.feltTexture = null;
        this.tileBackTexture = null;

        // Raycasting
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();

        // Kamera modları: 'FIXED_WIDE' (Sabit Geniş Açı - Varsayılan), 'BUCKSHOT' (Serbest Bakış), 'TABLE' (Kuşbakışı Masa)
        this.cameraMode = 'FIXED_WIDE';
        this.isTurnFocused = false;
        // Masayı daha ferah, geniş ve tüm rakipleri rahatça görecek şekilde ultra-geniş açılı kahvehane kamerası
        this.camOverviewPos = new THREE.Vector3(0, 22.6, 28.0);
        this.camOverviewLook = new THREE.Vector3(0, 0.25, 0.0);
        this.camTurnPos = new THREE.Vector3(0, 21.4, 27.0);
        this.camTurnLook = new THREE.Vector3(0, 0.25, 0.2);
        this.camTablePos = new THREE.Vector3(0, 30.0, 17.5);
        this.camTableLook = new THREE.Vector3(0, 0.0, 0.0);

        this.currentCamPos = new THREE.Vector3().copy(this.camOverviewPos);
        this.currentCamLook = new THREE.Vector3().copy(this.camOverviewLook);

        // Istaka Görünüm Modları: 'TABLE' (Ekranın altında, masanın önünde derli toplu durur) veya 'FOCUS' (Büyütülmüş yakın çekim)
        this.rackViewMode = 'TABLE';
        this.tableRackPos = new THREE.Vector3(0, 1.62, 13.5);
        this.tableRackRotX = -0.30;
        this.focusRackPos = new THREE.Vector3(0, 2.8, 12.0);
        this.focusRackRotX = -0.58;
        this.camFocusPos = new THREE.Vector3(0, 16.0, 21.0);
        this.camFocusLook = new THREE.Vector3(0, 1.0, 2.0);

        // Buckshot Roulette Kafa Hareketi (Yalnızca BUCKSHOT modunda aktif olur)
        this.headLookEnabled = false;
        this.headLookSensitivity = 1.0;
        this.actualCamLook = new THREE.Vector3().copy(this.camOverviewLook);

        // Masadaki 3D İkram Nesnesi (Çay, Oralet, Simit, Kupa vb.)
        this.equippedItemMesh = null;
        this.currentEquippedId = 'cay';
        this.discardTraysGroup = null;

        // 3D Etkileşim ve Tıklama/Sürükleme Algılayıcıları
        this.tableMesh = null;
        this.deckCollider = null;
        this.deckHoverRing = null;
        this.leftDiscardCollider = null;
        this.rightDiscardCollider = null;
        this.isDeckClickCandidate = false;
        this.isLeftDiscardCandidate = false;

        // Callbackler
        this.onTileSelected = null;
        this.onTileDiscardRequested = null;
        this.onFinishHandRequested = null;
        this.onDrawDeckRequested = null;
        this.onDrawDiscardRequested = null;

        this.init();
    }

    init() {
        const initSz = window.mvGetLogicalSize ? window.mvGetLogicalSize() : { w: this.container.clientWidth || window.innerWidth, h: this.container.clientHeight || window.innerHeight };
        const width = initSz.w || 800;
        const height = initSz.h || 600;

        // 1. Sahne
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0e1319);
        this.scene.fog = new THREE.FogExp2(0x0e1319, 0.014);

        // 2. Kamera (Ultra-geniş 62° ferah açıyla tüm masayı, ıstakayı ve çevreyi gören sinematik bakış)
        this.camera = new THREE.PerspectiveCamera(62, width / height, 0.1, 1000);
        this.camera.position.copy(this.camOverviewPos);
        this.camera.lookAt(this.camOverviewLook);

        // 3. Renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;

        this.container.appendChild(this.renderer.domElement);

        // Dokular
        this.createProceduralTextures();

        // Işıklandırma
        this.setupLights();

        // Masa ve Çevre
        this.createTable();

        // 4 Adet Atma Alanı (Çuha masa üzerinde invisible colliderlar)
        this.createDiscardTrays();

        // Istakalar (2 katlı gerçekçi Türk ıstakası)
        this.createPlayerRack();
        this.createOpponentRacks();

        // 3D Maket İnsanlar (Ahmet, Mehmet, Ayşe)
        if (typeof BotMannequinManager !== 'undefined') {
            this.mannequinManager = new BotMannequinManager(this.scene, this.camera, this.woodTexture);
        }

        // Masadaki 3D Kahvehane İkramı (Çay / Oralet bardağı)
        this.createEquippedItemMesh();

        // Olay dinleyicileri (Drag-drop ve hover)
        this.bindEvents();

        // Render döngüsü
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    // ==========================================
    // DOKULAR VE TAŞ YÜZEYLERİ
    // ==========================================

    createProceduralTextures() {
        const maxAniso = this.renderer.capabilities.getMaxAnisotropy ? this.renderer.capabilities.getMaxAnisotropy() : 8;

        // 1. Zümrüt Yeşili Lüks Çuha Masa Dokusu (2048x2048 Dikişsiz İtalyan Çuha Örtü)
        const feltCanvas = document.createElement('canvas');
        feltCanvas.width = 2048;
        feltCanvas.height = 2048;
        const fCtx = feltCanvas.getContext('2d');
        
        // Zengin zümrüt yeşili degrade (Masa merkezinden kenarlara doğru yumuşak kahvehane ışıklandırması)
        const feltGrad = fCtx.createRadialGradient(1024, 1024, 60, 1024, 1024, 1018);
        feltGrad.addColorStop(0, '#156538');    // Merkez aydınlık ferah zümrüt
        feltGrad.addColorStop(0.35, '#11552e'); // Orta ton yumuşak kumaş
        feltGrad.addColorStop(0.70, '#0c4424'); // Derin kadife yeşili
        feltGrad.addColorStop(0.90, '#08321a'); // Kenar çuha
        feltGrad.addColorStop(1, '#052211');    // Ahşap pervaza yakın doğal gölge ve kararma
        fCtx.fillStyle = feltGrad;
        fCtx.fillRect(0, 0, 2048, 2048);

        // İpek & yün karışımı gerçekçi mikro çuha lifleri ve dokuma (Dikişsiz, tekrarsız)
        for (let i = 0; i < 220000; i++) {
            const x = Math.random() * 2048;
            const y = Math.random() * 2048;
            const alpha = 0.014 + Math.random() * 0.032;
            fCtx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
            fCtx.fillRect(x, y, 1.8, 1.8);
        }

        // ========================================================
        // GELENEKSEL TÜRK & SELÇUKLU MOTİFLERİ (SELÇUKLU YILDIZI & KİLİM BORDÜRÜ)
        // ========================================================

        // 1. Dış Çevre: Osmanlı & Türk Kilim Bordürü (64 Dişli Geometrik Su Yolu & Kurt Dişi)
        const numBorderTeeth = 64;
        fCtx.save();
        fCtx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
        fCtx.fillStyle = 'rgba(212, 175, 55, 0.12)';
        fCtx.lineWidth = 2.5;

        fCtx.beginPath();
        for (let i = 0; i <= numBorderTeeth; i++) {
            const angle1 = (i / numBorderTeeth) * Math.PI * 2;
            const angleMid = ((i + 0.5) / numBorderTeeth) * Math.PI * 2;
            const angle2 = ((i + 1) / numBorderTeeth) * Math.PI * 2;

            const rInner = 942;
            const rOuter = 972;

            const x1 = 1024 + Math.cos(angle1) * rInner;
            const y1 = 1024 + Math.sin(angle1) * rInner;
            const xMid = 1024 + Math.cos(angleMid) * rOuter;
            const yMid = 1024 + Math.sin(angleMid) * rOuter;
            const x2 = 1024 + Math.cos(angle2) * rInner;
            const y2 = 1024 + Math.sin(angle2) * rInner;

            if (i === 0) fCtx.moveTo(x1, y1);
            fCtx.lineTo(xMid, yMid);
            fCtx.lineTo(x2, y2);
        }
        fCtx.closePath();
        fCtx.stroke();
        fCtx.fill();

        // Konsantrik Altın Telkari Dikiş Çemberleri
        [984, 974, 940, 930].forEach((r, idx) => {
            fCtx.strokeStyle = idx % 2 === 0 ? 'rgba(212, 175, 55, 0.40)' : 'rgba(212, 175, 55, 0.18)';
            fCtx.lineWidth = idx % 2 === 0 ? 3.5 : 1.5;
            fCtx.beginPath();
            fCtx.arc(1024, 1024, r, 0, Math.PI * 2);
            fCtx.stroke();
        });

        // 2. Selçuklu Sekiz Köşeli Yıldız Madalyonu (Merkez Bölge Çevresinde Zengin Geometrik Göbek)
        const drawSeljukStar = (cx, cy, rOuter, rInner, strokeStyle, fillStyle, lineWidth) => {
            fCtx.beginPath();
            for (let i = 0; i < 16; i++) {
                const angle = (i * Math.PI) / 8 - Math.PI / 2;
                const r = (i % 2 === 0) ? rOuter : rInner;
                const px = cx + Math.cos(angle) * r;
                const py = cy + Math.sin(angle) * r;
                if (i === 0) fCtx.moveTo(px, py);
                else fCtx.lineTo(px, py);
            }
            fCtx.closePath();
            if (fillStyle) {
                fCtx.fillStyle = fillStyle;
                fCtx.fill();
            }
            if (strokeStyle) {
                fCtx.strokeStyle = strokeStyle;
                fCtx.lineWidth = lineWidth || 2;
                fCtx.stroke();
            }
        };

        // Büyük dış Selçuklu madalyon yıldızı (R: 560)
        drawSeljukStar(1024, 1024, 560, 460, 'rgba(212, 175, 55, 0.35)', 'rgba(10, 48, 25, 0.25)', 3.5);
        // İkinci iç Selçuklu yıldızı (R: 520)
        drawSeljukStar(1024, 1024, 520, 430, 'rgba(212, 175, 55, 0.22)', null, 1.8);

        // 8 Işın boyunca Selçuklu Geometrik Rozet Noktaları
        for (let i = 0; i < 8; i++) {
            const starAngle = (i * Math.PI) / 4;
            const rx = 1024 + Math.cos(starAngle) * 560;
            const ry = 1024 + Math.sin(starAngle) * 560;
            fCtx.beginPath();
            fCtx.arc(rx, ry, 12, 0, Math.PI * 2);
            fCtx.fillStyle = 'rgba(212, 175, 55, 0.45)';
            fCtx.fill();
            fCtx.strokeStyle = 'rgba(255, 235, 150, 0.6)';
            fCtx.lineWidth = 2;
            fCtx.stroke();
        }

        // 3. 4 Köşede Osmanlı Klasik Lale & Hatayi Motifi (Süptil Damask Altın Filigran)
        [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach(diagAngle => {
            fCtx.save();
            fCtx.translate(1024, 1024);
            fCtx.rotate(diagAngle);

            const tulipDist = 730;
            fCtx.translate(tulipDist, 0);

            // Lale taç yaprakları (Klasik Osmanlı Lalesi Formu)
            fCtx.strokeStyle = 'rgba(212, 175, 55, 0.32)';
            fCtx.fillStyle = 'rgba(212, 175, 55, 0.08)';
            fCtx.lineWidth = 2.5;

            fCtx.beginPath();
            // Sol taç yaprağı kavisi
            fCtx.moveTo(0, -60);
            fCtx.bezierCurveTo(45, -45, 60, -15, 75, -55);
            fCtx.bezierCurveTo(55, 0, 35, 30, 0, 45);
            // Sağ taç yaprağı kavisi
            fCtx.bezierCurveTo(-35, 30, -55, 0, -75, -55);
            fCtx.bezierCurveTo(-60, -15, -45, -45, 0, -60);
            fCtx.closePath();
            fCtx.fill();
            fCtx.stroke();

            // Orta lale goncası
            fCtx.beginPath();
            fCtx.moveTo(0, -60);
            fCtx.quadraticCurveTo(18, -10, 0, 25);
            fCtx.quadraticCurveTo(-18, -10, 0, -60);
            fCtx.fillStyle = 'rgba(212, 175, 55, 0.18)';
            fCtx.fill();
            fCtx.stroke();

            // Lale yan filiz kıvrımları
            fCtx.beginPath();
            fCtx.arc(45, 15, 18, 0, Math.PI * 1.5);
            fCtx.stroke();
            fCtx.beginPath();
            fCtx.arc(-45, 15, 18, -Math.PI * 0.5, Math.PI);
            fCtx.stroke();

            fCtx.restore();
        });
        fCtx.restore();

        this.feltTexture = new THREE.CanvasTexture(feltCanvas);
        this.feltTexture.wrapS = THREE.ClampToEdgeWrapping;
        this.feltTexture.wrapT = THREE.ClampToEdgeWrapping;
        this.feltTexture.repeat.set(1, 1);
        this.feltTexture.anisotropy = maxAniso;

        // 2. Lüks Masif Türk Cevizi Dokusu (1024x512 Cilalı Hareli Ahşap)
        const woodCanvas = document.createElement('canvas');
        woodCanvas.width = 1024;
        woodCanvas.height = 512;
        const wCtx = woodCanvas.getContext('2d');

        const woodGrad = wCtx.createLinearGradient(0, 0, 1024, 512);
        woodGrad.addColorStop(0, '#2d1509');
        woodGrad.addColorStop(0.3, '#4a2512');
        woodGrad.addColorStop(0.65, '#6a381b');
        woodGrad.addColorStop(1, '#241006');
        wCtx.fillStyle = woodGrad;
        wCtx.fillRect(0, 0, 1024, 512);

        // Boyuna zengin ceviz hareleri ve halkaları
        for (let i = 0; i < 140; i++) {
            const y = Math.random() * 512;
            const isHighlight = Math.random() > 0.55;
            wCtx.strokeStyle = isHighlight ? 'rgba(125, 68, 35, 0.4)' : 'rgba(20, 8, 3, 0.45)';
            wCtx.lineWidth = 1.2 + Math.random() * 3.4;
            wCtx.beginPath();
            wCtx.moveTo(0, y);
            wCtx.bezierCurveTo(
                280, y + (Math.random() * 30 - 15),
                720, y + (Math.random() * 30 - 15),
                1024, y
            );
            wCtx.stroke();
        }
        // İnce vernik cila pırıltısı
        const varnishGrad = wCtx.createLinearGradient(0, 0, 1024, 0);
        varnishGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
        varnishGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
        varnishGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
        wCtx.fillStyle = varnishGrad;
        wCtx.fillRect(0, 0, 1024, 512);

        this.woodTexture = new THREE.CanvasTexture(woodCanvas);
        this.woodTexture.anisotropy = maxAniso;

        // 3. Lüks Selçuklu Yıldızı İşlemeli Taş Arkası Dokusu (512x768 Kemik Porselen)
        const backCanvas = document.createElement('canvas');
        backCanvas.width = 512;
        backCanvas.height = 768;
        const bCtx = backCanvas.getContext('2d');

        // Kemik / Fildişi melamin degrade zemin
        const boneGrad = bCtx.createLinearGradient(0, 0, 512, 768);
        boneGrad.addColorStop(0, '#ffffff');
        boneGrad.addColorStop(0.5, '#f8f4e9');
        boneGrad.addColorStop(1, '#e4dac3');
        bCtx.fillStyle = boneGrad;
        bCtx.fillRect(0, 0, 512, 768);

        // 3D Pahlı (Beveled) Melamin Dış Kenar Işık/Gölge Efekti
        bCtx.strokeStyle = '#ffffff';
        bCtx.lineWidth = 10;
        bCtx.strokeRect(6, 6, 500, 756);
        bCtx.strokeStyle = '#cbbba0';
        bCtx.lineWidth = 8;
        bCtx.strokeRect(12, 12, 492, 748);

        // Çift kabartma altın-sepya Selçuklu kenarlık
        bCtx.strokeStyle = '#c4b494';
        bCtx.lineWidth = 6;
        bCtx.strokeRect(24, 24, 464, 720);

        bCtx.strokeStyle = '#dfd4be';
        bCtx.lineWidth = 3;
        bCtx.strokeRect(38, 38, 436, 692);

        // Köşe Rumî / Selçuklu Rozet Süslemeleri
        [[56, 56], [456, 56], [56, 712], [456, 712]].forEach(([cx, cy]) => {
            bCtx.fillStyle = '#c4b494';
            bCtx.beginPath();
            bCtx.arc(cx, cy, 8, 0, Math.PI * 2);
            bCtx.fill();
        });

        // Merkezde Selçuklu 8 Köşeli Şampiyonluk Rozeti
        bCtx.save();
        bCtx.translate(256, 384);
        bCtx.strokeStyle = '#b8a682';
        bCtx.lineWidth = 5;
        bCtx.beginPath();
        bCtx.arc(0, 0, 102, 0, Math.PI * 2);
        bCtx.stroke();

        bCtx.strokeStyle = '#d2c5a8';
        bCtx.lineWidth = 2.5;
        bCtx.beginPath();
        bCtx.arc(0, 0, 88, 0, Math.PI * 2);
        bCtx.stroke();

        // 8 Köşeli geometrik yıldız
        this.drawStar(bCtx, 0, 0, 8, 84, 46, 'rgba(184, 166, 130, 0.28)');
        bCtx.strokeStyle = '#9e8c67';
        bCtx.lineWidth = 3;
        bCtx.stroke();

        bCtx.beginPath();
        bCtx.arc(0, 0, 22, 0, Math.PI * 2);
        bCtx.fillStyle = '#b8a682';
        bCtx.fill();
        bCtx.restore();

        this.tileBackTexture = new THREE.CanvasTexture(backCanvas);
        this.tileBackTexture.anisotropy = maxAniso;
    }

    // Taş Ön Yüzü Dokusu (512x768 Ultra HD, 3D Oyma Rölyef, Otantik Çukur Oyuk ve Canlı Türk Okeyi Renkleri)
    getTileFrontTexture(tile, isOkey = false) {
        const cacheKey = `${tile.color}_${tile.value}_${tile.isFake}_${isOkey ? 'okey' : 'norm'}`;
        if (this.textureCache[cacheKey]) {
            return this.textureCache[cacheKey];
        }

        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 768;
        const ctx = canvas.getContext('2d');

        // 1. Parlak Melamin Fildişi Kemik Zemin
        const grad = ctx.createLinearGradient(0, 0, 512, 768);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.55, '#faf7ef');
        grad.addColorStop(1, '#e8dec8');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 768);

        // Melamin Yüzey Çapraz Işık Yansıması (Subtle Gloss Sheen)
        const sheen = ctx.createLinearGradient(0, 0, 512, 420);
        sheen.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
        sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
        sheen.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, 512, 768);

        // 3D Pahlı Dış Çerçeve (Sol-Üst Işık, Sağ-Alt Gölge)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, 502, 758);

        ctx.strokeStyle = '#d5c9b0';
        ctx.lineWidth = 6;
        ctx.strokeRect(16, 16, 480, 736);

        ctx.strokeStyle = '#f2ece0';
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, 464, 720);

        // 2. GERÇEK OKEY VURGUSU (Işıltılı Altın Varak ve Köşe Yıldızları)
        if (isOkey) {
            const warm = ctx.createRadialGradient(256, 384, 40, 256, 384, 480);
            warm.addColorStop(0, 'rgba(255, 236, 130, 0.0)');
            warm.addColorStop(1, 'rgba(255, 200, 0, 0.55)');
            ctx.fillStyle = warm;
            ctx.fillRect(0, 0, 512, 768);

            ctx.save();
            ctx.shadowColor = '#ffee00';
            ctx.shadowBlur = 30;
            ctx.strokeStyle = '#ffe600';
            ctx.lineWidth = 34;
            ctx.strokeRect(17, 17, 478, 734);
            ctx.restore();
            ctx.strokeStyle = '#ff9f00';
            ctx.lineWidth = 8;
            ctx.strokeRect(38, 38, 436, 692);
            ctx.strokeStyle = '#fff7a8';
            ctx.lineWidth = 4;
            ctx.strokeRect(46, 46, 420, 676);

            ctx.fillStyle = '#3b2600';
            ctx.fillRect(70, 56, 372, 62);
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3;
            ctx.strokeRect(70, 56, 372, 62);
            ctx.fillStyle = '#ffe600';
            ctx.font = '900 44px Arial Black, Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('★ OKEY ★', 256, 102);

            ctx.fillStyle = '#3b2600';
            ctx.fillRect(70, 650, 372, 52);
            ctx.strokeRect(70, 650, 372, 52);
            [150, 256, 362].forEach(x => this.drawStar(ctx, x, 676, 5, 20, 9, '#ffe600'));

            [ [64, 150], [448, 150], [64, 620], [448, 620] ].forEach(([x, y]) => {
                this.drawStar(ctx, x, y, 5, 16, 7, '#ff9f00');
            });
        }

        if (tile.isFake) {
            // SAHTE OKEY: Selçuklu & Osmanlı Madalyonu + Otantik Çukur Oyuk
            ctx.save();
            ctx.translate(256, 295);

            // Dış 8 Köşeli Selçuklu Yıldız Halesi
            this.drawStar(ctx, 0, 0, 8, 142, 98, '#d4af37');
            ctx.strokeStyle = '#7a5805';
            ctx.lineWidth = 4;
            ctx.stroke();

            // Işınlı yakut/altın madalyon göbeği
            const sunGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 110);
            sunGrad.addColorStop(0, '#ffdf70');
            sunGrad.addColorStop(0.55, '#d35400');
            sunGrad.addColorStop(1, '#7a1c08');
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.arc(0, 0, 105, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 5;
            ctx.stroke();

            // Parlak Hilal (Crescent)
            ctx.fillStyle = '#fffdf5';
            ctx.beginPath();
            ctx.arc(-8, -4, 56, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = sunGrad;
            ctx.beginPath();
            ctx.arc(11, -10, 44, 0, Math.PI * 2);
            ctx.fill();

            // 5 Köşeli Hilal Yıldızı
            this.drawStar(ctx, 34, -10, 5, 24, 11, '#fffdf5');

            ctx.restore();

            // SAHTE OKEY Kabartma Yazısı
            ctx.font = '900 44px "Arial Black", "Trebuchet MS", sans-serif';
            ctx.fillStyle = '#7a5805';
            ctx.textAlign = 'center';
            ctx.fillText('SAHTE OKEY', 256, 488);

            // Alt kısımda gerçekçi oyuk çukur
            const cavY = 575;
            const cavGrad = ctx.createRadialGradient(246, cavY - 10, 4, 256, cavY, 34);
            cavGrad.addColorStop(0, '#8a250c');
            cavGrad.addColorStop(0.7, '#d35400');
            cavGrad.addColorStop(1, '#f39c12');
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(258, cavY + 3, 35, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = cavGrad;
            ctx.beginPath();
            ctx.arc(256, cavY, 33, 0, Math.PI * 2);
            ctx.fill();

        } else {
            // Net, zengin ve kusursuz ayrışan Türk Okeyi renk paleti
            const colorPalettes = {
                'red': {
                    main: '#d91b24',    // Canlı Yakut Kırmızısı
                    dark: '#75080d',    // Derin oyma gölgesi
                    bevel: '#9e1017',   // Oyma kenar
                    light: '#ff7878'    // Mine parıltısı
                },
                'yellow': {
                    main: '#e88900',    // Canlı Kehribar Altın Sarısı
                    dark: '#784100',
                    bevel: '#a85d00',
                    light: '#ffc966'
                },
                'blue': {
                    main: '#0277bd',    // Parlak Safir Mavisi
                    dark: '#013a63',
                    bevel: '#02558b',
                    light: '#64c8ff'
                },
                'black': {
                    main: '#181a1d',    // Obsidyen Karbon Siyahı
                    dark: '#000000',
                    bevel: '#2c3036',
                    light: '#5c6470'
                }
            };

            const pal = colorPalettes[tile.color] || colorPalettes['black'];

            // 1) 3D Oyma Rakam (Carved Enamel Number)
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = '900 246px "Arial Black", "Trebuchet MS", Impact, sans-serif';

            // Alt-sağ fildişi oyuk kenar ışığı (melaminin kazınmış dış dudağı)
            ctx.fillStyle = '#ffffff';
            ctx.fillText(tile.value.toString(), 260, 326);

            // Üst-sol derin oyuk gölgesi
            ctx.fillStyle = pal.dark;
            ctx.fillText(tile.value.toString(), 252, 314);

            // Mine boyası dikey renk geçişi
            const numGrad = ctx.createLinearGradient(0, 190, 0, 440);
            numGrad.addColorStop(0, pal.main);
            numGrad.addColorStop(0.55, pal.main);
            numGrad.addColorStop(1, pal.bevel);
            ctx.fillStyle = numGrad;
            ctx.fillText(tile.value.toString(), 256, 320);

            // İnce oyma iç kontur
            ctx.strokeStyle = pal.dark;
            ctx.lineWidth = 4;
            ctx.strokeText(tile.value.toString(), 256, 320);
            ctx.restore();

            // 2) Zarif Ayırıcı Filigran Çizgisi (Rakam ile Oyuk Arası)
            ctx.strokeStyle = '#dcd2bc';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(146, 466);
            ctx.lineTo(366, 466);
            ctx.stroke();

            // 3) OTANTİK TÜRK OKEY TAŞI YUVARLAK ÇUKURU (3D Recessed Dimple / Oyuk)
            const dotY = 554;
            const dotR = 35;

            // Çukurun dış alt-sağ fildişi parlak dudağı
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(259, dotY + 4, dotR + 3, 0, Math.PI * 2);
            ctx.fill();

            // Çukurun dış üst-sol gölge dudağı
            ctx.fillStyle = '#c8bca2';
            ctx.beginPath();
            ctx.arc(253, dotY - 3, dotR + 2, 0, Math.PI * 2);
            ctx.fill();

            // Çukur içi küresel 3D boya dolgusu
            const dimpleGrad = ctx.createRadialGradient(244, dotY - 12, 4, 256, dotY, dotR);
            dimpleGrad.addColorStop(0, pal.dark);
            dimpleGrad.addColorStop(0.55, pal.main);
            dimpleGrad.addColorStop(0.88, pal.bevel);
            dimpleGrad.addColorStop(1, pal.light);

            ctx.fillStyle = dimpleGrad;
            ctx.beginPath();
            ctx.arc(256, dotY, dotR, 0, Math.PI * 2);
            ctx.fill();

            // Çukur içindeki alt-sağ mine parlama noktası
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.beginPath();
            ctx.arc(266, dotY + 11, 11, 0, Math.PI * 2);
            ctx.fill();

            // Yanlarda iki adet küçük oyma denge noktası
            [-128, 128].forEach(dx => {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(256 + dx + 1.5, dotY + 2, 10, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = pal.main;
                ctx.beginPath();
                ctx.arc(256 + dx, dotY, 9.5, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        const texture = new THREE.CanvasTexture(canvas);
        const maxAniso = this.renderer.capabilities.getMaxAnisotropy ? this.renderer.capabilities.getMaxAnisotropy() : 8;
        texture.anisotropy = maxAniso;
        this.textureCache[cacheKey] = texture;
        return texture;
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
        let rot = Math.PI / 2 * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(cx, cy - outerRadius);
        for (let i = 0; i < spikes; i++) {
            x = cx + Math.cos(rot) * outerRadius;
            y = cy + Math.sin(rot) * outerRadius;
            ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            ctx.lineTo(x, y);
            rot += step;
        }
        ctx.lineTo(cx, cy - outerRadius);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
    }

    // ==========================================
    // IŞIKLANDIRMA (Lüks Kahvehane Aydınlatması)
    // ==========================================

    setupLights() {
        // Sıcak ortam ışığı
        const ambientLight = new THREE.AmbientLight(0xfff7ea, 0.62);
        this.scene.add(ambientLight);

        // Ana Anahtar Işık (Güneş / Avize Doğal Açısı)
        const mainLight = new THREE.DirectionalLight(0xfffaee, 0.82);
        mainLight.position.set(8, 28, 16);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 1;
        mainLight.shadow.camera.far = 75;
        mainLight.shadow.camera.left = -30;
        mainLight.shadow.camera.right = 30;
        mainLight.shadow.camera.top = 30;
        mainLight.shadow.camera.bottom = -30;
        mainLight.shadow.bias = -0.0003;
        mainLight.shadow.radius = 2.2;
        this.scene.add(mainLight);

        // Dolgu Işığı (Hafif Serin Mavi Gölge Yumuşatması)
        const fillLight = new THREE.DirectionalLight(0xdce7f5, 0.32);
        fillLight.position.set(-16, 20, -12);
        this.scene.add(fillLight);

        // Masa Üstü Sıcak Spot Işığı (Çuha ve Taşları Parlatan VIP Kahvehane Armatürü)
        const tableSpot = new THREE.SpotLight(0xffe2aa, 0.58, 38, Math.PI / 3.2, 0.55, 1.2);
        tableSpot.position.set(0, 15, 0);
        tableSpot.target.position.set(0, 0, 0);
        this.scene.add(tableSpot);
        this.scene.add(tableSpot.target);
    }

    // ==========================================
    // MASA (Zümrüt Yeşili Çuha ve Masif Ceviz Pervaz)
    // ==========================================

    createTable() {
        // 1. Zümrüt Yeşili Çuha Masa Tablası
        const tableGeo = new THREE.CylinderGeometry(23, 23, 0.8, 96);
        const feltMat = new THREE.MeshStandardMaterial({
            map: this.feltTexture,
            roughness: 0.88,
            metalness: 0.04
        });
        const tableMesh = new THREE.Mesh(tableGeo, feltMat);
        tableMesh.position.y = -0.4;
        tableMesh.receiveShadow = true;
        tableMesh.userData = { isTable: true };
        this.tableMesh = tableMesh;
        this.tableFeltMat = feltMat;
        this.scene.add(tableMesh);

        // 2. Masif Ceviz Ahşap Pervaz
        const rimGeo = new THREE.TorusGeometry(23.2, 0.7, 16, 96);
        const rimMat = new THREE.MeshStandardMaterial({
            map: this.woodTexture,
            roughness: 0.36,
            metalness: 0.08
        });
        const rimMesh = new THREE.Mesh(rimGeo, rimMat);
        rimMesh.rotation.x = Math.PI / 2;
        rimMesh.position.y = 0;
        rimMesh.receiveShadow = true;
        this.tableRimMat = rimMat;
        this.scene.add(rimMesh);

        // 3. Altın İşlemeli İç Çerçeve Şeridi
        const goldTrimGeo = new THREE.TorusGeometry(22.45, 0.05, 8, 96);
        const goldTrimMat = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            metalness: 0.86,
            roughness: 0.18
        });
        const goldTrim = new THREE.Mesh(goldTrimGeo, goldTrimMat);
        goldTrim.rotation.x = Math.PI / 2;
        goldTrim.position.y = 0.02;
        this.scene.add(goldTrim);

        // 4. Yeniden Tasarlanan Zengin Merkez Deste & El Açma Alanı (Center Drop Zone)
        this.centerZoneGroup = new THREE.Group();
        this.centerZoneGroup.position.set(0, 0, 0);

        // A) Merkez koyu kadife çuha göbek halısı (Radius: 4.8)
        const centerDiscGeo = new THREE.CircleGeometry(4.8, 64);
        const centerDiscMat = new THREE.MeshStandardMaterial({
            color: 0x0a381d,
            roughness: 0.82,
            metalness: 0.05
        });
        const centerDisc = new THREE.Mesh(centerDiscGeo, centerDiscMat);
        centerDisc.rotation.x = -Math.PI / 2;
        centerDisc.position.y = 0.012;
        centerDisc.receiveShadow = true;
        this.centerZoneGroup.add(centerDisc);

        // B) Parlak Türk pirinci dış altın çerçeve
        const outerGoldRingGeo = new THREE.RingGeometry(4.72, 4.86, 64);
        const goldRingMat = new THREE.MeshStandardMaterial({
            color: 0xd4af37,
            metalness: 0.88,
            roughness: 0.2
        });
        const outerGoldRing = new THREE.Mesh(outerGoldRingGeo, goldRingMat);
        outerGoldRing.rotation.x = -Math.PI / 2;
        outerGoldRing.position.y = 0.016;
        this.centerZoneGroup.add(outerGoldRing);

        // C) İç zarif altın yiv halkası
        const innerGoldRingGeo = new THREE.RingGeometry(4.44, 4.52, 64);
        const innerGoldRing = new THREE.Mesh(innerGoldRingGeo, goldRingMat);
        innerGoldRing.rotation.x = -Math.PI / 2;
        innerGoldRing.position.y = 0.016;
        this.centerZoneGroup.add(innerGoldRing);

        // D) 4 Köşe Altın Yıldız / Rozet Kakmaları
        [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach(angle => {
            const studGeo = new THREE.BoxGeometry(0.18, 0.18, 0.04);
            const stud = new THREE.Mesh(studGeo, goldRingMat);
            stud.position.set(Math.cos(angle) * 4.62, 0.02, Math.sin(angle) * 4.62);
            stud.rotation.y = -angle + Math.PI / 4;
            this.centerZoneGroup.add(stud);
        });

        // E) Sürükleme esnasında yanan yumuşak altın parıltı halesi (Glow Indicator)
        const glowRingGeo = new THREE.RingGeometry(4.35, 4.95, 64);
        const glowRingMat = new THREE.MeshBasicMaterial({
            color: 0xf1c40f,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.18,
            depthWrite: false
        });
        this.centerZoneGlowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
        this.centerZoneGlowRing.rotation.x = -Math.PI / 2;
        this.centerZoneGlowRing.position.y = 0.022;
        this.centerZoneGroup.add(this.centerZoneGlowRing);

        this.scene.add(this.centerZoneGroup);
    }

    // ==========================================
    // 4 ADET 3D AHŞAP ATMA TABLASI (TEPSİLER)
    // ==========================================

    createDiscardTrays() {
        this.discardTraysGroup = new THREE.Group();

        // Şeffaf/Görünmez etkileşim algılayıcıları (Kahverengi çerçeveler kaldırıldı, masa düz yeşil çuha örtü olarak temiz tutuldu)
        const invisibleColliderMat = new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false
        });

        // 1. Sol oyuncu (Ayşe) atma alanı - Yandan Al algılayıcısı
        const leftBox = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.5, 5.2), invisibleColliderMat);
        leftBox.position.set(-8.8, 0.5, 0.4);
        leftBox.userData = { isLeftDiscardTray: true };
        this.leftDiscardCollider = leftBox;
        this.discardTraysGroup.add(leftBox);

        // 2. Sağ oyuncu (Siz) atma alanı - Taşı At algılayıcısı
        const rightBox = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.5, 5.2), invisibleColliderMat);
        rightBox.position.set(8.8, 0.5, 0.4);
        rightBox.userData = { isRightDiscardTray: true };
        this.rightDiscardCollider = rightBox;
        this.discardTraysGroup.add(rightBox);

        this.scene.add(this.discardTraysGroup);
    }

    // ==========================================
    // 2 KATLI GERÇEKÇİ OYUNCU ISTAKASI
    // ==========================================

    createPlayerRack() {
        this.playerRackGroup = new THREE.Group();
        // Varsayılan olarak masada doğal oturan pozisyon
        this.playerRackGroup.position.copy(this.tableRackPos);
        this.playerRackGroup.rotation.x = this.tableRackRotX;

        const rackWidth = 23.2;
        const rackHeight = 5.6;

        const woodMat = new THREE.MeshStandardMaterial({
            map: this.woodTexture,
            roughness: 0.38,
            metalness: 0.06,
            emissive: 0x4a2410,
            emissiveMap: this.woodTexture,
            emissiveIntensity: 0.7
        });
        const darkWood = new THREE.MeshStandardMaterial({
            color: 0x6b3a1c,
            roughness: 0.5,
            emissive: 0x2a1408,
            emissiveIntensity: 0.6
        });
        const brassMat = new THREE.MeshStandardMaterial({
            color: 0xf1c40f,
            metalness: 0.88,
            roughness: 0.16
        });
        const velvetMat = new THREE.MeshStandardMaterial({
            color: 0x7a1f2b,
            roughness: 0.85,
            emissive: 0x2a0a0e,
            emissiveIntensity: 0.5
        });
        this.rackMats = { woodMat, darkWood, brassMat, velvetMat };

        // 1. Ana Tahta Gövdesi (Lüks Masif Ceviz Blok)
        const board = new THREE.Mesh(new THREE.BoxGeometry(rackWidth, rackHeight, 0.48), woodMat);
        board.position.z = 0;
        board.castShadow = true;
        board.receiveShadow = true;
        board.userData = { isPlayerRack: true };
        this.playerRackGroup.add(board);

        // 2. Alt Kat ve Orta Kat Destek Çıtaları (Kadife Tabanlı Oluklar)
        const ledgeGeo = new THREE.BoxGeometry(rackWidth, 0.36, 0.72);
        const ledgeBottom = new THREE.Mesh(ledgeGeo, darkWood);
        ledgeBottom.position.set(0, -2.55, 0.3);
        ledgeBottom.userData = { isPlayerRack: true };
        this.playerRackGroup.add(ledgeBottom);

        const velvetBottom = new THREE.Mesh(new THREE.BoxGeometry(rackWidth - 0.2, 0.05, 0.58), velvetMat);
        velvetBottom.position.set(0, -2.36, 0.3);
        this.playerRackGroup.add(velvetBottom);

        const ledgeMid = new THREE.Mesh(ledgeGeo, darkWood);
        ledgeMid.position.set(0, 0.05, 0.3);
        ledgeMid.userData = { isPlayerRack: true };
        this.playerRackGroup.add(ledgeMid);

        const velvetMid = new THREE.Mesh(new THREE.BoxGeometry(rackWidth - 0.2, 0.05, 0.58), velvetMat);
        velvetMid.position.set(0, 0.24, 0.3);
        this.playerRackGroup.add(velvetMid);

        // 3. Üst Kenarlık
        const rimTop = new THREE.Mesh(new THREE.BoxGeometry(rackWidth, 0.32, 0.62), darkWood);
        rimTop.position.set(0, 2.65, 0.25);
        rimTop.userData = { isPlayerRack: true };
        this.playerRackGroup.add(rimTop);

        // 4. Yan Pervazlar
        const sideGeo = new THREE.BoxGeometry(0.55, rackHeight, 0.88);
        [-1, 1].forEach(s => {
            const side = new THREE.Mesh(sideGeo, darkWood);
            side.position.set(s * (rackWidth / 2), 0, 0.2);
            side.userData = { isPlayerRack: true };
            this.playerRackGroup.add(side);
        });

        // 5. Pirinç Köşe Kalkanları ve Kubbeli Perçinler (4 Köşede Altın Koruyucu Kelepçeler)
        const rivetGeo = new THREE.SphereGeometry(0.11, 12, 12);
        [-1, 1].forEach(sx => {
            [-1, 1].forEach(sy => {
                const cornerGeo = new THREE.BoxGeometry(0.85, 0.85, 0.95);
                const corner = new THREE.Mesh(cornerGeo, brassMat);
                corner.position.set(sx * (rackWidth / 2 - 0.25), sy * (rackHeight / 2 - 0.25), 0.22);
                corner.userData = { isPlayerRack: true };
                this.playerRackGroup.add(corner);

                // Köşe perçini (rivet)
                const rivet = new THREE.Mesh(rivetGeo, brassMat);
                rivet.position.set(sx * (rackWidth / 2 - 0.25), sy * (rackHeight / 2 - 0.25), 0.71);
                this.playerRackGroup.add(rivet);
            });
        });

        // 6. Arka Destek Ayakları (Masada açılı durmasını sağlayan ıstaka ayakları)
        [-7.5, 7.5].forEach(x => {
            const footGeo = new THREE.BoxGeometry(0.65, 2.3, 1.0);
            const foot = new THREE.Mesh(footGeo, darkWood);
            foot.position.set(x, -2.0, -0.85);
            foot.rotation.x = 0.30;
            foot.castShadow = true;
            this.playerRackGroup.add(foot);
        });

        // 7. Ön Pirinç Amblem Şeridi & Selçuklu Elmas Rozeti
        const emblemGeo = new THREE.BoxGeometry(4.4, 0.18, 0.08);
        const emblem = new THREE.Mesh(emblemGeo, brassMat);
        emblem.position.set(0, -2.58, 0.67);
        this.playerRackGroup.add(emblem);

        const diamondGeo = new THREE.BoxGeometry(0.28, 0.28, 0.11);
        const diamond = new THREE.Mesh(diamondGeo, brassMat);
        diamond.position.set(0, -2.58, 0.68);
        diamond.rotation.z = Math.PI / 4;
        this.playerRackGroup.add(diamond);

        // Orta raf altın ince kakma şeridi
        const midTrimGeo = new THREE.BoxGeometry(rackWidth - 1.2, 0.06, 0.06);
        const midTrim = new THREE.Mesh(midTrimGeo, brassMat);
        midTrim.position.set(0, -0.02, 0.67);
        this.playerRackGroup.add(midTrim);

        // 30 ADET SLOT ALGILAYICI (COLLIDER):
        this.slotColliders = [];
        const slotBoxGeo = new THREE.BoxGeometry(1.36, 1.95, 0.45);
        const invisibleMat = new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false
        });

        for (let i = 0; i < 30; i++) {
            const slotMesh = new THREE.Mesh(slotBoxGeo, invisibleMat);
            const pos = this.getSlotLocalPosition(i);
            slotMesh.position.copy(pos);
            slotMesh.userData = { slotIndex: i, isSlotCollider: true };
            this.playerRackGroup.add(slotMesh);
            this.slotColliders.push(slotMesh);
        }

        // Sürükleme hedefi vurgulayıcı altın çerçeve (Drop indicator)
        const highlightGeo = new THREE.BoxGeometry(1.46, 2.05, 0.4);
        const highlightMat = new THREE.MeshBasicMaterial({
            color: 0xf1c40f,
            wireframe: true,
            visible: false
        });
        this.slotHighlightMesh = new THREE.Mesh(highlightGeo, highlightMat);
        this.playerRackGroup.add(this.slotHighlightMesh);

        this.scene.add(this.playerRackGroup);
    }

    // ==========================================
    // RAKİPLERİN ISTAKALARI
    // ==========================================

    applyRackSkin(skin) {
        if (!this.rackMats || !skin) return;
        const { woodMat, darkWood, brassMat, velvetMat } = this.rackMats;
        woodMat.color.set(skin.wood);
        if (skin.boost) woodMat.color.multiplyScalar(skin.boost);
        woodMat.roughness = skin.roughness !== undefined ? skin.roughness : 0.32;
        woodMat.metalness = skin.metalness !== undefined ? skin.metalness : 0.08;
        darkWood.color.set(skin.dark);
        brassMat.color.set(skin.trim);
        velvetMat.color.set(skin.velvet || 0x140804);
        woodMat.needsUpdate = true;
    }

    oppTileLocalPos(i) {
        if (i === 14) {
            // Bot taş çektiğinde 15. taş üst rafın sağ ucuna konur
            return new THREE.Vector3(4 * 1.05, 1.72, 0.18);
        }
        const isUpper = i < 7;
        const col = isUpper ? (i - 3) : ((i - 7) - 3);
        const x = col * 1.05;
        const y = isUpper ? 1.72 : 0.82;
        const z = isUpper ? 0.18 : -0.04;
        return new THREE.Vector3(x, y, z);
    }

    hideOpponentRacks() {
        (this.opponentRacks || []).forEach((g, idx) => {
            if (g) {
                g.visible = true;
                this.resetOpponentRackTiles(idx + 1);
            }
        });
    }

    resetOpponentRackTiles(botIdx) {
        if (!botIdx || botIdx < 1 || botIdx > 3 || !this.opponentRacks[botIdx - 1]) return;
        const oppGroup = this.opponentRacks[botIdx - 1];
        const toRemove = [];
        oppGroup.children.forEach(c => {
            if (c.userData && c.userData.isOppTile) toRemove.push(c);
        });
        toRemove.forEach(m => oppGroup.remove(m));

        for (let i = 0; i < 15; i++) {
            const tileMesh = this.createBaseTileMesh();
            tileMesh.scale.setScalar(0.68);
            const pos = this.oppTileLocalPos(i);
            tileMesh.position.copy(pos);
            tileMesh.rotation.set(-0.25, Math.PI, 0); // Kapalı, arkası masaya dönük
            tileMesh.userData = { isOppTile: true, oppTileIndex: i };
            tileMesh.visible = (i < 14);
            oppGroup.add(tileMesh);
        }
    }

    syncOpponentRackTiles() {
        if (!this.engine || this.engine.gameOver || !this.opponentRacks) return;
        for (let botIdx = 1; botIdx <= 3; botIdx++) {
            const oppGroup = this.opponentRacks[botIdx - 1];
            const player = this.engine.players[botIdx];
            if (!oppGroup || !player) continue;
            const count = player.tiles ? player.tiles.length : 14;
            oppGroup.children.forEach(c => {
                if (c.userData && c.userData.isOppTile && typeof c.userData.oppTileIndex === 'number') {
                    c.visible = (c.userData.oppTileIndex < count);
                }
            });
        }
    }

    createOpponentRacks() {
        const configs = [
            { pos: [11.2, 0.1, 0], rotY: -Math.PI / 2, name: 'Ahmet' },   // 1: Sağ Bot (Ahmet)
            { pos: [0, 0.1, -11.2], rotY: 0, name: 'Mehmet' },             // 2: Karşı Bot (Mehmet)
            { pos: [-11.2, 0.1, 0], rotY: Math.PI / 2, name: 'Ayşe' }      // 3: Sol Bot (Ayşe)
        ];

        const brassMat = new THREE.MeshStandardMaterial({
            color: 0xf1c40f,
            metalness: 0.90,
            roughness: 0.18
        });

        const darkWood = new THREE.MeshStandardMaterial({
            color: 0x1f0e06,
            roughness: 0.45
        });

        const velvetMat = new THREE.MeshStandardMaterial({
            color: 0x6b1520,
            roughness: 0.85
        });

        const rackMat = new THREE.MeshStandardMaterial({
            map: this.woodTexture,
            roughness: 0.35,
            metalness: 0.08
        });

        const rackLen = 14.8;

        configs.forEach((cfg, idx) => {
            const oppGroup = new THREE.Group();
            oppGroup.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
            oppGroup.rotation.y = cfg.rotY;

            // 1. Masaya oturan sağlam masif ahşap taban
            const baseGeo = new THREE.BoxGeometry(rackLen, 0.35, 1.4);
            const baseMesh = new THREE.Mesh(baseGeo, rackMat);
            baseMesh.position.set(0, 0.18, -0.10);
            baseMesh.castShadow = true;
            baseMesh.receiveShadow = true;
            oppGroup.add(baseMesh);

            // 2. Masaya bakan eğimli masif ahşap sırtlık (Lüks ceviz ıstaka gövdesi)
            const backGeo = new THREE.BoxGeometry(rackLen, 2.3, 0.30);
            const backBoard = new THREE.Mesh(backGeo, rackMat);
            backBoard.position.set(0, 1.15, 0.35);
            backBoard.rotation.x = -0.25;
            backBoard.castShadow = true;
            backBoard.receiveShadow = true;
            oppGroup.add(backBoard);

            // Masaya bakan sırtlık üzerinde pirinç kulüp plakası
            const backPlaque = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.06), brassMat);
            backPlaque.position.set(0, 1.22, 0.52);
            backPlaque.rotation.x = -0.25;
            oppGroup.add(backPlaque);

            // 3. İki katlı kadife/koyu ahşap oluk çıtaları
            // Alt kat çıtası, kadife yatağı & ön tutucusu
            const ledgeBottom = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.2, 0.22, 0.50), darkWood);
            ledgeBottom.position.set(0, 0.32, -0.25);
            oppGroup.add(ledgeBottom);

            const velvetBottom = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.3, 0.04, 0.42), velvetMat);
            velvetBottom.position.set(0, 0.44, -0.24);
            oppGroup.add(velvetBottom);

            const lipBottom = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.2, 0.18, 0.12), darkWood);
            lipBottom.position.set(0, 0.42, -0.50);
            oppGroup.add(lipBottom);

            // Üst kat çıtası, kadife yatağı & ön tutucusu
            const ledgeTop = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.2, 0.22, 0.50), darkWood);
            ledgeTop.position.set(0, 1.25, -0.05);
            oppGroup.add(ledgeTop);

            const velvetTop = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.3, 0.04, 0.42), velvetMat);
            velvetTop.position.set(0, 1.37, -0.04);
            oppGroup.add(velvetTop);

            const lipTop = new THREE.Mesh(new THREE.BoxGeometry(rackLen - 0.2, 0.18, 0.12), darkWood);
            lipTop.position.set(0, 1.35, -0.30);
            oppGroup.add(lipTop);

            // 4. Pirinç Altın Köşe Kapakları ve Kenar Pervazları
            [-1, 1].forEach(sx => {
                const sideWood = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.35, 1.45), darkWood);
                sideWood.position.set(sx * (rackLen / 2), 1.15, -0.05);
                oppGroup.add(sideWood);

                // Alt pirinç köşe kalkanı
                const brassCorner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.60, 1.50), brassMat);
                brassCorner.position.set(sx * (rackLen / 2), 0.32, -0.05);
                oppGroup.add(brassCorner);

                // Üst pirinç kelepçe
                const brassTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 1.50), brassMat);
                brassTop.position.set(sx * (rackLen / 2), 2.22, -0.05);
                oppGroup.add(brassTop);
            });

            // 5. 14+1 Adet Kapalı Okey Taşı (7 Üst Kat, 7 Alt Kat + 1 Çekilen Taş Slotu)
            for (let i = 0; i < 15; i++) {
                const tileMesh = this.createBaseTileMesh();
                tileMesh.scale.setScalar(0.68);
                const pos = this.oppTileLocalPos(i);
                tileMesh.position.copy(pos);
                tileMesh.rotation.set(-0.25, Math.PI, 0); // Kapalı, oyuncuya sırtı dönük
                tileMesh.userData = { isOppTile: true, oppTileIndex: i };
                tileMesh.visible = (i < 14);
                oppGroup.add(tileMesh);
            }

            // Rakip ıstakaları DAİMA masada görünür!
            oppGroup.visible = true;
            this.scene.add(oppGroup);
            this.opponentRacks.push(oppGroup);
        });
    }

    /**
     * Kazanan Rakibin Elini Masada Yüzü Açık Göster
     * (Levent veya Ahmet kazandığında elindeki perleri 3D ıstakasında yüzü yukarı çevirir)
     */
    revealOpponentWinningHand(botIdx, tiles) {
        if (!botIdx || botIdx < 1 || botIdx > 3 || !this.opponentRacks[botIdx - 1]) return;
        const oppGroup = this.opponentRacks[botIdx - 1];
        if (!tiles || tiles.length === 0) return;
        oppGroup.visible = true;

        // Eski kapalı taşları temizle
        const toRemove = [];
        oppGroup.children.forEach(child => {
            if (child.userData && child.userData.isOppTile) toRemove.push(child);
        });
        toRemove.forEach(m => oppGroup.remove(m));

        // 14 kazanan taşı yüzü masaya ve oyuncuya bakacak şekilde aç
        tiles.slice(0, 14).forEach((tile, i) => {
            const isOkey = this.engine ? this.engine.isRealOkey(tile) : false;
            const tileMesh = this.createBaseTileMesh(tile, isOkey);
            tileMesh.scale.setScalar(0.68);
            const pos = this.oppTileLocalPos(i);
            tileMesh.position.copy(pos);
            tileMesh.rotation.set(-0.25, Math.PI, 0); // Başlangıçta kapalı
            tileMesh.userData = { isOppTile: true, oppTileIndex: i };
            oppGroup.add(tileMesh);

            // Çevrilme animasyonu (kapalıdan açığa dönerek masaya açılır)
            new TWEEN.Tween(tileMesh.rotation)
                .to({ y: 0, x: -0.25 }, 400 + i * 35)
                .easing(TWEEN.Easing.Back.Out)
                .start();

            new TWEEN.Tween(tileMesh.position)
                .to({ y: pos.y + 0.35 }, 240 + i * 25)
                .yoyo(true)
                .repeat(1)
                .start();
        });
    }

    toggleRackView(forcedMode = null) {
        const targetMode = forcedMode || (this.rackViewMode === 'TABLE' ? 'FOCUS' : 'TABLE');
        this.rackViewMode = targetMode;

        const targetRackPos = (targetMode === 'TABLE') ? this.tableRackPos : this.focusRackPos;
        const targetRackRotX = (targetMode === 'TABLE') ? this.tableRackRotX : this.focusRackRotX;

        // Istakayı masadan göz hizasına ya da masaya yumuşakça hareket ettir
        new TWEEN.Tween(this.playerRackGroup.position)
            .to(targetRackPos, 360)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();

        new TWEEN.Tween(this.playerRackGroup.rotation)
            .to({ x: targetRackRotX }, 360)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();

        // Kamera da hafifçe yumuşak uyum sağlasın
        const targetCamPos = (targetMode === 'TABLE') ? this.camOverviewPos : this.camFocusPos;
        const targetCamLook = (targetMode === 'TABLE') ? this.camOverviewLook : this.camFocusLook;

        new TWEEN.Tween(this.currentCamPos)
            .to(targetCamPos, 360)
            .easing(TWEEN.Easing.Cubic.Out)
            .onUpdate(() => this.camera.position.copy(this.currentCamPos))
            .start();

        new TWEEN.Tween(this.currentCamLook)
            .to(targetCamLook, 360)
            .easing(TWEEN.Easing.Cubic.Out)
            .onUpdate(() => this.camera.lookAt(this.currentCamLook))
            .start();

        this.updateRackViewButtonUI();

        if (this.audio) {
            this.audio.playTileClack(0.4);
        }
    }

    updateRackViewButtonUI() {
        const btn = document.getElementById('btn-toggle-rack-view');
        if (btn) {
            const zIn = (typeof OkeyIcons !== 'undefined') ? OkeyIcons.zoomIn : '';
            const zOut = (typeof OkeyIcons !== 'undefined') ? OkeyIcons.zoomOut : '';
            btn.innerHTML = (this.rackViewMode === 'TABLE') ? `${zIn} <span>Istakayı Büyüt</span>` : `${zOut} <span>Masaya Dön</span>`;
            btn.title = (this.rackViewMode === 'TABLE') 
                ? 'Istakayı yakından görmek için büyüt (Boşluk tuşu)' 
                : 'Masayı geniş açıdan görmek için masaya dön (Boşluk tuşu)';
            btn.classList.toggle('active-mode', this.rackViewMode === 'FOCUS');
        }
    }

    // ==========================================
    // MASADAKİ 3D İKRAM NESNESİ (ÇAY, ORALET, SİMİT VB.)
    // ==========================================

    createEquippedItemMesh() {
        this.equippedItemGroup = new THREE.Group();
        this.equippedItemGroup.position.set(-14.8, 0.05, 11.2); // Masada ıstakanın hemen sol yanında, net ve ferah görünen konum
        this.equippedItemGroup.scale.set(1.5, 1.5, 1.5);

        // Ahşap cilalı altlık (bardak altlığı)
        const coasterGeo = new THREE.CylinderGeometry(1.35, 1.4, 0.1, 32);
        const coasterMat = new THREE.MeshStandardMaterial({ map: this.woodTexture, roughness: 0.35 });
        const coasterMesh = new THREE.Mesh(coasterGeo, coasterMat);
        coasterMesh.position.y = 0.05;
        coasterMesh.receiveShadow = true;
        this.equippedItemGroup.add(coasterMesh);

        // Altın yiv halkası
        const ringGeo = new THREE.TorusGeometry(1.2, 0.03, 8, 32);
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
        const ringMesh = new THREE.Mesh(ringGeo, goldMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.y = 0.105;
        this.equippedItemGroup.add(ringMesh);

        // İkram modelini tutacak alt grup
        this.equippedItemContent = new THREE.Group();
        this.equippedItemContent.position.y = 0.1;
        this.equippedItemGroup.add(this.equippedItemContent);

        // Tıklama ve Hover Algılayıcı Görünmez Silindir (Collider)
        const hitGeo = new THREE.CylinderGeometry(1.55, 1.55, 2.8, 16);
        const hitMat = new THREE.MeshBasicMaterial({ visible: false });
        this.equippedItemCollider = new THREE.Mesh(hitGeo, hitMat);
        this.equippedItemCollider.position.y = 1.25;
        this.equippedItemGroup.add(this.equippedItemCollider);

        // Hover Parlama Halkası
        const hoverRingGeo = new THREE.RingGeometry(1.36, 1.54, 32);
        const hoverRingMat = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.0
        });
        this.equippedItemHoverRing = new THREE.Mesh(hoverRingGeo, hoverRingMat);
        this.equippedItemHoverRing.rotation.x = -Math.PI / 2;
        this.equippedItemHoverRing.position.y = 0.08;
        this.equippedItemGroup.add(this.equippedItemHoverRing);

        this.scene.add(this.equippedItemGroup);

        // Oyuncunun 1. Şahıs (First-Person) 3D Eli & Kolu (İkramla etkileşime geçince uzanır)
        this._buildFirstPersonPlayerHand();
        this.isInteractingWithItem = false;

        // Başlangıç ikramını yükle
        this.updateEquippedItem(this.currentEquippedId || 'cay');
    }

    _buildFirstPersonPlayerHand() {
        this.fpPlayerArmGroup = new THREE.Group();
        this.fpPlayerArmGroup.visible = false;
        this.fpPlayerArmGroup.position.set(-7.5, -1.5, 19.5);

        const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.45, metalness: 0.04 });
        const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
        const cuffMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });

        // Ön kol (Ceket kolu)
        const sleeveGeo = new THREE.CylinderGeometry(0.46, 0.56, 3.8, 18);
        sleeveGeo.rotateX(Math.PI / 2);
        const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
        sleeve.position.set(0, 0, 2.1);
        sleeve.castShadow = true;
        this.fpPlayerArmGroup.add(sleeve);

        // Gömlek manşeti
        const cuffGeo = new THREE.CylinderGeometry(0.43, 0.45, 0.36, 18);
        cuffGeo.rotateX(Math.PI / 2);
        const cuff = new THREE.Mesh(cuffGeo, cuffMat);
        cuff.position.set(0, 0, 0.15);
        this.fpPlayerArmGroup.add(cuff);

        // El / Avuç içi
        const palmGeo = new THREE.SphereGeometry(0.48, 18, 14);
        palmGeo.scale(1.05, 0.65, 1.25);
        const palm = new THREE.Mesh(palmGeo, skinMat);
        palm.position.set(0, -0.02, -0.35);
        palm.castShadow = true;
        this.fpPlayerArmGroup.add(palm);

        // Kavrayan parmaklar
        [-0.26, -0.09, 0.09, 0.26].forEach(ox => {
            const fGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.55, 10);
            fGeo.rotateX(Math.PI / 2);
            const f = new THREE.Mesh(fGeo, skinMat);
            f.position.set(ox, -0.06, -0.88);
            f.rotation.y = -ox * 0.6;
            f.rotation.x = 0.25;
            this.fpPlayerArmGroup.add(f);
        });

        // Başparmak
        const thumbGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.48, 10);
        thumbGeo.rotateZ(-Math.PI / 4);
        const thumb = new THREE.Mesh(thumbGeo, skinMat);
        thumb.position.set(0.46, 0.04, -0.45);
        this.fpPlayerArmGroup.add(thumb);

        this.scene.add(this.fpPlayerArmGroup);
    }

    interactWithEquippedItem() {
        if (this.isInteractingWithItem || !this.equippedItemContent || !this.equippedItemGroup) return;
        this.isInteractingWithItem = true;

        const itemId = this.currentEquippedId || 'cay';
        if (this.audio && this.audio.playItemInteractSound) {
            this.audio.playItemInteractSound(itemId);
        }

        // İkrama özel mesaj ve efekt bilgileri
        const messages = {
            cay: { msg: '☕ Tavşan kanı çayından sıcacık bir yudum aldın! İçini ısıttı.', reply: 'Afiyet şeker olsun komşu! ☕' },
            oralet: { msg: '🍊 Sıcak portakal oraletinden keyifli bir yudum aldın!', reply: 'Mis gibi portakal koktu, yarasın! 🍊' },
            kahve: { msg: '☕ Közde bol köpüklü Türk kahvenden bir yudum aldın! (40 yıl hatırı var)', reply: 'Kahve köpüklüymüş, afiyet olsun ustam! ☕' },
            simit: { msg: '🥯 Sıcak çıtır sokak simidinden lezzetli bir ısırık aldın!', reply: 'Çayla simit gibisi yok, afiyet olsun! 🥯' },
            gazoz: { msg: '🍾 Buz gibi mahalle gazozundan ferahlatıcı bir yudum aldın!', reply: 'Oh, buz gibi gazoz ferahlattı! 🍾' },
            lahmacun: { msg: '🍋 Bol limonlu taş fırın lahmacundan lezzetli bir lokma aldın!', reply: 'Limonu bol sık ustam, afiyet olsun! 🍋' },
            tesbih: { msg: '📿 Kehribar usta tesbihini şıkırdatarak çektin, masaya ağırlığını koydun!', reply: 'Tesbih de kehribarmış ha, yakıştı ustam! 📿' },
            nargile: { msg: '💨 Közlü elma nargilenden derin bir nefes çektin, dumanı tüttü!', reply: 'Elma nargilesi de fena tütüyor ha, keyfin bol olsun! 💨' }
        };
        const info = messages[itemId] || messages.cay;

        if (window.okeyGameApp && window.okeyGameApp.notify) {
            window.okeyGameApp.notify(info.msg, 'success');
        }

        // Online modda ise arkadaşlara da sohbet/bildirim olarak gösterilebilir
        const content = this.equippedItemContent;
        const arm = this.fpPlayerArmGroup;

        // Nargile ise gövde masada kalsın, oyuncu eli marpucu çeksin ve köz parlasın + yoğun duman çıksın!
        if (itemId === 'nargile') {
            if (arm) {
                arm.visible = true;
                arm.position.set(-8.2, -1.2, 18.8);
                arm.rotation.set(-0.18, 0.48, 0);
                new TWEEN.Tween(arm.position)
                    .to({ x: -12.6, y: 1.8, z: 12.6 }, 340)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .chain(
                        new TWEEN.Tween(arm.position)
                            .to({ x: -7.8, y: 3.4, z: 16.2 }, 480)
                            .easing(TWEEN.Easing.Sinusoidal.InOut)
                            .onComplete(() => {
                                this._spawnExtraSteamBurst(10);
                                new TWEEN.Tween(arm.position)
                                    .to({ x: -8.2, y: -1.5, z: 19.2 }, 420)
                                    .delay(350)
                                    .easing(TWEEN.Easing.Cubic.In)
                                    .onComplete(() => {
                                        arm.visible = false;
                                        this.isInteractingWithItem = false;
                                    })
                                    .start();
                            })
                    )
                    .start();
            } else {
                this.isInteractingWithItem = false;
            }

            // Nargile hafif titreşip köz parlasın
            new TWEEN.Tween(content.scale)
                .to({ x: 1.12, y: 1.16, z: 1.12 }, 320)
                .yoyo(true)
                .repeat(3)
                .onComplete(() => content.scale.set(1, 1, 1))
                .start();

            this._triggerCompanionItemReaction(info.reply);
            return;
        }

        // Diğer tüm ikramlar (Çay, Kahve, Oralet, Gazoz, Simit, Lahmacun, Tesbih):
        // 1) Oyuncu 3D eli bardağa/ikrama uzanır
        // 2) İkramı ve eli birlikte oyuncunun ağzına/kameraya doğru kaldırıp eğer (yudumlar / ısırır / tesbih çevirir)
        // 3) Tekrar ahşap altlığa yumuşakça bırakır
        if (arm) {
            arm.visible = true;
            arm.position.set(-7.5, -1.4, 19.2);
            arm.rotation.set(-0.15, 0.52, 0.08);
        }

        const reachArmTween = arm ? new TWEEN.Tween(arm.position)
            .to({ x: -13.6, y: 1.25, z: 12.4 }, 280)
            .easing(TWEEN.Easing.Cubic.Out) : null;

        const liftContentPos = new TWEEN.Tween(content.position)
            .to({ x: 3.8, y: 3.45, z: 3.4 }, 460)
            .easing(TWEEN.Easing.Cubic.Out);

        const liftContentRot = new TWEEN.Tween(content.rotation)
            .to({
                x: itemId === 'tesbih' ? 0.35 : 0.62,
                y: itemId === 'tesbih' ? Math.PI * 2 : 0.32,
                z: itemId === 'tesbih' ? 0.25 : -0.24
            }, 480)
            .easing(TWEEN.Easing.Cubic.Out);

        const liftArmPos = arm ? new TWEEN.Tween(arm.position)
            .to({ x: -8.2, y: 5.8, z: 16.5 }, 460)
            .easing(TWEEN.Easing.Cubic.Out) : null;

        const returnContentPos = new TWEEN.Tween(content.position)
            .to({ x: 0, y: 0.1, z: 0 }, 420)
            .delay(420)
            .easing(TWEEN.Easing.Cubic.InOut);

        const returnContentRot = new TWEEN.Tween(content.rotation)
            .to({ x: 0, y: 0, z: 0 }, 420)
            .delay(420)
            .easing(TWEEN.Easing.Cubic.InOut);

        const returnArmPos = arm ? new TWEEN.Tween(arm.position)
            .to({ x: -7.5, y: -1.6, z: 19.5 }, 440)
            .delay(420)
            .easing(TWEEN.Easing.Cubic.In)
            .onComplete(() => {
                arm.visible = false;
            }) : null;

        returnContentPos.onComplete(() => {
            if (this.audio && this.audio.playTileClack) {
                this.audio.playTileClack(0.28); // Tabağa geri koyma tıkırtısı
            }
            this.isInteractingWithItem = false;
        });

        if (reachArmTween) {
            reachArmTween.onComplete(() => {
                this._spawnExtraSteamBurst(6);
                liftContentPos.start();
                liftContentRot.start();
                if (liftArmPos) liftArmPos.start();

                liftContentPos.onComplete(() => {
                    returnContentPos.start();
                    returnContentRot.start();
                    if (returnArmPos) returnArmPos.start();
                });
            });
            reachArmTween.start();
        } else {
            liftContentPos.chain(returnContentPos).start();
            liftContentRot.chain(returnContentRot).start();
        }

        this._triggerCompanionItemReaction(info.reply);
    }

    _spawnExtraSteamBurst(count = 6) {
        if (!this._ambientFx || !this._ambientFx.steam) return;
        this._ambientFx.steam.slice(0, count).forEach((sp, idx) => {
            if (sp && sp.userData) {
                sp.userData.t = (idx * 0.12) % 0.8;
            }
        });
    }

    _triggerCompanionItemReaction(replyText) {
        if (!this.mannequinManager || !this.mannequinManager.bots) return;
        const botIdx = 1 + Math.floor(Math.random() * 3);
        const bot = this.mannequinManager.bots[botIdx];
        if (bot) {
            if (bot.animateSipTea) bot.animateSipTea();
            if (Math.random() < 0.65 && bot.say) {
                setTimeout(() => bot.say(replyText, 2600), 350);
            }
        }
    }

    updateEquippedItem(itemId) {
        this.currentEquippedId = itemId;
        if (!this.equippedItemContent) return;

        // Eski nesneleri temizle
        while (this.equippedItemContent.children.length > 0) {
            this.equippedItemContent.remove(this.equippedItemContent.children[0]);
        }

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.85, roughness: 0.2 });
        const glassMat = (typeof THREE.MeshPhysicalMaterial !== 'undefined') ? 
            new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.88, opacity: 1, transparent: true, roughness: 0.08, ior: 1.48 }) :
            new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.1 });

        if (itemId === 'cay' || itemId === 'oralet') {
            const isOralet = (itemId === 'oralet');
            const liquidColor = isOralet ? 0xff7700 : 0x8a0b0b;

            // Klasik Türk çay tabağı (Kırmızı-beyaz desenli porselen tabak)
            const saucerGeo = new THREE.CylinderGeometry(1.05, 0.75, 0.08, 32);
            const saucerMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.2 });
            const saucer = new THREE.Mesh(saucerGeo, saucerMat);
            saucer.position.y = 0.04;
            this.equippedItemContent.add(saucer);

            // Tabak içi kırmızı halka deseni
            const saucerDecoGeo = new THREE.RingGeometry(0.45, 0.85, 32);
            const saucerDecoMat = new THREE.MeshBasicMaterial({ color: 0xa91b0d, side: THREE.DoubleSide });
            const saucerDeco = new THREE.Mesh(saucerDecoGeo, saucerDecoMat);
            saucerDeco.rotation.x = -Math.PI / 2;
            saucerDeco.position.y = 0.081;
            this.equippedItemContent.add(saucerDeco);

            // İnce Belli Bardak Gövdesi
            const cupGroup = new THREE.Group();
            cupGroup.position.y = 0.08;

            const botGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.35, 0.6, 24), glassMat);
            botGlass.position.y = 0.3;
            cupGroup.add(botGlass);

            const midGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.45, 24), glassMat);
            midGlass.position.y = 0.75;
            cupGroup.add(midGlass);

            const topGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.32, 0.65, 24), glassMat);
            topGlass.position.y = 1.25;
            cupGroup.add(topGlass);

            const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.02, 8, 24), goldMat);
            cupRim.rotation.x = Math.PI / 2;
            cupRim.position.y = 1.58;
            cupGroup.add(cupRim);

            // Sıcak Demli Çay / Canlı Oralet Sıvısı
            const liqMat = new THREE.MeshStandardMaterial({ color: liquidColor, roughness: 0.2, transparent: true, opacity: 0.88 });
            const liquidBot = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.58, 24), liqMat);
            liquidBot.position.y = 0.3;
            cupGroup.add(liquidBot);

            const liquidMid = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.38, 0.42, 24), liqMat);
            liquidMid.position.y = 0.74;
            cupGroup.add(liquidMid);

            const liquidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.29, 0.42, 24), liqMat);
            liquidTop.position.y = 1.12;
            cupGroup.add(liquidTop);

            // Çay Kaşığı
            const spoonGeo = new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8);
            const silverMat = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.1 });
            const spoon = new THREE.Mesh(spoonGeo, silverMat);
            spoon.position.set(0.18, 0.9, 0.05);
            spoon.rotation.z = -0.32;
            spoon.rotation.x = 0.15;
            cupGroup.add(spoon);

            // Buhar Sıcaklık Işığı
            const steamLight = new THREE.PointLight(isOralet ? 0xff9900 : 0xff6633, 0.3, 3);
            steamLight.position.set(0, 1.6, 0);
            cupGroup.add(steamLight);
            cupGroup.userData = { steamLight };

            this.equippedItemContent.add(cupGroup);

        } else if (itemId === 'simit') {
            // Çıtır Susamlı Sokak Simidi
            const simitGeo = new THREE.TorusGeometry(0.72, 0.24, 16, 32);
            const simitMat = new THREE.MeshStandardMaterial({ color: 0xa8622c, roughness: 0.75 });
            const simit = new THREE.Mesh(simitGeo, simitMat);
            simit.rotation.x = Math.PI / 2;
            simit.position.y = 0.24;
            this.equippedItemContent.add(simit);

            const napkin = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
            napkin.rotation.x = -Math.PI / 2;
            napkin.position.y = 0.02;
            this.equippedItemContent.add(napkin);

        } else if (itemId === 'kahve') {
            // Közde Türk Kahvesi Fincanı
            const cupGeo = new THREE.CylinderGeometry(0.48, 0.36, 0.65, 24);
            const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
            const cup = new THREE.Mesh(cupGeo, cupMat);
            cup.position.y = 0.35;
            this.equippedItemContent.add(cup);

            const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0x3d2012, roughness: 0.8 }));
            foam.position.y = 0.66;
            this.equippedItemContent.add(foam);

            const handleGeo = new THREE.TorusGeometry(0.2, 0.04, 8, 16, Math.PI);
            const handle = new THREE.Mesh(handleGeo, goldMat);
            handle.position.set(0.5, 0.36, 0);
            handle.rotation.z = -Math.PI / 2;
            this.equippedItemContent.add(handle);

            const lokum = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.22, 0.25), new THREE.MeshStandardMaterial({ color: 0xf8a5c2, roughness: 0.4 }));
            lokum.position.set(0.65, 0.12, 0.3);
            this.equippedItemContent.add(lokum);

        } else if (itemId === 'kupa') {
            // Altın Kupa Bardak
            const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.25, 24), goldMat);
            cupBase.position.y = 0.15;
            this.equippedItemContent.add(cupBase);

            const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.45, 16), goldMat);
            cupStem.position.y = 0.45;
            this.equippedItemContent.add(cupStem);

            const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.3, 0.8, 24), goldMat);
            cupBowl.position.y = 1.0;
            this.equippedItemContent.add(cupBowl);

        } else if (itemId === 'zar') {
            // Kemik Tavla Zarları
            const diceMat = new THREE.MeshStandardMaterial({ color: 0xfffff0, roughness: 0.3 });
            [-0.32, 0.32].forEach((x, i) => {
                const d = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), diceMat);
                d.position.set(x, 0.24, i * 0.1);
                d.rotation.set(0.2, 0.3 * i, 0.1);
                this.equippedItemContent.add(d);
            });

        } else if (itemId === 'altin_tas') {
            // Efsanevi Saf Altın İşlemeli Okey Taşı
            const velvetStand = new THREE.Mesh(
                new THREE.BoxGeometry(1.6, 0.22, 1.3),
                new THREE.MeshStandardMaterial({ color: 0x4a0a14, roughness: 0.85 })
            );
            velvetStand.position.y = 0.11;
            this.equippedItemContent.add(velvetStand);

            // Altın yaldız pervaz
            const standBorder = new THREE.Mesh(
                new THREE.BoxGeometry(1.66, 0.06, 1.36),
                goldMat
            );
            standBorder.position.y = 0.03;
            this.equippedItemContent.add(standBorder);

            // Parlak Altın Okey Taşı (Hafif arkaya yaslı vitrin duruşu)
            const tileGeo = new THREE.BoxGeometry(0.95, 1.35, 0.28);
            const pureGoldMat = new THREE.MeshStandardMaterial({
                color: 0xffd700,
                metalness: 0.95,
                roughness: 0.12
            });
            const goldTile = new THREE.Mesh(tileGeo, pureGoldMat);
            goldTile.position.set(0, 0.72, 0.05);
            goldTile.rotation.x = -0.28;
            this.equippedItemContent.add(goldTile);

            // Taş üstündeki Ay-Yıldız / Okey Yıldız Kabartması
            const starGeo = new THREE.OctahedronGeometry(0.18);
            const starMesh = new THREE.Mesh(starGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 }));
            starMesh.position.set(0, 0.78, 0.22);
            starMesh.rotation.x = -0.28;
            this.equippedItemContent.add(starMesh);

            const goldSparkle = new THREE.PointLight(0xffea75, 0.6, 3.5);
            goldSparkle.position.set(0, 1.1, 0.4);
            this.equippedItemContent.add(goldSparkle);

        } else if (itemId === 'nargile') {
            // VIP Elmalı Türk Nargilesi
            const nargileGroup = new THREE.Group();

            // 1. Cam Şişe (Gövde & Su haznesi)
            const flaskGeo = new THREE.CylinderGeometry(0.42, 0.78, 0.95, 24);
            const flaskMat = new THREE.MeshStandardMaterial({
                color: 0x104e5b,
                roughness: 0.1,
                metalness: 0.15,
                transparent: true,
                opacity: 0.78
            });
            const flask = new THREE.Mesh(flaskGeo, flaskMat);
            flask.position.y = 0.48;
            nargileGroup.add(flask);

            // Su seviyesi
            const waterGeo = new THREE.CylinderGeometry(0.40, 0.74, 0.65, 20);
            const waterMat = new THREE.MeshStandardMaterial({ color: 0x14b8a6, transparent: true, opacity: 0.85 });
            const water = new THREE.Mesh(waterGeo, waterMat);
            water.position.y = 0.35;
            nargileGroup.add(water);

            // 2. İşlemeli Pirinç Ser (Orta Gövde Borusu)
            const stemGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.45, 16);
            const stem = new THREE.Mesh(stemGeo, goldMat);
            stem.position.y = 1.45;
            nargileGroup.add(stem);

            // Ser süs halkaları
            [1.05, 1.35, 1.65].forEach(y => {
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 16), goldMat);
                ring.rotation.x = Math.PI / 2;
                ring.position.y = y;
                nargileGroup.add(ring);
            });

            // Kül tepsisi
            const ashTray = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.58, 0.06, 24), goldMat);
            ashTray.position.y = 2.12;
            nargileGroup.add(ashTray);

            // 3. Toprak Lüle (Tütün haznesi)
            const luleGeo = new THREE.CylinderGeometry(0.32, 0.18, 0.38, 16);
            const luleMat = new THREE.MeshStandardMaterial({ color: 0x5a2d12, roughness: 0.75 });
            const lule = new THREE.Mesh(luleGeo, luleMat);
            lule.position.y = 2.34;
            nargileGroup.add(lule);

            // Közler (Kızgın parlayan odun kömürü)
            const emberMat = new THREE.MeshStandardMaterial({
                color: 0xff3b12,
                emissive: 0xff2200,
                emissiveIntensity: 0.9,
                roughness: 0.3
            });
            const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14), emberMat);
            ember.position.set(0, 2.54, 0);
            nargileGroup.add(ember);

            const emberLight = new THREE.PointLight(0xff4500, 0.7, 3);
            emberLight.position.set(0, 2.7, 0);
            nargileGroup.add(emberLight);

            // 4. Deri Marpuç (Hortum)
            const hoseGeo = new THREE.TorusGeometry(0.85, 0.055, 8, 28, Math.PI * 1.65);
            const hoseMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65 });
            const hose = new THREE.Mesh(hoseGeo, hoseMat);
            hose.rotation.x = Math.PI / 2.2;
            hose.position.set(0.15, 0.28, 0.15);
            nargileGroup.add(hose);

            // Ahşap marpuç ucu
            const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x271406, roughness: 0.4 }));
            tip.position.set(0.85, 0.32, 0.65);
            tip.rotation.x = Math.PI / 3;
            nargileGroup.add(tip);

            // Duman kabartması
            const smokePuff = new THREE.Mesh(
                new THREE.SphereGeometry(0.16, 8, 8),
                new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 0.9 })
            );
            smokePuff.position.set(0.04, 2.75, 0);
            nargileGroup.add(smokePuff);

            nargileGroup.scale.set(0.82, 0.82, 0.82);
            this.equippedItemContent.add(nargileGroup);

        } else {
            // Koleksiyon Parçası
            const obj = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), goldMat);
            obj.position.y = 0.5;
            this.equippedItemContent.add(obj);
        }
    }

    setHeadLook(enabled, sensitivity = 1.0) {
        this.headLookEnabled = !!enabled;
        this.headLookSensitivity = sensitivity;
    }

    // ==========================================
    // 3D TAŞ GEOMETRİSİ
    // ==========================================

    createBaseTileMesh(tile = null, isOkey = false) {
        const geom = new THREE.BoxGeometry(this.tileWidth, this.tileHeight, this.tileDepth);

        const sideMat = new THREE.MeshStandardMaterial({
            color: 0xfbf8ee,
            roughness: 0.18,
            metalness: 0.04
        });

        const backMat = new THREE.MeshStandardMaterial({
            map: this.tileBackTexture,
            roughness: 0.20,
            metalness: 0.04
        });

        let frontMat;
        if (tile) {
            const frontTex = this.getTileFrontTexture(tile, isOkey);
            frontMat = new THREE.MeshStandardMaterial({
                map: frontTex,
                roughness: isOkey ? 0.3 : 0.15,
                metalness: 0.04,
                // Gerçek okey taşı sahnede kendiliğinden parlar
                emissive: isOkey ? 0xffb300 : 0x000000,
                emissiveMap: isOkey ? frontTex : null,
                emissiveIntensity: isOkey ? 0.55 : 0
            });
        } else {
            frontMat = sideMat;
        }
        if (isOkey) {
            sideMat.color.set(0xffe27a);
            sideMat.emissive = new THREE.Color(0xffa000);
            sideMat.emissiveIntensity = 0.45;
        }

        const materials = [
            sideMat, sideMat, sideMat, sideMat,
            frontMat, // +Z (Ön Yüz)
            backMat   // -Z (Arka Yüz)
        ];

        const mesh = new THREE.Mesh(geom, materials);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { tile: tile, isTile: true };

        return mesh;
    }

    // 30 slotun ıstaka içi yerel koordinatı (Üst sıra: 0-14, Alt sıra: 15-29)
    getSlotLocalPosition(slotIndex) {
        const isUpper = slotIndex < 15;
        const col = isUpper ? slotIndex : (slotIndex - 15);
        const x = (col - 7) * 1.38; // 15 sütun (-7..+7)
        const z = 0.25 + this.tileDepth / 2 + 0.02;

        // Üst kat Y: 1.30, Alt kat Y: -1.25
        return new THREE.Vector3(x, isUpper ? 1.30 : -1.25, z);
    }

    // ==========================================
    // OYUN DURUMUNU ÇİZ
    // ==========================================

    // Fare ışınının masa yüzeyiyle (y=0.1) kesiştiği nokta (ortaya bırakma tespiti için)
    getTableDropPoint() {
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.1);
        const pt = new THREE.Vector3();
        return this.raycaster.ray.intersectPlane(plane, pt) ? pt : null;
    }

    // Yeni oyunda taş id'leri (tile_1..) tekrar kullanıldığından eski taş nesnelerini temizle
    // (aksi halde eski oyunun okey/renk dokusu yeni taşta kalıyordu)
    resetPlayerRackMeshes() {
        (this.playerTileMeshes || []).forEach(m => { if (m) this.playerRackGroup.remove(m); });
        this.playerTileMeshes = new Array(30).fill(null);
    }

    renderGameState(options = {}) {
        const animateSlide = !!(options && options.animateSlide);
        this.updatePlayerRackTiles(animateSlide);
        this.syncOpponentRackTiles();
        this.updateCenterDeck();
        this.updateDiscardPiles();
    }

    // Oyuncunun 30 slotluk ıstakasındaki taşları senkronize et (Doğal kaydırma animasyonu destekli)
    updatePlayerRackTiles(animateSlide = false) {
        const slots = this.engine.players[0].rackSlots;
        const newMeshes = new Array(30).fill(null);
        const oldMeshes = [...this.playerTileMeshes];

        // 1. Mevcut taş nesnelerini ID'ye göre haritalandır
        const meshByTileId = new Map();
        for (let i = 0; i < 30; i++) {
            const m = oldMeshes[i];
            if (m && m.userData && m.userData.tile) {
                meshByTileId.set(m.userData.tile.id, m);
            }
        }

        // 2. Yeni slot dizilimine göre nesneleri yerleştir veya kaydır
        for (let i = 0; i < 30; i++) {
            const tileData = slots[i];
            if (!tileData) continue;

            const targetPos = this.getSlotLocalPosition(i);
            const isRealOkey = this.engine.isRealOkey(tileData);
            let mesh = meshByTileId.get(tileData.id);

            if (mesh) {
                meshByTileId.delete(tileData.id); // Kullanıldı
                mesh.userData.slotIndex = i;

                if (animateSlide) {
                    // Yumuşak ve doğal kayma animasyonu (teleportsuz!)
                    new TWEEN.Tween(mesh.position)
                        .to({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, 170)
                        .easing(TWEEN.Easing.Cubic.Out)
                        .start();
                } else {
                    mesh.position.copy(targetPos);
                }
                newMeshes[i] = mesh;
            } else {
                // Yeni oluşturulan taş
                const newMesh = this.createBaseTileMesh(tileData, isRealOkey);
                newMesh.position.copy(targetPos);
                newMesh.userData.slotIndex = i;
                this.playerRackGroup.add(newMesh);
                newMeshes[i] = newMesh;
            }
        }

        // 3. Artık kullanılmayan taşları sahneden kaldır
        meshByTileId.forEach((unusedMesh) => {
            this.playerRackGroup.remove(unusedMesh);
        });

        this.playerTileMeshes = newMeshes;
    }

    /**
     * Doğal Araya Girme ve Kaydırma Mantığı (Natural Slot Insertion & Shifting)
     * Bir taş iki taşın arasına veya dolu bir slota sürüklendiğinde diğer taşlar yana kayarak yer açar.
     */
    insertRackTile(playerIdx, fromSlot, toSlot) {
        const slots = this.engine.players[playerIdx].rackSlots;
        if (fromSlot < 0 || fromSlot >= 30 || toSlot < 0 || toSlot >= 30 || fromSlot === toSlot) return false;
        const tile = slots[fromSlot];
        if (!tile) return false;

        // Hedef slot zaten boşsa doğrudan taşı
        if (slots[toSlot] === null) {
            slots[fromSlot] = null;
            slots[toSlot] = tile;
            return true;
        }

        const isSameRow = (fromSlot < 15 && toSlot < 15) || (fromSlot >= 15 && toSlot >= 15);

        if (isSameRow) {
            // Aynı sıra içinde araya girme: fromSlot ile toSlot arasındaki taşları yana kaydır
            if (fromSlot < toSlot) {
                // Sola kaydır: [from+1 .. to] sola kayar, tile 'to'ya oturur
                for (let i = fromSlot; i < toSlot; i++) {
                    slots[i] = slots[i + 1];
                }
                slots[toSlot] = tile;
            } else {
                // Sağa kaydır: [to .. from-1] sağa kayar, tile 'to'ya oturur
                for (let i = fromSlot; i > toSlot; i--) {
                    slots[i] = slots[i - 1];
                }
                slots[toSlot] = tile;
            }
            return true;
        } else {
            // Farklı sıralar arasında araya girme:
            slots[fromSlot] = null;
            const rowStart = (toSlot < 15) ? 0 : 15;
            const rowEnd = (toSlot < 15) ? 14 : 29;

            // Hedef sırada toSlot'un sağında boş yer var mı?
            let emptyRight = -1;
            for (let i = toSlot; i <= rowEnd; i++) {
                if (slots[i] === null) {
                    emptyRight = i;
                    break;
                }
            }

            if (emptyRight !== -1) {
                // Sağa kaydır
                for (let i = emptyRight; i > toSlot; i--) {
                    slots[i] = slots[i - 1];
                }
                slots[toSlot] = tile;
                return true;
            }

            // Sağa sığmıyorsa sola doğru boş yer ara
            let emptyLeft = -1;
            for (let i = toSlot; i >= rowStart; i--) {
                if (slots[i] === null) {
                    emptyLeft = i;
                    break;
                }
            }

            if (emptyLeft !== -1) {
                // Sola kaydır
                for (let i = emptyLeft; i < toSlot; i++) {
                    slots[i] = slots[i + 1];
                }
                slots[toSlot] = tile;
                return true;
            }

            // Sıra tamamen doluysa (çok nadir): swap yap
            const temp = slots[toSlot];
            slots[toSlot] = tile;
            slots[fromSlot] = temp;
            return true;
        }
    }

    animateCenterWinTile(tile) {
        if (!tile) return;
        const isRealOkey = this.engine.isRealOkey(tile);
        const winMesh = this.createBaseTileMesh(tile, isRealOkey);
        winMesh.position.set(0, 3.5, 3.8);
        winMesh.rotation.x = -Math.PI / 2;
        winMesh.scale.set(1.4, 1.4, 1.4);
        this.scene.add(winMesh);

        this.audio.playTileClack(0.9);

        // Masanın ortasına (deste/gösterge yanına) hafif dönerek pat diye oturur
        new TWEEN.Tween(winMesh.position)
            .to({ x: 0, y: 0.28, z: 1.1 }, 380)
            .easing(TWEEN.Easing.Bounce.Out)
            .start();

        new TWEEN.Tween(winMesh.rotation)
            .to({ x: -Math.PI / 2, y: 0, z: Math.PI * 2 }, 380)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();
    }

    // Ortadaki deste ve Gösterge
    updateCenterDeck() {
        const deckCount = this.engine.deck.length;
        const countInStack = deckCount > 0 ? Math.min(6, Math.max(1, Math.floor(deckCount / 5))) : 0;
        const indId = this.engine.indicator ? this.engine.indicator.id : null;

        if (this.deckMeshGroup && this._lastDeckStackCount === countInStack && this._lastIndicatorId === indId) {
            return;
        }
        this._lastDeckStackCount = countInStack;
        this._lastIndicatorId = indId;

        if (this.deckMeshGroup) {
            this.scene.remove(this.deckMeshGroup);
        }

        this.deckMeshGroup = new THREE.Group();
        this.deckMeshGroup.position.set(0, 0, 0);

        const stackOffsets = [[0, 0], [1.6, 0.5], [-1.6, 0.5], [0.8, -1.2], [-0.8, -1.2]];

        for (let s = 0; s < stackOffsets.length; s++) {
            for (let h = 0; h < countInStack; h++) {
                const tileMesh = this.createBaseTileMesh();
                tileMesh.position.set(
                    stackOffsets[s][0] + (Math.random() * 0.05 - 0.025),
                    0.19 + h * this.tileDepth,
                    stackOffsets[s][1] + (Math.random() * 0.05 - 0.025)
                );
                tileMesh.rotation.x = Math.PI / 2;
                this.deckMeshGroup.add(tileMesh);
            }
        }

        // Gösterge Taşı (Masada destenin yanında açık durur - çekilen deste üstünde taş AÇIK DURMAZ, tüm çekme taşları kapalıdır!)
        if (this.engine.indicator) {
            // Gösterge altlığı (Masa çuhası üstünde zarif ahşap tabla)
            const indBaseGeo = new THREE.BoxGeometry(1.8, 0.08, 2.4);
            const indBaseMat = new THREE.MeshStandardMaterial({ map: this.woodTexture, roughness: 0.4 });
            const indBase = new THREE.Mesh(indBaseGeo, indBaseMat);
            indBase.position.set(3.4, 0.04, -0.3);
            indBase.receiveShadow = true;
            this.deckMeshGroup.add(indBase);

            // Altın yiv çerçevesi
            const indRingGeo = new THREE.BoxGeometry(1.9, 0.02, 2.5);
            const indRingMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
            const indRing = new THREE.Mesh(indRingGeo, indRingMat);
            indRing.position.set(3.4, 0.05, -0.3);
            this.deckMeshGroup.add(indRing);

            const indMesh = this.createBaseTileMesh(this.engine.indicator, false);
            indMesh.position.set(3.4, 0.14, -0.3);
            indMesh.rotation.x = -Math.PI / 2; // Yüzü yukarı bakar
            indMesh.rotation.z = 0.05;
            indMesh.userData.isIndicator = true;
            this.deckMeshGroup.add(indMesh);
            this.indicatorMesh = indMesh;
        }

        // Ortadaki desteyi çevreleyen büyük tıklama/sürükleme algılayıcısı (Box Collider)
        const deckColliderGeo = new THREE.BoxGeometry(7.4, 4.2, 7.4);
        const deckColliderMat = new THREE.MeshBasicMaterial({
            transparent: true,
            opacity: 0,
            depthWrite: false
        });
        this.deckCollider = new THREE.Mesh(deckColliderGeo, deckColliderMat);
        this.deckCollider.position.set(0, 1.4, 0);
        this.deckCollider.userData = { isDeckCollider: true };
        this.deckMeshGroup.add(this.deckCollider);

        // Hover ve sürükleme efekti için merkez altın çember parıltısını bağla
        this.deckHoverRing = this.centerZoneGlowRing;

        this.scene.add(this.deckMeshGroup);
    }

    // ==========================================
    // 4 OYUNCUNUN BİRİKEN ATMA ALANLARI ("HAFIZADA KALSIN")
    // ==========================================

    updateDiscardPiles() {
        // 4 oyuncunun masada doğrudan çuha örtü üzerinde biriken taş merkezleri ve yönleri
        // 0: Siz (sağınız)
        // 1: Ahmet (Ahmet sağı)
        // 2: Mehmet (Mehmet sağı)
        // 3: Ayşe (Ayşe sağı - siz buradan alırsınız)
        const discardBases = [
            { pos: new THREE.Vector3(7.2, 0.02, 0.2), rotY: -0.35 },
            { pos: new THREE.Vector3(5.2, 0.02, -4.5), rotY: -2.1 },
            { pos: new THREE.Vector3(-5.2, 0.02, -4.5), rotY: 2.1 },
            { pos: new THREE.Vector3(-7.2, 0.02, 0.2), rotY: 0.35 }
        ];

        for (let p = 0; p < 4; p++) {
            // Eski nesneleri temizle
            this.discardMeshGroups[p].forEach(m => this.scene.remove(m));
            this.discardMeshGroups[p] = [];

            const pile = this.engine.discardPiles[p];
            const base = discardBases[p];

            // Masada atılan tüm taşları 2 düzenli sıra halinde biriktir (asla kaybolmaz)
            for (let i = 0; i < pile.length; i++) {
                const tile = pile[i];
                const isRealOkey = this.engine.isRealOkey(tile);
                const mesh = this.createBaseTileMesh(tile, isRealOkey);

                // 2 sıra halinde diz (Her sırada 5 taş)
                const col = i % 5;
                const row = Math.floor(i / 5);

                const offsetX = (col - 2) * 1.05;
                const offsetZ = (row - 0.5) * 1.55;
                const offsetY = 0.05 + (row * 0.02) + (i * 0.003);

                const worldPos = new THREE.Vector3(offsetX, offsetY, offsetZ);
                worldPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), base.rotY);
                worldPos.add(base.pos);

                mesh.position.copy(worldPos);
                mesh.rotation.x = -Math.PI / 2; // Yüzü yukarı bakar
                mesh.rotation.z = base.rotY;

                // En son atılan taş (yandan alınabilir olan) belirgin ve açıktır
                const isLatest = (i === pile.length - 1);
                mesh.userData = {
                    discardPlayerIdx: p,
                    isDiscardTile: true,
                    isLatestDiscard: isLatest,
                    tileData: tile
                };

                // Ayşe'nin son attığı taş (Siz buradan yandan alırsınız - Solunuzda tamamen net görünür!)
                if (p === 3 && isLatest) {
                    mesh.position.y += 0.08;
                    mesh.scale.set(1.15, 1.15, 1.15);

                    // Alınabilir taş için masada altın parlama çerçevesi
                    const glowGeo = new THREE.PlaneGeometry(1.6, 2.2);
                    const glowMat = new THREE.MeshBasicMaterial({
                        color: 0xf1c40f,
                        side: THREE.DoubleSide,
                        transparent: true,
                        opacity: 0.55
                    });
                    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
                    glowMesh.position.copy(mesh.position);
                    glowMesh.position.y -= 0.05;
                    glowMesh.rotation.x = -Math.PI / 2;
                    glowMesh.rotation.z = base.rotY;
                    this.scene.add(glowMesh);
                    this.discardMeshGroups[p].push(glowMesh);
                }

                this.scene.add(mesh);
                this.discardMeshGroups[p].push(mesh);
            }
        }
    }

    // ==========================================
    // DÖNME VE UÇUŞ ANİMASYONLARI ("TAŞLARI DÖNSÜN")
    // ==========================================

    animateDrawTile(tile, targetSlotIndex, fromDiscard = false, onComplete = null) {
        if (window.OKEY_FAST) { this.renderGameState(); if (onComplete) onComplete(); return; }

        // Hedef slotta geçici olarak taş görünmesin (uçarken çift taş olmasın)
        if (this.playerTileMeshes[targetSlotIndex]) {
            this.playerRackGroup.remove(this.playerTileMeshes[targetSlotIndex]);
            this.playerTileMeshes[targetSlotIndex] = null;
        }

        const isRealOkey = this.engine.isRealOkey(tile);
        const animTileMesh = this.createBaseTileMesh(tile, isRealOkey);
        this.scene.add(animTileMesh);

        let startPos;
        if (fromDiscard) {
            startPos = new THREE.Vector3(-8.8, 1.2, 0.4); // Sol atma tablasından
        } else {
            startPos = new THREE.Vector3(0, 2.8, 0); // Ortadaki kapalı desteden
        }
        animTileMesh.position.copy(startPos);
        animTileMesh.rotation.set(-Math.PI / 2, 0, 0); // Masada duruş açısı

        const localSlotPos = this.getSlotLocalPosition(targetSlotIndex);
        const targetWorldPos = localSlotPos.clone();
        this.playerRackGroup.localToWorld(targetWorldPos);

        const targetRotX = this.playerRackGroup.rotation.x;

        this.audio.playTileDraw();
        const duration = 680;

        // Uçuş kavisi (Havalanma, tepe noktası ve ıstakaya iniş)
        new TWEEN.Tween(animTileMesh.position)
            .to({
                x: [startPos.x, (startPos.x + targetWorldPos.x) / 2, targetWorldPos.x],
                y: [startPos.y, 6.2, targetWorldPos.y],
                z: [startPos.z, (startPos.z + targetWorldPos.z) / 2, targetWorldPos.z]
            }, duration)
            .interpolation(TWEEN.Interpolation.Bezier)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();

        // 360 DERECE ZARİF DÖNÜŞ VE ISTAKA AÇISINA OTURMA
        new TWEEN.Tween(animTileMesh.rotation)
            .to({
                x: targetRotX + Math.PI * 2,
                y: Math.PI * 2,
                z: 0
            }, duration)
            .easing(TWEEN.Easing.Cubic.InOut)
            .onComplete(() => {
                this.scene.remove(animTileMesh);
                this.audio.playTileClack(0.65);
                this.renderGameState();
                if (onComplete) onComplete();
            })
            .start();
    }

    animateDiscardTile(tile, fromSlotIndex, playerIdx = 0, onComplete = null) {
        if (window.OKEY_FAST) { this.renderGameState(); if (onComplete) onComplete(); return; }

        const isRealOkey = this.engine.isRealOkey(tile);
        const animTileMesh = this.createBaseTileMesh(tile, isRealOkey);
        this.scene.add(animTileMesh);

        let startPos;
        if (playerIdx === 0 && fromSlotIndex !== null) {
            const localSlotPos = this.getSlotLocalPosition(fromSlotIndex);
            startPos = localSlotPos.clone();
            this.playerRackGroup.localToWorld(startPos);
            // Çift taş görünümünü önlemek için ıstakadan hemen kaldır
            const old = this.playerTileMeshes[fromSlotIndex];
            if (old) {
                this.playerRackGroup.remove(old);
                this.playerTileMeshes[fromSlotIndex] = null;
            }
        } else {
            const oppPos = this.opponentRacks[playerIdx - 1].position;
            startPos = oppPos.clone().add(new THREE.Vector3(0, 1.5, 0));
        }
        animTileMesh.position.copy(startPos);

        const targetPos = this.getDiscardTargetPos(playerIdx);
        const duration = 650;
        this.audio.playTileDiscard();

        // Uçuş kavisi
        new TWEEN.Tween(animTileMesh.position)
            .to({
                x: [startPos.x, (startPos.x + targetPos.x) / 2, targetPos.x],
                y: [startPos.y, 5.0, targetPos.y],
                z: [startPos.z, (startPos.z + targetPos.z) / 2, targetPos.z]
            }, duration)
            .interpolation(TWEEN.Interpolation.Bezier)
            .easing(TWEEN.Easing.Quadratic.Out)
            .start();

        // Masaya dönerek yatış
        new TWEEN.Tween(animTileMesh.rotation)
            .to({
                x: -Math.PI / 2,
                y: 0,
                z: Math.random() * 0.3 - 0.15
            }, duration)
            .easing(TWEEN.Easing.Cubic.Out)
            .onComplete(() => {
                this.scene.remove(animTileMesh);
                this.audio.playTileClack(0.75);
                this.renderGameState();
                if (onComplete) onComplete();
            })
            .start();
    }

    getDiscardTargetPos(playerIdx) {
        const coords = [
            new THREE.Vector3(8.8, 0.25, 0.4),
            new THREE.Vector3(6.2, 0.25, -5.2),
            new THREE.Vector3(-6.2, 0.25, -5.2),
            new THREE.Vector3(-8.8, 0.25, 0.4)
        ];
        return coords[playerIdx];
    }

    // ==========================================
    // DİNAMİK KAMERA YAKINLAŞMASI (SIRA SİZDE/BEKLEMEDE)
    // ==========================================

    setTurnFocus(isMyTurn) {
        this.isTurnFocused = isMyTurn;
        // Yalnızca BUCKSHOT serbest modundaysa sıraya göre hafif yakınlaşma yap
        if (this.cameraMode !== 'BUCKSHOT') return;

        const targetPos = isMyTurn ? this.camTurnPos : this.camOverviewPos;
        const targetLook = isMyTurn ? this.camTurnLook : this.camOverviewLook;

        new TWEEN.Tween(this.currentCamPos)
            .to(targetPos, 800)
            .easing(TWEEN.Easing.Cubic.InOut)
            .onUpdate(() => this.camera.position.copy(this.currentCamPos))
            .start();

        new TWEEN.Tween(this.currentCamLook)
            .to(targetLook, 800)
            .easing(TWEEN.Easing.Cubic.InOut)
            .start();
    }

    setCameraMode(mode, animate = true) {
        if (mode === 'TABLE') {
            this.cameraMode = 'TABLE';
            this.headLookEnabled = false;
        } else if (mode === 'BUCKSHOT') {
            this.cameraMode = 'BUCKSHOT';
            this.headLookEnabled = true;
        } else {
            this.cameraMode = 'FIXED_WIDE';
            this.headLookEnabled = false;
        }

        let targetPos, targetLook;
        if (this.cameraMode === 'TABLE') {
            targetPos = this.camTablePos;
            targetLook = this.camTableLook;
        } else if (this.cameraMode === 'BUCKSHOT') {
            targetPos = this.isTurnFocused ? this.camTurnPos : this.camOverviewPos;
            targetLook = this.isTurnFocused ? this.camTurnLook : this.camOverviewLook;
        } else { // FIXED_WIDE
            targetPos = this.camOverviewPos;
            targetLook = this.camOverviewLook;
        }

        if (animate) {
            new TWEEN.Tween(this.currentCamPos)
                .to(targetPos, 750)
                .easing(TWEEN.Easing.Cubic.InOut)
                .onUpdate(() => this.camera.position.copy(this.currentCamPos))
                .start();

            new TWEEN.Tween(this.currentCamLook)
                .to(targetLook, 750)
                .easing(TWEEN.Easing.Cubic.InOut)
                .onUpdate(() => {
                    this.actualCamLook.copy(this.currentCamLook);
                    this.camera.lookAt(this.currentCamLook);
                })
                .start();
        } else {
            this.currentCamPos.copy(targetPos);
            this.currentCamLook.copy(targetLook);
            this.actualCamLook.copy(targetLook);
            this.camera.position.copy(targetPos);
            this.camera.lookAt(targetLook);
        }

        return this.cameraMode;
    }

    cycleCameraMode() {
        if (this.cameraMode === 'FIXED_WIDE') {
            return this.setCameraMode('BUCKSHOT', true);
        } else if (this.cameraMode === 'BUCKSHOT') {
            return this.setCameraMode('TABLE', true);
        } else {
            return this.setCameraMode('FIXED_WIDE', true);
        }
    }

    setCameraView(mode, animate = true) {
        return this.setCameraMode(mode, animate);
    }

    toggleCameraView() {
        return this.cycleCameraMode();
    }

    // ==========================================
    // TUT - SÜRÜKLE - BIRAK VE TIKLAMA ETKİLEŞİMİ
    // ==========================================

    selectSlot(slotIndex) {
        if (this.selectedSlotIndex !== null && this.playerTileMeshes[this.selectedSlotIndex]) {
            const oldMesh = this.playerTileMeshes[this.selectedSlotIndex];
            const basePos = this.getSlotLocalPosition(this.selectedSlotIndex);
            new TWEEN.Tween(oldMesh.position).to({ y: basePos.y, z: basePos.z }, 120).start();
        }

        this.selectedSlotIndex = slotIndex;

        if (slotIndex !== null && this.playerTileMeshes[slotIndex]) {
            const newMesh = this.playerTileMeshes[slotIndex];
            const basePos = this.getSlotLocalPosition(slotIndex);
            new TWEEN.Tween(newMesh.position).to({ y: basePos.y + 0.35, z: basePos.z + 0.2 }, 120).start();
            this.audio.playTileClack(0.4);
        }
    }

    bindEvents() {
        const dom = this.renderer.domElement;

        // Pointer Basıldı (Sürükleme veya Tıklama Başlangıcı)
        dom.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return; // Yalnızca sol tık

            const ndc = window.mvGetCanvasNDC ? window.mvGetCanvasNDC(e, dom) : (() => {
                const rect = dom.getBoundingClientRect();
                return { x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 };
            })();
            this.mouse.x = ndc.x;
            this.mouse.y = ndc.y;
            this.pointerDownPos.set(e.clientX, e.clientY);
            this.hasMovedPointer = false;
            this.isDeckClickCandidate = false;
            this.isLeftDiscardCandidate = false;

            this.raycaster.setFromCamera(this.mouse, this.camera);

            // 0. Monopoly modunda masadaki 3D Tapu Kartına basılı tutulduysa -> TAPU DETAY KARTINI AÇ!
            if (this.tableGameMode === 'monopoly' && this.monoDeedsGroup && window.monopolyGame) {
                const deedHits = this.raycaster.intersectObjects(this.monoDeedsGroup.children, true);
                if (deedHits.length > 0) {
                    let obj = deedHits[0].object;
                    while (obj && obj !== this.monoDeedsGroup) {
                        if (obj.userData && obj.userData.monoDeedSqId !== undefined) {
                            window.monopolyGame.openDeedInspectHold(obj.userData.monoDeedSqId);
                            return;
                        }
                        obj = obj.parent;
                    }
                }
            }

            // 1. Önce ıstakadaki taşlara tıklandı mı?
            const rackHits = this.raycaster.intersectObjects(this.playerRackGroup.children, true);
            let hitSlot = null;
            for (const hit of rackHits) {
                let obj = hit.object;
                while (obj && obj !== this.playerRackGroup) {
                    if (obj.userData && obj.userData.slotIndex !== undefined) {
                        hitSlot = obj.userData.slotIndex;
                        break;
                    }
                    obj = obj.parent;
                }
                if (hitSlot !== null) break;
            }

            if (hitSlot !== null && this.playerTileMeshes[hitSlot]) {
                // Taşı tutmaya başla
                this.isDragging = true;
                this.draggedSlotIndex = hitSlot;
                this.draggedMesh = this.playerTileMeshes[hitSlot];

                // Sürükleme düzlemini ayarla (ıstaka yüzeyine paralel)
                const worldNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(this.playerRackGroup.quaternion);
                const worldOrigin = new THREE.Vector3();
                this.draggedMesh.getWorldPosition(worldOrigin);
                this.dragPlane.setFromNormalAndCoplanarPoint(worldNormal, worldOrigin);

                // Taşı öne hafifçe kaldır
                this.draggedMesh.position.z += 0.5;
                if (dom.setPointerCapture) dom.setPointerCapture(e.pointerId);
                return;
            }

            // Istakanın ahşap gövdesine/kenarına tıklandıysa (Masa modundaysa odağa geç)
            if (rackHits.length > 0) {
                if (this.rackViewMode === 'TABLE') {
                    this.toggleRackView('FOCUS');
                }
                return;
            }

            // 2. Istakaya tıklanmadı: Ortadaki desteye mi basıldı?
            let hitDeck = false;
            if (this.deckCollider) {
                const deckHits = this.raycaster.intersectObject(this.deckCollider, false);
                if (deckHits.length > 0) hitDeck = true;
            }
            if (!hitDeck && this.deckMeshGroup) {
                const hits = this.raycaster.intersectObjects(this.deckMeshGroup.children, true);
                if (hits.length > 0) hitDeck = true;
            }
            if (hitDeck) {
                this.isDeckClickCandidate = true;
                return;
            }

            // 3. Sol atma alanına (Ayşe'nin attığı taş / Yandan Al) mı basıldı?
            let hitLeft = false;
            if (this.leftDiscardCollider) {
                const leftHits = this.raycaster.intersectObject(this.leftDiscardCollider, false);
                if (leftHits.length > 0) hitLeft = true;
            }
            if (!hitLeft && this.discardMeshGroups[3] && this.discardMeshGroups[3].length > 0) {
                const hits = this.raycaster.intersectObjects(this.discardMeshGroups[3], true);
                if (hits.length > 0) hitLeft = true;
            }
            if (hitLeft) {
                this.isLeftDiscardCandidate = true;
                return;
            }
        });

        // Pointer Hareket Ediyor (Sürükleme veya Hover)
        dom.addEventListener('pointermove', (e) => {
            const ndc = window.mvGetCanvasNDC ? window.mvGetCanvasNDC(e, dom) : (() => {
                const rect = dom.getBoundingClientRect();
                return { x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 };
            })();
            this.mouse.x = ndc.x;
            this.mouse.y = ndc.y;

            if (this.isDragging && this.draggedMesh) {
                const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
                if (dist > 6) this.hasMovedPointer = true;

                this.raycaster.setFromCamera(this.mouse, this.camera);
                if (this.raycaster.ray.intersectPlane(this.dragPlane, this.planeIntersect)) {
                    // Düzlem kesişimini ıstaka yerel koordinatına dönüştür
                    const localTarget = this.planeIntersect.clone();
                    this.playerRackGroup.worldToLocal(localTarget);

                    // Sürüklenen taşı fare ile hareket ettir
                    this.draggedMesh.position.x = localTarget.x;
                    this.draggedMesh.position.y = localTarget.y;

                    // Sürüklenen taşın konumu ıstaka sınırları dışında mı?
                    const isOutsideRack = (localTarget.x < -11.8 || localTarget.x > 11.8 || localTarget.y > 3.2);

                    // Sürüklenen taş merkez deste & el açma alanı üzerinde mi?
                    if (this.centerZoneGlowRing) {
                        const worldDragPos = new THREE.Vector3();
                        this.draggedMesh.getWorldPosition(worldDragPos);
                        const distToCenter = Math.hypot(worldDragPos.x, worldDragPos.z);
                        const tpv = this.getTableDropPoint();
                        const isOverCenterMat = tpv ? (Math.hypot(tpv.x, tpv.z) <= 6.4) : (distToCenter <= 4.8 && worldDragPos.z < 6.8);
                        this.centerZoneGlowRing.material.opacity = isOverCenterMat ? 0.65 : 0.18;
                    }

                    if (isOutsideRack && this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                        this.slotHighlightMesh.visible = false;
                        dom.style.cursor = 'var(--cursor-target)';
                    } else {
                        dom.style.cursor = 'var(--cursor-grabbing)';
                        // Istaka üstündeyken en yakın slotu bul (0-29 arası hem üst hem alt kat)
                        const closestSlot = this.findClosestSlot(localTarget.x, localTarget.y);
                        this.hoverDropSlot = closestSlot;

                        if (closestSlot !== null) {
                            const slotPos = this.getSlotLocalPosition(closestSlot);
                            this.slotHighlightMesh.position.copy(slotPos);
                            this.slotHighlightMesh.visible = true;
                        } else {
                            this.slotHighlightMesh.visible = false;
                        }
                    }
                }
            } else {
                this.checkHover();
            }
        });

        // Pointer Bırakıldı (Taşı Bırak veya Tıkla)
        dom.addEventListener('pointerup', (e) => {
            dom.style.cursor = 'var(--cursor-default)';
            if (this.centerZoneGlowRing) {
                this.centerZoneGlowRing.material.opacity = 0.18;
            }
            const moveDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);

            // A) Sürükleme durumu
            if (this.isDragging && this.draggedMesh) {
                if (dom.hasPointerCapture && dom.hasPointerCapture(e.pointerId)) {
                    dom.releasePointerCapture(e.pointerId);
                }
                this.slotHighlightMesh.visible = false;

                // Tıklama tespiti: Çok az hareket edildiyse (< 6px) -> Slot tıklaması
                if (moveDist < 6) {
                    this.isDragging = false;
                    const slot = this.draggedSlotIndex;
                    this.draggedMesh = null;
                    this.draggedSlotIndex = null;
                    this.handleClickSlot(slot);
                    return;
                }

                const localPos = this.draggedMesh.position;
                const fromSlot = this.draggedSlotIndex;
                const draggedTile = this.engine.players[0].rackSlots[fromSlot];

                // 1. TAŞI ATMA / ORTAYA EL AÇMA KONTROLÜ:
                // SADECE VE SADECE ıstakanın DIŞINA bırakıldıysa
                const isOutsideRack = (localPos.x < -11.8 || localPos.x > 11.8 || localPos.y > 3.2);

                if (isOutsideRack) {
                    if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                        // Dünya koordinatlarında tam olarak nereye bırakıldı?
                        const worldDropPos = new THREE.Vector3();
                        this.draggedMesh.getWorldPosition(worldDropPos);

                        // Masanın tam ortasındaki deste & gösterge alanına (yarıçap <= 4.8) mi bırakıldı?
                        const distFromCenter = Math.hypot(worldDropPos.x, worldDropPos.z);
                        const _ndc = window.mvGetCanvasNDC ? window.mvGetCanvasNDC(e, dom) : { x: 0, y: 0 };
                        this.mouse.x = _ndc.x;
                        this.mouse.y = _ndc.y;
                        const tp = this.getTableDropPoint();
                        const isInsideCenterZone = tp ? (Math.hypot(tp.x, tp.z) <= 6.4) : (distFromCenter <= 4.8 && worldDropPos.z < 6.8);

                        // A) SADECE VE SADECE tam ortaya, taşların olduğu altın çemberli alana bırakıldıysa EL AÇMA kontrolü!
                        if (isInsideCenterZone) {
                            const pTiles = this.engine.players[0].tiles;
                            let isWinningFinish = false;
                            if (draggedTile && pTiles.length === 15) {
                                const candidateHand = pTiles.filter(t => t.id !== draggedTile.id);
                                const winCheck = this.engine.isValidWinningHand(candidateHand);
                                if (winCheck && winCheck.isWin) {
                                    isWinningFinish = true;
                                }
                            }

                            if (isWinningFinish) {
                                // EL BİTTİ -> BİTİŞ!
                                this.isDragging = false;
                                this.draggedMesh = null;
                                this.draggedSlotIndex = null;

                                this.animateCenterWinTile(draggedTile);

                                if (this.onFinishHandRequested) {
                                    this.onFinishHandRequested(fromSlot);
                                } else if (window.okeyGameApp) {
                                    window.okeyGameApp.renderer.selectedSlotIndex = fromSlot;
                                    window.okeyGameApp.checkAndDeclareWin();
                                }
                                return;
                            } else {
                                // EL BİTMEDİ -> HATA VER VE TAŞI YUVASINA GERİ DÖNDÜR!
                                if (window.okeyGameApp) {
                                    window.okeyGameApp.notify('Eliniz henüz bitmeye uygun değil! 14 taşınız tam per veya 7 çift olmalıdır.', 'warning');
                                    window.okeyGameApp.audio.playError();
                                }
                                const origPos = this.getSlotLocalPosition(fromSlot);
                                new TWEEN.Tween(this.draggedMesh.position)
                                    .to(origPos, 220)
                                    .easing(TWEEN.Easing.Cubic.Out)
                                    .start();

                                this.isDragging = false;
                                this.draggedMesh = null;
                                this.draggedSlotIndex = null;
                                return;
                            }
                        }

                        // B) Ortadaki daireye değil, YANA veya MASANIN DİĞER YERLERİNE BIRAKILDI:
                        // Normal taş atma! ("yana tas atamıyorum" sorunu çözüldü, el bitmedi hatası vermez, taşı atar)
                        this.isDragging = false;
                        this.draggedMesh = null;
                        this.draggedSlotIndex = null;
                        if (this.onTileDiscardRequested) {
                            this.onTileDiscardRequested(fromSlot);
                        }
                        return;
                    } else if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                        if (window.okeyGameApp) {
                            window.okeyGameApp.notify('Önce ortadan veya yandan taş çekmelisiniz!', 'warning');
                        }
                    }
                }

                // 2. ISTAKA İÇİ DOĞAL YERLEŞTİRME / ARAYA GİRME:
                // Istaka üzerindeyken ASLA taş atılmaz! Hedef slot belirlenir veya en yakın slot bulunur.
                const targetDropSlot = (this.hoverDropSlot !== null) ? this.hoverDropSlot : this.findClosestSlot(localPos.x, localPos.y);

                if (targetDropSlot !== null && targetDropSlot !== fromSlot) {
                    // Yer değiştirme (teleport) yerine araya girme ve yana kaydırma!
                    this.insertRackTile(0, fromSlot, targetDropSlot);
                    this.audio.playTileClack(0.55);

                    this.isDragging = false;
                    this.draggedMesh = null;
                    this.draggedSlotIndex = null;
                    this.selectSlot(null);
                    this.renderGameState({ animateSlide: true });
                    return;
                }

                // 3. Boşluğa veya aynı slota bırakıldıysa eski yerine yumuşakça geri dönsün
                const origPos = this.getSlotLocalPosition(fromSlot);
                new TWEEN.Tween(this.draggedMesh.position)
                    .to(origPos, 180)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .start();

                this.isDragging = false;
                this.draggedMesh = null;
                this.draggedSlotIndex = null;
                return;
            }

            // B) Sürükleme dışı tıklama (moveDist < 25px)
            if (moveDist < 25) {
                this.raycaster.setFromCamera(this.mouse, this.camera);

                // 0. Masanın solundaki 3D İkrama (Çay, Kahve, Nargile, Simit vb.) tıklandıysa -> ANİMASYONLU ETKİLEŞİM!
                if (this.equippedItemGroup) {
                    const itemHits = this.raycaster.intersectObjects(this.equippedItemGroup.children, true);
                    if (itemHits.length > 0) {
                        this.interactWithEquippedItem();
                        return;
                    }
                }

                // 0.5 UNO modunda masadaki 3D çekme destesine tıklandıysa -> KART ÇEK!
                if (this.tableGameMode === 'uno' && this.unoDrawCollider && window.unoGame) {
                    const unoHits = this.raycaster.intersectObject(this.unoDrawCollider, false);
                    if (unoHits.length > 0) {
                        window.unoGame.humanDraw();
                        return;
                    }
                }

                // 1. Ortadaki desteye tıklandıysa -> TAŞ ÇEK!
                let isDeckTarget = this.isDeckClickCandidate;
                if (!isDeckTarget && this.deckCollider) {
                    const hits = this.raycaster.intersectObject(this.deckCollider, false);
                    if (hits.length > 0) isDeckTarget = true;
                }
                if (!isDeckTarget && this.deckMeshGroup) {
                    const hits = this.raycaster.intersectObjects(this.deckMeshGroup.children, true);
                    if (hits.length > 0) isDeckTarget = true;
                }

                if (isDeckTarget) {
                    this.isDeckClickCandidate = false;
                    if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                        if (this.onDrawDeckRequested) {
                            this.onDrawDeckRequested();
                        }
                        return;
                    } else if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                        if (window.okeyGameApp) window.okeyGameApp.notify('Elinizde 15 taş var, lütfen önce bir taş atın!', 'warning');
                        return;
                    }
                }

                // 2. Sol atma alanına (Ayşe'nin taşı) tıklandıysa -> YANDAN AL!
                let isLeftTarget = this.isLeftDiscardCandidate;
                if (!isLeftTarget && this.leftDiscardCollider) {
                    const hits = this.raycaster.intersectObject(this.leftDiscardCollider, false);
                    if (hits.length > 0) isLeftTarget = true;
                }
                if (!isLeftTarget && this.discardMeshGroups[3] && this.discardMeshGroups[3].length > 0) {
                    const hits = this.raycaster.intersectObjects(this.discardMeshGroups[3], true);
                    if (hits.length > 0) isLeftTarget = true;
                }

                if (isLeftTarget) {
                    this.isLeftDiscardCandidate = false;
                    if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                        if (this.onDrawDiscardRequested) {
                            this.onDrawDiscardRequested();
                        }
                        return;
                    } else if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                        if (window.okeyGameApp) window.okeyGameApp.notify('Elinizde 15 taş var, lütfen önce bir taş atın!', 'warning');
                        return;
                    }
                }

                // 3. Seçili taş varken masaya veya sağ atma alanına tıklandıysa -> TAŞI AT!
                if (this.selectedSlotIndex !== null && this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                    const hitTargets = [this.tableMesh, this.rightDiscardCollider].filter(Boolean);
                    const tableHits = this.raycaster.intersectObjects(hitTargets, false);
                    if (tableHits.length > 0) {
                        const discardSlot = this.selectedSlotIndex;
                        this.selectSlot(null);
                        if (this.onTileDiscardRequested) {
                            this.onTileDiscardRequested(discardSlot);
                        }
                        return;
                    }
                }

                this.handleClickOther();
            }

            this.isDeckClickCandidate = false;
            this.isLeftDiscardCandidate = false;
        });

        // Çift Tıklama: Taşı doğrudan at
        dom.addEventListener('dblclick', (e) => {
            if (this.engine.currentTurn !== 0 || this.engine.turnPhase !== 'DISCARD') return;

            const ndc = window.mvGetCanvasNDC ? window.mvGetCanvasNDC(e, dom) : (() => {
                const rect = dom.getBoundingClientRect();
                return { x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 };
            })();
            this.mouse.x = ndc.x;
            this.mouse.y = ndc.y;
            this.raycaster.setFromCamera(this.mouse, this.camera);

            const hits = this.raycaster.intersectObjects(this.playerRackGroup.children, true);
            let hitSlot = null;
            for (const hit of hits) {
                let obj = hit.object;
                while (obj && obj !== this.playerRackGroup) {
                    if (obj.userData && obj.userData.slotIndex !== undefined) {
                        hitSlot = obj.userData.slotIndex;
                        break;
                    }
                    obj = obj.parent;
                }
                if (hitSlot !== null) break;
            }

            const slotToDiscard = (hitSlot !== null && this.playerTileMeshes[hitSlot]) ? hitSlot : this.selectedSlotIndex;
            if (slotToDiscard !== null) {
                this.selectSlot(null);
                if (this.onTileDiscardRequested) {
                    this.onTileDiscardRequested(slotToDiscard);
                }
            }
        });

        // Klavye Kısayolu: Boşluk (Space) veya V tuşu ile Istakayı Büyüt / Masaya Dön
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.code === 'KeyV') {
                if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
                e.preventDefault();
                this.toggleRackView();
            }
        });

        // Ekran Boyutu ve Mobil Yön (Orientation) Değişimi (Otomatik Yatay Mod dahil)
        const syncViewportSize = () => {
            if (window.mvSyncMobileViewport) window.mvSyncMobileViewport();
            const sz = window.mvGetLogicalSize ? window.mvGetLogicalSize() : { w: this.container.clientWidth || window.innerWidth, h: this.container.clientHeight || window.innerHeight };
            const w = sz.w;
            const h = sz.h;
            if (!w || !h) return;
            this.camera.aspect = w / h;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(w, h);
        };
        window.addEventListener('resize', syncViewportSize);
        window.addEventListener('orientationchange', () => {
            syncViewportSize();
            setTimeout(syncViewportSize, 150);
            setTimeout(syncViewportSize, 420);
        });
    }

    // Verilen yerel X ve Y için en yakın slotu bulur (0-14 üst kat, 15-29 alt kat)
    findClosestSlot(localX, localY) {
        let bestSlot = null;
        let minDist = 2.4; // Algılama yarıçapı

        for (let i = 0; i < 30; i++) {
            const slotPos = this.getSlotLocalPosition(i);
            const dist = Math.hypot(localX - slotPos.x, localY - slotPos.y);
            if (dist < minDist) {
                minDist = dist;
                bestSlot = i;
            }
        }
        return bestSlot;
    }

    // Tıklayarak taşıma mantığı
    handleClickSlot(slotIdx) {
        if (this.selectedSlotIndex !== null && this.selectedSlotIndex !== slotIdx) {
            // Seçili taş varsa ve başka slota tıklandıysa: Araya yerleştir / kaydır
            this.insertRackTile(0, this.selectedSlotIndex, slotIdx);
            this.audio.playTileClack(0.5);
            this.selectSlot(null);
            this.renderGameState({ animateSlide: true });
            return;
        }

        if (this.engine.players[0].rackSlots[slotIdx]) {
            if (this.selectedSlotIndex === slotIdx) {
                this.selectSlot(null);
            } else {
                this.selectSlot(slotIdx);
                if (this.onTileSelected) this.onTileSelected(slotIdx);
            }
        }
    }

    handleClickOther() {
        this.raycaster.setFromCamera(this.mouse, this.camera);

        // Odak modundaysa ve masaya tıklandıysa masadaki doğal görünüme dön
        if (this.rackViewMode === 'FOCUS' && this.tableMesh) {
            const tableHits = this.raycaster.intersectObject(this.tableMesh, false);
            if (tableHits.length > 0) {
                this.toggleRackView('TABLE');
                this.selectSlot(null);
                return;
            }
        }

        // Boş slota tıklandıysa (Seçili taş varsa oraya taşır)
        const rackHits = this.raycaster.intersectObjects(this.slotColliders, true);
        if (rackHits.length > 0) {
            const slotIdx = rackHits[0].object.userData.slotIndex;
            if (slotIdx !== undefined && this.selectedSlotIndex !== null) {
                this.engine.swapRackSlots(0, this.selectedSlotIndex, slotIdx);
                this.audio.playTileClack(0.5);
                this.selectSlot(null);
                this.renderGameState();
                return;
            }
        }

        // Ortadaki Deste (Collider veya mesh çocukları üzerinden Taş Çek)
        let hitDeck = false;
        if (this.deckCollider) {
            const hits = this.raycaster.intersectObject(this.deckCollider, false);
            if (hits.length > 0) hitDeck = true;
        }
        if (!hitDeck && this.deckMeshGroup) {
            const hits = this.raycaster.intersectObjects(this.deckMeshGroup.children, true);
            if (hits.length > 0) hitDeck = true;
        }

        if (hitDeck) {
            if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                if (this.onDrawDeckRequested) this.onDrawDeckRequested();
            } else if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                if (window.okeyGameApp) window.okeyGameApp.notify('Elinizde 15 taş var, lütfen önce bir taş atın!', 'warning');
            }
            return;
        }

        // Ayşe'nin attığı taş (Yandan Al)
        let hitLeft = false;
        if (this.leftDiscardCollider) {
            const hits = this.raycaster.intersectObject(this.leftDiscardCollider, false);
            if (hits.length > 0) hitLeft = true;
        }
        if (!hitLeft && this.discardMeshGroups[3] && this.discardMeshGroups[3].length > 0) {
            const hits = this.raycaster.intersectObjects(this.discardMeshGroups[3], true);
            if (hits.length > 0) hitLeft = true;
        }

        if (hitLeft) {
            if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                if (this.onDrawDiscardRequested) this.onDrawDiscardRequested();
            } else if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
                if (window.okeyGameApp) window.okeyGameApp.notify('Elinizde 15 taş var, lütfen önce bir taş atın!', 'warning');
            }
            return;
        }

        this.selectSlot(null);
    }

    checkHover() {
        const dom = this.renderer.domElement;
        this.raycaster.setFromCamera(this.mouse, this.camera);

        // 0. Masanın solundaki 3D İkram (Çay, Kahve, Nargile vb.) üzerinde mi?
        let isOverItem = false;
        if (this.equippedItemGroup) {
            const itemHits = this.raycaster.intersectObjects(this.equippedItemGroup.children, true);
            if (itemHits.length > 0) isOverItem = true;
        }
        if (this.equippedItemHoverRing) {
            this.equippedItemHoverRing.material.opacity = isOverItem ? 0.72 : 0.0;
        }
        if (!this.isInteractingWithItem && this.equippedItemContent) {
            this.equippedItemContent.position.y = isOverItem ? 0.22 : 0.10;
        }
        if (isOverItem) {
            dom.style.cursor = 'var(--cursor-pointer)';
            return;
        }

        // 1. Ortadaki destenin üstünde mi?
        let isOverDeck = false;
        if (this.deckCollider) {
            const deckHits = this.raycaster.intersectObject(this.deckCollider, false);
            if (deckHits.length > 0) isOverDeck = true;
        }
        if (!isOverDeck && this.deckMeshGroup) {
            const deckHits = this.raycaster.intersectObjects(this.deckMeshGroup.children, true);
            if (deckHits.length > 0) isOverDeck = true;
        }

        if (isOverDeck) {
            if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                dom.style.cursor = 'var(--cursor-pointer)';
                if (this.deckHoverRing) this.deckHoverRing.visible = true;
                return;
            }
        }
        if (this.deckHoverRing) {
            this.deckHoverRing.visible = false;
        }

        // 2. Sol atma alanının (Ayşe'nin son taşı) üstünde mi?
        let isOverLeft = false;
        if (this.leftDiscardCollider) {
            const leftHits = this.raycaster.intersectObject(this.leftDiscardCollider, false);
            if (leftHits.length > 0) isOverLeft = true;
        }
        if (!isOverLeft && this.discardMeshGroups[3] && this.discardMeshGroups[3].length > 0) {
            const hits = this.raycaster.intersectObjects(this.discardMeshGroups[3], true);
            if (hits.length > 0) isOverLeft = true;
        }

        if (isOverLeft) {
            if (this.engine.currentTurn === 0 && this.engine.turnPhase === 'DRAW') {
                dom.style.cursor = 'var(--cursor-pointer)';
                return;
            }
        }

        // 3. Seçili taş varken masaya veya sağ atma tablasına bakıyorsa
        if (this.selectedSlotIndex !== null && this.engine.currentTurn === 0 && this.engine.turnPhase === 'DISCARD') {
            const hitTargets = [this.tableMesh, this.rightDiscardCollider].filter(Boolean);
            const tableHits = this.raycaster.intersectObjects(hitTargets, false);
            if (tableHits.length > 0) {
                dom.style.cursor = 'var(--cursor-target)';
                return;
            }
        }

        // 4. Istakadaki taşlar üzerinde hover efekti
        const hits = this.raycaster.intersectObjects(this.playerRackGroup.children, true);
        let foundSlot = null;

        for (const hit of hits) {
            let obj = hit.object;
            while (obj && obj !== this.playerRackGroup) {
                if (obj.userData && obj.userData.slotIndex !== undefined) {
                    foundSlot = obj.userData.slotIndex;
                    break;
                }
                obj = obj.parent;
            }
            if (foundSlot !== null) break;
        }

        if (foundSlot !== null && this.playerTileMeshes[foundSlot]) {
            dom.style.cursor = 'var(--cursor-grab)';
        } else if (!isOverDeck) {
            dom.style.cursor = 'var(--cursor-default)';
        }

        if (foundSlot !== this.hoveredSlotIndex) {
            if (this.hoveredSlotIndex !== null && this.hoveredSlotIndex !== this.selectedSlotIndex) {
                const mesh = this.playerTileMeshes[this.hoveredSlotIndex];
                if (mesh) {
                    const basePos = this.getSlotLocalPosition(this.hoveredSlotIndex);
                    new TWEEN.Tween(mesh.position).to({ y: basePos.y }, 100).start();
                }
            }

            this.hoveredSlotIndex = foundSlot;

            if (foundSlot !== null && foundSlot !== this.selectedSlotIndex) {
                const mesh = this.playerTileMeshes[foundSlot];
                if (mesh) {
                    const basePos = this.getSlotLocalPosition(foundSlot);
                    new TWEEN.Tween(mesh.position).to({ y: basePos.y + 0.15 }, 100).start();
                }
            }
        }
    }

    // ==========================================
    // ANİMASYON DÖNGÜSÜ
    // ==========================================

    animate(time) {
        requestAnimationFrame(this.animate);
        TWEEN.update();

        // Buckshot Roulette Organik Kafa Hareketi (Yalnızca BUCKSHOT modunda ve aktifken)
        if (this.cameraMode === 'BUCKSHOT' && this.headLookEnabled) {
            const damp = this.isDragging ? 0.2 : 1.0;
            const sens = this.headLookSensitivity || 1.0;

            const targetLookX = this.currentCamLook.x + (this.mouse.x * 5.2 * damp * sens);
            const targetLookY = this.currentCamLook.y + (this.mouse.y * 2.8 * damp * sens);
            const targetLookZ = this.currentCamLook.z - (Math.abs(this.mouse.x) * 1.0 * damp * sens);

            const targetLook = new THREE.Vector3(targetLookX, targetLookY, targetLookZ);
            this.actualCamLook.lerp(targetLook, 0.06);

            this.camera.lookAt(this.actualCamLook);
            this.camera.rotation.z = -this.mouse.x * 0.022 * damp * sens;
        } else {
            this.camera.lookAt(this.currentCamLook);
            this.camera.rotation.z = 0;
        }

        // Gösterge taşı masada sabit durur
        if (this.indicatorMesh) {
            this.indicatorMesh.position.y = 0.14;
        }

        // Masadaki çay / oralet ikramının hafif buhar sıcaklık nabzı
        if (this.equippedItemContent && this.equippedItemContent.children.length > 0) {
            const item = this.equippedItemContent.children[0];
            if (item && item.userData && item.userData.steamLight) {
                item.userData.steamLight.intensity = 0.28 + Math.sin(time * 0.004) * 0.12;
            }
        }

        // 3D Maket İnsanlar (Ahmet, Mehmet, Ayşe) animasyon ve mimik güncellemesi
        this.updateAmbientFx(time);

        if (this.mannequinManager) {
            const nowSec = (time || performance.now()) * 0.001;
            const deltaSec = this._lastRenderTime ? Math.min(nowSec - this._lastRenderTime, 0.1) : 0.016;
            this._lastRenderTime = nowSec;
            this.mannequinManager.update(deltaSec, nowSec);
        }

        this.renderer.render(this.scene, this.camera);
    }


    // Ortam animasyonları: çay buharı + havada uçuşan toz zerrecikleri + merkez halka nabzı
    initAmbientFx() {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        const tex = new THREE.CanvasTexture(c);
        this._fx = { steam: [], dust: null };
        this._fx.group = new THREE.Group();
        this.scene.add(this._fx.group);
        for (let i = 0; i < 7; i++) {
            const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
            const sp = new THREE.Sprite(m);
            sp.userData = { t: i / 7, sx: (Math.random() - 0.5) * 0.3 };
            this._fx.group.add(sp);
            this._fx.steam.push(sp);
        }
        const n = 90;
        const pos = new Float32Array(n * 3);
        const seeds = [];
        for (let i = 0; i < n; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 30;
            pos[i * 3 + 1] = 2 + Math.random() * 10;
            pos[i * 3 + 2] = (Math.random() - 0.5) * 30;
            seeds.push(Math.random() * 6.28);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: 0.35, transparent: true, opacity: 0.35, depthWrite: false, color: 0xffe8b0 }));
        dust.userData.seeds = seeds;
        this._fx.group.add(dust);
        this._fx.dust = dust;
    }

    updateAmbientFx(time) {
        if (!this._fx) {
            try { this.initAmbientFx(); } catch (e) { this._fx = { steam: [], dust: null, group: null }; }
        }
        const fx = this._fx;
        if (!fx || !fx.group) return;
        const t = (time || performance.now()) * 0.001;
        // Buhar: ikram nesnesinin üstünden yükselir
        let base = null;
        if (this.equippedItemContent) {
            base = new THREE.Vector3();
            this.equippedItemContent.getWorldPosition(base);
        }
        fx.steam.forEach(sp => {
            if (!base || !this.equippedItemContent || this.equippedItemContent.children.length === 0) { sp.material.opacity = 0; return; }
            const d = sp.userData;
            d.t = (d.t + 0.004) % 1;
            sp.position.set(base.x + d.sx + Math.sin(t * 2 + d.t * 6) * 0.12, base.y + 1.2 + d.t * 2.2, base.z);
            const sc = 0.4 + d.t * 0.9;
            sp.scale.set(sc, sc, 1);
            sp.material.opacity = Math.sin(d.t * Math.PI) * 0.28;
        });
        // Toz: yavaş süzülür
        if (fx.dust) {
            const arr = fx.dust.geometry.attributes.position.array;
            const seeds = fx.dust.userData.seeds;
            for (let i = 0; i < seeds.length; i++) {
                arr[i * 3 + 1] += Math.sin(t * 0.5 + seeds[i]) * 0.003 + 0.002;
                arr[i * 3] += Math.cos(t * 0.3 + seeds[i]) * 0.003;
                if (arr[i * 3 + 1] > 12) arr[i * 3 + 1] = 2;
            }
            fx.dust.geometry.attributes.position.needsUpdate = true;
        }
    }

    // ==========================================
    // 3D MAKET İNSAN KONTROL METODLARI
    // ==========================================

    triggerBotReactions(type, specificBotIdx = null, customText = null) {
        if (this.mannequinManager) {
            this.mannequinManager.triggerReaction(type, specificBotIdx, customText);
        }
    }

    animateBotThink(botIdx) {
        if (this.mannequinManager) {
            this.mannequinManager.animateBotThink(botIdx);
        }
    }

    stopBotThink(botIdx) {
        if (this.mannequinManager) {
            this.mannequinManager.stopBotThink(botIdx);
        }
    }

    animateBotDraw(botIdx, fromDiscard = false, onComplete = null) {
        if (this.mannequinManager) {
            this.mannequinManager.animateBotDraw(botIdx, fromDiscard, onComplete);
        } else if (onComplete) {
            onComplete();
        }
    }

    animateBotDiscard(botIdx, onComplete = null) {
        if (this.mannequinManager) {
            this.mannequinManager.animateBotDiscard(botIdx, onComplete);
        } else if (onComplete) {
            onComplete();
        }
    }

    updateMatchBots(configs) {
        if (this.mannequinManager) {
            this.mannequinManager.setupMatchBots(configs);
        }
    }

    // ==========================================
    // ÇOKLU OYUN 3D MASA MODU ('okey' | 'uno' | 'monopoly')
    // ==========================================

    setTableMode(mode = 'okey', extraData = null) {
        this.tableGameMode = mode;
        const isOkey = (mode === 'okey');

        if (this.playerRackGroup) this.playerRackGroup.visible = isOkey;
        if (this.opponentRacks) {
            this.opponentRacks.forEach(r => { if (r) r.visible = isOkey; });
        }
        if (this.deckMeshGroup) this.deckMeshGroup.visible = isOkey;
        if (this.discardTraysGroup) this.discardTraysGroup.visible = isOkey;
        if (this.centerZoneGroup) this.centerZoneGroup.visible = isOkey;
        if (this.equippedItemGroup) this.equippedItemGroup.visible = isOkey;
        if (this.discardMeshGroups) {
            this.discardMeshGroups.forEach(arr => {
                if (Array.isArray(arr)) arr.forEach(m => { if (m) m.visible = isOkey; });
            });
        }

        // Her oyun için farklı masa yüzeyi & pervaz rengi
        if (this.tableFeltMat && this.tableRimMat) {
            if (mode === 'uno') {
                // UNO: Seçili kart masası atmosferi (varsayılan Safir Gece)
                this.tableFeltMat.map = null;
                this.tableFeltMat.color.setHex(window.__UNO_TABLE_HEX__ || 0x162447);
                this.tableRimMat.color.setHex(0x8a5a44);
            } else if (mode === 'monopoly') {
                // Monopoly: Koyu antrasit/mermer görünümlü emlak masası
                this.tableFeltMat.map = null;
                this.tableFeltMat.color.setHex(0x1f2937);
                this.tableRimMat.color.setHex(0xc29b48);
            } else if (mode === 'chess') {
                // Satranç 3D: Kraliyet koyu lacivert kadife & altın çerçeve
                this.tableFeltMat.map = null;
                this.tableFeltMat.color.setHex(0x0b1320);
                this.tableRimMat.color.setHex(0xd4af37);
            } else {
                // Okey 3D: Klasik zümrüt yeşili kahvehane çuhası
                this.tableFeltMat.map = this.feltTexture;
                this.tableFeltMat.color.setHex(0xffffff);
                this.tableRimMat.color.setHex(0xffffff);
            }
            this.tableFeltMat.needsUpdate = true;
            this.tableRimMat.needsUpdate = true;
        }

        if (this.uno3DPropsGroup) {
            this.scene.remove(this.uno3DPropsGroup);
            this.uno3DPropsGroup = null;
            this.unoDrawCollider = null;
        }
        if (this.mono3DPropsGroup) {
            this.scene.remove(this.mono3DPropsGroup);
            this.mono3DPropsGroup = null;
            this.monoPawns = [];
            this.monoDice = [];
            this.monoBuildingsGroup = null;
        }

        if (mode === 'uno') {
            this.createUnoTableProps();
            if (this.mannequinManager && typeof this.mannequinManager.setUnoTablePose === 'function') {
                this.mannequinManager.setUnoTablePose(true, this.unoBackTexture);
            }
        } else {
            if (this.mannequinManager && typeof this.mannequinManager.setUnoTablePose === 'function') {
                this.mannequinManager.setUnoTablePose(false, null);
            }
            if (this.mannequinManager && typeof this.mannequinManager.setChessTablePose === 'function') {
                this.mannequinManager.setChessTablePose(mode === 'chess');
            }
            if (mode === 'monopoly') {
                this.createMonopolyTableProps(extraData);
            }
        }

        // Kamera geçişi (UNO için karakterlere ve ellere yakın doğal masa açısı)
        let targetPos = this.camOverviewPos;
        let targetLook = this.camOverviewLook;
        if (mode === 'uno') {
            targetPos = new THREE.Vector3(0, 10.2, 14.2);
            targetLook = new THREE.Vector3(0, 1.55, -1.6);
        } else if (mode === 'monopoly') {
            targetPos = new THREE.Vector3(0, 17.2, 17.6);
            targetLook = new THREE.Vector3(0, 0.25, 0.6);
        }

        if (this.camera) {
            if (typeof TWEEN !== 'undefined') {
                new TWEEN.Tween(this.currentCamPos)
                    .to({ x: targetPos.x, y: targetPos.y, z: targetPos.z }, 420)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .onUpdate(() => this.camera.position.copy(this.currentCamPos))
                    .start();

                new TWEEN.Tween(this.currentCamLook)
                    .to({ x: targetLook.x, y: targetLook.y, z: targetLook.z }, 420)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .onUpdate(() => {
                        if (this.actualCamLook) this.actualCamLook.copy(this.currentCamLook);
                        this.camera.lookAt(this.currentCamLook);
                    })
                    .start();
            } else {
                this.currentCamPos.copy(targetPos);
                this.currentCamLook.copy(targetLook);
                this.camera.position.copy(targetPos);
                this.camera.lookAt(targetLook);
            }
        }
    }

    syncUnoBotHandCounts(counts = [7, 7, 7]) {
        if (this.mannequinManager && typeof this.mannequinManager.updateUnoHandCounts === 'function') {
            this.mannequinManager.updateUnoHandCounts(counts);
        }
    }

    resetUno3DDiscardPile() {
        if (!this.uno3DDiscardGroup) return;
        while (this.uno3DDiscardGroup.children.length > 0) {
            this.uno3DDiscardGroup.remove(this.uno3DDiscardGroup.children[0]);
        }
        this.uno3DLastCardKey = '';
    }

    createUnoCardTexture(label = '3', colorName = 'red', subLabel = '', isWildOrigin = false) {
        const W = 512, H = 768;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        const colors = { red: '#d62828', blue: '#1d68c4', green: '#2b9348', yellow: '#e0a800', wild: '#181c26', back: '#141824' };
        const fill = colors[colorName] || colors.red;

        // Kalın beyaz kart kenarlığı
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.roundRect(24, 24, W - 48, H - 48, 28);
        ctx.fill();

        // Wild / +4 kartlarda köşelerde 4 renkli enerji halkası
        if (isWildOrigin && colorName !== 'back') {
            const segCols = ['#ef4444', '#3b82f6', '#22c55e', '#facc15'];
            ctx.save();
            ctx.translate(W / 2, H / 2);
            ctx.rotate(-0.36);
            for (let q = 0; q < 4; q++) {
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.ellipse(0, 0, 172, 282, 0, (q * Math.PI) / 2, ((q + 1) * Math.PI) / 2);
                ctx.closePath();
                ctx.fillStyle = segCols[q];
                ctx.globalAlpha = 0.28;
                ctx.fill();
            }
            ctx.restore();
            ctx.globalAlpha = 1;
        }

        // Eğik beyaz oval
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-0.36);
        ctx.beginPath();
        ctx.ellipse(0, 0, 168, 280, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.fill();
        ctx.lineWidth = 16;
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.stroke();
        ctx.restore();

        if (colorName === 'back') {
            const deckStyle = window.__UNO_DECK_STYLE__ || 'classic';
            const badgeFill = deckStyle === 'cyber' ? '#2563eb' : deckStyle === 'gold' ? '#18181b' : '#c92a2a';
            ctx.save();
            ctx.translate(W / 2, H / 2);
            ctx.rotate(-0.32);
            ctx.fillStyle = badgeFill;
            ctx.beginPath();
            ctx.roundRect(-152, -66, 304, 132, 26);
            ctx.fill();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 9;
            ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.font = '900 68px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('TEKNO', 0, 4);
            ctx.restore();
        } else {
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const centerY = subLabel ? H / 2 - 22 : H / 2 + 6;
            ctx.font = '900 236px "Segoe UI", "Arial Black", sans-serif';
            ctx.lineWidth = 22;
            ctx.strokeStyle = '#0f172a';
            ctx.strokeText(label, W / 2, centerY);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, W / 2, centerY);

            if (subLabel) {
                ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
                ctx.lineWidth = 10;
                ctx.strokeText(subLabel, W / 2, H / 2 + 126);
                ctx.fillStyle = '#fef08a';
                ctx.fillText(subLabel, W / 2, H / 2 + 126);
            }

            ctx.font = '900 72px "Segoe UI", "Arial Black", sans-serif';
            ctx.lineWidth = 10;
            ctx.fillStyle = '#ffffff';
            ctx.strokeText(label, 82, 94);
            ctx.fillText(label, 82, 94);

            ctx.save();
            ctx.translate(W - 82, H - 94);
            ctx.rotate(Math.PI);
            ctx.strokeText(label, 0, 0);
            ctx.fillText(label, 0, 0);
            ctx.restore();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 8;
        return tex;
    }

    createUnoTableProps() {
        const g = new THREE.Group();
        const backTex = this.createUnoCardTexture('TEKNO', 'back');
        this.unoBackTexture = backTex;
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
        const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.65 });

        // Masa ortası zarif altın UNO arena halkası (alt konsolun üstünde tam açık merkezde!)
        const arenaRing = new THREE.Mesh(
            new THREE.RingGeometry(4.25, 4.48, 48),
            new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.36 })
        );
        arenaRing.rotation.x = -Math.PI / 2;
        arenaRing.position.set(-0.35, 0.19, -1.75);
        g.add(arenaRing);

        // Sol-Orta: 3D Kapalı Çekme Destesi (Tıklanabilir!)
        for (let i = 0; i < 12; i++) {
            const card = new THREE.Mesh(
                new THREE.BoxGeometry(2.35, 0.065, 3.45),
                [sideMat, sideMat, i === 11 ? backMat : sideMat, sideMat, sideMat, sideMat]
            );
            card.position.set(-2.45, 0.24 + i * 0.068, -1.75);
            card.rotation.y = (i % 2 === 0 ? 0.035 : -0.025);
            card.castShadow = true;
            card.receiveShadow = true;
            g.add(card);
        }

        const drawHit = new THREE.Mesh(
            new THREE.BoxGeometry(2.9, 1.6, 4.0),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        drawHit.position.set(-2.45, 0.75, -1.75);
        g.add(drawHit);
        this.unoDrawCollider = drawHit;

        // Sağ-Orta: Masanın ortasında üst üste biriken atılmış UNO kartları yığını
        this.uno3DDiscardGroup = new THREE.Group();
        this.uno3DLastCardKey = '';
        this.uno3DSideMat = sideMat;
        g.add(this.uno3DDiscardGroup);

        this.uno3DPropsGroup = g;
        this.scene.add(g);
    }

    updateUno3DTopCard(card, displayColor, actorSeat = 0) {
        if (!this.uno3DDiscardGroup || !card) return;
        const key = `${card.id || card.label}_${displayColor}_${this.uno3DDiscardGroup.children.length === 0 ? 'init' : 'play'}`;
        if (this._unoLastCardId === (card.id || card.label) && this._unoLastDispCol === displayColor && this.uno3DDiscardGroup.children.length > 0) {
            return;
        }
        this._unoLastCardId = card.id || card.label;
        this._unoLastDispCol = displayColor;

        // Önceki en üst kartı normal yığın boyutuna ve hafif dağınık açıya çek
        const prevCount = this.uno3DDiscardGroup.children.length;
        if (prevCount > 0) {
            const prevTop = this.uno3DDiscardGroup.children[prevCount - 1];
            prevTop.scale.set(1, 1, 1);
            if (Math.abs(prevTop.rotation.y) < 0.14) {
                prevTop.rotation.y = (prevCount % 2 === 0 ? 1 : -1) * (0.22 + (prevCount % 5) * 0.09);
            }
        }

        const tex = this.createUnoCardTexture(card.label || '?', displayColor || 'red', card.sub || '', card.color === 'wild');
        const topMat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.52,
            emissive: 0xffffff,
            emissiveMap: tex,
            emissiveIntensity: 0.08
        });
        const sideMat = this.uno3DSideMat || new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(2.55, 0.055, 3.75),
            [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
        );

        // Yeni atılan en üst kart oyuncunun rahatça okuyacağı hafif açıyla tam ortada en üstte parlar!
        const targetX = 1.35 + (prevCount === 0 ? 0 : (Math.random() - 0.5) * 0.44);
        const targetZ = -1.75 + (prevCount === 0 ? 0 : (Math.random() - 0.5) * 0.44);
        const targetY = 0.25 + Math.min(prevCount, 26) * 0.052;
        const targetRotY = (prevCount === 0) ? -0.05 : ((Math.random() - 0.5) * 0.22);

        mesh.scale.set(1.07, 1.0, 1.07);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        this.uno3DDiscardGroup.add(mesh);

        while (this.uno3DDiscardGroup.children.length > 28) {
            const old = this.uno3DDiscardGroup.children[0];
            this.uno3DDiscardGroup.remove(old);
            this.uno3DDiscardGroup.children.forEach((c, ci) => {
                c.position.y = 0.25 + ci * 0.052;
            });
        }

        if (typeof TWEEN !== 'undefined' && prevCount > 0) {
            const origins = [
                { x: 0, y: 1.8, z: 8.2, ry: 0.4 },       // 0: Oyuncu (Ön)
                { x: 8.8, y: 2.6, z: -0.4, ry: -1.2 },   // 1: Efe (Sağ)
                { x: 0, y: 2.6, z: -8.6, ry: 2.6 },      // 2: Selin (Karşı)
                { x: -8.8, y: 2.6, z: -0.4, ry: 1.2 }    // 3: Kaan (Sol)
            ];
            const org = origins[actorSeat % 4] || origins[0];
            mesh.position.set(org.x, org.y, org.z);
            mesh.rotation.set(0.25, org.ry, 0);

            new TWEEN.Tween(mesh.position)
                .to({ x: targetX, y: targetY, z: targetZ }, 320)
                .easing(TWEEN.Easing.Cubic.Out)
                .start();
            new TWEEN.Tween(mesh.rotation)
                .to({ x: 0, y: targetRotY, z: 0 }, 320)
                .easing(TWEEN.Easing.Cubic.Out)
                .start();
        } else {
            mesh.position.set(targetX, targetY, targetZ);
            mesh.rotation.set(0, targetRotY, 0);
        }
    }

    drawMonoCustomIcon(ctx, type, name, cx, cy) {
        ctx.save();
        ctx.translate(cx, cy);
        if (type === 'chance') {
            // Parlak GUI Şans Soru İşareti Rozeti
            const g = ctx.createRadialGradient(0, -6, 4, 0, 0, 44);
            g.addColorStop(0, '#fde047');
            g.addColorStop(1, '#ea580c');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, 38, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 3.5;
            ctx.strokeStyle = '#7c2d12';
            ctx.stroke();
            ctx.font = '900 58px Georgia, serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#431407';
            ctx.strokeText('?', 0, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('?', 0, 4);
        } else if (type === 'comm') {
            // Altın İşlemeli Hazine Sandığı
            ctx.fillStyle = '#0284c7';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.roundRect(-34, -10, 68, 38, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.roundRect(-36, -28, 72, 22, [12, 12, 3, 3]);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#facc15';
            ctx.fillRect(-34, -10, 68, 7);
            ctx.beginPath();
            ctx.roundRect(-9, -15, 18, 18, 4);
            ctx.fill();
            ctx.stroke();
        } else if (type === 'rail') {
            const isAir = (name || '').toLowerCase().includes('havaliman');
            if (isAir) {
                // Vektör Jet Uçağı
                ctx.fillStyle = '#1e3a8a';
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(0, -36);
                ctx.lineTo(8, -12);
                ctx.lineTo(36, 4);
                ctx.lineTo(36, 12);
                ctx.lineTo(8, 6);
                ctx.lineTo(6, 26);
                ctx.lineTo(18, 34);
                ctx.lineTo(-18, 34);
                ctx.lineTo(-6, 26);
                ctx.lineTo(-8, 6);
                ctx.lineTo(-36, 12);
                ctx.lineTo(-36, 4);
                ctx.lineTo(-8, -12);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            } else {
                // Klasik Lokomotif Tren
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(-30, -8, 44, 24, 5);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.roundRect(4, -24, 24, 40, 4);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(-24, -22, 10, 14);
                ctx.fillStyle = '#bae6fd';
                ctx.fillRect(9, -18, 14, 12);
                [-18, 0, 18].forEach(wx => {
                    ctx.fillStyle = '#dc2626';
                    ctx.beginPath();
                    ctx.arc(wx, 20, 8, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                });
            }
        } else if (type === 'util') {
            const isWater = (name || '').toLowerCase().includes('su');
            if (isWater) {
                // Su Damlası Rozeti
                const wg = ctx.createLinearGradient(0, -34, 0, 32);
                wg.addColorStop(0, '#38bdf8');
                wg.addColorStop(1, '#0369a1');
                ctx.fillStyle = wg;
                ctx.strokeStyle = '#0c4a6e';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(0, -34);
                ctx.bezierCurveTo(28, -2, 28, 30, 0, 32);
                ctx.bezierCurveTo(-28, 30, -28, -2, 0, -34);
                ctx.fill();
                ctx.stroke();
            } else {
                // Parlak Ampul
                const eg = ctx.createRadialGradient(0, -8, 4, 0, -8, 28);
                eg.addColorStop(0, '#fef9c3');
                eg.addColorStop(1, '#f59e0b');
                ctx.fillStyle = eg;
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, -8, 22, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#64748b';
                ctx.fillRect(-10, 12, 20, 14);
                ctx.strokeRect(-10, 12, 20, 14);
            }
        } else if (type === 'tax') {
            // Elmas / Altın Vergi Mührü
            ctx.fillStyle = '#38bdf8';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-20, -24);
            ctx.lineTo(20, -24);
            ctx.lineTo(32, -6);
            ctx.lineTo(0, 30);
            ctx.lineTo(-32, -6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(-32, -6);
            ctx.lineTo(32, -6);
            ctx.stroke();
        }
        ctx.restore();
    }

    createMonopolyDeckCardTexture(deckType = 'chance') {
        const W = 512, H = 336;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        const isChance = (deckType === 'chance');

        // Beyaz kart dış kenarlığı
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, W, H);

        // Zengin degrade kart gövdesi
        const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 290);
        if (isChance) {
            bg.addColorStop(0, '#fb923c');
            bg.addColorStop(0.6, '#ea580c');
            bg.addColorStop(1, '#9a3412');
        } else {
            bg.addColorStop(0, '#38bdf8');
            bg.addColorStop(0.6, '#0284c7');
            bg.addColorStop(1, '#075985');
        }
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(14, 14, W - 28, H - 28, 20);
        ctx.fill();

        // Altın işlemeli çift iç çerçeve
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(28, 28, W - 56, H - 56, 14);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(38, 38, W - 76, H - 76, 10);
        ctx.stroke();

        // Köşe süs rozetleri
        [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]].forEach(([kx, ky]) => {
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(kx, ky, 7, 0, Math.PI * 2);
            ctx.fill();
        });

        // Merkez illüstrasyon madalyonu
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.arc(W / 2, H / 2 - 22, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.stroke();

        this.drawMonoCustomIcon(ctx, isChance ? 'chance' : 'comm', '', W / 2, H / 2 - 22);

        // Alt kurdele başlık bandı
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 155, H - 92, 310, 48, 24);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = '900 28px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isChance ? '✦ ŞANS KARTI ✦' : '✦ KAMU FONU ✦', W / 2, H - 67);

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 8;
        return tex;
    }

    createMonopolyBoardTexture(boardData) {
        const S = 2048;
        const canvas = document.createElement('canvas');
        canvas.width = S;
        canvas.height = S;
        const ctx = canvas.getContext('2d');

        // Lüks kadife-nane degrade tahta zemini
        const boardGrad = ctx.createRadialGradient(S / 2, S / 2, 120, S / 2, S / 2, S * 0.72);
        boardGrad.addColorStop(0, '#eaf7ed');
        boardGrad.addColorStop(0.65, '#d2ead8');
        boardGrad.addColorStop(1, '#b8dbc2');
        ctx.fillStyle = boardGrad;
        ctx.fillRect(0, 0, S, S);

        // Dış koyu çerçeve + altın ince kontur
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 16;
        ctx.strokeRect(8, 8, S - 16, S - 16);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, S - 36, S - 36);

        const corner = 268;
        const edgeW = (S - 2 * corner) / 9;

        // İç oyun alanı çerçevesi (çift katmanlı lacivert & altın)
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        ctx.strokeRect(corner, corner, S - 2 * corner, S - 2 * corner);
        ctx.strokeStyle = '#caa23e';
        ctx.lineWidth = 3;
        ctx.strokeRect(corner + 12, corner + 12, S - 2 * (corner + 12), S - 2 * (corner + 12));

        // Merkez Anadolu & Pusula Filigran Deseni
        ctx.save();
        ctx.translate(S / 2, S / 2);
        ctx.strokeStyle = 'rgba(15, 65, 42, 0.08)';
        ctx.lineWidth = 4;
        for (let r of [240, 380, 520]) {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (let a = 0; a < 8; a++) {
            ctx.save();
            ctx.rotate((a * Math.PI) / 4);
            ctx.strokeRect(-260, -260, 520, 520);
            ctx.restore();
        }
        ctx.restore();

        // Merkez 3D Görünümlü Eğik Kırmızı-Altın TÜRKİYE EMLAK Arması
        ctx.save();
        ctx.translate(S / 2, S / 2);
        ctx.rotate(-Math.PI / 4);

        // Derin gölge
        ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
        ctx.beginPath();
        ctx.roundRect(-535, -110, 1090, 240, 26);
        ctx.fill();

        // Altın dış kalkan
        const goldGrad = ctx.createLinearGradient(-540, -125, 540, 125);
        goldGrad.addColorStop(0, '#fef08a');
        goldGrad.addColorStop(0.5, '#eab308');
        goldGrad.addColorStop(1, '#a16207');
        ctx.fillStyle = goldGrad;
        ctx.beginPath();
        ctx.roundRect(-545, -122, 1090, 244, 26);
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();

        // Koyu yakut-kırmızı iç arma
        const redGrad = ctx.createLinearGradient(0, -108, 0, 108);
        redGrad.addColorStop(0, '#ef4444');
        redGrad.addColorStop(0.5, '#dc2626');
        redGrad.addColorStop(1, '#991b1b');
        ctx.fillStyle = redGrad;
        ctx.beginPath();
        ctx.roundRect(-528, -106, 1056, 212, 18);
        ctx.fill();

        // Üst parlama şeridi
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.beginPath();
        ctx.roundRect(-520, -100, 1040, 75, [14, 14, 40, 40]);
        ctx.fill();

        // Ana Başlık
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 96px "Segoe UI", "Arial Black", sans-serif';
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#450a0a';
        ctx.strokeText('TÜRKİYE EMLAK', 0, -12);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('TÜRKİYE EMLAK', 0, -12);

        // Alt VIP Altın Kapsül
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(-240, 46, 480, 44, 22);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText('★ MASA OYUNU • VIP EDİSYON ★', 0, 69);
        ctx.restore();

        // Kamu Fonu & Şans Kart Yuvaları (Süslü Kesikli Çerçeve)
        [
            { cx: corner + 365, cy: corner + 365, col: '#0284c7', lbl: 'KAMU FONU DESTESİ' },
            { cx: S - corner - 365, cy: S - corner - 365, col: '#ea580c', lbl: 'ŞANS KARTI DESTESİ' }
        ].forEach(slot => {
            ctx.save();
            ctx.translate(slot.cx, slot.cy);
            ctx.rotate(-Math.PI / 4);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.beginPath();
            ctx.roundRect(-168, -112, 336, 224, 18);
            ctx.fill();
            ctx.setLineDash([14, 10]);
            ctx.lineWidth = 5;
            ctx.strokeStyle = slot.col;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = slot.col;
            ctx.font = '800 20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(slot.lbl, 0, 138);
            ctx.restore();
        });

        // 40 Kareyi Özel GUI İllüstrasyonlarla Çiz
        const squares = boardData || [];
        for (let i = 0; i < 40; i++) {
            const sq = squares[i] || { name: `Kare ${i}`, type: 'prop' };
            ctx.save();
            let x = 0, y = 0, w = edgeW, h = corner, rot = 0;
            if (i === 0) { x = S - corner; y = S - corner; w = corner; h = corner; rot = 0; }
            else if (i < 10) { x = S - corner - i * edgeW; y = S - corner; w = edgeW; h = corner; rot = 0; }
            else if (i === 10) { x = 0; y = S - corner; w = corner; h = corner; rot = 0; }
            else if (i < 20) {
                const k = i - 10;
                x = corner; y = S - corner - k * edgeW; w = edgeW; h = corner; rot = Math.PI / 2;
            }
            else if (i === 20) { x = 0; y = 0; w = corner; h = corner; rot = Math.PI; }
            else if (i < 30) {
                const k = i - 20;
                x = corner + k * edgeW; y = corner; w = edgeW; h = corner; rot = Math.PI;
            }
            else if (i === 30) { x = S - corner; y = 0; w = corner; h = corner; rot = -Math.PI / 2; }
            else {
                const k = i - 30;
                x = S - corner; y = corner + (k - 1) * edgeW + edgeW; w = edgeW; h = corner; rot = -Math.PI / 2;
            }

            if (i % 10 === 0) {
                // 4 Özel İllüstrasyonlu Köşe Karesi
                ctx.fillStyle = '#e2f2e6';
                ctx.fillRect(x, y, w, h);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 5;
                ctx.strokeRect(x, y, w, h);

                const cx = x + w / 2, cy = y + h / 2;
                ctx.textAlign = 'center';

                if (i === 0) {
                    // BAŞLANGIÇ Köşesi: Üst başlık + Maaş rozeti + Kırmızı ilerleme oku
                    ctx.fillStyle = '#0f172a';
                    ctx.font = '900 30px "Segoe UI", Arial';
                    ctx.fillText('BAŞLANGIÇ', cx, y + 44);

                    ctx.fillStyle = '#15803d';
                    ctx.beginPath();
                    ctx.roundRect(cx - 98, y + 62, 196, 34, 17);
                    ctx.fill();
                    ctx.fillStyle = '#fef08a';
                    ctx.font = '800 18px Arial';
                    ctx.fillText('+2.000₺ MAAŞ AL', cx, y + 85);

                    // Kırmızı kalın sol yön oku (alt kenarda, piyonların altında kalmaz)
                    ctx.fillStyle = '#dc2626';
                    ctx.strokeStyle = '#7f1d1d';
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(x + w - 34, y + h - 42);
                    ctx.lineTo(x + 78, y + h - 42);
                    ctx.lineTo(x + 78, y + h - 58);
                    ctx.lineTo(x + 30, y + h - 32);
                    ctx.lineTo(x + 78, y + h - 6);
                    ctx.lineTo(x + 78, y + h - 22);
                    ctx.lineTo(x + w - 34, y + h - 22);
                    ctx.closePath();
                    ctx.fill();
                    ctx.stroke();
                } else if (i === 10) {
                    // HAPİSHANE / ZİYARET Köşesi: Turuncu demir parmaklıklı iç hücre
                    const jx = x + 68, jy = y + 12, jw = w - 80, jh = h - 80;
                    ctx.fillStyle = '#f97316';
                    ctx.fillRect(jx, jy, jw, jh);
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(jx, jy, jw, jh);

                    // Demir parmaklıklar
                    ctx.fillStyle = '#e2e8f0';
                    ctx.fillRect(jx + 24, jy + 36, jw - 48, jh - 68);
                    ctx.strokeRect(jx + 24, jy + 36, jw - 48, jh - 68);
                    for (let bx = jx + 44; bx < jx + jw - 30; bx += 22) {
                        ctx.beginPath();
                        ctx.moveTo(bx, jy + 36);
                        ctx.lineTo(bx, jy + jh - 32);
                        ctx.stroke();
                    }
                    ctx.fillStyle = '#0f172a';
                    ctx.font = '900 22px Arial';
                    ctx.fillText('HAPİSHANE', jx + jw / 2, jy + 26);
                    ctx.fillStyle = '#991b1b';
                    ctx.font = '900 20px Arial';
                    ctx.fillText('3 TUR OYNANAMAZ', cx, y + h - 24);
                } else if (i === 20) {
                    // ÜCRETSİZ OTOPARK Köşesi
                    ctx.fillStyle = '#fef3c7';
                    ctx.beginPath();
                    ctx.arc(cx, cy - 10, 68, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.lineWidth = 5;
                    ctx.strokeStyle = '#d97706';
                    ctx.stroke();

                    // Kırmızı klasik araba vektörü
                    ctx.fillStyle = '#dc2626';
                    ctx.beginPath();
                    ctx.roundRect(cx - 44, cy - 12, 88, 26, 8);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.roundRect(cx - 26, cy - 30, 52, 22, 8);
                    ctx.fill();
                    ctx.fillStyle = '#0f172a';
                    ctx.beginPath(); ctx.arc(cx - 26, cy + 16, 10, 0, Math.PI * 2); ctx.fill();
                    ctx.beginPath(); ctx.arc(cx + 26, cy + 16, 10, 0, Math.PI * 2); ctx.fill();

                    ctx.fillStyle = '#0f172a';
                    ctx.font = '900 23px Arial';
                    ctx.fillText('ÜCRETSİZ', cx, y + 34);
                    ctx.fillText('OTOPARK', cx, y + h - 20);
                } else if (i === 30) {
                    // HAPSE GİT! Köşesi
                    const pg = ctx.createRadialGradient(cx, cy - 8, 8, cx, cy - 8, 64);
                    pg.addColorStop(0, '#60a5fa');
                    pg.addColorStop(1, '#1d4ed8');
                    ctx.fillStyle = pg;
                    ctx.beginPath();
                    ctx.arc(cx, cy - 8, 62, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.lineWidth = 4;
                    ctx.strokeStyle = '#0f172a';
                    ctx.stroke();

                    // Polis sireni / düdük rozeti
                    ctx.fillStyle = '#ef4444';
                    ctx.beginPath();
                    ctx.roundRect(cx - 24, cy - 30, 48, 34, [18, 18, 4, 4]);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#fde047';
                    ctx.fillRect(cx - 32, cy + 4, 64, 12);

                    ctx.fillStyle = '#991b1b';
                    ctx.font = '900 26px Arial';
                    ctx.fillText('HAPSE GİT!', cx, y + h - 22);
                }
            } else {
                // 36 Kenar Karesi
                ctx.translate(x, y);
                ctx.rotate(rot);

                ctx.fillStyle = '#edf8ef';
                ctx.fillRect(0, 0, w, h);
                ctx.strokeStyle = '#0f172a';
                ctx.lineWidth = 4;
                ctx.strokeRect(0, 0, w, h);

                if (sq.color && sq.type === 'prop') {
                    // Parlak kabartmalı şehir renk şeridi
                    ctx.fillStyle = sq.color;
                    ctx.fillRect(3, 3, w - 6, 58);
                    ctx.fillStyle = 'rgba(255,255,255,0.26)';
                    ctx.fillRect(3, 3, w - 6, 18);
                    ctx.strokeStyle = '#0f172a';
                    ctx.lineWidth = 3.5;
                    ctx.strokeRect(3, 3, w - 6, 58);
                }

                // İsim
                ctx.fillStyle = '#0f172a';
                ctx.textAlign = 'center';
                ctx.font = '800 21px "Segoe UI", Arial, sans-serif';
                const words = (sq.name || '').split(' ');
                const baseTextY = (sq.type === 'prop') ? 92 : 44;
                words.slice(0, 2).forEach((wd, wi) => {
                    ctx.fillText(wd, w / 2, baseTextY + wi * 25);
                });

                // Özel kare ikonu (Vektör GUI çizimi)
                if (sq.type !== 'prop') {
                    this.drawMonoCustomIcon(ctx, sq.type, sq.name, w / 2, 146);
                }

                // Alt fiyat / vergi kapsülü
                if (sq.price || sq.sub) {
                    const priceStr = sq.price ? `${sq.price.toLocaleString('tr-TR')}₺` : sq.sub;
                    ctx.fillStyle = sq.price ? '#dcfce7' : '#fee2e2';
                    ctx.strokeStyle = sq.price ? '#166534' : '#991b1b';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.roundRect(12, h - 46, w - 24, 32, 10);
                    ctx.fill();
                    ctx.stroke();

                    ctx.font = '900 20px "Segoe UI", Arial';
                    ctx.fillStyle = sq.price ? '#065f46' : '#991b1b';
                    ctx.fillText(priceStr, w / 2, h - 24);
                }
            }
            ctx.restore();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 8;
        return tex;
    }

    getMonopolySquareWorldPos(sqIdx, slotOffset = 0) {
        const boardSize = this.monoBoardSize || 20.6;
        const half = boardSize / 2;
        const corner = (268 / 2048) * boardSize;
        const edge = (boardSize - 2 * corner) / 9;
        const idx = ((sqIdx % 40) + 40) % 40;

        let x = 0, z = 0;
        if (idx === 0) { x = half - corner / 2; z = half - corner / 2; }
        else if (idx < 10) { x = half - corner - (idx - 0.5) * edge; z = half - corner / 2; }
        else if (idx === 10) { x = -half + corner / 2; z = half - corner / 2; }
        else if (idx < 20) { x = -half + corner / 2; z = half - corner - (idx - 10 - 0.5) * edge; }
        else if (idx === 20) { x = -half + corner / 2; z = -half + corner / 2; }
        else if (idx < 30) { x = -half + corner + (idx - 20 - 0.5) * edge; z = -half + corner / 2; }
        else if (idx === 30) { x = half - corner / 2; z = -half + corner / 2; }
        else { x = half - corner / 2; z = -half + corner + (idx - 30 - 0.5) * edge; }

        const isCorner = (idx % 10 === 0);
        const spread = isCorner ? 0.56 : 0.36;
        const offsets = [[-spread, -spread * 0.65], [spread, -spread * 0.65], [-spread, spread * 0.45], [spread, spread * 0.45]];
        const off = offsets[slotOffset % 4];
        return new THREE.Vector3(x + off[0], 0.30, z + off[1]);
    }

    createDiceFaceTexture(num) {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, 128, 128);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, 122, 122);

        const pips = {
            1: [[64, 64]],
            2: [[34, 34], [94, 94]],
            3: [[34, 34], [64, 64], [94, 94]],
            4: [[34, 34], [94, 34], [34, 94], [94, 94]],
            5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]],
            6: [[34, 30], [94, 30], [34, 64], [94, 64], [34, 98], [94, 98]]
        };
        ctx.fillStyle = num === 1 ? '#dc2626' : '#0f172a';
        (pips[num] || pips[1]).forEach(([px, py]) => {
            ctx.beginPath();
            ctx.arc(px, py, 11, 0, Math.PI * 2);
            ctx.fill();
        });
        return new THREE.CanvasTexture(canvas);
    }

    createMonopolyTokenBadgeTexture(idx) {
        const S = 256;
        const canvas = document.createElement('canvas');
        canvas.width = S;
        canvas.height = S;
        const ctx = canvas.getContext('2d');

        const palettes = [
            ['#fef08a', '#d97706', '#78350f'], // 0: Altın Spor Araba
            ['#fda4af', '#e11d48', '#881337'], // 1: Yakut Topuklu Ayakkabı
            ['#bae6fd', '#0284c7', '#0c4a6e'], // 2: Safir Jet Uçağı
            ['#86efac', '#059669', '#064e3b']  // 3: Zümrüt Yat
        ];
        const [cLight, cMid, cDark] = palettes[idx % 4];

        // Dış altın madalyon çemberi
        const rim = ctx.createLinearGradient(0, 0, S, S);
        rim.addColorStop(0, '#fef08a');
        rim.addColorStop(0.5, '#eab308');
        rim.addColorStop(1, '#a16207');
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(S / 2, S / 2, 118, 0, Math.PI * 2);
        ctx.fill();

        // İç renkli mine zemin
        const bg = ctx.createRadialGradient(S / 2, S / 2 - 20, 14, S / 2, S / 2, 104);
        bg.addColorStop(0, cMid);
        bg.addColorStop(1, cDark);
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(S / 2, S / 2, 102, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = cLight;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(S / 2, S / 2, 92, 0, Math.PI * 2);
        ctx.stroke();

        // Özel GUI vektör ikon çizimi
        ctx.save();
        ctx.translate(S / 2, S / 2);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 5;
        ctx.lineJoin = 'round';

        if (idx === 0) {
            // Spor Araba Silüeti
            ctx.beginPath();
            ctx.moveTo(-66, 18);
            ctx.lineTo(-62, -4);
            ctx.quadraticCurveTo(-40, -8, -26, -28);
            ctx.lineTo(20, -28);
            ctx.quadraticCurveTo(42, -6, 66, -2);
            ctx.lineTo(68, 18);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(-20, -22); ctx.lineTo(15, -22); ctx.lineTo(28, -5); ctx.lineTo(-28, -5); ctx.closePath();
            ctx.fill();
            [-38, 38].forEach(wx => {
                ctx.fillStyle = '#0f172a';
                ctx.beginPath(); ctx.arc(wx, 20, 16, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#fde047';
                ctx.beginPath(); ctx.arc(wx, 20, 7, 0, Math.PI * 2); ctx.fill();
            });
        } else if (idx === 1) {
            // Topuklu Stiletto Ayakkabı
            ctx.fillStyle = '#fff1f2';
            ctx.beginPath();
            ctx.moveTo(-48, -42);
            ctx.quadraticCurveTo(-30, -10, -18, 12);
            ctx.quadraticCurveTo(18, 28, 60, 26);
            ctx.quadraticCurveTo(64, 36, 42, 38);
            ctx.lineTo(4, 38);
            ctx.quadraticCurveTo(-18, 16, -34, 2);
            ctx.lineTo(-36, 38);
            ctx.lineTo(-48, 38);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (idx === 2) {
            // Jet Uçağı
            ctx.beginPath();
            ctx.moveTo(0, -62);
            ctx.lineTo(12, -22);
            ctx.lineTo(62, 6);
            ctx.lineTo(62, 20);
            ctx.lineTo(12, 8);
            ctx.lineTo(9, 40);
            ctx.lineTo(28, 54);
            ctx.lineTo(-28, 54);
            ctx.lineTo(-9, 40);
            ctx.lineTo(-12, 8);
            ctx.lineTo(-62, 20);
            ctx.lineTo(-62, 6);
            ctx.lineTo(-12, -22);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            // Lüks Yat / Gemi
            ctx.beginPath();
            ctx.moveTo(-64, 8);
            ctx.lineTo(66, 2);
            ctx.lineTo(46, 36);
            ctx.lineTo(-50, 36);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.moveTo(-32, 6); ctx.lineTo(-20, -24); ctx.lineTo(26, -24); ctx.lineTo(38, 4); ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-6, -44, 16, 20);
            ctx.strokeRect(-6, -44, 16, 20);
        }
        ctx.restore();

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 8;
        return tex;
    }

    createMonopolyFigureMesh(idx) {
        const pg = new THREE.Group();
        const colors = [0xf59e0b, 0xe11d48, 0x0284c7, 0x10b981];
        const mainColor = colors[idx % 4];
        const mat = new THREE.MeshStandardMaterial({ color: mainColor, metalness: 0.55, roughness: 0.22 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.78, roughness: 0.20 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 });
        const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.7, roughness: 0.12 });

        // 1. Altın Çerçeveli Koleksiyon Kaidesi (Pedestal)
        const baseGold = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.40, 0.08, 28), goldMat);
        baseGold.position.y = 0.04;
        const basePad = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.32, 0.05, 28), darkMat);
        basePad.position.y = 0.09;
        pg.add(baseGold, basePad);

        // 2. Yumuşak Kavisli 3D Extrude Heykel + Çift Yüzlü GUI Madalyon
        const extrudeOpts = { depth: 0.24, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 20 };

        if (idx === 0) {
            // 🏎️ Aerodinamik Spor Araba (Kavisli Extrude Gövde + Alaşım Jantlar)
            const carShape = new THREE.Shape();
            carShape.moveTo(-0.42, 0.0);
            carShape.lineTo(0.42, 0.0);
            carShape.quadraticCurveTo(0.44, 0.14, 0.34, 0.16);
            carShape.lineTo(0.16, 0.19);
            carShape.quadraticCurveTo(0.06, 0.33, -0.02, 0.33);
            carShape.lineTo(-0.22, 0.33);
            carShape.quadraticCurveTo(-0.32, 0.20, -0.40, 0.18);
            carShape.lineTo(-0.44, 0.24);
            carShape.lineTo(-0.46, 0.14);
            carShape.closePath();

            const carGeo = new THREE.ExtrudeGeometry(carShape, extrudeOpts);
            carGeo.center();
            const carBody = new THREE.Mesh(carGeo, mat);
            carBody.rotation.y = Math.PI / 2;
            carBody.position.y = 0.28;
            pg.add(carBody);

            const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), glassMat);
            canopy.scale.set(0.85, 0.65, 1.35);
            canopy.position.set(0, 0.35, -0.02);
            pg.add(canopy);

            [[-0.22, 0.24], [0.22, 0.24], [-0.22, -0.24], [0.22, -0.24]].forEach(([wx, wz]) => {
                const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 18), darkMat);
                tire.rotation.z = Math.PI / 2;
                tire.position.set(wx, 0.17, wz);
                const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 14), goldMat);
                rim.rotation.z = Math.PI / 2;
                rim.position.set(wx, 0.17, wz);
                pg.add(tire, rim);
            });
        } else if (idx === 1) {
            // 👠 Zarif Kavisli Stiletto Topuklu Ayakkabı
            const shoeShape = new THREE.Shape();
            shoeShape.moveTo(-0.30, 0.42);
            shoeShape.quadraticCurveTo(-0.18, 0.18, -0.05, 0.08);
            shoeShape.quadraticCurveTo(0.15, 0.0, 0.34, 0.0);
            shoeShape.quadraticCurveTo(0.36, 0.07, 0.22, 0.10);
            shoeShape.quadraticCurveTo(0.04, 0.12, -0.14, 0.28);
            shoeShape.lineTo(-0.20, 0.0);
            shoeShape.lineTo(-0.27, 0.0);
            shoeShape.lineTo(-0.25, 0.26);
            shoeShape.quadraticCurveTo(-0.32, 0.34, -0.30, 0.42);

            const shoeGeo = new THREE.ExtrudeGeometry(shoeShape, { ...extrudeOpts, depth: 0.20 });
            shoeGeo.center();
            const shoeMesh = new THREE.Mesh(shoeGeo, mat);
            shoeMesh.rotation.y = Math.PI / 2;
            shoeMesh.position.y = 0.32;
            pg.add(shoeMesh);
        } else if (idx === 2) {
            // ✈️ Swept-Wing Jet Uçağı
            const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.88, 20), mat);
            fuselage.rotation.x = Math.PI / 2;
            fuselage.position.set(0, 0.34, 0.04);

            const wingShape = new THREE.Shape();
            wingShape.moveTo(0, 0.22);
            wingShape.lineTo(0.46, -0.08);
            wingShape.lineTo(0.46, -0.18);
            wingShape.lineTo(0, -0.02);
            wingShape.lineTo(-0.46, -0.18);
            wingShape.lineTo(-0.46, -0.08);
            wingShape.closePath();

            const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
            wingGeo.center();
            const wings = new THREE.Mesh(wingGeo, mat);
            wings.rotation.x = Math.PI / 2;
            wings.position.set(0, 0.34, 0.02);

            const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), goldMat);
            tail.position.set(0, 0.48, -0.30);
            const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), glassMat);
            canopy.scale.set(0.8, 0.7, 1.8);
            canopy.position.set(0, 0.41, 0.16);
            pg.add(fuselage, wings, tail, canopy);
        } else {
            // 🚢 Lüks Yat / Gemi
            const hullShape = new THREE.Shape();
            hullShape.moveTo(-0.38, 0.18);
            hullShape.lineTo(0.42, 0.22);
            hullShape.quadraticCurveTo(0.32, 0.0, 0.22, 0.0);
            hullShape.lineTo(-0.32, 0.0);
            hullShape.closePath();

            const hullGeo = new THREE.ExtrudeGeometry(hullShape, { ...extrudeOpts, depth: 0.26 });
            hullGeo.center();
            const hull = new THREE.Mesh(hullGeo, mat);
            hull.rotation.y = Math.PI / 2;
            hull.position.y = 0.22;

            const pearlMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
            const cabin1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.44), pearlMat);
            cabin1.position.set(0, 0.36, -0.04);
            const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.10, 0.26), glassMat);
            bridge.position.set(0, 0.46, 0.0);
            const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.18, 14), goldMat);
            funnel.rotation.x = -0.22;
            funnel.position.set(0, 0.56, -0.10);
            pg.add(hull, cabin1, bridge, funnel);
        }

        // 3. Üstte Her Açıdan Kameraya Bakan Parlak GUI Madalyon İkonu
        const badgeTex = this.createMonopolyTokenBadgeTexture(idx);
        const badgeSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex, transparent: true }));
        badgeSprite.scale.set(0.52, 0.52, 1);
        badgeSprite.position.set(0, 0.84, 0);
        pg.add(badgeSprite);

        pg.traverse(c => { if (c.isMesh) c.castShadow = true; });
        return pg;
    }

    createMonopolyTableProps(boardData) {
        const g = new THREE.Group();
        this.monoBoardSize = 20.6;

        // 1. Zengin GUI İllüstrasyonlu 3D Monopoly Tahtası
        const boardTex = this.createMonopolyBoardTexture(boardData);
        const sideMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.40, metalness: 0.2 });
        const topMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.48 });
        const boardMesh = new THREE.Mesh(
            new THREE.BoxGeometry(this.monoBoardSize, 0.30, this.monoBoardSize),
            [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]
        );
        boardMesh.position.set(0, 0.15, 0);
        boardMesh.receiveShadow = true;
        boardMesh.castShadow = true;
        g.add(boardMesh);

        // 2. 4 Özel 3D Koleksiyon Figürü + GUI Madalyonu (Oyuncu seçili figürünü alır)
        const humanChoice = (typeof window.__MONO_HUMAN_TOKEN_IDX__ === 'number') ? window.__MONO_HUMAN_TOKEN_IDX__ : 0;
        const figOrder = [humanChoice, ...[0, 1, 2, 3].filter(x => x !== humanChoice)];
        this.monoPawns = [0, 1, 2, 3].map(idx => {
            const pg = this.createMonopolyFigureMesh(figOrder[idx]);
            const p0 = this.getMonopolySquareWorldPos(0, idx);
            pg.position.copy(p0);
            g.add(pg);
            return pg;
        });

        // 3. Tahta Üstünde İllüstrasyonlu 3D Kamu Fonu & Şans Kart Desteleri
        this.monoCommCardTex = this.createMonopolyDeckCardTexture('comm');
        this.monoChanceCardTex = this.createMonopolyDeckCardTexture('chance');
        const cardEdgeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
        const commTopMat = new THREE.MeshStandardMaterial({ map: this.monoCommCardTex, roughness: 0.42 });
        const chanceTopMat = new THREE.MeshStandardMaterial({ map: this.monoChanceCardTex, roughness: 0.42 });

        this.monoCommDeckPos = new THREE.Vector3(-3.95, 0.45, -3.95);
        this.monoChanceDeckPos = new THREE.Vector3(3.95, 0.45, 3.95);

        [
            { pos: this.monoCommDeckPos, top: commTopMat },
            { pos: this.monoChanceDeckPos, top: chanceTopMat }
        ].forEach(d => {
            for (let i = 0; i < 6; i++) {
                const isTop = (i === 5);
                const mats = isTop
                    ? [cardEdgeMat, cardEdgeMat, d.top, cardEdgeMat, cardEdgeMat, cardEdgeMat]
                    : cardEdgeMat;
                const cm = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.055, 1.82), mats);
                const jitter = (i - 2.5) * 0.012;
                cm.position.set(d.pos.x + jitter, 0.33 + i * 0.058, d.pos.z - jitter);
                cm.rotation.y = Math.PI / 4 + (i % 2 === 0 ? 0.018 : -0.015);
                cm.castShadow = true;
                cm.receiveShadow = true;
                g.add(cm);
            }
        });

        // 4. 2 Adet 3D Zar (tahtanın ortasında)
        const faceMats = [1, 2, 3, 4, 5, 6].map(n => new THREE.MeshStandardMaterial({ map: this.createDiceFaceTexture(n), roughness: 0.25 }));
        this.monoDice = [-1.15, 1.15].map(dx => {
            const die = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), faceMats);
            die.position.set(dx, 0.80, 0.2);
            die.castShadow = true;
            g.add(die);
            return die;
        });

        // 5. 3D Ev/Otel ve Masa Üstü Tapu Kartları grupları
        this.monoBuildingsGroup = new THREE.Group();
        this.monoDeedsGroup = new THREE.Group();
        this._deedTexCache = {};
        g.add(this.monoBuildingsGroup);
        g.add(this.monoDeedsGroup);

        this.mono3DPropsGroup = g;
        this.scene.add(g);
    }

    animateMonopolyCardDraw(deckType, onComplete) {
        if (!this.mono3DPropsGroup || typeof TWEEN === 'undefined') {
            if (onComplete) onComplete();
            return;
        }
        const isChance = (deckType === 'chance');
        const startPos = isChance ? this.monoChanceDeckPos : this.monoCommDeckPos;
        const tex = isChance ? (this.monoChanceCardTex || this.createMonopolyDeckCardTexture('chance')) : (this.monoCommCardTex || this.createMonopolyDeckCardTexture('comm'));
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
        const faceMat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.35,
            emissive: isChance ? 0x7c2d12 : 0x0c4a6e,
            emissiveIntensity: 0.22
        });
        const card = new THREE.Mesh(
            new THREE.BoxGeometry(2.9, 0.07, 1.92),
            [sideMat, sideMat, faceMat, faceMat, sideMat, sideMat]
        );
        card.position.set(startPos.x, 0.75, startPos.z);
        card.rotation.set(0, Math.PI / 4, 0);
        card.castShadow = true;
        this.mono3DPropsGroup.add(card);

        new TWEEN.Tween(card.position)
            .to({ x: 0, y: 5.0, z: 2.2 }, 560)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();

        new TWEEN.Tween(card.rotation)
            .to({ x: 0.82, y: Math.PI * 2, z: 0 }, 560)
            .easing(TWEEN.Easing.Cubic.Out)
            .onComplete(() => {
                setTimeout(() => {
                    if (this.mono3DPropsGroup) this.mono3DPropsGroup.remove(card);
                    if (onComplete) onComplete();
                }, 460);
            })
            .start();
    }

    animateMonopolyDice(d1, d2, onComplete) {
        if (!this.monoDice || this.monoDice.length < 2 || typeof TWEEN === 'undefined') {
            if (onComplete) onComplete();
            return;
        }
        // Face index -> rotation mapping for BoxGeometry materials [Right(1), Left(2), Top(3), Bottom(4), Front(5), Back(6)]
        const faceRots = {
            1: { x: 0, z: Math.PI / 2 },
            2: { x: 0, z: -Math.PI / 2 },
            3: { x: 0, z: 0 },
            4: { x: Math.PI, z: 0 },
            5: { x: -Math.PI / 2, z: 0 },
            6: { x: Math.PI / 2, z: 0 }
        };
        const vals = [d1, d2];
        let doneCount = 0;

        this.monoDice.forEach((die, idx) => {
            const target = faceRots[vals[idx]] || faceRots[3];
            const startX = idx === 0 ? -1.1 : 1.1;
            die.position.set(startX, 0.78, 0.2);

            new TWEEN.Tween(die.position)
                .to({ y: 3.4 }, 220)
                .easing(TWEEN.Easing.Cubic.Out)
                .chain(
                    new TWEEN.Tween(die.position)
                        .to({ y: 0.78 }, 320)
                        .easing(TWEEN.Easing.Bounce.Out)
                )
                .start();

            new TWEEN.Tween(die.rotation)
                .to({ x: target.x + Math.PI * 4, y: Math.PI * 2 * (idx + 1), z: target.z + Math.PI * 2 }, 540)
                .easing(TWEEN.Easing.Cubic.Out)
                .onComplete(() => {
                    die.rotation.set(target.x, 0, target.z);
                    doneCount++;
                    if (doneCount === 2 && onComplete) onComplete();
                })
                .start();
        });
    }

    animateMonopolyPawnMove(playerIdx, fromPos, toPos, onComplete, mode = 'forward') {
        const pawn = this.monoPawns && this.monoPawns[playerIdx];
        if (!pawn || typeof TWEEN === 'undefined') {
            if (onComplete) onComplete();
            return;
        }
        if (fromPos === toPos) {
            const target = this.getMonopolySquareWorldPos(toPos, playerIdx);
            pawn.position.copy(target);
            if (onComplete) onComplete();
            return;
        }

        // Hapse doğrudan gönderilme gibi durumlarda tüm tahtayı dolaşmadan tek yay ile hedefe uç
        if (mode === 'direct') {
            const target = this.getMonopolySquareWorldPos(toPos, playerIdx);
            const dx = target.x - pawn.position.x;
            const dz = target.z - pawn.position.z;
            if (Math.abs(dx) + Math.abs(dz) > 0.01) {
                pawn.rotation.y = Math.atan2(dx, dz);
            }
            new TWEEN.Tween(pawn.position)
                .to({ x: target.x, z: target.z }, 560)
                .easing(TWEEN.Easing.Cubic.InOut)
                .start();
            new TWEEN.Tween(pawn.position)
                .to({ y: 2.25 }, 280)
                .yoyo(true)
                .repeat(1)
                .onComplete(() => {
                    pawn.position.copy(target);
                    if (this.audio && typeof this.audio.playTileClack === 'function') {
                        this.audio.playTileClack(0.24);
                    }
                    if (onComplete) onComplete();
                })
                .start();
            return;
        }

        const isBackward = (mode === 'backward');
        const steps = isBackward
            ? (((fromPos - toPos) % 40) + 40) % 40
            : (((toPos - fromPos) % 40) + 40) % 40;

        if (steps === 0) {
            const target = this.getMonopolySquareWorldPos(toPos, playerIdx);
            pawn.position.copy(target);
            if (onComplete) onComplete();
            return;
        }

        let step = 0;
        const hopNext = () => {
            step++;
            const sq = isBackward
                ? (((fromPos - step) % 40) + 40) % 40
                : (fromPos + step) % 40;
            const nextPos = this.getMonopolySquareWorldPos(sq, playerIdx);
            const dx = nextPos.x - pawn.position.x;
            const dz = nextPos.z - pawn.position.z;
            if (Math.abs(dx) + Math.abs(dz) > 0.01) {
                pawn.rotation.y = Math.atan2(dx, dz);
            }
            new TWEEN.Tween(pawn.position)
                .to({ x: nextPos.x, z: nextPos.z }, 410)
                .easing(TWEEN.Easing.Quadratic.InOut)
                .start();
            new TWEEN.Tween(pawn.position)
                .to({ y: 1.15 }, 205)
                .yoyo(true)
                .repeat(1)
                .onComplete(() => {
                    if (this.audio && typeof this.audio.playTileClack === 'function') {
                        this.audio.playTileClack(0.16);
                    }
                    if (step < steps) {
                        setTimeout(hopNext, 30);
                    } else {
                        pawn.position.copy(nextPos);
                        if (onComplete) onComplete();
                    }
                })
                .start();
        };
        hopNext();
    }

    createMonopolyDeedCardTexture(sq) {
        const key = `deed_${sq.id}_${sq.houseCost || 0}`;
        if (this._deedTexCache && this._deedTexCache[key]) return this._deedTexCache[key];

        const W = 256, H = 360;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // Fildişi-beyaz tapu kartı gövdesi
        ctx.fillStyle = '#fffef8';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 6;
        ctx.strokeRect(6, 6, W - 12, H - 12);

        // Üst Şehir Renk Başlığı
        const barCol = sq.color || '#334155';
        ctx.fillStyle = barCol;
        ctx.fillRect(14, 14, W - 28, 92);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 4;
        ctx.strokeRect(14, 14, W - 28, 92);

        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.font = '800 16px "Segoe UI", Arial';
        ctx.textAlign = 'center';
        ctx.fillText('★ TAPU SENEDİ ★', W / 2, 36);

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 26px "Segoe UI", Arial';
        ctx.strokeStyle = 'rgba(0,0,0,0.65)';
        ctx.lineWidth = 4;
        const nameStr = (sq.name || 'Mülk').slice(0, 16);
        ctx.strokeText(nameStr, W / 2, 76);
        ctx.fillText(nameStr, W / 2, 76);

        // Kira & Maliyet Detayları
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 20px "Segoe UI", Arial';
        ctx.fillText(`Kira: ${(sq.rent || 150).toLocaleString('tr-TR')}₺`, W / 2, 142);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(28, 162); ctx.lineTo(W - 28, 162); ctx.stroke();

        ctx.font = '700 16px "Segoe UI", Arial';
        ctx.fillStyle = '#334155';
        if (sq.houseCost) {
            const hotelCost = sq.hotelCost || Math.round(sq.houseCost * 1.55);
            ctx.fillText(`1 Ev: ${Math.round(sq.rent * 2.6).toLocaleString('tr-TR')}₺`, W / 2, 190);
            ctx.fillText(`2 Ev: ${Math.round(sq.rent * 5.2).toLocaleString('tr-TR')}₺`, W / 2, 215);
            ctx.fillText(`Otel Kira: ${Math.round(sq.rent * 16).toLocaleString('tr-TR')}₺`, W / 2, 240);
            ctx.fillStyle = '#065f46';
            ctx.font = '800 14.5px Arial';
            ctx.fillText(`Ev: ${sq.houseCost.toLocaleString('tr-TR')}₺ • Otel: ${hotelCost.toLocaleString('tr-TR')}₺`, W / 2, 272);
        } else {
            ctx.fillText('Özel İşletme / Ulaşım', W / 2, 212);
            ctx.fillText('Çoklu Sahiplikte Katlanır', W / 2, 244);
        }

        // Alt Fiyat Mührü
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(32, H - 56, W - 64, 36, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = '900 20px Arial';
        ctx.fillText(`${(sq.price || 1000).toLocaleString('tr-TR')}₺`, W / 2, H - 31);

        const tex = new THREE.CanvasTexture(canvas);
        tex.anisotropy = 4;
        if (!this._deedTexCache) this._deedTexCache = {};
        this._deedTexCache[key] = tex;
        return tex;
    }

    getMonopolyDeedSlotWorldTransform(ownerIdx, cardOrderIdx) {
        // Her oyuncunun kendi masa kenarında tapu kartlarının dizildiği alan
        // Oyuncu 0 (Sen): Tahtanın ön-sol ve ön-sağ masa yüzeyi (orta alt konsolu kapatmadan net görünür!)
        if (ownerIdx === 0) {
            // Oyuncu 0 (Sen): Tahtanın sol açık masa yüzeyinde 2 sütun halinde, alt konsoldan tamamen bağımsız ve net görünür!
            const col = cardOrderIdx % 2;
            const row = Math.floor(cardOrderIdx / 2);
            const x = -11.45 - col * 1.68;
            const z = 7.4 - row * 2.25;
            return { pos: new THREE.Vector3(x, 0.06 + cardOrderIdx * 0.005, z), rotY: 0.14 };
        }
        if (ownerIdx === 1) {
            const x = 11.65 + Math.floor(cardOrderIdx / 6) * 1.7;
            const z = -4.5 + (cardOrderIdx % 6) * 1.65;
            return { pos: new THREE.Vector3(x, 0.06 + cardOrderIdx * 0.005, z), rotY: -Math.PI / 2 };
        }
        if (ownerIdx === 2) {
            const x = 4.5 - (cardOrderIdx % 6) * 1.65;
            const z = -11.65 - Math.floor(cardOrderIdx / 6) * 1.7;
            return { pos: new THREE.Vector3(x, 0.06 + cardOrderIdx * 0.005, z), rotY: Math.PI };
        }
        const x = -11.65 - Math.floor(cardOrderIdx / 6) * 1.7;
        const z = 4.5 - (cardOrderIdx % 6) * 1.65;
        return { pos: new THREE.Vector3(x, 0.06 + cardOrderIdx * 0.005, z), rotY: Math.PI / 2 };
    }

    animateMonopolyDeedPurchase(ownerIdx, sq) {
        if (!this.mono3DPropsGroup || !sq || typeof TWEEN === 'undefined') return;
        const tex = this.createMonopolyDeedCardTexture(sq);
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
        const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38 });
        const flyingCard = new THREE.Mesh(
            new THREE.BoxGeometry(1.55, 0.05, 2.15),
            [sideMat, sideMat, faceMat, faceMat, sideMat, sideMat]
        );

        const startPos = this.getMonopolySquareWorldPos(sq.id, 0);
        flyingCard.position.set(startPos.x, 0.8, startPos.z);
        this.mono3DPropsGroup.add(flyingCard);

        const targetSlot = this.getMonopolyDeedSlotWorldTransform(ownerIdx, 0);
        // Önce kameraya doğru yükselip gösterilir, sonra oyuncunun masa önündeki tapu alanına süzülür
        new TWEEN.Tween(flyingCard.position)
            .to({ x: 0, y: 4.6, z: 3.0 }, 380)
            .easing(TWEEN.Easing.Cubic.Out)
            .chain(
                new TWEEN.Tween(flyingCard.position)
                    .to({ x: targetSlot.pos.x, y: targetSlot.pos.y + 0.25, z: targetSlot.pos.z }, 520)
                    .easing(TWEEN.Easing.Cubic.InOut)
                    .onComplete(() => {
                        if (this.mono3DPropsGroup) this.mono3DPropsGroup.remove(flyingCard);
                    })
            )
            .start();

        new TWEEN.Tween(flyingCard.rotation)
            .to({ x: 0.65, y: 0, z: 0 }, 380)
            .chain(
                new TWEEN.Tween(flyingCard.rotation)
                    .to({ x: 0, y: targetSlot.rotY, z: 0 }, 520)
            )
            .start();
    }

    _getGuiBuildingTextures() {
        if (this._guiBuildTex) return this._guiBuildTex;

        // 1. Küçük Ev GUI Cephe Dokusu
        const hc = document.createElement('canvas');
        hc.width = 128; hc.height = 128;
        const hctx = hc.getContext('2d');
        hctx.fillStyle = '#fefce8';
        hctx.fillRect(0, 0, 128, 128);
        hctx.strokeStyle = '#15803d';
        hctx.lineWidth = 6;
        hctx.strokeRect(3, 3, 122, 122);
        // Pencereler
        [[20, 26], [80, 26]].forEach(([wx, wy]) => {
            hctx.fillStyle = '#38bdf8';
            hctx.fillRect(wx, wy, 28, 28);
            hctx.strokeStyle = '#0f172a';
            hctx.lineWidth = 3;
            hctx.strokeRect(wx, wy, 28, 28);
        });
        // Ahşap Kapı
        hctx.fillStyle = '#92400e';
        hctx.beginPath();
        hctx.roundRect(48, 66, 32, 58, [12, 12, 0, 0]);
        hctx.fill();
        hctx.stroke();

        // 2. Otel GUI Cephe Dokusu
        const oc = document.createElement('canvas');
        oc.width = 128; oc.height = 128;
        const octx = oc.getContext('2d');
        octx.fillStyle = '#fff1f2';
        octx.fillRect(0, 0, 128, 128);
        octx.strokeStyle = '#b91c1c';
        octx.lineWidth = 6;
        octx.strokeRect(3, 3, 122, 122);
        // Çok katlı ışıklı otel pencereleri
        for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 3; c++) {
                octx.fillStyle = '#fde047';
                octx.fillRect(16 + c * 36, 18 + r * 30, 22, 20);
                octx.strokeStyle = '#7f1d1d';
                octx.lineWidth = 2.5;
                octx.strokeRect(16 + c * 36, 18 + r * 30, 22, 20);
            }
        }
        // Altın Otel Girişentesi
        octx.fillStyle = '#dc2626';
        octx.fillRect(36, 82, 56, 42);
        octx.fillStyle = '#facc15';
        octx.fillRect(30, 76, 68, 10);

        this._guiBuildTex = {
            houseWall: new THREE.CanvasTexture(hc),
            hotelWall: new THREE.CanvasTexture(oc)
        };
        return this._guiBuildTex;
    }

    createGui3DHouseMesh() {
        const g = new THREE.Group();
        const texs = this._getGuiBuildingTextures();
        const wallMat = new THREE.MeshStandardMaterial({ map: texs.houseWall, roughness: 0.45 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.15 });
        const brickMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 });

        const walls = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.26), wallMat);
        walls.position.y = 0.11;

        // Üçgen kırma çatı (ExtrudeGeometry)
        const rShape = new THREE.Shape();
        rShape.moveTo(-0.18, 0);
        rShape.lineTo(0.18, 0);
        rShape.lineTo(0, 0.15);
        rShape.closePath();
        const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 0.30, bevelEnabled: false });
        rGeo.center();
        const roof = new THREE.Mesh(rGeo, roofMat);
        roof.position.y = 0.28;

        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.06), brickMat);
        chimney.position.set(0.08, 0.32, -0.05);

        g.add(walls, roof, chimney);
        g.traverse(c => { if (c.isMesh) c.castShadow = true; });
        return g;
    }

    createGui3DHotelMesh() {
        const g = new THREE.Group();
        const texs = this._getGuiBuildingTextures();
        const wallMat = new THREE.MeshStandardMaterial({ map: texs.hotelWall, roughness: 0.40 });
        const roofMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.2 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.75, roughness: 0.2 });

        const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.05, 0.36), goldMat);
        baseTrim.position.y = 0.025;

        const walls = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.32), wallMat);
        walls.position.y = 0.21;

        const rShape = new THREE.Shape();
        rShape.moveTo(-0.27, 0);
        rShape.lineTo(0.27, 0);
        rShape.lineTo(0.16, 0.16);
        rShape.lineTo(-0.16, 0.16);
        rShape.closePath();
        const rGeo = new THREE.ExtrudeGeometry(rShape, { depth: 0.36, bevelEnabled: false });
        rGeo.center();
        const roof = new THREE.Mesh(rGeo, roofMat);
        roof.position.y = 0.45;

        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 12), goldMat);
        spire.position.y = 0.59;

        g.add(baseTrim, walls, roof, spire);
        g.traverse(c => { if (c.isMesh) c.castShadow = true; });
        return g;
    }

    getMonopolyBuildingBandPos(idx, itemIdx, totalItems) {
        // Ev ve otelleri karenin iç kenarındaki renk şeridi üzerine hizalar (yazıyı kapatmaz!)
        const boardSize = this.monoBoardSize || 20.6;
        const half = boardSize / 2;
        const corner = (268 / 2048) * boardSize;
        const edge = (boardSize - 2 * corner) / 9;
        const bandOffset = half - corner + 0.32;
        const spread = totalItems > 1 ? ((itemIdx - (totalItems - 1) / 2) * 0.34) : 0;

        if (idx > 0 && idx < 10) {
            const cx = half - corner - (idx - 0.5) * edge;
            return { pos: new THREE.Vector3(cx + spread, 0.30, bandOffset), rotY: 0 };
        }
        if (idx > 10 && idx < 20) {
            const cz = half - corner - (idx - 10 - 0.5) * edge;
            return { pos: new THREE.Vector3(-bandOffset, 0.30, cz + spread), rotY: Math.PI / 2 };
        }
        if (idx > 20 && idx < 30) {
            const cx = -half + corner + (idx - 20 - 0.5) * edge;
            return { pos: new THREE.Vector3(cx + spread, 0.30, -bandOffset), rotY: Math.PI };
        }
        const cz = -half + corner + (idx - 30 - 0.5) * edge;
        return { pos: new THREE.Vector3(bandOffset, 0.30, cz + spread), rotY: -Math.PI / 2 };
    }

    syncMonopoly3DProperties(boardData) {
        if (!this.monoBuildingsGroup || !boardData) return;
        while (this.monoBuildingsGroup.children.length > 0) {
            this.monoBuildingsGroup.remove(this.monoBuildingsGroup.children[0]);
        }
        if (this.monoDeedsGroup) {
            while (this.monoDeedsGroup.children.length > 0) {
                this.monoDeedsGroup.remove(this.monoDeedsGroup.children[0]);
            }
        }

        const ownerColors = [0xf59e0b, 0xe11d48, 0x0284c7, 0x10b981];
        const ownerCardCounts = [0, 0, 0, 0];
        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });

        boardData.forEach((sq, idx) => {
            if (sq.owner === null || sq.owner === undefined) return;

            // 1. Oyuncunun Masa Önündeki 3D Tapu Kartı Dizilimi
            if (this.monoDeedsGroup) {
                const ord = ownerCardCounts[sq.owner] || 0;
                ownerCardCounts[sq.owner] = ord + 1;
                const slot = this.getMonopolyDeedSlotWorldTransform(sq.owner, ord);
                const deedTex = this.createMonopolyDeedCardTexture(sq);
                const faceMat = new THREE.MeshStandardMaterial({ map: deedTex, roughness: 0.42 });
                const deedCard = new THREE.Mesh(
                    new THREE.BoxGeometry(1.36, 0.04, 1.88),
                    [sideMat, sideMat, faceMat, sideMat, sideMat, sideMat]
                );
                deedCard.position.copy(slot.pos);
                deedCard.rotation.y = slot.rotY;
                deedCard.castShadow = true;
                deedCard.receiveShadow = true;
                deedCard.userData = { monoDeedSqId: sq.id };
                this.monoDeedsGroup.add(deedCard);
            }

            // 2. Kare Üzerinde Sahiplik & GUI Çizimli 3D Ev / Otel Modelleri
            const houses = sq.houses || 0;
            if (houses === 0) {
                // Zarif renkli sahiplik mührü (renk şeridi köşesinde)
                const bSlot = this.getMonopolyBuildingBandPos(idx, 0, 1);
                const pinMat = new THREE.MeshStandardMaterial({ color: ownerColors[sq.owner] || 0xffffff, metalness: 0.5, roughness: 0.25 });
                const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 16), pinMat);
                pin.position.copy(bSlot.pos);
                pin.position.y = 0.34;
                this.monoBuildingsGroup.add(pin);
            } else if (houses > 0 && houses < 5) {
                for (let h = 0; h < houses; h++) {
                    const bSlot = this.getMonopolyBuildingBandPos(idx, h, houses);
                    const houseMesh = this.createGui3DHouseMesh();
                    houseMesh.position.copy(bSlot.pos);
                    houseMesh.rotation.y = bSlot.rotY;
                    this.monoBuildingsGroup.add(houseMesh);
                }
            } else if (houses === 5) {
                const bSlot = this.getMonopolyBuildingBandPos(idx, 0, 1);
                const hotelMesh = this.createGui3DHotelMesh();
                hotelMesh.position.copy(bSlot.pos);
                hotelMesh.rotation.y = bSlot.rotY;
                this.monoBuildingsGroup.add(hotelMesh);
            }
        });
    }
}

window.OkeyRenderer = OkeyRenderer;
