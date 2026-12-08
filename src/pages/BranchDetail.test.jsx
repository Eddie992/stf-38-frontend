import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt, branchFixture, BRANCH_PID } from '../test/render';

vi.mock('../api/directory', async (orig) => ({
    ...(await orig()),
    getBranch: vi.fn(),
    deleteExtension: vi.fn(),
    exportBranch: vi.fn(),
    reorderExtensions: vi.fn(),
}));

import { getBranch, deleteExtension, reorderExtensions } from '../api/directory';
import BranchDetail from './BranchDetail';

const open = (entry = `/directory/branches/${BRANCH_PID}`) =>
    renderAt(<BranchDetail />, { path: '/directory/branches/:publicId', entries: [entry] });

beforeEach(() => vi.clearAllMocks());

describe('BranchDetail page', () => {
    it('is a full page, not a popup', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        expect(await screen.findByRole('heading', { level: 1, name: 'Capital City Service Centre' })).toBeInTheDocument();
        expect(document.querySelector('.modal-overlay')).toBeNull();
        expect(getBranch).toHaveBeenCalledWith(BRANCH_PID);
    });

    it('lists manager first, then leadership, then staff, with extensions', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        const table = await screen.findByRole('table');
        const rows = within(table).getAllByRole('row').slice(1);
        expect(rows.map(r => r.textContent)).toEqual([
            'Service Centre Manager',
            'Service Centre Manager2101',
            'Leadership',
            'Operations Manager2102',
            'Customer Service Supervisor2103',
            'Staff',
            'Forex DeskGround floor2130',
            'Teller 12120',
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
        await waitFor(() => expect(deleteExtension).toHaveBeenCalledWith(BRANCH_PID, 2));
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
        open({ pathname: `/directory/branches/${BRANCH_PID}`, state: { from: 'q=kas&region=Central' } });
        const back = await screen.findByRole('link', { name: /All branches/ });
        expect(back).toHaveAttribute('href', '/directory?q=kas&region=Central');
    });

    it('goes back to the plain list when opened directly', async () => {
        getBranch.mockResolvedValue(branchFixture());
        open();
        expect(await screen.findByRole('link', { name: /All branches/ })).toHaveAttribute('href', '/directory');
    });

    describe('ordering', () => {
        const ids = (list) => list.map(e => e.id);

        it('moves a position down within its group and saves the full order', async () => {
            const branch = branchFixture({ can_edit: true });
            getBranch.mockResolvedValue(branch);
            const reordered = [branch.extensions[0], branch.extensions[2], branch.extensions[1], ...branch.extensions.slice(3)];
            reorderExtensions.mockResolvedValue(reordered);
            open();
            await userEvent.click(await screen.findByRole('button', { name: 'Move Operations Manager down' }));
            expect(reorderExtensions).toHaveBeenCalledWith(BRANCH_PID, [1, 4, 3, 2, 5]);
            const names = within(screen.getByRole('table')).getAllByText(/Manager|Supervisor/).map(n => n.textContent);
            expect(names).toEqual(['Service Centre Manager', 'Service Centre Manager', 'Customer Service Supervisor', 'Operations Manager']);
            expect(ids(reordered)).toEqual([1, 4, 3, 2, 5]);
        });

        it('cannot move past the edge of a group', async () => {
            getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
            open();
            await screen.findByRole('table');
            expect(screen.getByRole('button', { name: 'Move Service Centre Manager up' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Move Service Centre Manager down' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Move Operations Manager up' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Move Customer Service Supervisor down' })).toBeDisabled();
            expect(screen.getByRole('button', { name: 'Move Teller 1 up' })).toBeEnabled();
        });

        it('hides the arrows while searching and for read-only users', async () => {
            getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
            open();
            await screen.findByRole('table');
            await userEvent.type(screen.getByLabelText('Find a position or extension'), 'teller');
            expect(screen.queryByRole('button', { name: /Move/ })).toBeNull();
            cleanup();
            getBranch.mockResolvedValue(branchFixture({ can_edit: false }));
            open();
            await screen.findByRole('table');
            expect(screen.queryByRole('button', { name: /Move/ })).toBeNull();
        });

        it('reloads the saved order if the move fails', async () => {
            getBranch.mockResolvedValue(branchFixture({ can_edit: true }));
            reorderExtensions.mockRejectedValue({ response: { data: { error: 'nope' } } });
            open();
            await userEvent.click(await screen.findByRole('button', { name: 'Move Teller 1 up' }));
            expect(await screen.findByText('nope')).toBeInTheDocument();
            await waitFor(() => expect(getBranch).toHaveBeenCalledTimes(2));
        });
    });
});
