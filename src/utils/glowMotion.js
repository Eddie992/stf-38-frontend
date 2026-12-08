/**
 * Motion maths for the ambient glow on the login/signup brand panel.
 * Pure functions (no DOM) so the behaviour is testable.
 */

/** The light blobs: size in px, colour, and their own idle rhythm. */
export const BLOBS = [
    // Lead blob: the one that follows the cursor (original glow colour).
    { size: 360, color: 'rgba(96, 165, 250, 0.22)', fx: 0.23, fy: 0.17, px: 0.0, py: 1.3, follow: 1.0 },
    { size: 520, color: 'rgba(129, 140, 248, 0.13)', fx: 0.13, fy: 0.19, px: 2.1, py: 0.4, follow: 0.55 },
    { size: 280, color: 'rgba(56, 189, 248, 0.15)', fx: 0.29, fy: 0.11, px: 4.2, py: 2.7, follow: 0.35 },
];

/**
 * Where blob `i` drifts to at time `t` (seconds) in a w x h panel when idle.
 * Two sines with unrelated frequencies per axis: a smooth path that never
 * visibly repeats, kept inside the panel (between ~8% and ~92%).
 */
export function idlePoint(i, t, w, h) {
    const b = BLOBS[i];
    const x = 0.5 + 0.32 * Math.sin(t * b.fx + b.px) + 0.1 * Math.sin(t * b.fx * 2.7 + b.py);
    const y = 0.5 + 0.32 * Math.sin(t * b.fy + b.py) + 0.1 * Math.sin(t * b.fy * 3.1 + b.px);
    return { x: x * w, y: y * h };
}

/**
 * Frame-rate independent easing: move `cur` toward `target` by `k` per 60 fps
 * frame (k = 0.07 is the original glow's follow speed), whatever the real dt.
 */
export function easeToward(cur, target, k, dtMs) {
    const f = 1 - Math.pow(1 - k, dtMs / (1000 / 60));
    return cur + (target - cur) * f;
}

/** Target for blob `i`: its idle point, pulled toward the cursor by `engage` (0..1). */
export function targetPoint(i, t, w, h, cursor, engage) {
    const idle = idlePoint(i, t, w, h);
    if (!cursor || engage <= 0) return idle;
    const pull = engage * BLOBS[i].follow;
    return { x: idle.x + (cursor.x - idle.x) * pull, y: idle.y + (cursor.y - idle.y) * pull };
}
