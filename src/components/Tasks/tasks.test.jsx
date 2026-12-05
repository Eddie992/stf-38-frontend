import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../../context/ToastContext';

const auth = { isSupervisor: () => true };
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../api/tasks', async (orig) => ({
    ...(await orig()),
    getAssignedByMe: vi.fn(),
    getAssignedToMe: vi.fn(),
    getMyTasks: vi.fn(),
    updateTask: vi.fn(),
    archiveTask: vi.fn(),
    deleteTask: vi.fn(),
    createTask: vi.fn(),
}));
vi.mock('../../api/information', async (orig) => ({
    ...(await orig()),
    getEmployees: vi.fn(),
}));

import {
    getAssignedByMe, getAssignedToMe, getMyTasks, updateTask, archiveTask, deleteTask, createTask,
} from '../../api/tasks';
import { getEmployees } from '../../api/information';
import Tasks from '../../pages/Tasks';
import TaskDetailModal from './TaskDetailModal';
import { dueLabel, parseDueDate, fullDate, personName } from './taskFormat';

const wrap = (ui) => render(<ToastProvider><MemoryRouter>{ui}</MemoryRouter></ToastProvider>);

/** Local YYYY-MM-DD `offset` days from today (fixtures stay valid any day the suite runs). */
const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const JANE = { id: 5, first_name: 'Jane', last_name: 'Banda' };
const SAM = { id: 3, first_name: 'Sam', last_name: 'Okafor' };
const task = (id, title, status, extra = {}) => ({
    id, title, status, description: '', due_date: null,
    assigned_to_detail: JANE, created_by_detail: SAM, created_date: '2026-11-20T08:00:00Z', ...extra,
});

const ASSIGNED = [
    task(1, 'Count the vault', 'in_progress', { due_date: day(-3), description: 'Both drawers\nand the safe' }),
    task(2, 'File returns', 'blocked', { due_date: day(10) }),
    task(3, 'Close the till', 'done', { due_date: day(-3) }),
    task(4, 'Old audit', 'archived'),
];
const MINE = [task(10, 'Call the bank', 'paused', { assigned_to_detail: SAM })];

const rowFor = (title) => screen.getByText(title).closest('li');

beforeEach(() => {
    vi.clearAllMocks();
    auth.isSupervisor = () => true;
    getAssignedByMe.mockResolvedValue(ASSIGNED);
    getAssignedToMe.mockResolvedValue([]);
    getMyTasks.mockResolvedValue(MINE);
    getEmployees.mockResolvedValue([JANE]);
    updateTask.mockResolvedValue({});
    archiveTask.mockResolvedValue({});
    deleteTask.mockResolvedValue({});
    createTask.mockResolvedValue({});
});

describe('taskFormat', () => {
    const now = new Date(2026, 11, 5, 15, 0); // Dec 5 2026, afternoon

    it('reads YYYY-MM-DD as a local calendar day', () => {
        const d = parseDueDate('2026-12-12');
        expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 12]);
        expect(parseDueDate('')).toBeNull();
        expect(parseDueDate('not a date')).toBeNull();
    });

    it('labels due dates naturally', () => {
        expect(dueLabel('2026-12-05', 'in_progress', now)).toEqual({ text: 'Due today', overdue: false });
        expect(dueLabel('2026-12-06', 'in_progress', now)).toEqual({ text: 'Due tomorrow', overdue: false });
        expect(dueLabel('2026-12-12', 'in_progress', now)).toEqual({ text: 'Due Dec 12', overdue: false });
        expect(dueLabel('2027-01-09', 'in_progress', now)).toEqual({ text: 'Due Jan 9, 2027', overdue: false });
        expect(dueLabel(null, 'in_progress', now)).toBeNull();
    });

    it('marks past due dates overdue only for open tasks', () => {
        expect(dueLabel('2026-12-03', 'blocked', now)).toEqual({ text: 'Overdue · Dec 3', overdue: true });
        expect(dueLabel('2026-12-03', 'done', now).overdue).toBe(false);
        expect(dueLabel('2026-12-03', 'archived', now).overdue).toBe(false);
    });

    it('formats names and full dates', () => {
        expect(personName(JANE)).toBe('Jane Banda');
        expect(personName(null)).toBe('');
        expect(fullDate('2026-12-12')).toBe('Dec 12, 2026');
    });
});

