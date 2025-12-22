// src/pages/Search.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './search.module.css';
import studiaLogo from '../assets/logo.png';
import NavbarAvatar from '../components/NavbarAvatar';
import { stopAllPomodoroTimersInStorage } from '../utils/pomodoroTimerCleanup';

const SearchPage = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const [searchTerm, setSearchTerm] = useState('');

    // UX requirements:
    // - filter chips hidden initially
    // - no "Semua" chip; empty activeFilter means full search
    const [hasSearched, setHasSearched] = useState(false);
    const [activeFilter, setActiveFilter] = useState('');

    // Tips modal
    const [selectedTip, setSelectedTip] = useState(null);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const handleNavigation = (path) => navigate(path);

    const runSearch = async (q, type) => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            stopAllPomodoroTimersInStorage();
            navigate('/login');
            return;
        }

        setHasSearched(true);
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

            setResults(Array.isArray(data.results) ? data.results : []);
        } catch (e) {
            console.error(e);
            setResults([]);
        } finally {
            setLoading(false);
        }
    };

    const triggerSearch = () => {
        const q = searchTerm.trim();

        // Chips appear after the first search attempt.
        setHasSearched(true);
        setSelectedTip(null);

        // No query => no results (and no backend call).
        if (!q) {
            setResults([]);
            return;
        }

        runSearch(q, activeFilter);
    };

    const onResultActivate = (item) => {
        if (item?.type === 'Tips') {
            setSelectedTip(item);
            return;
        }

        const target = typeof item?.route === 'string' && item.route.trim() ? item.route : '/dashboard';
        handleNavigation(target);
    };

    return (
        <div className={styles.pageContainer}>
            {/* NAVBAR */}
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
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <NavbarAvatar className={styles.avatarPlaceholder} apiBaseUrl={API_BASE_URL} title="Lihat Profil" />
                    </div>
                </div>
            </nav>

            <div className={styles.contentWrapper}>
                {isSidebarOpen && (
                    <div
                        className={styles.sidebarBackdrop}
                        onClick={() => setIsSidebarOpen(false)}
                        aria-hidden="true"
                    />
                )}
                {/* SIDEBAR */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}>
                            <span className={styles.icon}>🏠</span> Home
                        </div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}>
                            <span className={styles.icon}>📅</span> Jadwal
                        </div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}>
                            <span className={styles.icon}>📊</span> Statistik
                        </div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}>
                            <span className={styles.icon}>💡</span> Tips Belajar
                        </div>
                    </nav>
                </aside>

                {/* MAIN CONTENT */}
                <main className={styles.mainContent}>
                    <div className={styles.searchContainer}>
                        <h1 className={styles.pageTitle}>Apa yang ingin kamu pelajari?</h1>

                        <div className={styles.bigSearchBox}>
                            <span
                                className={styles.searchIcon}
                                role="button"
                                tabIndex={0}
                                onClick={triggerSearch}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') triggerSearch();
                                }}
                                title="Cari"
                            >
                                🔍
                            </span>
                            <input
                                type="text"
                                placeholder="Cari sesi pomodoro, tips, atau jadwal..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') triggerSearch();
                                }}
                                autoFocus
                            />
                        </div>

                        {/* FILTER CHIPS (only shown after first search trigger) */}
                        {hasSearched && (
                            <div className={styles.filterChips}>
                                {['Jadwal', 'Sesi Pomodoro', 'Tips'].map((filter) => (
                                    <button
                                        key={filter}
                                        className={`${styles.chip} ${activeFilter === filter ? styles.activeChip : ''}`}
                                        onClick={() => {
                                            setActiveFilter(filter);
                                            runSearch(searchTerm.trim(), filter);
                                        }}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        )}

                        <div className={styles.resultsGrid}>
                            {loading ? (
                                <div className={styles.emptyState}>
                                    <h3>Mencari...</h3>
                                    <p>Mohon tunggu sebentar.</p>
                                </div>
                            ) : results.length > 0 ? (
                                results.map((item, index) => (
                                    <div
                                        key={index}
                                        className={`${styles.resultCard} ${styles[item.type.replace(/\s/g, '')]}`}
                                        onClick={() => onResultActivate(item)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') onResultActivate(item);
                                        }}
                                    >
                                        <div className={styles.cardHeader}>
                                            <span className={styles.typeLabel}>{item.type}</span>
                                            {item.type === 'Sesi Pomodoro' && <span className={styles.playIcon}>▶</span>}
                                        </div>
                                        <h3 className={styles.resultTitle}>{item.title}</h3>
                                        <p className={styles.resultDesc}>{item.desc}</p>
                                    </div>
                                ))
                            ) : (
                                <div className={styles.emptyState}>
                                    <div className={styles.sadIcon}>😕</div>
                                    <h3>Ups, tidak ditemukan.</h3>
                                    <p>Coba kata kunci lain seperti nama sesi, jadwal, atau kategori tips.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* MODAL: Tips Belajar */}
                    {selectedTip && (
                        <div
                            style={{
                                position: 'fixed',
                                inset: 0,
                                background: 'rgba(0,0,0,0.45)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: 16,
                                zIndex: 9999,
                            }}
                            role="dialog"
                            aria-modal="true"
                            onClick={() => setSelectedTip(null)}
                        >
                            <div
                                style={{
                                    width: 'min(720px, 100%)',
                                    background: '#fff',
                                    borderRadius: 12,
                                    padding: 18,
                                    boxShadow: '0 12px 30px rgba(0,0,0,0.25)',
                                    maxHeight: '80vh',
                                    overflow: 'auto',
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                                    <h2 style={{ margin: 0, fontSize: 18 }}>{selectedTip.title}</h2>
                                    <button
                                        onClick={() => setSelectedTip(null)}
                                        style={{
                                            border: 'none',
                                            background: '#ef4444',
                                            color: '#fff',
                                            borderRadius: 8,
                                            padding: '8px 12px',
                                            cursor: 'pointer',
                                            flexShrink: 0,
                                        }}
                                    >
                                        Tutup
                                    </button>
                                </div>
                                <div style={{ marginTop: 12, color: '#111827', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                    {selectedTip.content || ''}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default SearchPage;