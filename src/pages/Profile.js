// src/pages/Profile.js
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './profile.module.css';
import { useAuth } from '../context/AuthContext';
// Import Logo
import studiaLogo from '../assets/logo.png'; 
import NavbarAvatar from '../components/NavbarAvatar';
import { handleLogout as supabaseHandleLogout } from '../utils/logout';

const Profile = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const getInitials = (name) => {
        const clean = String(name || '').trim();
        if (!clean) return 'U';
        const parts = clean.split(/\s+/).filter(Boolean);
        if (parts.length === 0) return 'U';
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

        const first = parts[0][0] || '';
        const last = parts[parts.length - 1][0] || '';
        const initials = `${first}${last}`.toUpperCase();
        return initials || 'U';
    };

    const avatarText = useMemo(() => {
        if (loading || error) return 'U';
        return getInitials(user?.name);
    }, [loading, error, user]);

    useEffect(() => {
        const loadProfile = async () => {
            const token = localStorage.getItem('userToken');
            if (!token) {
                setError('Anda belum login.');
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${API_BASE_URL}/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json().catch(() => ({}));

                if (res.status === 401) {
                    // Token invalid/expired
                    logout();
                    return;
                }

                if (!res.ok) throw new Error(data?.message || 'Gagal memuat profil');
                setUser(data.user);
            } catch (e) {
                console.error(e);
                setError('Gagal memuat profil. Pastikan backend sudah berjalan.');
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [API_BASE_URL, logout]);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        // 1) Supabase signOut (prevents auto-login after refresh)
        // 2) Clear localStorage auth caches
        // 3) Redirect to /login
        // Also call context logout to update in-app auth state immediately.
        supabaseHandleLogout({ navigate });
        logout();
    };

    return (
        <div className={styles.pageContainer}>
            
            {/* --- TOP NAVBAR --- */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>

                <div className={styles.rightNav}>
                    {/* Search Bar PERBAIKAN: Menambahkan fungsi navigasi ke /search */}
                    <div className={styles.searchBar}>
                        <input 
                            type="text" 
                            placeholder="Search ..........." 
                            onClick={() => handleNavigation('/search')}
                            readOnly 
                            style={{ cursor: 'pointer' }}
                        />
                        <button 
                            className={styles.searchBtn}
                            onClick={() => handleNavigation('/search')}
                        >
                            🔍
                        </button>
                    </div>
                    
                    {/* Ikon Profil (Halaman saat ini) */}
                    <div className={styles.profileIcon} title="Profil Saya">
                        <NavbarAvatar
                            className={styles.avatarPlaceholder}
                            apiBaseUrl={API_BASE_URL}
                            title="Profil Saya"
                        />
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT BAWAH --- */}
            <div className={styles.contentWrapper}>
                
                {/* --- SIDEBAR --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/dashboard')}
                        >
                            <span className={styles.icon}>🏠</span> Home
                        </div>
                        
                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/jadwal')}
                        >
                            <span className={styles.icon}>📅</span> Jadwal
                        </div>

                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/statistik')}
                        >
                            <span className={styles.icon}>📊</span> Statistik
                        </div>

                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/tipsbelajar')}
                        >
                            <span className={styles.icon}>💡</span> Tips Belajar
                        </div>
                    </nav>
                </aside>

                {/* --- KONTEN UTAMA --- */}
                <main className={styles.mainContent}>
                    
                    <div className={styles.profileWrapper}>
                        <div className={styles.glassCard}>
                            {/* Avatar */}
                            <div className={styles.avatarContainer}>
                                <div className={styles.largeAvatar}>{avatarText}</div>
                            </div>

                            {/* Info User */}
                            {loading ? (
                                <>
                                    <h1 className={styles.userName}>Memuat...</h1>
                                    <p className={styles.userEmail}> </p>
                                </>
                            ) : error ? (
                                <>
                                    <h1 className={styles.userName}>Profil</h1>
                                    <p className={styles.userEmail}>{error}</p>
                                </>
                            ) : (
                                <>
                                    <h1 className={styles.userName}>{user?.name || 'User'}</h1>
                                    <p className={styles.userEmail}>{user?.email || ''}</p>
                                </>
                            )}

                            <div className={styles.divider}></div>

                            {/* Tombol Logout */}
                            <button className={styles.logoutButton} onClick={handleLogout}>
                                LOGOUT
                            </button>
                        </div>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default Profile;