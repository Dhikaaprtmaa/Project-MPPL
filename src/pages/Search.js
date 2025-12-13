// src/pages/Search.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './search.module.css';
import studiaLogo from '../assets/logo.png'; 

const SearchPage = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('Semua');

    // --- DATA DUMMY GABUNGAN ---
    // Di aplikasi nyata, ini diambil dari database
    const allData = [
        { type: 'Mata Kuliah', title: 'Manajemen Basis Data', desc: '2h 20m', id: 'mbd' },
        { type: 'Mata Kuliah', title: 'Interaksi Manusia & Komputer', desc: '5h 40m', id: 'imk' },
        { type: 'Tips', title: 'Teknik Pomodoro', desc: 'Fokus belajar 25 menit...', id: 'tip1' },
        { type: 'Tips', title: 'Active Recall', desc: 'Uji ingatanmu secara aktif...', id: 'tip2' },
        { type: 'Jadwal', title: 'Senin: MPPL', desc: '07.00 - 09.30', id: 'sch1' },
        { type: 'Jadwal', title: 'Rabu: Basis Data', desc: '09.30 - 12.00', id: 'sch2' },
    ];

    // Logika Filter Sederhana
    const filteredData = allData.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = activeFilter === 'Semua' || item.type === activeFilter;
        return matchesSearch && matchesFilter;
    });

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const handleNavigation = (path) => navigate(path);

    return (
        <div className={styles.pageContainer}>
            
            {/* NAVBAR */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </div>
                </div>
                <div className={styles.rightNav}>
                    {/* Search bar kecil di navbar dihilangkan/disembunyikan di page ini agar fokus ke yang besar */}
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <div className={styles.avatarPlaceholder}>👤</div>
                    </div>
                </div>
            </nav>

            <div className={styles.contentWrapper}>
                {/* SIDEBAR */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}><span className={styles.icon}>🏠</span> Home</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}><span className={styles.icon}>📅</span> Jadwal</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}><span className={styles.icon}>📊</span> Statistik</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}><span className={styles.icon}>💡</span> Tips Belajar</div>
                    </nav>
                </aside>

                {/* MAIN CONTENT */}
                <main className={styles.mainContent}>
                    
                    <div className={styles.searchContainer}>
                        {/* 1. INPUT PENCARIAN BESAR */}
                        <h1 className={styles.pageTitle}>Apa yang ingin kamu pelajari?</h1>
                        <div className={styles.bigSearchBox}>
                            <span className={styles.searchIcon}>🔍</span>
                            <input 
                                type="text" 
                                placeholder="Cari mata kuliah, tips, atau jadwal..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>

                        {/* 2. FILTER CHIPS */}
                        <div className={styles.filterChips}>
                            {['Semua', 'Mata Kuliah', 'Jadwal', 'Tips'].map(filter => (
                                <button 
                                    key={filter}
                                    className={`${styles.chip} ${activeFilter === filter ? styles.activeChip : ''}`}
                                    onClick={() => setActiveFilter(filter)}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        {/* 3. HASIL PENCARIAN */}
                        <div className={styles.resultsGrid}>
                            {filteredData.length > 0 ? (
                                filteredData.map((item, index) => (
                                    <div key={index} className={`${styles.resultCard} ${styles[item.type.replace(/\s/g, '')]}`}>
                                        <div className={styles.cardHeader}>
                                            <span className={styles.typeLabel}>{item.type}</span>
                                            {item.type === 'Mata Kuliah' && <span className={styles.playIcon}>▶</span>}
                                        </div>
                                        <h3 className={styles.resultTitle}>{item.title}</h3>
                                        <p className={styles.resultDesc}>{item.desc}</p>
                                    </div>
                                ))
                            ) : (
                                // State Kosong / Tidak Ketemu
                                <div className={styles.emptyState}>
                                    <div className={styles.sadIcon}>😕</div>
                                    <h3>Ups, tidak ditemukan.</h3>
                                    <p>Coba kata kunci lain seperti "Basis Data" atau "Tips".</p>
                                </div>
                            )}
                        </div>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default SearchPage;