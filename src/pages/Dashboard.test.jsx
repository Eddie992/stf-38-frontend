import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderAt } from '../test/render';
import { CLOCK_STATES } from '../utils/constants';

const auth = { user: null, isSupervisor: () => false };
vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }));

const timeTrack = {
    clockStatus: 'NOT_CLOCKED_IN', loading: false,
    handleClockIn: vi.fn(), handleStartBreak: vi.fn(), handleEndBreak: vi.fn(), handleClockOut: vi.fn(),
};
vi.mock('../context/TimeTrackContext', () => ({ useTimeTrack: () => timeTrack }));

vi.mock('../api/axios', () => ({ default: { get: vi.fn() } }));
vi.mock('../api/timetrack', async (orig) => ({ ...(await orig()), getMyRecords: vi.fn() }));
vi.mock('../api/tasks', async (orig) => ({
    ...(await orig()),
    getAssignedToMe: vi.fn(), getAssignedByMe: vi.fn(), getMyTasks: vi.fn(), deleteTask: vi.fn(),
}));
vi.mock('../api/information', async (orig) => ({ ...(await orig()), getCommunications: vi.fn() }));

import axiosInstance from '../api/axios';
import { getMyRecords } from '../api/timetrack';
import { getAssignedToMe, getAssignedByMe, getMyTasks } from '../api/tasks';
import { getCommunications } from '../api/information';
import { API_ENDPOINTS } from '../utils/constants';
import Dashboard from './Dashboard';

const today = () => new Date().toLocaleDateString('en-CA');
const statsPanel = () => screen.getByRole('region', { name: 'My stats' });
const statValue = (label) => within(statsPanel()).getByText(label).nextElementSibling;

beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: 1, first_name: 'Eddie', role: 'employee', service_centre: null };
    auth.isSupervisor = () => false;
    timeTrack.clockStatus = CLOCK_STATES.NOT_CLOCKED_IN;
    timeTrack.loading = false;
    axiosInstance.get.mockResolvedValue({ data: [] });
    getMyRecords.mockResolvedValue([]);
    getAssignedToMe.mockResolvedValue([]);
    getAssignedByMe.mockResolvedValue([]);
    getMyTasks.mockResolvedValue([]);
    getCommunications.mockResolvedValue([]);
});

describe('Dashboard approval notice', () => {
    it('shows a quiet notice with the pending count and a Review link for supervisors', async () => {
        auth.user = { ...auth.user, role: 'supervisor' };
        auth.isSupervisor = () => true;
        axiosInstance.get.mockResolvedValue({ data: [{ id: 1 }, { id: 2 }, { id: 3 }] });
        renderAt(<Dashboard />, { path: '/dashboard', entries: ['/dashboard'] });

        const notice = await screen.findByRole('status');
        expect(notice).toHaveClass('q-notice');
        expect(notice).toHaveTextContent('3 employees are waiting for your approval.');
        expect(notice.querySelector('.q-notice-dot')).not.toBeNull();
        expect(axiosInstance.get).toHaveBeenCalledWith(API_ENDPOINTS.PENDING_SUBORDINATES);
        expect(document.querySelector('.approval-alert')).toBeNull();

        await userEvent.click(within(notice).getByRole('link', { name: 'Review' }));
        expect(screen.getByTestId('location')).toHaveTextContent('/team-management');
    });

    it('uses the singular for one person', async () => {
        auth.user = { ...auth.user, role: 'admin' };
        axiosInstance.get.mockResolvedValue({ data: [{ id: 1 }] });
        renderAt(<Dashboard />);
        expect(await screen.findByRole('status')).toHaveTextContent('1 employee is waiting for your approval.');
    });

    it('is hidden when nobody is waiting', async () => {
        auth.user = { ...auth.user, role: 'supervisor' };
        renderAt(<Dashboard />);
        await waitFor(() => expect(axiosInstance.get).toHaveBeenCalled());
        expect(screen.queryByRole('status')).toBeNull();
    });

    it('is never fetched for employees', async () => {
        renderAt(<Dashboard />);
        await screen.findByText('Hours this month');
        expect(axiosInstance.get).not.toHaveBeenCalled();
        expect(screen.queryByRole('status')).toBeNull();
    });
});

describe('Dashboard stats', () => {
    it('reads "Not yet" instead of dashes before clocking in', async () => {
        renderAt(<Dashboard />);
        await waitFor(() => expect(statValue('Clocked in today')).toHaveTextContent('Not yet'));
        expect(statValue('Clocked in today')).toHaveClass('q-stat-value', 'muted');
        expect(statValue('Clocked out today')).toHaveTextContent('Not yet');
        expect(statValue('Hours this month')).toHaveTextContent('0h');
        expect(statsPanel()).toHaveClass('q-panel');
        expect(screen.queryByText('--')).toBeNull();
    });

    it('shows clock-in time and monthly hours from this month\'s records', async () => {
        getMyRecords.mockResolvedValue([
            { date: today(), start_time: '08:00:00', end_time: null, hours_worked: '3.5' },
        ]);
        renderAt(<Dashboard />);
        await waitFor(() => expect(statValue('Clocked in today')).toHaveTextContent('8:00 AM'));
        expect(statValue('Clocked in today')).not.toHaveClass('muted');
        expect(statValue('Hours this month')).toHaveTextContent('3h 30m');
        expect(statValue('Clocked out today')).toHaveTextContent('Not yet');
        expect(getMyRecords).toHaveBeenCalledWith({ start_date: expect.any(String) });
    });

    it('refreshes stats from a labelled icon button', async () => {
        renderAt(<Dashboard />);
        await waitFor(() => expect(getMyRecords).toHaveBeenCalledTimes(1));
        await userEvent.click(screen.getByRole('button', { name: 'Refresh stats' }));
        await waitFor(() => expect(getMyRecords).toHaveBeenCalledTimes(2));
    });
});

describe('Dashboard layout', () => {
    it('keeps the clock card and shows Tasks and Announcements panels', async () => {
        renderAt(<Dashboard />);
        expect(screen.getByRole('heading', { level: 1, name: /, Eddie\.$/ })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Clock In' })).toBeInTheDocument();
        expect(document.querySelector('.greeting-card .greeting-time')).not.toBeNull();
        expect(await screen.findByRole('region', { name: 'Tasks' })).toHaveClass('q-panel');
        expect(screen.getByRole('region', { name: 'Announcements' })).toHaveClass('q-panel');
        expect(screen.queryByText('View')).toBeNull();
    });

    it('clock card buttons still call the time-track actions', async () => {
        timeTrack.clockStatus = CLOCK_STATES.CLOCKED_IN;
        renderAt(<Dashboard />);
        await userEvent.click(screen.getByRole('button', { name: 'Lunch Break' }));
        expect(timeTrack.handleStartBreak).toHaveBeenCalled();
        await userEvent.click(screen.getByRole('button', { name: 'Clock Out' }));
        expect(timeTrack.handleClockOut).toHaveBeenCalled();
    });
});
