import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./axios', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), put: vi.fn(), delete: vi.fn() } }));

import axiosInstance from './axios';
import { importExtensions, getBranches, setOfficers, apiError } from './directory';

beforeEach(() => vi.clearAllMocks());

describe('directory api', () => {
    it('sends upload as multipart with mode and dry_run', async () => {
        axiosInstance.post.mockResolvedValue({ data: { ok: 1 } });
        const file = new File(['a'], 'ext.xlsx');
        await importExtensions(7, file, { mode: 'replace', dryRun: false });
        const [url, form] = axiosInstance.post.mock.calls[0];
        expect(url).toBe('directory/branches/7/import/');
        expect(form.get('file')).toBe(file);
        expect(form.get('mode')).toBe('replace');
        expect(form.get('dry_run')).toBe('false');
    });

    it('defaults to a merge preview', async () => {
        axiosInstance.post.mockResolvedValue({ data: {} });
        await importExtensions(7, new File(['a'], 'a.csv'));
        const form = axiosInstance.post.mock.calls[0][1];
        expect(form.get('mode')).toBe('merge');
        expect(form.get('dry_run')).toBe('true');
    });

    it('passes search params to the branch list', async () => {
        axiosInstance.get.mockResolvedValue({ data: [] });
        await getBranches({ q: 'teller', region: 'Central' });
        expect(axiosInstance.get).toHaveBeenCalledWith('directory/branches/', { params: { q: 'teller', region: 'Central' } });
    });

    it('sends officer ids', async () => {
        axiosInstance.put.mockResolvedValue({ data: {} });
        await setOfficers(7, [1, 2]);
        expect(axiosInstance.put).toHaveBeenCalledWith('directory/branches/7/officers/', { user_ids: [1, 2] });
    });

    it('extracts readable error messages', () => {
        expect(apiError({ response: { data: { error: 'Bad file' } } })).toBe('Bad file');
        expect(apiError({ response: { data: { position: ['"Teller" already exists'] } } })).toBe('"Teller" already exists');
        expect(apiError({ response: { data: { detail: 'Not found.' } } })).toBe('Not found.');
        expect(apiError({}, 'fallback')).toBe('fallback');
    });
});
