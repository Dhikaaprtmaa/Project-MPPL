// src/App.js
import React from 'react';
// Hapus BrowserRouter karena sudah dipindahkan ke index.js
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'; 
import { useAuth } from './context/AuthContext'; // Import useAuth untuk cek status login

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
import SearchPage from './pages/Search'; // <-- TAMBAHAN: Import SearchPage


// --- Komponen Pembungkus untuk Rute yang Dilindungi (Protected Route) ---
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    // Jika user belum login, arahkan ke halaman login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Jika user sudah login, tampilkan konten yang diminta
    return children;
};


// --- Komponen Utama Routing Aplikasi ---
const AppRoutes = () => {
    return (
      <Routes>
        {/* Rute Publik */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Login />} />
        
        {/* Rute yang Dilindungi (Memerlukan Autentikasi) */}
        
        <Route
            path="/dashboard"
            // Bungkus komponen dengan ProtectedRoute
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
        {/* --- TAMBAHAN: Rute Search --- */}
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
        
        {/* Rute fallback untuk 404 - Arahkan ke dashboard jika sudah login, atau ke home jika belum */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    );
};

// --- Komponen App Utama ---
const App = () => {
    // App hanya merender AppRoutes karena BrowserRouter sudah ada di index.js
    return (
        <AppRoutes />
    );
};

export default App;