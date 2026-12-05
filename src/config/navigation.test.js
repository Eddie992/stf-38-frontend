import { describe, it, expect } from 'vitest';
import { NAV_ITEMS, findNavItem } from './navigation';

describe('sidebar navigation', () => {
    it('shows Directory instead of Information', () => {
        const labels = NAV_ITEMS.map(i => i.label);
        expect(labels).toContain('Directory');
        expect(labels).not.toContain('Information');
        expect(NAV_ITEMS.find(i => i.label === 'Directory').path).toBe('/directory');
    });

    it('finds the section for a page and its sub-pages', () => {
        expect(findNavItem('/directory').label).toBe('Directory');
        expect(findNavItem('/directory/branches/2').label).toBe('Directory');
        expect(findNavItem('/dashboard').label).toBe('Dashboard');
        expect(findNavItem('/directoryx')).toBeUndefined();
        expect(findNavItem('/nowhere')).toBeUndefined();
    });
});
