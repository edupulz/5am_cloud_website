(() => {
  const cv = document.getElementById('cloud-3d-canvas');
  const stage = document.getElementById('cloud-3d-stage');
  if (!cv || !stage || typeof THREE === 'undefined') return;

  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.15;

  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  let th = Math.PI / 4;
  let ph = 1.05;
  const rad = 21.5;
  let auto = true;

  function place() {
    cam.position.set(
      rad * Math.sin(ph) * Math.sin(th),
      rad * Math.cos(ph),
      rad * Math.sin(ph) * Math.cos(th)
    );
    cam.lookAt(0, 1.3, 0);
  }

  function resize() {
    const w = stage.clientWidth || 560;
    const h = stage.clientHeight || 460;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }

  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(stage);
  }
  resize();

  // Lights tuned for light website backdrop
  S.add(new THREE.HemisphereLight(0xffffff, 0xc9d7f2, 1.15));
  const key = new THREE.DirectionalLight(0xfffaf0, 1.35);
  key.position.set(-6, 10, 5);
  S.add(key);
  const rim = new THREE.PointLight(0xffc15a, 0.9, 14);
  rim.position.set(3, 5, -2);
  S.add(rim);
  const blue = new THREE.PointLight(0x1ea7ff, 2.2, 14);
  blue.position.set(0, -0.2, 0);
  S.add(blue);

  // Platform (5am Cloud Navy + Cyan Edge)
  const plat = new THREE.Group();
  S.add(plat);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(10, 0.3, 6.4),
    new THREE.MeshStandardMaterial({ color: 0x0a1a45, metalness: 0.45, roughness: 0.4 })
  );
  plat.add(base);
  const edge = new THREE.Mesh(
    new THREE.BoxGeometry(10.15, 0.08, 6.55),
    new THREE.MeshBasicMaterial({ color: 0x2699fb })
  );
  edge.position.y = -0.16;
  plat.add(edge);

  function glowTex(c) {
    const k = document.createElement('canvas');
    k.width = k.height = 256;
    const g = k.getContext('2d');
    const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    r.addColorStop(0, c);
    r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(k);
  }

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 11),
    new THREE.MeshBasicMaterial({
      map: glowTex('rgba(10, 26, 69, 0.24)'),
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = -0.32;
  S.add(halo);

  // Window textures & buildings
  function winTex(col, seedVal) {
    const k = document.createElement('canvas');
    k.width = k.height = 128;
    const g = k.getContext('2d');
    g.fillStyle = '#10162a';
    g.fillRect(0, 0, 128, 128);
    for (let y = 6; y < 122; y += 18) {
      for (let x = 6; x < 122; x += 18) {
        const on =
          Math.sin(x * 12.9 + y * 78.2 + seedVal) * 43758 > 0 &&
          Math.sin(x * 3.1 + y * 5.7 + seedVal * 2) > -0.2;
        g.fillStyle = on ? col : '#1a2240';
        g.fillRect(x, y, 12, 12);
      }
    }
    return new THREE.CanvasTexture(k);
  }

  function building(x, z, w, h, d, col, seedVal) {
    const t = winTex(col, seedVal);
    const m = new THREE.MeshStandardMaterial({
      color: 0x6677aa,
      map: t,
      emissive: 0xffffff,
      emissiveMap: t,
      emissiveIntensity: 0.75,
      metalness: 0.4,
      roughness: 0.5,
    });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, 0.15 + h / 2, z);
    plat.add(b);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.8, 0.12, d * 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1d2338, metalness: 0.7, roughness: 0.4 })
    );
    roof.position.set(x, 0.15 + h + 0.06, z);
    plat.add(roof);
    return b;
  }

  building(-3.6, -0.6, 1.3, 1.8, 1.3, '#ffb030', 1);
  building(-2.2, -1.5, 1, 0.9, 1.4, '#ffb030', 2);
  building(-0.4, -1.6, 1.6, 1.1, 1.2, '#5fd0ff', 3);
  building(1.4, -1.5, 1.2, 1.4, 1.2, '#ff9a40', 4);
  building(2.9, -0.7, 1.3, 1.6, 1.1, '#5fd0ff', 5);
  building(-1.5, 0.2, 1.5, 1.2, 1.2, '#5fd0ff', 6);
  building(0.3, -0.3, 1, 0.7, 1, '#ffb030', 7);

  // Orange device
  const dev = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.25, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xd98a2b, metalness: 0.5, roughness: 0.4 })
  );
  dev.position.set(1.7, 0.3, 1.6);
  dev.rotation.y = 0.3;
  plat.add(dev);
  const dev2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.12, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xf0c060, metalness: 0.4, roughness: 0.5 })
  );
  dev2.position.set(1.7, 0.5, 1.6);
  dev2.rotation.y = 0.3;
  plat.add(dev2);

  // Monitor
  const mon = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 1.2, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x111522, metalness: 0.7, roughness: 0.3 })
  );
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.05),
    new THREE.MeshBasicMaterial({ color: 0x2a5f9a })
  );
  scr.position.z = 0.06;
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.45, 0.12), frame.material);
  stand.position.y = -0.8;
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.5), frame.material);
  foot.position.y = -1.02;
  mon.add(frame, scr, stand, foot);
  mon.position.set(3.6, 1.35, 1.2);
  mon.rotation.y = -0.7;
  plat.add(mon);

  // Circuit lines with pulses
  const paths = [
    [[-4.3, 0.2, 1.9], [-2, 0.2, 1.9], [-1.2, 0.2, 1.2]],
    [[0.5, 0.2, 0.8], [2.6, 0.2, 0.8], [3.8, 0.2, -0.2], [4.4, 0.2, -1.4], [4.4, 2.4, -1.4]],
    [[-4.6, 0.2, -1.6], [-4.6, 0.2, -2.6], [-2, 0.2, -2.6]],
    [[4.4, 2.4, -1.4], [4.4, 3.2, -1.4], [3.4, 3.2, -1.4]],
  ].map((p) => p.map((a) => new THREE.Vector3(...a)));

  const lineMat = new THREE.LineBasicMaterial({ color: 0x1ea7ff });
  const pulses = [];
  paths.forEach((p, i) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), lineMat);
    plat.add(l);
    const curve = new THREE.CatmullRomCurve3(p, false, 'catmullrom', 0);
    for (let k = 0; k < 2; k++) {
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffc15a })
      );
      plat.add(s);
      pulses.push({ s, curve, t: k * 0.5 + i * 0.13, v: 0.12 + i * 0.02 });
    }
  });

  // Cloud
  const cloud = new THREE.Group();
  cloud.position.set(-0.3, 3.3, -0.2);
  S.add(cloud);
  const cMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.05,
    emissive: 0xb8cef5,
    emissiveIntensity: 0.22,
  });

  function nz(x, y, z) {
    return (
      Math.sin(x * 1.7 + y * 2.3) * Math.cos(z * 2.1 + x * 1.1) * 0.5 +
      Math.sin(x * 4.1 + z * 3.7) * 0.25 +
      Math.sin(y * 5.3 + x * 2.9 + z * 1.3) * 0.12
    );
  }

  function puff(r) {
    const g = new THREE.IcosahedronGeometry(r, 4);
    const p = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = nz(v.x / r, v.y / r, v.z / r);
      v.multiplyScalar(1 + n * 0.16);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  }

  const puffs = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = 34;
  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2;
    const rr = Math.sqrt(rnd()) * 2.1;
    const x = Math.cos(a) * rr;
    const z = Math.sin(a) * rr * 0.75;
    const hgt = Math.max(0, 1 - (rr / 2.4) * (rr / 2.4));
    const y = hgt * (0.5 + rnd() * 1.1) - 0.2 + (rnd() - 0.5) * 0.3;
    const r = 0.55 + rnd() * 0.55 + hgt * 0.35;
    const m = new THREE.Mesh(puff(r), cMat);
    m.position.set(x, y, z);
    m.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6);
    cloud.add(m);
    puffs.push({ m, b: m.position.clone(), s: rnd() * 6, r });
  }

  const cg = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex('rgba(10, 26, 69, 0.14)'),
      transparent: true,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  cg.scale.set(8.5, 5.2, 1);
  cg.position.set(0, 0.35, 0);
  cloud.add(cg);

  // Particles
  const PN = 90;
  const pg = new THREE.BufferGeometry();
  const pp = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) {
    pp[i * 3] = (Math.random() - 0.5) * 10;
    pp[i * 3 + 1] = Math.random() * 6;
    pp[i * 3 + 2] = (Math.random() - 0.5) * 6;
  }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(
    pg,
    new THREE.PointsMaterial({
      color: 0x0a1a45,
      size: 0.075,
      transparent: true,
      opacity: 0.45,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  S.add(pts);

  // Controls
  let down = false;
  let lx = 0;
  let ly = 0;
  cv.addEventListener('pointerdown', (e) => {
    down = true;
    auto = false;
    lx = e.clientX;
    ly = e.clientY;
    cv.style.cursor = 'grabbing';
    cv.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointerup', () => {
    down = false;
    cv.style.cursor = 'grab';
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    th -= (e.clientX - lx) * 0.006;
    ph = Math.min(1.45, Math.max(0.4, ph - (e.clientY - ly) * 0.005));
    lx = e.clientX;
    ly = e.clientY;
  });

  const clock = new THREE.Clock();
  function loop() {
    const t = clock.getElapsedTime();
    if (auto) th = Math.PI / 4 + Math.sin(t * 0.25) * 0.35;
    place();
    cloud.position.y = 3.3 + Math.sin(t * 0.8) * 0.12;
    cloud.rotation.y = Math.sin(t * 0.2) * 0.15;
    puffs.forEach((p) => {
      const k = 1 + Math.sin(t * 0.9 + p.s) * 0.04;
      p.m.scale.setScalar(k);
      p.m.position.y = p.b.y + Math.sin(t * 0.7 + p.s) * 0.05;
      p.m.rotation.y += 0.0015;
    });
    pulses.forEach((o) => {
      o.t = (o.t + o.v * 0.016) % 1;
      o.s.position.copy(o.curve.getPoint(o.t));
    });
    edge.material.color.setHSL(0.55, 1, 0.55 + Math.sin(t * 2) * 0.05);
    blue.intensity = 3 + Math.sin(t * 2) * 0.5;
    scr.material.color.setHSL(0.58, 0.6, 0.35 + Math.sin(t * 3) * 0.05);
    const a = pg.attributes.position;
    for (let i = 0; i < PN; i++) {
      let y = a.getY(i) + 0.006 + Math.sin(t + i) * 0.001;
      if (y > 6) y = 0;
      a.setY(i, y);
    }
    a.needsUpdate = true;
    R.render(S, cam);
    requestAnimationFrame(loop);
  }
  loop();
})();
