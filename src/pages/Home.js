// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import styles from './home.module.css';

const Home = () => {
    return (
        <div className={styles.homePage}>
            <div className={styles.cardContainer}>
                <div className={styles.leftSection}>
                    <h1 className={styles.mainTitle}>Bangun Kebiasaan Belajar yang Konsisten dan Terarah</h1>
                    <p className={styles.subText}>Start your learning journey today and achieve your goals</p>
                    <div className={styles.authLinks}>
                        <Link to="/login" className={styles.loginLink}>Login</Link>
                        <Link to="/signup" className={styles.signupLink}>Sign Up</Link>
                    </div>
                </div>
                <div className={styles.rightSection}>
                    <div className={styles.logoBox}>
                        <h2 className={styles.logoTitle}>LEARNING SPACE</h2>
                        <h1 className={styles.logoText}>Studia</h1>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;