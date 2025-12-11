// src/components/Header.js
import React from 'react';
import { Link } from 'react-router-dom';
import styles from './components.module.css';

const Header = () => (
    <div className={styles.header}>
        <div className={styles.logo}>Studia</div>
        <div className={styles.searchBar}>
            <input type="text" placeholder="Search ________" />
            <span className={styles.searchButton}>🔍</span>
        </div>
        <div className={styles.profileIcon}>
            <Link to="/profile">👤</Link>
        </div>
    </div>
);

export default Header;