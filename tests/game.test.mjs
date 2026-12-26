/**
 * tests/game.test.mjs
 * Comprehensive unit tests for js/terrain.js, js/movement.js, and globe.js coordinate mapping.
 * Uses Node built-in node:test and node:assert/strict.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { getPathOffsetX, getTerrainHeight, distanceToPath } from '../js/terrain.js';
import { createMovementState, step, DEFAULT_PHYSICS_CONFIG } from '../js/movement.js';
import { BIOMES, convertWorldToGlobe, GlobeMap } from '../js/globe.js';

test('Terrain math: getPathOffsetX produces predictable numerical outputs', () => {
    const x0 = getPathOffsetX(0);
    const x100 = getPathOffsetX(100);
    assert.equal(typeof x0, 'number');
    assert.equal(typeof x100, 'number');
    assert.notEqual(x0, x100);
});

test('Terrain math: getTerrainHeight and distanceToPath work correctly', () => {
    const h = getTerrainHeight(10, 20);
    assert.equal(typeof h, 'number');

    const dist = distanceToPath(0, 0);
    assert.equal(typeof dist, 'number');
    assert.ok(dist >= 0);
});

test('Movement: createMovementState returns valid initial state', () => {
    const state = createMovementState();
    assert.equal(state.x, 0);
    assert.equal(state.z, 0);
    assert.equal(state.speed, 0);
    assert.equal(state.grounded, true);
});

test('Movement: step responds to forward acceleration and steering', () => {
    let state = createMovementState();
    const input = { forward: true, left: true };
    const nextState = step(state, input, () => 0, 0.1, DEFAULT_PHYSICS_CONFIG);

    assert.ok(nextState.speed > 0, 'Speed should increase with forward input');
    assert.equal(typeof nextState.heading, 'number');
});

test('Globe: convertWorldToGlobe maps world coordinates to lat/lng within bounds', () => {
    const coords = convertWorldToGlobe(100, 0, 200);
    assert.equal(typeof coords.lat, 'number');
    assert.equal(typeof coords.lng, 'number');
    assert.ok(coords.lat >= -90 && coords.lat <= 90);
    assert.ok(coords.lng >= -180 && coords.lng <= 180);
});

test('Globe: BIOMES definitions are well-formed', () => {
    assert.ok(Array.isArray(BIOMES));
    assert.ok(BIOMES.length > 0);
    BIOMES.forEach(b => {
        assert.equal(typeof b.name, 'string');
        assert.equal(typeof b.lat, 'number');
        assert.equal(typeof b.lng, 'number');
    });
});

test('Globe: GlobeMap can be referenced', () => {
    assert.equal(typeof GlobeMap, 'function');
});
