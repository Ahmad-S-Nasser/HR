import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import { UserInfo, LoginRequest, RegisterRequest } from '@/services/api/types';
import { authApi } from '@/services/api/authApi';
import { toast } from 'sonner';

interface AuthContextType {
    user: UserInfo | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (data: LoginRequest) => Promise<UserInfo | null>;
    register: (data: RegisterRequest) => Promise<UserInfo | null>;
    registerCandidate: (data: RegisterRequest) => Promise<UserInfo | null>;
    logout: () => void;
    hasRole: (role: string) => boolean;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserInfo | null>(() => {
        const storedToken = localStorage.getItem('authToken');
        if (storedToken) {
            try {
                return jwtDecode<UserInfo>(storedToken);
            } catch (error) {
                console.error('Invalid token during initialization:', error);
                return null;
            }
        }
        return null;
    });
    const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let logoutTimer: NodeJS.Timeout;

        if (token) {
            try {
                const decoded = jwtDecode<UserInfo>(token);
                const currentTime = Date.now() / 1000;

                if (decoded.exp < currentTime) {
                    // Token already expired
                    logout();
                } else {
                    setUser(decoded);

                    // Set active timer for auto-logout
                    const timeLeft = (decoded.exp - currentTime) * 1000;

                    // Cap max delay to avoid 32-bit integer overflow (~24.8 days)
                    // If token lasts longer, we'll just check again on next app load/refresh
                    if (timeLeft < 2147483647) {
                        logoutTimer = setTimeout(() => {
                            toast.info('Session expired. Please login again.');
                            logout();
                        }, timeLeft);
                    }
                }
            } catch (error) {
                console.error('Invalid token:', error);
                logout();
            }
        }

        setIsLoading(false);

        return () => {
            if (logoutTimer) clearTimeout(logoutTimer);
        };
    }, [token]);

    const login = async (data: LoginRequest): Promise<UserInfo | null> => {
        try {
            const result = await authApi.login(data);
            if (result.isSuccess && result.token) {
                localStorage.setItem('authToken', result.token);
                setToken(result.token);
                const decoded = jwtDecode<UserInfo>(result.token);
                setUser(decoded);
                toast.success('Login successful');
                return decoded;
            } else {
                throw new Error(result.errors?.join(', ') || 'Login failed');
            }
        } catch (error: any) {
            console.error('Login error:', error);

            // Extract backend error message
            let errorMessage = error.message || 'Login failed';
            if (error.response?.data) {
                const backendError = error.response.data;
                if (backendError.errors && Array.isArray(backendError.errors) && backendError.errors.length > 0) {
                    errorMessage = backendError.errors.join(', ');
                } else if (backendError.title) {
                    errorMessage = backendError.title;
                }
            }

            toast.error(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const register = async (data: RegisterRequest): Promise<UserInfo | null> => {
        try {
            const result = await authApi.register(data);
            if (result.isSuccess && result.token) {
                localStorage.setItem('authToken', result.token);
                setToken(result.token);
                const decoded = jwtDecode<UserInfo>(result.token);
                setUser(decoded);
                toast.success('Registration successful');
                return decoded;
            } else {
                throw new Error(result.errors?.join(', ') || 'Registration failed');
            }
        } catch (error: any) {
            console.error('Registration error:', error);

            // Extract backend error message
            let errorMessage = error.message || 'Registration failed';
            if (error.response?.data) {
                const backendError = error.response.data;
                if (backendError.errors && Array.isArray(backendError.errors) && backendError.errors.length > 0) {
                    errorMessage = backendError.errors.join(', ');
                } else if (backendError.title) {
                    errorMessage = backendError.title;
                }
            }

            toast.error(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const registerCandidate = async (data: RegisterRequest): Promise<UserInfo | null> => {
        try {
            const result = await authApi.registerCandidate(data);
            if (result.isSuccess && result.token) {
                localStorage.setItem('authToken', result.token);
                setToken(result.token);
                const decoded = jwtDecode<UserInfo>(result.token);
                setUser(decoded);
                toast.success('Registration successful');
                return decoded;
            } else {
                throw new Error(result.errors?.join(', ') || 'Registration failed');
            }
        } catch (error: any) {
            console.error('Candidate Registration error:', error);
            let errorMessage = error.message || 'Registration failed';
            if (error.response?.data) {
                const backendError = error.response.data;
                if (backendError.errors && Array.isArray(backendError.errors) && backendError.errors.length > 0) {
                    errorMessage = backendError.errors.join(', ');
                } else if (backendError.title) {
                    errorMessage = backendError.title;
                }
            }
            toast.error(errorMessage);
            throw new Error(errorMessage);
        }
    };

    const logout = () => {
        // Fire and forget logout API call
        authApi.logout().catch(console.error);
        localStorage.removeItem('authToken');
        setToken(null);
        setUser(null);
        toast.info('Logged out');
    };

    const hasRole = (role: string): boolean => {
        if (!user || !user.roles) return false;
        if (Array.isArray(user.roles)) {
            return user.roles.includes(role);
        }
        return user.roles === role;
    };

    const refreshUser = async () => {
        try {
            const result = await authApi.getUserInfo();
            if (result.isSuccess && result.userInfo) {
                // Merge info from token with info from database if necessary, 
                // but usually the token is the source of truth for basic session info.
                // However, for profile updates, we want the live data.
                setUser(prevUser => ({
                    ...prevUser,
                    ...result.userInfo
                }));
            }
        } catch (error) {
            console.error('Refresh user error:', error);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isAuthenticated: !!user,
            isLoading,
            login,
            register,
            registerCandidate,
            logout,
            hasRole,
            refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
