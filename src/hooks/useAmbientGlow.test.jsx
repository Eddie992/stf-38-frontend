import React, { useRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import AmbientGlow from '../components/common/AmbientGlow';
import { useAmbientGlow } from './useAmbientGlow';
import { BLOBS } from '../utils/glowMotion';

const Panel = () => {
    const ref = useRef(null);
    useAmbientGlow(ref);
    return (
        <aside ref={ref} data-testid="panel">
            <AmbientGlow />
            <p>content</p>
        </aside>
    );
};

// jsdom lacks full PointerEvent support, so build the event the way browsers deliver it.
const pointerMove = (el, props) => {
    const e = new Event('pointermove', { bubbles: true });
    Object.assign(e, props);
    el.dispatchEvent(e);
};

const setReducedMotion = (on) => {
    window.matchMedia = vi.fn().mockImplementation((q) => ({ matches: on && q.includes('reduce'), media: q }));
};

describe('useAmbientGlow', () => {
    let frames;
    beforeEach(() => {
        frames = [];
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => { frames.push(cb); return frames.length; });
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    });
    afterEach(() => vi.restoreAllMocks());

    const runFrame = (now) => { const cb = frames.shift(); cb?.(now); };

    it('renders one decorative blob per BLOBS entry, hidden from screen readers', () => {
        setReducedMotion(false);
        const { container } = render(<Panel />);
        expect(container.querySelectorAll('[data-glow-blob]')).toHaveLength(BLOBS.length);
        expect(container.querySelector('.ambient-glow')).toHaveAttribute('aria-hidden', 'true');
    });

    it('drifts on its own, follows the mouse while it is over the panel, then lets go', () => {
        setReducedMotion(false);
        const { getByTestId, container } = render(<Panel />);
        const panel = getByTestId('panel');
        const lead = container.querySelector('[data-glow-blob]');

        expect(panel.dataset.glow).toBe('drifting');
        runFrame(16);
        expect(lead.style.transform).toMatch(/^translate3d\(/);

        pointerMove(panel, { clientX: 50, clientY: 60, pointerType: 'mouse' });
        expect(panel.dataset.glow).toBe('following');

        fireEvent.pointerLeave(panel);
        expect(panel.dataset.glow).toBe('drifting');
    });

    it('ignores touch (phones/tablets just drift)', () => {
        setReducedMotion(false);
        const { getByTestId } = render(<Panel />);
        pointerMove(getByTestId('panel'), { clientX: 5, clientY: 5, pointerType: 'touch' });
        expect(getByTestId('panel').dataset.glow).toBe('drifting');
    });

    it('does not animate when the user prefers reduced motion', () => {
        setReducedMotion(true);
        const { getByTestId, container } = render(<Panel />);
        expect(window.requestAnimationFrame).not.toHaveBeenCalled();
        expect(getByTestId('panel').dataset.glow).toBe('still');
        expect(container.querySelector('[data-glow-blob]').style.transform).toMatch(/^translate3d\(/);
    });

    it('stops the animation loop on unmount', () => {
        setReducedMotion(false);
        const { unmount } = render(<Panel />);
        unmount();
        expect(window.cancelAnimationFrame).toHaveBeenCalled();
    });
});
