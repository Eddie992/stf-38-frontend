import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';

/** Shows the current URL so tests can assert navigation. */
export const LocationProbe = () => {
    const loc = useLocation();
    return <div data-testid="location">{loc.pathname}{loc.search}</div>;
};

/**
 * Render `element` at `path` inside the app's real router + toast providers.
 * `entries` are initial history entries (strings or {pathname, search, state}).
 */
export const renderAt = (element, { path = '/', entries = ['/'], extraRoutes = null } = {}) =>
    render(
        <ToastProvider>
            <MemoryRouter initialEntries={entries}>
                <Routes>
                    <Route path={path} element={<>{element}<LocationProbe /></>} />
                    {extraRoutes}
                    <Route path="*" element={<LocationProbe />} />
                </Routes>
            </MemoryRouter>
        </ToastProvider>,
    );

const LEVEL_LABEL = { 1: 'Service Centre Manager', 2: 'Leadership', 3: 'Staff' };
export const ext = (id, position, extension, level, notes = '') => ({
    id, position, extension, notes, level, level_label: LEVEL_LABEL[level], sort_order: id,
    updated_by_name: null, updated_at: '2026-12-05T08:00:00Z',
});

/** Public UUID of the fixture branch (URLs and API calls must use this, never `id`). */
export const BRANCH_PID = '5cab1b35-22b7-4f3c-86db-a0c3136f1f52';

export const branchFixture = (overrides = {}) => ({
    id: 7,
    public_id: BRANCH_PID,
    name: 'Capital City Service Centre',
    kind: 'service_centre',
    town: 'Lilongwe',
    region: 'Central',
    main_phone: '(265) 111 770 322',
    extension_count: 5,
    last_updated: null,
    can_edit: false,
    // API order: level (manager, leadership, staff), then the officer's arrangement.
    extensions: [
        ext(1, 'Service Centre Manager', '2101', 1),
        ext(3, 'Operations Manager', '2102', 2),
        ext(4, 'Customer Service Supervisor', '2103', 2),
        ext(2, 'Forex Desk', '2130', 3, 'Ground floor'),
        ext(5, 'Teller 1', '2120', 3),
    ],
    officers: [{ user_id: 3, name: 'Sam Okafor', email: 'supervisor@demo.com', position: 'Engineering Lead' }],
    recent_imports: [],
    is_directory_admin: false,
    ...overrides,
});
