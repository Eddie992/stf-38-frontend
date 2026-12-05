import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../../context/ToastContext';

const auth = { user: null, refreshUser: vi.fn() };
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../api/information', async (orig) => ({
    ...(await orig()),
    getCommunications: vi.fn(),
    getAudiences: vi.fn(),
    createCommunication: vi.fn(),
    updateCommunication: vi.fn(),
}));
vi.mock('../../api/directory', async (orig) => ({
    ...(await orig()),
    getBranches: vi.fn(),
    setMyServiceCentre: vi.fn(),
}));

import {
    getCommunications, getAudiences, createCommunication, updateCommunication, audienceLabel,
} from '../../api/information';
import { getBranches, setMyServiceCentre } from '../../api/directory';
import CommunicationFeed from './CommunicationFeed';
import PostCommunicationModal from './PostCommunicationModal';
import RecentCommunications from '../Dashboard/RecentCommunications';
import ServiceCentrePrompt from '../Directory/ServiceCentrePrompt';
import MyServiceCentreForm from '../Directory/MyServiceCentreForm';

const wrap = (ui) => render(<ToastProvider><MemoryRouter>{ui}</MemoryRouter></ToastProvider>);

const LLW = { id: 15, name: 'Lilongwe Service Centre' };
const MZU = { id: 22, name: 'Mzuzu Service Centre' };
const comm = (id, title, scope, centre = null, extra = {}) => ({
    id, title, body: `${title} body`, scope, author: 9, author_name: 'Sam Okafor', created_at: '2026-12-05T08:00:00Z',
    service_centre: centre?.id ?? null, service_centre_name: centre?.name ?? null, department: null,
    is_pinned: false, can_edit: false, ...extra,
});
const FEED = [
    comm(1, 'Welcome', 'company'),
    comm(2, 'Staff meeting', 'service_centre', LLW),
    comm(3, 'Old note', 'department', null, { department: 'Operations' }),
];

beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: 9, is_approved: true, service_centre: LLW.id, service_centre_name: LLW.name };
    getCommunications.mockResolvedValue(FEED);
    getBranches.mockResolvedValue([
        { id: LLW.id, name: LLW.name, region: 'Central' },
        { id: MZU.id, name: MZU.name, region: 'Northern' },
    ]);
});

describe('audienceLabel', () => {
    it('names the audience', () => {
        expect(audienceLabel(FEED[0])).toBe('Company-wide');
        expect(audienceLabel(FEED[1])).toBe('Lilongwe Service Centre');
        expect(audienceLabel(FEED[2])).toBe('Operations');
    });
});

