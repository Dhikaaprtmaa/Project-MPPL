// src/context/AuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../config/supabaseClient';

// 1. Buat Context Object
const AuthContext = createContext();

// 2. Custom Hook untuk mempermudah penggunaan
export const useAuth = () => useContext(AuthContext);

// 3. Provider Component
export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate(); // Hook ini harus berada di dalam komponen yang dibungkus <BrowserRouter>

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

    // Inisialisasi auth global.
    // FIX race condition: keep `loading=true` until we finish:
    // - Supabase getSession() resolves
    // - AND (if Supabase session exists) backend JWT has been exchanged & stored
    // - OR (if no Supabase session) localStorage token check completes
    useEffect(() => {
        let cancelled = false;

        const exchangeSupabaseToBackend = async (session) => {
            const email = session?.user?.email;
            const userMeta = session?.user?.user_metadata || {};
            const name = userMeta.full_name || userMeta.name || email;
            const googleId = session?.user?.id;
            if (!email) return false;

            const res = await fetch(`${API_BASE_URL}/auth/google-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name, googleId }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data?.token) return false;

            localStorage.setItem('userToken', data.token);
            localStorage.setItem(
                'userInfo',
                JSON.stringify({
                    name: data?.user?.name || name,
                    email: data?.user?.email || email,
                    photo: userMeta.avatar_url,
                })
            );
            return true;
        };

        const validateBackendToken = async (token) => {
            try {
                const res = await fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                return res.status !== 401;
            } catch {
                // If backend is down, don't force logout.
                return true;
            }
        };

        const init = async () => {
            try {
                // 1) Always check Supabase session first (it may exist even if userToken is missing/expired)
                const { data } = await supabase.auth.getSession();
                const session = data?.session;

                if (process.env.NODE_ENV !== 'production') {
                    // eslint-disable-next-line no-console
                    console.debug('[auth:init] supabaseSession=', Boolean(session), 'hasUserToken=', Boolean(localStorage.getItem('userToken')));
                }

                if (session) {
                    // Ensure backend token exists (or refresh it)
                    const ok = await exchangeSupabaseToBackend(session);
                    if (!cancelled) setIsAuthenticated(Boolean(ok));
                    return;
                }

                // 2) No Supabase session => fall back to backend token stored in localStorage
                const token = localStorage.getItem('userToken');
                if (!token) {
                    if (!cancelled) setIsAuthenticated(false);
                    return;
                }

                if (!cancelled) setIsAuthenticated(true);
                const valid = await validateBackendToken(token);
                if (!valid) {
                    localStorage.removeItem('userToken');
                    localStorage.removeItem('userInfo');
                    if (!cancelled) setIsAuthenticated(false);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        init();

        // Keep state consistent if Supabase logs out in the background.
        // IMPORTANT: Email/password login in this app does NOT create a Supabase session.
        // So during refresh, Supabase can emit `nextSession=null` and we MUST NOT wipe
        // the backend JWT (`userToken`) because that would force-log-out email users.
        // Token clearing should happen only on explicit app logout or when backend returns 401.
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
            if (cancelled) return;

            if (nextSession) {
                setLoading(true);
                try {
                    const ok = await exchangeSupabaseToBackend(nextSession);
                    if (!cancelled) setIsAuthenticated(Boolean(ok));
                } finally {
                    if (!cancelled) setLoading(false);
                }
                return;
            }

            // nextSession == null:
            // If we still have a backend JWT, keep the user logged in.
            // If no backend token exists, mark unauthenticated.
            const token = localStorage.getItem('userToken');
            setIsAuthenticated(Boolean(token));
        });

        return () => {
            cancelled = true;
            subscription?.unsubscribe();
        };
    }, [API_BASE_URL]);

    // Fungsi untuk Login (pakai backend)
    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                alert(data?.message || 'Login gagal');
                return false;
            }

            localStorage.setItem('userToken', data.token);
            setIsAuthenticated(true);
            navigate('/dashboard');
            return true;
        } catch (err) {
            alert('Tidak bisa terhubung ke server backend. Pastikan backend sudah berjalan.');
            return false;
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
                alert(payload?.message || 'Sign up gagal');
                return false;
            }

            alert('Pendaftaran berhasil! Silakan Login.');
            navigate('/login');
            return true;
        } catch (err) {
            alert('Tidak bisa terhubung ke server backend. Pastikan backend sudah berjalan.');
            return false;
        }
    };


    const value = {
        isAuthenticated,
        loading,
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