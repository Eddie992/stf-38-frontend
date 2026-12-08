import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../../context/ToastContext';
import { BRANCH_PID } from '../../test/render';

vi.mock('../../api/directory', async (orig) => ({
    ...(await orig()),
    addExtension: vi.fn(),
    updateExtension: vi.fn(),
}));

import { addExtension, updateExtension } from '../../api/directory';
import ExtensionFormModal from './ExtensionFormModal';

const branch = { id: 7, public_id: BRANCH_PID, name: 'Capital City Service Centre' };
const setup = (extension = null) => {
    const onClose = vi.fn();
    const onSaved = vi.fn();
    render(<ToastProvider><ExtensionFormModal branch={branch} extension={extension} onClose={onClose} onSaved={onSaved} /></ToastProvider>);
    return { onClose, onSaved };
};

beforeEach(() => vi.clearAllMocks());

describe('ExtensionFormModal', () => {
    it('adds a position manually', async () => {
        addExtension.mockResolvedValue({});
        const { onSaved, onClose } = setup();
        await userEvent.type(screen.getByPlaceholderText('e.g. Service Centre Manager'), 'Teller 1');
        await userEvent.type(screen.getByPlaceholderText('e.g. 2101'), '2120');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(addExtension).toHaveBeenCalledWith(BRANCH_PID, { position: 'Teller 1', extension: '2120', notes: '' }));
        expect(onSaved).toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
    });

    it('"Save & add another" keeps the form open and clears it', async () => {
        addExtension.mockResolvedValue({});
        const { onClose } = setup();
        await userEvent.type(screen.getByPlaceholderText('e.g. Service Centre Manager'), 'Teller 1');
        await userEvent.type(screen.getByPlaceholderText('e.g. 2101'), '2120');
        await userEvent.click(screen.getByRole('button', { name: 'Save & add another' }));
        await waitFor(() => expect(addExtension).toHaveBeenCalled());
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByPlaceholderText('e.g. Service Centre Manager')).toHaveValue('');
    });

    it('amends an existing extension', async () => {
        updateExtension.mockResolvedValue({});
        setup({ id: 2, position: 'Forex Desk', extension: '2130', notes: '' });
        expect(screen.getByRole('heading', { name: /Amend extension/ })).toBeInTheDocument();
        const ext = screen.getByPlaceholderText('e.g. 2101');
        await userEvent.clear(ext);
        await userEvent.type(ext, '2131');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(updateExtension).toHaveBeenCalledWith(BRANCH_PID, 2, { position: 'Forex Desk', extension: '2131', notes: '' }));
    });

    it('shows validation errors from the server', async () => {
        addExtension.mockRejectedValue({ response: { data: { position: ['"Teller 1" already exists at this branch.'] } } });
        const { onClose } = setup();
        await userEvent.type(screen.getByPlaceholderText('e.g. Service Centre Manager'), 'Teller 1');
        await userEvent.type(screen.getByPlaceholderText('e.g. 2101'), '2120');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByText('"Teller 1" already exists at this branch.')).toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
    });

    it('works out the level from the title unless one is chosen', async () => {
        addExtension.mockResolvedValue({});
        setup();
        expect(screen.getByLabelText('Level')).toHaveValue('');
        await userEvent.type(screen.getByPlaceholderText('e.g. Service Centre Manager'), 'Forex Desk');
        await userEvent.type(screen.getByPlaceholderText('e.g. 2101'), '2130');
        await userEvent.selectOptions(screen.getByLabelText('Level'), 'Leadership');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(addExtension).toHaveBeenCalledWith(BRANCH_PID, { position: 'Forex Desk', extension: '2130', notes: '', level: 2 }));
    });

    it('amending shows and can change the current level', async () => {
        updateExtension.mockResolvedValue({});
        setup({ id: 5, position: 'Teller 1', extension: '2120', notes: '', level: 3 });
        expect(screen.getByLabelText('Level')).toHaveValue('3');
        expect(screen.queryByRole('option', { name: /Automatic/ })).toBeNull();
        await userEvent.selectOptions(screen.getByLabelText('Level'), 'Leadership');
        await userEvent.click(screen.getByRole('button', { name: 'Save' }));
        await waitFor(() => expect(updateExtension).toHaveBeenCalledWith(BRANCH_PID, 5, { position: 'Teller 1', extension: '2120', notes: '', level: 2 }));
    });
});
