const THREE = globalThis.THREE;

import {
    buildTerrain,
    getTerrainHeight,
    updateTerrainAtmosphere,
} from './terrain.js';
import { Wildlife } from './wildlife.js';
import { buildCyclist, animateCyclist } from './cyclist.js';
import {
    createMovementState,
    parseInput,
    step,
    DEFAULT_PHYSICS_CONFIG,
} from './movement.js';
import { HUD } from './hud.js';
import { BIOMES, convertWorldToGlobe, GlobeMap } from './globe.js';

function initGame() {
    if (!THREE) {
        console.error('Three.js failed to load.');
        return;
    }

    const canvas = document.getElementById('three-canvas');
    const renderer = new THREE.WebGLRenderer({
        canvas: canvas || undefined,
        antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    if (!canvas) {
        renderer.domElement.id = 'three-canvas';
        document.body.appendChild(renderer.domElement);
    }

    const scene = new THREE.Scene();
    const activeBiome = { ...BIOMES[0] };
    scene.background = new THREE.Color(activeBiome.skyColor);
    scene.fog = new THREE.FogExp2(activeBiome.fogColor, 0.008);

    const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 1.1);
    dirLight.position.set(40, 80, 30);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // World: Terrain + Forest + Path + Wildlife + Cyclist
    let terrainGroup = buildTerrain(scene, activeBiome);
    const wildlife = new Wildlife(scene);
    const cyclistGroup = buildCyclist();
    scene.add(cyclistGroup);

    // Movement state
    let state = createMovementState();
    state.y = getTerrainHeight(state.x, state.z);

    // UI: Globe & HUD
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
            biome: activeBiome.name,
        });
    });

    const hud = new HUD(() => globeMap.toggle());

    // Input tracking
    const keys = {};
    window.addEventListener('keydown', (e) => {
        const k = e.key === ' ' ? 'space' : e.key;
        keys[k] = true;
        keys[e.code] = true;
        if (k === 'g' || k === 'G') {
            globeMap.toggle();
        }
    });
    window.addEventListener('keyup', (e) => {
        const k = e.key === ' ' ? 'space' : e.key;
        keys[k] = false;
        keys[e.code] = false;
    });

    // Mouse-drag camera orbit offset
    let cameraYawOffset = 0;
    let cameraPitchOffset = 0.25;
    let isDragging = false;
    let prevMouse = { x: 0, y: 0 };

    renderer.domElement.addEventListener('mousedown', (e) => {
        isDragging = true;
        prevMouse = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => {
        isDragging = false;
    });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - prevMouse.x;
        const dy = e.clientY - prevMouse.y;
        prevMouse = { x: e.clientX, y: e.clientY };
        cameraYawOffset -= dx * 0.005;
        cameraPitchOffset = Math.max(
            0.05,
            Math.min(1.1, cameraPitchOffset + dy * 0.004)
        );
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Main loop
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

        // GTA-style third-person chase camera
        const camDist = 7.5;
        const totalYaw = state.heading + cameraYawOffset;
        const camX = state.x + Math.sin(totalYaw) * camDist * Math.cos(cameraPitchOffset);
        const camZ = state.z + Math.cos(totalYaw) * camDist * Math.cos(cameraPitchOffset);
        const camY = state.y + 2.2 + Math.sin(cameraPitchOffset) * camDist;

        camera.position.lerp(new THREE.Vector3(camX, camY, camZ), Math.min(dt * 8, 1));
        camera.lookAt(state.x, state.y + 1.2, state.z);

        hud.updateHUD({
            x: state.x,
            y: state.y,
            z: state.z,
            speed: Math.abs(state.speed),
            biome: activeBiome.name,
        });

        const { lat, lng } = convertWorldToGlobe(state.x, state.y, state.z);
        globeMap.updateMarker(lat, lng);

        renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
}

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}
