// src/pages/Dashboard.js
import React from 'react';
import { useNavigate } from 'react-router-dom'; // PENTING: Import useNavigate
import Layout from '../components/Layout';
import styles from './dashboard.module.css';

const Dashboard = () => {
    const navigate = useNavigate(); // Inisialisasi hook navigasi

    // Data simulasi mata kuliah
    const courses = [
        { name: "Manajemen Basis Data", duration: "2h 20m", id: "manajemen-basis-data" },
        { name: "Interaksi Manusia & Komputer", duration: "3h 40m", id: "interaksi-manusia-komputer" },
        { name: "Kewirausahaan", duration: "5h 40m", id: "kewirausahaan" },
    ];

    // Fungsi untuk memulai sesi (mengalihkan ke Pandoromo dengan ID mata kuliah pertama secara default)
    const handleStartSession = (courseId) => {
        // Mengalihkan ke rute dinamis /pandoromo/:courseId
        navigate(`/pandoromo/${courseId}`); 
    };

    return (
        <Layout>
            <div className={styles.dashboardContainer}>
                
                {/* 1. WELCOME SECTION (dengan Tombol Utama "Mulai") */}
                <div className={styles.welcomeSection}>
                    <div>
                        <h2>Selamat datang,</h2>
                        <h1>Andhika!</h1>
                    </div>
                    {/* Tombol Besar "Mulai" */}
                    <button 
                        className={styles.startButton}
                        // Saat diklik, arahkan ke mata kuliah pertama sebagai default
                        onClick={() => handleStartSession(courses[0].id)}
                    >
                        Mulai
                    </button>
                </div>

                {/* 2. COURSE LIST */}
                <div className={styles.courseList}>
                    <h2 className={styles.listTitle}>Mata Kuliah Aktif</h2>
                    {courses.map((course) => (
                        <div 
                            key={course.id} 
                            className={styles.courseCard}
                            // Opsional: Klik pada card juga bisa mengalihkan
                            onClick={() => handleStartSession(course.id)} 
                            style={{cursor: 'pointer'}} // Agar terlihat bisa diklik
                        >
                            <h3 className={styles.courseName}>{course.name}</h3>
                            <p className={styles.courseDuration}>{course.duration}</p>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;