describe('Tasks page: supervisor', () => {
    it('renders the quiet header and panels', async () => {
        wrap(<Tasks />);
        expect(screen.getByRole('heading', { level: 1, name: 'Tasks' })).toBeInTheDocument();
        expect(await screen.findByRole('heading', { name: /Assigned tasks/ })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: /My tasks/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Assign task' })).toHaveClass('btn-black');
        expect(screen.getByRole('button', { name: 'Add task' })).toHaveClass('btn-black');
    });

    it('shows ongoing tasks as rows with assignee, due date and status', async () => {
        wrap(<Tasks />);
        const row = (await screen.findByText('Count the vault')).closest('button');
        expect(row).toHaveClass('q-row');
        expect(within(row).getByText('Jane Banda')).toBeInTheDocument();
        expect(within(row).getByText('In Progress')).toHaveClass('common-badge');
        expect(within(row).getByText('Both drawers and the safe')).toHaveClass('q-row-sub');
        expect(within(rowFor('File returns')).getByText('Blocked')).toBeInTheDocument();
        // done and archived are not in the Ongoing list
        expect(screen.queryByText('Close the till')).not.toBeInTheDocument();
        expect(screen.queryByText('Old audit')).not.toBeInTheDocument();
    });

    it('marks overdue dates on open tasks only', async () => {
        wrap(<Tasks />);
        const overdue = await screen.findByText(/^Overdue · /);
        expect(overdue).toHaveClass('q-overdue');
        expect(rowFor('Count the vault')).toContainElement(overdue);
        expect(within(rowFor('File returns')).getByText(/^Due /)).not.toHaveClass('q-overdue');
    });

    it('switches between Ongoing and Complete with counts', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        const ongoing = await screen.findByRole('button', { name: /Ongoing\s*2/ });
        const complete = screen.getByRole('button', { name: /Complete\s*1/ });
        expect(ongoing).toHaveAttribute('aria-pressed', 'true');
        expect(complete).toHaveAttribute('aria-pressed', 'false');

        await user.click(complete);
        expect(complete).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText('Close the till')).toBeInTheDocument();
        expect(screen.queryByText('Count the vault')).not.toBeInTheDocument();
        // a done task past its due date is not overdue
        expect(screen.queryByText(/^Overdue/)).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Archive all' })).toBeInTheDocument();
    });

    it('archives a completed task and moves it to the collapsed Archived panel', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        await user.click(await screen.findByRole('button', { name: /Complete\s*1/ }));
        await user.click(screen.getByRole('button', { name: 'Archive Close the till' }));
        expect(archiveTask).toHaveBeenCalledWith(3);
        await waitFor(() => expect(screen.getByRole('button', { name: /Complete\s*0/ })).toBeInTheDocument());

        const toggle = screen.getByRole('button', { name: /Archived\s*2/ });
        expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(screen.queryByText('Old audit')).not.toBeInTheDocument();
        await user.click(toggle);
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('Old audit')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Restore Old audit' }));
        expect(updateTask).toHaveBeenCalledWith(4, { status: 'done' });
    });

    it('opens the detail modal from a row and updates status', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        await user.click((await screen.findByText('File returns')).closest('button'));
        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByRole('heading', { name: 'File returns' })).toBeInTheDocument();
        expect(within(dialog).getByText('Assigned to')).toBeInTheDocument();
        expect(within(dialog).getByText('Created by')).toBeInTheDocument();

        await user.click(within(dialog).getByRole('button', { name: 'Done' }));
        expect(updateTask).toHaveBeenCalledWith(2, { status: 'done' });
        await waitFor(() => expect(screen.getByRole('button', { name: /Complete\s*2/ })).toBeInTheDocument());
    });

    it('deletes a personal task after confirming', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        await user.click(await screen.findByRole('button', { name: 'Delete task Call the bank' }));
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        expect(deleteTask).toHaveBeenCalledWith(10);
        await waitFor(() => expect(screen.queryByText('Call the bank')).not.toBeInTheDocument());
        expect(screen.getByText(/No personal tasks/)).toHaveClass('q-empty');
    });

    it('assigns a task through the modal', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        await user.click(await screen.findByRole('button', { name: 'Assign task' }));
        await user.type(screen.getByLabelText(/Title/), 'Restock forms');
        await user.selectOptions(screen.getByLabelText(/Assign To/), '5');
        await user.click(screen.getByRole('button', { name: 'Assign Task' }));
        expect(createTask).toHaveBeenCalledWith({ title: 'Restock forms', assigned_to: 5 });
    });

    it('shows one-sentence empty states', async () => {
        getAssignedByMe.mockResolvedValue([]);
        getMyTasks.mockResolvedValue([]);
        wrap(<Tasks />);
        expect(await screen.findByText(/No ongoing tasks/)).toHaveClass('q-empty');
        expect(screen.getByText(/No personal tasks/)).toHaveClass('q-empty');
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('never shows the old "Click to view details" hint', async () => {
        wrap(<Tasks />);
        await screen.findByText('Count the vault');
        expect(screen.queryByText(/click to view/i)).not.toBeInTheDocument();
    });
});

