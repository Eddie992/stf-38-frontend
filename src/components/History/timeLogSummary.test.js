import { describe, it, expect } from 'vitest';
import { formatShortDay, summarizeLogs } from './timeLogSummary';

describe('formatShortDay', () => {
    it('reads as a short weekday, month and day', () => {
        expect(formatShortDay('2026-12-04')).toBe('Fri, Dec 4');
    });

    it('falls back to -- for missing or bad dates', () => {
        expect(formatShortDay('')).toBe('--');
        expect(formatShortDay('not-a-date')).toBe('--');
    });
});

describe('summarizeLogs', () => {
    it('counts days with hours, totals and averages them', () => {
        const s = summarizeLogs([{ rawHours: 8 }, { rawHours: '7.5' }, { rawHours: 0 }, { rawHours: null }]);
        expect(s).toEqual({ daysWorked: 2, totalHours: 15.5, averageHours: 7.75 });
    });

    it('returns zeros for no rows instead of dividing by zero', () => {
        expect(summarizeLogs([])).toEqual({ daysWorked: 0, totalHours: 0, averageHours: 0 });
        expect(summarizeLogs()).toEqual({ daysWorked: 0, totalHours: 0, averageHours: 0 });
    });
});
