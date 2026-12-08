/**
 * Physics for the ash particles on the login/signup brand panel.
 * Pure functions (no DOM, injectable randomness) so the behaviour is testable.
 *
 * Idle: specks rise slowly and sway, shimmering, wrapping around the edges.
 * Mouse over the panel: specks within SETTINGS.radius are pulled toward the cursor
 * and circle it, so a loose cloud gathers and follows it around; far specks don't react.
 * Mouse gone: the swirl fades and they drift apart.
 */

export const ASH_COLOR = '222, 219, 214';      // warm grey-white, used as rgba(ASH_COLOR, a)

export const SETTINGS = {
    density: 1 / 5200,      // specks per px² of panel
    min: 80,
    max: 220,
    radius: 260,            // px around the cursor that feels the pull
    pull: 260,              // px/s² toward the cursor: strong enough that a cloud follows it
    core: 50,               // px: inside this the pull becomes a soft push (loose cloud, not a ball)
    swirl: 45,              // px/s² sideways (the circular motion around the cursor)
    damping: 2.5,           // per second: how quickly extra speed bleeds away
    maxSpeed: 180,          // px/s cap so nothing streaks (high enough to keep up)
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
            const q = d / SETTINGS.radius;
            const f = (1 - q * q) * engage;   // stays strong across most of the radius
            const nx = dx / d;
            const ny = dy / d;
            // Inside the core the pull turns into a gentle push, so the specks
            // form a loose cloud around the cursor instead of a tight ball.
            const radial = d < SETTINGS.core ? -(1 - d / SETTINGS.core) : 1;
            p.vx += (nx * SETTINGS.pull * radial - ny * SETTINGS.swirl) * f * dt;
            p.vy += (ny * SETTINGS.pull * radial + nx * SETTINGS.swirl) * f * dt;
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
