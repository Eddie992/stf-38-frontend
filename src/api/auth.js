import axiosInstance from './axios';
import { API_ENDPOINTS, STORAGE_KEYS, USE_MOCK_API } from '../utils/constants';
import { mockAPI } from './mockData';

/**
 * Login user with credentials
 * @param {Object} credentials - { email/username, password }
 * @returns {Promise} Response with tokens and user data
 */
export const login = async (credentials) => {
    const response = USE_MOCK_API
        ? await mockAPI.login(credentials)
        : await axiosInstance.post(API_ENDPOINTS.LOGIN, credentials);

    // Store tokens and user data
    if (response.data.access) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
    }
    if (response.data.refresh) {
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refresh);
    }
    if (response.data.user) {
        localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data.user));
    }

    return response.data;
};

/**
 * Logout user
 * @returns {Promise} Response
 */
export const logout = async () => {
    try {
        if (USE_MOCK_API) {
            await mockAPI.logout();
        } else {
            await axiosInstance.post(API_ENDPOINTS.LOGOUT);
        }
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        // Clear local storage regardless of API response
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER_DATA);
    }
};

/**
 * Refresh access token
 * @returns {Promise} Response with new access token
 */
export const refreshToken = async () => {
    const refresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    const response = await axiosInstance.post(API_ENDPOINTS.REFRESH_TOKEN, { refresh });

    if (response.data.access) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access);
    }

    return response.data;
};

/**
 * Get current user data
 * @returns {Promise} User data
 */
export const getCurrentUser = async () => {
    const response = await axiosInstance.get(API_ENDPOINTS.CURRENT_USER);

    if (response.data) {
        localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
    }

    return response.data;
};

/**
 * Check if user is authenticated
 * @returns {boolean} True if user has valid token
 */
export const isAuthenticated = () => {
    return !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
};

/**
 * Get stored user data
 * @returns {Object|null} User data or null
 */
export const getStoredUser = () => {
    try {
        const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);
        return userData ? JSON.parse(userData) : null;
    } catch {
        localStorage.removeItem(STORAGE_KEYS.USER_DATA);
        return null;
    }
};
