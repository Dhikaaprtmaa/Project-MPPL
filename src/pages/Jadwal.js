// src/pages/Jadwal.js
import React from 'react';
import Layout from '../components/Layout';
import { Link } from 'react-router-dom';
import styles from './jadwal.module.css';

const Jadwal = () => {
    const todaySchedule = [
        { subject: 'Manajemen Proyek Perangkat Lunak', time: '07.00 - 09.30' },
        { subject: 'Manajemen Basis Data', time: '09.30 - 12.00' },
        { subject: 'Pengembangan Aplikasi Web', time: '12.40 - 15.10' },
    ];

    return (
        <Layout>
            <div className={styles.jadwalContainer}>
                <div className={styles.header}>
                    <h1>Jadwal Hari Ini</h1>
                    <Link to="/tambahjadwal" className={styles.addButton}>
                        + Tambah Jadwal
                    </Link>
                </div>

                <div className={styles.scheduleList}>
                    {todaySchedule.map((item, index) => (
                        <div key={index} className={styles.scheduleItem}>
                            <div className={styles.info}>
                                <p className={styles.subject}>{item.subject}</p>
                            </div>
                            <span className={styles.time}>{item.time}</span>
                            <div className={styles.actions}>
                                <span className={styles.actionIcon}>✎</span>
                                <span className={styles.actionIcon}>🗑️</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Layout>
    );
};

export default Jadwal;