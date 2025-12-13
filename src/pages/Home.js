// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import styles from './home.module.css';
import logoStudia from '../assets/logo_2x.png';

const Home = () => {
    return (
        <div className={styles.homePage}>
            <div className={styles.cardContainer}>
                {/* Bagian Kiri: Teks dan Tombol */}
                <div className={styles.leftSection}>
                    <h1 className={styles.mainTitle}>
                        Bangun Kebiasaan Belajar yang Konsisten dan Terarah
                    </h1>
                    <p className={styles.subText}>
                        Start your learning journey today and achieve your goals
                    </p>
                    <div className={styles.authLinks}>
                        <Link to="/login" className={styles.loginLink}>Log In</Link>
                        <Link to="/signup" className={styles.signupLink}>Sign Up</Link>
                    </div>
                </div>

                {/* Bagian Kanan: Gambar/Logo */}
                <div className={styles.rightSection}>
                    {/* Ini gambar dummy. Nanti ganti URL ini dengan import logomu sendiri */}
                    <img 
                        src={logoStudia} 
                        alt="Studia Logo" 
                        className={styles.heroImage}
                    />
                </div>
            </div>
        </div>
    );
};

export default Home;