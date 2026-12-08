import { useEffect } from 'react';
import {
    ASH_COLOR, createParticles, particleAlpha, stepParticle,
} from '../utils/ashMotion';

const ENGAGE_RATE = 3;   // per second: how fast the swirl fades in/out

/**
 * Draws drifting ash specks on the `<canvas>` inside `panelRef` and makes them
 * swirl around the mouse while it is over the panel.
 *
 * - One canvas, sized for the screen's pixel density.
 * - prefers-reduced-motion: specks are drawn once and never move.
 * - requestAnimationFrame pauses by itself in background tabs.
 * - Mouse only; touch is ignored (phones just see the drift).
 */
export function useAshParticles(panelRef) {
    useEffect(() => {
        const panel = panelRef.current;
        const canvas = panel?.querySelector('canvas[data-ash]');
        const ctx = canvas?.getContext?.('2d');
        if (!panel || !canvas || !ctx) return undefined;

        let w = 0;
        let h = 0;
        let particles = [];

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const nw = panel.clientWidth;
            const nh = panel.clientHeight;
            canvas.width = Math.max(1, Math.round(nw * dpr));
            canvas.height = Math.max(1, Math.round(nh * dpr));
            canvas.style.width = `${nw}px`;
            canvas.style.height = `${nh}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (particles.length === 0 || Math.abs(nw * nh - w * h) > 0.25 * (w * h || 1)) {
                particles = createParticles(nw, nh);   // big size change: re-seed
            }
            w = nw;
            h = nh;
        };

        const draw = (t) => {
            ctx.clearRect(0, 0, w, h);
            for (const p of particles) {
                ctx.fillStyle = `rgba(${ASH_COLOR}, ${particleAlpha(p, t).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        };

        resize();
        const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
        ro?.observe(panel);

        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            draw(0);
            panel.dataset.ash = 'still';
            return () => { ro?.disconnect(); delete panel.dataset.ash; };
        }

        let cursor = null;
        let hovering = false;
        let engage = 0;
        const start = performance.now();
        let last = start;
        let raf = 0;

        const onMove = (e) => {
            if (e.pointerType === 'touch') return;
            const r = panel.getBoundingClientRect();
            cursor = { x: e.clientX - r.left, y: e.clientY - r.top };
            hovering = true;
            panel.dataset.ash = 'swirling';
        };
        const onLeave = () => {
            hovering = false;
            panel.dataset.ash = 'drifting';
        };

        const tick = (now) => {
            const dt = Math.min((now - last) / 1000, 0.1);   // clamp after a paused tab
            last = now;
            const t = (now - start) / 1000;
            const goal = hovering ? 1 : 0;
            engage += (goal - engage) * (1 - Math.exp(-ENGAGE_RATE * dt));
            for (const p of particles) stepParticle(p, dt, t, w, h, cursor, engage);
            draw(t);
            raf = requestAnimationFrame(tick);
        };

        panel.dataset.ash = 'drifting';
        panel.addEventListener('pointermove', onMove);
        panel.addEventListener('pointerleave', onLeave);
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            ro?.disconnect();
            panel.removeEventListener('pointermove', onMove);
            panel.removeEventListener('pointerleave', onLeave);
            delete panel.dataset.ash;
        };
    }, [panelRef]);
}
