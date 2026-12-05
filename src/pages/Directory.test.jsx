import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navigate, Route } from 'react-router-dom';
import { renderAt } from '../test/render';

vi.mock('../components/Directory/BranchDirectory', () => ({ default: () => <div>BRANCHES</div> }));
vi.mock('../components/Information/CommunicationFeed', () => ({ default: () => <div>ANNOUNCEMENTS</div> }));
vi.mock('../components/Information/EmployeeDirectory', () => ({ default: () => <div>STAFF</div> }));
vi.mock('../components/Information/ExtensionLookup', () => ({ default: () => <div>DEPT EXTENSIONS</div> }));

import Directory from './Directory';

describe('Directory page', () => {
    it('is titled Directory and opens on Branches', () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory'] });
        expect(screen.getByRole('heading', { level: 1, name: 'Directory' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Branches' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByText('BRANCHES')).toBeInTheDocument();
    });

    it('keeps the old Information content as tabs', async () => {
        renderAt(<Directory />, { path: '/directory', entries: ['/directory'] });
        await userEvent.click(screen.getByRole('tab', { name: 'Announcements' }));
        expect(screen.getByText('ANNOUNCEMENTS')).toBeInTheDocument();
        expect(screen.getByTestId('location')).toHaveTextContent('/directory?tab=announcements');
        await userEvent.click(screen.getByRole('tab', { name: 'Staff' }));
        expect(screen.getByText('STAFF')).toBeInTheDocument();
        expect(screen.getByText('DEPT EXTENSIONS')).toBeInTheDocument();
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
