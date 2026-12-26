/**
 * js/movement.js
 * Pure X/Y/Z axis bicycle movement and physics controller supporting W/S/A/D/Space/E/Q,
 * gravity, and terrain collision detection with testable pure update/step functions.
 */

export const DEFAULT_PHYSICS_CONFIG = {
    maxSpeed: 15.0,
    acceleration: 8.0,
    braking: 12.0,
    friction: 4.0,
    turnSpeed: 2.5,
    gravity: 9.81,
    jumpForce: 6.0,
    elevationSpeed: 5.0
};

/**
 * Creates initial movement state for the bicycle.
 * @returns {Object} Initial state
 */
export function createMovementState() {
    return {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        heading: 0,     // Yaw angle in radians
        roll: 0,        // Bicycle lean angle in radians
        pitch: 0,       // Terrain incline pitch
        speed: 0,
        grounded: true,
        airborneTime: 0
    };
}

/**
 * Parses keyboard input flags into control actions.
 * Supports W/S/A/D, Space (jump), E (ascend/fly up), Q (descend/fly down).
 * 
 * @param {Object} keys - Map of active keys, e.g. { w: true, a: false, ... } or action flags
 * @returns {Object} Normalized control inputs
 */
export function parseInput(keys = {
    w: false, a: false, s: false, d: false,
    space: false, e: false, q: false
}) {}) {
    return {
        forward: !!(keys.w || keys.W || keys.ArrowUp),
        backward: !!(keys.s || keys.S || keys.ArrowDown),
        left: !!(keys.a || keys.A || keys.ArrowLeft),
        right: !!(keys.d || keys.D || keys.ArrowRight),
        jump: !!(keys.space || keys.Space || keys[' ']),
        ascend: !!(keys.e || keys.E),
        descend: !!(keys.q || keys.Q)
    };
}

/**
 * Performs a pure physics step for the bicycle.
 * 
 * @param {Object} state - Current movement state
 * @param {Object} input - Parsed input controls
 * @param {Function} [terrainFn] - Optional function (x, z) => elevation y
 * @param {number} [dt=0.016] - Delta time in seconds
 * @param {Object} [config] - Physics configuration overrides
 * @returns {Object} Updated movement state
 */
export function step(state, input, terrainFn = null, dt = 0.016, config = DEFAULT_PHYSICS_CONFIG) {
    const cfg = { ...DEFAULT_PHYSICS_CONFIG, ...(config || {}) };
    const st = { ...state };

    // 1. Steering & Heading
    let turnInput = 0;
    if (input.left) turnInput += 1;
    if (input.right) turnInput -= 1;

    // Turning effectiveness scales with forward speed
    const speedRatio = Math.min(Math.abs(st.speed) / cfg.maxSpeed, 1.0);
    st.heading += turnInput * cfg.turnSpeed * speedRatio * dt;

    // Target lean/roll based on turning and speed
    const targetRoll = -turnInput * speedRatio * 0.5;
    st.roll += (targetRoll - st.roll) * Math.min(dt * 10.0, 1.0);

    // 2. Acceleration & Braking
    let accel = 0;
    if (input.forward) accel += cfg.acceleration;
    if (input.backward) accel -= cfg.braking;

    if (accel !== 0) {
        st.speed += accel * dt;
    } else {
        // Natural friction/drag
        const frictionDecel = Math.sign(st.speed) * cfg.friction * dt;
        if (Math.abs(st.speed) <= Math.abs(frictionDecel)) {
            st.speed = 0;
        } else {
            st.speed -= frictionDecel;
        }
    }

    // Clamp speed
    st.speed = Math.max(-cfg.maxSpeed * 0.5, Math.min(cfg.maxSpeed, st.speed));

    // 3. Velocity vector in X/Z plane
    st.vx = Math.sin(st.heading) * st.speed;
    st.vz = Math.cos(st.heading) * st.speed;

    // Update horizontal position
    st.x += st.vx * dt;
    st.z += st.vz * dt;

    // 4. Vertical physics & Terrain Collision
    const groundY = typeof terrainFn === 'function' ? terrainFn(st.x, st.z) : 0;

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
        // Airborne gravity simulation
        st.vy -= cfg.gravity * dt;
        st.y += st.vy * dt;
        st.airborneTime += dt;

        // Land on terrain
        if (st.y <= groundY) {
            st.y = groundY;
            st.vy = 0;
            st.grounded = true;
            st.airborneTime = 0;
        }
    }

    return st;
}
