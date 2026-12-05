import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../api/timetrack', () => ({ getMyRecords: vi.fn() }));

import { getMyRecords } from '../api/timetrack';
import { getFirstDayOfMonth } from '../utils/timeUtils';
import History from './History';

const rec = (date, start, end, hours, extra = {}) => ({
    date, start_time: start, end_time: end, hours_worked: hours, ...extra,
});

const RECORDS = [
    rec('2026-12-03', '08:00:00', '16:30:00', 8.5),
    rec('2026-12-04', '08:15:00', '15:45:00', 7.5, { shift_type: 'Night shift' }),
    rec('2026-12-05', '09:00:00', '11:00:00', 2), // Saturday: hidden and not counted
];

beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    getMyRecords.mockResolvedValue(RECORDS);
});

describe('Time logs page', () => {
    it('loads this month by default and shows weekday rows, total and summary', async () => {
        render(<History />);
        expect(screen.getByRole('heading', { level: 1, name: 'Time logs' })).toBeInTheDocument();
        expect(getMyRecords).toHaveBeenCalledWith({ start_date: getFirstDayOfMonth() });

        const table = await screen.findByRole('table');
        const rows = within(table).getAllByRole('row');
        // header + 2 weekday rows + footer
        expect(rows).toHaveLength(4);
        expect(within(rows[1]).getByText('Thu, Dec 3')).toBeInTheDocument();
        expect(within(rows[1]).getByText('8h 30m')).toBeInTheDocument();
        expect(within(rows[2]).getByText('Fri, Dec 4')).toBeInTheDocument();
        expect(within(rows[2]).getByText('Night shift')).toBeInTheDocument();
        expect(screen.queryByText('Sat, Dec 5')).not.toBeInTheDocument();

        const footer = rows[3];
        expect(within(footer).getByText('Total for selected range')).toBeInTheDocument();
        expect(within(footer).getByText('16h')).toBeInTheDocument();

        const summary = screen.getByLabelText('Summary');
        expect(within(summary).getByText('Days worked').nextSibling).toHaveTextContent('2');
        expect(within(summary).getByText('Total hours').nextSibling).toHaveTextContent('16h');
        expect(within(summary).getByText('Average per day').nextSibling).toHaveTextContent('8h');
    });

    it('Apply loads the chosen range and Clear goes back to this month', async () => {
        const user = userEvent.setup();
        render(<History />);
        await screen.findByRole('table');

        const apply = screen.getByRole('button', { name: 'Apply' });
        expect(apply).toBeDisabled();

        await user.type(screen.getByLabelText('Start date'), '2026-11-01');
        await user.type(screen.getByLabelText('End date'), '2026-11-30');
        await user.click(apply);
        await waitFor(() => expect(getMyRecords).toHaveBeenLastCalledWith({ start_date: '2026-11-01', end_date: '2026-11-30' }));

        await user.click(screen.getByRole('button', { name: 'Clear' }));
        await waitFor(() => expect(getMyRecords).toHaveBeenLastCalledWith({ start_date: getFirstDayOfMonth() }));
        expect(screen.getByLabelText('Start date')).toHaveValue('');
        expect(screen.getByLabelText('End date')).toHaveValue('');
    });

    it('applies an open-ended range with only a start date', async () => {
        const user = userEvent.setup();
        render(<History />);
        await screen.findByRole('table');
        await user.type(screen.getByLabelText('Start date'), '2026-10-15');
        await user.click(screen.getByRole('button', { name: 'Apply' }));
        await waitFor(() => expect(getMyRecords).toHaveBeenLastCalledWith({ start_date: '2026-10-15' }));
    });

    it('shows one muted sentence when the range has no logs', async () => {
        getMyRecords.mockResolvedValue([]);
        render(<History />);
        expect(await screen.findByText('No time logs in this range. Pick other dates or clear the filter.')).toBeInTheDocument();
        expect(screen.queryByRole('table')).not.toBeInTheDocument();
    });

    it('treats a failed load as empty instead of crashing', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        getMyRecords.mockRejectedValue(new Error('down'));
        render(<History />);
        expect(await screen.findByText(/No time logs in this range/)).toBeInTheDocument();
    });

    it('keeps Export visible but disabled (not built yet)', async () => {
        render(<History />);
        expect(screen.getByRole('button', { name: 'Export' })).toBeDisabled();
        await screen.findByRole('table');
    });
});
