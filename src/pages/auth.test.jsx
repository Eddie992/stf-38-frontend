import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route } from 'react-router-dom';
import { renderAt } from '../test/render';

const auth = { user: null, login: vi.fn(), logout: vi.fn(), refreshUser: vi.fn() };
vi.mock('../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));
vi.mock('../api/directory', async (orig) => ({ ...(await orig()), getBranches: vi.fn() }));

import axiosInstance from '../api/axios';
import { getBranches } from '../api/directory';
import { API_ENDPOINTS } from '../utils/constants';
import Login from './Login';
import Signup from './Signup';
import Onboarding from './Onboarding';
import PendingApproval from './PendingApproval';

// Fake test-only values; never real credentials.
const EMAIL = 'staff@example.test';
const PASSWORD = 'not-a-real-pass-1';

beforeEach(() => {
    vi.clearAllMocks();
    auth.user = null;
});

describe('Login', () => {
    it('renders the sign-in form, links and no fake metrics', () => {
        renderAt(<Login />, { path: '/login', entries: ['/login'] });

        expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
        expect(screen.getByLabelText('Email Address')).toHaveAttribute('name', 'email');
        expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
        expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Forgot Password?' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Sign Up' })).toHaveAttribute('href', '/signup');

        // The made-up floating metrics are gone.
        const text = document.body.textContent;
        expect(text).not.toMatch(/team output/i);
        expect(text).not.toMatch(/tasks today/i);
        expect(text).not.toMatch(/tracked today/i);
        expect(text).not.toMatch(/94\s*%/);
        expect(screen.getAllByText('Time, tasks and directory for NBM service centres.').length).toBeGreaterThan(0);
    });

    it('submits credentials through the auth hook and goes to the dashboard', async () => {
        auth.login.mockResolvedValue({});
        const user = userEvent.setup();
        renderAt(<Login />, { path: '/login', entries: ['/login'] });

        await user.type(screen.getByLabelText('Email Address'), EMAIL);
        await user.type(screen.getByLabelText('Password'), PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Sign In' }));

        expect(auth.login).toHaveBeenCalledWith({ email: EMAIL, password: PASSWORD });
        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/dashboard'));
    });

    it('returns to the page the user came from', async () => {
        auth.login.mockResolvedValue({});
        const user = userEvent.setup();
        renderAt(<Login />, {
            path: '/login',
            entries: [{ pathname: '/login', state: { from: { pathname: '/directory' } } }],
        });

        await user.type(screen.getByLabelText('Email Address'), EMAIL);
        await user.type(screen.getByLabelText('Password'), PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Sign In' }));

        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/directory'));
    });

    it('shows the server error and stays on the page when sign-in fails', async () => {
        auth.login.mockRejectedValue({ response: { data: { detail: 'No active account found' } } });
        const user = userEvent.setup();
        renderAt(<Login />, { path: '/login', entries: ['/login'] });

        await user.type(screen.getByLabelText('Email Address'), EMAIL);
        await user.type(screen.getByLabelText('Password'), PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Sign In' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('No active account found');
        expect(screen.getByTestId('location')).toHaveTextContent('/login');
        expect(screen.getByRole('button', { name: 'Sign In' })).toBeEnabled();
    });

    it('falls back to a generic error message', async () => {
        auth.login.mockRejectedValue(new Error('network'));
        const user = userEvent.setup();
        renderAt(<Login />, { path: '/login', entries: ['/login'] });

        await user.type(screen.getByLabelText('Email Address'), EMAIL);
        await user.type(screen.getByLabelText('Password'), PASSWORD);
        await user.click(screen.getByRole('button', { name: 'Sign In' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    });

    it('shows the success message passed in from signup', () => {
        renderAt(<Login />, {
            path: '/login',
            entries: [{ pathname: '/login', state: { message: 'Registration successful! Please log in.' } }],
        });
        expect(screen.getByRole('status')).toHaveTextContent('Registration successful! Please log in.');
    });
});

describe('Signup', () => {
    const fill = async (user, { password2 = PASSWORD } = {}) => {
        await user.type(screen.getByLabelText('First Name'), 'Chikondi');
        await user.type(screen.getByLabelText('Last Name'), 'Banda');
        await user.type(screen.getByLabelText('Email Address'), EMAIL);
        await user.type(screen.getByLabelText('Password'), PASSWORD);
        await user.type(screen.getByLabelText('Confirm Password'), password2);
    };

    it('renders every field, the action and the sign-in link', () => {
        renderAt(<Signup />, { path: '/signup', entries: ['/signup'] });
        expect(screen.getByRole('heading', { name: 'Create Account' })).toBeInTheDocument();
        for (const label of ['First Name', 'Last Name', 'Email Address', 'Password', 'Confirm Password']) {
            expect(screen.getByLabelText(label)).toBeRequired();
        }
        expect(screen.getByLabelText('Password')).toHaveAttribute('minLength', '8');
        expect(screen.getByRole('button', { name: 'Create Account' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login');
    });

    it('blocks submit when passwords do not match', async () => {
        const user = userEvent.setup();
        renderAt(<Signup />, { path: '/signup', entries: ['/signup'] });
        await fill(user, { password2: 'something-else-1' });
        await user.click(screen.getByRole('button', { name: 'Create Account' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match');
        expect(axiosInstance.post).not.toHaveBeenCalled();
    });

    it('registers and sends the user to login with a message', async () => {
        axiosInstance.post.mockResolvedValue({ data: {} });
        const user = userEvent.setup();
        renderAt(<Signup />, { path: '/signup', entries: ['/signup'] });
        await fill(user);
        await user.click(screen.getByRole('button', { name: 'Create Account' }));

        expect(axiosInstance.post).toHaveBeenCalledWith(API_ENDPOINTS.REGISTER, {
            email: EMAIL, first_name: 'Chikondi', last_name: 'Banda', password: PASSWORD, password2: PASSWORD,
        });
        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/login'));
    });

    it('shows field errors returned by the API', async () => {
        axiosInstance.post.mockRejectedValue({ response: { data: { email: ['user with this email already exists.'] } } });
        const user = userEvent.setup();
        renderAt(<Signup />, { path: '/signup', entries: ['/signup'] });
        await fill(user);
        await user.click(screen.getByRole('button', { name: 'Create Account' }));

        expect(await screen.findByRole('alert')).toHaveTextContent('user with this email already exists.');
    });
});

describe('Onboarding', () => {
    beforeEach(() => {
        auth.user = { first_name: 'Chikondi', last_name: 'Banda', role: 'employee' };
        auth.refreshUser.mockResolvedValue({});
        axiosInstance.get.mockResolvedValue({ data: [{ id: 3, name: 'Sam Okafor' }] });
        getBranches.mockResolvedValue([{ id: 15, name: 'Lilongwe Service Centre', region: 'Central' }]);
    });

    it('groups the fields into sections and keeps every field', async () => {
        renderAt(<Onboarding />, { path: '/onboarding', entries: ['/onboarding'] });
        for (const name of ['Personal details', 'Employment', 'Role and reporting']) {
            expect(screen.getByRole('group', { name })).toBeInTheDocument();
        }
        for (const label of ['First Name', 'Last Name', 'Phone Number', 'Date of Birth', 'Employee ID',
            'Department', 'Unit', 'Position', 'Grade', 'Role', 'Reporting Supervisor']) {
            expect(screen.getByLabelText(label)).toBeInTheDocument();
        }
        expect(screen.getByLabelText('Service centre')).toBeRequired();
        expect(await screen.findByRole('option', { name: 'Sam Okafor' })).toBeInTheDocument();
    });

    it('hides the supervisor select for supervisors', async () => {
        const user = userEvent.setup();
        renderAt(<Onboarding />, { path: '/onboarding', entries: ['/onboarding'] });
        await user.selectOptions(screen.getByLabelText('Role'), 'supervisor');
        expect(screen.queryByLabelText('Reporting Supervisor')).not.toBeInTheDocument();
    });

    it('submits the profile without empty fields', async () => {
        axiosInstance.put.mockResolvedValue({ data: {} });
        const user = userEvent.setup();
        renderAt(<Onboarding />, { path: '/onboarding', entries: ['/onboarding'] });

        await user.type(screen.getByLabelText('Employee ID'), 'EMP-1');
        await screen.findByRole('option', { name: 'Lilongwe Service Centre' });
        await user.selectOptions(screen.getByLabelText('Service centre'), '15');
        await screen.findByRole('option', { name: 'Sam Okafor' });
        await user.selectOptions(screen.getByLabelText('Reporting Supervisor'), '3');
        await user.click(screen.getByRole('button', { name: 'Complete Setup' }));

        await waitFor(() => expect(axiosInstance.put).toHaveBeenCalledWith(API_ENDPOINTS.PROFILE, {
            first_name: 'Chikondi', last_name: 'Banda', employee_id: 'EMP-1',
            service_centre: '15', role: 'employee', reporting_to: '3',
        }));
        expect(auth.refreshUser).toHaveBeenCalled();
        await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/dashboard'));
    });
});

describe('PendingApproval', () => {
    afterEach(() => vi.useRealTimers());

    it('shows the waiting state with next steps and log out', async () => {
        auth.user = { is_approved: false, rejection_feedback: '' };
        const user = userEvent.setup();
        renderAt(<PendingApproval />, { path: '/pending-approval', entries: ['/pending-approval'] });

        expect(screen.getByRole('heading', { name: 'Approval Pending' })).toBeInTheDocument();
        expect(screen.getByText('Pending review')).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'What happens next' })).toBeInTheDocument();
        expect(screen.queryByText("Supervisor's Feedback:")).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /resubmit/i })).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Log out' }));
        expect(auth.logout).toHaveBeenCalled();
    });

    it('shows the rejected state with feedback and a resubmit action', async () => {
        auth.user = { is_approved: false, rejection_feedback: 'Employee ID is wrong.' };
        const user = userEvent.setup();
        renderAt(<PendingApproval />, { path: '/pending-approval', entries: ['/pending-approval'] });

        const panel = screen.getByRole('region', { name: 'Changes Requested' });
        expect(within(panel).getByText("Supervisor's Feedback:")).toBeInTheDocument();
        expect(within(panel).getByText('Employee ID is wrong.')).toBeInTheDocument();
        expect(within(panel).getByRole('button', { name: 'Log out' })).toBeInTheDocument();

        await user.click(within(panel).getByRole('button', { name: 'Update & Resubmit Profile' }));
        expect(screen.getByTestId('location')).toHaveTextContent('/onboarding');
    });

    it('moves to the dashboard once polling sees approval', async () => {
        vi.useFakeTimers();
        auth.user = { is_approved: false };
        auth.refreshUser.mockResolvedValue({ is_approved: true });
        renderAt(<PendingApproval />, {
            path: '/pending-approval',
            entries: ['/pending-approval'],
            extraRoutes: <Route path="/dashboard" element={<div>dash</div>} />,
        });

        await act(async () => { await vi.advanceTimersByTimeAsync(30000); });
        expect(auth.refreshUser).toHaveBeenCalledTimes(1);
        expect(screen.getByText('dash')).toBeInTheDocument();
    });
});
