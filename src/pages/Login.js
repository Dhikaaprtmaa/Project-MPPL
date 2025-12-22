// src/pages/Login.js
import React, { useState } from 'react';
import styles from './login.module.css';
import { useAuth } from '../context/AuthContext'; 
import studiaLogo from '../assets/logo.png';
import { supabase } from '../config/supabaseClient';

// --- Komponen Form Login ---
const LoginForm = ({ setIsLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth(); 

    const handleSubmit = (e) => {
        e.preventDefault();
        login(email, password); 
    };

    return (
        <form className={styles.formContent} onSubmit={handleSubmit}>
            <div className={styles.inputGroup}>
                <label>Email</label>
                <input 
                    type="email" 
                    placeholder="namaemail@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={styles.inputField}
                />
            </div>
            
            <div className={styles.inputGroup}>
                <label>Password</label>
                <div className={styles.passwordWrapper}>
                    <input 
                        type={showPassword ? 'text' : 'password'} 
                        placeholder="Password Kamu"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className={styles.inputField}
                    />
                    <button
                        type="button"
                        className={styles.showPassword}
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                        {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                    </button>
                </div>
            </div>
            
            {/* Tombol Login tidak perlu ditampilkan karena sudah ada di Tab atas, 
                tapi kita butuh tombol submit tersembunyi atau tombol aksi utama jika mau. 
                Sesuai desain, sepertinya tombol "Log In" biru di atas berfungsi sebagai tab, 
                jadi kita butuh tombol "Masuk" di bawah atau trigger lain. 
                
                NAMUN, di desain, tidak ada tombol "Submit" besar di bawah form.
                Biasanya tombol Tab di atas hanya untuk ganti mode.
                Saya akan tambahkan tombol Submit di bawah agar form bisa dikirim.
            */}
            <button type="submit" className={styles.submitButton}>Masuk Sekarang</button>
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
        if (confirmPassword && password !== confirmPassword) return;
        signup({ firstName, lastName, email, password });
    };

    const isMismatch = confirmPassword.length > 0 && password !== confirmPassword;

    return (
        <form className={styles.formContent} onSubmit={handleSignup}>
            <div className={styles.nameRow}>
                <div className={styles.inputGroup}>
                    <label>Nama Depan</label>
                    <input 
                        type="text" 
                        placeholder="Nama"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                        className={styles.inputField}
                    />
                </div>
                <div className={styles.inputGroup}>
                    <label>Nama Belakang</label>
                    <input 
                        type="text" 
                        placeholder="Belakang"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                        className={styles.inputField}
                    />
                </div>
            </div>
            
            <div className={styles.inputGroup}>
                <label>Email</label>
                <input 
                    type="email" 
                    placeholder="namaemail@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={styles.inputField}
                />
            </div>
            
            <div className={styles.inputGroup}>
                <label>Password</label>
                <input 
                    type="password"
                    placeholder="Buat password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className={styles.inputField}
                />
            </div>

            <div className={styles.inputGroup}>
                <label>Konfirmasi Password</label>
                <input
                    type="password"
                    placeholder="Ulangi password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className={styles.inputField}
                    aria-invalid={isMismatch ? 'true' : 'false'}
                />
                {isMismatch && (
                    <div className={styles.inlineError} role="alert">
                        Password tidak sesuai
                    </div>
                )}
            </div>
            
            <button type="submit" className={styles.submitButton} disabled={isMismatch}>
                Daftar Sekarang
            </button>
        </form>
    );
};

// --- Komponen Utama ---
const Login = () => {
    const [isLogin, setIsLogin] = useState(true); 

    const handleGoogleLogin = async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: window.location.origin,
                },
            });
            if (error) throw error;
        } catch (err) {
            alert(err?.message || 'Login Google gagal');
        }
    };

    return (
        <div className={styles.pageContainer}>
            <div className={styles.mainCard}>
                
                {/* Bagian Kiri: Branding & Info */}
                <div className={styles.leftSection}>
                    <div className={styles.brandBox}>
                        {/* --- PERUBAHAN DISINI: Ganti Teks dengan Gambar --- */}
                        <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    </div>
                    
                    <h2 className={styles.headline}>Belajar lebih cerdas, lebih cepat</h2>
                    <p className={styles.description}>
                        Kelola jadwal, catatan, dan latihanmu dengan mudah.
                        Mulai dari hari ini — tetap fokus, teratur, dan termotivasi.
                    </p>

                    <ul className={styles.featureList}>
                        <li>Jadwal & pengingat otomatis</li>
                        <li>Ringkasan materi & latihan interaktif</li>
                        <li>Desain simpel & mudah digunakan</li>
                    </ul>
                </div>

                {/* Bagian Kanan: Form Card (Kotak Putih/Abu) (TIDAK ADA PERUBAHAN) */}
                <div className={styles.rightSection}>
                    <div className={styles.formCard}>
                        {/* Tab Navigasi (Login / Sign Up) */}
                        <div className={styles.tabContainer}>
                            <button 
                                className={isLogin ? styles.activeTab : styles.inactiveTab} 
                                onClick={() => setIsLogin(true)}>
                                Log In
                            </button>
                            <button 
                                className={!isLogin ? styles.activeTab : styles.inactiveTab} 
                                onClick={() => setIsLogin(false)}>
                                Sign Up
                            </button>
                        </div>

                        <h3 className={styles.formTitle}>
                            {isLogin ? 'Masuk ke Akun anda' : 'Buat Akun Baru'}
                        </h3>

                        {isLogin ? <LoginForm setIsLogin={setIsLogin} /> : <SignupForm setIsLogin={setIsLogin} />}

                        {/* Social Buttons */}
                        <div className={styles.socialContainer}>
                            <button className={styles.socialBtn} onClick={handleGoogleLogin}>
                                <span className={styles.googleIcon}>G</span> Continue with Google
                            </button>
                            <p className={styles.termsText}>
                                Dengan membuat akun, Anda menerima Syarat & Ketentuan STUDIA.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Login;