// src/pages/Login.js
import React, { useState } from 'react';
import styles from './login.module.css';
import { useAuth } from '../context/AuthContext'; 
import studiaLogo from '../assets/logo.png';

// --- Komponen Form Login ---
const LoginForm = ({ setIsLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        setNotice('');
        setError('');
        const result = await login(email, password);
        if (result?.ok) {
            setNotice('Berhasil login. Mengalihkan...');
            return;
        }
        setError(result?.message || 'Login gagal');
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
                        type="password" 
                        placeholder="minimal 6 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className={styles.inputField}
                    />
                    <span className={styles.showPassword}>Tampilkan</span>
                </div>
            </div>

            <div className={styles.optionsRow}>
                <label className={styles.checkboxLabel}>
                    <input type="checkbox" /> Ingat saya
                </label>
                <p className={styles.forgotPassword}>Lupa kata sandi?</p>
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

            {(notice || error) && (
                <div
                    style={{
                        marginTop: 12,
                        padding: '10px 12px',
                        borderRadius: 10,
                        fontWeight: 600,
                        background: error ? '#fee2e2' : '#dcfce7',
                        color: error ? '#991b1b' : '#14532d',
                        border: `1px solid ${error ? '#fecaca' : '#86efac'}`,
                    }}
                >
                    {error || notice}
                </div>
            )}
        </form>
    );
};

// --- Komponen Form Sign Up ---
const SignupForm = ({ setIsLogin }) => {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const { signup } = useAuth(); 

    const handleSignup = async (e) => {
        e.preventDefault();
        setNotice('');
        setError('');
        const result = await signup({ firstName, lastName, email, password });
        if (result?.ok) {
            setNotice('Pendaftaran berhasil. Silakan login.');
            setIsLogin(true);
            return;
        }
        setError(result?.message || 'Sign up gagal');
    };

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
            
            <button type="submit" className={styles.submitButton}>Daftar Sekarang</button>

            {(notice || error) && (
                <div
                    style={{
                        marginTop: 12,
                        padding: '10px 12px',
                        borderRadius: 10,
                        fontWeight: 600,
                        background: error ? '#fee2e2' : '#dcfce7',
                        color: error ? '#991b1b' : '#14532d',
                        border: `1px solid ${error ? '#fecaca' : '#86efac'}`,
                    }}
                >
                    {error || notice}
                </div>
            )}
        </form>
    );
};

// --- Komponen Utama ---
const Login = () => {
    const [isLogin, setIsLogin] = useState(true); 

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
                            <button className={styles.socialBtn}>
                                <span className={styles.googleIcon}>G</span> Continue with Google
                            </button>
                            <button className={styles.socialBtn}>
                                <span className={styles.fbIcon}>f</span> Continue with Facebook
                            </button>
                            <button className={styles.socialBtn}>
                                <span className={styles.emailIcon}>@</span> Continue with Email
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