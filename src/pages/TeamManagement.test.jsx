import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../context/ToastContext';

vi.mock('../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

import axiosInstance from '../api/axios';
import { API_ENDPOINTS } from '../utils/constants';
import TeamManagement from './TeamManagement';

const ADA = {
    id: 11, first_name: 'Ada', last_name: 'Banda', email: 'ada@nbm.mw', employee_id: 'E-1001',
    position: 'Teller', phone: '0999 111 222', department: 'Operations',
};
const JOE = { id: 12, first_name: 'Joe', last_name: 'Phiri', email: 'joe@nbm.mw', employee_id: '', position: '' };

const wrap = () => render(<ToastProvider><TeamManagement /></ToastProvider>);

beforeEach(() => {
    vi.clearAllMocks();
    axiosInstance.get.mockResolvedValue({ data: [ADA, JOE] });
    axiosInstance.post.mockResolvedValue({ data: {} });
});

describe('Team management', () => {
    it('lists pending people with initials, name and meta, and a count', async () => {
        wrap();
        const list = await screen.findByRole('list', { name: 'Pending approvals' });
        const rows = within(list).getAllByRole('listitem');
        expect(rows).toHaveLength(2);
        expect(within(rows[0]).getByText('AB')).toBeInTheDocument();
        expect(within(rows[0]).getByText('Ada Banda', { selector: '.q-row-title' })).toBeInTheDocument();
        expect(rows[0]).toHaveTextContent('Teller');
        expect(rows[0]).toHaveTextContent('ID E-1001');
        expect(rows[0]).toHaveTextContent('ada@nbm.mw');
        // Missing position/ID are left out, not shown as dashes
        expect(rows[1]).not.toHaveTextContent('ID');
        expect(rows[1]).not.toHaveTextContent('—');
        expect(screen.getByRole('heading', { name: /Pending approvals/ })).toHaveTextContent('2');
        expect(axiosInstance.get).toHaveBeenCalledWith(API_ENDPOINTS.PENDING_SUBORDINATES);
    });

    it('approves straight from the list and reloads', async () => {
        const user = userEvent.setup();
        wrap();
        await screen.findByRole('button', { name: 'Approve Ada Banda' });
        axiosInstance.get.mockResolvedValue({ data: [JOE] });

        await user.click(screen.getByRole('button', { name: 'Approve Ada Banda' }));
        await waitFor(() => expect(axiosInstance.post).toHaveBeenCalledWith(`${API_ENDPOINTS.APPROVE_USER}11/`));
        expect(await screen.findByText('User approved successfully')).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole('button', { name: 'Approve Ada Banda' })).not.toBeInTheDocument());
        expect(axiosInstance.get).toHaveBeenCalledTimes(2);
    });

    it('Review opens the details sheet, which can approve', async () => {
        const user = userEvent.setup();
        wrap();
        await user.click(await screen.findByRole('button', { name: 'Review Ada Banda' }));
        const sheet = screen.getByRole('dialog', { name: 'Ada Banda' });
        expect(within(sheet).getByText('E-1001')).toBeInTheDocument();
        expect(within(sheet).getAllByText('Not provided').length).toBeGreaterThan(0);

        await user.click(within(sheet).getByRole('button', { name: 'Approve' }));
        await waitFor(() => expect(axiosInstance.post).toHaveBeenCalledWith(`${API_ENDPOINTS.APPROVE_USER}11/`));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('Request changes sends feedback (reject flow)', async () => {
        const user = userEvent.setup();
        wrap();
        await user.click(await screen.findByRole('button', { name: 'Review Ada Banda' }));
        const sheet = screen.getByRole('dialog');
        await user.click(within(sheet).getByRole('button', { name: 'Request changes' }));

        const send = within(sheet).getByRole('button', { name: 'Send feedback' });
        expect(send).toBeDisabled();
        await user.type(within(sheet).getByLabelText('What should Ada fix before you approve?'), 'Fix your ID');
        await user.click(send);
        await waitFor(() => expect(axiosInstance.post).toHaveBeenCalledWith(
            `${API_ENDPOINTS.REJECT_USER}11/`, { feedback: 'Fix your ID' },
        ));
        expect(await screen.findByText('Feedback sent to employee')).toBeInTheDocument();
    });

    it('shows the server error when feedback fails', async () => {
        const user = userEvent.setup();
        axiosInstance.post.mockRejectedValue({ response: { data: { error: 'Already rejected' } } });
        wrap();
        await user.click(await screen.findByRole('button', { name: 'Review Ada Banda' }));
        await user.click(screen.getByRole('button', { name: 'Request changes' }));
        await user.type(screen.getByRole('textbox'), 'x');
        await user.click(screen.getByRole('button', { name: 'Send feedback' }));
        expect(await screen.findByText('Already rejected')).toBeInTheDocument();
    });

    it('closes the sheet with Close and with Escape', async () => {
        const user = userEvent.setup();
        wrap();
        await user.click(await screen.findByRole('button', { name: 'Review Ada Banda' }));
        await user.click(screen.getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Review Joe Phiri' }));
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('shows the empty state when nobody is waiting', async () => {
        axiosInstance.get.mockResolvedValue({ data: [] });
        wrap();
        expect(await screen.findByText('No one is waiting for approval.')).toBeInTheDocument();
        expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('tells the user when the list fails to load', async () => {
        axiosInstance.get.mockRejectedValue(new Error('down'));
        wrap();
        expect(await screen.findByText('Failed to load pending approvals')).toBeInTheDocument();
    });
});
