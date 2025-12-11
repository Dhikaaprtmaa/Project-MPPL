// src/components/Sidebar.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './components.module.css';

const Sidebar = () => {
    const location = useLocation();
    
    const navItems = [
        { name: 'Home', path: '/dashboard' },
        { name: 'Jadwal', path: '/jadwal' },
        { name: 'Statistik', path: '/statistik' },
        { name: 'Tips Belajar', path: '/tipsbelajar' },
    ];

    return (
        <div className={styles.sidebar}>
            {navItems.map((item) => (
                <Link
                    key={item.name}
                    to={item.path}
                    className={`${styles.sidebarItem} ${location.pathname === item.path ? styles.active : ''}`}
                >
                    {item.name}
                </Link>
            ))}
        </div>
    );
};

export default Sidebar;