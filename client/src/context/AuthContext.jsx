import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [accessToken, setAccessToken] = useState(null);

    useEffect(() => {
        if (accessToken) {
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        } else {
            delete api.defaults.headers.common['Authorization'];
        }
    }, [accessToken]);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const { data } = await api.post('/auth/refresh');
                setAccessToken(data.accessToken);
                api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
                const userRes = await api.get('/auth/me');
                setUser(userRes.data);
            } catch (error) {
                setUser(null);
                setAccessToken(null);
            } finally {
                setLoading(false);
            }
        };
        checkAuth();
    }, []);

    // Login
    const login = async (mobile, password) => {
        try {
            const { data } = await api.post('/auth/login', { mobile, password });
            setAccessToken(data.accessToken);
            setUser(data);
            toast.success('Logged in successfully');
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Login failed');
            return { success: false };
        }
    };

    // Step 1: Register Init
    const registerInit = async (firstName, lastName, mobile) => {
        try {
            const { data } = await api.post('/auth/register-init', { firstName, lastName, mobile });
            toast.success(data.message);
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed');
            return { success: false };
        }
    };

    // Step 2: Verify OTP
    const verifyOTP = async (mobile, otp) => {
        try {
            const { data } = await api.post('/auth/verify-otp', { mobile, otp });
            toast.success(data.message);
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'OTP verification failed');
            return { success: false };
        }
    };

    // Step 3: Create Password
    const createPassword = async (mobile, password) => {
        try {
            const { data } = await api.post('/auth/create-password', { mobile, password });
            toast.success(data.message);
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Password creation failed');
            return { success: false };
        }
    };

    const forgotPassword = async (mobile) => {
        try {
            const { data } = await api.post('/auth/forgot-password', { mobile });
            toast.success(data.message);
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send OTP');
            return { success: false };
        }
    };

    const resetPassword = async (mobile, otp, newPassword) => {
        try {
            const { data } = await api.post('/auth/reset-password', { mobile, otp, newPassword });
            toast.success(data.message);
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Reset failed');
            return { success: false };
        }
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
            setUser(null);
            setAccessToken(null);
            toast.success('Logged out');
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            login,
            logout,
            registerInit,
            verifyOTP,
            createPassword,
            forgotPassword,
            resetPassword
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
