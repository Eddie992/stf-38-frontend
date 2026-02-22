import { createContext, useState, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, getStoredUser, isAuthenticated } from '../api/auth';
import axiosInstance from '../api/axios';
import { API_ENDPOINTS, STORAGE_KEYS } from '../utils/constants';
import { USER_ROLES } from '../utils/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount, hydrate from localStorage
    useEffect(() => {
        if (isAuthenticated()) {
            setUser(getStoredUser());
        }
        setLoading(false);
    }, []);

    /**
     * Fetches fresh user data from the server and updates both
     * the React state and localStorage. Called after onboarding
     * so that role/is_approved are immediately reflected in routing guards.
     */
    const refreshUser = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.CURRENT_USER);
            const freshUser = response.data;
            localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(freshUser));
            setUser(freshUser);
            return freshUser;
        } catch (err) {
            console.error('Failed to refresh user:', err);
            throw err;
        }
    };

    const login = async (credentials) => {
        const data = await apiLogin(credentials);
        setUser(data.user);
        return data;
    };

    const logout = async () => {
        try {
            await apiLogout();
        } finally {
            setUser(null);
        }
    };

    const isEmployee = () => user?.role === USER_ROLES.EMPLOYEE;
    const isSupervisor = () => user?.role === USER_ROLES.SUPERVISOR;

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, refreshUser, isEmployee, isSupervisor }}>
            {children}
        </AuthContext.Provider>
    );
};
