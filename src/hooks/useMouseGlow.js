import { useEffect, useRef } from 'react';

/**
 * Attaches a smooth radial-gradient glow that follows the mouse
 * to the element referenced by `ref`.
 */
export const useMouseGlow = (ref) => {
    const mouseTarget = useRef({ x: 0, y: 0 });
    const mouseCurrent = useRef({ x: 0, y: 0 });
    const rafId = useRef(null);

    useEffect(() => {
        const panel = ref.current;
        if (!panel) return;

        const onMouseMove = (e) => {
            const rect = panel.getBoundingClientRect();
            mouseTarget.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
            };
        };

        const lerp = (a, b, t) => a + (b - a) * t;

        const tick = () => {
            const cur = mouseCurrent.current;
            const tgt = mouseTarget.current;
            cur.x = lerp(cur.x, tgt.x, 0.07);
            cur.y = lerp(cur.y, tgt.y, 0.07);

            panel.style.background = `
                radial-gradient(160px circle at ${cur.x}px ${cur.y}px,
                    rgba(96,165,250,0.18) 0%, transparent 100%),
                radial-gradient(500px circle at ${cur.x}px ${cur.y}px,
                    rgba(59,130,246,0.07) 0%, transparent 100%),
                #0a0a0a
            `;
            rafId.current = requestAnimationFrame(tick);
        };

        panel.addEventListener('mousemove', onMouseMove);
        rafId.current = requestAnimationFrame(tick);

        return () => {
            panel.removeEventListener('mousemove', onMouseMove);
            cancelAnimationFrame(rafId.current);
        };
    }, [ref]);
};
