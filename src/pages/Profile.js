// src/pages/Profile.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './profile.module.css';
import { useAuth } from '../context/AuthContext';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const Profile = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const user = {
        name: 'Andhika Pratama Kurniawan',
        email: 'andhikapratamak@gmail.com'
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        // Logika logout dari context, lalu redirect ke login
        logout();
        navigate('/login');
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
                        <div className={styles.avatarPlaceholder}>👤</div>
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
                                <div className={styles.largeAvatar}>👤</div>
                                <div className={styles.editIcon}>✎</div>
                            </div>

                            {/* Info User */}
                            <h1 className={styles.userName}>{user.name}</h1>
                            <p className={styles.userEmail}>{user.email}</p>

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