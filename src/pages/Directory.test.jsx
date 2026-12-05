import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navigate, Route } from 'react-router-dom';
import { renderAt } from '../test/render';

vi.mock('../components/Directory/BranchDirectory', () => ({ default: () => <div>BRANCHES</div> }));
vi.mock('../components/Information/CommunicationFeed', () => ({ default: () => <div>ANNOUNCEMENTS</div> }));

import Directory from './Directory';

describe('Directory page', () => {
    it('is titled Directory and opens on Branches', () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory'] });
        expect(screen.getByRole('heading', { level: 1, name: 'Directory' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Branches' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByText('BRANCHES')).toBeInTheDocument();
    });

    it('has only Branches and Announcements tabs', async () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory'] });
        expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['Branches', 'Announcements']);
        await userEvent.click(screen.getByRole('tab', { name: 'Announcements' }));
        expect(screen.getByText('ANNOUNCEMENTS')).toBeInTheDocument();
        expect(screen.getByTestId('location')).toHaveTextContent('/directory?tab=announcements');
    });

    it('falls back to Branches for an old ?tab=staff link', () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory?tab=staff'] });
        expect(screen.getByRole('tab', { name: 'Branches' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByText('BRANCHES')).toBeInTheDocument();
    });

    it('opens the tab named in the URL (dashboard "View all" link)', () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory?tab=announcements'] });
        expect(screen.getByText('ANNOUNCEMENTS')).toBeInTheDocument();
    });

    it('old /information links land on the Directory', () => {
        renderAt(<Directory />, {
            path: '/directory',
            entries: ['/information'],
            extraRoutes: <Route path="/information" element={<Navigate to="/directory" replace />} />,
        });
        expect(screen.getByRole('heading', { level: 1, name: 'Directory' })).toBeInTheDocument();
    });
});
