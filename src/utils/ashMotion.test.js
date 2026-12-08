import { describe, it, expect } from 'vitest';
import {
    SETTINGS, createParticle, createParticles, particleAlpha, particleCount, stepParticle,
} from './ashMotion';

// Deterministic "random" so tests never flake.
const seeded = (seed = 42) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
};

const W = 600;
const H = 800;

describe('ashMotion', () => {
    it('scales the number of specks with the panel, within limits', () => {
        expect(particleCount(100, 100)).toBe(SETTINGS.min);
        expect(particleCount(5000, 5000)).toBe(SETTINGS.max);
        const n = particleCount(W, H);
        expect(n).toBeGreaterThanOrEqual(SETTINGS.min);
        expect(n).toBeLessThanOrEqual(SETTINGS.max);
        expect(createParticles(W, H, seeded())).toHaveLength(n);
    });

    it('specks are tiny and faint (ash, not bubbles)', () => {
        const rand = seeded();
        for (let i = 0; i < 200; i++) {
            const p = createParticle(W, H, rand);
            expect(p.r * 2).toBeLessThanOrEqual(3);
            expect(p.alpha).toBeLessThan(0.7);
        }
    });

    it('idle specks drift upward and stay on the panel (wrap around)', () => {
        const p = createParticle(W, H, seeded());
        const startY = p.y;
        stepParticle(p, 0.5, 0, W, H, null, 0);
        expect(p.y).toBeLessThan(startY);                  // ash rises
        for (let i = 0; i < 5000; i++) stepParticle(p, 1 / 60, i / 60, W, H, null, 0);
        expect(p.x).toBeGreaterThanOrEqual(-5);
        expect(p.x).toBeLessThanOrEqual(W + 5);
        expect(p.y).toBeGreaterThanOrEqual(-5);
        expect(p.y).toBeLessThanOrEqual(H + 5);
    });

    it('specks near the cursor are drawn in; far ones are not affected', () => {
        const cursor = { x: 300, y: 400 };
        const near = { ...createParticle(W, H, seeded(1)), x: 300 + 80, y: 400, vx: 0, vy: 0 };
        const far = { ...createParticle(W, H, seeded(2)), x: 20, y: 20, vx: 0, vy: 0 };
        const d0 = Math.hypot(near.x - cursor.x, near.y - cursor.y);
        for (let i = 0; i < 30; i++) {
            stepParticle(near, 1 / 60, i / 60, W, H, cursor, 1);
            stepParticle(far, 1 / 60, i / 60, W, H, cursor, 1);
        }
        expect(Math.hypot(near.vx, near.vy)).toBeGreaterThan(1);
        expect(Math.hypot(near.x - cursor.x, near.y - cursor.y)).toBeLessThan(d0);
        expect(far.vx).toBe(0);
        expect(far.vy).toBe(0);
    });

    it('swirl fades away once the mouse is gone', () => {
        const p = { ...createParticle(W, H, seeded(3)), vx: 60, vy: -40 };
        for (let i = 0; i < 300; i++) stepParticle(p, 1 / 60, i / 60, W, H, null, 0);
        expect(Math.hypot(p.vx, p.vy)).toBeLessThan(1);
    });

    it('speed is capped so nothing streaks', () => {
        const p = { ...createParticle(W, H, seeded(4)), vx: 1000, vy: 1000 };
        stepParticle(p, 1 / 60, 0, W, H, null, 0);
        expect(Math.hypot(p.vx, p.vy)).toBeLessThanOrEqual(SETTINGS.maxSpeed + 1e-9);
    });

    it('shimmer keeps opacity between 10% and 100% of the speck alpha', () => {
        const p = createParticle(W, H, seeded(5));
        for (let t = 0; t < 30; t += 0.1) {
            const a = particleAlpha(p, t);
            expect(a).toBeGreaterThanOrEqual(p.alpha * 0.1 - 1e-9);
            expect(a).toBeLessThanOrEqual(p.alpha + 1e-9);
        }
    });
});
