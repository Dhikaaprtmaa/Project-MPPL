// src/App.js
import React, { useCallback, useEffect, useState } from 'react';
// Hapus BrowserRouter karena sudah dipindahkan ke index.js
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'; 
import { useAuth } from './context/AuthContext'; // Import useAuth untuk cek status login
import { supabase } from './config/supabaseClient';

// Import semua Halaman
import Home from './pages/Home'; 
import Login from './pages/Login'; 
import Dashboard from './pages/Dashboard';
import Jadwal from './pages/Jadwal';
import TambahJadwal from './pages/TambahJadwal';
import Statistik from './pages/Statistik';
import TipsBelajar from './pages/TipsBelajar';
import Profile from './pages/Profile';
import Pandoromo from './pages/Pandoromo'; 
import SearchPage from './pages/Search'; 
import FullScreenLoader from './components/FullScreenLoader';


// --- Komponen Pembungkus untuk Rute yang Dilindungi (Protected Route) ---
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    // Prevent redirect race condition on refresh: wait for auth initialization.
    if (loading) {
        return <FullScreenLoader label="Menyiapkan sesi..." />;
    }

    // Jika user belum login, arahkan ke halaman login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Jika user sudah login, tampilkan konten yang diminta
    return children;
};


// --- Komponen Utama Routing Aplikasi ---
const AppRoutes = () => {
    const [authReady, setAuthReady] = useState(false);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

    // --- FUNGSI JEMBATAN: Supabase Session -> LocalStorage Token ---
    const bridgeSessionToLocal = useCallback(async (currentSession) => {
        if (!currentSession) return;

        try {
            console.log('✅ Supabase Login Detected. Exchanging token with backend...');

            const email = currentSession.user?.email;
            const userMeta = currentSession.user?.user_metadata || {};
            const name = userMeta.full_name || userMeta.name || email;
            const googleId = currentSession.user?.id; // Supabase user id

            if (!email) throw new Error('Email tidak ditemukan dari Supabase session');

            const res = await fetch(`${API_BASE_URL}/auth/google-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name, googleId }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Token exchange gagal');

            if (!data?.token) throw new Error('Token backend tidak ditemukan pada response');

            // Simpan token backend agar semua request protected endpoint lolos requireAuth
            localStorage.setItem('userToken', data.token);

            // Optional cache info user
            localStorage.setItem(
                'userInfo',
                JSON.stringify({
                    name: data?.user?.name || name,
                    email: data?.user?.email || email,
                    photo: userMeta.avatar_url,
                })
            );

            // Paksa refresh bila masih di /login atau /
            if (window.location.pathname === '/login' || window.location.pathname === '/') {
                window.location.href = '/dashboard';
            }
        } catch (err) {
            console.error(err);
            alert(err?.message || 'Gagal menukar token Google');
        }
    }, [API_BASE_URL]);

    useEffect(() => {
        let mounted = true;

        // 1. Cek Sesi Awal (saat refresh)
        supabase.auth.getSession().then(({ data }) => {
            if (!mounted) return;
            if (data?.session) {
                bridgeSessionToLocal(data.session);
            }
            setAuthReady(true);
        }).catch(() => {
            if (mounted) setAuthReady(true);
        });

        // 2. Dengarkan Perubahan Auth (Login/Logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            if (!mounted) return;
            
            if (nextSession) {
                // Jika login berhasil, jalankan bridge
                bridgeSessionToLocal(nextSession);
            } else {
                // IMPORTANT:
                // Do NOT clear `userToken` here.
                // Email/password login does not create a Supabase session, so on refresh
                // this callback can run with `nextSession=null` and would incorrectly wipe
                // the backend JWT, causing "logout after 2x refresh".
                // Token clearing should happen only on explicit app logout or when the backend
                // says the token is invalid (401).
            }
        });

        return () => {
            mounted = false;
            subscription?.unsubscribe();
        };
    }, [bridgeSessionToLocal]);

    if (!authReady) return null;

    return (
      <Routes>
        {/* LOGIKA ROUTING: 
            Kita melonggarkan pengecekan session di level atas agar ProtectedRoute 
            di dalam yang mengambil alih tugas pengecekan token.
        */}
        
        {/* Rute Publik */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Login />} />
        
        {/* Rute yang Dilindungi (Memerlukan Autentikasi) */}
        <Route
            path="/dashboard"
            element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />
        <Route
            path="/jadwal"
            element={<ProtectedRoute><Jadwal /></ProtectedRoute>}
        />
        <Route
            path="/tambahjadwal"
            element={<ProtectedRoute><TambahJadwal /></ProtectedRoute>}
        />
        <Route
            path="/statistik"
            element={<ProtectedRoute><Statistik /></ProtectedRoute>}
        />
        <Route
            path="/tipsbelajar"
            element={<ProtectedRoute><TipsBelajar /></ProtectedRoute>}
        />
        <Route
            path="/profile"
            element={<ProtectedRoute><Profile /></ProtectedRoute>}
        />
        <Route
            path="/search"
            element={<ProtectedRoute><SearchPage /></ProtectedRoute>}
        />
        <Route
            path="/pandoromo/:courseId" 
            element={<ProtectedRoute><Pandoromo /></ProtectedRoute>}
        />
        <Route
            path="/pandoromo" 
            element={<ProtectedRoute><Pandoromo /></ProtectedRoute>}
        />
        
        {/* Rute fallback untuk 404 */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
};

// --- Komponen App Utama ---
const App = () => {
    return (
        <AppRoutes />
    );
};

export default App;