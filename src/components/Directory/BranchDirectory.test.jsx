import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, branchFixture, BRANCH_PID } from '../../test/render';

vi.mock('../../api/directory', async (orig) => ({ ...(await orig()), getBranches: vi.fn() }));

import { getBranches } from '../../api/directory';
import BranchDirectory from './BranchDirectory';

const BRANCHES = [
    branchFixture({ id: 7, can_edit: true }),
    branchFixture({ id: 8, name: 'Mzuzu Service Centre', town: 'Mzuzu', region: 'Northern', extension_count: 0 }),
];

beforeEach(() => {
    vi.clearAllMocks();
    getBranches.mockResolvedValue(BRANCHES);
});

describe('BranchDirectory', () => {
    it('renders a card per branch with location, phone and extension count', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        expect(await screen.findByText('Capital City Service Centre')).toBeInTheDocument();
        expect(screen.getByText('Mzuzu Service Centre')).toBeInTheDocument();
        expect(screen.getByText('Lilongwe · Central')).toBeInTheDocument();
        expect(screen.getByText('5 extensions')).toBeInTheDocument();
        expect(screen.getByText('No extensions yet')).toBeInTheDocument();
        expect(screen.getByText('2 branches · you manage 1')).toBeInTheDocument();
    });

    it('marks only branches the user manages', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        await screen.findByText('Capital City Service Centre');
        expect(screen.getAllByText('You manage')).toHaveLength(1);
    });

    it('opens a branch as its own page', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        const card = (await screen.findByText('Capital City Service Centre')).closest('a');
        expect(card).toHaveAttribute('href', `/directory/branches/${BRANCH_PID}`);
        await userEvent.click(card);
        expect(screen.getByTestId('location')).toHaveTextContent(`/directory/branches/${BRANCH_PID}`);
    });

    it('searches as you type and keeps the search in the URL', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        await screen.findByText('Capital City Service Centre');
        await userEvent.type(screen.getByLabelText('Search branches'), 'forex');
        await waitFor(() => expect(getBranches).toHaveBeenLastCalledWith({ q: 'forex' }));
        // URL updates on the next render after the debounced search fires.
        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/directory?q=forex'));
    });

    it('filters by region', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        await screen.findByText('Capital City Service Centre');
        await userEvent.click(screen.getByRole('button', { name: 'Northern' }));
        await waitFor(() => expect(getBranches).toHaveBeenLastCalledWith({ region: 'Northern' }));
        expect(screen.getByRole('button', { name: 'Northern' })).toHaveAttribute('aria-pressed', 'true');
    });

    it('restores search and region from the URL', async () => {
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory?q=kas&region=Central'] });
        await waitFor(() => expect(getBranches).toHaveBeenCalledWith({ q: 'kas', region: 'Central' }));
        expect(screen.getByLabelText('Search branches')).toHaveValue('kas');
    });

    it('shows an empty state when nothing matches', async () => {
        getBranches.mockResolvedValue([]);
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory?q=zzz'] });
        expect(await screen.findByText('No branches match "zzz".')).toBeInTheDocument();
    });

    it('shows an error toast when loading fails', async () => {
        getBranches.mockRejectedValue({ response: { data: { detail: 'Server down' } } });
        renderAt(<BranchDirectory />, { path: '/directory', entries: ['/directory'] });
        expect(await screen.findByText('Server down')).toBeInTheDocument();
    });
});
