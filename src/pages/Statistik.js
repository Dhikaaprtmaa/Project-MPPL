// src/pages/Statistik.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './statistik.module.css';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const Statistik = () => {
    const navigate = useNavigate();
    // Default Sidebar TERBUKA (true) sesuai request UX
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Data dummy untuk grafik (Sumbu Y 0-60)
    const weeklyData = [35, 45, 15, 55, 10, 30, 40]; 
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <div className={styles.statistikPage}>
            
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

                        {/* Item Statistik (Aktif) */}
                        <div 
                            className={`${styles.navItem} ${styles.active}`}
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
                    
                    <h1 className={styles.pageTitle}>Statistik Belajar</h1>

                    <div className={styles.statsContainer}>
                        
                        {/* Kartu Total Waktu */}
                        <div className={`${styles.glassCard} ${styles.totalTimeCard}`}>
                            <h2 className={styles.cardTitle}>Total Belajar Minggu ini</h2>
                            <div className={styles.timeDisplay}>
                                <span className={styles.bigNumber}>4</span>
                                <span className={styles.unit}>jam</span>
                                <span className={styles.bigNumber}>20</span>
                                <span className={styles.unit}>menit</span>
                            </div>
                        </div>

                        {/* Kartu Grafik */}
                        <div className={`${styles.glassCard} ${styles.chartCard}`}>
                            <h3 className={styles.chartTitle}>Progres Mingguan</h3>
                            
                            <div className={styles.barChart}>
                                {weeklyData.map((height, index) => (
                                    <div key={index} className={styles.barGroup}>
                                        {/* Tooltip nilai saat hover (opsional) */}
                                        <div className={styles.valueTooltip}>{height}m</div>
                                        
                                        {/* Batang Grafik */}
                                        <div 
                                            className={styles.bar} 
                                            style={{ height: `${height * 1.5}%` }} // Skala tinggi disesuaikan
                                        ></div>
                                        
                                        {/* Label Hari */}
                                        <span className={styles.dayLabel}>{days[index]}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                </main>
            </div>
        </div>
    );
};

export default Statistik;