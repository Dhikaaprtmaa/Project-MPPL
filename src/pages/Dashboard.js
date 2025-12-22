// src/pages/Dashboard.js
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './dashboard.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
// Import Logo
import studiaLogo from '../assets/logo.png'; 
import { stopAllPomodoroTimersInStorage } from '../utils/pomodoroTimerCleanup';

const Dashboard = () => {
    const navigate = useNavigate();
    // State untuk mengatur apakah sidebar terbuka atau tertutup
    // Default false (tertutup) agar sesuai permintaan "diklik baru muncul"
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const token = useMemo(() => localStorage.getItem('userToken'), []);

    const [sessions, setSessions] = useState([]);
    const [isLoadingSessions, setIsLoadingSessions] = useState(false);
    const [sessionsError, setSessionsError] = useState('');

    const [runningSessionId, setRunningSessionId] = useState(null);

    // Pagination
    const PAGE_SIZE = 3;
    const [page, setPage] = useState(1);
    const totalPages = useMemo(() => {
        const count = Array.isArray(sessions) ? sessions.length : 0;
        return Math.max(1, Math.ceil(count / PAGE_SIZE));
    }, [sessions]);

    useEffect(() => {
        // Jika data berkurang/bertambah, pastikan page tetap valid
        setPage((p) => Math.min(Math.max(1, p), totalPages));
    }, [totalPages]);

    const pagedSessions = useMemo(() => {
        if (!Array.isArray(sessions)) return [];
        const start = (page - 1) * PAGE_SIZE;
        return sessions.slice(start, start + PAGE_SIZE);
    }, [page, sessions]);

    const handleStartSession = (sessionId) => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            stopAllPomodoroTimersInStorage();
            navigate('/login');
            return;
        }
        // Pandoromo sekarang berbasis session user (DB), jadi default route tanpa dummy course.
        if (sessionId) navigate(`/pandoromo?sessionId=${sessionId}`);
        else navigate('/pandoromo');
    };

    useEffect(() => {
        // Jika belum login, biarkan UI tetap tampil tapi gunakan empty state.
        if (!token) return;

        const load = async () => {
            setIsLoadingSessions(true);
            setSessionsError('');
            try {
                const res = await fetch(`${API_BASE_URL}/pomodoro/sessions`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data?.message || 'Gagal memuat sesi');
                setSessions(data.sessions || []);
            } catch (e) {
                setSessionsError(e?.message || 'Gagal memuat sesi');
                setSessions([]);
            } finally {
                setIsLoadingSessions(false);
            }
        };

        load();
    }, [API_BASE_URL, token]);

    const getTimerKey = (sessionId) => `pomodoroTimer:${sessionId}`;

    const readTimerState = (sessionId) => {
        try {
            const raw = localStorage.getItem(getTimerKey(sessionId));
            if (!raw) return null;
            const saved = JSON.parse(raw);
            if (!saved || saved.sessionId !== sessionId) return null;
            return saved;
        } catch (e) {
            return null;
        }
    };

    const formatCardDetail = (session) => {
        const breakMinutes = session?.breakMinutes ?? 5;

        const tasksTotal = Array.isArray(session?.tasks) ? session.tasks.length : 0;
        const tasksDone = Array.isArray(session?.tasks) ? session.tasks.filter((t) => t.isDone).length : 0;

        const timer = readTimerState(session.id);
        const now = Date.now();

        const focusMinutes = session?.focusMinutes ?? 25;
        const baseFocusSeconds = focusMinutes * 60;
        const baseBreakSeconds = breakMinutes * 60;

        // Default: belum mulai
        let pomodoroText = "Pomodoro Hasn't Started";
        let restText = `Rest : ${breakMinutes} Minutes`;

        if (timer) {
            const isRunning = !!timer.isRunning && typeof timer.endAt === 'number' && timer.endAt > now;
            const isBreak = !!timer.isBreak;

            // Seconds left priority:
            // - running: use endAt
            // - paused/stopped: use remainingSeconds (if available)
            let secondsLeft = null;
            if (isRunning) {
                secondsLeft = Math.max(0, Math.ceil((timer.endAt - now) / 1000));
            } else if (typeof timer.remainingSeconds === 'number') {
                secondsLeft = Math.max(0, Math.ceil(timer.remainingSeconds));
            }

            const isFreshOrReset =
                secondsLeft == null ||
                secondsLeft === 0 ||
                (!isBreak && secondsLeft >= baseFocusSeconds) ||
                (isBreak && secondsLeft >= baseBreakSeconds);

            if (isRunning) {
                const minutesLeft = Math.max(0, Math.ceil(secondsLeft / 60));
                if (isBreak) {
                    pomodoroText = 'Pomodoro Rest';
                    restText = `Rest : ${minutesLeft} Minutes Left`;
                } else {
                    pomodoroText = `Pomodoro : ${minutesLeft} Minutes Left`;
                }
            } else if (!isFreshOrReset && secondsLeft != null) {
                // Paused/stopped
                const minutesLeft = Math.max(0, Math.ceil(secondsLeft / 60));
                if (isBreak) {
                    pomodoroText = 'Pomodoro Rest';
                    restText = `Rest : ${minutesLeft} Minutes Left`;
                } else {
                    pomodoroText = `Pomodoro : ${minutesLeft} Minutes Left`;
                    restText = `Rest : ${breakMinutes} Minutes`;
                }
            } else {
                // Fresh/Reset state, keep default text
                pomodoroText = "Pomodoro Hasn't Started";
                restText = `Rest : ${breakMinutes} Minutes`;
            }
        }

        return `${pomodoroText} | ${restText} | Task Done ${tasksDone}/${tasksTotal}`;
    };

    // Always-on notification: tampil selama ada timer yang running
    useEffect(() => {
        const computeRunning = () => {
            try {
                const now = Date.now();
                const found = (sessions || []).find((s) => {
                    const raw = localStorage.getItem(getTimerKey(s.id));
                    if (!raw) return false;
                    const saved = JSON.parse(raw);
                    if (!saved || !saved.isRunning) return false;
                    if (typeof saved.endAt !== 'number') return false;
                    return saved.endAt > now;
                });
                setRunningSessionId(found ? found.id : null);
            } catch (e) {
                setRunningSessionId(null);
            }
        };

        computeRunning();
        const id = setInterval(computeRunning, 1000);
        return () => clearInterval(id);
    }, [sessions]);

    const handleNavigation = (path) => {
        navigate(path);
    };

    // Fungsi untuk toggle (buka/tutup) sidebar
    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    return (
        <div className={styles.dashboardPage}>
            
            {/* --- TOP NAVBAR (Logo, Menu, Search, Profile) --- */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    {/* Logo Studia */}
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    
                    {/* Tombol Hamburger dipindah ke sini */}
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>

                <div className={styles.rightNav}>
                    {/* Search Bar YANG SUDAH DIPERBAIKI */}
                    <div className={styles.searchBar}>
                        <input 
                            type="text" 
                            placeholder="Search ..........." 
                            // --- BAGIAN PENTING YANG DIUBAH ---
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
                    
                    {/* Profile Icon */}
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

            {/* --- LAYOUT BAWAH (Sidebar + Main Content) --- */}
            <div className={styles.contentWrapper}>
                {isSidebarOpen && (
                    <div
                        className={styles.sidebarBackdrop}
                        onClick={() => setIsSidebarOpen(false)}
                        aria-hidden="true"
                    />
                )}
                
                {/* --- SIDEBAR (Muncul dari kiri) --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div 
                            className={`${styles.navItem} ${styles.active}`}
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
                    {runningSessionId ? (
                        <div style={{
                            background: 'rgba(239, 68, 68, 0.12)',
                            border: '1px solid rgba(239, 68, 68, 0.25)',
                            color: '#0f172a',
                            padding: '10px 12px',
                            borderRadius: 12,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 12,
                            marginBottom: 14,
                        }}>
                            <div style={{ fontWeight: 600 }}>
                                Timer Pomodoro masih berjalan di latar belakang.
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                    className={styles.startButton}
                                    style={{ padding: '8px 12px' }}
                                    onClick={() => {
                                        handleStartSession(runningSessionId);
                                    }}
                                >
                                    Buka Timer
                                </button>
                            </div>
                        </div>
                    ) : null}

                    {/* Hero Section */}
                    <div className={styles.heroSection}>
                        <div className={styles.heroText}>
                            <h2 className={styles.subHeading}>Mulai Sesi</h2>
                            <h1 className={styles.mainHeading}>Belajar Cepat</h1>
                        </div>
                        <button 
                            className={styles.startButton}
                            onClick={() => {
                                if (runningSessionId) return;
                                handleStartSession();
                            }}
                            disabled={!!runningSessionId}
                            title={runningSessionId ? 'Tidak bisa memulai sesi lain saat timer berjalan' : 'Mulai Pomodoro'}
                            style={
                                runningSessionId
                                    ? { opacity: 0.6, cursor: 'not-allowed', pointerEvents: 'none' }
                                    : undefined
                            }
                        >
                            Mulai
                        </button>
                    </div>

                    {/* Daftar sesi Pomodoro terbaru */}
                    <div className={styles.courseList}>
                        {isLoadingSessions ? (
                            <div className={styles.courseCard} style={{ cursor: 'default' }}>
                                <div className={styles.courseInfo}>
                                    <h3 className={styles.courseTitle}>Memuat sesi...</h3>
                                    <p className={styles.courseTime}>Mohon tunggu sebentar.</p>
                                </div>
                            </div>
                        ) : sessionsError ? (
                            <div className={styles.courseCard} style={{ cursor: 'default' }}>
                                <div className={styles.courseInfo}>
                                    <h3 className={styles.courseTitle}>Gagal memuat sesi</h3>
                                    <p className={styles.courseTime}>{sessionsError}</p>
                                </div>
                                <button className={styles.playButton} onClick={() => handleStartSession()} title="Buka Pomodoro">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M5 3L19 12L5 21V3Z" fill="#3b82f6" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        ) : sessions.length === 0 ? (
                            <div className={styles.courseCard} style={{ cursor: 'default' }}>
                                <div className={styles.courseInfo}>
                                    <h3 className={styles.courseTitle}>Belum ada sesi Belajar Cepat</h3>
                                    <p className={styles.courseTime}>
                                        Klik Tombol Mulai untuk Membuat Sesi.
                                    </p>
                                </div>
                                <button className={styles.playButton} onClick={() => handleStartSession()} title="Buat sesi">
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M5 3L19 12L5 21V3Z" fill="#3b82f6" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        ) : (
                            pagedSessions.map((s) => {
                                const isDisabled = !!runningSessionId && s.id !== runningSessionId;
                                return (
                                <div
                                    key={s.id}
                                    className={styles.courseCard}
                                    style={{
                                        cursor: isDisabled ? 'not-allowed' : 'default',
                                        opacity: isDisabled ? 0.55 : 1,
                                        filter: isDisabled ? 'grayscale(1)' : 'none',
                                    }}
                                >
                                    <div className={styles.courseInfo}>
                                        <h3 className={styles.courseTitle}>{s.title}</h3>
                                        <p className={styles.courseTime}>
                                            {formatCardDetail(s)}
                                        </p>
                                    </div>
                                    <button
                                        className={styles.playButton}
                                        onClick={() => {
                                            if (isDisabled) return;
                                            handleStartSession(s.id);
                                        }}
                                        title={isDisabled ? 'Tidak bisa membuka sesi lain saat timer berjalan' : 'Mulai Pomodoro'}
                                        disabled={isDisabled}
                                        style={isDisabled ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                                    >
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M5 3L19 12L5 21V3Z" fill="#3b82f6" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                                        </svg>
                                    </button>
                                </div>
                                );
                            })
                        )}
                    </div>

                    {(!isLoadingSessions && !sessionsError && totalPages > 1) ? (
                        <div className={styles.paginationWrap}>
                            <div className={styles.pagination}>
                                <button
                                    className={styles.paginationBtn}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                    title="Halaman sebelumnya"
                                >
                                    Prev
                                </button>
                                <div className={styles.paginationLabel}>
                                    Page {page} / {totalPages}
                                </div>
                                <button
                                    className={styles.paginationBtn}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages}
                                    title="Halaman berikutnya"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    ) : null}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;