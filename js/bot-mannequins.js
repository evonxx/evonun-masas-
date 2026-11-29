/**
 * Okey 3D - 3D Maket Oyuncular & Mahalle Kahvehanesi Reaksiyon Motoru
 * 14 Farklı Özgün Türk Karakter Arketipleri (Erkek ve Kadın)
 * Zengin mikro-animasyonlar (Çay içme, çene kaşıma, kafa çevirme, sevinme, düşünme)
 */

const BOT_ARCHETYPES = [
    // ==========================================
    // ERKEK ARKETİPLERİ (7 Farklı Karakter)
    // ==========================================
    {
        id: 'kasketli_dayi',
        gender: 'male',
        namePool: ['Hasan Dayı', 'Mehmet', 'Osman Dayı', 'Halil', 'Ramazan', 'Kadir', 'Süleyman'],
        avatar: '👴',
        title: 'Kahvehane Müdavimi',
        skinColor: 0xdfba9b,
        hairColor: 0x4a4a4a,
        clothColor: 0x78350f, // Taba süet yelek
        shirtColor: 0xfef3c7, // Krem gömlek
        pantsColor: 0x27272a, // Koyu antrasit pantolon
        scale: { height: 0.98, width: 1.08, head: 1.0 },
        features: { hat: 'kasket', mustache: 'pala', vest: true, watchChain: true }
    },
    {
        id: 'genc_universiteli',
        gender: 'male',
        namePool: ['Burak', 'Can', 'Emre', 'Barış', 'Yiğit', 'Kaan', 'Mert', 'Deniz'],
        avatar: '👨‍🦰',
        title: 'Üniversiteli Genç',
        skinColor: 0xf8e1cb,
        hairColor: 0x3d2314,
        clothColor: 0xd97706, // Canlı hardal sarısı kapüşonlu triko
        shirtColor: 0x1f2937, // Füme iç tişört
        pantsColor: 0x1e3a8a, // Klasik kot mavisi
        scale: { height: 1.04, width: 0.96, head: 0.98 },
        features: { hair: 'quiff_modern', headphones: true, wristband: true }
    },
    {
        id: 'memur_hoca',
        gender: 'male',
        namePool: ['Kemal Bey', 'İhsan Hoca', 'Orhan Bey', 'Murat Bey', 'Sinan', 'Vecihi'],
        avatar: '👨‍🏫',
        title: 'Emekli Öğretmen',
        skinColor: 0xf5d6ba,
        hairColor: 0x9ca3af, // Kır gümüş saç
        clothColor: 0x1e3a5f, // Koyu çelik mavisi süveter
        shirtColor: 0xffffff, // Beyaz kolalı gömlek
        pantsColor: 0x374151, // Gri kumaş pantolon
        scale: { height: 1.0, width: 0.98, head: 1.0 },
        features: { hair: 'comb_over', glasses: 'silver_round', tie: 'burgundy', vest: true }
    },
    {
        id: 'esnaf_abi',
        gender: 'male',
        namePool: ['Serkan Abi', 'Hakan', 'Tayfun', 'Tolga', 'Gökhan', 'Zafer', 'Rıfat'],
        avatar: '🧔',
        title: 'Esnaf Abi',
        skinColor: 0xd4a584, // Yanık buğday ten
        hairColor: 0x111111,
        clothColor: 0x991b1b, // Koyu kırmızı açık yaka gömlek
        shirtColor: 0xfef3c7,
        pantsColor: 0x18181b, // Siyah kumaş
        scale: { height: 1.02, width: 1.06, head: 1.02 },
        features: { hair: 'slick_back', goldChain: true, stubbleBeard: true, watch: true }
    },
    {
        id: 'karadenizli_temel',
        gender: 'male',
        namePool: ['İsmail Usta', 'Dursun', 'Cihan', 'Harun', 'Levent', 'Onur', 'Birol'],
        avatar: '👨',
        title: 'Karadenizli Balıkçı',
        skinColor: 0xeecab0,
        hairColor: 0x2b1810,
        clothColor: 0x064e3b, // Zümrüt petrol yeşili balıkçı kazak
        shirtColor: 0xf4eedb,
        pantsColor: 0x2b2d42,
        scale: { height: 0.96, width: 1.12, head: 1.04 },
        features: { hair: 'short_spiky', mustache: 'curled', neckScarf: 'red' }
    },
    {
        id: 'sportif_genc',
        gender: 'male',
        namePool: ['Alper', 'Berkay', 'Eren', 'Ozan', 'Furkan', 'Tarık', 'Batuhan'],
        avatar: '🧢',
        title: 'Sportif Genç',
        skinColor: 0xf8e1cb,
        hairColor: 0x1a1a1a,
        clothColor: 0x2563eb, // Parlak kraliyet mavisi polo tişört
        shirtColor: 0xffffff,
        pantsColor: 0x4b5563,
        scale: { height: 1.05, width: 1.0, head: 0.96 },
        features: { hat: 'cap_backward', poloPlacket: true, wristband: true }
    },
    {
        id: 'tonton_amca',
        gender: 'male',
        namePool: ['Ahmet Amca', 'Vedat Amca', 'Yusuf Amca', 'Halil Bey', 'Rüştü Amca'],
        avatar: '👴',
        title: 'Mahallenin Tontonu',
        skinColor: 0xdfba9b,
        hairColor: 0xf3f4f6, // Bembeyaz saç
        clothColor: 0x854d0e, // Sıcak yün kahverengi hırka
        shirtColor: 0xe0e7ff,
        pantsColor: 0x292524,
        scale: { height: 0.94, width: 1.06, head: 1.02 },
        features: { hair: 'white_receding', mustache: 'white_bushy', cardiganButtons: true }
    },

    // ==========================================
    // KADIN ARKETİPLERİ (7 Farklı Karakter)
    // ==========================================
    {
        id: 'zarif_hanim',
        gender: 'female',
        namePool: ['Ayşe Hanım', 'Fatma', 'Dilek Hanım', 'Nergis', 'Gülşen', 'Meliha'],
        avatar: '👩‍🦳',
        title: 'Zarif Hanımefendi',
        skinColor: 0xfbe3d0,
        hairColor: 0x2b1810,
        clothColor: 0x831843, // Mürdüm / bordo zarif hırka
        shirtColor: 0xfdfaf6,
        pantsColor: 0x1e1b4b,
        scale: { height: 0.96, width: 0.92, head: 0.95 },
        features: { hair: 'high_bun_gold_pin', pearlNecklace: true, pearlEarrings: true, frontHairStrands: true }
    },
    {
        id: 'modern_kizil',
        gender: 'female',
        namePool: ['Zeynep', 'Berna', 'Gizem', 'Damla', 'Bahar', 'Melis', 'Selin'],
        avatar: '👩‍🦰',
        title: 'Kızıl Saçlı Tasarımcı',
        skinColor: 0xf8e1cb,
        hairColor: 0xb91c1c, // Canlı kızıl saç
        clothColor: 0x059669, // Zümrüt yeşili şık triko
        shirtColor: 0xf0fdf4,
        pantsColor: 0x1f2937,
        scale: { height: 1.0, width: 0.90, head: 0.94 },
        features: { hair: 'long_wavy_red', goldHoops: true, goldPendant: true, frontHairStrands: true }
    },
    {
        id: 'gozluklu_ogrenci',
        gender: 'female',
        namePool: ['Elif', 'Ceren', 'İrem', 'Ece', 'Büşra', 'Duygu', 'Ezgi'],
        avatar: '👩‍🎓',
        title: 'Gözlüklü Öğrenci',
        skinColor: 0xf5d6ba,
        hairColor: 0x1c1917,
        clothColor: 0x7c3aed, // Lavanta / mor sweatshirt
        shirtColor: 0xffffff,
        pantsColor: 0x1e293b,
        scale: { height: 0.94, width: 0.88, head: 0.94 },
        features: { hair: 'high_ponytail', glasses: 'black_round', scrunchie: 'pink', frontHairStrands: true }
    },
    {
        id: 'bohem_fularli',
        gender: 'female',
        namePool: ['Gamze', 'Yasemin', 'Ebru', 'Özlem', 'Pınar', 'Hande', 'İpek'],
        avatar: '👱‍♀️',
        title: 'Bohem Sanatçı',
        skinColor: 0xf5d6ba,
        hairColor: 0xd4af37, // Platin sarı saç
        clothColor: 0x0284c7, // Kobalt mavisi ceket
        shirtColor: 0xfff7ed,
        pantsColor: 0x334155,
        scale: { height: 0.98, width: 0.92, head: 0.95 },
        features: { hair: 'modern_bob_blonde', silkScarf: 'orange', silverHoops: true }
    },
    {
        id: 'esmer_guzel',
        gender: 'female',
        namePool: ['Merve', 'Seda', 'Burcu', 'Cansu', 'Aslı', 'Sinem', 'Tuğba'],
        avatar: '👩',
        title: 'Esmer Hanımefendi',
        skinColor: 0xd4a584, // Sıcak esmer ten
        hairColor: 0x111111,
        clothColor: 0xdc2626, // Canlı kırmızı V-yaka triko
        shirtColor: 0xfef3c7,
        pantsColor: 0x18181b,
        scale: { height: 1.01, width: 0.92, head: 0.95 },
        features: { hair: 'long_curly_black', goldBangles: true, goldMedallion: true, frontHairStrands: true }
    },
    {
        id: 'turbanli_modern',
        gender: 'female',
        namePool: ['Şeyma', 'Hilal', 'Nur', 'Sevgi', 'Esra', 'Nihal', 'Hacer'],
        avatar: '🧕',
        title: 'Zarif Şallı Hanım',
        skinColor: 0xf8e1cb,
        hairColor: 0x221105,
        clothColor: 0x047857, // Zümrüt yeşili uzun tunik
        shirtColor: 0xfffbeb,
        pantsColor: 0x1f2937,
        scale: { height: 0.97, width: 0.90, head: 0.95 },
        features: { headscarf: 'emerald_silk', goldBrooch: true }
    },
    {
        id: 'sarışın_is_kadını',
        gender: 'female',
        namePool: ['Derya', 'Aylin', 'Gözde', 'Filiz', 'Hale', 'Begüm', 'Beren'],
        avatar: '👱‍♀️',
        title: 'Modern İş Kadını',
        skinColor: 0xfbe3d0,
        hairColor: 0xeab308, // Bal sarısı saç
        clothColor: 0xdb2777, // Fuşya pembe blazer ceket
        shirtColor: 0xffffff,
        pantsColor: 0x374151,
        scale: { height: 1.02, width: 0.92, head: 0.94 },
        features: { hair: 'straight_shoulder_blonde', pearlEarrings: true, lapelPin: true, frontHairStrands: true }
    }
];

