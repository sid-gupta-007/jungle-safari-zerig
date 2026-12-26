import * as THREE from 'three';
import { createTerrain, getTerrainHeight, getPathOffsetX, distanceToPath, BIOMES } from './terrain.js';
import { createMovementState, updateMovement, resetMovement } from './movement.js';
import { createCyclist, updateCyclistAnimation } from './cyclist.js';
import { createHUD, updateHUD } from './hud.js';
import { createGlobeMap, convertWorldToGlobe, convertGlobeToWorld } from './globe.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Scene, Camera, Renderer setup
    const container = document.getElementById('canvas-container');
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcce0ff);
    scene.fog = new THREE.FogExp2(0xcce0ff, 0.005);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(100, 200, 100);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 600;
    const d = 150;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Hemisphere light for natural sky/ground gradient
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
    hemiLight.position.set(0, 300, 0);
    scene.add(hemiLight);

    // 3. Terrain & Environment
    const terrainGroup = createTerrain();
    scene.add(terrainGroup);

    // 4. Cyclist & Avatar
    const cyclistGroup = createCyclist();
    scene.add(cyclistGroup);

    // 5. Movement State & Input Handling
    const movementState = createMovementState();
    const keysPressed = {};

    window.addEventListener('keydown', (e) => {
        keysPressed[e.code] = true;
        if (e.code === 'KeyG') {
            globeMap.toggleModal();
        }
        if (e.code === 'KeyR') {
            resetMovement(movementState, 0, 0);
        }
    });

    window.addEventListener('keyup', (e) => {
        keysPressed[e.code] = false;
    });

    // Mouse drag look
    let isMouseDown = false;
    let mouseX = 0;
    let mouseY = 0;
    let cameraYaw = 0;
    let cameraPitch = 0.3; // slightly elevated default

    window.addEventListener('mousedown', (e) => {
        if (e.button === 0 && e.target === renderer.domElement) {
            isMouseDown = true;
            mouseX = e.clientX;
            mouseY = e.clientY;
        }
    });

    window.addEventListener('mouseup', () => {
        isMouseDown = false;
    });

    window.addEventListener('mousemove', (e) => {
        if (!isMouseDown) return;
        const deltaX = e.clientX - mouseX;
        const deltaY = e.clientY - mouseY;
        mouseX = e.clientX;
        mouseY = e.clientY;

        cameraYaw -= deltaX * 0.005;
        cameraPitch = Math.max(-0.2, Math.min(1.2, cameraPitch + deltaY * 0.005));
    });

    // 6. HUD Setup
    const hud = createHUD();

    // 7. Globe & Leaflet Map Setup
    const globeMap = createGlobeMap({
        onTeleport: (worldX, worldZ, biomeKey) => {
            resetMovement(movementState, worldX, worldZ);
            cyclistGroup.position.set(worldX, getTerrainHeight(worldX, worldZ), worldZ);
            
            // Adjust lighting or fog based on biome if desired
            if (BIOMES[biomeKey]) {
                const b = BIOMES[biomeKey];
                scene.background.setHex(b.skyColor);
                scene.fog.color.setHex(b.skyColor);
            }
        }
    });

    // Wire HUD toggle button
    const btnToggleMap = document.getElementById('btn-toggle-map');
    if (btnToggleMap) {
        btnToggleMap.addEventListener('click', () => {
            globeMap.toggleModal();
        });
    }

    // 8. Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // 9. Main Animation Loop
    let lastTime = performance.now();

    function animate(currentTime) {
        requestAnimationFrame(animate);

        const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
        lastTime = currentTime;

        // Update movement physics
        updateMovement(movementState, keysPressed, dt);

        // Position cyclist
        cyclistGroup.position.set(movementState.x, movementState.y, movementState.z);
        cyclistGroup.rotation.y = movementState.heading;

        // Update pedal / wheel / lean animations
        updateCyclistAnimation(cyclistGroup, movementState, dt);

        // Update camera (chase cam with mouse orbit)
        const targetX = movementState.x - Math.sin(movementState.heading) * 6;
        const targetZ = movementState.z - Math.cos(movementState.heading) * 6;
        const targetY = movementState.y + 2.5;

        // Smooth camera damping
        const camDist = 7;
        const idealCamX = movementState.x - Math.sin(cameraYaw + movementState.heading) * camDist;
        const idealCamZ = movementState.z - Math.cos(cameraYaw + movementState.heading) * camDist;
        const idealCamY = movementState.y + 2 + cameraPitch * 3;

        camera.position.lerp(new THREE.Vector3(idealCamX, idealCamY, idealCamZ), 0.1);
        camera.lookAt(movementState.x, movementState.y + 1, movementState.z);

        // Update directional light position to follow cyclist for crisp shadows
        dirLight.position.set(movementState.x + 100, movementState.y + 200, movementState.z + 100);
        dirLight.target.position.set(movementState.x, movementState.y, movementState.z);
        dirLight.target.updateMatrixWorld();

        // Update HUD telemetry
        const latLng = convertWorldToGlobe(movementState.x, movementState.z);
        updateHUD(hud, {
            lat: latLng.lat,
            lng: latLng.lng,
            speed: movementState.speed * 3.6, // km/h
            altitude: movementState.y,
            gear: movementState.gear,
            stamina: movementState.stamina,
            biome: movementState.currentBiome || 'temperate'
        });

        renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
});
