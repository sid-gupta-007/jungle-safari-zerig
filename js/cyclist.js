/**
 * js/cyclist.js
 * Creates a detailed 3D bicycle and rider using Three.js, and provides animation.
 */

export function buildCyclist() {
    const group = new THREE.Group();

    // Materials
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.3, metalness: 0.8 }); // Blue frame
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.1, metalness: 0.9 }); // Handlebars/posts
    const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 }); // Tires
    const spokesMat = new THREE.MeshBasicMaterial({ color: 0x9ca3af, wireframe: true });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 }); // Saddle
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 }); // Rider skin/helmet
    const jerseyMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }); // Red jersey
    const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5 }); // Shorts

    // Bicycle Geometry & Parts
    // Wheels (Front & Rear)
    const wheelRadius = 0.35;
    const wheelWidth = 0.05;
    const tireGeo = new THREE.TorusGeometry(wheelRadius, wheelWidth, 16, 32);
    const rimGeo = new THREE.CylinderGeometry(wheelRadius - 0.02, wheelRadius - 0.02, wheelWidth * 0.8, 16);
    rimGeo.rotateX(Math.PI / 2);

    // Rear Wheel group
    const rearWheelGroup = new THREE.Group();
    const rearTire = new THREE.Mesh(tireGeo, rubberMat);
    rearTire.rotateY(Math.PI / 2);
    const rearRim = new THREE.Mesh(rimGeo, spokesMat);
    rearRim.rotateY(Math.PI / 2);
    rearWheelGroup.add(rearTire, rearRim);
    rearWheelGroup.position.set(0, wheelRadius, -0.9);
    group.add(rearWheelGroup);

    // Front Wheel group
    const frontWheelGroup = new THREE.Group();
    const frontTire = new THREE.Mesh(tireGeo, rubberMat);
    frontTire.rotateY(Math.PI / 2);
    const frontRim = new THREE.Mesh(rimGeo, spokesMat);
    frontRim.rotateY(Math.PI / 2);
    frontWheelGroup.add(frontTire, frontRim);
    frontWheelGroup.position.set(0, wheelRadius, 0.9);
    group.add(frontWheelGroup);

    // Frame tubes (Cylinders)
    const createTube = (radius, length, mat) => {
        const geo = new THREE.CylinderGeometry(radius, radius, length, 8);
        return new THREE.Mesh(geo, mat);
    };

    // Chainstay (bottom bracket to rear wheel axle)
    const chainstay = createTube(0.02, 0.9, frameMat);
    chainstay.rotation.x = Math.PI / 2;
    chainstay.position.set(0, wheelRadius, -0.45);
    group.add(chainstay);

    // Seat tube (bottom bracket to seat)
    const seatTube = createTube(0.025, 0.6, frameMat);
    seatTube.rotation.z = -0.2;
    seatTube.position.set(0, 0.45, -0.3);
    group.add(seatTube);

    // Down tube (bottom bracket to head tube)
    const downTube = createTube(0.03, 0.75, frameMat);
    downTube.rotation.x = 0.4;
    downTube.rotation.z = 0.3;
    downTube.position.set(0, 0.4, 0.3);
    group.add(downTube);

    // Top tube (seat tube to head tube)
    const topTube = createTube(0.025, 0.65, frameMat);
    topTube.rotation.x = Math.PI / 2;
    topTube.position.set(0, 0.72, 0.0);
    group.add(topTube);

    // Fork (head tube to front wheel axle)
    const fork = createTube(0.02, 0.7, chromeMat);
    fork.rotation.x = -0.3;
    fork.position.set(0, 0.55, 0.75);
    
    const forkGroup = new THREE.Group();
    forkGroup.add(fork);
    forkGroup.position.set(0, 0, 0);
    group.add(forkGroup);

    // Handlebars
    const handlebarBar = createTube(0.015, 0.5, chromeMat);
    handlebarBar.rotation.y = Math.PI / 2;
    const stem = createTube(0.02, 0.15, chromeMat);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 0.85, 0.7);
    handlebarBar.position.set(0, 0.9, 0.75);
    group.add(stem, handlebarBar);

    // Seat / Saddle
    const seatGeo = new THREE.BoxGeometry(0.12, 0.05, 0.25);
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, 0.78, -0.3);
    seat.rotation.x = 0.1;
    group.add(seat);

    // Pedals & Crankset
    const crankRadius = 0.15;
    const crankGeo = new THREE.CylinderGeometry(crankRadius, crankRadius, 0.02, 16);
    crankGeo.rotateX(Math.PI / 2);
    const crankset = new THREE.Mesh(crankGeo, chromeMat);
    crankset.position.set(0, 0.35, 0.0);
    group.add(crankset);

    const pedalLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), chromeMat);
    const pedalRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.12), chromeMat);
    pedalLeft.position.set(-0.15, 0.35, 0.0);
    pedalRight.position.set(0.15, 0.35, 0.0);
    group.add(pedalLeft, pedalRight);

    // Rider Structure
    const riderGroup = new THREE.Group();
    
    // Torso (Leaning forward)
    const torsoGeo = new THREE.BoxGeometry(0.35, 0.55, 0.25);
    const torso = new THREE.Mesh(torsoGeo, jerseyMat);
    torso.position.set(0, 1.1, -0.15);
    torso.rotation.x = 0.5;
    riderGroup.add(torso);

    // Head / Helmet
    const headGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.set(0, 1.45, -0.05);
    riderGroup.add(head);

    // Arms (Connecting shoulders to handlebars)
    const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8);
    const leftArm = new THREE.Mesh(armGeo, jerseyMat);
    leftArm.rotation.x = 1.0;
    leftArm.rotation.z = -0.3;
    leftArm.position.set(-0.2, 1.25, 0.3);

    const rightArm = new THREE.Mesh(armGeo, jerseyMat);
    rightArm.rotation.x = 1.0;
    rightArm.rotation.z = 0.3;
    rightArm.position.set(0.2, 1.25, 0.3);
    riderGroup.add(leftArm, rightArm);

    // Legs (Connecting hips to pedals)
    const legGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.6, 8);
    const leftLeg = new THREE.Mesh(legGeo, shortsMat);
    leftLeg.rotation.x = 0.3;
    leftLeg.position.set(-0.12, 0.75, -0.1);

    const rightLeg = new THREE.Mesh(legGeo, shortsMat);
    rightLeg.rotation.x = -0.3;
    rightLeg.position.set(0.12, 0.75, 0.0);
    riderGroup.add(leftLeg, rightLeg);

    group.add(riderGroup);

    // Save references for animation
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

export function animateCyclist(group, dt, speed, steering) {
    if (!group || !group.userData) return;
    const { rearWheel, frontWheel, pedals, crank, rider, fork } = group.userData;

    // Spin wheels proportional to speed
    const wheelRotationDelta = (speed * dt) / 0.35;
    if (rearWheel) rearWheel.children[0].rotation.z -= wheelRotationDelta;
    if (frontWheel) frontWheel.children[0].rotation.z -= wheelRotationDelta;

    // Spin pedals in circular motion
    if (pedals && pedals.length === 2 && crank) {
        const pedalAngle = performance.now() * 0.005 * (speed + 1);
        pedals[0].position.y = 0.35 + Math.sin(pedalAngle) * 0.15;
        pedals[0].position.z = Math.cos(pedalAngle) * 0.15;
        pedals[1].position.y = 0.35 + Math.sin(pedalAngle + Math.PI) * 0.15;
        pedals[1].position.z = Math.cos(pedalAngle + Math.PI) * 0.15;
    }

    // Lean rider & handlebars into turns based on steering input
    if (rider) {
        rider.rotation.z = -steering * 0.4;
        group.rotation.y += steering * dt * 2.0;
    }
    if (fork) {
        fork.rotation.y = steering * 0.8;
    }
}
