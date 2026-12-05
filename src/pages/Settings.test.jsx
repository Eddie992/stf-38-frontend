import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../context/ToastContext';

const auth = { user: null, refreshUser: vi.fn() };
vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../api/axios', () => ({ default: { get: vi.fn(), patch: vi.fn(), post: vi.fn() } }));
vi.mock('../api/directory', async (orig) => ({
    ...(await orig()),
    getBranches: vi.fn(),
    setMyServiceCentre: vi.fn(),
}));

import axiosInstance from '../api/axios';
import { getBranches, setMyServiceCentre } from '../api/directory';
import { API_ENDPOINTS } from '../utils/constants';
import Settings from './Settings';

const LLW = { id: 15, name: 'Lilongwe Service Centre', region: 'Central' };
const MZU = { id: 22, name: 'Mzuzu Service Centre', region: 'Northern' };

const wrap = () => render(<ToastProvider><Settings /></ToastProvider>);

beforeEach(() => {
    vi.clearAllMocks();
    auth.user = {
        id: 9, first_name: 'Ada', last_name: 'Banda', email: 'ada@nbm.mw', phone: '0999',
        service_centre: LLW.id,
    };
    auth.refreshUser.mockResolvedValue();
    getBranches.mockResolvedValue([LLW, MZU]);
    axiosInstance.patch.mockResolvedValue({ data: {} });
    setMyServiceCentre.mockResolvedValue({});
});

describe('My profile (Settings)', () => {
    it('renders the header, tabs and both sections', async () => {
        wrap();
        expect(screen.getByRole('heading', { level: 1, name: 'My profile' })).toBeInTheDocument();
        expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['Profile', 'Notifications', 'Application']);
        expect(screen.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByRole('heading', { name: 'Personal information' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Service centre' })).toBeInTheDocument();
        expect(screen.getByLabelText('First name')).toHaveValue('Ada');
        expect(screen.getByLabelText('Last name')).toHaveValue('Banda');
        expect(screen.getByLabelText('Email address')).toHaveValue('ada@nbm.mw');
        expect(screen.getByLabelText('Work phone')).toHaveValue('0999');
        await waitFor(() => expect(screen.getByLabelText('Service centre')).toHaveValue(String(LLW.id)));
    });

    it('saves personal information with the same PATCH as before', async () => {
        const user = userEvent.setup();
        wrap();
        const first = screen.getByLabelText('First name');
        await user.clear(first);
        await user.type(first, 'Adah');
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        await waitFor(() => expect(axiosInstance.patch).toHaveBeenCalledWith(API_ENDPOINTS.PROFILE, {
            first_name: 'Adah', last_name: 'Banda', email: 'ada@nbm.mw', phone: '0999',
        }));
        expect(await screen.findByText('Profile updated successfully')).toBeInTheDocument();
        expect(auth.refreshUser).toHaveBeenCalled();
    });

    it('Cancel puts the saved values back', async () => {
        const user = userEvent.setup();
        wrap();
        const last = screen.getByLabelText('Last name');
        await user.clear(last);
        await user.type(last, 'Zzz');
        await user.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(last).toHaveValue('Banda');
        expect(axiosInstance.patch).not.toHaveBeenCalled();
    });

    it('shows the backend error when the profile save fails', async () => {
        const user = userEvent.setup();
        axiosInstance.patch.mockRejectedValue({ response: { data: { email: ['Enter a valid email.'] } } });
        wrap();
        await user.click(screen.getByRole('button', { name: 'Save changes' }));
        expect(await screen.findByText('Enter a valid email.')).toBeInTheDocument();
    });

    it('keeps the Service Centre form working', async () => {
        const user = userEvent.setup();
        wrap();
        const save = screen.getByRole('button', { name: 'Save Service Centre' });
        await waitFor(() => expect(screen.getByLabelText('Service centre')).toHaveValue(String(LLW.id)));
        expect(save).toBeDisabled();
        await user.selectOptions(screen.getByLabelText('Service centre'), 'Mzuzu Service Centre');
        await user.click(save);
        await waitFor(() => expect(setMyServiceCentre).toHaveBeenCalledWith(String(MZU.id)));
        expect(await screen.findByText('Service centre updated')).toBeInTheDocument();
    });

    it('other tabs show a coming-soon note and hide the profile forms', async () => {
        const user = userEvent.setup();
        wrap();
        await user.click(screen.getByRole('tab', { name: 'Notifications' }));
        expect(screen.getByRole('tab', { name: 'Notifications' })).toHaveAttribute('aria-selected', 'true');
        expect(screen.getByText('Notifications settings are coming soon.')).toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Personal information' })).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Save Service Centre' })).not.toBeInTheDocument();

        await user.click(screen.getByRole('tab', { name: 'Profile' }));
        expect(within(document.body).getByRole('heading', { name: 'Personal information' })).toBeInTheDocument();
    });
});