describe('Announcements feed', () => {
    it('labels each announcement with its service centre', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        wrap(<CommunicationFeed />);
        const row = (await screen.findByText('Staff meeting')).closest('button');
        expect(within(row).getByText(/Lilongwe Service Centre/)).toBeInTheDocument();
    });

    it('shows each announcement as a calm list row, no coloured badges', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        getCommunications.mockResolvedValue([comm(1, 'Welcome', 'company', null, { is_pinned: true }), FEED[1]]);
        const { container } = wrap(<CommunicationFeed />);
        const list = await screen.findByRole('list');
        const items = within(list).getAllByRole('listitem');
        expect(items).toHaveLength(2);
        const first = within(items[0]).getByRole('button');
        expect(first).toHaveTextContent('Welcome');
        expect(first).toHaveTextContent('Sam Okafor');
        expect(first).toHaveTextContent('Company-wide');
        expect(within(first).getByLabelText('Pinned')).toBeInTheDocument();
        expect(within(items[1]).getByRole('button')).toHaveTextContent('SO');      // author initials
        expect(container.querySelector('.common-badge')).toBeNull();
        expect(screen.queryByText('Click to read more')).toBeNull();
    });

    it('opens an announcement from the keyboard', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        wrap(<CommunicationFeed />);
        const row = (await screen.findByText('Staff meeting')).closest('button');
        row.focus();
        await userEvent.keyboard('{Enter}');
        const dialog = await screen.findByRole('dialog', { name: 'Staff meeting' });
        expect(within(dialog).getByText('Staff meeting body')).toBeInTheDocument();
        expect(within(dialog).getByText(/Lilongwe Service Centre/)).toBeInTheDocument();
        expect(dialog.querySelector('.common-badge')).toBeNull();
    });

    it('uses the body as the heading when there is no title', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        getCommunications.mockResolvedValue([comm(9, '', 'company', null, { body: 'Bank closes at noon' })]);
        wrap(<CommunicationFeed />);
        expect(await screen.findByText('Bank closes at noon')).toBeInTheDocument();
    });

    it('hides "New Post" from staff who cannot post anywhere', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        wrap(<CommunicationFeed />);
        await screen.findByText('Welcome');
        expect(screen.queryByRole('button', { name: '+ New Post' })).toBeNull();
    });

    it('shows "New Post" to officers', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [LLW], home_service_centre: LLW });
        wrap(<CommunicationFeed />);
        expect(await screen.findByRole('button', { name: '+ New Post' })).toBeInTheDocument();
    });

    it('filters to my service centre or company-wide', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: LLW });
        wrap(<CommunicationFeed />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'Lilongwe Service Centre' }));
        expect(screen.getByText('Staff meeting')).toBeInTheDocument();
        expect(screen.queryByText('Welcome')).toBeNull();
        await userEvent.click(screen.getByRole('button', { name: 'Company-wide' }));
        expect(screen.getByText('Welcome')).toBeInTheDocument();
        expect(screen.queryByText('Staff meeting')).toBeNull();
    });

    it('tells people without a centre where to set it', async () => {
        auth.user = { id: 9, is_approved: true, service_centre: null };
        getAudiences.mockResolvedValue({ company: false, service_centres: [], home_service_centre: null });
        wrap(<CommunicationFeed />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'My service centre' }));
        expect(screen.getByText('Choose your service centre in Settings to see its announcements.')).toBeInTheDocument();
    });
});

