import { describe, it, expect } from 'vitest';
import { legacyPathToHash } from './legacyUrl';

describe('legacyPathToHash', () => {
    it('leaves hash routes and the root alone', () => {
        expect(legacyPathToHash({ pathname: '/', hash: '#/dashboard' })).toBeNull();
        expect(legacyPathToHash({ pathname: '/', hash: '' })).toBeNull();
    });

    it('moves an old path into the hash, keeping the query', () => {
        expect(legacyPathToHash({ pathname: '/tasks' })).toBe('/#/tasks');
        expect(legacyPathToHash({ pathname: '/directory', search: '?region=Central&q=kas' }))
            .toBe('/#/directory?region=Central&q=kas');
    });

    it('sends old numeric branch links to the directory list', () => {
        expect(legacyPathToHash({ pathname: '/directory/branches/4' })).toBe('/#/directory');
        expect(legacyPathToHash({ pathname: '/directory/branches/4/' })).toBe('/#/directory');
    });

    it('keeps a UUID branch link', () => {
        const id = '5cab1b35-22b7-4f3c-86db-a0c3136f1f52';
        expect(legacyPathToHash({ pathname: `/directory/branches/${id}` })).toBe(`/#/directory/branches/${id}`);
    });
});
