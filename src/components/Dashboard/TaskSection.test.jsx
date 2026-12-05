import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt } from '../../test/render';

const auth = { user: { id: 1, role: 'employee' }, isSupervisor: () => false };
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../api/tasks', async (orig) => ({
    ...(await orig()),
    getAssignedToMe: vi.fn(),
    getAssignedByMe: vi.fn(),
    getMyTasks: vi.fn(),
    deleteTask: vi.fn(),
    updateTask: vi.fn(),
}));

import { getAssignedToMe, getAssignedByMe, getMyTasks, deleteTask } from '../../api/tasks';
import TaskSection from './TaskSection';

/** Local YYYY-MM-DD `offset` days from today (matches how the API sends due dates). */
const day = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString('en-CA');
};

const person = (first, last) => ({ first_name: first, last_name: last });
const task = (id, title, status, extra = {}) => ({
    id, title, status, description: '', due_date: null,
    assigned_to_detail: null, created_by_detail: null, ...extra,
});

const ASSIGNED = [
    task(1, 'File the monthly report', 'in_progress', {
        due_date: day(-2), created_by_detail: person('Sam', 'Okafor'),
    }),
    task(2, 'Restock the forex desk', 'blocked', { due_date: day(1) }),
];
const MINE = [
    task(10, 'Call the bank', 'done', { due_date: day(-5) }),
    task(11, 'Book leave', 'paused'),
];

const panel = () => screen.getByRole('region', { name: 'Tasks' });

beforeEach(() => {
    vi.clearAllMocks();
    auth.isSupervisor = () => false;
    getAssignedToMe.mockResolvedValue(ASSIGNED);
    getAssignedByMe.mockResolvedValue([]);
    getMyTasks.mockResolvedValue(MINE);
    deleteTask.mockResolvedValue({});
});

describe('Dashboard tasks panel', () => {
    it('is a quiet panel with a segmented Assigned / My tasks switch showing counts', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        const group = within(panel()).getByRole('group', { name: 'Which tasks' });
        const assigned = within(group).getByRole('button', { name: /^Assigned/ });
        const mine = within(group).getByRole('button', { name: /^My tasks/ });
        expect(assigned).toHaveAttribute('aria-pressed', 'true');
        expect(assigned).toHaveTextContent('2');
        expect(mine).toHaveAttribute('aria-pressed', 'false');
        expect(mine).toHaveTextContent('2');
        expect(panel()).toHaveClass('q-panel');
    });

    it('switches between assigned and my tasks', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        expect(screen.getByRole('button', { name: /^My tasks/ })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText('Call the bank')).toBeInTheDocument();
        expect(screen.queryByText('File the monthly report')).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: /^Assigned/ }));
        expect(screen.getByText('File the monthly report')).toBeInTheDocument();
        expect(screen.queryByText('Call the bank')).toBeNull();
    });

    it('shows each task as a row with status, due date and who set it, and no "View" text', async () => {
        renderAt(<TaskSection />);
        const list = await screen.findByRole('list', { name: 'Assigned tasks' });
        const rows = within(list).getAllByRole('listitem');
        expect(rows).toHaveLength(2);
        const first = within(rows[0]).getByRole('button');
        expect(first).toHaveClass('q-row');
        expect(first).toHaveTextContent('File the monthly report');
        expect(first).toHaveTextContent('In Progress');
        expect(first).toHaveTextContent('From Sam Okafor');
        expect(within(first).getByText(/^Overdue · /)).toHaveClass('q-overdue');
        expect(first.querySelector('.q-chevron')).not.toBeNull();
        const second = within(rows[1]).getByRole('button');
        expect(second).toHaveTextContent('Blocked');
        expect(second).toHaveTextContent('Due tomorrow');
        expect(second.querySelector('.q-overdue')).toBeNull();
        expect(screen.queryByText('View')).toBeNull();
    });

    it('never marks a finished task as overdue', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        const row = screen.getByText('Call the bank').closest('button');
        expect(row).toHaveTextContent(/Due /);
        expect(row.querySelector('.q-overdue')).toBeNull();
    });

    it('opens the task when the row is clicked', async () => {
        renderAt(<TaskSection />);
        const row = (await screen.findByText('Restock the forex desk')).closest('button');
        await userEvent.click(row);
        const dialog = await screen.findByRole('dialog', { name: 'Task Details' });
        expect(within(dialog).getByText('Restock the forex desk')).toBeInTheDocument();
    });

    it('links to all tasks', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        await userEvent.click(screen.getByRole('link', { name: 'View all' }));
        expect(screen.getByTestId('location')).toHaveTextContent('/tasks');
    });

    it('refresh re-fetches the tasks', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        expect(getMyTasks).toHaveBeenCalledTimes(1);
        await userEvent.click(screen.getByRole('button', { name: 'Refresh tasks' }));
        await waitFor(() => expect(getMyTasks).toHaveBeenCalledTimes(2));
        expect(getAssignedToMe).toHaveBeenCalledTimes(2);
    });

    it('supervisors see tasks they assigned, labelled with the assignee', async () => {
        auth.isSupervisor = () => true;
        getAssignedByMe.mockResolvedValue([
            task(5, 'Audit tills', 'in_progress', { assigned_to_detail: person('Ada', 'Banda') }),
        ]);
        renderAt(<TaskSection />);
        const row = (await screen.findByText('Audit tills')).closest('button');
        expect(row).toHaveTextContent('To Ada Banda');
        expect(getAssignedToMe).not.toHaveBeenCalled();
    });

    it('offers add-task only on My tasks, as a labelled icon button', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        expect(screen.queryByRole('button', { name: 'Add task' })).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Add task' }));
        expect(await screen.findByRole('heading', { name: 'Add Personal Task' })).toBeInTheDocument();
    });

    it('deletes a finished personal task after confirming', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        expect(screen.queryByRole('button', { name: 'Delete task Book leave' })).toBeNull();   // not done
        await userEvent.click(screen.getByRole('button', { name: 'Delete task Call the bank' }));
        expect(screen.queryByRole('dialog')).toBeNull();   // did not open the task
        await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
        await waitFor(() => expect(deleteTask).toHaveBeenCalledWith(10));
        await waitFor(() => expect(screen.queryByText('Call the bank')).toBeNull());
        expect(screen.getByRole('button', { name: /^My tasks/ })).toHaveTextContent('1');
    });

    it('cancelling the delete keeps the task', async () => {
        renderAt(<TaskSection />);
        await screen.findByText('File the monthly report');
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Delete task Call the bank' }));
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(deleteTask).not.toHaveBeenCalled();
        expect(screen.getByText('Call the bank')).toBeInTheDocument();
    });

    it('says what to do when there are no tasks', async () => {
        getAssignedToMe.mockResolvedValue([]);
        getMyTasks.mockResolvedValue([]);
        renderAt(<TaskSection />);
        expect(await screen.findByText('Nothing assigned to you right now.')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: /^My tasks/ }));
        expect(screen.getByText('No personal tasks. Add one with the + button.')).toBeInTheDocument();
    });

    it('shows at most six tasks', async () => {
        getAssignedToMe.mockResolvedValue(Array.from({ length: 9 }, (_, i) => task(100 + i, `Task ${i}`, 'in_progress')));
        renderAt(<TaskSection />);
        const list = await screen.findByRole('list', { name: 'Assigned tasks' });
        expect(within(list).getAllByRole('listitem')).toHaveLength(6);
        expect(screen.getByRole('button', { name: /^Assigned/ })).toHaveTextContent('9');
    });
});
