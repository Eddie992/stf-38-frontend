// API Configuration
export const API_BASE_URL = 'http://localhost:8000/api';

// MOCK MODE - Set to true to use mock data instead of real API
export const USE_MOCK_API = true;

// API Endpoints (placeholders - update with actual Django endpoints)
export const API_ENDPOINTS = {
    // Authentication
    LOGIN: '/auth/login/',
    LOGOUT: '/auth/logout/',
    REFRESH_TOKEN: '/auth/refresh/',
    CURRENT_USER: '/auth/user/',

    // Time Tracking
    CLOCK_IN: '/timetrack/clock-in/',
    CLOCK_OUT: '/timetrack/clock-out/',
    MY_RECORDS: '/timetrack/my-records/',
    ALL_RECORDS: '/timetrack/all-records/',

    // Supervisor
    PENDING_APPROVALS: '/timetrack/pending-approvals/',
    APPROVE_RECORD: '/timetrack/approve/',
    REJECT_RECORD: '/timetrack/reject/',

    // Notes
    ADD_NOTE: '/timetrack/add-note/',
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

// Local Storage Keys
export const STORAGE_KEYS = {
    ACCESS_TOKEN: 'access_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
};
