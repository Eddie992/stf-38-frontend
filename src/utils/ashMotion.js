/**
 * Physics for the ash particles on the login/signup brand panel.
 * Pure functions (no DOM, injectable randomness) so the behaviour is testable.
 *
 * Idle: specks rise slowly and sway, shimmering, wrapping around the edges.
 * Mouse over the panel: specks near the cursor are pulled in and swirl around it;
 * far specks barely notice. Mouse gone: the swirl fades and they drift apart.
 */

export const ASH_COLOR = '222, 219, 214';      // warm grey-white, used as rgba(ASH_COLOR, a)

export const SETTINGS = {
    density: 1 / 5200,      // specks per px² of panel
    min: 80,
    max: 220,
    radius: 170,            // px around the cursor that feels the swirl
    pull: 38,               // px/s² toward the cursor at the centre of the swirl
    swirl: 55,              // px/s² sideways (the circular motion)
    damping: 1.6,           // per second: how quickly extra speed bleeds away
    maxSpeed: 90,           // px/s cap so nothing streaks
};

/** Number of specks for a panel of w x h px. */
export function particleCount(w, h) {
    return Math.max(SETTINGS.min, Math.min(SETTINGS.max, Math.round(w * h * SETTINGS.density)));
}

/** One speck at a random spot with its own drift, size and shimmer. */
export function createParticle(w, h, rand = Math.random) {
    return {
        x: rand() * w,
        y: rand() * h,
        vx: 0,
        vy: 0,
        driftX: (rand() - 0.5) * 8,          // px/s, gentle sideways bias
        driftY: -(3 + rand() * 9),           // px/s, ash rises
        sway: 4 + rand() * 8,                // px/s amplitude of the side-to-side sway
        swayRate: 0.3 + rand() * 0.7,        // rad/s
        r: 0.5 + rand() * 0.9,               // radius in px (1-3 px across)
        alpha: 0.18 + rand() * 0.45,
        twinkle: 0.6 + rand() * 1.6,         // rad/s
        phase: rand() * Math.PI * 2,
    };
}

export function createParticles(w, h, rand = Math.random) {
    return Array.from({ length: particleCount(w, h) }, () => createParticle(w, h, rand));
}

/**
 * Advance one speck by dt seconds at time t. `cursor` is {x, y} or null;
 * `engage` (0..1) fades the swirl in and out. Mutates and returns p.
 */
export function stepParticle(p, dt, t, w, h, cursor, engage) {
    // Extra velocity from the cursor swirl.
    if (cursor && engage > 0) {
        const dx = cursor.x - p.x;
        const dy = cursor.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < SETTINGS.radius) {
            const f = (1 - d / SETTINGS.radius) * engage;
            const nx = dx / d;
            const ny = dy / d;
            p.vx += (nx * SETTINGS.pull - ny * SETTINGS.swirl) * f * dt;
            p.vy += (ny * SETTINGS.pull + nx * SETTINGS.swirl) * f * dt;
        }
    }
    // Extra velocity decays back to plain drifting.
    const keep = Math.exp(-SETTINGS.damping * dt);
    p.vx *= keep;
    p.vy *= keep;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > SETTINGS.maxSpeed) {
        p.vx *= SETTINGS.maxSpeed / speed;
        p.vy *= SETTINGS.maxSpeed / speed;
    }

    const swayX = Math.sin(t * p.swayRate + p.phase) * p.sway;
    p.x += (p.driftX + swayX + p.vx) * dt;
    p.y += (p.driftY + p.vy) * dt;

    // Wrap around the edges (with a small margin so specks don't pop at the border).
    const m = 4;
    if (p.x < -m) p.x += w + 2 * m;
    else if (p.x > w + m) p.x -= w + 2 * m;
    if (p.y < -m) p.y += h + 2 * m;
    else if (p.y > h + m) p.y -= h + 2 * m;
    return p;
}

/** Shimmer: current opacity of a speck at time t. */
export function particleAlpha(p, t) {
    return p.alpha * (0.55 + 0.45 * Math.sin(t * p.twinkle + p.phase));
}
