// src/pages/Pandoromo.js
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './pandoromo.module.css';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

// Durasi dalam detik
const POMODORO_DURATION = 25 * 60; // 25 menit
const BREAK_DURATION = 5 * 60;     // 5 menit

const Pandoromo = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    
    // --- SETUP LAYOUT & SIDEBAR (Sama seperti page lain) ---
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const handleNavigation = (path) => navigate(path);

    // --- LOGIKA TIMER (TIDAK DIUBAH) ---
    const [time, setTime] = useState(POMODORO_DURATION);
    const [isRunning, setIsRunning] = useState(false);
    const [isBreak, setIsBreak] = useState(false);
    
    const [tasks] = useState(['Review Materi', 'Kerjakan Latihan 1', 'Istirahat']);
    const [activeTaskIndex, setActiveTaskIndex] = useState(0);

    const timerRef = useRef(null);
    
    const formatTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    useEffect(() => {
        if (isRunning && time > 0) {
            timerRef.current = setInterval(() => {
                setTime((prevTime) => prevTime - 1);
            }, 1000);
        } 
        
        if (time === 0) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            
            if (!isBreak) {
                alert("Waktu belajar selesai! Saatnya istirahat 5 menit.");
                setIsBreak(true);
                setTime(BREAK_DURATION);
                setIsRunning(true);
            } else {
                alert("Waktu istirahat selesai! Kembali belajar.");
                setIsBreak(false);
                setTime(POMODORO_DURATION);
            }
        }

        return () => clearInterval(timerRef.current);
    }, [isRunning, time, isBreak]); 

    const handleStartStop = () => {
        if (isRunning) {
            clearInterval(timerRef.current);
        }
        setIsRunning(!isRunning);
    };

    const handleReset = () => {
        clearInterval(timerRef.current);
        setIsRunning(false);
        setIsBreak(false);
        setTime(POMODORO_DURATION);
    };
    
    const handleTaskDone = (index) => {
        if (index === activeTaskIndex) {
            setActiveTaskIndex((prev) => prev + 1);
        }
    };
    
    // Format Judul
    const courseName = courseId ? courseId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : "Sesi Belajar";

    // Hitung progress (Untuk visual bar)
    const maxTime = isBreak ? BREAK_DURATION : POMODORO_DURATION;
    const progressPercent = ((maxTime - time) / maxTime) * 100;

    return (
        <div className={styles.pageContainer}>
            
            {/* --- TOP NAVBAR --- */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>
                <div className={styles.rightNav}>
                    <div className={styles.searchBar}>
                        <input type="text" placeholder="Search ..........." onClick={() => handleNavigation('/search')} readOnly style={{ cursor: 'pointer' }} />
                        <button className={styles.searchBtn} onClick={() => handleNavigation('/search')}>🔍</button>
                    </div>
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <div className={styles.avatarPlaceholder}>👤</div>
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT WRAPPER --- */}
            <div className={styles.contentWrapper}>
                
                {/* --- SIDEBAR --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}><span className={styles.icon}>🏠</span> Home</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}><span className={styles.icon}>📅</span> Jadwal</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}><span className={styles.icon}>📊</span> Statistik</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}><span className={styles.icon}>💡</span> Tips Belajar</div>
                    </nav>
                </aside>

                {/* --- MAIN CONTENT (DESIGN BARU) --- */}
                <main className={styles.mainContent}>
                    
                    <div className={styles.timerContainer}>
                        
                        {/* Header: Judul & Status */}
                        <div className={styles.headerSection}>
                            <h1 className={styles.courseTitle}>{courseName}</h1>
                            <span className={`${styles.statusBadge} ${isBreak ? styles.badgeBreak : styles.badgeFocus}`}>
                                {isBreak ? '☕ Mode Istirahat' : '🔥 Mode Fokus'}
                            </span>
                        </div>

                        {/* SECTION ATAS: TIMER BESAR */}
                        <div className={styles.glassCard}>
                            <div className={styles.timerDisplay}>
                                {formatTime(time)}
                            </div>
                            
                            {/* Progress Bar */}
                            <div className={styles.progressTrack}>
                                <div className={styles.progressBar} style={{ width: `${progressPercent}%` }}></div>
                            </div>

                            {/* Controls */}
                            <div className={styles.controls}>
                                <button className={styles.resetBtn} onClick={handleReset}>
                                    ↺ Reset
                                </button>
                                <button 
                                    className={`${styles.mainBtn} ${isRunning ? styles.stopBtn : styles.startBtn}`} 
                                    onClick={handleStartStop}
                                >
                                    {isRunning ? 'STOP' : 'MULAI'}
                                </button>
                            </div>
                        </div>

                        {/* SECTION BAWAH: STATS & TASKS */}
                        <div className={styles.bottomGrid}>
                            
                            {/* Kiri: Stats Kecil */}
                            <div className={styles.statsColumn}>
                                <div className={styles.smallGlassCard}>
                                    <p>Spent Today</p>
                                    <h3>0h 00m</h3>
                                </div>
                                <div className={styles.smallGlassCard}>
                                    <p>Tasks Done</p>
                                    <h3>{activeTaskIndex}/{tasks.length}</h3>
                                </div>
                            </div>

                            {/* Kanan: Task List */}
                            <div className={`${styles.glassCard} ${styles.taskCard}`}>
                                <h3 className={styles.sectionTitle}>Daftar Tugas</h3>
                                <div className={styles.taskList}>
                                    {tasks.map((task, index) => (
                                        <div 
                                            key={index} 
                                            className={`${styles.taskItem} ${index < activeTaskIndex ? styles.taskDone : ''} ${index === activeTaskIndex ? styles.taskActive : ''}`}
                                            onClick={() => handleTaskDone(index)}
                                        >
                                            <div className={styles.checkCircle}>
                                                {index < activeTaskIndex && '✔'}
                                            </div>
                                            <span className={styles.taskText}>{task}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                    </div>

                </main>
            </div>
        </div>
    );
};

export default Pandoromo;