// src/pages/TipsBelajar.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './tipsBelajar.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const TipsBelajar = () => {
    const navigate = useNavigate();
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

    const [tips, setTips] = useState([]);
    const [loadingTips, setLoadingTips] = useState(true);
    const [tipsError, setTipsError] = useState('');

    const [activeTipId, setActiveTipId] = useState(null);
    const modalRef = useRef(null);

    // Modal reads selected tip by id
    const activeTip = useMemo(() => tips.find((t) => String(t.id) === String(activeTipId)) || null, [tips, activeTipId]);

    const closeModal = () => setActiveTipId(null);

    // Load tips from backend (single source of truth)
    useEffect(() => {
        const loadTips = async () => {
            const token = localStorage.getItem('userToken');
            if (!token) {
                navigate('/login');
                return;
            }

            setLoadingTips(true);
            setTipsError('');
            try {
                const res = await fetch(`${API_BASE_URL}/tips`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data?.message || 'Gagal memuat tips');

                const mapped = Array.isArray(data.tips)
                    ? data.tips.map((t) => ({
                        id: t.id,
                        title: t.title,
                                                // Card preview: first paragraph only (before the first blank line).
                                                // Full rich content is kept in `content` for the modal.
                                                desc: String(t.content || '')
                                                        .split(/\r?\n\r?\n/)[0]
                                                        .trim(),
                        content: t.content,
                        category: t.category,
                                                icon: t.icon || '💡',
                      }))
                    : [];

                setTips(mapped);
            } catch (e) {
                console.error(e);
                setTips([]);
                setTipsError('Gagal memuat tips belajar.');
            } finally {
                setLoadingTips(false);
            }
        };

        loadTips();
    }, [API_BASE_URL, navigate]);

    // Modal behavior (ESC close + focus trap-ish)
    useEffect(() => {
        if (!activeTipId) return;

        const onKeyDown = (e) => {
            if (e.key === 'Escape') closeModal();
        };

        document.addEventListener('keydown', onKeyDown);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            try {
                modalRef.current?.focus?.();
            } catch (e) {
                // ignore
            }
        }, 0);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [activeTipId]);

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
                        <NavbarAvatar
                            className={styles.avatarPlaceholder}
                            apiBaseUrl={API_BASE_URL}
                            title="Lihat Profil"
                        />
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT BAWAH --- */}
            <div className={styles.contentWrapper}>
                {isSidebarOpen && (
                    <div
                        className={styles.sidebarBackdrop}
                        onClick={() => setIsSidebarOpen(false)}
                        aria-hidden="true"
                    />
                )}
                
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
                        {loadingTips ? (
                            <p style={{ marginTop: 8 }}>Memuat tips...</p>
                        ) : tipsError ? (
                            <p style={{ marginTop: 8, color: '#b91c1c' }}>{tipsError}</p>
                        ) : tips.map((tip) => (
                            <button
                                key={tip.id}
                                type="button"
                                className={styles.tipCardBtn}
                                onClick={() => setActiveTipId(tip.id)}
                                aria-label={`Buka detail: ${tip.title}`}
                            >
                                <div className={styles.tipCard}>
                                    <div className={styles.cardHeader}>
                                        <span className={styles.cardIcon}>{tip.icon}</span>
                                        <h2 className={styles.tipTitle}>{tip.title}</h2>
                                    </div>
                                    <p className={`${styles.tipDesc} ${styles.preLine}`}>{tip.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>

                    {activeTip ? (
                        <div
                            className={styles.modalOverlay}
                            onMouseDown={(e) => {
                                if (e.target === e.currentTarget) closeModal();
                            }}
                            role="dialog"
                            aria-modal="true"
                            aria-label={`Detail tips: ${activeTip.title}`}
                        >
                            <div
                                className={styles.modalCard}
                                tabIndex={-1}
                                ref={modalRef}
                            >
                                <div className={styles.modalHeader}>
                                    <div className={styles.modalTitleRow}>
                                        <span className={styles.modalIcon}>{activeTip.icon}</span>
                                        <h2 className={styles.modalTitle}>{activeTip.title}</h2>
                                    </div>
                                    <button
                                        type="button"
                                        className={styles.modalClose}
                                        onClick={closeModal}
                                        aria-label="Tutup"
                                        title="Tutup"
                                    >
                                        ✖
                                    </button>
                                </div>

                                <p className={`${styles.modalLongDesc} ${styles.preLine}`}>{activeTip.content || ''}</p>

                                {activeTip.category ? (
                                    <div className={styles.modalSection}>
                                        <h3 className={styles.modalSectionTitle}>Kategori</h3>
                                        <div className={styles.modalExample}>{activeTip.category}</div>
                                    </div>
                                ) : null}

                                {/* Source of truth is DB content; keep modal simple */}
                            </div>
                        </div>
                    ) : null}

                </main>
            </div>
        </div>
    );
};

export default TipsBelajar;