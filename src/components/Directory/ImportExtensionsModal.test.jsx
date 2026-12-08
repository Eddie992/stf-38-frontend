import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ToastProvider } from '../../context/ToastContext';
import { BRANCH_PID } from '../../test/render';

vi.mock('../../api/directory', async (orig) => ({
    ...(await orig()),
    importExtensions: vi.fn(),
    downloadTemplate: vi.fn(),
}));

import { importExtensions, downloadTemplate } from '../../api/directory';
import ImportExtensionsModal from './ImportExtensionsModal';

const branch = { id: 7, public_id: BRANCH_PID, name: 'Capital City Service Centre' };
const preview = (summary = {}, extra = {}) => ({
    dry_run: true,
    rows: [
        { line: 5, position: 'Manager', extension: '2101', notes: '', level: 1, level_label: 'Service Centre Manager', action: 'create', previous_extension: null },
        { line: 6, position: 'Teller', extension: '2121', notes: '', level: 3, level_label: 'Staff', action: 'update', previous_extension: '2120' },
    ],
    removed: [],
    errors: [{ line: 7, message: '"abc" is not a valid extension for "Clerk".' }],
    warnings: ['Read sheet "Sheet1".'],
    summary: { created: 1, updated: 1, unchanged: 0, removed: 0, skipped: 1, reordered: false, ...summary },
    ...extra,
});

const setup = () => {
    const onClose = vi.fn();
    const onImported = vi.fn();
    render(<ToastProvider><ImportExtensionsModal branch={branch} onClose={onClose} onImported={onImported} /></ToastProvider>);
    const input = document.querySelector('input[type=file]');
    return { onClose, onImported, input };
};

const file = new File(['x'], 'capital.xlsx');

beforeEach(() => vi.clearAllMocks());

describe('ImportExtensionsModal', () => {
    it('accepts every supported spreadsheet format', () => {
        const { input } = setup();
        expect(input.accept).toBe('.xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt');
    });

    it('needs a file before previewing', async () => {
        const { input } = setup();
        expect(screen.getByRole('button', { name: 'Preview' })).toBeDisabled();
        await userEvent.upload(input, file);
        expect(screen.getByText('capital.xlsx')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Preview' })).toBeEnabled();
    });

    it('previews first, then saves only on confirm', async () => {
        importExtensions.mockResolvedValueOnce(preview()).mockResolvedValueOnce(preview());
        const { input, onImported, onClose } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));

        expect(importExtensions).toHaveBeenLastCalledWith(BRANCH_PID, file, { mode: 'merge', dryRun: true });
        expect(await screen.findByText('1 new')).toBeInTheDocument();
        expect(screen.getByText('1 changed')).toBeInTheDocument();
        expect(screen.getByText(/Line 7:/)).toBeInTheDocument();
        expect(screen.getByText('2120')).toBeInTheDocument(); // old value shown struck through
        expect(onImported).not.toHaveBeenCalled();

        await userEvent.click(screen.getByRole('button', { name: 'Confirm 2 changes' }));
        await waitFor(() => expect(importExtensions).toHaveBeenLastCalledWith(BRANCH_PID, file, { mode: 'merge', dryRun: false }));
        expect(onImported).toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
    });

    it('sends replace mode and lists positions that will be removed', async () => {
        importExtensions.mockResolvedValue(preview({ removed: 1 }, { removed: [{ position: 'Old Desk', extension: '2999' }] }));
        const { input } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('radio', { name: /Replace all/ }));
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
        expect(importExtensions).toHaveBeenLastCalledWith(BRANCH_PID, file, { mode: 'replace', dryRun: true });
        expect(await screen.findByText('Old Desk')).toBeInTheDocument();
        expect(screen.getByText('1 removed')).toBeInTheDocument();
    });

    it('disables confirm when nothing would change', async () => {
        importExtensions.mockResolvedValue(preview({ created: 0, updated: 0, unchanged: 2 }));
        const { input } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
        expect(await screen.findByRole('button', { name: 'Nothing to change' })).toBeDisabled();
    });

    it('shows the server message for an unreadable file', async () => {
        importExtensions.mockRejectedValue({ response: { data: { error: 'Could not find a Position column' } } });
        const { input } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
        expect(await screen.findByText('Could not find a Position column')).toBeInTheDocument();
    });

    it('offers the template download', async () => {
        setup();
        await userEvent.click(screen.getByRole('button', { name: /Download template/ }));
        expect(downloadTemplate).toHaveBeenCalledWith('xlsx');
    });

    it('shows each row\'s level in the preview', async () => {
        importExtensions.mockResolvedValue(preview());
        const { input } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
        expect(await screen.findByRole('columnheader', { name: 'Level' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'Service Centre Manager' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'Staff' })).toBeInTheDocument();
    });

    it('lets a file that only changes the order be applied', async () => {
        importExtensions.mockResolvedValue(preview({ created: 0, updated: 0, unchanged: 2, reordered: true }));
        const { input } = setup();
        await userEvent.upload(input, file);
        await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
        expect(await screen.findByText('order changed')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Apply new order' })).toBeEnabled();
    });
});
