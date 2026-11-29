/**
 * Okey 3D - Ödül ve Seviye Atlama 3D Önizleme Motoru (Reward3DViewer & ConfettiFX)
 * Açılan Türk kahvehanesi ödüllerini (Çay, Simit, Oralet, Kahve, Kupa, Zar, Altın Taş, Nargile)
 * ve özel ahşap ıstakaları interaktif 3D model olarak gösterir.
 */

class Reward3DViewer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.renderer = null;
        this.scene = null;
        this.camera = null;
        this.modelGroup = null;
        this.animFrameId = null;
        this.isRunning = false;

        // İnteraktif fare ve dokunmatik döndürme
        this.isDragging = false;
        this.prevPointerX = 0;
        this.prevPointerY = 0;
        this.targetRotationY = 0;
        this.targetRotationX = 0.15;
        this.currentRotationY = 0;
        this.currentRotationX = 0.15;
        this.autoSpinSpeed = 0.012;

        this.init();
    }

    init() {
        if (!this.canvas || typeof THREE === 'undefined') return;

        const width = this.canvas.clientWidth || 360;
        const height = this.canvas.clientHeight || 250;

        // 1. Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(width, height, false);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.25;

        // 2. Sahne
        this.scene = new THREE.Scene();

        // 3. Kamera
        this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        this.camera.position.set(0, 1.2, 5.2);
        this.camera.lookAt(0, 0.4, 0);

        // 4. Stüdyo Işıklandırması (Göz alıcı yansımalar ve altın parıltısı)
        const ambient = new THREE.AmbientLight(0xfff6ea, 0.95);
        this.scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
        keyLight.position.set(4, 6, 5);
        this.scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x90caf9, 0.7);
        fillLight.position.set(-5, 3, -2);
        this.scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffd54f, 0.85);
        rimLight.position.set(0, -3, 3);
        this.scene.add(rimLight);

        const topSpot = new THREE.PointLight(0xfff176, 0.8, 8);
        topSpot.position.set(0, 3.5, 1);
        this.scene.add(topSpot);

        // 5. Model Kök Grubu
        this.modelGroup = new THREE.Group();
        this.scene.add(this.modelGroup);

        this.bindEvents();
    }

    bindEvents() {
        if (!this.canvas) return;

        const onDown = (clientX, clientY) => {
            this.isDragging = true;
            this.prevPointerX = clientX;
            this.prevPointerY = clientY;
        };

        const onMove = (clientX, clientY) => {
            if (!this.isDragging) return;
            const dx = clientX - this.prevPointerX;
            const dy = clientY - this.prevPointerY;
            this.prevPointerX = clientX;
            this.prevPointerY = clientY;

            this.targetRotationY += dx * 0.015;
            this.targetRotationX += dy * 0.01;
            // Dikey bakış sınırları
            this.targetRotationX = Math.max(-0.4, Math.min(0.7, this.targetRotationX));
        };

        const onUp = () => {
            this.isDragging = false;
        };

        this.canvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
        window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
        window.addEventListener('mouseup', onUp);

        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });

        window.addEventListener('touchend', onUp);
    }

    clearModel() {
        while (this.modelGroup.children.length > 0) {
            const obj = this.modelGroup.children[0];
            this.modelGroup.remove(obj);
        }
        this.targetRotationY = 0;
        this.targetRotationX = 0.15;
        this.currentRotationY = 0;
        this.currentRotationX = 0.15;
    }

    // Model yükleme: 'item' (çay, simit vb.) veya 'rack' (ıstaka modeli)
    loadModel(id, type = 'item', extraData = null) {
        this.clearModel();

        if (type === 'rack') {
            const rackMesh = this.createRackModel(id, extraData);
            this.modelGroup.add(rackMesh);
            this.camera.position.set(0, 1.4, 6.0);
            this.camera.lookAt(0, 0.2, 0);
        } else {
            const itemMesh = this.createItemModel(id);
            this.modelGroup.add(itemMesh);
            this.camera.position.set(0, 1.2, 4.8);
            this.camera.lookAt(0, 0.4, 0);
        }

        this.start();
    }

    // ==========================================
    // 3D KAHVEHANE İKRAMLARI MODELLERİ
    // ==========================================
    createItemModel(itemId) {
        const group = new THREE.Group();
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.88, roughness: 0.18 });
        const glassMat = new THREE.MeshPhysicalMaterial ? 
            new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.88, opacity: 1, transparent: true, roughness: 0.08, ior: 1.48 }) :
            new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.1 });

        if (itemId === 'cay' || itemId === 'oralet') {
            const isOralet = (itemId === 'oralet');
            const liquidColor = isOralet ? 0xff7700 : 0x8a0b0b;

            // Klasik Türk çay tabağı (Kırmızı-beyaz desenli porselen tabak)
            const saucerGeo = new THREE.CylinderGeometry(1.2, 0.85, 0.09, 32);
            const saucerMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.2 });
            const saucer = new THREE.Mesh(saucerGeo, saucerMat);
            saucer.position.y = 0.04;
            group.add(saucer);

            // Tabak içi kırmızı halka deseni
            const saucerDecoGeo = new THREE.RingGeometry(0.5, 0.95, 32);
            const saucerDecoMat = new THREE.MeshBasicMaterial({ color: 0xa91b0d, side: THREE.DoubleSide });
            const saucerDeco = new THREE.Mesh(saucerDecoGeo, saucerDecoMat);
            saucerDeco.rotation.x = -Math.PI / 2;
            saucerDeco.position.y = 0.086;
            group.add(saucerDeco);

            // İnce Belli Bardak Gövdesi
            const cupGroup = new THREE.Group();
            cupGroup.position.y = 0.08;

            const botGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.65, 24), glassMat);
            botGlass.position.y = 0.33;
            cupGroup.add(botGlass);

            const midGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.46, 0.48, 24), glassMat);
            midGlass.position.y = 0.82;
            cupGroup.add(midGlass);

            const topGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.35, 0.70, 24), glassMat);
            topGlass.position.y = 1.35;
            cupGroup.add(topGlass);

            const cupRim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 8, 24), goldMat);
            cupRim.rotation.x = Math.PI / 2;
            cupRim.position.y = 1.70;
            cupGroup.add(cupRim);

            // Çay / Oralet Sıvısı
            const liqMat = new THREE.MeshStandardMaterial({ color: liquidColor, roughness: 0.2, transparent: true, opacity: 0.9 });
            const liquidBot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.62, 24), liqMat);
            liquidBot.position.y = 0.32;
            cupGroup.add(liquidBot);

            const liquidMid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.44, 24), liqMat);
            liquidMid.position.y = 0.80;
            cupGroup.add(liquidMid);

            const liquidTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.44, 24), liqMat);
            liquidTop.position.y = 1.20;
            cupGroup.add(liquidTop);

            // Çay Kaşığı
            const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 0.9, roughness: 0.1 }));
            spoon.position.set(0.19, 0.95, 0.06);
            spoon.rotation.z = -0.32;
            spoon.rotation.x = 0.15;
            cupGroup.add(spoon);

            // Sıcak Buhar Işığı
            const steamLight = new THREE.PointLight(isOralet ? 0xffaa00 : 0xff5522, 0.6, 3);
            steamLight.position.set(0, 1.8, 0);
            cupGroup.add(steamLight);

            group.add(cupGroup);

        } else if (itemId === 'simit') {
            // Çıtır Susamlı Sokak Simidi
            const simitGeo = new THREE.TorusGeometry(0.9, 0.28, 18, 36);
            const simitMat = new THREE.MeshStandardMaterial({ color: 0xb5692f, roughness: 0.72 });
            const simit = new THREE.Mesh(simitGeo, simitMat);
            simit.rotation.x = Math.PI / 2.3;
            simit.position.y = 0.45;
            group.add(simit);

            // Simit üzerindeki çıtır susam dokuları (Procedural susam noktacıkları)
            for (let i = 0; i < 40; i++) {
                const angle = (i / 40) * Math.PI * 2;
                const r = 0.9 + (Math.random() - 0.5) * 0.15;
                const dot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 6, 6), new THREE.MeshStandardMaterial({ color: 0xffe0a3, roughness: 0.8 }));
                dot.position.set(Math.cos(angle) * r, 0.45 + (Math.random() - 0.5) * 0.2, Math.sin(angle) * r * 0.4);
                group.add(dot);
            }

            const napkin = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), new THREE.MeshStandardMaterial({ color: 0xfdfdfd, roughness: 0.85 }));
            napkin.rotation.x = -Math.PI / 2;
            napkin.position.y = 0.02;
            group.add(napkin);

        } else if (itemId === 'kahve') {
            // Közde Türk Kahvesi Fincanı
            const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.7, 0.08, 32), new THREE.MeshStandardMaterial({ color: 0xfcfcfc, roughness: 0.18 }));
            saucer.position.y = 0.04;
            group.add(saucer);

            const cupGeo = new THREE.CylinderGeometry(0.55, 0.42, 0.75, 28);
            const cupMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12 });
            const cup = new THREE.Mesh(cupGeo, cupMat);
            cup.position.y = 0.42;
            group.add(cup);

            // Altın yaldız şerit
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 8, 28), goldMat);
            rim.rotation.x = Math.PI / 2;
            rim.position.y = 0.79;
            group.add(rim);

            // Bol köpük
            const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 24), new THREE.MeshStandardMaterial({ color: 0x3e2113, roughness: 0.9 }));
            foam.position.y = 0.77;
            group.add(foam);

            // Altın kulp
            const handleGeo = new THREE.TorusGeometry(0.24, 0.045, 8, 16, Math.PI);
            const handle = new THREE.Mesh(handleGeo, goldMat);
            handle.position.set(0.60, 0.45, 0);
            handle.rotation.z = -Math.PI / 2;
            group.add(handle);

            // Yanında Gül Lokumu
            const lokum = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), new THREE.MeshStandardMaterial({ color: 0xf8a5c2, roughness: 0.38 }));
            lokum.position.set(0.72, 0.15, 0.35);
            lokum.rotation.y = 0.3;
            group.add(lokum);

        } else if (itemId === 'kupa') {
            // Altın Şampiyonluk Kupası
            const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 0.3, 28), goldMat);
            cupBase.position.y = 0.15;
            group.add(cupBase);

            const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 16), goldMat);
            cupStem.position.y = 0.55;
            group.add(cupStem);

            const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.38, 1.0, 28), goldMat);
            cupBowl.position.y = 1.25;
            group.add(cupBowl);

            // İki Kupa Kulpu
            [-0.85, 0.85].forEach((x, i) => {
                const handle = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 8, 16, Math.PI), goldMat);
                handle.position.set(x, 1.25, 0);
                handle.rotation.z = i === 0 ? Math.PI / 2 : -Math.PI / 2;
                group.add(handle);
            });

            const cupLight = new THREE.PointLight(0xffea00, 0.8, 3.5);
            cupLight.position.set(0, 1.6, 0.6);
            group.add(cupLight);

        } else if (itemId === 'zar') {
            // Antika Kemik Tavla Zarları
            const diceMat = new THREE.MeshStandardMaterial({ color: 0xfffff5, roughness: 0.25 });
            [-0.45, 0.45].forEach((x, i) => {
                const d = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), diceMat);
                d.position.set(x, 0.4, i * 0.15);
                d.rotation.set(0.25, 0.45 * (i + 1), 0.15);
                group.add(d);
            });

            // Altında kadife tabla
            const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.35, 0.12, 32), new THREE.MeshStandardMaterial({ color: 0x1f0e06, roughness: 0.5 }));
            base.position.y = 0.06;
            group.add(base);

        } else if (itemId === 'altin_tas') {
            // Efsanevi Saf Altın Okey Taşı
            const velvetStand = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.26, 1.6), new THREE.MeshStandardMaterial({ color: 0x4a0a14, roughness: 0.85 }));
            velvetStand.position.y = 0.13;
            group.add(velvetStand);

            const standBorder = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.08, 1.68), goldMat);
            standBorder.position.y = 0.04;
            group.add(standBorder);

            // Altın Okey Taşı
            const pureGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.12 });
            const goldTile = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.32), pureGoldMat);
            goldTile.position.set(0, 0.95, 0.05);
            goldTile.rotation.x = -0.25;
            group.add(goldTile);

            // Yıldız Kabartması
            const starMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.1 }));
            starMesh.position.set(0, 1.05, 0.28);
            starMesh.rotation.x = -0.25;
            group.add(starMesh);

            const goldSparkle = new THREE.PointLight(0xffea75, 0.9, 4.0);
            goldSparkle.position.set(0, 1.4, 0.6);
            group.add(goldSparkle);

        } else if (itemId === 'nargile') {
            // VIP Türk Nargilesi
            const flaskMat = new THREE.MeshStandardMaterial({ color: 0x104e5b, roughness: 0.1, metalness: 0.15, transparent: true, opacity: 0.82 });
            const flask = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 1.1, 24), flaskMat);
            flask.position.y = 0.55;
            group.add(flask);

            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 1.6, 16), goldMat);
            stem.position.y = 1.65;
            group.add(stem);

            const ashTray = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.65, 0.07, 24), goldMat);
            ashTray.position.y = 2.40;
            group.add(ashTray);

            const lule = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.20, 0.42, 16), new THREE.MeshStandardMaterial({ color: 0x5a2d12, roughness: 0.75 }));
            lule.position.y = 2.65;
            group.add(lule);

            // Köz
            const ember = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16), new THREE.MeshStandardMaterial({ color: 0xff3b12, emissive: 0xff2200, emissiveIntensity: 1.0 }));
            ember.position.set(0, 2.88, 0);
            group.add(ember);

            const emberLight = new THREE.PointLight(0xff4500, 0.8, 3.5);
            emberLight.position.set(0, 3.0, 0);
            group.add(emberLight);

            // Marpuç hortumu
            const hose = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 8, 28, Math.PI * 1.6), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65 }));
            hose.rotation.x = Math.PI / 2.2;
            hose.position.set(0.15, 0.32, 0.15);
            group.add(hose);

            // Nargile yüksek olduğu için hafif küçült
            group.scale.set(0.78, 0.78, 0.78);
        }

        return group;
    }

    // ==========================================
    // 3D ÖZEL AHŞAP ISTAKA MODELİ
    // ==========================================
    createRackModel(rackId, rackData = null) {
        const group = new THREE.Group();

        // Renk paleti
        let woodCol = 0x6a381b;
        let darkCol = 0x1f0e06;
        let trimCol = 0xf1c40f;
        let velvetCol = 0x140804;
        let metalness = 0.1;
        let roughness = 0.35;

        if (rackData && rackData.skin) {
            woodCol = rackData.skin.wood || woodCol;
            darkCol = rackData.skin.dark || darkCol;
            trimCol = rackData.skin.trim || trimCol;
            velvetCol = rackData.skin.velvet || velvetCol;
            if (rackData.skin.metalness !== undefined) metalness = rackData.skin.metalness;
            if (rackData.skin.roughness !== undefined) roughness = rackData.skin.roughness;
        }

        const woodMat = new THREE.MeshStandardMaterial({ color: woodCol, roughness, metalness });
        const darkMat = new THREE.MeshStandardMaterial({ color: darkCol, roughness: 0.45 });
        const goldMat = new THREE.MeshStandardMaterial({ color: trimCol, metalness: 0.85, roughness: 0.2 });
        const velvetMat = new THREE.MeshStandardMaterial({ color: velvetCol, roughness: 0.85 });

        // Ana Ahşap Gövde (Miniature 3D Istaka)
        const width = 3.6;
        const mainBody = new THREE.Mesh(new THREE.BoxGeometry(width, 0.9, 0.65), woodMat);
        mainBody.position.y = 0.45;
        group.add(mainBody);

        // Alt ve Üst Raf Kadife Yatakları
        const bottomShelf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.08, 0.22), velvetMat);
        bottomShelf.position.set(0, 0.24, 0.25);
        group.add(bottomShelf);

        const topShelf = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, 0.08, 0.22), velvetMat);
        topShelf.position.set(0, 0.62, 0.12);
        group.add(topShelf);

        // Altın/Gümüş Pervaz Çerçevesi
        const trimBottom = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, 0.06, 0.06), goldMat);
        trimBottom.position.set(0, 0.04, 0.33);
        group.add(trimBottom);

        const trimTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.05, 0.06, 0.06), goldMat);
        trimTop.position.set(0, 0.88, -0.32);
        group.add(trimTop);

        // Yan süs kapakları
        [-width / 2, width / 2].forEach(x => {
            const sideCap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.68), darkMat);
            sideCap.position.set(x, 0.45, 0);
            group.add(sideCap);
        });

        // Istaka üzerinde dizili minyatür taşlar (Görsel zenginlik)
        const tileMat = new THREE.MeshStandardMaterial({ color: 0xfffff0, roughness: 0.2 });
        const tileColors = [0xd91b24, 0xea8e00, 0x0284c7, 0x161616];

        for (let i = 0; i < 6; i++) {
            const tx = -1.2 + i * 0.48;
            // Alt sıra
            const miniTile = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.1), tileMat);
            miniTile.position.set(tx, 0.42, 0.26);
            miniTile.rotation.x = -0.22;
            group.add(miniTile);

            // Mini taş üstü renk noktası
            const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 12), new THREE.MeshBasicMaterial({ color: tileColors[i % 4] }));
            dot.rotation.x = Math.PI / 2 - 0.22;
            dot.position.set(tx, 0.42, 0.32);
            group.add(dot);
        }

        group.scale.set(1.15, 1.15, 1.15);
        return group;
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    }

    stop() {
        this.isRunning = false;
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
    }

    animate() {
        if (!this.isRunning) return;
        this.animFrameId = requestAnimationFrame(() => this.animate());

        // Kullanıcı sürüklemiyorsa otomatik yumuşak dönüş
        if (!this.isDragging) {
            this.targetRotationY += this.autoSpinSpeed;
        }

        // Yumuşak enterpolasyon (lerp)
        this.currentRotationY += (this.targetRotationY - this.currentRotationY) * 0.1;
        this.currentRotationX += (this.targetRotationX - this.currentRotationX) * 0.1;

        if (this.modelGroup) {
            this.modelGroup.rotation.y = this.currentRotationY;
            this.modelGroup.rotation.x = this.currentRotationX;
        }

        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

// ==========================================
// KUTLAMA KONFETİ & PARÇACIK SİSTEMİ (ConfettiFX)
// ==========================================
class ConfettiFX {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
        this.particles = [];
        this.animId = null;
        this.active = false;
    }

    burst(count = 85) {
        if (!this.canvas || !this.ctx) return;
        this.resize();

        const colors = ['#f1c40f', '#e74c3c', '#2ecc71', '#3498db', '#9b59b6', '#ffffff', '#ffd700'];
        this.particles = [];

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: this.canvas.width * 0.5 + (Math.random() - 0.5) * 120,
                y: this.canvas.height * 0.35 + (Math.random() - 0.5) * 60,
                vx: (Math.random() - 0.5) * 14,
                vy: -(Math.random() * 9 + 4),
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 12,
                opacity: 1,
                decay: Math.random() * 0.007 + 0.004,
                isStar: Math.random() > 0.65
            });
        }

        this.active = true;
        this.animate();
    }

    resize() {
        if (!this.canvas) return;
        this.canvas.width = this.canvas.clientWidth || 450;
        this.canvas.height = this.canvas.clientHeight || 500;
    }

    stop() {
        this.active = false;
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    animate() {
        if (!this.active || !this.ctx || !this.canvas) return;
        this.animId = requestAnimationFrame(() => this.animate());

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let alive = false;
        for (const p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.28; // Yerçekimi
            p.vx *= 0.98; // Hava direnci
            p.rotation += p.rotSpeed;
            p.opacity -= p.decay;

            if (p.opacity > 0) {
                alive = true;
                this.ctx.save();
                this.ctx.globalAlpha = Math.max(0, p.opacity);
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation * Math.PI) / 180);
                this.ctx.fillStyle = p.color;

                if (p.isStar) {
                    // Yıldız parçacığı
                    this.drawStar(this.ctx, 0, 0, 5, p.size, p.size * 0.45);
                } else {
                    // Dikdörtgen konfeti şeridi
                    this.ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                }

                this.ctx.restore();
            }
        }

        if (!alive) {
            this.stop();
        }
    }

    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
        let rot = (Math.PI / 2) * 3;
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
        ctx.fill();
    }
}

window.Reward3DViewer = Reward3DViewer;
window.ConfettiFX = ConfettiFX;
