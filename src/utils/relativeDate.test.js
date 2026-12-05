import { describe, it, expect } from 'vitest';
import { relativeDate } from './relativeDate';

const now = new Date(2026, 11, 5, 15, 0);   // 5 Dec 2026, 15:00 local

describe('relativeDate', () => {
    it('reads naturally', () => {
        expect(relativeDate(new Date(2026, 11, 5, 8, 0).toISOString(), now)).toBe('Today');
        expect(relativeDate(new Date(2026, 11, 4, 23, 0).toISOString(), now)).toBe('Yesterday');
        expect(relativeDate(new Date(2026, 11, 2, 9, 0).toISOString(), now)).toBe('3d ago');
        expect(relativeDate(new Date(2026, 10, 20).toISOString(), now)).toBe('Nov 20');
        expect(relativeDate(new Date(2025, 10, 20).toISOString(), now)).toBe('Nov 20, 2025');
        expect(relativeDate(null, now)).toBe('');
    });
});
