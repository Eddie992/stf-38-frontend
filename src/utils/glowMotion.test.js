import { describe, it, expect } from 'vitest';
import { BLOBS, easeToward, idlePoint, targetPoint } from './glowMotion';

describe('glowMotion', () => {
    it('idle drift stays inside the panel', () => {
        for (let i = 0; i < BLOBS.length; i++) {
            for (let t = 0; t < 600; t += 0.7) {
                const p = idlePoint(i, t, 800, 900);
                expect(p.x).toBeGreaterThan(0);
                expect(p.x).toBeLessThan(800);
                expect(p.y).toBeGreaterThan(0);
                expect(p.y).toBeLessThan(900);
            }
        }
    });

    it('idle drift actually moves over time', () => {
        const a = idlePoint(0, 0, 800, 900);
        const b = idlePoint(0, 5, 800, 900);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20);
    });

    it('easing is frame-rate independent', () => {
        // Two 60 fps frames == one 30 fps frame.
        const twoFrames = easeToward(easeToward(0, 100, 0.07, 1000 / 60), 100, 0.07, 1000 / 60);
        const oneLongFrame = easeToward(0, 100, 0.07, 2000 / 60);
        expect(oneLongFrame).toBeCloseTo(twoFrames, 6);
    });

    it('lead blob targets the cursor when fully engaged; others only lean toward it', () => {
        const cursor = { x: 100, y: 200 };
        expect(targetPoint(0, 3, 800, 900, cursor, 1)).toEqual(cursor);
        const idle = idlePoint(1, 3, 800, 900);
        const t1 = targetPoint(1, 3, 800, 900, cursor, 1);
        expect(t1).not.toEqual(cursor);
        expect(Math.hypot(t1.x - cursor.x, t1.y - cursor.y))
            .toBeLessThan(Math.hypot(idle.x - cursor.x, idle.y - cursor.y));
    });

    it('with no cursor (or not engaged) blobs follow their idle path', () => {
        expect(targetPoint(0, 3, 800, 900, null, 1)).toEqual(idlePoint(0, 3, 800, 900));
        expect(targetPoint(0, 3, 800, 900, { x: 1, y: 1 }, 0)).toEqual(idlePoint(0, 3, 800, 900));
    });
});
