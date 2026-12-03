/* ==========================================================================
   THREE.JS WEBGL PBR MINIATURE ARCHITECTURAL DIORAMA ENGINE
   Hand-crafted textured miniature Sóc Bom Bo dioramas matching the visual
   richness of the reference video's thatched village 3D models:
     1. 'gia-gao'     — X'tiêng ground-level longhouse, mortar, animated pestles, bamboo torches
     2. 'ruou-can'    — Ground-level longhouse yard, 3 glazed lathe wine jars, curved bamboo straws, hearth
     3. 'cong-chieng' — Thatched festival pavilion, carved rack with 6 metallic bronze gongs, campfire
     4. 'nha-dai'     — Traditional X'tiêng Bù Lơ ground-level longhouse (no stilts), low sweeping thatched roof, central triangular gabled entrance, courtyard folk statues & shade trees
     5. 'dan-gui'     — X'tiêng bamboo basketry ("Tanh"): patterned Sah back-basket, half-woven gùi with fanning fresh lồ ô ribs, Khiêu belly-basket, green lồ ô culms & xà gạc knife
     6. 'det-tho-cam' — X'tiêng backstrap loom brocade weaving: waist-belted & foot-tensioned loom, animated shuttle & beater, hanging fringed brocade rack, natural dye yarn basket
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

  function texLawnGrass() {
    return getCachedTexture('lawngrass', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#5E8A38';
        ctx.fillRect(0, 0, w, h);
        const shades = ['#6E9E42', '#4D772B', '#7CB04B', '#88B856', '#446B24'];
        for (let i = 0; i < 1400; i++) {
          const x = Math.random() * w;
          const y = Math.random() * h;
          ctx.strokeStyle = shades[i % shades.length];
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + (Math.random() - 0.5) * 3, y - (4 + Math.random() * 7));
          ctx.stroke();
        }
      }, 3, 3)
    );
  }

  function texGuiPattern() {
    return getCachedTexture('guipattern', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        // Warm smoked golden lồ ô bamboo twill background
        ctx.fillStyle = '#CFA35E';
        ctx.fillRect(0, 0, w, h);

        const cell = 8;
        for (let y = 0; y < h; y += cell) {
          for (let x = 0; x < w; x += cell) {
            const diag = ((x / cell) + (y / cell)) % 3;
            ctx.fillStyle = diag === 0 ? '#E2BD7C' : diag === 1 ? '#C6954C' : '#AD7D39';
            ctx.fillRect(x, y, cell - 1, cell - 1);
          }
        }

        // Authentic X'tiêng black & forest-crimson geometric diamond bands (natural bark/mud dye)
        [44, 174].forEach((bandY) => {
          ctx.fillStyle = '#1D1716';
          ctx.fillRect(0, bandY, w, 30);
          ctx.fillStyle = '#9E1B24';
          ctx.fillRect(0, bandY + 4, w, 4);
          ctx.fillRect(0, bandY + 22, w, 4);

          for (let x = 8; x < w; x += 16) {
            ctx.fillStyle = '#F5E9D3';
            ctx.beginPath();
            ctx.moveTo(x, bandY + 9);
            ctx.lineTo(x + 6, bandY + 15);
            ctx.lineTo(x, bandY + 21);
            ctx.lineTo(x - 6, bandY + 15);
            ctx.closePath();
            ctx.fill();
          }
        });
      }, 2, 1)
    );
  }

  function texThoCamRich() {
    return getCachedTexture('thocamrich', () =>
      makeCanvasTex(256, 256, (ctx, w, h) => {
        // Rich X'tiêng brocade palette: deep indigo-black, forest emerald green, crimson, white & gold
        ctx.fillStyle = '#171416';
        ctx.fillRect(0, 0, w, h);

        // Emerald green central field + crimson & gold framing stripes
        ctx.fillStyle = '#1C7C42';
        ctx.fillRect(0, 56, w, 144);

        [22, 212].forEach((y) => {
          ctx.fillStyle = '#B21D26';
          ctx.fillRect(0, y, w, 24);
          ctx.fillStyle = '#F7EFE0';
          ctx.fillRect(0, y - 3, w, 2.5);
          ctx.fillRect(0, y + 24.5, w, 2.5);
          ctx.fillStyle = '#E0A83E';
          ctx.fillRect(0, y + 10, w, 4);
        });

        // White/gold geometric diamond meanders across emerald center
        [80, 128, 176].forEach((cy, rowIdx) => {
          const bandCol = rowIdx === 1 ? '#B21D26' : '#13572E';
          ctx.fillStyle = bandCol;
          ctx.fillRect(0, cy - 16, w, 32);
          for (let x = 12; x < w; x += 24) {
            ctx.strokeStyle = '#F8F0DF';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(x, cy - 11);
            ctx.lineTo(x + 9, cy);
            ctx.lineTo(x, cy + 11);
            ctx.lineTo(x - 9, cy);
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = rowIdx === 1 ? '#E5B24C' : '#D9343E';
            ctx.beginPath();
            ctx.arc(x, cy, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }, 1, 1)
    );
  }

  // =========================================================================
  // SHARED ARCHITECTURAL BUILDERS (Earth Island, Shade Trees, Ground Longhouse)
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

  // Authentic X'tiêng Bù Lơ Ground-Level Longhouse (Nhà dài trệt sát mặt đất, KHÔNG có chân sàn)
  function buildXtiengGroundLonghouse(opts = {}) {
    const compact = Boolean(opts.compact);
    const house = new THREE.Group();

    const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.82 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3f2412, roughness: 0.88 });
    const bambooMat = new THREE.MeshStandardMaterial({ map: texBambooWeave(), roughness: 0.86 });
    const thatchMat = new THREE.MeshStandardMaterial({
      map: texThatch(),
      bumpMap: texThatch(),
      bumpScale: 0.045,
      roughness: 0.95
    });
    const lateriteMat = new THREE.MeshStandardMaterial({ color: 0x7c482b, roughness: 0.94 });

    const wallLen = compact ? 2.75 : 3.68;
    const roofLen = compact ? 3.12 : 4.08;
    const halfWallZ = compact ? 0.62 : 0.74;
    const eaveZ = compact ? 1.08 : 1.32;
    const eaveY = 0.2;
    const ridgeY = compact ? 1.38 : 1.56;

    // 1. Low compacted red-basalt earthen foundation pad flush with the ground (NO stilts!)
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(wallLen + 0.24, 0.08, eaveZ * 1.72),
      lateriteMat
    );
    plinth.position.set(0, 0.04, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    house.add(plinth);

    // 2. Low ground-level woven bamboo & timber walls tucked deep beneath overhanging eaves
    const wallH = compact ? 0.62 : 0.72;
    const doorW = compact ? 0.54 : 0.66;
    const sideSegW = (wallLen - doorW) / 2;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(wallLen, wallH, 0.07), bambooMat);
    backWall.position.set(0, 0.06 + wallH / 2, -halfWallZ);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    house.add(backWall);

    [-1, 1].forEach((dir) => {
      const frontSeg = new THREE.Mesh(new THREE.BoxGeometry(sideSegW, wallH, 0.07), bambooMat);
      frontSeg.position.set(dir * (doorW / 2 + sideSegW / 2), 0.06 + wallH / 2, halfWallZ);
      frontSeg.castShadow = true;
      frontSeg.receiveShadow = true;
      house.add(frontSeg);
    });

    // Dark recessed interior chamber & warm hearth glow directly at ground level
    const interiorBox = new THREE.Mesh(
      new THREE.BoxGeometry(doorW + 0.3, wallH - 0.04, 0.45),
      new THREE.MeshBasicMaterial({ color: 0x221108 })
    );
    interiorBox.position.set(0, 0.06 + (wallH - 0.04) / 2, halfWallZ - 0.24);
    house.add(interiorBox);

    const hearthGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(doorW * 0.86, wallH * 0.78),
      new THREE.MeshBasicMaterial({ color: 0xffa94d, transparent: true, opacity: 0.72 })
    );
    hearthGlow.position.set(0, 0.08 + wallH * 0.39, halfWallZ - 0.03);
    house.add(hearthGlow);

    // Ground-level hardwood doorframe (zero steps, flush with earth)
    [-doorW / 2, doorW / 2].forEach((dx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.065, wallH + 0.06, 0.09), darkWoodMat);
      jamb.position.set(dx, 0.06 + (wallH + 0.06) / 2, halfWallZ + 0.01);
      jamb.castShadow = true;
      house.add(jamb);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.16, 0.07, 0.1), darkWoodMat);
    lintel.position.set(0, 0.08 + wallH + 0.03, halfWallZ + 0.01);
    house.add(lintel);

    // 3. Woven bamboo gable end walls (vách phên nứa mắt cáo ở hai đầu hồi)
    const gableShape = new THREE.Shape();
    const gHalf = eaveZ * 0.86;
    gableShape.moveTo(-gHalf, 0.06);
    gableShape.lineTo(gHalf, 0.06);
    gableShape.lineTo(gHalf, eaveY + 0.16);
    gableShape.lineTo(0, ridgeY - 0.05);
    gableShape.lineTo(-gHalf, eaveY + 0.16);
    gableShape.closePath();

    const gableGeo = new THREE.ShapeGeometry(gableShape);
    const gableMat = new THREE.MeshStandardMaterial({
      map: texBambooWeave(),
      roughness: 0.88,
      side: THREE.DoubleSide
    });
    [-wallLen / 2, wallLen / 2].forEach((gx) => {
      const gMesh = new THREE.Mesh(gableGeo, gableMat);
      gMesh.position.set(gx, 0, 0);
      gMesh.rotation.y = Math.PI / 2;
      gMesh.castShadow = true;
      gMesh.receiveShadow = true;
      house.add(gMesh);

      // Vertical hardwood end posts flush with ground
      [-gHalf * 0.55, 0, gHalf * 0.55].forEach((gz) => {
        const pH = gz === 0 ? ridgeY - 0.12 : wallH;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, pH, 0.05), darkWoodMat);
        post.position.set(gx, 0.06 + pH / 2, gz);
        house.add(post);
      });
    });

    // 4. Deep sweeping thatched roof sloping almost all the way down to the ground!
    const dy = ridgeY - eaveY;
    const dz = eaveZ;
    const slopeAngle = Math.atan2(dy, dz);
    const slopeSpan = Math.hypot(dy, dz) + 0.14;

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.11, slopeSpan), thatchMat);
    backSlope.position.set(0, (ridgeY + eaveY) / 2, -dz / 2);
    backSlope.rotation.x = -slopeAngle;
    backSlope.castShadow = true;
    backSlope.receiveShadow = true;
    house.add(backSlope);

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.11, slopeSpan), thatchMat);
    frontSlope.position.set(0, (ridgeY + eaveY) / 2, dz / 2);
    frontSlope.rotation.x = slopeAngle;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;
    house.add(frontSlope);

    // Horizontal bamboo tie-poles across the thatch slopes (nẹp tre dằn mái)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x9b7640, roughness: 0.8 });
    [0.32, 0.65].forEach((t) => {
      const py = eaveY + dy * t + 0.065;
      const pz = dz * (1 - t);
      [-1, 1].forEach((side) => {
        const batten = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, roofLen + 0.02, 6), poleMat);
        batten.rotation.z = Math.PI / 2;
        batten.position.set(0, py, side * pz);
        house.add(batten);
      });
    });

    // Thick woven ridge cap + traditional crossed bamboo ridgehorns
    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, roofLen + 0.08, 10), thatchMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.set(0, ridgeY + 0.03, 0);
    ridge.castShadow = true;
    house.add(ridge);

    if (!compact) {
      [-1.75, -0.88, 0, 0.88, 1.75].forEach((rx) => {
        [-1, 1].forEach((side) => {
          const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.32, 5), poleMat);
          horn.position.set(rx, ridgeY + 0.1, side * 0.05);
          horn.rotation.x = side * 0.62;
          house.add(horn);
        });
      });
    }

    // 5. Signature Central Triangular Gabled Entrance Porch (Vòm cửa chữ A chính giữa mái trước!)
    const dormerGroup = new THREE.Group();
    const dormerHalfW = compact ? 0.56 : 0.78;
    const dormerApexY = compact ? 0.96 : 1.12;
    const dormerFrontZ = eaveZ + (compact ? 0.08 : 0.14);
    const dormerDepth = compact ? 0.58 : 0.76;
    const wingSpan = Math.hypot(dormerHalfW, dormerApexY - eaveY) + 0.08;
    const wingRoll = Math.atan2(dormerApexY - eaveY, dormerHalfW);

    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(wingSpan, 0.095, dormerDepth), thatchMat);
      wing.position.set(
        side * (dormerHalfW * 0.48),
        (dormerApexY + eaveY) / 2 + 0.03,
        dormerFrontZ - dormerDepth * 0.44
      );
      wing.rotation.z = -side * wingRoll;
      wing.rotation.x = 0.12;
      wing.castShadow = true;
      wing.receiveShadow = true;
      dormerGroup.add(wing);

      // Shaggy hanging golden thatch fringe along both angled gable eaves (exact photo detail!)
      const tuftCount = compact ? 8 : 13;
      const fringeMat = new THREE.MeshStandardMaterial({ color: 0xcfa35e, roughness: 0.92 });
      for (let i = 0; i <= tuftCount; i++) {
        const u = i / tuftCount;
        const tx = side * (u * dormerHalfW);
        const ty = dormerApexY - u * (dormerApexY - eaveY) - 0.03;
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.17, 5), fringeMat);
        tuft.position.set(tx, ty, dormerFrontZ - 0.04);
        tuft.rotation.x = Math.PI;
        tuft.rotation.z = side * 0.12;
        dormerGroup.add(tuft);
      }
    });

    // Wooden A-frame support rafters & deep shaded triangular recess under the central gable
    const recessShape = new THREE.Shape();
    recessShape.moveTo(-dormerHalfW + 0.06, 0.06);
    recessShape.lineTo(dormerHalfW - 0.06, 0.06);
    recessShape.lineTo(0, dormerApexY - 0.05);
    recessShape.closePath();
    const recessMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(recessShape),
      new THREE.MeshBasicMaterial({ color: 0x261309, side: THREE.DoubleSide })
    );
    recessMesh.position.set(0, 0, halfWallZ + 0.14);
    dormerGroup.add(recessMesh);

    // Warm glowing doorway visible inside the dark triangular porch
    const porchDoorGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(doorW * 0.68, wallH * 0.68),
      new THREE.MeshBasicMaterial({ color: 0xff9f38, transparent: true, opacity: 0.78 })
    );
    porchDoorGlow.position.set(0, 0.08 + wallH * 0.34, halfWallZ + 0.15);
    dormerGroup.add(porchDoorGlow);

    [-1, 1].forEach((side) => {
      const supportPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, eaveY + 0.14, 6), darkWoodMat);
      supportPost.position.set(side * (dormerHalfW - 0.05), (eaveY + 0.14) / 2, dormerFrontZ - 0.08);
      supportPost.castShadow = true;
      dormerGroup.add(supportPost);
    });
    house.add(dormerGroup);

    // 6. Low under-eave rustic bamboo fence / bench & X'tiêng thổ cẩm accent
    if (!compact) {
      [-1.32, 1.32].forEach((bx) => {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.22), woodMat);
        bench.position.set(bx, 0.2, eaveZ + 0.04);
        bench.castShadow = true;
        house.add(bench);
        [-0.3, 0.3].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.18), darkWoodMat);
          leg.position.set(bx + lx, 0.1, eaveZ + 0.04);
          house.add(leg);
        });
      });

      // Crossed bamboo rail on right front eave (visible in reference photo)
      for (let i = 0; i < 4; i++) {
        const rx = 0.95 + i * 0.24;
        const xBar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), poleMat);
        xBar1.position.set(rx, 0.22, eaveZ - 0.02);
        xBar1.rotation.z = 0.55;
        const xBar2 = xBar1.clone();
        xBar2.rotation.z = -0.55;
        house.add(xBar1, xBar2);
      }
    } else {
      // Draped X'tiêng thổ cẩm brocade cloth beside doorway for compact background scenes
      const cloth = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.34, 0.03),
        new THREE.MeshStandardMaterial({ map: texThoCam(), roughness: 0.85 })
      );
      cloth.position.set(-0.82, 0.36, halfWallZ + 0.05);
      house.add(cloth);
    }

    return house;
  }

  function buildShadeTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);

    // Lower whitewashed trunk base + deep walnut upper trunk (just like Khu bảo tồn Sóc Bom Bo!)
    const whiteBark = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.11, 0.48, 9),
      new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.92 })
    );
    whiteBark.position.y = 0.24;
    whiteBark.castShadow = true;
    tree.add(whiteBark);

    const upperTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.085, 1.32, 9),
      new THREE.MeshStandardMaterial({ color: 0x4a311e, roughness: 0.9 })
    );
    upperTrunk.position.y = 1.12;
    upperTrunk.castShadow = true;
    tree.add(upperTrunk);

    // Forked branches
    const branchMat = new THREE.MeshStandardMaterial({ color: 0x3d2717, roughness: 0.9 });
    [
      [-0.22, 1.76, 0.08, 0.48],
      [0.24, 1.8, -0.06, -0.44]
    ].forEach(([bx, by, bz, rotZ]) => {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.048, 0.52, 6), branchMat);
      br.position.set(bx, by, bz);
      br.rotation.z = rotZ;
      tree.add(br);
    });

    // Rich emerald tropical foliage puffs
    const leafColors = [0x265818, 0x316b20, 0x1f4a13, 0x3b7826];
    [
      [0, 2.16, 0, 0.58],
      [-0.4, 1.98, 0.18, 0.45],
      [0.42, 2.0, -0.14, 0.46],
      [0.12, 2.05, 0.34, 0.42],
      [-0.18, 2.08, -0.32, 0.42]
    ].forEach(([cx, cy, cz, r], idx) => {
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        new THREE.MeshStandardMaterial({ color: leafColors[idx % leafColors.length], roughness: 0.78 })
      );
      crown.position.set(cx, cy, cz);
      crown.scale.set(1.14, 0.8, 1.06);
      crown.castShadow = true;
      crown.receiveShadow = true;
      tree.add(crown);
    });

    return tree;
  }

  function buildFolkWoodStatue(x, z, rotY = 0, withPestle = false) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    const carvedOak = new THREE.MeshStandardMaterial({ color: 0xc48a47, roughness: 0.72 });
    const baseLogMat = new THREE.MeshStandardMaterial({ color: 0x4b2c15, roughness: 0.88 });

    // Raw log pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.16, 10), baseLogMat);
    ped.position.y = 0.08;
    ped.castShadow = true;
    g.add(ped);

    // Carved torso & traditional skirt block
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.36, 8), carvedOak);
    body.position.y = 0.34;
    body.castShadow = true;
    g.add(body);

    // Carved head + traditional X'tiêng headwrap crown
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), carvedOak);
    head.scale.set(0.92, 1.15, 0.95);
    head.position.y = 0.6;
    head.castShadow = true;
    g.add(head);

    const headband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.072, 0.03, 10),
      new THREE.MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.8 })
    );
    headband.position.y = 0.63;
    g.add(headband);

    if (withPestle) {
      const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.58, 6), carvedOak);
      pestle.position.set(0.085, 0.42, 0.05);
      pestle.rotation.z = -0.1;
      pestle.castShadow = true;
      g.add(pestle);
    }

    return g;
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
      const initY = type === 'nha-dai' ? -0.32 : -0.45;
      const initX = type === 'nha-dai' ? 0.24 : 0.36;
      this.rotY = initY;
      this.rotX = initX;
      this.targetRotY = initY;
      this.targetRotX = initX;
      this.zoom = 1.0;
      this.targetZoom = 1.0;
      this.baseDist = type === 'nha-dai' ? 7.45 : 6.2;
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
      const island = buildEarthIsland(this.type === 'nha-dai' ? 2.92 : 2.6);
      if (this.type === 'nha-dai') {
        island.scale.set(1.16, 1, 0.96);
      }
      this.pivot.add(island);

      if (this.type === 'gia-gao') this._populateGiaGao();
      else if (this.type === 'ruou-can') this._populateRuouCan();
      else if (this.type === 'nha-dai') this._populateNhaDai();
      else if (this.type === 'dan-gui') this._populateDanGui();
      else if (this.type === 'det-tho-cam') this._populateDetThoCam();
      else this._populateCongChieng();
    }

    // -----------------------------------------------------------------------
    // MODEL 1: GIÃ GẠO CHÀY TAY SÓC BOM BO
    // -----------------------------------------------------------------------
    _populateGiaGao() {
      // Ground-level X'tiêng longhouse in back (no stilts)
      const house = buildXtiengGroundLonghouse({ compact: true });
      house.position.set(0, 0, -0.82);
      house.scale.setScalar(0.84);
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
      // Back ground-level X'tiêng longhouse wall & low thatched eaves
      const house = buildXtiengGroundLonghouse({ compact: true });
      house.position.set(0, 0, -1.04);
      house.scale.setScalar(0.8);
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

    // -----------------------------------------------------------------------
    // MODEL 4: NHÀ DÀI X'TIÊNG BÙ LƠ (NHÀ THẤP MẶT ĐẤT, KHÔNG CÓ CHÂN)
    // -----------------------------------------------------------------------
    _populateNhaDai() {
      // Lush green park lawn across foreground courtyard (matching Khu bảo tồn Sóc Bom Bo photo!)
      const lawnGeo = new THREE.CylinderGeometry(2.75, 2.75, 0.025, 36);
      const lawn = new THREE.Mesh(
        lawnGeo,
        new THREE.MeshStandardMaterial({ map: texLawnGrass(), roughness: 0.9 })
      );
      lawn.scale.set(1.14, 1, 0.92);
      lawn.position.set(0, 0.005, 0.05);
      lawn.receiveShadow = true;
      this.pivot.add(lawn);

      // Full-length X'tiêng ground-level longhouse (no stilts, low sweeping thatched roof, central A-gable)
      const house = buildXtiengGroundLonghouse({ compact: false });
      house.position.set(0, 0, -0.38);
      this.pivot.add(house);

      // Paved stone walkway leading straight into the ground-level central doorway
      const stonePathMat = new THREE.MeshStandardMaterial({ color: 0xcbc6bc, roughness: 0.88 });
      for (let s = 0; s < 6; s++) {
        const slab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.25), stonePathMat);
        slab.position.set((s % 2 === 0 ? -1 : 1) * 0.02, 0.02, 0.48 + s * 0.29);
        slab.receiveShadow = true;
        this.pivot.add(slab);
      }

      // Tall whitewashed-base shade trees & tropical greenery framing the longhouse
      this.pivot.add(buildShadeTree(-2.35, 0.58, 0.92));
      this.pivot.add(buildShadeTree(2.38, -0.45, 0.84));
      this.pivot.add(buildBananaPlant(-2.22, -1.15, 0.82));
      this.pivot.add(buildGrassCluster(-1.55, 1.72, 7));
      this.pivot.add(buildGrassCluster(1.62, 1.65, 7));

      // Row of carved X'tiêng wooden folk statues & rustic wooden log mortars in courtyard (exact photo detail!)
      this.pivot.add(buildFolkWoodStatue(-0.48, 1.48, 0.35, true));
      this.pivot.add(buildFolkWoodStatue(0.46, 1.52, -0.38, true));
      this.pivot.add(buildFolkWoodStatue(0.92, 1.38, -0.55, false));
      this.pivot.add(buildFolkWoodStatue(-0.98, 1.32, 0.48, false));

      // Carved wooden mortars (cối gỗ) lined along the lawn edge
      const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.8 });
      const miniMortarPts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.11, 0.0),
        new THREE.Vector2(0.085, 0.11),
        new THREE.Vector2(0.115, 0.22),
        new THREE.Vector2(0.09, 0.22),
        new THREE.Vector2(0.0, 0.12)
      ];
      const miniMortarGeo = new THREE.LatheGeometry(miniMortarPts, 14);
      [
        [-1.38, 1.22],
        [-0.72, 1.42],
        [0.68, 1.46],
        [1.26, 1.26]
      ].forEach(([mx, mz]) => {
        const m = new THREE.Mesh(miniMortarGeo, woodMat);
        m.position.set(mx, 0.015, mz);
        m.castShadow = true;
        m.receiveShadow = true;
        this.pivot.add(m);
      });

      // Warm hearth & doorway firelight breathing inside the ground-level central entrance
      const innerFlame = buildFireFlame(0.65);
      innerFlame.position.set(0, 0.12, 0.16);
      this.pivot.add(innerFlame);
      this.animRefs.flames = [innerFlame];
      this.fireLight.position.set(0, 0.58, 0.55);

      this.hotspotCoords = {
        'mai-tranh-sat-dat': new THREE.Vector3(-1.22, 0.95, 0.25),
        'nen-dat-khong-chan': new THREE.Vector3(1.38, 0.34, 0.88),
        'vom-cua-tam-giac': new THREE.Vector3(0.0, 0.92, 0.98),
        'san-tuong-go-coi': new THREE.Vector3(0.88, 0.52, 1.38)
      };
    }

    // -----------------------------------------------------------------------
    // MODEL 5: NGHỀ ĐAN GÙI X'TIÊNG ("TANH" — LỒ Ô TƯƠI & DÂY MÂY RỪNG)
    // -----------------------------------------------------------------------
    _populateDanGui() {
      // Ground-level X'tiêng longhouse in background
      const house = buildXtiengGroundLonghouse({ compact: true });
      house.position.set(0, 0, -1.02);
      house.scale.setScalar(0.8);
      this.pivot.add(house);

      this.pivot.add(buildBananaPlant(-1.82, -0.35, 0.92));
      this.pivot.add(buildGrassCluster(1.72, -0.32, 7));
      this.pivot.add(buildGrassCluster(-1.55, 1.28, 6));

      const guiMat = new THREE.MeshStandardMaterial({
        map: texGuiPattern(),
        roughness: 0.78,
        side: THREE.DoubleSide
      });
      const bambooWeaveMat = new THREE.MeshStandardMaterial({
        map: texBambooWeave(),
        roughness: 0.85,
        side: THREE.DoubleSide
      });
      const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3d2312, roughness: 0.86 });
      const rattanMat = new THREE.MeshStandardMaterial({ color: 0xc89648, roughness: 0.65 });
      const darkRimMat = new THREE.MeshStandardMaterial({ color: 0x241917, roughness: 0.78 });

      // Rectangular woven bamboo work mat spread on courtyard
      const workMat = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.03, 1.48), bambooWeaveMat);
      workMat.position.set(-0.08, 0.02, 0.68);
      workMat.receiveShadow = true;
      this.pivot.add(workMat);

      // 1. HERO CENTERPIECE: Finished Tall Patterned X'tiêng Sah Back-Basket
      const mainGui = new THREE.Group();
      mainGui.position.set(-0.36, 0.035, 0.52);

      // Square 4-footed hardwood & rattan base (đế gùi vuông 4 góc)
      const baseBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.42), darkWoodMat);
      baseBlock.position.y = 0.065;
      baseBlock.castShadow = true;
      mainGui.add(baseBlock);

      [
        [-0.17, -0.17],
        [0.17, -0.17],
        [-0.17, 0.17],
        [0.17, 0.17]
      ].forEach(([fx, fz]) => {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.06, 0.065), darkWoodMat);
        foot.position.set(fx, 0.03, fz);
        mainGui.add(foot);
      });

      // Flared open-top cylindrical-conical woven body (LatheGeometry)
      const guiPts = [
        new THREE.Vector2(0.19, 0.09),
        new THREE.Vector2(0.22, 0.28),
        new THREE.Vector2(0.26, 0.54),
        new THREE.Vector2(0.32, 0.82),
        new THREE.Vector2(0.36, 1.02)
      ];
      const guiBody = new THREE.Mesh(new THREE.LatheGeometry(guiPts, 32), guiMat);
      guiBody.castShadow = true;
      guiBody.receiveShadow = true;
      mainGui.add(guiBody);

      // Solid bottom floor inside basket + golden upland harvest grain inside
      const innerBottom = new THREE.Mesh(new THREE.CircleGeometry(0.19, 20), bambooWeaveMat);
      innerBottom.rotation.x = -Math.PI / 2;
      innerBottom.position.y = 0.11;
      mainGui.add(innerBottom);

      const grainDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.27, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0xeac46f, roughness: 0.9 })
      );
      grainDome.scale.set(1, 0.42, 1);
      grainDome.position.y = 0.74;
      mainGui.add(grainDome);

      // Dark rattan-bound mouth rim + festive red/gold brocade yarn tufts (exact photo detail!)
      const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.026, 10, 32), darkRimMat);
      topRim.rotation.x = Math.PI / 2;
      topRim.position.y = 1.02;
      mainGui.add(topRim);

      const secondRim = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.014, 8, 32), rattanMat);
      secondRim.rotation.x = Math.PI / 2;
      secondRim.position.y = 0.97;
      mainGui.add(secondRim);

      const tasselColors = [0xc92a35, 0xe8b84b, 0xd94878];
      for (let t = 0; t < 8; t++) {
        const ang = (t / 8) * Math.PI * 2;
        const tuft = new THREE.Mesh(
          new THREE.SphereGeometry(0.024, 7, 7),
          new THREE.MeshStandardMaterial({ color: tasselColors[t % tasselColors.length], roughness: 0.85 })
        );
        tuft.position.set(Math.cos(ang) * 0.375, 1.02, Math.sin(ang) * 0.375);
        mainGui.add(tuft);
      }

      // Pair of braided rattan shoulder straps (đôi quai mây đeo vai)
      [-0.13, 0.13].forEach((sx) => {
        const strapCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx, 0.88, -0.29),
          new THREE.Vector3(sx * 1.35, 0.68, -0.46),
          new THREE.Vector3(sx * 1.32, 0.34, -0.42),
          new THREE.Vector3(sx, 0.12, -0.2)
        ]);
        const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 20, 0.018, 7, false), rattanMat);
        strap.castShadow = true;
        mainGui.add(strap);
      });

      this.pivot.add(mainGui);

      // 2. HALF-WOVEN GÙI IN PROGRESS WITH FANNING FRESH LỒ Ô WARP RIBS (exact artisan detail!)
      const halfGui = new THREE.Group();
      halfGui.position.set(0.58, 0.32, 0.68);
      halfGui.rotation.z = -0.38;
      halfGui.rotation.x = 0.22;

      const halfPts = [
        new THREE.Vector2(0.02, 0.0),
        new THREE.Vector2(0.17, 0.02),
        new THREE.Vector2(0.2, 0.18),
        new THREE.Vector2(0.25, 0.42)
      ];
      const halfBody = new THREE.Mesh(new THREE.LatheGeometry(halfPts, 28), guiMat);
      halfBody.castShadow = true;
      halfGui.add(halfBody);

      // 28 radiating untrimmed fresh ivory-gold lồ ô warp splints fanning out from the half-woven rim!
      const freshSplintMat = new THREE.MeshStandardMaterial({ color: 0xe8cf8e, roughness: 0.68 });
      const ribCount = 28;
      for (let r = 0; r < ribCount; r++) {
        const a = (r / ribCount) * Math.PI * 2;
        const ribPivot = new THREE.Group();
        ribPivot.position.set(Math.cos(a) * 0.245, 0.41, Math.sin(a) * 0.245);
        ribPivot.rotation.y = -a;
        ribPivot.rotation.z = -0.32; // flare outward like a sunburst fan
        const splint = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.38, 0.016), freshSplintMat);
        splint.position.y = 0.18;
        splint.castShadow = true;
        ribPivot.add(splint);
        halfGui.add(ribPivot);
      }

      this.pivot.add(halfGui);
      this.animRefs.weavingGui = halfGui;

      // 3. SMALL KHIÊU BELLY-BASKET (Gùi nhỏ đeo bụng mùa tuốt lúa) on left
      const khieu = new THREE.Group();
      khieu.position.set(-1.02, 0.035, 0.94);
      const khieuPts = [
        new THREE.Vector2(0.11, 0.02),
        new THREE.Vector2(0.16, 0.16),
        new THREE.Vector2(0.19, 0.34),
        new THREE.Vector2(0.17, 0.46)
      ];
      const khieuBody = new THREE.Mesh(new THREE.LatheGeometry(khieuPts, 22), bambooWeaveMat);
      khieuBody.castShadow = true;
      khieu.add(khieuBody);
      const khieuRim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 22), darkRimMat);
      khieuRim.rotation.x = Math.PI / 2;
      khieuRim.position.y = 0.46;
      khieu.add(khieuRim);
      this.pivot.add(khieu);

      // 4. FRESH GREEN LỒ Ô CULMS (2 năm tuổi), SPLIT NAN BUNDLE & CURVED XÀ GẠC KNIFE
      const greenLoOMat = new THREE.MeshStandardMaterial({ color: 0x678d37, roughness: 0.58 });
      const nodeRingMat = new THREE.MeshStandardMaterial({ color: 0x4b6b24, roughness: 0.72 });
      [
        [0.06, 0.055, 1.32, 0.08],
        [0.12, 0.05, 1.43, -0.05]
      ].forEach(([lx, ly, lz, rotY]) => {
        const culm = new THREE.Group();
        culm.position.set(lx, ly, lz);
        culm.rotation.y = rotY;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 1.42, 12), greenLoOMat);
        tube.rotation.z = Math.PI / 2;
        tube.castShadow = true;
        culm.add(tube);
        [-0.45, 0, 0.45].forEach((nx) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.007, 6, 14), nodeRingMat);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = nx;
          culm.add(ring);
        });
        this.pivot.add(culm);
      });

      // Coiled rattan ring & shaved bamboo strips beside mat
      const rattanCoil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 24), rattanMat);
      rattanCoil.rotation.x = Math.PI / 2;
      rattanCoil.position.set(-0.68, 0.06, 1.24);
      rattanCoil.castShadow = true;
      this.pivot.add(rattanCoil);

      // Traditional X'tiêng curved Xà Gạc bush knife (long wooden haft + curved steel blade)
      const xaGac = new THREE.Group();
      xaGac.position.set(0.84, 0.055, 1.12);
      xaGac.rotation.y = -0.58;
      const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.46, 8), darkWoodMat);
      haft.rotation.z = Math.PI / 2;
      haft.castShadow = true;
      xaGac.add(haft);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.01, 0.055),
        new THREE.MeshStandardMaterial({ color: 0xcfd6dc, metalness: 0.78, roughness: 0.28 })
      );
      blade.position.set(0.34, 0, 0.02);
      blade.rotation.y = 0.22;
      blade.castShadow = true;
      xaGac.add(blade);
      this.pivot.add(xaGac);

      // 5. Warm smoking hearth on right foreground (hong khói bếp chống mối mọt)
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x564e48, roughness: 0.9 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), stoneMat);
        st.position.set(1.24 + Math.cos(a) * 0.22, 0.055, 1.02 + Math.sin(a) * 0.22);
        this.pivot.add(st);
      }
      const fl = buildFireFlame(0.88);
      fl.position.set(1.24, 0.06, 1.02);
      this.pivot.add(fl);
      this.animRefs.flames = [fl];
      this.fireLight.position.set(1.24, 0.48, 1.02);

      this.hotspotCoords = {
        'than-gui-hoa-van': new THREE.Vector3(-0.36, 0.78, 0.52),
        'nan-lo-o-tuoi': new THREE.Vector3(0.58, 0.62, 0.68),
        'de-go-quai-may': new THREE.Vector3(-1.02, 0.36, 0.94),
        'xa-gac-gac-bep': new THREE.Vector3(1.24, 0.58, 0.98)
      };
    }

    // -----------------------------------------------------------------------
    // MODEL 6: NGHỀ DỆT THỔ CẨM X'TIÊNG (KHUNG CỬI LƯNG & HOA VĂN KỶ HÀ)
    // -----------------------------------------------------------------------
    _populateDetThoCam() {
      // Ground-level X'tiêng longhouse in background
      const house = buildXtiengGroundLonghouse({ compact: true });
      house.position.set(0, 0, -1.04);
      house.scale.setScalar(0.8);
      this.pivot.add(house);

      this.pivot.add(buildBananaPlant(1.82, -0.35, 0.9));
      this.pivot.add(buildGrassCluster(-1.68, 1.18, 7));
      this.pivot.add(buildGrassCluster(1.62, 1.24, 6));

      const woodMat = new THREE.MeshStandardMaterial({ map: texWood(), roughness: 0.76 });
      const bambooPoleMat = new THREE.MeshStandardMaterial({ color: 0xc29955, roughness: 0.7 });
      const bambooWeaveMat = new THREE.MeshStandardMaterial({
        map: texBambooWeave(),
        roughness: 0.85,
        side: THREE.DoubleSide
      });
      const richBroMat = new THREE.MeshStandardMaterial({
        map: texThoCamRich(),
        roughness: 0.82,
        side: THREE.DoubleSide
      });
      const classicBroMat = new THREE.MeshStandardMaterial({
        map: texThoCam(),
        roughness: 0.84,
        side: THREE.DoubleSide
      });

      // Woven reed/bamboo floor mat under the weaver's backstrap loom
      const loomMat = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.03, 1.48), bambooWeaveMat);
      loomMat.position.set(0.02, 0.02, 0.68);
      loomMat.receiveShadow = true;
      this.pivot.add(loomMat);

      // 1. HERO CENTERPIECE: X'tiêng Backstrap Loom (Khung cửi buộc lưng & giữ căng bằng chân)
      const loom = new THREE.Group();
      loom.position.set(0.05, 0.04, 0.72);

      // Left breast beam (trục cuốn vải phía người dệt) resting on low lap-props
      const breastBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.86, 12), woodMat);
      breastBeam.rotation.x = Math.PI / 2;
      breastBeam.position.set(-0.62, 0.24, 0);
      breastBeam.castShadow = true;
      loom.add(breastBeam);

      // Woven waist-strap belt (dây đai lưng) curving toward weaver side
      const beltCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0.24, -0.38),
        new THREE.Vector3(-0.92, 0.28, -0.26),
        new THREE.Vector3(-1.02, 0.3, 0),
        new THREE.Vector3(-0.92, 0.28, 0.26),
        new THREE.Vector3(-0.62, 0.24, 0.38)
      ]);
      const waistBelt = new THREE.Mesh(
        new THREE.TubeGeometry(beltCurve, 24, 0.024, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x9e1b24, roughness: 0.8 })
      );
      waistBelt.castShadow = true;
      loom.add(waistBelt);

      // Right foot tension double-beam assembly (cặp trục chân giữ căng sợi)
      [-0.03, 0.045].forEach((dy, idx) => {
        const footBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.88, 12), woodMat);
        footBeam.rotation.x = Math.PI / 2;
        footBeam.position.set(0.68 + idx * 0.04, 0.14 + dy, 0);
        footBeam.castShadow = true;
        loom.add(footBeam);
      });
      // Foot braces underneath right beam
      [-0.24, 0.24].forEach((fz) => {
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.14, 8), woodMat);
        peg.position.set(0.7, 0.07, fz);
        loom.add(peg);
      });

      // Tensioned woven brocade fabric half (from breast beam to fell of cloth)
      const clothMesh = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.014, 0.68), richBroMat);
      clothMesh.position.set(-0.25, 0.22, 0);
      clothMesh.rotation.z = -0.06;
      clothMesh.castShadow = true;
      clothMesh.receiveShadow = true;
      loom.add(clothMesh);

      // Taut individual warp threads spanning from cloth fell to foot beam (emerald, crimson, white, indigo)
      const warpCols = [0x1c7c42, 0x171416, 0xb21d26, 0xf5ecd9, 0x1c7c42, 0xe0a83e, 0x171416];
      const warpCount = 22;
      for (let i = 0; i < warpCount; i++) {
        const wz = -0.32 + (i / (warpCount - 1)) * 0.64;
        const thread = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0045, 0.0045, 0.58, 5),
          new THREE.MeshStandardMaterial({ color: warpCols[i % warpCols.length], roughness: 0.7 })
        );
        thread.rotation.z = Math.PI / 2 - 0.06;
        thread.position.set(0.4, 0.18, wz);
        loom.add(thread);
      }

      // Red & bamboo heddle shed rods (thanh go tách sợi dọc)
      const heddleRed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 0.84, 8),
        new THREE.MeshStandardMaterial({ color: 0xb21d26, roughness: 0.62 })
      );
      heddleRed.rotation.x = Math.PI / 2;
      heddleRed.position.set(0.24, 0.245, 0);
      heddleRed.castShadow = true;
      loom.add(heddleRed);

      const shedBamboo = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.82, 8), bambooPoleMat);
      shedBamboo.rotation.x = Math.PI / 2;
      shedBamboo.position.set(0.38, 0.22, 0);
      loom.add(shedBamboo);

      // Animated flat hardwood weaving sword / beater (thanh đập dập khít sợi)
      const beater = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.012, 0.88), woodMat);
      beater.position.set(0.14, 0.23, 0);
      beater.castShadow = true;
      loom.add(beater);
      this.animRefs.beater = beater;

      // Animated wooden bobbin shuttle gliding across the warp shed (con thoi dệt)
      const shuttle = new THREE.Group();
      shuttle.position.set(0.19, 0.255, 0);
      const spoolStick = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), bambooPoleMat);
      spoolStick.rotation.x = Math.PI / 2;
      shuttle.add(spoolStick);
      const spoolYarn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: 0xd4353f, roughness: 0.85 })
      );
      spoolYarn.rotation.x = Math.PI / 2;
      shuttle.add(spoolYarn);
      loom.add(shuttle);
      this.animRefs.shuttle = shuttle;

      this.pivot.add(loom);

      // 2. BROCADE DISPLAY RACK (Giá treo tấm thổ cẩm hoàn thiện & tua rua đỏ - matching photos 1 & 4!)
      const rack = new THREE.Group();
      rack.position.set(-1.24, 0.03, 0.12);
      rack.rotation.y = 0.28;

      [-0.58, 0.58].forEach((px) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.38, 8), woodMat);
        post.position.set(px, 0.69, 0);
        post.castShadow = true;
        rack.add(post);

        const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.38), woodMat);
        baseFoot.position.set(px, 0.02, 0);
        rack.add(baseFoot);
      });
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.32, 8), woodMat);
      topBar.rotation.z = Math.PI / 2;
      topBar.position.set(0, 1.34, 0);
      topBar.castShadow = true;
      rack.add(topBar);

      // 3 hanging brocade panels with bottom crimson/black tassels
      [
        [-0.36, 0.3, 0.72, classicBroMat],
        [0.0, 0.34, 0.82, richBroMat],
        [0.36, 0.28, 0.68, classicBroMat]
      ].forEach(([hx, hw, hh, mat]) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 0.025), mat);
        panel.position.set(hx, 1.34 - hh / 2, 0.02);
        panel.castShadow = true;
        rack.add(panel);

        // Red pom-pom / tassel fringe along bottom hem
        for (let f = -1; f <= 1; f++) {
          const pom = new THREE.Mesh(
            new THREE.SphereGeometry(0.022, 6, 6),
            new THREE.MeshStandardMaterial({ color: f === 0 ? 0x1b1618 : 0xc92530, roughness: 0.85 })
          );
          pom.position.set(hx + f * (hw * 0.32), 1.34 - hh - 0.025, 0.02);
          rack.add(pom);
        }
      });
      this.pivot.add(rack);

      // 3. WOVEN BASKET OF NATURAL-DYED YARN SPOOLS & DYE BOWLS (Rổ cuộn chỉ nhuộm màu rừng)
      const yarnBasket = new THREE.Group();
      yarnBasket.position.set(1.18, 0.035, 0.74);

      const basketShell = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.24, 0.22, 20, 1, true),
        bambooWeaveMat
      );
      basketShell.position.y = 0.11;
      basketShell.castShadow = true;
      yarnBasket.add(basketShell);

      const basketFloor = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), bambooWeaveMat);
      basketFloor.rotation.x = -Math.PI / 2;
      basketFloor.position.y = 0.02;
      yarnBasket.add(basketFloor);

      const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 8, 22), woodMat);
      basketRim.rotation.x = Math.PI / 2;
      basketRim.position.y = 0.22;
      yarnBasket.add(basketRim);

      [
        [-0.1, 0.16, 0.06, 0x1c7c42],
        [0.11, 0.16, 0.04, 0xb21d26],
        [0.0, 0.19, -0.09, 0x1c1718],
        [-0.08, 0.22, -0.04, 0xe0a83e],
        [0.07, 0.23, 0.07, 0xf3ead8]
      ].forEach(([yx, yy, yz, col]) => {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.095, 12, 10),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.92 })
        );
        ball.position.set(yx, yy, yz);
        ball.castShadow = true;
        yarnBasket.add(ball);
      });
      this.pivot.add(yarnBasket);

      // Ceramic natural-dye bowls beside the yarn basket + warm bamboo torch light
      const bowlMat = new THREE.MeshStandardMaterial({ map: texCeramic(), roughness: 0.3 });
      [
        [1.04, 1.18, 0.12],
        [1.34, 1.12, 0.1]
      ].forEach(([bx, bz, br]) => {
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(br, br * 0.68, 0.1, 14), bowlMat);
        bowl.position.set(bx, 0.06, bz);
        bowl.castShadow = true;
        this.pivot.add(bowl);
      });

      const torchPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 1.05, 8), bambooPoleMat);
      torchPole.position.set(1.42, 0.52, 0.22);
      torchPole.castShadow = true;
      this.pivot.add(torchPole);

      const fl = buildFireFlame(0.8);
      fl.position.set(1.42, 1.06, 0.22);
      this.pivot.add(fl);
      this.animRefs.flames = [fl];
      this.fireLight.position.set(1.25, 1.15, 0.35);

      this.hotspotCoords = {
        'khung-cui-lung': new THREE.Vector3(-0.32, 0.58, 0.78),
        'go-det-con-thoi': new THREE.Vector3(0.32, 0.62, 0.72),
        'gia-treo-tho-cam': new THREE.Vector3(-1.22, 1.12, 0.18),
        'cuon-chi-nhuom': new THREE.Vector3(1.18, 0.72, 0.68)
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
      this.targetRotY = this.type === 'nha-dai' ? -0.32 : -0.45;
      this.targetRotX = this.type === 'nha-dai' ? 0.24 : 0.36;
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
      const dist = (this.baseDist || 6.2) * this.zoom;
      const lookY =
        (this.type === 'nha-dai' || this.type === 'dan-gui' || this.type === 'det-tho-cam') && this.hotspots.length
          ? 0.32
          : 0.62;
      this.camera.position.set(0, 0.72 + Math.sin(this.rotX) * dist * 0.85, Math.cos(this.rotX) * dist);
      this.camera.lookAt(0, lookY, 0);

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

      if (this.animRefs.weavingGui) {
        this.animRefs.weavingGui.rotation.y = Math.sin(this.time * 1.4) * 0.22;
      }

      if (this.animRefs.shuttle) {
        this.animRefs.shuttle.position.z = Math.sin(this.time * 2.1) * 0.28;
      }

      if (this.animRefs.beater) {
        this.animRefs.beater.position.x = 0.11 + Math.sin(this.time * 4.2) * 0.032;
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
