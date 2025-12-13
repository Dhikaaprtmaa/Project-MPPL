// src/pages/Dashboard.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './dashboard.module.css';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const Dashboard = () => {
    const navigate = useNavigate();
    // State untuk mengatur apakah sidebar terbuka atau tertutup
    // Default false (tertutup) agar sesuai permintaan "diklik baru muncul"
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Data mata kuliah
    const courses = [
        { name: "Manajemen Basis Data", duration: "2h 20m", id: "manajemen-basis-data" },
        { name: "Interaksi Manusia & Komputer", duration: "5h 40m", id: "interaksi-manusia-komputer" },
        { name: "Kewirausahaan", duration: "5h 40m", id: "kewirausahaan" },
    ];

    const handleStartSession = (courseId) => {
        navigate(`/pandoromo/${courseId}`); 
    };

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
                        <div className={styles.avatarPlaceholder}>👤</div>
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT BAWAH (Sidebar + Main Content) --- */}
            <div className={styles.contentWrapper}>
                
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
                    {/* Hero Section */}
                    <div className={styles.heroSection}>
                        <div className={styles.heroText}>
                            <h2 className={styles.subHeading}>Mulai Sesi</h2>
                            <h1 className={styles.mainHeading}>Belajar Cepat</h1>
                        </div>
                        <button 
                            className={styles.startButton}
                            onClick={() => handleStartSession(courses[0].id)}
                        >
                            Mulai
                        </button>
                    </div>

                    {/* Daftar Course */}
                    <div className={styles.courseList}>
                        {courses.map((course) => (
                            <div key={course.id} className={styles.courseCard}>
                                <div className={styles.courseInfo}>
                                    <h3 className={styles.courseTitle}>{course.name}</h3>
                                    <p className={styles.courseTime}>{course.duration}</p>
                                </div>
                                <button 
                                    className={styles.playButton}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleStartSession(course.id);
                                    }}
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M5 3L19 12L5 21V3Z" fill="#3b82f6" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Dashboard;