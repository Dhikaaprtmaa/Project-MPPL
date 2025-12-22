// src/pages/Statistik.js
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './statistik.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
import studiaLogo from '../assets/logo.png'; 
import { stopAllPomodoroTimersInStorage } from '../utils/pomodoroTimerCleanup';

const Statistik = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    
    // 1. Label Hari (Frontend Style: Senin - Minggu)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // 2. Logic menentukan Index Hari Ini untuk Highlight
    // getDay() JS: 0=Minggu, 1=Senin ...
    // Kita convert ke: 0=Senin ... 6=Minggu
    const jsDay = new Date().getDay();
    const todayIndex = jsDay === 0 ? 6 : jsDay - 1;

    const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
    const [totalMinutes, setTotalMinutes] = useState(0);
    const [loading, setLoading] = useState(true);

    const token = useMemo(() => localStorage.getItem('userToken'), []);

    useEffect(() => {
        const loadStats = async () => {
            console.group("🔍 DEBUG: Load Statistik");
            
            if (!token) {
                stopAllPomodoroTimersInStorage();
                navigate('/login');
                return;
            }

            try {
                const res = await fetch(`${API_BASE_URL}/stats/weekly`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                
                const data = await res.json().catch(() => ({}));
                console.log("1. Data Mentah dari Backend (Sun-Sat):", data.minutesByDay);

                if (res.status === 401) {
                    stopAllPomodoroTimersInStorage();
                    navigate('/login');
                    return;
                }

                if (!res.ok) throw new Error(data?.message || 'Gagal memuat statistik');

                // --- PERBAIKAN UTAMA: ROTASI DATA ---
                let finalData = [0, 0, 0, 0, 0, 0, 0];
                
                if (Array.isArray(data.minutesByDay) && data.minutesByDay.length === 7) {
                    // Backend mengirim: [Sun, Mon, Tue, Wed, Thu, Fri, Sat]
                    // Kita ingin:       [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
                    
                    const raw = [...data.minutesByDay]; // Copy array agar aman
                    const sundayData = raw.shift();     // Ambil elemen pertama (Minggu)
                    raw.push(sundayData);               // Taruh di paling belakang
                    
                    finalData = raw;
                    console.log("2. Data Setelah Dirotasi (Mon-Sun):", finalData);
                }

                setWeeklyData(finalData);
                setTotalMinutes(data.totalMinutes || 0);

            } catch (e) {
                console.error("❌ Error Fetching:", e);
                // Any auth-related failures should kick the user out immediately
                stopAllPomodoroTimersInStorage();
                navigate('/login');
            } finally {
                setLoading(false);
                console.groupEnd();
            }
        };

        loadStats();
    }, [API_BASE_URL, token, navigate]);

    const totalHours = Math.floor(totalMinutes / 60);
    const totalMinsPart = totalMinutes % 60;

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const handleNavigation = (path) => navigate(path);

    return (
        <div className={styles.statistikPage}>
            {/* NAVBAR */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </div>
                </div>
                <div className={styles.rightNav}>
                    <div className={styles.searchBar}>
                        <input type="text" placeholder="Search ..........." onClick={() => handleNavigation('/search')} readOnly style={{ cursor: 'pointer' }} />
                        <button className={styles.searchBtn} onClick={() => handleNavigation('/search')}>🔍</button>
                    </div>
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <NavbarAvatar className={styles.avatarPlaceholder} apiBaseUrl={API_BASE_URL} />
                    </div>
                </div>
            </nav>

            <div className={styles.contentWrapper}>
                {/* SIDEBAR */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}><span className={styles.icon}>🏠</span> Home</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}><span className={styles.icon}>📅</span> Jadwal</div>
                        <div className={`${styles.navItem} ${styles.active}`} onClick={() => handleNavigation('/statistik')}><span className={styles.icon}>📊</span> Statistik</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}><span className={styles.icon}>💡</span> Tips Belajar</div>
                    </nav>
                </aside>

                {/* MAIN CONTENT */}
                <main className={styles.mainContent}>
                    <h1 className={styles.pageTitle}>Statistik Belajar</h1>
                    <div className={styles.statsContainer}>
                        
                        {/* TOTAL WAKTU */}
                        <div className={`${styles.glassCard} ${styles.totalTimeCard}`}>
                            <h2 className={styles.cardTitle}>Total Belajar Minggu ini</h2>
                            <div className={styles.timeDisplay}>
                                {loading ? (
                                    <><span className={styles.bigNumber}>-</span><span className={styles.unit}>jam</span></>
                                ) : (
                                    <>
                                        <span className={styles.bigNumber}>{totalHours}</span><span className={styles.unit}>jam</span>
                                        <span className={styles.bigNumber}>{totalMinsPart}</span><span className={styles.unit}>menit</span>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* GRAFIK MINGGUAN */}
                        <div className={`${styles.glassCard} ${styles.chartCard}`}>
                            <h3 className={styles.chartTitle}>Progres Mingguan</h3>
                            <div className={styles.barChart}>
                                {weeklyData.map((height, index) => {
                                    const isToday = index === todayIndex;
                                    return (
                                        <div key={index} className={styles.barGroup}>
                                            <div className={styles.valueTooltip}>{height}m</div>
                                            <div 
                                                className={styles.bar} 
                                                style={{ height: `${Math.min(height * 1.5, 100)}%` }} 
                                            ></div>
                                            <span 
                                                className={styles.dayLabel}
                                                style={{ 
                                                    fontWeight: isToday ? 'bold' : 'normal',
                                                    color: isToday ? '#4a90e2' : 'inherit'
                                                }}
                                            >
                                                {days[index]}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
};

export default Statistik;