/**
 * js/terrain.js
 * Procedural 3D open-world forest generation, elevation hills, winding safari trail,
 * biome atmosphere, and pure exported math functions.
 */

// Pure Math Functions for terrain, trail offset, and distance to path

/**
 * Calculates the lateral offset of the winding safari trail center X at a given world Z coordinate.
 * @param {number} z World Z coordinate
 * @returns {number} Center X offset of the path
 */
export const BIOMES = {
    Ocean: { color: 0x14532d, fogColor: 0x14532d, skyColor: 0x86efac },
    Ocean: { color: 0x14532d, fogColor: 0x14532d, skyColor: 0x86efac },
    Forest: { color: 0x228B22, fogColor: 0x228B22, skyColor: 0x86efac },
    Mountain: { color: 0x808080, fogColor: 0x808080, skyColor: 0x86efac }
};

export function getPathOffsetX(z) {
    return Math.sin(z * 0.005) * 45 + Math.sin(z * 0.002) * 80;
}

/**
 * Calculates the terrain elevation height at given world (x, z) coordinates.
 * Incorporates multi-octave rolling hills and smooth depression/flattening along the safari trail.
 * @param {number} x World X coordinate
 * @param {number} z World Z coordinate
 * @returns {number} Terrain height Y
 */
export function getTerrainHeight(x, z) {
    // Base rolling hills using sine/cosine combinations simulating Perlin-like noise
    const hills = Math.sin(x * 0.01) * Math.cos(z * 0.01) * 12
                + Math.sin(x * 0.003) * Math.sin(z * 0.003) * 35
                + Math.cos(x * 0.025) * Math.sin(z * 0.025) * 4;

    // Trail blending
    const pathX = getPathOffsetX(z);
    const dist = Math.abs(x - pathX);
    const trailWidth = 8.0;
    const blendWidth = 6.0;

    let height = hills;
    if (dist < trailWidth + blendWidth) {
        // Smoothstep blend for trail depression / leveling
        const t = Math.max(0, Math.min(1, (dist - trailWidth) / blendWidth));
        const smoothT = t * t * (3 - 2 * t);
        // Slight depression for the dirt path
        const pathHeight = hills * 0.2 - 0.5;
        height = pathHeight * (1 - smoothT) + hills * smoothT;
    }

    return height;
}

/**
 * Calculates the shortest distance from world (x, z) to the winding safari path centerline.
 * @param {number} x World X coordinate
 * @param {number} z World Z coordinate
 * @returns {number} Distance in world units
 */
export function distanceToPath(x, z) {
    const pathX = getPathOffsetX(z);
    return Math.abs(x - pathX);
}

/**
 * Builds the 3D procedural terrain, winding trail, and forest environment in the Three.js scene.
 * @param {THREE.Scene} scene Three.js scene
 * @param {Object} biome Biome configuration object (fogColor, groundColor, etc.)
 * @returns {Object} Terrain reference object with mesh and cleanup/update handles
 */
export function buildTerrain(scene, biome = {}) {
    const terrainGroup = new THREE.Group();
    terrainGroup.name = "TerrainGroup";

    const groundColor = biome.groundColor || 0x166534;

    // 1. Large Ground Mesh with Vertex Displacements
    const size = 600;
    const segments = 120;
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    geometry.rotateX(-Math.PI / 2);

    const posAttr = geometry.attributes.position;
    const colors = [];

    const grassCol = new THREE.Color(groundColor);
    const dirtCol = new THREE.Color(0x78350f);
    const rockCol = new THREE.Color(0x374151);
    const tempCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const vy = getTerrainHeight(vx, vz);
        posAttr.setY(i, vy);

        // Vertex coloring based on path proximity and slope/height
        const dist = distanceToPath(vx, vz);
        if (dist < 7.0) {
            tempCol.copy(dirtCol);
        } else if (vy > 25) {
            // Rocky peaks
            tempCol.copy(rockCol);
        } else {
            // Grass with slight variation
            const noiseVar = (Math.sin(vx * 0.1) * Math.cos(vz * 0.1)) * 0.05;
            tempCol.copy(grassCol).offsetHSL(0, 0, noiseVar);
        }
        colors.push(tempCol.r, tempCol.g, tempCol.b);
    }

    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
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

    // 2. Procedural Forest Trees & Rocks Scatter
    const treeGroup = new THREE.Group();
    treeGroup.name = "ForestTrees";

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const foliageMat = new THREE.MeshStandardMaterial({ color: biome.fogColor || 0x14532d, roughness: 0.7 });

    // Reusable low-poly tree geometries
    const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 3, 5);
    const foliageGeo = new THREE.ConeGeometry(2.5, 6, 6);

    const numTrees = 350;
    for (let i = 0; i < numTrees; i++) {
        // Scatter across the world, avoiding the immediate path corridor
        const angle = Math.random() * Math.PI * 2;
        const radius = 25 + Math.random() * 260;
        const tx = Math.cos(angle) * radius + (Math.random() - 0.5) * 40;
        const tz = Math.sin(angle) * radius + (Math.random() - 0.5) * 40;

        if (distanceToPath(tx, tz) > 12) {
            const ty = getTerrainHeight(tx, tz);
            
            const singleTree = new THREE.Group();
            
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
        update: (dt) => {
            // Optional time-based atmosphere updates if needed
        }
    };
}

/**
 * Updates scene atmosphere (fog and background color) based on biome settings.
 * @param {THREE.Scene} scene Three.js scene
 * @param {Object} biome Biome configuration object
 */
export function updateTerrainAtmosphere(scene, biome) {
    if (!scene) return;
    const fogColor = biome.fogColor || 0x14532d;
    const skyColor = biome.skyColor || 0x86efac;

    scene.background = new THREE.Color(skyColor);
    if (scene.fog) {
        scene.fog.color.setHex(fogColor);
    } else {
        scene.fog = new THREE.FogExp2(fogColor, 0.003);
    }
}
