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

    const [activeTipId, setActiveTipId] = useState(null);
    const modalRef = useRef(null);

    const tips = useMemo(() => ([
        {
            id: 'pomodoro',
            title: 'Teknik Pomodoro',
            desc: 'Fokus belajar 25 menit, lalu istirahat 5 menit agar otak tetap segar.',
            icon: '🍅',
            longDesc:
                'Teknik Pomodoro membantu kamu fokus dengan membagi waktu belajar ke dalam blok singkat yang konsisten. Cocok untuk menghindari burnout dan menjaga energi.',
            points: [
                'Tentukan target belajar yang jelas (misal: selesaikan 10 soal).',
                'Set timer 25 menit untuk fokus penuh (tanpa distraksi).',
                'Istirahat 5 menit: minum, peregangan, jalan sebentar.',
                'Ulangi 3–4 siklus, lalu ambil istirahat lebih panjang 15–30 menit.',
            ],
            example:
                'Contoh: 25 menit belajar Algoritma → 5 menit istirahat → 25 menit latihan soal → 5 menit istirahat.',
        },
        {
            id: 'feynman',
            title: 'Metode Feynman',
            desc: 'Pahami materi sulit dengan cara mencoba mengajarkannya ke orang lain.',
            icon: '🧠',
            longDesc:
                'Metode Feynman membuat kamu benar-benar paham karena kamu dipaksa menjelaskan dengan bahasa sederhana. Kalau kamu tidak bisa menjelaskan, berarti masih ada bagian yang belum kamu kuasai.',
            points: [
                'Pilih topik yang ingin dipahami.',
                'Jelaskan topik itu seolah-olah ke anak SMP (bahasa mudah).',
                'Temukan bagian yang bikin kamu macet → balik ke sumber belajar.',
                'Ulangi sampai penjelasan kamu ringkas dan jelas.',
            ],
            example:
                'Contoh: Jelaskan “Binary Search” dengan analogi cari kata di kamus.',
        },
        {
            id: 'active-recall',
            title: 'Active Recall',
            desc: 'Uji ingatanmu secara aktif dengan menutup buku. Jangan hanya membaca ulang.',
            icon: '🔄',
            longDesc:
                'Active Recall melatih otak mengambil informasi dari memori, bukan sekadar mengenali. Ini jauh lebih efektif untuk jangka panjang.',
            points: [
                'Setelah baca materi, tutup catatan.',
                'Tulis/ucapkan poin penting dari ingatan.',
                'Cek kembali: apa yang kurang, lalu perbaiki.',
                'Ulangi secara berkala.',
            ],
            example:
                'Contoh: Setelah belajar SQL JOIN, coba tulis ulang perbedaan INNER/LEFT JOIN tanpa lihat catatan.',
        },
        {
            id: 'spaced-repetition',
            title: 'Spaced Repetition',
            desc: 'Ulangi materi pelajaran secara berkala (hari ini, lusa, seminggu lagi) agar tidak cepat lupa.',
            icon: '📅',
            longDesc:
                'Dengan Spaced Repetition, kamu mengulang ketika otak mulai lupa. Hasilnya: lebih kuat di memori jangka panjang dan lebih hemat waktu daripada belajar mepet deadline.',
            points: [
                'Buat rangkuman ringkas atau flashcard.',
                'Ulangi dengan jeda: H+0, H+2, H+7, H+14 (contoh).',
                'Fokuskan pada materi yang masih sering salah.',
            ],
            example:
                'Contoh: Hafalan istilah jaringan komputer pakai flashcard, ditinjau ulang sesuai jadwal.',
        },
        {
            id: 'learning-by-doing',
            title: 'Learning by Doing',
            desc: 'Teori saja tidak cukup, segera praktikkan materi ke dalam bentuk kode atau latihan soal.',
            icon: '💻',
            longDesc:
                'Belajar efektif terjadi saat kamu mempraktikkan. Praktik memperlihatkan gap pemahaman dan membuat kamu terbiasa memecahkan masalah nyata.',
            points: [
                'Ubah teori jadi latihan kecil (mini project).',
                'Mulai dari yang sederhana, lalu naik tingkat.',
                'Catat error/bug yang sering muncul dan solusinya.',
            ],
            example:
                'Contoh: Setelah belajar API, buat mini project CRUD sederhana pakai fetch/axios.',
        },
        {
            id: 'konsistensi',
            title: 'Jaga Konsistensi',
            desc: 'Lebih baik belajar 30 menit setiap hari daripada belajar 5 jam sekaligus tapi jarang.',
            icon: '⏳',
            longDesc:
                'Konsistensi menjaga momentum dan membuat belajar terasa ringan. Kebiasaan kecil tapi rutin lebih mudah dipertahankan daripada sprint panjang yang menguras tenaga.',
            points: [
                'Tetapkan waktu belajar harian (contoh: 20:00–20:30).',
                'Mulai dari target kecil, yang penting rutin.',
                'Gunakan tracking: checklist atau statistik waktu belajar.',
            ],
            example:
                'Contoh: 30 menit latihan soal tiap malam selama 2 minggu lebih stabil daripada 7 jam di akhir pekan.',
        },
    ]), []);

    const activeTip = useMemo(() => tips.find((t) => t.id === activeTipId) || null, [tips, activeTipId]);

    const closeModal = () => setActiveTipId(null);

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
                        {tips.map((tip) => (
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
                                    <p className={styles.tipDesc}>{tip.desc}</p>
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

                                <p className={styles.modalLongDesc}>{activeTip.longDesc}</p>

                                <div className={styles.modalSection}>
                                    <h3 className={styles.modalSectionTitle}>Langkah praktis</h3>
                                    <ul className={styles.modalList}>
                                        {(activeTip.points || []).map((p, idx) => (
                                            <li key={idx}>{p}</li>
                                        ))}
                                    </ul>
                                </div>

                                {activeTip.example ? (
                                    <div className={styles.modalSection}>
                                        <h3 className={styles.modalSectionTitle}>Contoh</h3>
                                        <div className={styles.modalExample}>{activeTip.example}</div>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    ) : null}

                </main>
            </div>
        </div>
    );
};

export default TipsBelajar;