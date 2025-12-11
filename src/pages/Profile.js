// src/pages/Profile.js
import React from 'react';
import Layout from '../components/Layout';
import styles from './profile.module.css';
import { useAuth } from '../context/AuthContext'; 

const Profile = () => {
    const { logout } = useAuth(); 

    // DATA PENGGUNA DIPERBARUI SESUAI PERMINTAAN
    const user = {
        name: 'Andhika Pratama Kurniawan',
        email: 'andhikapratamak@gmail.com'
    };
    
    return (
        <Layout>
            <div className={styles.profileContainer}>
                <div className={styles.profileCard}>
                    {/* Placeholder Avatar */}
                    <div className={styles.avatarPlaceholder}>
                        {/* Anda bisa menambahkan ikon pengguna di sini */}
                    </div>
                    
                    {/* Nama Pengguna */}
                    <h1 className={styles.userName}>{user.name}</h1>
                    
                    {/* Email Pengguna */}
                    <p className={styles.userEmail}>{user.email}</p>
                    
                    {/* Tombol Logout */}
                    <button className={styles.logoutButton} onClick={logout}>
                        LOGOUT
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default Profile;