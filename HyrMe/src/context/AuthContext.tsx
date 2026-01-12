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
    logout: () => void;
    hasRole: (role: string) => boolean;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserInfo | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token) {
            try {
                const decoded = jwtDecode<UserInfo>(token);
                // Check if token is expired
                const currentTime = Date.now() / 1000;
                if (decoded.exp < currentTime) {
                    logout();
                } else {
                    setUser(decoded);
                    // Set axios default header if needed, but we use interceptor in api setup
                }
            } catch (error) {
                console.error('Invalid token:', error);
                logout();
            }
        }
        setIsLoading(false);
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
            toast.error(error.message || 'Login failed');
            throw error;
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
            toast.error(error.message || 'Registration failed');
            throw error;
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
