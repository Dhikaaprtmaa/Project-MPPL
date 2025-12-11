// src/pages/Login.js
import React, { useState } from 'react';
import styles from './login.module.css';
import { useAuth } from '../context/AuthContext'; 

// --- Komponen Form Login ---
const LoginForm = ({ setIsLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useAuth(); 

    const handleSubmit = (e) => {
        e.preventDefault();
        login(email, password); 
    };

    return (
        <form className={styles.formContainer} onSubmit={handleSubmit}>
            <input 
                type="email" 
                placeholder="namaemail@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            <input 
                type="password" 
                placeholder="minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <p className={styles.forgotPassword}>Lupa kata sandi?</p>
            
            <button type="submit" className="primary-button">Login</button>
        </form>
    );
};

// --- Komponen Form Sign Up ---
const SignupForm = ({ setIsLogin }) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const { signup } = useAuth(); 

    const handleSignup = (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            alert("Password dan Konfirmasi Password tidak cocok!");
            return;
        }
        
        signup({ firstName, lastName, email, password });
    };

    return (
        <form className={styles.formContainer} onSubmit={handleSignup}>
            <div className={styles.nameFields}>
                <input 
                    type="text" 
                    placeholder="Nama depan"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                />
                <input 
                    type="text" 
                    placeholder="Nama belakang"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                />
            </div>
            
            <input 
                type="email" 
                placeholder="namaemail@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            
            <input 
                type="password" 
                placeholder="minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <input 
                type="password" 
                placeholder="ketik ulang password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
            />
            
            <button type="submit" className="primary-button">Sign Up</button>
        </form>
    );
};

// --- Komponen Utama Login/Sign Up Page ---
const Login = () => {
    // Tentukan apakah form yang ditampilkan adalah Login (true) atau Sign Up (false)
    const [isLogin, setIsLogin] = useState(true); 

    return (
        <div className={styles.pageContainer}>
            <div className={styles.loginCard}>
                
                {/* Panel Kiri (Informasi Studia) */}
                <div className={styles.leftPanel}>
                    <h1 className={styles.studiaLogo}>Studi<span style={{fontWeight: 'lighter'}}>a</span></h1>
                    <p className={styles.tagline}>Belajar lebih cerdas, lebih cepat</p>
                    <ul className={styles.featureList}>
                        <li>Jadwal & pengingat otomatis</li>
                        <li>Ringkasan materi & latihan interaktif</li>
                        <li>Desain simpel & mudah digunakan</li>
                    </ul>
                </div>

                {/* Panel Kanan (Form Login/Sign Up) */}
                <div className={styles.rightPanel}>
                    
                    {/* Tab Login/Sign Up */}
                    <div className={styles.tabButtons}>
                        <button 
                            className={isLogin ? styles.activeTab : styles.inactiveTab} 
                            onClick={() => setIsLogin(true)}>
                            Login
                        </button>
                        <button 
                            className={!isLogin ? styles.activeTab : styles.inactiveTab} 
                            onClick={() => setIsLogin(false)}>
                            Sign Up
                        </button>
                    </div>

                    <h3 className={styles.formTitle}>{isLogin ? 'Masuk ke Akun anda' : 'Buat Akun Baru'}</h3>
                    
                    {/* Form yang ditampilkan berdasarkan state isLogin */}
                    {isLogin ? <LoginForm setIsLogin={setIsLogin} /> : <SignupForm setIsLogin={setIsLogin} />}

                    {/* Login Sosial */}
                    <div className={styles.socialLogins}>
                        <p className={styles.divider}>Atau</p>
                        <button className={styles.socialButton}>Continue with Google</button>
                        <button className={styles.socialButton}>Continue with Facebook</button>
                        <button className={styles.socialButton}>Continue with Email</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;