// src/pages/TipsBelajar.js
import React from 'react';
import Layout from '../components/Layout';
import styles from './tipsBelajar.module.css';

const TipsBelajar = () => {
    const tips = [
        {
            title: 'Teknik Pomodore',
            desc: 'Fokus belajar 25 menit, lalu istirahat 5 menit agar otak tetap segar.',
        },
        {
            title: 'Metode Feynman',
            desc: 'Pahami materi sulit dengan cara mencoba mengajarkannya ke orang lain.',
        },
        {
            title: 'Active Recall',
            desc: 'Uji ingatanmu secara aktif dengan menutup buku. Jangan hanya membaca ulang.',
        },
        {
            title: 'Spaced Repetition',
            desc: 'Ulangi materi pelajaran secara berkala (hari ini, lusa, seminggu lagi) agar tidak cepat lupa.',
        },
        {
            title: 'Learning by Doing',
            desc: 'Teori saja tidak cukup, segera praktikkan materi ke dalam bentuk kode atau latihan soal.',
        },
        {
            title: 'Jaga Konsistensi',
            desc: 'Lebih baik belajar 30 menit setiap hari daripada belajar 5 jam sekaligus tapi jarang.',
        },
    ];

    return (
        <Layout>
            <div className={styles.tipsContainer}>
                <h1>6 Tips Belajar Efektif</h1>
                <div className={styles.tipsGrid}>
                    {tips.map((tip, index) => (
                        <div key={index} className={styles.tipCard}>
                            <h2 className={styles.tipTitle}>{tip.title}</h2>
                            <p className={styles.tipDesc}>{tip.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default TipsBelajar;