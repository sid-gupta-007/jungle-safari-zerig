import * as THREE from 'three';

// Wildlife animation system
export class Wildlife {
  constructor(scene) {
    this.scene = scene;
    this.animals = [];
    this.init();
  }

  init() {
    // Create sample animals
    const birdGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    const birdMaterial = new THREE.MeshStandardMaterial({ color: 0x88ccff });
    this.animals.push(
      new THREE.Mesh(birdGeometry, birdMaterial)
    );

    // Position animals
    this.animals[0].position.set(10, 5, 5);

    // Add to scene
    this.scene.add(...this.animals);
  }

  animate(delta) {
    // Simple flying animation
    this.animals.forEach((animal, index) => {
      animal.position.y += Math.sin(Date.now() * 0.001 + index) * 0.01;
      animal.position.x += Math.cos(Date.now() * 0.001 + index) * 0.01;
    });
  }
}