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

export const branchFixture = (overrides = {}) => ({
    id: 7,
    name: 'Capital City Service Centre',
    kind: 'service_centre',
    town: 'Lilongwe',
    region: 'Central',
    main_phone: '(265) 111 770 322',
    extension_count: 2,
    last_updated: null,
    can_edit: false,
    extensions: [
        { id: 1, position: 'Service Centre Manager', extension: '2101', notes: '', updated_by_name: null, updated_at: '2026-12-05T08:00:00Z' },
        { id: 2, position: 'Forex Desk', extension: '2130', notes: 'Ground floor', updated_by_name: null, updated_at: '2026-12-05T08:00:00Z' },
    ],
    officers: [{ user_id: 3, name: 'Sam Okafor', email: 'supervisor@demo.com', position: 'Engineering Lead' }],
    recent_imports: [],
    is_directory_admin: false,
    ...overrides,
});
