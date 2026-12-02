/* ==========================================================================
   THREE.JS WEBGL PBR MINIATURE ARCHITECTURAL DIORAMA ENGINE
   Hand-crafted textured miniature Sóc Bom Bo dioramas matching the visual
   richness of the reference video's thatched village 3D models:
     1. 'gia-gao'     — X'tiêng stilt longhouse, mortar, animated pestles, bamboo torches, banana tree
     2. 'ruou-can'    — Bamboo stilt-house interior, 3 glazed lathe wine jars, curved bamboo straws, hearth
     3. 'cong-chieng' — Thatched festival pavilion, carved rack with 6 metallic bronze gongs, campfire
   Features: Procedural PBR textures, PCFSoftShadowMap, flickering firelight,
   smooth inertial Orbit drag + zoom, camera hotspot focus & live 3D pin projection.
   ========================================================================== */

(function () {
  // =========================================================================
  // PROCEDURAL CANVAS PBR TEXTURES (Zero network load, tactile detail)
  // =========================================================================
  const TEX_CACHE = {};

  function getCachedTexture(key, generator) {
    if (TEX_CACHE[key]) return TEX_CACHE[key];
    const tex = generator();
    TEX_CACHE[key] = tex;
    return tex;
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function texThatch() {
    return getCachedTexture('thatch', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#B8894B';
        ctx.fillRect(0, 0, w, h);
        // Overlapping straw layers
        for (let row = 0; row < 12; row++) {
          const y0 = (row / 12) * h;
          ctx.fillStyle = 'rgba(72, 46, 18, 0.28)';
          ctx.fillRect(0, y0, w, 4);
        }
        for (let i = 0; i < 950; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const len = 14 + Math.random() * 28;
          const shades = ['#D7AE6E', '#C59654', '#9C6D34', '#E2C083', '#7A5122'];
          ctx.strokeStyle = shades[i % shades.length];
          ctx.lineWidth = 1.2 + Math.random() * 1.4;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (Math.random() - 0.5) * 4, y + len);
          ctx.stroke();
        }
      }, 2, 2)
    );
  }

  function texBambooWeave() {
    return getCachedTexture('bamboo', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#A87C44';
        ctx.fillRect(0, 0, w, h);
        const step = 16;
        for (let y = 0; y < h; y += step) {
          for (let x = 0; x < w; x += step) {
            const alt = ((x / step) + (y / step)) % 2 === 0;
            ctx.fillStyle = alt ? '#C99E61' : '#8E6230';
            ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
            ctx.strokeStyle = 'rgba(52, 31, 12, 0.35)';
            ctx.strokeRect(x + 0.5, y + 0.5, step - 1, step - 1);
          }
        }
      }, 3, 2)
    );
  }

  function texWood() {
    return getCachedTexture('wood', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#6A3E20';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 120; i++) {
          const x = (i / 120) * w;
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(40, 20, 9, 0.35)' : 'rgba(148, 95, 52, 0.25)';
          ctx.lineWidth = 1 + Math.random() * 2.5;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.bezierCurveTo(x + 4, h * 0.33, x - 4, h * 0.66, x, h);
          ctx.stroke();
        }
      }, 1, 1)
    );
  }

  function texThoCam() {
    return getCachedTexture('thocam', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        // Authentic X'tiêng dark indigo/black, crimson red, white & gold diamond brocade
        ctx.fillStyle = '#1B1618';
        ctx.fillRect(0, 0, w, h);
        // Horizontal crimson bands
        const bands = [26, 98, 170, 224];
        bands.forEach((y) => {
          ctx.fillStyle = '#A81E24';
          ctx.fillRect(0, y, w, 24);
          ctx.fillStyle = '#F7EFE0';
          ctx.fillRect(0, y - 3, w, 2.5);
          ctx.fillRect(0, y + 24.5, w, 2.5);
          // White & gold diamond zig-zags inside red band
          for (let x = 8; x < w; x += 24) {
            ctx.fillStyle = '#F7EFE0';
            ctx.beginPath();
            ctx.moveTo(x, y + 4);
            ctx.lineTo(x + 8, y + 12);
            ctx.lineTo(x, y + 20);
            ctx.lineTo(x - 8, y + 12);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#D9A54C';
            ctx.beginPath();
            ctx.arc(x, y + 12, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }, 1, 1)
    );
  }

  function texBronze() {
    return getCachedTexture('bronze', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        const cx = w / 2;
        const cy = h / 2;
        const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, w / 2);
        grad.addColorStop(0, '#E8C26E');
        grad.addColorStop(0.38, '#C89238');
        grad.addColorStop(0.75, '#9A671F');
        grad.addColorStop(1, '#5D3B0E');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // Concentric hammered grooves
        for (let r = 14; r < w / 2; r += 9) {
          ctx.strokeStyle = r % 18 === 0 ? 'rgba(255, 240, 195, 0.22)' : 'rgba(55, 32, 8, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Subtle hammer dimples
        for (let i = 0; i < 220; i++) {
          const a = Math.random() * Math.PI * 2;
          const rr = Math.random() * (w * 0.46);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,235,180,0.12)' : 'rgba(45,24,5,0.12)';
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      })
    );
  }

  function texCeramic() {
    return getCachedTexture('ceramic', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#5E2B14');
        grad.addColorStop(0.35, '#8A4421');
        grad.addColorStop(0.7, '#6D3217');
        grad.addColorStop(1, '#431D0D');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // Decorative carved highland relief band
        ctx.fillStyle = '#C99548';
        ctx.fillRect(0, 78, w, 16);
        ctx.strokeStyle = '#3B180A';
        ctx.lineWidth = 2;
        for (let x = 0; x < w; x += 16) {
          ctx.beginPath();
          ctx.moveTo(x, 78);
          ctx.lineTo(x + 8, 94);
          ctx.lineTo(x + 16, 78);
          ctx.stroke();
        }
      })
    );
  }

  function texEarth() {
    return getCachedTexture('earth', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#C9AA83';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          const cols = ['#D7BA94', '#B59268', '#E2C8A5', '#9D7B54'];
          ctx.fillStyle = cols[i % cols.length];
          ctx.beginPath();
          ctx.arc(x, y, 1 + Math.random() * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }, 2, 2)
    );
  }

  // =========================================================================
  // SHARED ARCHITECTURAL BUILDERS (Earth Island, Banana Tree, Stilt House)
  // =========================================================================
  function buildEarthIsland(radius = 2.65) {
    const group = new THREE.Group();

    // Organic sculpted highland terrain mound
    const geo = new THREE.CylinderGeometry(radius, radius * 0.92, 0.34, 36, 3);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y > 0) {
        const d = Math.hypot(x, z);
        const ripple = Math.sin(x * 2.1) * Math.cos(z * 1.9) * 0.045;
        const edgeDip = Math.max(0, (d - radius * 0.72) * 0.14);
        pos.setY(i, y + ripple - edgeDip);
      }
    }
    geo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      map: texEarth(),
      roughness: 0.92,
      metalness: 0.02
    });
    const mound = new THREE.Mesh(geo, groundMat);
    mound.position.y = -0.18;
    mound.receiveShadow = true;
    mound.castShadow = true;
    group.add(mound);

    // Subtle warm-beige timber rim plinth underneath
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.95, radius * 0.98, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: 0x9c7852, roughness: 0.72 })
    );
    rim.position.y = -0.38;
    rim.receiveShadow = true;
    group.add(rim);

    // Scattered mossy highland pebbles
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6e645b, roughness: 0.9 });
    [
      [-1.95, -0.02, 0.85, 0.16],
      [-1.75, -0.04, 1.05, 0.1],
      [1.88, -0.02, -0.95, 0.15],
      [1.65, -0.04, 1.32, 0.12]
    ].forEach(([rx, ry, rz, rs]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rockMat);
      rock.position.set(rx, ry, rz);
      rock.scale.set(1.2, 0.65, 1.0);
      rock.rotation.set(rx, rz, 0.3);
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);
    });

    return group;
  }

  function buildBananaPlant(x, z, scale = 1) {
    const plant = new THREE.Group();
    plant.position.set(x, 0, z);
    plant.scale.setScalar(scale);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4b7433, roughness: 0.72 });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.92, 10), stemMat);
    stem.position.y = 0.45;
    stem.castShadow = true;
    plant.add(stem);

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x3f7b30,
      roughness: 0.55,
      side: THREE.DoubleSide
    });

    // 7 arching lush banana fronds
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 + 0.3;
      const frond = new THREE.Group();
      frond.position.y = 0.82 + (i % 2) * 0.08;
      frond.rotation.y = angle;

      const leafGeo = new THREE.PlaneGeometry(0.28, 0.92, 4, 8);
      const lp = leafGeo.attributes.position;
      for (let k = 0; k < lp.count; k++) {
        const ly = lp.getY(k) + 0.46; // 0 to 0.92
        const t = ly / 0.92;
        const widthTaper = Math.sin(t * Math.PI);
        lp.setX(k, lp.getX(k) * (0.25 + widthTaper * 0.9));
        // Arch outward & downward
        lp.setZ(k, Math.sin(t * Math.PI * 0.85) * 0.22 - t * t * 0.18);
      }
      leafGeo.computeVertexNormals();
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(0, 0.15, 0.42);
      leaf.rotation.x = -Math.PI * 0.34;
      leaf.castShadow = true;
      frond.add(leaf);
      plant.add(frond);
    }
    return plant;
  }

  function buildGrassCluster(x, z, count = 7) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const mat = new THREE.MeshStandardMaterial({ color: 0x4d7d34, roughness: 0.78 });
    for (let i = 0; i < count; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.24 + (i % 3) * 0.06, 4), mat);
      const a = (i / count) * Math.PI * 2;
      blade.position.set(Math.cos(a) * 0.09, 0.1, Math.sin(a) * 0.09);
      blade.rotation.z = (Math.random() - 0.5) * 0.45;
      blade.rotation.x = (Math.random() - 0.5) * 0.45;
      g.add(blade);
    }
    return g;
  }

  function buildStiltLonghouse() {
    const house = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.82 });
    const bambooMat = new THREE.MeshStandardMaterial({ map: texBambooWeave(), roughness: 0.86 });
    const thatchMat = new THREE.MeshStandardMaterial({
      map: texThatch(),
      bumpMap: texThatch(),
      bumpScale: 0.04,
      roughness: 0.95
    });

    // 8 hardwood stilt pillars
    const xs = [-1.25, -0.42, 0.42, 1.25];
    const zs = [-0.62, 0.52];
    xs.forEach((px) => {
      zs.forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.65, 8), woodMat);
        post.position.set(px, 0.3, pz);
        post.castShadow = true;
        post.receiveShadow = true;
        house.add(post);
      });
    });

    // Raised bamboo stilt floor deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.09, 1.48), woodMat);
    deck.position.set(0, 0.62, -0.02);
    deck.castShadow = true;
    deck.receiveShadow = true;
    house.add(deck);

    // Main woven bamboo cabin body (leaving open front porch)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.96, 0.96), bambooMat);
    cabin.position.set(0, 1.14, -0.22);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    house.add(cabin);

    // Warm lit interior doorway
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.06), woodMat);
    doorFrame.position.set(0, 1.04, 0.27);
    house.add(doorFrame);

    const doorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.62),
      new THREE.MeshBasicMaterial({ color: 0xffb65c })
    );
    doorGlow.position.set(0, 1.03, 0.305);
    house.add(doorGlow);

    // Front porch posts & railing
    [-1.25, 1.25].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.98, 8), woodMat);
      p.position.set(px, 1.12, 0.6);
      p.castShadow = true;
      house.add(p);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.05), woodMat);
    rail.position.set(-0.7, 1.02, 0.62);
    house.add(rail);

    // Draped X'tiêng thổ cẩm brocade cloth over porch railing!
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.44, 0.03),
      new THREE.MeshStandardMaterial({ map: texThoCam(), roughness: 0.85 })
    );
    cloth.position.set(-0.72, 0.85, 0.65);
    cloth.castShadow = true;
    house.add(cloth);

    // Notched wooden staircase leading to porch
    const stairGroup = new THREE.Group();
    stairGroup.position.set(0.62, 0.32, 0.92);
    stairGroup.rotation.x = -0.58;
    [-0.14, 0.14].forEach((sx) => {
      const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.86, 6), woodMat);
      railBar.position.x = sx;
      railBar.castShadow = true;
      stairGroup.add(railBar);
    });
    for (let s = 0; s < 5; s++) {
      const rung = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.035, 0.06), woodMat);
      rung.position.y = -0.32 + s * 0.16;
      stairGroup.add(rung);
    }
    house.add(stairGroup);

    // Steep layered thatched gable roof (signature miniature look!)
    const roofGroup = new THREE.Group();
    roofGroup.position.set(0, 1.56, -0.02);

    const roofLen = 3.18;
    const slopeW = 1.28;
    const pitch = 0.62;

    const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.12, slopeW), thatchMat);
    leftSlope.position.set(0, 0.38, -0.48);
    leftSlope.rotation.x = -pitch;
    leftSlope.castShadow = true;
    leftSlope.receiveShadow = true;
    roofGroup.add(leftSlope);

    const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.12, slopeW), thatchMat);
    rightSlope.position.set(0, 0.38, 0.48);
    rightSlope.rotation.x = pitch;
    rightSlope.castShadow = true;
    rightSlope.receiveShadow = true;
    roofGroup.add(rightSlope);

    // Thick woven thatch ridge cap
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, roofLen + 0.06, 10), thatchMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, 0.78, 0);
    ridge.castShadow = true;
    roofGroup.add(ridge);

    // Triangular gable end walls
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-0.92, 0);
    gableShape.lineTo(0.92, 0);
    gableShape.lineTo(0, 0.74);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    const gableMat = new THREE.MeshStandardMaterial({
      map: texBambooWeave(),
      roughness: 0.88,
      side: THREE.DoubleSide
    });
    [-1.24, 1.24].forEach((gx) => {
      const g = new THREE.Mesh(gableGeo, gableMat);
      g.position.set(gx, 0.04, 0);
      g.rotation.y = Math.PI / 2;
      roofGroup.add(g);
    });

    house.add(roofGroup);
    return house;
  }

  function buildFireFlame(scale = 1) {
    const fire = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.ConeGeometry(0.13 * scale, 0.36 * scale, 8),
      new THREE.MeshBasicMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.85 })
    );
    outer.position.y = 0.16 * scale;
    const inner = new THREE.Mesh(
      new THREE.ConeGeometry(0.075 * scale, 0.24 * scale, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95 })
    );
    inner.position.y = 0.12 * scale;
    fire.add(outer, inner);
    return fire;
  }

  // =========================================================================
  // THREE.JS DIORAMA CONTROLLER CLASS
  // =========================================================================
  class Diorama3D {
    constructor(canvas, type, hotspots, onHotspotProject) {
      this.canvas = canvas;
      this.type = type;
      this.hotspots = hotspots || [];
      this.onHotspotProject = onHotspotProject;
      this.destroyed = false;
      this.time = 0;

      // Inertial orbit state
      this.rotY = -0.45;
      this.rotX = 0.36;
      this.targetRotY = -0.45;
      this.targetRotX = 0.36;
      this.zoom = 1.0;
      this.targetZoom = 1.0;
      this.autoRotate = true;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;

      this.animRefs = {};
      this._initThree();
      this._buildModel();
      this._bindEvents();
      this._loop();
    }

    _initThree() {
      const parent = this.canvas.parentElement;
      const w = Math.max(300, parent.clientWidth);
      const h = Math.max(260, parent.clientHeight);
      this.w = w;
      this.h = h;

      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.24;
      this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.scene = new THREE.Scene();

      this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 40);
      this.camera.position.set(0, 2.3, 6.2);
      this.camera.lookAt(0, 0.55, 0);

      // Light warm ivory-skin sunlit lighting rig
      const hemi = new THREE.HemisphereLight(0xfffaf4, 0xf8ebdc, 1.2);
      this.scene.add(hemi);

      const key = new THREE.DirectionalLight(0xffe8c2, 1.35);
      key.position.set(4.5, 7.2, 4.8);
      key.castShadow = true;
      key.shadow.mapSize.width = 1024;
      key.shadow.mapSize.height = 1024;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 18;
      key.shadow.camera.left = -4;
      key.shadow.camera.right = 4;
      key.shadow.camera.top = 4;
      key.shadow.camera.bottom = -4;
      key.shadow.bias = -0.0008;
      this.scene.add(key);

      const rim = new THREE.DirectionalLight(0xffb56b, 0.55);
      rim.position.set(-4.5, 3.8, -4.2);
      this.scene.add(rim);

      this.fireLight = new THREE.PointLight(0xff8c2e, 1.4, 7.5, 1.8);
      this.fireLight.position.set(0.2, 1.0, 1.0);
      this.scene.add(this.fireLight);

      this.pivot = new THREE.Group();
      this.scene.add(this.pivot);
    }

    _buildModel() {
      const island = buildEarthIsland(2.6);
      this.pivot.add(island);

      if (this.type === 'gia-gao') this._populateGiaGao();
      else if (this.type === 'ruou-can') this._populateRuouCan();
      else this._populateCongChieng();
    }

    // -----------------------------------------------------------------------
    // MODEL 1: GIÃ GẠO CHÀY TAY SÓC BOM BO
    // -----------------------------------------------------------------------
    _populateGiaGao() {
      // Stilt longhouse in back
      const house = buildStiltLonghouse();
      house.position.set(0, 0, -0.78);
      house.scale.setScalar(0.86);
      this.pivot.add(house);

      // Lush tropical banana tree & grass tufts
      this.pivot.add(buildBananaPlant(-1.72, -0.25, 0.98));
      this.pivot.add(buildGrassCluster(1.65, -0.45, 8));
      this.pivot.add(buildGrassCluster(-1.4, 1.25, 6));

      const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.76 });

      // Carved hourglass wooden mortar (LatheGeometry)
      const mortarPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.36, 0.0),
        new THREE.Vector2(0.33, 0.16),
        new THREE.Vector2(0.22, 0.3),
        new THREE.Vector2(0.32, 0.54),
        new THREE.Vector2(0.38, 0.72),
        new THREE.Vector2(0.31, 0.72),
        new THREE.Vector2(0.24, 0.44),
        new THREE.Vector2(0.0, 0.36)
      ];
      const mortar = new THREE.Mesh(new THREE.LatheGeometry(mortarPts, 28), woodMat);
      mortar.position.set(0, 0, 0.82);
      mortar.castShadow = true;
      mortar.receiveShadow = true;
      this.pivot.add(mortar);

      // Ivory upland rice mound inside mortar
      const riceMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd4, roughness: 0.92 });
      const riceDome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), riceMat);
      riceDome.scale.set(1, 0.38, 1);
      riceDome.position.set(0, 0.68, 0.82);
      this.pivot.add(riceDome);

      // Two tapered wooden pestles (Chày tay) with waisted grips — animated!
      const pestlePts = [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.055, 0.04),
        new THREE.Vector2(0.052, 0.38),
        new THREE.Vector2(0.032, 0.68),
        new THREE.Vector2(0.052, 0.98),
        new THREE.Vector2(0.055, 1.28),
        new THREE.Vector2(0.01, 1.32)
      ];
      const pestleGeo = new THREE.LatheGeometry(pestlePts, 16);
      const p1 = new THREE.Mesh(pestleGeo, woodMat);
      p1.position.set(-0.09, 0.62, 0.82);
      p1.rotation.z = 0.24;
      p1.castShadow = true;

      const p2 = new THREE.Mesh(pestleGeo, woodMat);
      p2.position.set(0.09, 0.62, 0.82);
      p2.rotation.z = -0.24;
      p2.castShadow = true;

      this.pivot.add(p1, p2);
      this.animRefs.pestle1 = p1;
      this.animRefs.pestle2 = p2;

      // Woven bamboo winnowing tray (Nia tre) with rice pile on front-right
      const basketMat = new THREE.MeshStandardMaterial({ map: texBambooWeave(), roughness: 0.85 });
      const nia = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 0.1, 24), basketMat);
      nia.position.set(1.02, 0.06, 1.15);
      nia.castShadow = true;
      nia.receiveShadow = true;
      this.pivot.add(nia);

      const niaRice = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.16, 18), riceMat);
      niaRice.position.set(1.02, 0.17, 1.15);
      this.pivot.add(niaRice);

      // Two tall bamboo torches (Đuốc lồ ô) lighting the courtyard
      const bambooPoleMat = new THREE.MeshStandardMaterial({ color: 0x9b7e42, roughness: 0.78 });
      const flames = [];
      [
        [-1.08, 0.72],
        [1.15, 0.28]
      ].forEach(([tx, tz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.38, 8), bambooPoleMat);
        pole.position.set(tx, 0.68, tz);
        pole.castShadow = true;
        this.pivot.add(pole);

        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.04, 0.22, 8), bambooPoleMat);
        cup.position.set(tx, 1.38, tz);
        this.pivot.add(cup);

        const fl = buildFireFlame(0.85);
        fl.position.set(tx, 1.46, tz);
        this.pivot.add(fl);
        flames.push(fl);
      });
      this.animRefs.flames = flames;
      this.fireLight.position.set(-0.9, 1.55, 0.85);

      // Map hotspot 3D coordinates to match actual meshes!
      this.hotspotCoords = {
        'coi-go': new THREE.Vector3(0, 0.45, 0.82),
        'chay-tay': new THREE.Vector3(0.32, 1.42, 0.82),
        'duoc-lo-o': new THREE.Vector3(-1.08, 1.52, 0.72),
        'nia-say': new THREE.Vector3(1.02, 0.28, 1.15)
      };
    }

    // -----------------------------------------------------------------------
    // MODEL 2: RƯỢU CẦN X'TIÊNG (Đ'RẮP S'LUNG)
    // -----------------------------------------------------------------------
    _populateRuouCan() {
      // Back stilt-house pavilion wall & thatched eaves
      const house = buildStiltLonghouse();
      house.position.set(0, 0, -1.02);
      house.scale.setScalar(0.82);
      this.pivot.add(house);

      this.pivot.add(buildBananaPlant(1.75, -0.35, 0.92));
      this.pivot.add(buildGrassCluster(-1.7, 0.4, 7));

      // Circular woven rattan mat in foreground
      const matMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1.18, 1.2, 0.04, 32),
        new THREE.MeshStandardMaterial({ map: texBambooWeave(), roughness: 0.88 })
      );
      matMesh.position.set(0, 0.02, 0.72);
      matMesh.receiveShadow = true;
      this.pivot.add(matMesh);

      // Lathe ceramic wine jar geometry
      const jarPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.24, 0.0),
        new THREE.Vector2(0.36, 0.24),
        new THREE.Vector2(0.42, 0.56),
        new THREE.Vector2(0.36, 0.84),
        new THREE.Vector2(0.22, 1.0),
        new THREE.Vector2(0.26, 1.12),
        new THREE.Vector2(0.21, 1.12),
        new THREE.Vector2(0.18, 0.98)
      ];
      const jarGeo = new THREE.LatheGeometry(jarPts, 28);
      const ceramicMat = new THREE.MeshStandardMaterial({
        map: texCeramic(),
        roughness: 0.24,
        metalness: 0.08
      });

      // Main centerpiece jar + 2 companion antique jars
      const mainJar = new THREE.Mesh(jarGeo, ceramicMat);
      mainJar.position.set(0, 0.04, 0.72);
      mainJar.castShadow = true;
      mainJar.receiveShadow = true;
      this.pivot.add(mainJar);

      const jar2 = new THREE.Mesh(jarGeo, ceramicMat);
      jar2.position.set(-0.78, 0.04, 0.34);
      jar2.scale.setScalar(0.76);
      jar2.castShadow = true;
      this.pivot.add(jar2);

      const jar3 = new THREE.Mesh(jarGeo, ceramicMat);
      jar3.position.set(0.76, 0.04, 0.32);
      jar3.scale.setScalar(0.68);
      jar3.castShadow = true;
      this.pivot.add(jar3);

      // Fresh green banana leaves crowning the main jar rim
      const leafMat = new THREE.MeshStandardMaterial({
        color: 0x3b7a2c,
        roughness: 0.58,
        side: THREE.DoubleSide
      });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.18, 6), leafMat);
        leaf.position.set(Math.cos(a) * 0.17, 1.14, 0.72 + Math.sin(a) * 0.17);
        leaf.rotation.x = -Math.PI / 2 + 0.35;
        leaf.rotation.z = a;
        this.pivot.add(leaf);
      }

      // Three graceful curved bamboo drinking straws (TubeGeometry along 3D spline)
      const strawMat = new THREE.MeshStandardMaterial({ color: 0xdec07a, roughness: 0.52 });
      [
        [
          new THREE.Vector3(0.03, 1.05, 0.72),
          new THREE.Vector3(0.24, 1.54, 0.82),
          new THREE.Vector3(0.68, 1.72, 0.94),
          new THREE.Vector3(1.08, 1.48, 1.04)
        ],
        [
          new THREE.Vector3(-0.04, 1.05, 0.7),
          new THREE.Vector3(-0.28, 1.56, 0.84),
          new THREE.Vector3(-0.74, 1.68, 0.96),
          new THREE.Vector3(-1.08, 1.42, 1.05)
        ],
        [
          new THREE.Vector3(0.0, 1.05, 0.68),
          new THREE.Vector3(0.08, 1.58, 0.45),
          new THREE.Vector3(0.24, 1.76, 0.18),
          new THREE.Vector3(0.45, 1.56, -0.02)
        ]
      ].forEach((pts) => {
        const curve = new THREE.CatmullRomCurve3(pts);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.02, 8, false), strawMat);
        tube.castShadow = true;
        this.pivot.add(tube);
      });

      // Bamboo water scoop (Cang) on left foreground
      const cang = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.09, 0.28, 12),
        new THREE.MeshStandardMaterial({ color: 0xc89a50, roughness: 0.6 })
      );
      cang.position.set(-0.78, 0.18, 1.18);
      cang.castShadow = true;
      this.pivot.add(cang);

      // Glowing stone hearth beside mat on right foreground
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x564e48, roughness: 0.9 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), stoneMat);
        st.position.set(1.12 + Math.cos(a) * 0.24, 0.06, 1.18 + Math.sin(a) * 0.24);
        this.pivot.add(st);
      }
      const fl = buildFireFlame(0.92);
      fl.position.set(1.12, 0.06, 1.18);
      this.pivot.add(fl);
      this.animRefs.flames = [fl];
      this.fireLight.position.set(1.12, 0.45, 1.18);

      this.hotspotCoords = {
        'che-gom': new THREE.Vector3(0, 0.62, 0.72),
        'can-truc': new THREE.Vector3(0.72, 1.68, 0.94),
        'la-bit': new THREE.Vector3(0, 1.16, 0.72),
        'ca-dong': new THREE.Vector3(-0.78, 0.28, 1.18)
      };
    }

    // -----------------------------------------------------------------------
    // MODEL 3: CỒNG CHIÊNG X'TIÊNG (BỘ 6 CHIÊNG BẰNG)
    // -----------------------------------------------------------------------
    _populateCongChieng() {
      const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.78 });
      const thatchMat = new THREE.MeshStandardMaterial({
        map: texThatch(),
        bumpMap: texThatch(),
        bumpScale: 0.04,
        roughness: 0.94
      });

      // Festival tropical plants
      this.pivot.add(buildBananaPlant(-1.85, -0.55, 0.96));
      this.pivot.add(buildBananaPlant(1.88, -0.62, 0.82));
      this.pivot.add(buildGrassCluster(-1.5, 1.15, 7));
      this.pivot.add(buildGrassCluster(1.5, 1.1, 7));

      // Open-air thatched gong pavilion roof (inspired by Khu bảo tồn Sóc Bom Bo!)
      const pav = new THREE.Group();
      pav.position.set(0, 0, -0.22);
      [
        [-1.65, -0.55],
        [1.65, -0.55],
        [-1.65, 0.55],
        [1.65, 0.55]
      ].forEach(([px, pz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 1.88, 10), woodMat);
        col.position.set(px, 0.94, pz);
        col.castShadow = true;
        pav.add(col);
      });

      // Thatched pitched pavilion roof
      const rSlope1 = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.12, 1.18), thatchMat);
      rSlope1.position.set(0, 2.08, -0.45);
      rSlope1.rotation.x = -0.52;
      rSlope1.castShadow = true;
      pav.add(rSlope1);

      const rSlope2 = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.12, 1.18), thatchMat);
      rSlope2.position.set(0, 2.08, 0.45);
      rSlope2.rotation.x = 0.52;
      rSlope2.castShadow = true;
      pav.add(rSlope2);

      const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.92, 10), thatchMat);
      ridge.rotation.z = Math.PI / 2;
      ridge.position.set(0, 2.38, 0);
      pav.add(ridge);

      // Gong suspension crossbar
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.35, 10), woodMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.62, 0);
      bar.castShadow = true;
      pav.add(bar);

      // Draped X'tiêng thổ cẩm sash on right post
      const sash = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.05, 0.04),
        new THREE.MeshStandardMaterial({ map: texThoCam(), roughness: 0.85 })
      );
      sash.position.set(1.65, 0.88, 0.62);
      sash.castShadow = true;
      pav.add(sash);

      // 6 Graduated Hammered Flat Bronze Gongs (PBR metallic specular!)
      const bronzeMat = new THREE.MeshStandardMaterial({
        map: texBronze(),
        metalness: 0.78,
        roughness: 0.28
      });
      const cordMat = new THREE.MeshStandardMaterial({ color: 0xd9b168, roughness: 0.8 });

      const xs = [-1.22, -0.72, -0.24, 0.22, 0.66, 1.08];
      const radii = [0.27, 0.245, 0.22, 0.195, 0.175, 0.155];
      const gongs = [];

      xs.forEach((gx, idx) => {
        const r = radii[idx];
        const hanger = new THREE.Group();
        hanger.position.set(gx, 1.62, 0);

        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.62 - r, 6), cordMat);
        cord.position.y = -(0.62 - r) / 2;
        hanger.add(cord);

        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 28), bronzeMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.y = -0.62;
        disc.castShadow = true;
        disc.receiveShadow = true;
        hanger.add(disc);

        // Raised outer bevel rim on flat gong
        const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.022, 8, 28), bronzeMat);
        rim.position.set(0, -0.62, 0.015);
        hanger.add(rim);

        pav.add(hanger);
        gongs.push(hanger);
      });

      this.pivot.add(pav);
      this.animRefs.gongs = gongs;

      // Central festival campfire in foreground casting warm shimmer on the bronze!
      const logMat = new THREE.MeshStandardMaterial({ color: 0x3b2113, roughness: 0.92 });
      for (let i = 0; i < 4; i++) {
        const log = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.68, 7), logMat);
        log.position.set(0, 0.05, 1.18);
        log.rotation.z = Math.PI / 2;
        log.rotation.y = (i / 4) * Math.PI;
        this.pivot.add(log);
      }
      const fl = buildFireFlame(1.18);
      fl.position.set(0, 0.06, 1.18);
      this.pivot.add(fl);
      this.animRefs.flames = [fl];
      this.fireLight.position.set(0, 0.55, 1.18);

      this.hotspotCoords = {
        'chieng-me': new THREE.Vector3(-1.22, 1.0, -0.22),
        'bo-sau-chiec': new THREE.Vector3(0.0, 1.0, -0.22),
        'gia-treo': new THREE.Vector3(0.0, 1.68, -0.22),
        'tho-cam': new THREE.Vector3(1.65, 0.88, 0.42)
      };
    }

    _bindEvents() {
      this._onResize = () => {
        if (!this.canvas.parentElement) return;
        const w = Math.max(280, this.canvas.parentElement.clientWidth);
        const h = Math.max(240, this.canvas.parentElement.clientHeight);
        this.w = w;
        this.h = h;
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      };
      window.addEventListener('resize', this._onResize);

      const onDown = (x, y) => {
        this.dragging = true;
        this.autoRotate = false;
        this.lastX = x;
        this.lastY = y;
      };
      const onMove = (x, y) => {
        if (!this.dragging) return;
        const dx = x - this.lastX;
        const dy = y - this.lastY;
        this.targetRotY += dx * 0.011;
        this.targetRotX = Math.max(0.05, Math.min(0.82, this.targetRotX + dy * 0.008));
        this.lastX = x;
        this.lastY = y;
      };
      const onUp = () => {
        this.dragging = false;
      };

      this._mouseMove = (e) => onMove(e.clientX, e.clientY);
      this._mouseUp = onUp;

      this.canvas.addEventListener('mousedown', (e) => onDown(e.clientX, e.clientY));
      window.addEventListener('mousemove', this._mouseMove);
      window.addEventListener('mouseup', this._mouseUp);

      this.canvas.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
        },
        { passive: true }
      );
      this.canvas.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
        },
        { passive: true }
      );
      this.canvas.addEventListener('touchend', onUp);

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          this.targetZoom = Math.max(0.72, Math.min(1.45, this.targetZoom + e.deltaY * 0.0008));
        },
        { passive: false }
      );
    }

    resetView() {
      this.targetRotY = -0.45;
      this.targetRotX = 0.36;
      this.targetZoom = 1.0;
      this.autoRotate = true;
    }

    focusHotspot(id) {
      const vec = this.hotspotCoords && this.hotspotCoords[id];
      if (!vec) return;
      this.autoRotate = false;
      // Gently turn model slightly toward selected hotspot
      this.targetRotY = Math.atan2(-vec.x, Math.max(0.8, vec.z + 1.5)) * 0.75;
    }

    triggerGongShake(idx) {
      if (this.animRefs.gongs && this.animRefs.gongs[idx]) {
        this.animRefs.gongs[idx].userData.impulse = 0.24;
      }
    }

    destroy() {
      this.destroyed = true;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener('resize', this._onResize);
      window.removeEventListener('mousemove', this._mouseMove);
      window.removeEventListener('mouseup', this._mouseUp);
      if (this.renderer) {
        this.renderer.dispose();
      }
    }

    _loop() {
      if (this.destroyed) return;
      this.time += 0.016;

      if (this.autoRotate && !this.dragging) {
        this.targetRotY += 0.0042;
      }

      // Smooth inertial damping
      this.rotY += (this.targetRotY - this.rotY) * 0.1;
      this.rotX += (this.targetRotX - this.rotX) * 0.1;
      this.zoom += (this.targetZoom - this.zoom) * 0.1;

      this.pivot.rotation.y = this.rotY;
      const dist = 6.2 * this.zoom;
      this.camera.position.set(0, 0.75 + Math.sin(this.rotX) * dist * 0.85, Math.cos(this.rotX) * dist);
      this.camera.lookAt(0, 0.62, 0);

      // Animate cultural details
      if (this.animRefs.pestle1 && this.animRefs.pestle2) {
        const l1 = Math.max(0, Math.sin(this.time * 3.6)) * 0.28;
        const l2 = Math.max(0, Math.sin(this.time * 3.6 + Math.PI)) * 0.28;
        this.animRefs.pestle1.position.y = 0.62 + l1;
        this.animRefs.pestle2.position.y = 0.62 + l2;
      }

      if (this.animRefs.gongs) {
        this.animRefs.gongs.forEach((g, idx) => {
          let imp = g.userData.impulse || 0;
          g.rotation.x = Math.sin(this.time * 1.9 + idx * 0.7) * 0.035 + Math.sin(this.time * 24) * imp;
          if (imp > 0.002) g.userData.impulse = imp * 0.92;
        });
      }

      if (this.animRefs.flames) {
        this.animRefs.flames.forEach((fl, idx) => {
          const s = 0.9 + Math.sin(this.time * 12 + idx * 2) * 0.14;
          fl.scale.set(1, s, 1);
          fl.rotation.y = this.time * 2 + idx;
        });
      }

      // Warm campfire flicker
      this.fireLight.intensity = 1.35 + Math.sin(this.time * 10.5) * 0.25 + Math.cos(this.time * 17) * 0.12;

      this.renderer.render(this.scene, this.camera);

      // Project 3D hotspot anchors into 2D screen coordinates
      if (this.onHotspotProject && this.hotspotCoords && this.hotspots.length) {
        this.pivot.updateMatrixWorld();
        const mapped = this.hotspots.map((h) => {
          const local = this.hotspotCoords[h.id] || new THREE.Vector3(0, 0.5, 0);
          const world = local.clone().applyMatrix4(this.pivot.matrixWorld);
          world.project(this.camera);
          return {
            id: h.id,
            x: (world.x * 0.5 + 0.5) * this.w,
            y: (-world.y * 0.5 + 0.5) * this.h,
            z: world.z
          };
        });
        this.onHotspotProject(mapped);
      }

      this.rafId = requestAnimationFrame(() => this._loop());
    }
  }

  window.Diorama3D = Diorama3D;
})();
