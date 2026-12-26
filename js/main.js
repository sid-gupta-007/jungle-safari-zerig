import * as THREE from 'three';
import { BIOMES } from './globe.js';
import { initThree } from './three.js';
import { cyclist } from './cyclist.js';
import { hud } from './hud.js';
import { movement } from './movement.js';
import { globe } from './globe.js';

// Initialize Three.js
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('three-canvas') });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Initialize Globe
const globeInstance = new globe();

// Initialize Movement
const movementInstance = new movement();

// Initialize HUD
const hudInstance = new hud();

// Handle keyboard input
document.addEventListener('keydown', (event) => {
    movementInstance.handleKeydown(event);
    hudInstance.update();
});

// Toggle Globe Modal
document.getElementById('btn-toggle-globe').addEventListener('click', () => {
    globeInstance.toggleModal();
});

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    renderer.render(globeInstance.scene, globeInstance.camera);
}

animate();