import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, branchFixture } from '../test/render';

vi.mock('../api/directory', async (orig) => ({
    ...(await orig()),
    getBranch: vi.fn(),
    deleteExtension: vi.fn(),
    exportBranch: vi.fn(),
}));

import { getBranch, deleteExtension } from '../api/directory';
import BranchDetail from './BranchDetail';

const open = (entry = '/directory/branches/7') =>
    renderAt(<BranchDetail />, { path: '/directory/branches/:id', entries: [entry] });

beforeEach(() => vi.clearAllMocks());

describe('BranchDetail page', () => {
    it('is a full page, not a popup', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        expect(await screen.findByRole('heading', { level: 1, name: 'Capital City Service Centre' })).toBeInTheDocument();
        expect(document.querySelector('.modal-overlay')).toBeNull();
        expect(getBranch).toHaveBeenCalledWith('7');
    });

    it('lists each position with its ground phone extension', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        const table = await screen.findByRole('table');
        const rows = within(table).getAllByRole('row').slice(1);
        expect(rows.map(r => r.textContent)).toEqual([
            'Service Centre Manager2101',
            'Forex DeskGround floor2130',
        ]);
        expect(screen.getByText('Main line (265) 111 770 322')).toBeInTheDocument();
        expect(screen.getByText('Sam Okafor')).toBeInTheDocument();
    });

    it('is read-only for staff who are not branch officers', async () => {
        getBranch.mockResolvedValue(branchFixture({ can_edit: false }));
        open();
        await screen.findByRole('table');
        expect(screen.queryByRole('button', { name: 'Add' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Upload file' })).toBeNull();
        expect(screen.queryByRole('button', { name: /Amend/ })).toBeNull();
        expect(screen.queryByText('You can edit')).toBeNull();
        expect(screen.getByRole('button', { name: 'Export' })).toBeInTheDocument();
    });

    it('gives branch officers add, upload, amend and remove', async () => {
        getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
        open();
        await screen.findByRole('table');
        expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Upload file' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Amend Forex Desk' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Remove Forex Desk' })).toBeInTheDocument();
        expect(screen.getByText('You can edit')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Manage officers' })).toBeNull();
    });

    it('lets system admins manage officers', async () => {
        getBranch.mockResolvedValue(branchFixture({ can_edit: true, is_directory_admin: true }));
        open();
        expect(await screen.findByRole('button', { name: 'Manage officers' })).toBeInTheDocument();
    });

    it('filters positions', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        await screen.findByRole('table');
        await userEvent.type(screen.getByLabelText('Find a position or extension'), '2130');
        expect(screen.queryByText('Service Centre Manager')).toBeNull();
        expect(screen.getByText('Forex Desk')).toBeInTheDocument();
    });

    it('opens action dialogs without the blurred backdrop', async () => {
        getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
        open();
        await userEvent.click(await screen.findByRole('button', { name: 'Add' }));
        expect(screen.getByRole('heading', { name: /Add extension/ })).toBeInTheDocument();
        expect(document.querySelector('.modal-overlay')).toHaveClass('nested');
    });

    it('removes an extension after confirmation', async () => {
        getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
        deleteExtension.mockResolvedValue({});
        open();
        await userEvent.click(await screen.findByRole('button', { name: 'Remove Forex Desk' }));
        expect(deleteExtension).not.toHaveBeenCalled();
        await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
        await waitFor(() => expect(deleteExtension).toHaveBeenCalledWith(7, 2));
        expect(await screen.findByText('Removed Forex Desk')).toBeInTheDocument();
        expect(getBranch).toHaveBeenCalledTimes(2);
    });

    it('explains who can add extensions when a branch is empty', async () => {
        getBranch.mockResolvedValue(branchFixture({ extensions: [], extension_count: 0 }));
        open();
        expect(await screen.findByText('The branch admin or Service Centre officer can add them.')).toBeInTheDocument();
    });

    it('shows a not-found page for an unknown branch', async () => {
        getBranch.mockRejectedValue({ response: { status: 404 } });
        open('/directory/branches/999');
        expect(await screen.findByText('This branch does not exist.')).toBeInTheDocument();
    });

    it('goes back to the list with the same filters', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open({ pathname: '/directory/branches/7', state: { from: 'q=kas&region=Central' } });
        const back = await screen.findByRole('link', { name: /All branches/ });
        expect(back).toHaveAttribute('href', '/directory?q=kas&region=Central');
    });

    it('goes back to the plain list when opened directly', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        expect(await screen.findByRole('link', { name: /All branches/ })).toHaveAttribute('href', '/directory');
    });
});
