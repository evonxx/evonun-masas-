/* MasaVerse 3D — Sinematik açılış sahnesi:
   Okey taşları, UNO kartları, Monopoly evleri ve otelleri logonun etrafında yörüngede döner. */
(function () {
    'use strict';

    var state = null;

    function logicalSize() {
        if (typeof window.mvGetLogicalSize === 'function') {
            return window.mvGetLogicalSize();
        }
        return { w: window.innerWidth || 800, h: window.innerHeight || 600 };
    }

    function setSRGB(tex) {
        if (typeof THREE.SRGBColorSpace !== 'undefined') tex.colorSpace = THREE.SRGBColorSpace;
        else if (typeof THREE.sRGBEncoding !== 'undefined') tex.encoding = THREE.sRGBEncoding;
    }

    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function tileTexture(label, color) {
        var c = document.createElement('canvas');
        c.width = 128; c.height = 176;
        var g = c.getContext('2d');
        var grad = g.createLinearGradient(0, 0, 0, 176);
        grad.addColorStop(0, '#fffaf0');
        grad.addColorStop(1, '#efe4cc');
        g.fillStyle = grad;
        roundRect(g, 2, 2, 124, 172, 16);
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#cdbf9f';
        g.stroke();
        g.fillStyle = color;
        g.font = 'bold 84px Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 64, 78);
        g.beginPath();
        g.arc(64, 140, 10, 0, Math.PI * 2);
        g.fill();
        var t = new THREE.CanvasTexture(c);
        setSRGB(t);
        return t;
    }

    function unoTexture(label, color) {
        var c = document.createElement('canvas');
        c.width = 128; c.height = 192;
        var g = c.getContext('2d');
        g.fillStyle = '#ffffff';
        roundRect(g, 0, 0, 128, 192, 16);
        g.fill();
        g.fillStyle = color;
        roundRect(g, 8, 8, 112, 176, 12);
        g.fill();
        g.save();
        g.translate(64, 96);
        g.rotate(-0.5);
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.ellipse(0, 0, 40, 68, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        g.fillStyle = color;
        g.font = 'bold 66px Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(label, 64, 98);
        g.fillStyle = '#ffffff';
        g.font = 'bold 22px Arial, sans-serif';
        g.fillText(label, 24, 26);
        g.fillText(label, 104, 168);
        var t = new THREE.CanvasTexture(c);
        setSRGB(t);
        return t;
    }

    function unoBackTexture() {
        var c = document.createElement('canvas');
        c.width = 128; c.height = 192;
        var g = c.getContext('2d');
        g.fillStyle = '#111317';
        roundRect(g, 0, 0, 128, 192, 16);
        g.fill();
        g.fillStyle = '#dc2626';
        g.save();
        g.translate(64, 96);
        g.rotate(-0.5);
        g.beginPath();
        g.ellipse(0, 0, 40, 68, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
        g.fillStyle = '#fde047';
        g.font = 'bold 30px Arial, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('UNO', 64, 98);
        var t = new THREE.CanvasTexture(c);
        setSRGB(t);
        return t;
    }

    function makeTile(variant) {
        var colors = ['#d62828', '#1d4ed8', '#111827', '#d97706'];
        var nums = ['1', '4', '7', '9', '11', '12', '13', '5'];
        var col = colors[variant % colors.length];
        var num = nums[variant % nums.length];
        var face = new THREE.MeshStandardMaterial({ map: tileTexture(num, col), roughness: 0.45 });
        var side = new THREE.MeshStandardMaterial({ color: 0xf1e7cf, roughness: 0.6 });
        var back = new THREE.MeshStandardMaterial({ color: 0x1f6b43, roughness: 0.55 });
        var geo = new THREE.BoxGeometry(0.78, 1.06, 0.24);
        return new THREE.Mesh(geo, [side, side, side, side, face, back]);
    }

    function makeCard(variant) {
        var spec = [
            ['7', '#dc2626'], ['+2', '#2563eb'], ['5', '#16a34a'], ['9', '#eab308'],
            ['1', '#dc2626'], ['+4', '#111827'], ['3', '#2563eb'], ['8', '#16a34a']
        ][variant % 8];
        var front = new THREE.MeshStandardMaterial({ map: unoTexture(spec[0], spec[1]), roughness: 0.5 });
        var back = new THREE.MeshStandardMaterial({ map: unoBackTexture(), roughness: 0.5 });
        var side = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
        var geo = new THREE.BoxGeometry(0.76, 1.12, 0.03);
        return new THREE.Mesh(geo, [side, side, side, side, front, back]);
    }

    function makeHouse() {
        var grp = new THREE.Group();
        var green = new THREE.MeshStandardMaterial({ color: 0x2faa4f, roughness: 0.45 });
        var body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.62), green);
        body.position.y = 0.23;
        var roof = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.42, 4), green);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 0.67;
        grp.add(body);
        grp.add(roof);
        grp.position.y = -0.4;
        var wrap = new THREE.Group();
        wrap.add(grp);
        wrap.scale.set(1.35, 1.35, 1.35);
        return wrap;
    }

    function makeHotel() {
        var grp = new THREE.Group();
        var red = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.4 });
        var dark = new THREE.MeshStandardMaterial({ color: 0x8f1d1d, roughness: 0.5 });
        var win = new THREE.MeshStandardMaterial({ color: 0xfff1b8, emissive: 0x6b5a1a, roughness: 0.3 });
        var body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.5, 0.5), red);
        body.position.y = 0.25;
        var roof = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.14, 0.58), dark);
        roof.position.y = 0.57;
        grp.add(body);
        grp.add(roof);
        for (var i = 0; i < 3; i++) {
            var w = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.02), win);
            w.position.set(-0.36 + i * 0.36, 0.28, 0.26);
            grp.add(w);
        }
        grp.position.y = -0.35;
        var wrap = new THREE.Group();
        wrap.add(grp);
        wrap.scale.set(1.3, 1.3, 1.3);
        return wrap;
    }

    function buildItems(scene, compact) {
        var perType = compact ? 7 : 11;
        var items = [];
        var total = perType * 4;
        var idx = 0;
        for (var i = 0; i < perType; i++) {
            for (var kind = 0; kind < 4; kind++) {
                var mesh;
                if (kind === 0) mesh = makeTile(i + kind);
                else if (kind === 1) mesh = makeCard(i);
                else if (kind === 2) mesh = makeHouse();
                else mesh = (i % 2 === 0) ? makeHotel() : makeHouse();
                scene.add(mesh);
                var ring = idx % 3;
                items.push({
                    mesh: mesh,
                    angle: (idx / total) * Math.PI * 2 + ring * 0.7,
                    ring: ring,
                    speed: (0.07 + ring * 0.035) * (ring === 1 ? -1 : 1),
                    bob: Math.random() * 6.28,
                    spin: new THREE.Vector3(
                        (Math.random() - 0.5) * 0.9,
                        (Math.random() - 0.5) * 1.2,
                        (Math.random() - 0.5) * 0.7
                    ),
                    delay: 0.1 + (idx / total) * 1.6,
                    zBase: (Math.random() - 0.5) * 3.2
                });
                mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
                idx++;
            }
        }
        return items;
    }

    function resize() {
        if (!state) return;
        var s = logicalSize();
        var w = Math.max(2, Math.floor(s.w));
        var h = Math.max(2, Math.floor(s.h));
        state.renderer.setSize(w, h, false);
        state.camera.aspect = w / h;
        state.camera.updateProjectionMatrix();
        var halfH = Math.tan((state.camera.fov * Math.PI / 180) / 2) * state.camera.position.z;
        state.halfH = halfH;
        state.halfW = halfH * state.camera.aspect;
    }

    function frame(now) {
        if (!state) return;
        state.raf = requestAnimationFrame(frame);
        state.dt = Math.min(0.05, Math.max(0.001, (now - state.last) / 1000));
        state.last = now;
        var t = (now - state.t0) / 1000;
        var cam = state.camera;
        cam.position.x = Math.sin(t * 0.22) * 0.7;
        cam.position.y = Math.cos(t * 0.17) * 0.35;
        cam.lookAt(0, 0, 0);

        var ringScale = [1.0, 0.8, 0.62];
        for (var i = 0; i < state.items.length; i++) {
            var it = state.items[i];
            var k = Math.min(1, Math.max(0, (t - it.delay) / 1.5));
            var ease = 1 - Math.pow(1 - k, 3);
            it.angle += it.speed * state.dt;
            var rs = ringScale[it.ring];
            var rx = state.halfW * 0.86 * rs;
            var ry = state.halfH * 0.84 * rs;
            var x = Math.cos(it.angle) * rx;
            var y = Math.sin(it.angle) * ry + Math.sin(t * 0.9 + it.bob) * 0.18;
            var z = it.zBase + Math.sin(it.angle * 2 + it.bob) * 1.1;
            var m = it.mesh;
            m.position.set(x * ease, y * ease, z - (1 - ease) * 18);
            var sc = 0.35 + 0.65 * ease;
            m.scale.setScalar(sc * (m.userData.baseScale || 1));
            m.rotation.x += it.spin.x * state.dt;
            m.rotation.y += it.spin.y * state.dt;
            m.rotation.z += it.spin.z * state.dt;
        }
        state.renderer.render(state.scene, cam);
    }

    function start() {
        if (state) return;
        var canvas = document.getElementById('mv-intro-3d-canvas');
        if (!canvas || typeof THREE === 'undefined') return;
        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch (e) {
            canvas.style.display = 'none';
            return;
        }
        var compact = document.documentElement.classList.contains('mv-mobile');
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2));
        renderer.setClearColor(0x000000, 0);
        var scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0x06101a, 12, 30);
        var camera = new THREE.PerspectiveCamera(50, 2, 0.1, 80);
        camera.position.set(0, 0, 10);

        scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        var key = new THREE.DirectionalLight(0xfff1d0, 1.15);
        key.position.set(4, 6, 8);
        scene.add(key);
        var gold = new THREE.PointLight(0xf59e0b, 1.2, 40);
        gold.position.set(-7, 3, 5);
        scene.add(gold);
        var teal = new THREE.PointLight(0x10b981, 1.0, 40);
        teal.position.set(7, -3, 5);
        scene.add(teal);

        state = {
            renderer: renderer, scene: scene, camera: camera,
            items: buildItems(scene, compact),
            t0: performance.now(), last: performance.now(), dt: 0.016,
            raf: 0, halfW: 8, halfH: 4.6
        };
        resize();
        window.addEventListener('resize', resize);
        window.addEventListener('orientationchange', function () { setTimeout(resize, 150); });
        state.raf = requestAnimationFrame(frame);
    }

    function stop() {
        if (!state) return;
        cancelAnimationFrame(state.raf);
        window.removeEventListener('resize', resize);
        state.scene.traverse(function (o) {
            if (o.geometry) o.geometry.dispose();
            if (o.material) {
                var mats = Array.isArray(o.material) ? o.material : [o.material];
                mats.forEach(function (mt) {
                    if (mt.map) mt.map.dispose();
                    mt.dispose();
                });
            }
        });
        state.renderer.dispose();
        state = null;
    }

    window.MVIntro3D = { start: start, stop: stop };
})();
