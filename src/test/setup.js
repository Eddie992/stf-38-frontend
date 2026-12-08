import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => cleanup());

// jsdom has no canvas; decorative canvases (login ash) then simply don't draw.
HTMLCanvasElement.prototype.getContext = () => null;
