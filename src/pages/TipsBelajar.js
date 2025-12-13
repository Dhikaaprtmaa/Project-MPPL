// src/pages/TipsBelajar.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './tipsBelajar.module.css';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const TipsBelajar = () => {
    const navigate = useNavigate();
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const tips = [
        {
            title: 'Teknik Pomodoro',
            desc: 'Fokus belajar 25 menit, lalu istirahat 5 menit agar otak tetap segar.',
            icon: '🍅'
        },
        {
            title: 'Metode Feynman',
            desc: 'Pahami materi sulit dengan cara mencoba mengajarkannya ke orang lain.',
            icon: '🧠'
        },
        {
            title: 'Active Recall',
            desc: 'Uji ingatanmu secara aktif dengan menutup buku. Jangan hanya membaca ulang.',
            icon: '🔄'
        },
        {
            title: 'Spaced Repetition',
            desc: 'Ulangi materi pelajaran secara berkala (hari ini, lusa, seminggu lagi) agar tidak cepat lupa.',
            icon: '📅'
        },
        {
            title: 'Learning by Doing',
            desc: 'Teori saja tidak cukup, segera praktikkan materi ke dalam bentuk kode atau latihan soal.',
            icon: '💻'
        },
        {
            title: 'Jaga Konsistensi',
            desc: 'Lebih baik belajar 30 menit setiap hari daripada belajar 5 jam sekaligus tapi jarang.',
            icon: '⏳'
        },
    ];

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <div className={styles.tipsPage}>
            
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
                    
                    <div 
                        className={styles.profileIcon} 
                        onClick={() => handleNavigation('/profile')}
                        title="Lihat Profil"
                    >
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

                        {/* Item Tips Belajar (Aktif) */}
                        <div 
                            className={`${styles.navItem} ${styles.active}`}
                            onClick={() => handleNavigation('/tipsbelajar')}
                        >
                            <span className={styles.icon}>💡</span> Tips Belajar
                        </div>
                    </nav>
                </aside>

                {/* --- KONTEN UTAMA --- */}
                <main className={styles.mainContent}>
                    
                    <h1 className={styles.pageTitle}>6 Tips Belajar Efektif</h1>

                    <div className={styles.tipsGrid}>
                        {tips.map((tip, index) => (
                            <div key={index} className={styles.tipCard}>
                                <div className={styles.cardHeader}>
                                    <span className={styles.cardIcon}>{tip.icon}</span>
                                    <h2 className={styles.tipTitle}>{tip.title}</h2>
                                </div>
                                <p className={styles.tipDesc}>{tip.desc}</p>
                            </div>
                        ))}
                    </div>

                </main>
            </div>
        </div>
    );
};

export default TipsBelajar;