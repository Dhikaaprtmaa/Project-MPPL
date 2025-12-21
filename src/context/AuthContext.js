// src/context/AuthContext.js
import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 1. Buat Context Object
const AuthContext = createContext();

// 2. Custom Hook untuk mempermudah penggunaan
export const useAuth = () => useContext(AuthContext);

// 3. Provider Component
export const AuthProvider = ({ children }) => {
    // Cek di Local Storage saat aplikasi dimuat
    const [isAuthenticated, setIsAuthenticated] = useState(
        localStorage.getItem('userToken') ? true : false
    );
    const navigate = useNavigate(); // Hook ini harus berada di dalam komponen yang dibungkus <BrowserRouter>

    // Samakan dengan halaman lain (Profile, dsb). Default backend jalan di 4000.
    const API_BASE_URL = process.env.REACT_APP_API_URL || process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

    // Fungsi untuk Login (pakai backend)
    // Return:
    // - { ok: true }
    // - { ok: false, message: string }
    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                return { ok: false, message: data?.message || 'Login gagal' };
            }

            localStorage.setItem('userToken', data.token);
            setIsAuthenticated(true);
            navigate('/dashboard');
            return { ok: true };
        } catch (err) {
            return {
                ok: false,
                message: 'Tidak bisa terhubung ke server backend. Pastikan backend sudah berjalan.',
            };
        }
    };

    // Fungsi untuk Logout
    const logout = () => {
        localStorage.removeItem('userToken');
        setIsAuthenticated(false);
        navigate('/login');
    };
    
    // Fungsi untuk Sign Up (pakai backend)
    const signup = async (data) => {
        try {
            const name = `${data.firstName || ''} ${data.lastName || ''}`.trim();
            const res = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: data.email, password: data.password, name }),
            });

            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                return { ok: false, message: payload?.message || 'Sign up gagal' };
            }

            navigate('/login');
            return { ok: true };
        } catch (err) {
            return {
                ok: false,
                message: 'Tidak bisa terhubung ke server backend. Pastikan backend sudah berjalan.',
            };
        }
    };


    const value = {
        isAuthenticated,
        login,
        logout,
        signup,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};