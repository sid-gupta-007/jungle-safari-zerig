(() => {
  // js/terrain.js
  function getPathOffsetX(z) {
    return Math.sin(z * 0.005) * 45 + Math.sin(z * 0.002) * 80;
  }
  function getTerrainHeight(x, z) {
    const hills = Math.sin(x * 0.01) * Math.cos(z * 0.01) * 12 + Math.sin(x * 0.003) * Math.sin(z * 0.003) * 35 + Math.cos(x * 0.025) * Math.sin(z * 0.025) * 4;
    const pathX = getPathOffsetX(z);
    const dist = Math.abs(x - pathX);
    const trailWidth = 8;
    const blendWidth = 6;
    let height = hills;
    if (dist < trailWidth + blendWidth) {
      const t = Math.max(0, Math.min(1, (dist - trailWidth) / blendWidth));
      const smoothT = t * t * (3 - 2 * t);
      const pathHeight = hills * 0.2 - 0.5;
      height = pathHeight * (1 - smoothT) + hills * smoothT;
    }
    return height;
  }
  function distanceToPath(x, z) {
    const pathX = getPathOffsetX(z);
    return Math.abs(x - pathX);
  }
  function buildTerrain(scene, biome = {}) {
    const terrainGroup = new THREE.Group;
    terrainGroup.name = "TerrainGroup";
    const groundColor = biome.groundColor || 1467700;
    const size = 600;
    const segments = 120;
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    geometry.rotateX(-Math.PI / 2);
    const posAttr = geometry.attributes.position;
    const colors = [];
    const grassCol = new THREE.Color(groundColor);
    const dirtCol = new THREE.Color(7877903);
    const rockCol = new THREE.Color(3621201);
    const tempCol = new THREE.Color;
    for (let i = 0;i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = getTerrainHeight(vx, vz);
      posAttr.setY(i, vy);
      const dist = distanceToPath(vx, vz);
      if (dist < 7) {
        tempCol.copy(dirtCol);
      } else if (vy > 25) {
        tempCol.copy(rockCol);
      } else {
        const noiseVar = Math.sin(vx * 0.1) * Math.cos(vz * 0.1) * 0.05;
        tempCol.copy(grassCol).offsetHSL(0, 0, noiseVar);
      }
      colors.push(tempCol.r, tempCol.g, tempCol.b);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.05,
      flatShading: true
    });
    const terrainMesh = new THREE.Mesh(geometry, material);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = true;
    terrainGroup.add(terrainMesh);
    const treeGroup = new THREE.Group;
    treeGroup.name = "ForestTrees";
    const trunkMat = new THREE.MeshStandardMaterial({ color: 4528643, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: biome.fogColor || 1332013, roughness: 0.7 });
    const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 3, 5);
    const foliageGeo = new THREE.ConeGeometry(2.5, 6, 6);
    const numTrees = 350;
    for (let i = 0;i < numTrees; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 25 + Math.random() * 260;
      const tx = Math.cos(angle) * radius + (Math.random() - 0.5) * 40;
      const tz = Math.sin(angle) * radius + (Math.random() - 0.5) * 40;
      if (distanceToPath(tx, tz) > 12) {
        const ty = getTerrainHeight(tx, tz);
        const singleTree = new THREE.Group;
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.5;
        trunk.castShadow = true;
        singleTree.add(trunk);
        const foliage = new THREE.Mesh(foliageGeo, foliageMat);
        foliage.position.y = 4.5;
        foliage.castShadow = true;
        singleTree.add(foliage);
        const scale = 0.6 + Math.random() * 1.2;
        singleTree.scale.set(scale, scale, scale);
        singleTree.position.set(tx, ty, tz);
        singleTree.rotation.y = Math.random() * Math.PI * 2;
        treeGroup.add(singleTree);
      }
    }
    terrainGroup.add(treeGroup);
    scene.add(terrainGroup);
    return {
      group: terrainGroup,
      mesh: terrainMesh,
      update: (dt) => {}
    };
  }
  function updateTerrainAtmosphere(scene, biome) {
    if (!scene)
      return;
    const fogColor = biome.fogColor || 1332013;
    const skyColor = biome.skyColor || 8843180;
    scene.background = new THREE.Color(skyColor);
    if (scene.fog) {
      scene.fog.color.setHex(fogColor);
    } else {
      scene.fog = new THREE.FogExp2(fogColor, 0.003);
    }
  }

  // js/wildlife.js
  var THREE2 = globalThis.THREE;

  class Wildlife {
    constructor(scene) {
      this.scene = scene;
      this.animals = [];
      this.init();
    }
    init() {
      const birdGeometry = new THREE2.SphereGeometry(0.2, 8, 8);
      const birdMaterial = new THREE2.MeshStandardMaterial({ color: 8965375 });
      this.animals.push(new THREE2.Mesh(birdGeometry, birdMaterial));
      this.animals[0].position.set(10, 5, 5);
      this.scene.add(...this.animals);
    }
    animate(delta) {
      this.animals.forEach((animal, index) => {
        animal.position.y += Math.sin(Date.now() * 0.001 + index) * 0.01;
        animal.position.x += Math.cos(Date.now() * 0.001 + index) * 0.01;
      });
    }
  }

  // js/cyclist.js
  function buildCyclist() {
    const group = new THREE.Group;
    const frameMat = new THREE.MeshStandardMaterial({ color: 1981066, roughness: 0.3, metalness: 0.8 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 13751771, roughness: 0.1, metalness: 0.9 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: 1120295, roughness: 0.9 });
    const spokesMat = new THREE.MeshBasicMaterial({ color: 10265519, wireframe: true });
    const seatMat = new THREE.MeshStandardMaterial({ color: 2042167, roughness: 0.6 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 16498468, roughness: 0.5 });
    const jerseyMat = new THREE.MeshStandardMaterial({ color: 14427686, roughness: 0.4 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: 2042167, roughness: 0.5 });
    const wheelRadius = 0.35;
    const wheelWidth = 0.05;
    const tireGeo = new THREE.TorusGeometry(wheelRadius, wheelWidth, 16, 32);
    const rimGeo = new THREE.CylinderGeometry(wheelRadius - 0.02, wheelRadius - 0.02, wheelWidth * 0.8, 16);
    rimGeo.rotateX(Math.PI / 2);
    const rearWheelGroup = new THREE.Group;
    const rearTire = new THREE.Mesh(tireGeo, rubberMat);
    rearTire.rotateY(Math.PI / 2);
    const rearRim = new THREE.Mesh(rimGeo, spokesMat);
    rearRim.rotateY(Math.PI / 2);
    rearWheelGroup.add(rearTire, rearRim);
    rearWheelGroup.position.set(0, wheelRadius, -0.9);
    group.add(rearWheelGroup);
    const frontWheelGroup = new THREE.Group;
    const frontTire = new THREE.Mesh(tireGeo, rubberMat);
    frontTire.rotateY(Math.PI / 2);
    const frontRim = new THREE.Mesh(rimGeo, spokesMat);
    frontRim.rotateY(Math.PI / 2);
    frontWheelGroup.add(frontTire, frontRim);
    frontWheelGroup.position.set(0, wheelRadius, 0.9);
    group.add(frontWheelGroup);
    const createTube = (radius, length, mat) => {
      const geo = new THREE.CylinderGeometry(radius, radius, length, 8);
      return new THREE.Mesh(geo, mat);
    };
    const chainstay = createTube(0.02, 0.9, frameMat);
    chainstay.rotation.x = Math.PI / 2;
    chainstay.position.set(0, wheelRadius, -0.45);
    group.add(chainstay);
    const seatTube = createTube(0.025, 0.6, frameMat);
    seatTube.rotation.z = -0.2;
    seatTube.position.set(0, 0.45, -0.3);
    group.add(seatTube);
    const downTube = createTube(0.03, 0.75, frameMat);
    downTube.rotation.x = 0.4;
    downTube.rotation.z = 0.3;
    downTube.position.set(0, 0.4, 0.3);
    group.add(downTube);
    const topTube = createTube(0.025, 0.65, frameMat);
    topTube.rotation.x = Math.PI / 2;
    topTube.position.set(0, 0.72, 0);
    group.add(topTube);
    const fork = createTube(0.02, 0.7, chromeMat);
    fork.rotation.x = -0.3;
    fork.position.set(0, 0.55, 0.75);
    const forkGroup = new THREE.Group;
    forkGroup.add(fork);
    forkGroup.position.set(0, 0, 0);
    group.add(forkGroup);
    const handlebarBar = createTube(0.015, 0.5, chromeMat);
    handlebarBar.rotation.y = Math.PI / 2;
    const stem = createTube(0.02, 0.15, chromeMat);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 0.85, 0.7);
    handlebarBar.position.set(0, 0.9, 0.75);
    group.add(stem, handlebarBar);
    const seatGeo = new THREE.BoxGeometry(0.12, 0.05, 0.25);
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, 0.78, -0.3);
    seat.rotation.x = 0.1;
    group.add(seat);
    const crankRadius = 0.15;
    const crankGeo = new THREE.CylinderGeometry(crankRadius, crankRadius, 0.02, 16);
    crankGeo.rotateX(Math.PI / 2);
    const crankset = new THREE.Mesh(crankGeo, chromeMat);
    crankset.position.set(0, 0.35, 0);
    group.add(crankset);
    const pedalLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), chromeMat);
    const pedalRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), chromeMat);
    pedalLeft.position.set(-0.15, 0.35, 0);
    pedalRight.position.set(0.15, 0.35, 0);
    group.add(pedalLeft, pedalRight);
    const riderGroup = new THREE.Group;
    const torsoGeo = new THREE.BoxGeometry(0.35, 0.55, 0.25);
    const torso = new THREE.Mesh(torsoGeo, jerseyMat);
    torso.position.set(0, 1.1, -0.15);
    torso.rotation.x = 0.5;
    riderGroup.add(torso);
    const headGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.set(0, 1.45, -0.05);
    riderGroup.add(head);
    const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8);
    const leftArm = new THREE.Mesh(armGeo, jerseyMat);
    leftArm.rotation.x = 1;
    leftArm.rotation.z = -0.3;
    leftArm.position.set(-0.2, 1.25, 0.3);
    const rightArm = new THREE.Mesh(armGeo, jerseyMat);
    rightArm.rotation.x = 1;
    rightArm.rotation.z = 0.3;
    rightArm.position.set(0.2, 1.25, 0.3);
    riderGroup.add(leftArm, rightArm);
    const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.6, 8);
    const leftLeg = new THREE.Mesh(legGeo, shortsMat);
    leftLeg.rotation.x = 0.3;
    leftLeg.position.set(-0.12, 0.75, -0.1);
    const rightLeg = new THREE.Mesh(legGeo, shortsMat);
    rightLeg.rotation.x = -0.3;
    rightLeg.position.set(0.12, 0.75, 0);
    riderGroup.add(leftLeg, rightLeg);
    group.add(riderGroup);
    group.userData = {
      rearWheel: rearWheelGroup,
      frontWheel: frontWheelGroup,
      pedals: [pedalLeft, pedalRight],
      crank: crankset,
      rider: riderGroup,
      fork: forkGroup
    };
    return group;
  }
  function animateCyclist(group, dt, speed, steering) {
    if (!group || !group.userData)
      return;
    const { rearWheel, frontWheel, pedals, crank, rider, fork } = group.userData;
    const wheelRotationDelta = speed * dt / 0.35;
    if (rearWheel)
      rearWheel.children[0].rotation.z -= wheelRotationDelta;
    if (frontWheel)
      frontWheel.children[0].rotation.z -= wheelRotationDelta;
    if (pedals && pedals.length === 2 && crank) {
      const pedalAngle = performance.now() * 0.005 * (speed + 1);
      pedals[0].position.y = 0.35 + Math.sin(pedalAngle) * 0.15;
      pedals[0].position.z = Math.cos(pedalAngle) * 0.15;
      pedals[1].position.y = 0.35 + Math.sin(pedalAngle + Math.PI) * 0.15;
      pedals[1].position.z = Math.cos(pedalAngle + Math.PI) * 0.15;
    }
    if (rider) {
      rider.rotation.z = -steering * 0.4;
      group.rotation.y += steering * dt * 2;
    }
    if (fork) {
      fork.rotation.y = steering * 0.8;
    }
  }

  // js/movement.js
  var DEFAULT_PHYSICS_CONFIG = {
    maxSpeed: 15,
    acceleration: 8,
    braking: 12,
    friction: 4,
    turnSpeed: 2.5,
    gravity: 9.81,
    jumpForce: 6,
    elevationSpeed: 5
  };
  function createMovementState() {
    return {
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      heading: 0,
      roll: 0,
      pitch: 0,
      speed: 0,
      grounded: true,
      airborneTime: 0
    };
  }
  function parseInput(keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    space: false,
    e: false,
    q: false
  }) {
    return {
      forward: !!(keys.w || keys.W || keys.ArrowUp),
      backward: !!(keys.s || keys.S || keys.ArrowDown),
      left: !!(keys.a || keys.A || keys.ArrowLeft),
      right: !!(keys.d || keys.D || keys.ArrowRight),
      jump: !!(keys.space || keys.Space || keys[" "]),
      ascend: !!(keys.e || keys.E),
      descend: !!(keys.q || keys.Q)
    };
  }
  function step(state, input, terrainFn = null, dt = 0.016, config = DEFAULT_PHYSICS_CONFIG) {
    const cfg = { ...DEFAULT_PHYSICS_CONFIG, ...config || {} };
    const st = { ...state };
    let turnInput = 0;
    if (input.left)
      turnInput += 1;
    if (input.right)
      turnInput -= 1;
    const speedRatio = Math.min(Math.abs(st.speed) / cfg.maxSpeed, 1);
    st.heading += turnInput * cfg.turnSpeed * speedRatio * dt;
    const targetRoll = -turnInput * speedRatio * 0.5;
    st.roll += (targetRoll - st.roll) * Math.min(dt * 10, 1);
    let accel = 0;
    if (input.forward)
      accel += cfg.acceleration;
    if (input.backward)
      accel -= cfg.braking;
    if (accel !== 0) {
      st.speed += accel * dt;
    } else {
      const frictionDecel = Math.sign(st.speed) * cfg.friction * dt;
      if (Math.abs(st.speed) <= Math.abs(frictionDecel)) {
        st.speed = 0;
      } else {
        st.speed -= frictionDecel;
      }
    }
    st.speed = Math.max(-cfg.maxSpeed * 0.5, Math.min(cfg.maxSpeed, st.speed));
    st.vx = Math.sin(st.heading) * st.speed;
    st.vz = Math.cos(st.heading) * st.speed;
    st.x += st.vx * dt;
    st.z += st.vz * dt;
    const groundY = typeof terrainFn === "function" ? terrainFn(st.x, st.z) : 0;
    if (st.grounded) {
      st.y = groundY;
      st.vy = 0;
      if (input.jump) {
        st.vy = cfg.jumpForce;
        st.grounded = false;
        st.airborneTime = 0;
      } else if (input.ascend) {
        st.y += cfg.elevationSpeed * dt;
      } else if (input.descend) {
        st.y -= cfg.elevationSpeed * dt;
      }
    } else {
      st.vy -= cfg.gravity * dt;
      st.y += st.vy * dt;
      st.airborneTime += dt;
      if (st.y <= groundY) {
        st.y = groundY;
        st.vy = 0;
        st.grounded = true;
        st.airborneTime = 0;
      }
    }
    return st;
  }

  // js/hud.js
  class HUD {
    constructor(onGlobeClick) {
      this.onGlobeClick = onGlobeClick;
      this.container = null;
      this.coordEl = null;
      this.speedEl = null;
      this.biomeEl = null;
      this.initUI();
    }
    initUI() {
      this.container = document.createElement("div");
      this.container.id = "game-hud";
      this.container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            pointer-events: none; font-family: monospace; z-index: 999;
            color: #fff; box-sizing: border-box; padding: 20px;
            display: flex; flex-direction: column; justify-content: space-between;
        `;
      const topPanel = document.createElement("div");
      topPanel.style.cssText = `
            background: rgba(17, 24, 39, 0.75); padding: 15px; border-radius: 8px;
            border: 1px solid rgba(255,255,255,0.1); width: 280px; pointer-events: auto;
            backdrop-filter: blur(4px);
        `;
      this.coordEl = document.createElement("div");
      this.coordEl.style.cssText = "margin-bottom: 8px; font-size: 14px;";
      this.coordEl.innerHTML = "X: 0.0 | Y: 0.0 | Z: 0.0";
      this.speedEl = document.createElement("div");
      this.speedEl.style.cssText = "margin-bottom: 8px; font-size: 16px; font-weight: bold; color: #38bdf8;";
      this.speedEl.innerHTML = "Speed: 0.0 km/h";
      this.biomeEl = document.createElement("div");
      this.biomeEl.style.cssText = "font-size: 15px; color: #4ade80; margin-bottom: 12px;";
      this.biomeEl.innerHTML = "Biome: Amazon";
      const globeBtn = document.createElement("button");
      globeBtn.textContent = "\uD83C\uDF10 Globe Map (G)";
      globeBtn.style.cssText = `
            background: #2563eb; color: white; border: none; padding: 8px 14px;
            border-radius: 6px; cursor: pointer; font-weight: bold; width: 100%;
            font-family: inherit; transition: background 0.2s;
        `;
      globeBtn.onmouseover = () => globeBtn.style.background = "#1d4ed8";
      globeBtn.onmouseout = () => globeBtn.style.background = "#2563eb";
      globeBtn.onclick = () => {
        if (this.onGlobeClick)
          this.onGlobeClick();
      };
      topPanel.appendChild(this.coordEl);
      topPanel.appendChild(this.speedEl);
      topPanel.appendChild(this.biomeEl);
      topPanel.appendChild(globeBtn);
      const legendPanel = document.createElement("div");
      legendPanel.style.cssText = `
            align-self: flex-end; background: rgba(17, 24, 39, 0.75); padding: 15px;
            border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); font-size: 13px;
            backdrop-filter: blur(4px); pointer-events: auto; max-width: 320px;
        `;
      legendPanel.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 6px; border-bottom: 1px solid #374151; padding-bottom: 4px;">Controls</div>
            <div><b>WASD / Arrows:</b> Drive / Steer</div>
            <div><b>Space:</b> Jump</div>
            <div><b>E / Q:</b> Glide Up / Down</div>
            <div><b>G:</b> Open Globe Map</div>
            <div><b>Mouse Drag:</b> Look Around</div>
        `;
      this.container.appendChild(topPanel);
      this.container.appendChild(legendPanel);
      document.body.appendChild(this.container);
    }
    updateHUD({ x, y, z, speed, biome }) {
      if (this.coordEl) {
        this.coordEl.innerHTML = `X: ${x.toFixed(1)} | Y: ${y.toFixed(1)} | Z: ${z.toFixed(1)}`;
      }
      if (this.speedEl) {
        const kmh = (speed * 3.6).toFixed(1);
        this.speedEl.innerHTML = `Speed: ${kmh} km/h`;
      }
      if (this.biomeEl && biome) {
        this.biomeEl.innerHTML = `Biome: ${biome}`;
      }
    }
  }

  // js/globe.js
  var BIOMES = [
    { name: "Amazon", lat: -3.4653, lng: -62.2159, fogColor: 1332013, skyColor: 8843180, groundColor: 1467700 },
    { name: "Serengeti", lat: -2.3333, lng: 34.8333, fogColor: 7877903, skyColor: 16707722, groundColor: 11817737 },
    { name: "Sundarbans", lat: 21.9497, lng: 89.1833, fogColor: 417606, skyColor: 10090212, groundColor: 292951 },
    { name: "Congo Basin", lat: -0.228, lng: 20.5107, fogColor: 988970, skyColor: 13362151, groundColor: 1976635 },
    { name: "Redwood Forest", lat: 41.2132, lng: -124.0046, fogColor: 1973067, skyColor: 14202110, groundColor: 3223169 }
  ];
  function convertWorldToGlobe(x, y, z) {
    const scale = 0.001;
    const lng = Math.max(-180, Math.min(180, x * scale * 10));
    const lat = Math.max(-90, Math.min(90, z * scale * 10));
    return { lat, lng };
  }

  class GlobeMap {
    constructor(onSelectBiome) {
      this.onSelectBiome = onSelectBiome;
      this.container = null;
      this.map = null;
      this.marker = null;
      this.biomeMarkers = [];
      this.isOpen = false;
      this.initUI();
    }
    initUI() {
      this.container = document.createElement("div");
      this.container.id = "globe-modal";
      this.container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0,0,0,0.85); z-index: 1000; display: none;
            justify-content: center; align-items: center; font-family: sans-serif;
        `;
      const inner = document.createElement("div");
      inner.style.cssText = `
            width: 90vw; height: 85vh; background: #111827; border-radius: 12px;
            overflow: hidden; display: flex; flex-direction: column; border: 1px solid #374151;
        `;
      const header = document.createElement("div");
      header.style.cssText = `
            padding: 15px 20px; background: #1f2937; color: #fff; display: flex;
            justify-content: space-between; align-items: center; border-bottom: 1px solid #374151;
        `;
      header.innerHTML = `<h2 style="margin:0; font-size: 18px;">Global Biome Navigation</h2>`;
      const closeBtn = document.createElement("button");
      closeBtn.textContent = "✕ Close (G)";
      closeBtn.style.cssText = `
            background: #ef4444; color: white; border: none; padding: 6px 12px;
            border-radius: 6px; cursor: pointer; font-weight: bold;
        `;
      closeBtn.onclick = () => this.toggle(false);
      header.appendChild(closeBtn);
      const mapDiv = document.createElement("div");
      mapDiv.id = "leaflet-map-container";
      mapDiv.style.cssText = `flex-grow: 1; width: 100%; background: #000;`;
      inner.appendChild(header);
      inner.appendChild(mapDiv);
      this.container.appendChild(inner);
      document.body.appendChild(this.container);
    }
    initLeaflet() {
      if (this.map)
        return;
      if (typeof L === "undefined") {
        console.error("Leaflet library not found!");
        return;
      }
      this.map = L.map("leaflet-map-container").setView([0, 0], 2);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap contributors"
      }).addTo(this.map);
      this.marker = L.marker([0, 0]).addTo(this.map).bindPopup("Rider Position");
      BIOMES.forEach((biome) => {
        const m = L.marker([biome.lat, biome.lng]).addTo(this.map).bindPopup(`<b>${biome.name} Biome</b><br><button id="btn-${biome.name.replace(/\\s+/g, "")}" style="margin-top:6px;padding:4px 8px;background:#2563eb;color:#fff;border:none;border-radius:4px;cursor:pointer;">Teleport here</button>`);
        m.on("popupopen", () => {
          const btn = document.getElementById(`btn-${biome.name.replace(/\\s+/g, "")}`);
          if (btn) {
            btn.onclick = () => {
              if (this.onSelectBiome)
                this.onSelectBiome(biome);
              this.toggle(false);
            };
          }
        });
        this.biomeMarkers.push(m);
      });
    }
    toggle(show) {
      this.isOpen = show !== undefined ? show : !this.isOpen;
      this.container.style.display = this.isOpen ? "flex" : "none";
      if (this.isOpen) {
        setTimeout(() => {
          this.initLeaflet();
          if (this.map)
            this.map.invalidateSize();
        }, 100);
      }
    }
    updateMarker(lat, lng) {
      if (this.marker) {
        this.marker.setLatLng([lat, lng]);
        if (this.isOpen && this.map) {
          this.map.panTo([lat, lng], { animate: true });
        }
      }
    }
    flyToBiome(biomeName) {
      const biome = BIOMES.find((b) => b.name.toLowerCase() === biomeName.toLowerCase());
      if (biome && this.map) {
        this.map.flyTo([biome.lat, biome.lng], 6, { duration: 2 });
      }
    }
  }

  // js/main.js
  var THREE3 = globalThis.THREE;
  function initGame() {
    if (!THREE3) {
      console.error("Three.js failed to load.");
      return;
    }
    const canvas = document.getElementById("three-canvas");
    const renderer = new THREE3.WebGLRenderer({
      canvas: canvas || undefined,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    if (!canvas) {
      renderer.domElement.id = "three-canvas";
      document.body.appendChild(renderer.domElement);
    }
    const scene = new THREE3.Scene;
    const activeBiome = { ...BIOMES[0] };
    scene.background = new THREE3.Color(activeBiome.skyColor);
    scene.fog = new THREE3.FogExp2(activeBiome.fogColor, 0.008);
    const camera = new THREE3.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const hemiLight = new THREE3.HemisphereLight(16777215, 1976635, 0.85);
    scene.add(hemiLight);
    const dirLight = new THREE3.DirectionalLight(16776171, 1.1);
    dirLight.position.set(40, 80, 30);
    dirLight.castShadow = true;
    scene.add(dirLight);
    let terrainGroup = buildTerrain(scene, activeBiome);
    const wildlife = new Wildlife(scene);
    const cyclistGroup = buildCyclist();
    scene.add(cyclistGroup);
    let state = createMovementState();
    state.y = getTerrainHeight(state.x, state.z);
    const globeMap = new GlobeMap((selectedBiome) => {
      Object.assign(activeBiome, selectedBiome);
      updateTerrainAtmosphere(scene, activeBiome);
      if (terrainGroup) {
        scene.remove(terrainGroup);
      }
      terrainGroup = buildTerrain(scene, activeBiome);
      state.x = 0;
      state.z = 0;
      state.y = getTerrainHeight(0, 0);
      state.speed = 0;
      hud.updateHUD({
        x: state.x,
        y: state.y,
        z: state.z,
        speed: state.speed,
        biome: activeBiome.name
      });
    });
    const hud = new HUD(() => globeMap.toggle());
    const keys = {};
    window.addEventListener("keydown", (e) => {
      const k = e.key === " " ? "space" : e.key;
      keys[k] = true;
      keys[e.code] = true;
      if (k === "g" || k === "G") {
        globeMap.toggle();
      }
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key === " " ? "space" : e.key;
      keys[k] = false;
      keys[e.code] = false;
    });
    let cameraYawOffset = 0;
    let cameraPitchOffset = 0.25;
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };
    renderer.domElement.addEventListener("mousedown", (e) => {
      isDragging = true;
      prevMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener("mouseup", () => {
      isDragging = false;
    });
    window.addEventListener("mousemove", (e) => {
      if (!isDragging)
        return;
      const dx = e.clientX - prevMouse.x;
      const dy = e.clientY - prevMouse.y;
      prevMouse = { x: e.clientX, y: e.clientY };
      cameraYawOffset -= dx * 0.005;
      cameraPitchOffset = Math.max(0.05, Math.min(1.1, cameraPitchOffset + dy * 0.004));
    });
    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
    let lastTime = performance.now();
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const input = parseInput(keys);
      state = step(state, input, getTerrainHeight, dt, DEFAULT_PHYSICS_CONFIG);
      const steering = (input.left ? 1 : 0) - (input.right ? 1 : 0);
      animateCyclist(cyclistGroup, dt, Math.abs(state.speed), steering);
      cyclistGroup.position.set(state.x, state.y, state.z);
      cyclistGroup.rotation.y = state.heading;
      cyclistGroup.rotation.z = state.roll || 0;
      wildlife.animate(dt);
      const camDist = 7.5;
      const totalYaw = state.heading + cameraYawOffset;
      const camX = state.x + Math.sin(totalYaw) * camDist * Math.cos(cameraPitchOffset);
      const camZ = state.z + Math.cos(totalYaw) * camDist * Math.cos(cameraPitchOffset);
      const camY = state.y + 2.2 + Math.sin(cameraPitchOffset) * camDist;
      camera.position.lerp(new THREE3.Vector3(camX, camY, camZ), Math.min(dt * 8, 1));
      camera.lookAt(state.x, state.y + 1.2, state.z);
      hud.updateHUD({
        x: state.x,
        y: state.y,
        z: state.z,
        speed: Math.abs(state.speed),
        biome: activeBiome.name
      });
      const { lat, lng } = convertWorldToGlobe(state.x, state.y, state.z);
      globeMap.updateMarker(lat, lng);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
  }
  if (document.readyState === "loading") {
    window.addEventListener("DOMContentLoaded", initGame);
  } else {
    initGame();
  }
})();
