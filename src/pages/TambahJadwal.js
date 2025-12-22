// src/pages/TambahJadwal.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './tambahJadwal.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
// Import Logo
import studiaLogo from '../assets/logo.png'; 
import { stopAllPomodoroTimersInStorage } from '../utils/pomodoroTimerCleanup';

const TambahJadwal = () => {
    const navigate = useNavigate();
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const [subject, setSubject] = useState('');
    const [day, setDay] = useState('Senin');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [saving, setSaving] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('userToken');
        if (!token) {
            stopAllPomodoroTimersInStorage();
            alert('Anda belum login.');
            navigate('/login');
            return;
        }

        if (!subject || !day || !startTime || !endTime) {
            alert('Mohon lengkapi semua field.');
            return;
        }

        setSaving(true);
        try {
            const res = await fetch(`${API_BASE_URL}/schedules`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ subject, day, startTime, endTime }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Gagal menyimpan jadwal');

            navigate('/jadwal');
        } catch (err) {
            console.error(err);
            alert('Gagal menyimpan jadwal. Pastikan backend sudah berjalan dan token valid.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.pageContainer}>
            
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
                
                {/* --- SIDEBAR --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/dashboard')}
                        >
                            <span className={styles.icon}>🏠</span> Home
                        </div>
                        
                        {/* Item Jadwal tetap Aktif karena ini sub-fitur Jadwal */}
                        <div 
                            className={`${styles.navItem} ${styles.active}`}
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
                    
                    <div className={styles.formWrapper}>
                        <div className={styles.glassCard}>
                            <h2 className={styles.formTitle}>Tambah Jadwal Baru</h2>
                            
                            <form className={styles.jadwalForm} onSubmit={handleSubmit}>
                                <div className={styles.inputGroup}>
                                    <label>Mata Kuliah</label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Pemrograman Web"
                                        className={styles.inputField}
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className={styles.inputGroup}>
                                    <label>Hari</label>
                                    <select
                                        className={styles.inputField}
                                        value={day}
                                        onChange={(e) => setDay(e.target.value)}
                                    >
                                        <option>Senin</option>
                                        <option>Selasa</option>
                                        <option>Rabu</option>
                                        <option>Kamis</option>
                                        <option>Jumat</option>
                                        <option>Sabtu</option>
                                        <option>Minggu</option>
                                    </select>
                                </div>

                                <div className={styles.timeInputs}>
                                    <div className={styles.timeGroup}>
                                        <label>Jam Mulai</label>
                                        <input
                                            type="time"
                                            className={styles.inputField}
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className={styles.timeGroup}>
                                        <label>Jam Selesai</label>
                                        <input
                                            type="time"
                                            className={styles.inputField}
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                
                                <div className={styles.formActions}>
                                    <button type="button" onClick={() => handleNavigation('/jadwal')} className={styles.batalButton}>
                                        Batal
                                    </button>
                                    <button type="submit" className={styles.simpanButton} disabled={saving}>
                                        {saving ? 'Menyimpan...' : 'Simpan Jadwal'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default TambahJadwal;