class BotMannequin {
    constructor(botIdx, name, seatConfig, scene, camera, woodTexture) {
        this.botIdx = botIdx;
        this.name = name || `Oyuncu ${botIdx}`;
        this.seatConfig = seatConfig;
        this.scene = scene;
        this.camera = camera;
        this.woodTexture = woodTexture;

        // Arketipi belirle
        this.archetype = seatConfig.archetype || this.resolveArchetype(seatConfig);
        this.gender = this.archetype.gender;

        this.group = new THREE.Group();
        this.group.position.set(seatConfig.pos[0], seatConfig.pos[1], seatConfig.pos[2]);
        this.group.rotation.y = seatConfig.rotY;

        // Karakter durumları
        this.isLaughing = false;
        this.laughTimer = 0;
        this.isThinking = false;
        this.idleOffset = botIdx * 1.8 + Math.random() * 0.8;
        this.mouthScaleY = 1.0;

        // Masadaki ıstakanın arkasında çuhaya doğal oturan Unity-tarzı humanoid iskelet açıları
        this.baseLeftShoulderRot = { x: -0.42, y: 0.16, z: 0.10 };
        this.baseLeftElbowRot = { x: -0.96, y: 0.08, z: -0.24 };
        this.baseLeftWristRot = { x: 0.12, y: 0.0, z: -0.08 };
        this.baseRightShoulderRot = { x: -0.42, y: -0.16, z: -0.10 };
        this.baseRightElbowRot = { x: -0.96, y: -0.08, z: 0.24 };
        this.baseRightWristRot = { x: 0.12, y: 0.0, z: 0.08 };

        this.buildMesh();

        // Boy / Kilo ölçekleme
        const sc = this.archetype.scale || { height: 1.0, width: 1.0, head: 1.0 };
        this.group.scale.set(sc.width, sc.height, sc.width);

        this._act = { name: null, t: 0, dur: 0, next: 2 + Math.random() * 4, dir: Math.random() < 0.5 ? -1 : 1 };
        this.scene.add(this.group);
    }

    resolveArchetype(cfg) {
        if (cfg.archetype) return cfg.archetype;
        const targetGender = cfg.gender || (this.botIdx === 3 ? 'female' : 'male');
        const pool = BOT_ARCHETYPES.filter(a => a.gender === targetGender);
        const idx = (cfg.styleIdx !== undefined) ? (cfg.styleIdx % pool.length) : (this.botIdx % pool.length);
        return pool[idx];
    }

