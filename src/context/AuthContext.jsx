import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, logout as apiLogout, getStoredUser, isAuthenticated } from '../api/auth';
import { USER_ROLES } from '../utils/constants';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuth, setIsAuth] = useState(false);

    // Check authentication status on mount
    useEffect(() => {
        const checkAuth = () => {
            if (isAuthenticated()) {
                const userData = getStoredUser();
                setUser(userData);
                setIsAuth(true);
            }
            setLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (credentials) => {
        try {
            const data = await apiLogin(credentials);
            setUser(data.user);
            setIsAuth(true);
            return data;
        } catch (error) {
            throw error;
        }
    };

    const logout = async () => {
        try {
            await apiLogout();
        } finally {
            setUser(null);
            setIsAuth(false);
        }
    };

    const isEmployee = () => {
        return user?.role === USER_ROLES.EMPLOYEE;
    };

    const isSupervisor = () => {
        return user?.role === USER_ROLES.SUPERVISOR;
    };

    const value = {
        user,
        isAuth,
        loading,
        login,
        logout,
        isEmployee,
        isSupervisor,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
