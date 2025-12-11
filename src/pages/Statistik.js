// src/pages/Statistik.js
import React from 'react';
import Layout from '../components/Layout';
import styles from './statistik.module.css';

const Statistik = () => {
    // Data dummy untuk grafik (Sumbu Y 0-60)
    const weeklyData = [35, 45, 15, 55, 10, 30, 40]; 
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <Layout>
            <div className={styles.statistikContainer}>
                <div className={`${styles.card} ${styles.totalTimeCard}`}>
                    <h1>Total Belajar Minggu ini</h1>
                    <h2>4 jam 20 menit</h2>
                </div>

                <div className={styles.card}>
                    <h3 className={styles.chartTitle}>Progres Mingguan</h3>
                    <div className={styles.barChart}>
                        {weeklyData.map((height, index) => (
                            <div key={index} className={styles.barGroup}>
                                {/* Bar dengan tinggi berdasarkan data */}
                                <div className={styles.bar} style={{ height: `${height}%` }}></div>
                                {/* Bar berwarna biru muda di bagian atas */}
                                <div className={styles.barOverlay} style={{ height: `${100 - height}%` }}></div>
                                <span className={styles.dayLabel}>{days[index]}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Statistik;