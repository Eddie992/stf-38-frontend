import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt } from '../../test/render';

const auth = { user: null };
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../api/information', async (orig) => ({
    ...(await orig()),
    getCommunications: vi.fn(),
}));

import { getCommunications } from '../../api/information';
import { relativeDate } from '../../utils/relativeDate';
import RecentCommunications from './RecentCommunications';

const LLW = { id: 15, name: 'Lilongwe Service Centre' };
const MZU = { id: 22, name: 'Mzuzu Service Centre' };
const comm = (id, title, scope, centre = null, extra = {}) => ({
    id, title, body: `${title} body`, scope, author: 9, author_name: 'Sam Okafor',
    created_at: '2026-11-20T08:00:00Z',
    service_centre: centre?.id ?? null, service_centre_name: centre?.name ?? null, department: null,
    is_pinned: false, can_edit: false, ...extra,
});

const FEED = [
    comm(1, 'Welcome', 'company', null, { is_pinned: true }),
    comm(2, 'Staff meeting', 'service_centre', LLW),
    comm(3, '', 'company', null, { body: 'Bank closes at noon', author_name: 'Ada Banda' }),
    comm(4, 'Mzuzu only', 'service_centre', MZU),
];

const panel = () => screen.getByRole('region', { name: 'Announcements' });

beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: 9, service_centre: LLW.id, service_centre_name: LLW.name };
    getCommunications.mockResolvedValue(FEED);
});

describe('Dashboard announcements widget', () => {
    it('is a quiet panel titled Announcements with Company-wide selected first', async () => {
        renderAt(<RecentCommunications />);
        await screen.findByText('Welcome');
        expect(panel()).toHaveClass('q-panel');
        const group = within(panel()).getByRole('group', { name: 'Which announcements' });
        expect(within(group).getByRole('button', { name: 'Company-wide' })).toHaveAttribute('aria-pressed', 'true');
        expect(within(group).getByRole('button', { name: 'My service centre' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('shows rows like Directory > Announcements: initials, heading, preview, meta, pin, no coloured badges', async () => {
        const { container } = renderAt(<RecentCommunications />);
        const list = await screen.findByRole('list', { name: 'Latest announcements' });
        const items = within(list).getAllByRole('listitem');
        expect(items).toHaveLength(2);

        const first = within(items[0]).getByRole('link');
        expect(first).toHaveClass('q-row');
        expect(first).toHaveTextContent('SO');                       // author initials
        expect(first).toHaveTextContent('Welcome');
        expect(first).toHaveTextContent('Welcome body');              // one-line preview
        expect(first).toHaveTextContent('Sam Okafor');
        expect(first).toHaveTextContent(relativeDate(FEED[0].created_at));
        expect(first).toHaveTextContent('Company-wide');
        expect(within(first).getByLabelText('Pinned')).toBeInTheDocument();
        expect(first.querySelector('.q-chevron')).not.toBeNull();

        // No title: the body becomes the heading and is not repeated as a preview.
        const second = within(items[1]).getByRole('link');
        expect(second).toHaveTextContent('AB');
        expect(within(second).getAllByText('Bank closes at noon')).toHaveLength(1);
        expect(within(second).queryByLabelText('Pinned')).toBeNull();

        expect(container.querySelector('.common-badge')).toBeNull();
    });

    it('opens the announcements page when a row is clicked', async () => {
        renderAt(<RecentCommunications />);
        const row = (await screen.findByText('Welcome')).closest('a');
        await userEvent.click(row);
        expect(screen.getByTestId('location')).toHaveTextContent('/directory?tab=announcements');
    });

    it('View all goes to the announcements page', async () => {
        renderAt(<RecentCommunications />);
        await screen.findByText('Welcome');
        expect(within(panel()).getByRole('link', { name: 'View all' }))
            .toHaveAttribute('href', '/directory?tab=announcements');
    });

    it('My service centre shows only my centre\'s posts with the centre as audience', async () => {
        renderAt(<RecentCommunications />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'My service centre' }));
        expect(screen.getByRole('button', { name: 'My service centre' })).toHaveAttribute('aria-pressed', 'true');
        const row = screen.getByText('Staff meeting').closest('a');
        expect(row).toHaveTextContent('Lilongwe Service Centre');
        expect(screen.queryByText('Welcome')).toBeNull();
        expect(screen.queryByText('Mzuzu only')).toBeNull();
    });

    it('tells people without a centre where to set it', async () => {
        auth.user = { id: 9, service_centre: null };
        renderAt(<RecentCommunications />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'My service centre' }));
        expect(screen.getByText('Choose your service centre in Settings to see its announcements.')).toHaveClass('q-empty');
    });

    it('says when there is nothing yet', async () => {
        getCommunications.mockResolvedValue([]);
        renderAt(<RecentCommunications />);
        expect(await screen.findByText('No announcements yet.')).toHaveClass('q-empty');
    });

    it('refreshes from a labelled icon button', async () => {
        renderAt(<RecentCommunications />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'Refresh announcements' }));
        await waitFor(() => expect(getCommunications).toHaveBeenCalledTimes(2));
    });
});
