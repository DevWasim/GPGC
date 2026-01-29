import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { API_ENDPOINTS } from '../utils/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    // Check for existing token on mount
    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (token && storedUser) {
                try {
                    // Optional: Verify token with backend could be done here
                    // For now we trust the stored user if token exists,
                    // api interceptors will handle 401s
                    setUser(JSON.parse(storedUser));
                    setIsAuthenticated(true);
                } catch (error) {
                    console.error('Auth initialization failed:', error);
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    const login = useCallback(async (email, password, role) => {
        try {
            const response = await api.post(API_ENDPOINTS.LOGIN, {
                email,
                password
            });

            // Backend returns:
            // { success: true, data: { user: {...}, tokens: { accessToken, refreshToken } } }
            const { tokens, user: userData } = response.data.data;

            const accessToken = tokens?.accessToken || response.data.data.token;
            const refreshToken = tokens?.refreshToken;

            // Verify role matches (optional security check in frontend, backend should enforce too)
            if (role && userData.role !== role) {
                return {
                    success: false,
                    error: `Invalid role. This account is not authorized as a ${role}.`
                };
            }

            // Save to local storage
            if (accessToken) localStorage.setItem('token', accessToken);
            if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(userData));

            // Update state
            setUser(userData);
            setIsAuthenticated(true);

            return { success: true, user: userData };
        } catch (error) {
            console.error('Login error:', error);
            const errorMessage = error.response?.data?.message || 'Login failed. Please check your credentials.';
            return {
                success: false,
                error: errorMessage
            };
        }
    }, []);

    const logout = useCallback(() => {
        // Clear local storage
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');

        // Reset state
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    const value = {
        user,
        isAuthenticated,
        loading,
        login,
        logout,
    };

    if (loading) {
        return <div className="loading-screen" style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            color: '#666'
        }}>Loading application...</div>;
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
