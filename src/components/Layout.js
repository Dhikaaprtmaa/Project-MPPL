// src/components/Layout.js
import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import styles from './components.module.css';

const Layout = ({ children }) => {
    return (
        <div>
            <Header />
            <div className={styles.mainLayout}>
                <Sidebar />
                <div className={styles.content}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default Layout;