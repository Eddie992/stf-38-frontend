import { useEffect } from 'react';
import { BLOBS, easeToward, idlePoint, targetPoint } from '../utils/glowMotion';

const FOLLOW_SPEED = 0.07;   // per-frame easing toward the target (original glow)
const ENGAGE_SPEED = 0.05;   // how fast it switches between drifting and following

/**
 * Animates the blobs inside `panelRef`: they drift on their own, and the lead
 * blob follows the mouse while it is over the panel, then lets go smoothly.
 * Blob elements are the panel's `[data-glow-blob]` children, in BLOBS order.
 *
 * - Moves blobs with transform only (GPU-composited, no repaint of the panel).
 * - prefers-reduced-motion: blobs are placed once and never move.
 * - requestAnimationFrame pauses by itself in background tabs.
 */
export function useAmbientGlow(panelRef) {
    useEffect(() => {
        const panel = panelRef.current;
        if (!panel) return undefined;
        const blobs = [...panel.querySelectorAll('[data-glow-blob]')];
        if (blobs.length === 0) return undefined;

        const place = (el, i, p) => {
            const half = BLOBS[i].size / 2;
            el.style.transform = `translate3d(${p.x - half}px, ${p.y - half}px, 0)`;
        };
        const size = () => ({ w: panel.clientWidth, h: panel.clientHeight });

        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
            const { w, h } = size();
            blobs.forEach((el, i) => place(el, i, idlePoint(i, 0, w, h)));
            panel.dataset.glow = 'still';
            return undefined;
        }

        let cursor = null;          // last pointer position inside the panel
        let hovering = false;
        let engage = 0;             // 0 = drifting, 1 = following
        const start = performance.now();
        let last = start;
        const { w: w0, h: h0 } = size();
        const pos = blobs.map((_, i) => idlePoint(i, 0, w0, h0));
        let raf = 0;

        const onMove = (e) => {
            if (e.pointerType === 'touch') return;
            const r = panel.getBoundingClientRect();
            cursor = { x: e.clientX - r.left, y: e.clientY - r.top };
            hovering = true;
            panel.dataset.glow = 'following';
        };
        const onLeave = () => {
            hovering = false;
            panel.dataset.glow = 'drifting';
        };

        const tick = (now) => {
            const dt = Math.min(now - last, 100);   // clamp after a paused tab
            last = now;
            const t = (now - start) / 1000;
            const { w, h } = size();
            engage = easeToward(engage, hovering ? 1 : 0, ENGAGE_SPEED, dt);
            blobs.forEach((el, i) => {
                const target = targetPoint(i, t, w, h, cursor, engage);
                const k = FOLLOW_SPEED * (0.45 + 0.55 * BLOBS[i].follow);
                pos[i] = { x: easeToward(pos[i].x, target.x, k, dt), y: easeToward(pos[i].y, target.y, k, dt) };
                place(el, i, pos[i]);
            });
            raf = requestAnimationFrame(tick);
        };

        panel.dataset.glow = 'drifting';
        panel.addEventListener('pointermove', onMove);
        panel.addEventListener('pointerleave', onLeave);
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            panel.removeEventListener('pointermove', onMove);
            panel.removeEventListener('pointerleave', onLeave);
            delete panel.dataset.glow;
        };
    }, [panelRef]);
}