describe('Post announcement', () => {
    it('defaults to the officer\'s own centre and posts to it', async () => {
        getAudiences.mockResolvedValue({ company: true, service_centres: [LLW, MZU], home_service_centre: LLW });
        createCommunication.mockResolvedValue({});
        const onSaved = vi.fn();
        wrap(<PostCommunicationModal onClose={vi.fn()} onSaved={onSaved} />);
        await waitFor(() => expect(screen.getByLabelText('Audience')).toHaveValue(`sc:${LLW.id}`));
        await userEvent.type(screen.getByPlaceholderText('Write your message...'), 'Meeting at 3');
        await userEvent.click(screen.getByRole('button', { name: 'Post' }));
        await waitFor(() => expect(createCommunication).toHaveBeenCalledWith({
            title: '', body: 'Meeting at 3', scope: 'service_centre', service_centre: LLW.id,
        }));
        expect(onSaved).toHaveBeenCalled();
    });

    it('offers company-wide only to those allowed', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [LLW], home_service_centre: LLW });
        wrap(<PostCommunicationModal onClose={vi.fn()} onSaved={vi.fn()} />);
        await waitFor(() => expect(screen.getByLabelText('Audience')).toHaveValue(`sc:${LLW.id}`));
        expect(screen.queryByRole('option', { name: /Company-wide/ })).toBeNull();
    });

    it('can post company-wide', async () => {
        getAudiences.mockResolvedValue({ company: true, service_centres: [], home_service_centre: null });
        createCommunication.mockResolvedValue({});
        wrap(<PostCommunicationModal onClose={vi.fn()} onSaved={vi.fn()} />);
        await waitFor(() => expect(screen.getByLabelText('Audience')).toHaveValue('company'));
        await userEvent.type(screen.getByPlaceholderText('Write your message...'), 'Hi all');
        await userEvent.click(screen.getByRole('button', { name: 'Post' }));
        await waitFor(() => expect(createCommunication).toHaveBeenCalledWith({ title: '', body: 'Hi all', scope: 'company' }));
    });

    it('editing keeps the existing centre selected', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [LLW], home_service_centre: LLW });
        updateCommunication.mockResolvedValue({});
        wrap(<PostCommunicationModal existing={FEED[1]} onClose={vi.fn()} onSaved={vi.fn()} />);
        await waitFor(() => expect(screen.getByLabelText('Audience')).toHaveValue(`sc:${LLW.id}`));
        await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
        await waitFor(() => expect(updateCommunication).toHaveBeenCalledWith(2, {
            title: 'Staff meeting', body: 'Staff meeting body', scope: 'service_centre', service_centre: LLW.id,
        }));
    });

    it('editing an old department post keeps it as is', async () => {
        getAudiences.mockResolvedValue({ company: true, service_centres: [], home_service_centre: null });
        updateCommunication.mockResolvedValue({});
        wrap(<PostCommunicationModal existing={FEED[2]} onClose={vi.fn()} onSaved={vi.fn()} />);
        expect(await screen.findByRole('option', { name: 'Operations (old)' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
        await waitFor(() => expect(updateCommunication).toHaveBeenCalledWith(3, { title: 'Old note', body: 'Old note body' }));
    });

    it('shows the server\'s reason when posting is refused', async () => {
        getAudiences.mockResolvedValue({ company: false, service_centres: [LLW], home_service_centre: LLW });
        createCommunication.mockRejectedValue({ response: { data: { error: "Only this service centre's officers can post here." } } });
        wrap(<PostCommunicationModal onClose={vi.fn()} onSaved={vi.fn()} />);
        await waitFor(() => expect(screen.getByLabelText('Audience')).toHaveValue(`sc:${LLW.id}`));
        await userEvent.type(screen.getByPlaceholderText('Write your message...'), 'x');
        await userEvent.click(screen.getByRole('button', { name: 'Post' }));
        expect(await screen.findByText("Only this service centre's officers can post here.")).toBeInTheDocument();
    });
});

describe('Dashboard announcements', () => {
    it('has a My service centre segment with only my centre\'s posts', async () => {
        getCommunications.mockResolvedValue([...FEED, comm(4, 'Mzuzu only', 'service_centre', MZU)]);
        wrap(<RecentCommunications />);
        await screen.findByText('Welcome');
        await userEvent.click(screen.getByRole('button', { name: 'My service centre' }));
        expect(screen.getByText('Staff meeting')).toBeInTheDocument();
        expect(screen.queryByText('Mzuzu only')).toBeNull();
        expect(screen.queryByText('Old note')).toBeNull();
    });
});

describe('Choosing a service centre', () => {
    it('asks approved staff with no centre, once', async () => {
        auth.user = { id: 9, is_approved: true, service_centre: null };
        setMyServiceCentre.mockResolvedValue({});
        wrap(<ServiceCentrePrompt />);
        expect(screen.getByRole('dialog', { name: 'Which service centre do you work at?' })).toBeInTheDocument();
        const select = screen.getByLabelText('Service centre');
        await waitFor(() => expect(select).toBeEnabled());
        expect(screen.getByRole('group', { name: 'Central Region' })).toBeInTheDocument();
        await userEvent.selectOptions(select, 'Mzuzu Service Centre');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(setMyServiceCentre).toHaveBeenCalledWith(String(MZU.id)));
        expect(auth.refreshUser).toHaveBeenCalled();
    });

    it('does not ask people who already chose, or who are not approved yet', () => {
        auth.user = { id: 9, is_approved: true, service_centre: LLW.id };
        const { container, unmount } = wrap(<ServiceCentrePrompt />);
        expect(container.querySelector('[role=dialog]')).toBeNull();
        unmount();
        auth.user = { id: 9, is_approved: false, service_centre: null };
        wrap(<ServiceCentrePrompt />);
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('Settings lets you change it', async () => {
        setMyServiceCentre.mockResolvedValue({});
        wrap(<MyServiceCentreForm />);
        const save = screen.getByRole('button', { name: 'Save Service Centre' });
        await waitFor(() => expect(screen.getByLabelText('Service centre')).toHaveValue(String(LLW.id)));
        expect(save).toBeDisabled();
        await userEvent.selectOptions(screen.getByLabelText('Service centre'), 'Mzuzu Service Centre');
        await userEvent.click(save);
        await waitFor(() => expect(setMyServiceCentre).toHaveBeenCalledWith(String(MZU.id)));
        expect(await screen.findByText('Service centre updated')).toBeInTheDocument();
    });
});
