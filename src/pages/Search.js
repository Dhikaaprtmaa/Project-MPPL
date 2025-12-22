// src/pages/Search.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './search.module.css';
import studiaLogo from '../assets/logo.png'; 
import NavbarAvatar from '../components/NavbarAvatar';

const SearchPage = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('Semua');

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const runSearch = async (q, type) => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (q) params.set('q', q);
            if (type) params.set('type', type);

            const res = await fetch(`${API_BASE_URL}/search?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Gagal search');
            setResults(data.results || []);
        } catch (e) {
            console.error(e);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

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
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <NavbarAvatar
                            className={styles.avatarPlaceholder}
                            apiBaseUrl={API_BASE_URL}
                            title="Lihat Profil"
                        />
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
                                // PERUBAHAN: Placeholder diperbarui
                                placeholder="Cari sesi pomodoro, tips, atau jadwal..." 
                                value={searchTerm}
                                onChange={(e) => {
                                    const v = e.target.value;
                                    setSearchTerm(v);
                                    window.clearTimeout(window.__studiaSearchT);
                                    window.__studiaSearchT = window.setTimeout(() => runSearch(v, activeFilter), 250);
                                }}
                                autoFocus
                            />
                        </div>

                        {/* 2. FILTER CHIPS */}
                        <div className={styles.filterChips}>
                            {/* PERUBAHAN: List Filter diubah dari 'Mata Kuliah' ke 'Sesi Pomodoro' */}
                            {['Semua', 'Sesi Pomodoro', 'Jadwal', 'Tips'].map(filter => (
                                <button 
                                    key={filter}
                                    className={`${styles.chip} ${activeFilter === filter ? styles.activeChip : ''}`}
                                    onClick={() => {
                                        setActiveFilter(filter);
                                        runSearch(searchTerm, filter);
                                    }}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>

                        {/* 3. HASIL PENCARIAN */}
                        <div className={styles.resultsGrid}>
                            {loading ? (
                                <div className={styles.emptyState}>
                                    <h3>Mencari...</h3>
                                    <p>Mohon tunggu sebentar.</p>
                                </div>
                            ) : results.length > 0 ? (
                                results.map((item, index) => (
                                    // Note: Pastikan di CSS ada class .SesiPomodoro jika item.type="Sesi Pomodoro"
                                    <div
                                        key={index}
                                        className={`${styles.resultCard} ${styles[item.type.replace(/\s/g, '')]}`}
                                        onClick={() => {
                                            const target = typeof item?.route === 'string' && item.route.trim() ? item.route : '/dashboard';
                                            handleNavigation(target);
                                        }}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                const target = typeof item?.route === 'string' && item.route.trim() ? item.route : '/dashboard';
                                                handleNavigation(target);
                                            }
                                        }}
                                    >
                                        <div className={styles.cardHeader}>
                                            <span className={styles.typeLabel}>{item.type}</span>
                                            
                                            {/* PERUBAHAN: Logic Icon Play menyesuaikan Sesi Pomodoro */}
                                            {item.type === 'Sesi Pomodoro' && <span className={styles.playIcon}>▶</span>}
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
                                    <p>Coba kata kunci lain seperti nama sesi atau jadwal.</p>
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