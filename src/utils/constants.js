// API Configuration
export const API_BASE_URL = 'http://localhost:8000/api/';

// MOCK MODE - Set to false to use real API
export const USE_MOCK_API = false;

// API Endpoints - Updated to match backend-django users/urls.py
// Using relative paths WITHOUT leading slashes to work correctly with axios baseURL
export const API_ENDPOINTS = {
    // Authentication
    LOGIN: 'user/login/',
    LOGOUT: 'user/logout/',
    REFRESH_TOKEN: 'user/token/refresh/',
    CURRENT_USER: 'user/me/',

    // Time Tracking (Endpoints in timeseries app)
    CLOCK_IN: 'timeseries/clock-in/',
    CLOCK_OUT: 'timeseries/clock-out/',
    START_BREAK: 'timeseries/start-break/',
    END_BREAK: 'timeseries/end-break/',
    MY_RECORDS: 'timeseries/my-records/',
    ALL_RECORDS: 'timeseries/all-records/',

    // Supervisor
    PENDING_APPROVALS: 'timeseries/pending-approvals/',
    APPROVE_RECORD: 'timeseries/approve/',
    REJECT_RECORD: 'timeseries/reject/',

    // Notes
    ADD_NOTE: 'timeseries/add-note/',
};

// User Roles
export const USER_ROLES = {
    EMPLOYEE: 'employee',
    SUPERVISOR: 'supervisor',
};

// Record Status
export const RECORD_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
};

export const CLOCK_STATES = {
    NOT_CLOCKED_IN: 'NOT_CLOCKED_IN',
    CLOCKED_IN: 'CLOCKED_IN',
    ON_BREAK: 'ON_BREAK',
    BREAK_ENDED: 'BREAK_ENDED',
    CLOCKED_OUT: 'CLOCKED_OUT',
};

// Local Storage Keys
export const STORAGE_KEYS = {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
};