describe('Tasks page: employee', () => {
    beforeEach(() => {
        auth.isSupervisor = () => false;
        getAssignedToMe.mockResolvedValue([
            task(20, 'Update the ledger', 'in_progress', { due_date: day(-1) }),
            task(21, 'Sort the mail', 'done'),
        ]);
    });

    it('renders supervisor tasks as rows with creator and status', async () => {
        wrap(<Tasks />);
        expect(screen.getByRole('heading', { level: 1, name: 'Tasks' })).toBeInTheDocument();
        const row = (await screen.findByText('Update the ledger')).closest('button');
        expect(row).toHaveClass('q-row');
        expect(within(row).getByText('From Sam Okafor')).toBeInTheDocument();
        expect(within(row).getByText('In Progress')).toBeInTheDocument();
        expect(within(row).getByText(/^Overdue · /)).toHaveClass('q-overdue');
        expect(screen.queryByRole('button', { name: 'Assign task' })).not.toBeInTheDocument();
        expect(getAssignedByMe).not.toHaveBeenCalled();
    });

    it('switches Ongoing/Complete and opens details', async () => {
        const user = userEvent.setup();
        wrap(<Tasks />);
        await user.click(await screen.findByRole('button', { name: /Complete\s*1/ }));
        expect(screen.getByText('Sort the mail')).toBeInTheDocument();
        expect(screen.queryByText('Update the ledger')).not.toBeInTheDocument();
        await user.click(screen.getByText('Sort the mail').closest('button'));
        expect(screen.getByRole('dialog')).toHaveTextContent('Sort the mail');
    });

    it('shows empty states', async () => {
        getAssignedToMe.mockResolvedValue([]);
        getMyTasks.mockResolvedValue([]);
        wrap(<Tasks />);
        expect(await screen.findByText('Nothing assigned to you right now.')).toHaveClass('q-empty');
        expect(screen.getByText(/Your to-do list is empty/)).toHaveClass('q-empty');
    });
});

describe('TaskDetailModal', () => {
    it('shows quiet meta lines and a pressed status segment', () => {
        wrap(<TaskDetailModal task={task(1, 'Count the vault', 'blocked', { due_date: '2026-12-12' })} onClose={() => {}} />);
        expect(screen.getByText('Dec 12, 2026')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Blocked' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('button', { name: 'Done' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('closes from the overlay but not from inside the box', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const { container } = wrap(<TaskDetailModal task={task(1, 'X', 'done')} onClose={onClose} />);
        await user.click(screen.getByRole('dialog'));
        expect(onClose).not.toHaveBeenCalled();
        await user.click(container.querySelector('.modal-overlay'));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
