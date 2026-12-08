import React, { useRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import AshParticles from '../components/common/AshParticles';
import { useAshParticles } from './useAshParticles';

const Panel = () => {
    const ref = useRef(null);
    useAshParticles(ref);
    return (
        <aside ref={ref} data-testid="panel">
            <AshParticles />
            <p>content</p>
        </aside>
    );
};

// jsdom has no canvas or full PointerEvent: provide what the hook touches.
const fakeCtx = () => ({
    setTransform: vi.fn(), clearRect: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), fill: vi.fn(), fillStyle: '',
});
const pointerMove = (el, props) => {
    const e = new Event('pointermove', { bubbles: true });
    Object.assign(e, props);
    el.dispatchEvent(e);
};
const setReducedMotion = (on) => {
    window.matchMedia = vi.fn().mockImplementation((q) => ({ matches: on && q.includes('reduce'), media: q }));
};

describe('useAshParticles', () => {
    let frames;
    let ctx;
    beforeEach(() => {
        frames = [];
        ctx = fakeCtx();
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ctx);
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { frames.push(cb); return frames.length; });
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());

    it('is one decorative canvas, hidden from screen readers', () => {
        setReducedMotion(false);
        const { container } = render(<Panel />);
        const canvases = container.querySelectorAll('canvas');
        expect(canvases).toHaveLength(1);
        expect(canvases[0]).toHaveAttribute('aria-hidden', 'true');
    });

    it('draws specks every frame, swirls while the mouse is over the panel, then lets go', () => {
        setReducedMotion(false);
        const { getByTestId } = render(<Panel />);
        const panel = getByTestId('panel');
        expect(panel.dataset.ash).toBe('drifting');

        frames.shift()(16);
        expect(ctx.arc).toHaveBeenCalled();

        pointerMove(panel, { clientX: 40, clientY: 50, pointerType: 'mouse' });
        expect(panel.dataset.ash).toBe('swirling');
        fireEvent.pointerLeave(panel);
        expect(panel.dataset.ash).toBe('drifting');
    });

    it('ignores touch', () => {
        setReducedMotion(false);
        const { getByTestId } = render(<Panel />);
        pointerMove(getByTestId('panel'), { clientX: 5, clientY: 5, pointerType: 'touch' });
        expect(getByTestId('panel').dataset.ash).toBe('drifting');
    });

    it('reduced motion: draws once, never animates', () => {
        setReducedMotion(true);
        const { getByTestId } = render(<Panel />);
        expect(window.requestAnimationFrame).not.toHaveBeenCalled();
        expect(ctx.arc).toHaveBeenCalled();
        expect(getByTestId('panel').dataset.ash).toBe('still');
    });

    it('stops the animation loop on unmount', () => {
        setReducedMotion(false);
        const { unmount } = render(<Panel />);
        unmount();
        expect(window.cancelAnimationFrame).toHaveBeenCalled();
    });

    it('does nothing (no crash) when canvas is unsupported', () => {
        HTMLCanvasElement.prototype.getContext.mockImplementation(() => null);
        setReducedMotion(false);
        expect(() => render(<Panel />)).not.toThrow();
        expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    });
});