    buildMesh() {
        const arch = this.archetype;
        const skinMat = new THREE.MeshStandardMaterial({
            color: arch.skinColor,
            roughness: 0.45,
            metalness: 0.04
        });

        const darkWoodMat = new THREE.MeshStandardMaterial({
            color: 0x1f1007,
            roughness: 0.5
        });

        const clothMat = new THREE.MeshStandardMaterial({
            color: arch.clothColor,
            roughness: 0.65,
            metalness: 0.04
        });

        const shirtMat = new THREE.MeshStandardMaterial({
            color: arch.shirtColor,
            roughness: 0.55
        });

        const pantsMat = new THREE.MeshStandardMaterial({
            color: arch.pantsColor,
            roughness: 0.72
        });

        // 1. Geleneksel Ahşap Kahvehane Sandalyesi (Ayaklar oturma tablasının tam altında biter, iç içe geçmez)
        const stoolLegGeo = new THREE.CylinderGeometry(0.12, 0.1, 1.52, 12);
        const stoolTop = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.26, 24), darkWoodMat);
        stoolTop.position.set(0, 1.58, 0);
        this.group.add(stoolTop);

        [-0.95, 0.95].forEach(x => {
            [-0.95, 0.95].forEach(z => {
                const leg = new THREE.Mesh(stoolLegGeo, darkWoodMat);
                leg.position.set(x, 0.76, z);
                this.group.add(leg);
            });
        });

        // Sandalye Sırtlığı (Gövdenin arkasına hizalı, temas/geçme yok)
        const chairBack = new THREE.Group();
        chairBack.position.set(0, 1.65, -1.42);
        this.group.add(chairBack);

        [-1.02, 1.02].forEach(x => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.3, 12), darkWoodMat);
            post.position.set(x, 1.65, 0);
            chairBack.add(post);
        });
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.38, 0.14), darkWoodMat);
        topRail.position.set(0, 3.2, 0);
        chairBack.add(topRail);

        [-0.52, 0, 0.52].forEach(x => {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.2, 0.08), darkWoodMat);
            slat.position.set(x, 1.75, 0);
            chairBack.add(slat);
        });

        // 2. Bacaklar (Oturma tablasının tam üstünde)
        [-0.58, 0.58].forEach(x => {
            const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 2.05, 16), pantsMat);
            thigh.rotation.x = Math.PI / 2;
            thigh.position.set(x, 1.94, 1.05);
            thigh.castShadow = true;
            this.group.add(thigh);

            const knee = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), pantsMat);
            knee.position.set(x, 1.94, 2.02);
            this.group.add(knee);

            const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 1.85, 16), pantsMat);
            shin.position.set(x, 1.02, 2.04);
            shin.castShadow = true;
            this.group.add(shin);

            const shoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.12 });
            const shoeGeo = new THREE.SphereGeometry(0.34, 16, 12);
            shoeGeo.scale(0.92, 0.55, 1.55);
            const shoe = new THREE.Mesh(shoeGeo, shoeMat);
            shoe.position.set(x, 0.18, 2.24);
            this.group.add(shoe);
        });

        // 3. Gövde Grubu (Sandalyenin üstünde temiz oturuş)
        this.torsoGroup = new THREE.Group();
        this.torsoGroup.position.set(0, 2.12, 0.05);
        this.torsoGroup.rotation.x = 0.08;
        this.group.add(this.torsoGroup);

        const isFem = (this.gender === 'female');
        const torsoScaleX = isFem ? 0.96 : 1.08;
        const torsoScaleZ = isFem ? 0.76 : 0.80;
        const torsoProfile = isFem ? [
            new THREE.Vector2(0.01, 0.00),
            new THREE.Vector2(1.06, 0.05),
            new THREE.Vector2(1.02, 0.45),
            new THREE.Vector2(0.92, 0.95),  // İnce bel
            new THREE.Vector2(1.14, 1.55),  // Göğüs
            new THREE.Vector2(1.22, 2.15),  // Omuz genişliği
            new THREE.Vector2(1.06, 2.48),  // Yuvarlak omuz kubbesi
            new THREE.Vector2(0.56, 2.66),  // Trapez / boyun geçişi
            new THREE.Vector2(0.36, 2.70)
        ] : [
            new THREE.Vector2(0.01, 0.00),
            new THREE.Vector2(1.12, 0.05),
            new THREE.Vector2(1.10, 0.55),
            new THREE.Vector2(1.12, 1.15),  // Bel / karın
            new THREE.Vector2(1.28, 1.78),  // Geniş göğüs
            new THREE.Vector2(1.36, 2.24),  // Geniş omuz hattı
            new THREE.Vector2(1.16, 2.54),  // Doğal omuz kubbesi
            new THREE.Vector2(0.64, 2.68),  // Trapez
            new THREE.Vector2(0.44, 2.72)
        ];
        const torsoLatheGeo = new THREE.LatheGeometry(torsoProfile, 28);
        const torsoMesh = new THREE.Mesh(torsoLatheGeo, clothMat);
        torsoMesh.scale.set(torsoScaleX, 1.0, torsoScaleZ);
        torsoMesh.castShadow = true;
        torsoMesh.receiveShadow = true;
        this.torsoGroup.add(torsoMesh);

        // Kemer & Altın Toka
        const beltR = (isFem ? 1.04 : 1.12);
        const beltMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.45 });
        const belt = new THREE.Mesh(new THREE.CylinderGeometry(beltR, beltR + 0.02, 0.22, 24), beltMat);
        belt.position.y = 0.16;
        belt.scale.set(torsoScaleX, 1.0, torsoScaleZ);
        this.torsoGroup.add(belt);

        const buckleMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.88, roughness: 0.18 });
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.10), buckleMat);
        buckle.position.set(0, 0.16, beltR * torsoScaleZ + 0.02);
        this.torsoGroup.add(buckle);

        // Şık Gömlek Yakası (Çift Yaka Kanadı)
        const collarMat = shirtMat;
        [-1, 1].forEach(side => {
            const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.08), collarMat);
            lapel.position.set(side * 0.26, 2.48, 0.72);
            lapel.rotation.set(-0.22, side * 0.34, side * -0.28);
            this.torsoGroup.add(lapel);
        });

        // Kıyafet özellikleri (Yelek, düğmeler, kravat, kulaklık, altın zincir)
        this.buildClothingFeatures(clothMat, shirtMat, buckleMat);

        // 4. Boyun ve Heykeltıraş Kafa Grubu (Çene, Yanak & Kafatası Konturlu LatheGeometry)
        const neckR = isFem ? 0.34 : 0.42;
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(neckR * 0.94, neckR * 1.12, 0.68, 20), skinMat);
        neck.position.set(0, 2.74, 0.02);
        neck.castShadow = true;
        this.torsoGroup.add(neck);

        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 3.24, 0.04);
        this.torsoGroup.add(this.headGroup);

        // Organik insan kafası profili (Çene ucu -> çene hattı -> yanaklar -> şakaklar -> kafa kubbesi)
        const headProfile = [
            new THREE.Vector2(0.01, -1.16), // Çene altı
            new THREE.Vector2(0.36, -1.08), // Çene ucu
            new THREE.Vector2(0.72, -0.82), // Alt çene hattı
            new THREE.Vector2(0.96, -0.42), // Yanak alt konturu
            new THREE.Vector2(1.06,  0.04), // Elmacık kemiği
            new THREE.Vector2(1.08,  0.50), // Alın / şakak
            new THREE.Vector2(0.94,  0.94), // Üst kafatası
            new THREE.Vector2(0.58,  1.22), // Tepe geçişi
            new THREE.Vector2(0.01,  1.32)  // Tepe noktası
        ];
        const headGeo = new THREE.LatheGeometry(headProfile, 28);
        headGeo.scale(isFem ? 0.93 : 0.97, 0.98, 1.04);
        this.headMesh = new THREE.Mesh(headGeo, skinMat);
        this.headMesh.castShadow = true;
        this.headMesh.receiveShadow = true;
        this.headGroup.add(this.headMesh);

        // Yüz hatları (Gözler, göz kapakları, burun, ağız, kaşlar, yanaklar)
        this.buildFaceFeatures(skinMat);

        // Saçlar, Başlıklar ve Aksesuarlar
        this.buildHairAndAccessories(skinMat);

        // 5. Kollar ve Eller
        this.buildArms(skinMat, clothMat, shirtMat);

        // 6. Konuşma Baloncuğu
        this.buildSpeechBubble();
    }

    buildClothingFeatures(clothMat, shirtMat, buckleMat) {
        const feats = this.archetype.features || {};

        if (feats.vest) {
            // Süveter / Yelek kapakları & pirinç düğmeler
            const vestMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.7 });
            [-0.42, 0.42].forEach((x, i) => {
                const flap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.85, 0.12), vestMat);
                flap.position.set(x, 1.48, 0.96);
                flap.rotation.y = (i === 0 ? 0.18 : -0.18);
                this.torsoGroup.add(flap);
            });
            [0.85, 1.25, 1.65].forEach(y => {
                const btn = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), buckleMat);
                btn.position.set(0.12, y, 1.02);
                this.torsoGroup.add(btn);
            });
        }

        if (feats.tie === 'burgundy') {
            const tieMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.4 });
            const tie = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.35, 0.08), tieMat);
            tie.position.set(0, 1.65, 1.02);
            this.torsoGroup.add(tie);
        }

        if (feats.goldChain) {
            const chainMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.92, roughness: 0.12 });
            const chain = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.038, 8, 20), chainMat);
            chain.position.set(0, 2.15, 0.85);
            chain.rotation.x = Math.PI / 3;
            this.torsoGroup.add(chain);
        }

        if (feats.headphones) {
            const hpMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.3 });
            const padMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 });
            // Boyun bandı
            const band = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 22), hpMat);
            band.position.set(0, 2.55, 0.25);
            band.rotation.x = Math.PI / 3;
            this.torsoGroup.add(band);
            // Kulak pedleri
            [-0.62, 0.62].forEach(x => {
                const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 14), padMat);
                pad.position.set(x, 2.50, 0.45);
                pad.rotation.z = Math.PI / 2;
                this.torsoGroup.add(pad);
            });
        }

        if (feats.silkScarf) {
            const scarfMat = new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.35 });
            const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.15, 10, 20), scarfMat);
            scarf.position.set(0, 2.50, 0.25);
            scarf.rotation.x = Math.PI / 4;
            this.torsoGroup.add(scarf);
        }

        if (feats.pearlNecklace) {
            const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf6, roughness: 0.15, metalness: 0.1 });
            for (let i = 0; i < 9; i++) {
                const angle = (i / 8 - 0.5) * 1.5;
                const p = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), pearlMat);
                p.position.set(Math.sin(angle) * 0.46, 2.12 - Math.abs(Math.sin(angle)) * 0.15, 0.90 + Math.cos(angle) * 0.22);
                this.torsoGroup.add(p);
            }
        }
    }

    buildFaceFeatures(skinMat) {
        const isFem = (this.gender === 'female');
        const eyeSpacing = isFem ? 0.36 : 0.38;

        // Gözler & Göz Kapakları (Canlı Göz Kırpma Destekli)
        const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfafafa });
        const irisColors = [0x3d2314, 0x1e3a5f, 0x2e4f2f, 0x4a2c11];
        const irisColor = irisColors[(this.botIdx + (this.archetype.id ? this.archetype.id.length : 0)) % irisColors.length];
        const irisMat = new THREE.MeshStandardMaterial({ color: irisColor, roughness: 0.25 });
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x080808 });
        const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lashMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

        this.eyelids = [];
        this._blinkState = { nextBlink: 1.5 + Math.random() * 3.5, t: 0, blinking: false };

        [-eyeSpacing, eyeSpacing].forEach((x, idx) => {
            const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), eyeWhiteMat);
            eyeWhite.scale.set(1.22, 1.0, 0.54);
            eyeWhite.position.set(x, 0.16, 0.98);
            this.headGroup.add(eyeWhite);

            const iris = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 14), irisMat);
            iris.scale.set(1.0, 1.0, 0.42);
            iris.position.set(x, 0.16, 1.06);
            this.headGroup.add(iris);

            const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), pupilMat);
            pupil.position.set(x, 0.16, 1.11);
            this.headGroup.add(pupil);

            const glint = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), glintMat);
            glint.position.set(x + 0.04, 0.20, 1.13);
            this.headGroup.add(glint);

            // Üst göz kapağı (göz kırpma animasyonu için)
            const eyelidGeo = new THREE.SphereGeometry(0.225, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52);
            const eyelid = new THREE.Mesh(eyelidGeo, skinMat);
            eyelid.scale.set(1.24, 1.02, 0.58);
            eyelid.position.set(x, 0.16, 0.99);
            eyelid.rotation.x = -0.85; // açık pozisyon
            this.headGroup.add(eyelid);
            this.eyelids.push(eyelid);

            // Kirpik / üst göz çizgisi
            const lash = new THREE.Mesh(new THREE.BoxGeometry(0.28, isFem ? 0.035 : 0.024, 0.06), lashMat);
            lash.position.set(x, 0.29, 1.07);
            lash.rotation.z = (idx === 0 ? 0.08 : -0.08);
            this.headGroup.add(lash);
        });

        // Elmacık Kemikleri (Yüz derinliği için)
        [-0.58, 0.58].forEach(x => {
            const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), skinMat);
            cheek.scale.set(1.1, 0.75, 0.65);
            cheek.position.set(x, -0.08, 0.90);
            this.headGroup.add(cheek);
        });

        // Kaşlar
        const browMat = new THREE.MeshStandardMaterial({ color: this.archetype.hairColor, roughness: 0.8 });
        [-eyeSpacing, eyeSpacing].forEach((x, i) => {
            const brow = new THREE.Mesh(new THREE.BoxGeometry(isFem ? 0.32 : 0.38, isFem ? 0.065 : 0.095, 0.12), browMat);
            brow.position.set(x, 0.44, 1.03);
            brow.rotation.z = (i === 0 ? 0.12 : -0.12);
            this.headGroup.add(brow);
        });

        // Anatomik Burun Köprüsü ve Burun Ucu
        const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(isFem ? 0.07 : 0.085, isFem ? 0.12 : 0.145, 0.44, 12), skinMat);
        noseBridge.position.set(0, 0.05, 1.12);
        noseBridge.rotation.x = -0.28;
        this.headGroup.add(noseBridge);

        const noseTip = new THREE.Mesh(new THREE.SphereGeometry(isFem ? 0.125 : 0.148, 12, 12), skinMat);
        noseTip.scale.set(1.08, 0.85, 1.0);
        noseTip.position.set(0, -0.12, 1.22);
        this.headGroup.add(noseTip);

        // Ağız ve Dudaklar
        const lipColor = isFem ? 0xc83e4d : 0x994a4a;
        const mouthMat = new THREE.MeshStandardMaterial({ color: lipColor, roughness: 0.45 });
        this.mouthMesh = new THREE.Group();
        this.mouthMesh.position.set(0, -0.42, 0.99);

        const upperLip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 10), mouthMat);
        upperLip.rotation.z = Math.PI / 2;
        upperLip.scale.set(0.85, 1.0, 0.85);
        upperLip.position.set(0, 0.025, 0.03);
        this.mouthMesh.add(upperLip);

        const lowerLip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 10), mouthMat);
        lowerLip.rotation.z = Math.PI / 2;
        lowerLip.scale.set(0.9, 1.0, 0.95);
        lowerLip.position.set(0, -0.035, 0.025);
        this.mouthMesh.add(lowerLip);

        this.headGroup.add(this.mouthMesh);

        // Kulaklar
        const earX = isFem ? 1.08 : 1.12;
        [-earX, earX].forEach((x, i) => {
            const earGeo = new THREE.SphereGeometry(0.25, 10, 10);
            earGeo.scale(0.48, 1.15, 0.72);
            const ear = new THREE.Mesh(earGeo, skinMat);
            ear.position.set(x, 0.08, 0.12);
            ear.rotation.y = (i === 0 ? -0.25 : 0.25);
            this.headGroup.add(ear);
        });
    }

    buildHairAndAccessories(skinMat) {
        const arch = this.archetype;
        const feats = arch.features || {};
        const hairMat = new THREE.MeshStandardMaterial({ color: arch.hairColor, roughness: 0.6 });

        // --- KADIN SAÇ MODELLERİ ---
        if (arch.gender === 'female') {
            if (feats.headscarf) {
                // Şal / Türban (İpek drapeli)
                const scarfColor = arch.clothColor;
                const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.5 });
                const turban = new THREE.Mesh(new THREE.SphereGeometry(1.24, 22, 22), scarfMat);
                turban.scale.set(1.04, 1.08, 1.08);
                turban.position.set(0, 0.25, -0.05);
                this.headGroup.add(turban);

                const neckWrap = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.22, 10, 24), scarfMat);
                neckWrap.position.set(0, -0.45, 0.15);
                neckWrap.rotation.x = Math.PI / 3;
                this.headGroup.add(neckWrap);

                if (feats.goldBrooch) {
                    const broochMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.9, roughness: 0.15 });
                    const brooch = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), broochMat);
                    brooch.position.set(0.75, -0.25, 0.70);
                    this.headGroup.add(brooch);
                }
                return;
            }

            // Temel Saç Gövdesi
            const hairBase = new THREE.Mesh(new THREE.SphereGeometry(1.24, 22, 22), hairMat);
            hairBase.scale.set(1.05, 1.06, 1.06);
            hairBase.position.set(0, 0.32, -0.06);
            this.headGroup.add(hairBase);

            // Öne ve Omuzlara Dökülen Görünür Saç Bukleleri (Front Hair Strands - her açıdan kadın olduğu belli olur!)
            if (feats.frontHairStrands) {
                [-0.82, 0.82].forEach((x, i) => {
                    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 1.55, 10), hairMat);
                    strand.position.set(x, -0.45, 0.42);
                    strand.rotation.z = (i === 0 ? -0.22 : 0.22);
                    strand.rotation.x = 0.15;
                    this.headGroup.add(strand);

                    const curlTip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hairMat);
                    curlTip.position.set(x * 1.15, -1.2, 0.50);
                    this.headGroup.add(curlTip);
                });
            }

            if (feats.hair === 'high_bun_gold_pin') {
                // Yüksek topuz ve altın toka
                const bun = new THREE.Mesh(new THREE.SphereGeometry(0.75, 18, 18), hairMat);
                bun.position.set(0, 1.15, -0.65);
                this.headGroup.add(bun);

                const pinMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.9, roughness: 0.15 });
                const pin = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.055, 10, 24), pinMat);
                pin.position.set(0, 1.15, -0.65);
                pin.rotation.x = Math.PI / 4;
                this.headGroup.add(pin);
            }

            if (feats.hair === 'high_ponytail') {
                // Yüksek atkuyruğu & toka
                const scrunchieMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.5 });
                const sc = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 8, 16), scrunchieMat);
                sc.position.set(0, 1.05, -0.90);
                sc.rotation.x = Math.PI / 3;
                this.headGroup.add(sc);

                const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.09, 1.45, 10), hairMat);
                tail.position.set(0, 0.45, -1.25);
                tail.rotation.x = -0.55;
                this.headGroup.add(tail);
            }

            // Küpeler
            if (feats.goldHoops) {
                const goldMat = new THREE.MeshStandardMaterial({ color: 0xf1c40f, metalness: 0.92, roughness: 0.15 });
                [-1.12, 1.12].forEach(x => {
                    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.028, 8, 16), goldMat);
                    hoop.position.set(x, -0.18, 0.12);
                    this.headGroup.add(hoop);
                });
            } else if (feats.pearlEarrings) {
                const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfaf5ee, roughness: 0.2 });
                [-1.10, 1.10].forEach(x => {
                    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), pearlMat);
                    pearl.position.set(x, -0.16, 0.12);
                    this.headGroup.add(pearl);
                });
            }

        } else {
            // --- ERKEK SAÇ VE BAŞLIK MODELLERİ ---
            if (feats.hat === 'kasket') {
                // Otantik Kahvehane Kasketi
                const capMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.85 });
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.28, 0.42, 22), capMat);
                cap.position.set(0, 0.96, -0.05);
                cap.rotation.x = -0.14;
                this.headGroup.add(cap);

                const capBtn = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), capMat);
                capBtn.position.set(0, 1.20, -0.08);
                this.headGroup.add(capBtn);

                const visor = new THREE.Mesh(new THREE.CylinderGeometry(1.30, 1.30, 0.07, 18, 1, false, -Math.PI / 3, (2 * Math.PI) / 3), capMat);
                visor.position.set(0, 0.79, 0.48);
                visor.rotation.x = 0.28;
                this.headGroup.add(visor);

            } else if (feats.hat === 'cap_backward') {
                // Ters Beyzbol Şapkası
                const capMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 });
                const cap = new THREE.Mesh(new THREE.SphereGeometry(1.24, 18, 18, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
                cap.position.set(0, 0.45, -0.05);
                this.headGroup.add(cap);

                const visor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.65), capMat);
                visor.position.set(0, 0.35, -1.25);
                visor.rotation.x = -0.25;
                this.headGroup.add(visor);

            } else {
                // Standart Saç Tabanı
                const hair = new THREE.Mesh(new THREE.SphereGeometry(1.22, 20, 20), hairMat);
                hair.scale.set(1.03, 0.98, 1.08);
                hair.position.set(0, 0.48, -0.04);
                this.headGroup.add(hair);

                if (feats.hair === 'quiff_modern') {
                    const quiff = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.65), hairMat);
                    quiff.position.set(0, 1.25, 0.48);
                    quiff.rotation.x = 0.35;
                    this.headGroup.add(quiff);
                }
            }

            // Bıyık ve Sakal
            if (feats.mustache === 'pala') {
                const must = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.20), hairMat);
                must.position.set(0, -0.22, 1.08);
                this.headGroup.add(must);
            } else if (feats.mustache === 'curled') {
                const must = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 0.16), hairMat);
                must.position.set(0, -0.22, 1.08);
                this.headGroup.add(must);
                [-0.45, 0.45].forEach((x, i) => {
                    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.02, 0.25, 8), hairMat);
                    tip.position.set(x, -0.15, 1.06);
                    tip.rotation.z = (i === 0 ? 0.6 : -0.6);
                    this.headGroup.add(tip);
                });
            } else if (feats.mustache === 'white_bushy') {
                const must = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.22), hairMat);
                must.position.set(0, -0.22, 1.08);
                this.headGroup.add(must);
            }

            if (feats.stubbleBeard) {
                const stubbleMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
                const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 0.45, 14, 1, false, -Math.PI / 2, Math.PI), stubbleMat);
                beard.position.set(0, -0.38, 0.48);
                this.headGroup.add(beard);
            }
        }

        // Gözlükler
        if (feats.glasses) {
            const frameColor = (feats.glasses === 'silver_round') ? 0x94a3b8 : 0x09090b;
            this.buildGlasses(frameColor, 0.24);
        }
    }

    buildGlasses(frameColor, frameRadius = 0.23) {
        const glassesMat = new THREE.MeshStandardMaterial({ color: frameColor, metalness: 0.8, roughness: 0.2 });
        [-0.37, 0.37].forEach(x => {
            const frame = new THREE.Mesh(new THREE.TorusGeometry(frameRadius, 0.024, 8, 20), glassesMat);
            frame.position.set(x, 0.16, 1.06);
            this.headGroup.add(frame);
        });
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.04), glassesMat);
        bridge.position.set(0, 0.17, 1.08);
        this.headGroup.add(bridge);

        [-0.60, 0.60].forEach(x => {
            const temple = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.9), glassesMat);
            temple.position.set(x, 0.16, 0.60);
            this.headGroup.add(temple);
        });
    }

    buildArms(skinMat, clothMat, shirtMat) {
        const isFem = (this.gender === 'female');
        const shoulderX = isFem ? 1.28 : 1.42;
        const shoulderY = 2.38;
        const shoulderZ = 0.06;
        const armLength = 1.44;
        const forearmLength = 1.34;
        const deltoidGeo = new THREE.SphereGeometry(0.36, 16, 16);
        deltoidGeo.scale(0.96, 1.12, 0.94);

        // Avuç içi aşağı (masaya/ıstakaya) bakan anatomik el geometrisi
        const palmGeo = new THREE.SphereGeometry(0.27, 16, 16);
        palmGeo.scale(1.06, 1.14, 0.52);

        // --- SOL KOL ---
        this.leftShoulder = new THREE.Group();
        this.leftShoulder.position.set(-shoulderX, shoulderY, shoulderZ);
        this.torsoGroup.add(this.leftShoulder);
        this.leftShoulder.add(new THREE.Mesh(deltoidGeo, clothMat));

        const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, armLength, 16), clothMat);
        leftUpperArm.position.y = -armLength / 2;
        leftUpperArm.castShadow = true;
        this.leftShoulder.add(leftUpperArm);

        this.leftElbow = new THREE.Group();
        this.leftElbow.position.set(0, -armLength, 0);
        this.leftShoulder.add(this.leftElbow);
        this.leftElbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14), clothMat));

        const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.195, forearmLength, 16), clothMat);
        leftForearm.position.set(0, -forearmLength / 2, 0);
        leftForearm.castShadow = true;
        this.leftElbow.add(leftForearm);

        const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.21, 0.14, 16), shirtMat);
        leftCuff.position.set(0, -forearmLength + 0.08, 0);
        this.leftElbow.add(leftCuff);

        // Klasik Kol Saati (Sol bilek detayı - elin üst yüzünde +Z yönünde)
        const watchStrapMat = new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.65 });
        const watchStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.205, 0.10, 16), watchStrapMat);
        watchStrap.position.set(0, -forearmLength + 0.01, 0);
        this.leftElbow.add(watchStrap);

        const watchCaseMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.88, roughness: 0.18 });
        const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 14), watchCaseMat);
        watchCase.rotation.x = Math.PI / 2;
        watchCase.position.set(0, -forearmLength + 0.01, 0.19);
        this.leftElbow.add(watchCase);

        // Sol Bilek Eklemi (Unity Wrist Rig)
        this.leftWrist = new THREE.Group();
        this.leftWrist.position.set(0, -forearmLength, 0);
        this.leftElbow.add(this.leftWrist);
        this.leftWrist.add(new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 12), skinMat));

        const leftHand = new THREE.Mesh(palmGeo, skinMat);
        leftHand.position.set(0, -0.18, -0.02);
        this.leftWrist.add(leftHand);

        this.addThumb(this.leftWrist, skinMat, 1);
        this.addFingers(this.leftWrist, skinMat, 1);

        // --- SAĞ KOL (AKTİF HAMLE KOLU) ---
        this.rightShoulder = new THREE.Group();
        this.rightShoulder.position.set(shoulderX, shoulderY, shoulderZ);
        this.torsoGroup.add(this.rightShoulder);
        this.rightShoulder.add(new THREE.Mesh(deltoidGeo, clothMat));

        const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.25, armLength, 16), clothMat);
        rightUpperArm.position.y = -armLength / 2;
        rightUpperArm.castShadow = true;
        this.rightShoulder.add(rightUpperArm);

        this.rightElbow = new THREE.Group();
        this.rightElbow.position.set(0, -armLength, 0);
        this.rightShoulder.add(this.rightElbow);
        this.rightElbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 14), clothMat));

        const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.195, forearmLength, 16), clothMat);
        rightForearm.position.set(0, -forearmLength / 2, 0);
        rightForearm.castShadow = true;
        this.rightElbow.add(rightForearm);

        const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.21, 0.14, 16), shirtMat);
        rightCuff.position.set(0, -forearmLength + 0.08, 0);
        this.rightElbow.add(rightCuff);

        // Sağ Bilek Eklemi (Unity Wrist Rig)
        this.rightWrist = new THREE.Group();
        this.rightWrist.position.set(0, -forearmLength, 0);
        this.rightElbow.add(this.rightWrist);
        this.rightWrist.add(new THREE.Mesh(new THREE.SphereGeometry(0.175, 12, 12), skinMat));

        this.rightHand = new THREE.Mesh(palmGeo, skinMat);
        this.rightHand.position.set(0, -0.18, -0.02);
        this.rightWrist.add(this.rightHand);

        this.addThumb(this.rightWrist, skinMat, -1);
        this.addFingers(this.rightWrist, skinMat, -1);

        this.resetArmPositions();
    }

    addThumb(wristGroup, skinMat, side) {
        const thumbGroup = new THREE.Group();
        thumbGroup.position.set(0.22 * side, -0.12, -0.03);
        thumbGroup.rotation.set(0.25, 0, -0.48 * side);

        const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.18, 10), skinMat);
        seg1.position.y = -0.09;
        thumbGroup.add(seg1);

        const joint = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), skinMat);
        joint.position.y = -0.18;
        thumbGroup.add(joint);

        const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.046, 0.15, 10), skinMat);
        seg2.position.set(-0.02 * side, -0.24, -0.02);
        seg2.rotation.set(0.28, 0, 0.25 * side);
        thumbGroup.add(seg2);

        wristGroup.add(thumbGroup);
    }

    addFingers(wristGroup, skinMat, side) {
        const lens = [0.27, 0.32, 0.30, 0.24];
        for (let i = 0; i < 4; i++) {
            const x = (i - 1.5) * 0.102 * -side;
            const finger = new THREE.Group();
            finger.position.set(x, -0.34, -0.01);
            // Parmakların masaya doğru doğal aşağı (-Z yönüne) kavisli duruşu
            finger.rotation.x = 0.32 + i * 0.03;

            const l1 = lens[i] * 0.56;
            const l2 = lens[i] * 0.44;

            const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), skinMat);
            finger.add(knuckle);

            const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, l1, 10), skinMat);
            seg1.position.y = -l1 / 2;
            finger.add(seg1);

            const midJoint = new THREE.Group();
            midJoint.position.y = -l1;
            midJoint.rotation.x = 0.42;
            finger.add(midJoint);

            midJoint.add(new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), skinMat));

            const seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.037, l2, 10), skinMat);
            seg2.position.y = -l2 / 2;
            midJoint.add(seg2);

            const tip = new THREE.Mesh(new THREE.SphereGeometry(0.037, 8, 8), skinMat);
            tip.position.y = -l2;
            midJoint.add(tip);

            wristGroup.add(finger);
        }
    }

    resetArmPositions() {
        this.leftShoulder.rotation.set(this.baseLeftShoulderRot.x, this.baseLeftShoulderRot.y, this.baseLeftShoulderRot.z);
        this.leftElbow.rotation.set(this.baseLeftElbowRot.x, this.baseLeftElbowRot.y, this.baseLeftElbowRot.z);
        if (this.leftWrist) this.leftWrist.rotation.set(this.baseLeftWristRot.x, this.baseLeftWristRot.y, this.baseLeftWristRot.z);
        this.rightShoulder.rotation.set(this.baseRightShoulderRot.x, this.baseRightShoulderRot.y, this.baseRightShoulderRot.z);
        this.rightElbow.rotation.set(this.baseRightElbowRot.x, this.baseRightElbowRot.y, this.baseRightElbowRot.z);
        if (this.rightWrist) this.rightWrist.rotation.set(this.baseRightWristRot.x, this.baseRightWristRot.y, this.baseRightWristRot.z);
    }

    setCardHoldingMode(enabled, cardCount = 7, cardBackTex = null) {
        this.isHoldingCards = !!enabled;
        if (enabled) {
            // Eller alt kenardan destekler, kart yelpazesi avuçların önünde/üstünde temiz durur (kesişme olmaz!)
            this.baseLeftShoulderRot = { x: -0.46, y: 0.26, z: 0.14 };
            this.baseLeftElbowRot = { x: -0.96, y: 0.16, z: -0.24 };
            this.baseLeftWristRot = { x: 0.22, y: 0.14, z: -0.08 };
            this.baseRightShoulderRot = { x: -0.46, y: -0.26, z: -0.14 };
            this.baseRightElbowRot = { x: -0.96, y: -0.16, z: 0.24 };
            this.baseRightWristRot = { x: 0.22, y: -0.14, z: 0.08 };
            this.resetArmPositions();
            this.updateHeldCards(cardCount, cardBackTex);
        } else {
            this.baseLeftShoulderRot = { x: -0.42, y: 0.16, z: 0.10 };
            this.baseLeftElbowRot = { x: -0.96, y: 0.08, z: -0.24 };
            this.baseLeftWristRot = { x: 0.12, y: 0.0, z: -0.08 };
            this.baseRightShoulderRot = { x: -0.42, y: -0.16, z: -0.10 };
            this.baseRightElbowRot = { x: -0.96, y: -0.08, z: 0.24 };
            this.baseRightWristRot = { x: 0.12, y: 0.0, z: 0.08 };
            this.resetArmPositions();
            if (this.heldCardsGroup) {
                this.heldCardsGroup.visible = false;
            }
        }
    }

    updateHeldCards(cardCount = 7, cardBackTex = null) {
        if (cardBackTex) this._unoBackTex = cardBackTex;
        if (!this.heldCardsGroup && this.torsoGroup) {
            this.heldCardsGroup = new THREE.Group();
            // Ellerin (y~0.88, z~1.80) önünde ve üstünde konumlanır; parmaklar/avuç kartların içinden geçmez!
            this.heldCardsGroup.position.set(0, 1.66, 2.26);
            this.heldCardsGroup.rotation.set(-0.14, 0, 0);
            this.torsoGroup.add(this.heldCardsGroup);
        }
        if (!this.heldCardsGroup) return;

        while (this.heldCardsGroup.children.length > 0) {
            this.heldCardsGroup.remove(this.heldCardsGroup.children[0]);
        }

        const visibleCount = Math.max(0, Math.min(10, cardCount));
        if (!this.isHoldingCards || visibleCount === 0) {
            this.heldCardsGroup.visible = false;
            return;
        }
        this.heldCardsGroup.visible = true;

        const sideMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
        const backMat = this._unoBackTex
            ? new THREE.MeshStandardMaterial({ map: this._unoBackTex, roughness: 0.58 })
            : new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.65 });
        const innerMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });

        const mid = (visibleCount - 1) / 2;
        for (let i = 0; i < visibleCount; i++) {
            const k = i - mid;
            const cardMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.12, 1.66, 0.045),
                [sideMat, sideMat, sideMat, sideMat, backMat, innerMat]
            );
            cardMesh.position.set(k * 0.25, -Math.abs(k) * 0.045, i * 0.014);
            cardMesh.rotation.z = -k * 0.13;
            cardMesh.castShadow = true;
            this.heldCardsGroup.add(cardMesh);
        }
    }

    // ==========================================
    // CANLI ANİMASYON METODLARI (UNITY HUMANOID KEYFRAMES)
    // ==========================================

    animateThink() {
        this.isThinking = true;
        new TWEEN.Tween(this.torsoGroup.rotation)
            .to({ x: 0.19, y: -0.04 }, 280)
            .easing(TWEEN.Easing.Quadratic.Out)
            .start();
        new TWEEN.Tween(this.headGroup.rotation)
            .to({ x: 0.22, y: -0.05, z: 0.06 }, 280)
            .easing(TWEEN.Easing.Quadratic.Out)
            .start();
        // Sağ elini doğal bir kavisle çenesine/ıstaka üstüne götürür
        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -0.88, y: -0.22, z: -0.18 }, 300)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();
        new TWEEN.Tween(this.rightElbow.rotation)
            .to({ x: -1.38, y: -0.18, z: 0.36 }, 300)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();
        if (this.rightWrist) {
            new TWEEN.Tween(this.rightWrist.rotation)
                .to({ x: -0.15, y: 0.10, z: 0.15 }, 300)
                .start();
        }
    }

    stopThinking() {
        this.isThinking = false;
        new TWEEN.Tween(this.torsoGroup.rotation).to({ x: 0.10, y: 0 }, 240).start();
        new TWEEN.Tween(this.headGroup.rotation).to({ x: 0, y: 0, z: 0 }, 240).start();
        new TWEEN.Tween(this.rightShoulder.rotation).to(this.baseRightShoulderRot, 240).start();
        new TWEEN.Tween(this.rightElbow.rotation).to(this.baseRightElbowRot, 240).start();
        if (this.rightWrist) {
            new TWEEN.Tween(this.rightWrist.rotation).to(this.baseRightWristRot, 240).start();
        }
    }

    animateDraw(fromDiscard, onComplete) {
        this.stopThinking();
        const reachY = fromDiscard ? -0.32 : 0.16;
        const torsoTwistY = fromDiscard ? -0.14 : 0.06;

        // 1. Faz: Gövde hafif öne eğilir, kol ve bilek desteye / yan tablaya uzanır
        new TWEEN.Tween(this.torsoGroup.rotation)
            .to({ x: 0.21, y: torsoTwistY }, 220)
            .easing(TWEEN.Easing.Cubic.Out)
            .start();
        new TWEEN.Tween(this.headGroup.rotation)
            .to({ x: 0.16, y: torsoTwistY * 1.4 }, 220)
            .start();

        if (this.rightWrist) {
            new TWEEN.Tween(this.rightWrist.rotation)
                .to({ x: 0.36, y: 0, z: 0.05 }, 220)
                .onComplete(() => {
                    new TWEEN.Tween(this.rightWrist.rotation)
                        .to({ x: 0.24, y: 0.12, z: 0.12 }, 200)
                        .onComplete(() => {
                            new TWEEN.Tween(this.rightWrist.rotation).to(this.baseRightWristRot, 180).start();
                        })
                        .start();
                })
                .start();
        }

        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -1.16, y: reachY, z: -0.05 }, 220)
            .easing(TWEEN.Easing.Cubic.Out)
            .onComplete(() => {
                // 2. Faz: Taşı ıstakasının ortasına doğru getirip dizer
                new TWEEN.Tween(this.torsoGroup.rotation).to({ x: 0.13, y: 0.02 }, 200).start();
                new TWEEN.Tween(this.headGroup.rotation).to({ x: 0.18, y: 0.04 }, 200).start();
                new TWEEN.Tween(this.rightShoulder.rotation)
                    .to({ x: -0.58, y: 0.04, z: -0.14 }, 200)
                    .easing(TWEEN.Easing.Cubic.InOut)
                    .onComplete(() => {
                        // 3. Faz: Rahat dinlenme pozuna geçiş
                        new TWEEN.Tween(this.torsoGroup.rotation).to({ x: 0.10, y: 0 }, 180).start();
                        new TWEEN.Tween(this.headGroup.rotation).to({ x: 0, y: 0 }, 180).start();
                        new TWEEN.Tween(this.rightShoulder.rotation)
                            .to(this.baseRightShoulderRot, 180)
                            .onComplete(() => { if (onComplete) onComplete(); })
                            .start();
                    })
                    .start();
            })
            .start();

        new TWEEN.Tween(this.rightElbow.rotation)
            .to({ x: -0.38, y: 0, z: 0.08 }, 220)
            .easing(TWEEN.Easing.Cubic.Out)
            .onComplete(() => {
                new TWEEN.Tween(this.rightElbow.rotation)
                    .to({ x: -1.14, y: -0.10, z: 0.30 }, 200)
                    .easing(TWEEN.Easing.Cubic.InOut)
                    .onComplete(() => {
                        new TWEEN.Tween(this.rightElbow.rotation).to(this.baseRightElbowRot, 180).start();
                    })
                    .start();
            })
            .start();
    }

    animateDiscard(onComplete) {
        this.stopThinking();

        // 1. Faz: Istakadan taşı kavrar
        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -0.56, y: 0.02, z: -0.14 }, 140)
            .easing(TWEEN.Easing.Quadratic.Out)
            .onComplete(() => {
                // 2. Faz: Sağdaki atma tablasına doğru doğal kavisle uzatıp bırakır
                new TWEEN.Tween(this.torsoGroup.rotation).to({ x: 0.18, y: -0.14 }, 220).start();
                new TWEEN.Tween(this.headGroup.rotation).to({ x: 0.15, y: -0.22 }, 220).start();
                if (this.rightWrist) {
                    new TWEEN.Tween(this.rightWrist.rotation)
                        .to({ x: 0.34, y: -0.10, z: 0.05 }, 220)
                        .onComplete(() => {
                            new TWEEN.Tween(this.rightWrist.rotation).to(this.baseRightWristRot, 220).start();
                        })
                        .start();
                }

                new TWEEN.Tween(this.rightShoulder.rotation)
                    .to({ x: -1.08, y: -0.30, z: 0.08 }, 220)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .onComplete(() => {
                        // 3. Faz: Dinlenme pozuna dönüş
                        new TWEEN.Tween(this.torsoGroup.rotation).to({ x: 0.10, y: 0 }, 220).start();
                        new TWEEN.Tween(this.headGroup.rotation).to({ x: 0, y: 0 }, 220).start();
                        new TWEEN.Tween(this.rightShoulder.rotation)
                            .to(this.baseRightShoulderRot, 220)
                            .easing(TWEEN.Easing.Cubic.InOut)
                            .onComplete(() => { if (onComplete) onComplete(); })
                            .start();
                    })
                    .start();
            })
            .start();

        new TWEEN.Tween(this.rightElbow.rotation)
            .to({ x: -1.12, y: -0.08, z: 0.28 }, 140)
            .onComplete(() => {
                new TWEEN.Tween(this.rightElbow.rotation)
                    .to({ x: -0.42, y: 0, z: 0.06 }, 220)
                    .easing(TWEEN.Easing.Cubic.Out)
                    .onComplete(() => {
                        new TWEEN.Tween(this.rightElbow.rotation)
                            .to(this.baseRightElbowRot, 220)
                            .easing(TWEEN.Easing.Cubic.InOut)
                            .start();
                    })
                    .start();
            })
            .start();
    }

    animateAdjustTiles() {
        // Istaka üzerinde taş düzeltme mikro-animasyonu (Sol veya sağ el ile)
        const useLeft = Math.random() < 0.5;
        const sh = useLeft ? this.leftShoulder : this.rightShoulder;
        const el = useLeft ? this.leftElbow : this.rightElbow;
        const wr = useLeft ? this.leftWrist : this.rightWrist;
        const baseSh = useLeft ? this.baseLeftShoulderRot : this.baseRightShoulderRot;
        const baseEl = useLeft ? this.baseLeftElbowRot : this.baseRightElbowRot;
        const baseWr = useLeft ? this.baseLeftWristRot : this.baseRightWristRot;
        const s = useLeft ? 1 : -1;

        new TWEEN.Tween(sh.rotation)
            .to({ x: -0.54, y: 0.06 * s, z: 0.14 * s }, 220)
            .onComplete(() => {
                new TWEEN.Tween(sh.rotation).to(baseSh, 260).start();
            })
            .start();
        new TWEEN.Tween(el.rotation)
            .to({ x: -1.08, y: 0.12 * s, z: -0.32 * s }, 220)
            .onComplete(() => {
                new TWEEN.Tween(el.rotation).to(baseEl, 260).start();
            })
            .start();
        if (wr) {
            new TWEEN.Tween(wr.rotation)
                .to({ x: 0.26, y: 0, z: -0.12 * s }, 220)
                .onComplete(() => {
                    new TWEEN.Tween(wr.rotation).to(baseWr, 260).start();
                })
                .start();
        }
    }

    animateSipTea() {
        // Çay yudumlama
        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -1.08, y: -0.18, z: -0.15 }, 300)
            .onComplete(() => {
                new TWEEN.Tween(this.headGroup.rotation).to({ x: -0.20 }, 250).yoyo(true).repeat(1).start();
                setTimeout(() => {
                    new TWEEN.Tween(this.rightShoulder.rotation).to(this.baseRightShoulderRot, 350).start();
                    new TWEEN.Tween(this.rightElbow.rotation).to(this.baseRightElbowRot, 350).start();
                }, 700);
            })
            .start();
        new TWEEN.Tween(this.rightElbow.rotation)
            .to({ x: -1.32, y: -0.15, z: 0.35 }, 300)
            .start();
    }

    animateScratchChin() {
        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -0.92, y: -0.15, z: -0.15 }, 260)
            .onComplete(() => {
                new TWEEN.Tween(this.headGroup.rotation).to({ z: 0.10 }, 150).yoyo(true).repeat(2).start();
                setTimeout(() => {
                    new TWEEN.Tween(this.rightShoulder.rotation).to(this.baseRightShoulderRot, 280).start();
                    new TWEEN.Tween(this.rightElbow.rotation).to(this.baseRightElbowRot, 280).start();
                }, 600);
            })
            .start();
        new TWEEN.Tween(this.rightElbow.rotation)
            .to({ x: -1.35, y: -0.12, z: 0.38 }, 260)
            .start();
    }

    animateWave() {
        new TWEEN.Tween(this.rightShoulder.rotation)
            .to({ x: -1.65, y: 0, z: 0.35 }, 300)
            .onComplete(() => {
                new TWEEN.Tween(this.rightElbow.rotation)
                    .to({ z: 0.45 }, 150)
                    .yoyo(true)
                    .repeat(3)
                    .onComplete(() => {
                        new TWEEN.Tween(this.rightShoulder.rotation).to(this.baseRightShoulderRot, 300).start();
                        new TWEEN.Tween(this.rightElbow.rotation).to(this.baseRightElbowRot, 300).start();
                    })
                    .start();
            })
            .start();
    }

    animateCheer() {
        new TWEEN.Tween(this.leftShoulder.rotation).to({ x: -2.7, y: 0, z: -0.35 }, 350).start();
        new TWEEN.Tween(this.rightShoulder.rotation).to({ x: -2.7, y: 0, z: 0.35 }, 350).start();
        new TWEEN.Tween(this.headGroup.rotation).to({ x: -0.2 }, 350).start();

        setTimeout(() => {
            new TWEEN.Tween(this.leftShoulder.rotation).to(this.baseLeftShoulderRot, 400).start();
            new TWEEN.Tween(this.rightShoulder.rotation).to(this.baseRightShoulderRot, 400).start();
            new TWEEN.Tween(this.headGroup.rotation).to({ x: 0 }, 400).start();
        }, 3200);
    }

    buildSpeechBubble() {
        this.bubbleCanvas = document.createElement('canvas');
        this.bubbleCanvas.width = 512;
        this.bubbleCanvas.height = 256;
        this.bubbleCtx = this.bubbleCanvas.getContext('2d');

        this.bubbleTexture = new THREE.CanvasTexture(this.bubbleCanvas);
        this.bubbleTexture.minFilter = THREE.LinearFilter;
        this.bubbleTexture.magFilter = THREE.LinearFilter;

        const bubbleGeo = new THREE.PlaneGeometry(5.2, 2.6);
        const bubbleMat = new THREE.MeshBasicMaterial({
            map: this.bubbleTexture,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        this.bubbleMesh = new THREE.Mesh(bubbleGeo, bubbleMat);
        this.bubbleMesh.position.set(0, 5.8, 0);
        this.bubbleMesh.scale.set(0, 0, 0);
        this.bubbleMesh.visible = false;
        this.group.add(this.bubbleMesh);
    }

    drawSpeechBubble(emoji, text) {
        const ctx = this.bubbleCtx;
        ctx.clearRect(0, 0, 512, 256);

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 8;

        const bgGrad = ctx.createLinearGradient(0, 16, 0, 196);
        bgGrad.addColorStop(0, '#fffdf7');
        bgGrad.addColorStop(1, '#f5ebd6');
        ctx.fillStyle = bgGrad;

        const borderGrad = ctx.createLinearGradient(0, 16, 512, 196);
        borderGrad.addColorStop(0, '#b45309');
        borderGrad.addColorStop(0.5, '#f59e0b');
        borderGrad.addColorStop(1, '#b45309');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 6;

        const x = 20, y = 16, w = 472, h = 180, r = 26;
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(256 + 22, y + h);
        ctx.lineTo(256, y + h + 38);
        ctx.lineTo(256 - 22, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // İç ince altın çerçeve
        ctx.save();
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.25)';
        ctx.lineWidth = 2;
        ctx.strokeRect(30, 26, 452, 160);
        ctx.restore();

        // Sol tarafta Selçuklu yıldızı madalyonu ve özel vektör sembolü (stok emoji yerine özgün rozet)
        ctx.save();
        const mx = 84, my = 106;
        const medGrad = ctx.createRadialGradient(mx - 6, my - 6, 4, mx, my, 36);
        medGrad.addColorStop(0, '#fef08a');
        medGrad.addColorStop(0.55, '#d97706');
        medGrad.addColorStop(1, '#78350f');
        ctx.fillStyle = medGrad;
        ctx.beginPath();
        ctx.arc(mx, my, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#fffbeb';
        ctx.stroke();

        // Madalyon içi mini Okey taşı & yıldız motifi
        ctx.fillStyle = '#fffdf7';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(mx - 15, my - 21, 30, 42, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#dc2626';
        ctx.font = '900 20px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', mx, my - 4);

        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(mx, my + 11, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#1e1b18';
        ctx.font = 'bold 25px "Plus Jakarta Sans", "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';

        const maxChar = 22;
        if (text.length > maxChar) {
            const splitIdx = text.lastIndexOf(' ', maxChar);
            const line1 = text.substring(0, splitIdx !== -1 ? splitIdx : maxChar);
            const line2 = text.substring(splitIdx !== -1 ? splitIdx + 1 : maxChar);
            ctx.fillText(line1, 140, 86);
            ctx.fillText(line2, 140, 126);
        } else {
            ctx.fillText(text, 140, 106);
        }

        this.bubbleTexture.needsUpdate = true;
    }

    react(type, customText = null) {
        let emoji = '💬';
        let text = '';

        if (type === 'OKEY_DISCARDED') {
            this.isLaughing = true;
            this.laughTimer = 3.8;
            emoji = '🤣';
            const laughs = [
                'Okey\'i yere attı ahaha!',
                'Gözlerime inanamıyorum!',
                'Komşu Okey hediye etti!',
                'Yılın gafı! Ahahaha!'
            ];
            text = customText || laughs[(this.botIdx + Math.floor(Math.random() * 2)) % laughs.length];

        } else if (type === 'WRONG_DISCARD_FED') {
            if (this.botIdx === 1) {
                emoji = '👏';
                text = 'Eyvallah komşu! Aradığım taştı!';
                this.animateWave();
            } else {
                emoji = '🤦';
                text = 'Rakibi besledin be usta!';
            }

        } else if (type === 'WIN') {
            emoji = '🏆';
            text = 'Helal olsun usta!';
            this.animateCheer();

        } else if (type === 'BOT_WIN') {
            emoji = '🎉';
            text = `${this.name}: Ben bittim!`;
            this.animateCheer();

        } else if (type === 'BANTER' || type === 'TUR_BANTER') {
            const kahvehaneLines = [
                { emoji: '☕', text: 'Çek bir tavşan kanı çay ordan!' },
                { emoji: '🧐', text: 'Taşın hasını saklamışsın komşu!' },
                { emoji: '⏳', text: 'Masa kurudu masa, seri dönelim!' },
                { emoji: '👀', text: 'Ortadan çekeni Allah görür derler!' },
                { emoji: '😏', text: 'Bize de mi lolo be usta?' },
                { emoji: '🔍', text: 'Gözüm üzerinizde, çifte giden var!' },
                { emoji: '😮‍💨', text: 'Kırmızı 7 bekleye bekleye yaşlandım!' },
                { emoji: '⚠️', text: 'Yana taş atarken iki kere düşün!' },
                { emoji: '🌟', text: 'Aman usta okeyi kaptırma da!' },
                { emoji: '🎲', text: 'Bize de düşer elbet talih kuşu!' },
                { emoji: '😎', text: 'Bu el bana yazıldı, hissediyorum!' },
                { emoji: '🙋‍♂️', text: 'Komşu masayı besleme gözünü seveyim!' },
                { emoji: '🤔', text: 'Okey yerde mi birinin koynunda mı?' },
                { emoji: '⚡', text: 'Kısa paslaşmalarla bitirelim!' },
                { emoji: '☕', text: 'Çaylar şirketten, okeyler benden!' },
                { emoji: '🧱', text: 'Taş taş üstüne koyduk, per çıkmadı!' },
                { emoji: '🔥', text: 'Ah o mavi 10 gelseydi neler olacaktı!' },
                { emoji: '🎯', text: 'Bize tek taş lazım, ama hangisi?' },
                { emoji: '⏰', text: 'Hadi usta, sabaha mı oynayacağız?' }
            ];
            const pick = kahvehaneLines[Math.floor(Math.random() * kahvehaneLines.length)];
            emoji = pick.emoji;
            text = customText || pick.text;
        } else if (type === 'CUSTOM_CHAT' && customText) {
            emoji = '💬';
            text = customText;
        }

        if (text) {
            this.drawSpeechBubble(emoji, text);
            this.bubbleMesh.visible = true;

            // Yaylanarak açılma animasyonu (Spring bounce)
            new TWEEN.Tween(this.bubbleMesh.scale)
                .to({ x: 1, y: 1, z: 1 }, 320)
                .easing(TWEEN.Easing.Back.Out)
                .start();

            if (this._bubbleTimeout) clearTimeout(this._bubbleTimeout);
            this._bubbleTimeout = setTimeout(() => {
                new TWEEN.Tween(this.bubbleMesh.scale)
                    .to({ x: 0, y: 0, z: 0 }, 250)
                    .easing(TWEEN.Easing.Back.In)
                    .onComplete(() => {
                        this.bubbleMesh.visible = false;
                    })
                    .start();
            }, 3500);
        }
    }

    update(delta, elapsed) {
        if (this.bubbleMesh && this.bubbleMesh.visible && this.camera) {
            this.bubbleMesh.lookAt(this.camera.position);
        }

        // 1. Kahkaha Animasyonu
        if (this.isLaughing) {
            this.laughTimer -= delta;
            const laughSpeed = 18;
            this.headGroup.rotation.x = Math.sin(elapsed * laughSpeed) * 0.22 - 0.1;
            this.headGroup.rotation.z = Math.cos(elapsed * laughSpeed * 0.8) * 0.12;

            if (this.mouthMesh) {
                this.mouthMesh.scale.y = 2.4 + Math.sin(elapsed * laughSpeed) * 0.6;
            }

            this.torsoGroup.position.y = 2.0 + Math.abs(Math.sin(elapsed * laughSpeed)) * 0.15;
            this.rightShoulder.rotation.x = this.baseRightShoulderRot.x + Math.sin(elapsed * laughSpeed) * 0.2;
            this.leftShoulder.rotation.x = this.baseLeftShoulderRot.x + Math.sin(elapsed * laughSpeed) * 0.2;

            if (this.laughTimer <= 0) {
                this.isLaughing = false;
                this.headGroup.rotation.set(0, 0, 0);
                this.torsoGroup.position.y = 2.0;
                if (this.mouthMesh) this.mouthMesh.scale.y = 1.0;
                this.resetArmPositions();
            }
            return;
        }

        // 2. Doğal Göz Kırpma (Blinking)
        if (this.eyelids && this.eyelids.length > 0 && this._blinkState) {
            const bs = this._blinkState;
            if (!bs.blinking) {
                bs.nextBlink -= delta;
                if (bs.nextBlink <= 0) {
                    bs.blinking = true;
                    bs.t = 0;
                }
            } else {
                bs.t += delta;
                const blinkDur = 0.16;
                const phase = Math.sin(Math.min(bs.t / blinkDur, 1) * Math.PI);
                const lidRot = -0.85 + phase * 0.90; // -0.85 (açık) -> +0.05 (kapalı)
                this.eyelids.forEach(lid => { lid.rotation.x = lidRot; });
                if (bs.t >= blinkDur) {
                    bs.blinking = false;
                    bs.nextBlink = 2.2 + Math.random() * 4.2;
                    this.eyelids.forEach(lid => { lid.rotation.x = -0.85; });
                }
            }
        }

        // 3. Doğal Nefes ve Canlı Mikro-Hareketler
        const breath = Math.sin(elapsed * 1.8 + this.idleOffset);
        this.torsoGroup.position.y = 2.0 + breath * 0.035;
        this.torsoGroup.rotation.z = Math.cos(elapsed * 1.2 + this.idleOffset) * 0.015;
        if (this.leftElbow) {
            this.leftElbow.rotation.z = this.baseLeftElbowRot.z + Math.sin(elapsed * 1.5 + this.idleOffset) * 0.025;
        }

        if (!this.isThinking) {
            this.headGroup.rotation.y = Math.sin(elapsed * 0.8 + this.idleOffset) * 0.08;
            this.headGroup.rotation.x = Math.sin(elapsed * 0.6 + this.idleOffset) * 0.04;

            // Rastgele canlı eylemler (Çay yudumlama, çene kaşıma, etrafa bakış)
            const a = this._act;
            if (a) {
                if (!a.name) {
                    a.next -= delta;
                    if (a.next <= 0) {
                        const acts = ['look', 'sip', 'scratch', 'nod', 'lean', 'adjust'];
                        a.name = acts[Math.floor(Math.random() * acts.length)];
                        a.t = 0;
                        a.dur = 1.5 + Math.random() * 1.5;
                        a.dir = Math.random() < 0.5 ? -1 : 1;

                        if (a.name === 'sip') this.animateSipTea();
                        else if (a.name === 'scratch') this.animateScratchChin();
                        else if (a.name === 'adjust') this.animateAdjustTiles();
                    }
                } else {
                    a.t += delta;
                    const k = Math.sin(Math.min(a.t / a.dur, 1) * Math.PI);
                    const hd = this.headGroup;
                    if (a.name === 'look') hd.rotation.y += a.dir * 0.45 * k;
                    else if (a.name === 'nod') hd.rotation.x += Math.sin(a.t * 8) * 0.12 * k;
                    else if (a.name === 'lean') this.torsoGroup.rotation.x = 0.10 + 0.15 * k;

                    if (a.t >= a.dur) {
                        a.name = null;
                        a.next = 3.5 + Math.random() * 4.5;
                        this.torsoGroup.rotation.x = 0.10;
                    }
                }
            }
        }
    }

    destroy() {
        if (this._bubbleTimeout) clearTimeout(this._bubbleTimeout);
        if (this.bubbleMesh) {
            if (this.bubbleMesh.geometry) this.bubbleMesh.geometry.dispose();
            if (this.bubbleTexture) this.bubbleTexture.dispose();
        }
        if (this.group && this.scene) {
            this.scene.remove(this.group);
        }
    }
}

class BotMannequinManager {
    constructor(scene, camera, woodTexture) {
        this.scene = scene;
        this.camera = camera;
        this.woodTexture = woodTexture;
        this.bots = {};

        this.initBots();
    }

    initBots() {
        // Varsayılan 3 bot (Sağ: 1, Karşı: 2, Sol: 3)
        const defaultConfigs = {
            1: { archetype: BOT_ARCHETYPES[0], name: 'Hasan Dayı' },
            2: { archetype: BOT_ARCHETYPES[8], name: 'Zeynep' },
            3: { archetype: BOT_ARCHETYPES[2], name: 'İhsan Hoca' }
        };
        this.setupMatchBots(defaultConfigs);
    }

    setupMatchBots(configs) {
        const isUno = (this._unoModeActive === true);
        const seatPositions = isUno
            ? {
                1: { pos: [10.6, 0, -0.4], rotY: -Math.PI / 2 + 0.16 },
                2: { pos: [0, -0.35, -10.5], rotY: 0 },
                3: { pos: [-10.6, 0, -0.4], rotY: Math.PI / 2 - 0.16 }
            }
            : {
                1: { pos: [15.0, 0, 0], rotY: -Math.PI / 2 },
                2: { pos: [0, -0.6, -15.0], rotY: 0 },
                3: { pos: [-15.0, 0, 0], rotY: Math.PI / 2 }
            };

        for (let idx = 1; idx <= 3; idx++) {
            if (this.bots[idx]) {
                this.bots[idx].destroy();
            }
            const seat = seatPositions[idx];
            const cfg = (configs && (configs[idx] || configs[idx - 1])) ? (configs[idx] || configs[idx - 1]) : {};
            const merged = { ...seat, ...cfg };
            const botName = cfg.name || `Oyuncu ${idx}`;
            this.bots[idx] = new BotMannequin(idx, botName, merged, this.scene, this.camera, this.woodTexture);
            if (isUno) {
                this.bots[idx].setCardHoldingMode(true, this._unoCounts ? this._unoCounts[idx - 1] : 7, this._unoBackTex);
            }
        }
    }

    setUnoTablePose(enabled, cardBackTex = null, counts = [7, 7, 7]) {
        this._unoModeActive = !!enabled;
        if (cardBackTex) this._unoBackTex = cardBackTex;
        this._unoCounts = counts;
        const seatPositions = enabled
            ? {
                1: { pos: [10.6, 0, -0.4], rotY: -Math.PI / 2 + 0.16 },
                2: { pos: [0, -0.35, -10.5], rotY: 0 },
                3: { pos: [-10.6, 0, -0.4], rotY: Math.PI / 2 - 0.16 }
            }
            : {
                1: { pos: [15.0, 0, 0], rotY: -Math.PI / 2 },
                2: { pos: [0, -0.6, -15.0], rotY: 0 },
                3: { pos: [-15.0, 0, 0], rotY: Math.PI / 2 }
            };

        for (let idx = 1; idx <= 3; idx++) {
            const b = this.bots[idx];
            if (!b) continue;
            b.group.visible = true;
            const sp = seatPositions[idx];
            b.group.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
            b.group.rotation.y = sp.rotY;
            b.setCardHoldingMode(enabled, counts[idx - 1] ?? 7, this._unoBackTex);
        }
    }

    setChessTablePose(enabled) {
        for (let idx = 1; idx <= 3; idx++) {
            const b = this.bots[idx];
            if (!b) continue;
            if (enabled) {
                b.group.visible = (idx === 2);
                if (idx === 2) {
                    b.group.position.set(0, -0.35, -12.8);
                    b.group.rotation.y = 0;
                }
            } else {
                b.group.visible = true;
            }
        }
    }

    updateUnoHandCounts(counts = [7, 7, 7]) {
        this._unoCounts = counts;
        for (let idx = 1; idx <= 3; idx++) {
            if (this.bots[idx] && this._unoModeActive) {
                this.bots[idx].updateHeldCards(counts[idx - 1] ?? 7, this._unoBackTex);
            }
        }
    }

    update(delta, elapsed) {
        for (let idx = 1; idx <= 3; idx++) {
            if (this.bots[idx]) {
                this.bots[idx].update(delta, elapsed);
            }
        }
    }

    triggerReaction(type, specificBotIdx = null, customText = null) {
        if (specificBotIdx && this.bots[specificBotIdx]) {
            this.bots[specificBotIdx].react(type, customText);
        } else {
            for (let idx = 1; idx <= 3; idx++) {
                if (this.bots[idx]) {
                    setTimeout(() => {
                        this.bots[idx].react(type, customText);
                    }, (idx - 1) * 160);
                }
            }
        }
    }

    animateBotThink(botIdx) {
        if (this.bots[botIdx]) {
            this.bots[botIdx].animateThink();
        }
    }

    stopBotThink(botIdx) {
        if (this.bots[botIdx]) {
            this.bots[botIdx].stopThinking();
        }
    }

    animateBotDraw(botIdx, fromDiscard, onComplete) {
        if (this.bots[botIdx]) {
            this.bots[botIdx].animateDraw(fromDiscard, onComplete);
        } else if (onComplete) {
            onComplete();
        }
    }

    animateBotDiscard(botIdx, onComplete) {
        if (this.bots[botIdx]) {
            this.bots[botIdx].animateDiscard(onComplete);
        } else if (onComplete) {
            onComplete();
        }
    }
}

window.BOT_ARCHETYPES = BOT_ARCHETYPES;
window.BotMannequin = BotMannequin;
window.BotMannequinManager = BotMannequinManager;