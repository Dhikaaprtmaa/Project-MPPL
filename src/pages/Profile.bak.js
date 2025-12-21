import React from 'react';

export default function Profile() {
    return <div />;
}

    const avatarSrc = useMemo(() => {
        const url = user?.avatarUrl;
        if (!url) return '';
        if (typeof url === 'string' && url.startsWith('http')) return url;
        return `${API_BASE_URL}${url}`;
    }, [API_BASE_URL, user]);

    const totalStudyText = useMemo(() => {
        const minutes = Number(user?.totalStudyMinutes || 0);
        if (!Number.isFinite(minutes) || minutes <= 0) return '0 jam';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours <= 0) return `${mins} menit`;
        if (mins <= 0) return `${hours} jam`;
        return `${hours} jam ${mins} menit`;
    }, [user]);

    useEffect(() => {
        if (!notice) return;


    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className={styles.pageContainer}>
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>

                <div className={styles.rightNav}>
                    <div className={styles.searchBar}>
                        <input
                            type="text"
                            placeholder="Search ..........."
                            onClick={() => handleNavigation('/search')}
                            readOnly
                            style={{ cursor: 'pointer' }}
                        // src/pages/Profile.js
                        import React, { useEffect, useMemo, useState } from 'react';
                        import { useNavigate } from 'react-router-dom';
                        import styles from './profile.module.css';
                        import { useAuth } from '../context/AuthContext';
                        import studiaLogo from '../assets/logo.png';

                        const Profile = () => {
                            const { logout } = useAuth();
                            const navigate = useNavigate();

                            const [isSidebarOpen, setIsSidebarOpen] = useState(true);

                            const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
                            const [user, setUser] = useState(null);
                            const [loading, setLoading] = useState(true);
                            const [error, setError] = useState('');

                            const [uploading, setUploading] = useState(false);
                            const [notice, setNotice] = useState('');

                            const avatarSrc = useMemo(() => {
                                const url = user?.avatarUrl;
                                if (!url) return '';
                                if (typeof url === 'string' && url.startsWith('http')) return url;
                                return `${API_BASE_URL}${url}`;
                            }, [API_BASE_URL, user]);

                            const totalStudyText = useMemo(() => {
                                const minutes = Number(user?.totalStudyMinutes || 0);
                                if (!Number.isFinite(minutes) || minutes <= 0) return '0 jam';
                                const hours = Math.floor(minutes / 60);
                                const mins = minutes % 60;
                                if (hours <= 0) return `${mins} menit`;
                                if (mins <= 0) return `${hours} jam`;
                                return `${hours} jam ${mins} menit`;
                            }, [user]);

                            useEffect(() => {
                                if (!notice) return;
                                const id = setTimeout(() => setNotice(''), 4500);
                                return () => clearTimeout(id);
                            }, [notice]);

                            useEffect(() => {
                                const loadProfile = async () => {
                                    const token = localStorage.getItem('userToken');
                                    if (!token) {
                                        setError('Anda belum login.');
                                        setLoading(false);
                                        return;
                                    }

                                    try {
                                        const res = await fetch(`${API_BASE_URL}/me`, {
                                            headers: { Authorization: `Bearer ${token}` },
                                        });
                                        const data = await res.json().catch(() => ({}));

                                        if (res.status === 401) {
                                            logout();
                                            return;
                                        }

                                        if (!res.ok) throw new Error(data?.message || 'Gagal memuat profil');
                                        setUser(data.user);
                                        setError('');
                                    } catch (e) {
                                        console.error(e);
                                        setUser(null);
                                        setError('Gagal memuat profil. Pastikan backend sudah berjalan.');
                                    } finally {
                                        setLoading(false);
                                    }
                                };

                                loadProfile();
                            }, [API_BASE_URL, logout]);

                            const handleAvatarUpload = async (file) => {
                                if (!file) return;
                                const token = localStorage.getItem('userToken');
                                if (!token) {
                                    setError('Anda belum login.');
                                    return;
                                }

                                // src/pages/Profile.js
                                import React, { useEffect, useMemo, useState } from 'react';
                                import { useNavigate } from 'react-router-dom';
                                import styles from './profile.module.css';
                                import { useAuth } from '../context/AuthContext';
                                import studiaLogo from '../assets/logo.png';

                                const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';

                                function formatTotalStudy(minutesRaw) {
                                    const minutes = Number(minutesRaw || 0);
                                    if (!Number.isFinite(minutes) || minutes <= 0) return '0 jam';
                                    const hours = Math.floor(minutes / 60);
                                    const mins = minutes % 60;
                                    if (hours <= 0) return `${mins} menit`;
                                    if (mins <= 0) return `${hours} jam`;
                                    return `${hours} jam ${mins} menit`;
                                }

                                export default function Profile() {
                                    const { logout } = useAuth();
                                    const navigate = useNavigate();

                                    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

                                    const [user, setUser] = useState(null);
                                    const [loading, setLoading] = useState(true);
                                    const [error, setError] = useState('');

                                    const [uploading, setUploading] = useState(false);
                                    const [notice, setNotice] = useState('');

                                    const avatarSrc = useMemo(() => {
                                        const url = user?.avatarUrl;
                                        if (!url) return '';
                                        if (typeof url === 'string' && url.startsWith('http')) return url;
                                        return `${API_BASE_URL}${url}`;
                                    }, [user]);

                                    const totalStudyText = useMemo(() => formatTotalStudy(user?.totalStudyMinutes), [user]);

                                    useEffect(() => {
                                        if (!notice) return;
                                        const id = setTimeout(() => setNotice(''), 4500);
                                        return () => clearTimeout(id);
                                    }, [notice]);

                                    useEffect(() => {
                                        const loadProfile = async () => {
                                            const token = localStorage.getItem('userToken');
                                            if (!token) {
                                                setError('Anda belum login.');
                                                setLoading(false);
                                                return;
                                            }

                                            try {
                                                const res = await fetch(`${API_BASE_URL}/me`, {
                                                    headers: { Authorization: `Bearer ${token}` },
                                                });
                                                const data = await res.json().catch(() => ({}));

                                                if (res.status === 401) {
                                                    logout();
                                                    return;
                                                }

                                                if (!res.ok) throw new Error(data?.message || 'Gagal memuat profil');
                                                setUser(data.user);
                                                setError('');
                                            } catch (e) {
                                                console.error(e);
                                                setUser(null);
                                                setError('Gagal memuat profil. Pastikan backend sudah berjalan.');
                                            } finally {
                                                setLoading(false);
                                            }
                                        };

                                        loadProfile();
                                    }, [logout]);

                                    const handleAvatarUpload = async (file) => {
                                        if (!file) return;

                                        const token = localStorage.getItem('userToken');
                                        if (!token) {
                                            setError('Anda belum login.');
                                            return;
                                        }

                                        if (!file.type?.startsWith('image/')) {
                                            setNotice('File harus berupa gambar (PNG/JPG/WEBP/GIF).');
                                            return;
                                        }
                                        if (file.size > 3 * 1024 * 1024) {
                                            setNotice('Ukuran file terlalu besar (maks 3MB).');
                                            return;
                                        }

                                        setUploading(true);
                                        setNotice('');
                                        try {
                                            const form = new FormData();
                                            form.append('avatar', file);

                                            const res = await fetch(`${API_BASE_URL}/me/avatar`, {
                                                method: 'POST',
                                                headers: { Authorization: `Bearer ${token}` },
                                                body: form,
                                            });

                                            const data = await res.json().catch(() => ({}));

                                            if (res.status === 401) {
                                                logout();
                                                return;
                                            }

                                            if (!res.ok) {
                                                setNotice(data?.message || 'Gagal upload foto profil');
                                                return;
                                            }

                                            setUser((prev) => ({ ...(prev || {}), ...(data.user || {}) }));
                                            setNotice('Foto profil berhasil diupdate.');
                                        } catch (e) {
                                            console.error(e);
                                            setNotice('Gagal upload foto profil. Pastikan backend menyala.');
                                        } finally {
                                            setUploading(false);
                                        }
                                    };

                                    const toggleSidebar = () => setIsSidebarOpen((v) => !v);

                                    const handleNavigation = (path) => {
                                        navigate(path);
                                    };

                                    const handleLogout = () => {
                                        logout();
                                        navigate('/login');
                                    };

                                    return (
                                        <div className={styles.pageContainer}>
                                            <nav className={styles.navbar}>
                                                <div className={styles.leftNav}>
                                                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                                                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="3" y1="12" x2="21" y2="12"></line>
                                                            <line x1="3" y1="6" x2="21" y2="6"></line>
                                                            <line x1="3" y1="18" x2="21" y2="18"></line>
                                                        </svg>
                                                    </div>
                                                </div>

                                                <div className={styles.rightNav}>
                                                    <div className={styles.searchBar}>
                                                        <input
                                                            type="text"
                                                            placeholder="Search ..........."
                                                            onClick={() => handleNavigation('/search')}
                                                            readOnly
                                                            style={{ cursor: 'pointer' }}
                                                        />
                                                        <button className={styles.searchBtn} onClick={() => handleNavigation('/search')}>
                                                            🔍
                                                        </button>
                                                    </div>

                                                    <div className={styles.profileIcon} title="Profil Saya">
                                                        <div className={styles.avatarPlaceholder}>👤</div>
                                                    </div>
                                                </div>
                                            </nav>

                                            <div className={styles.contentWrapper}>
                                                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                                                    <nav className={styles.navMenu}>
                                                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}>
                                                            <span className={styles.icon}>🏠</span> Home
                                                        </div>

                                                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}>
                                                            <span className={styles.icon}>📅</span> Jadwal
                                                        </div>

                                                        <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}>
                                                            <span className={styles.icon}>📊</span> Statistik
                                                        </div>

                                                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}>
                                                            <span className={styles.icon}>💡</span> Tips Belajar
                                                        </div>
                                                    </nav>
                                                </aside>

                                                <main className={styles.mainContent}>
                                                    <div className={styles.profileWrapper}>
                                                        <div className={styles.glassCard}>
                                                            <div className={styles.avatarContainer}>
                                                                {avatarSrc ? (
                                                                    <img src={avatarSrc} alt="Foto Profil" className={styles.largeAvatar} />
                                                                ) : (
                                                                    <div className={styles.largeAvatar}>👤</div>
                                                                )}

                                                                <label className={styles.editIcon} title={uploading ? 'Sedang upload...' : 'Upload foto profil'}>
                                                                    ✎
                                                                    <input
                                                                        type="file"
                                                                        accept="image/png,image/jpeg,image/webp,image/gif"
                                                                        style={{ display: 'none' }}
                                                                        disabled={uploading}
                                                                        onChange={(e) => {
                                                                            const f = e.target.files?.[0];
                                                                            e.target.value = '';
                                                                            handleAvatarUpload(f);
                                                                        }}
                                                                    />
                                                                </label>
                                                            </div>

                                                            {loading ? (
                                                                <>
                                                                    <h1 className={styles.userName}>Memuat...</h1>
                                                                    <p className={styles.userEmail}> </p>
                                                                </>
                                                            ) : error ? (
                                                                <>
                                                                    <h1 className={styles.userName}>Profil</h1>
                                                                    <p className={styles.userEmail}>{error}</p>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <h1 className={styles.userName}>{user?.name}</h1>
                                                                    <p className={styles.userEmail}>{user?.email}</p>
                                                                    <p className={styles.userEmail} style={{ marginTop: 6 }}>
                                                                        Total Jam Belajar : {totalStudyText}
                                                                    </p>
                                                                </>
                                                            )}

                                                            {notice ? <div className={styles.notice}>{notice}</div> : null}

                                                            <div className={styles.divider}></div>

                                                            <button className={styles.logoutButton} onClick={handleLogout}>
                                                                LOGOUT
                                                            </button>
                                                        </div>
                                                    </div>
                                                </main>
                                            </div>
                                        </div>
                                    );
                                }
                                                                    setUploading(true);
                                                                    setNotice('');
                                                                    try {
                                                                        const form = new FormData();
                                                                        form.append('avatar', file);

                                                                        const res = await fetch(`${API_BASE_URL}/me/avatar`, {
                                                                            method: 'POST',
                                                                            headers: { Authorization: `Bearer ${token}` },
                                                                            body: form,
                                                                        });

                                                                        const data = await res.json().catch(() => ({}));

                                                                        if (res.status === 401) {
                                                                            logout();
                                                                            return;
                                                                        }

                                                                        if (!res.ok) {
                                                                            setNotice(data?.message || 'Gagal upload foto profil');
                                                                            return;
                                                                        }

                                                                        setUser((prev) => ({ ...(prev || {}), ...(data.user || {}) }));
                                                                        setNotice('Foto profil berhasil diupdate.');
                                                                    } catch (e) {
                                                                        console.error(e);
                                                                        setNotice('Gagal upload foto profil. Pastikan backend menyala.');
                                                                    } finally {
                                                                        setUploading(false);
                                                                    }
                                                                };

                                                                const toggleSidebar = () => setIsSidebarOpen((v) => !v);

                                                                const handleNavigation = (path) => {
                                                                    navigate(path);
                                                                };

                                                                const handleLogout = () => {
                                                                    logout();
                                                                    navigate('/login');
                                                                };

                                                                return (
                                                                    <div className={styles.pageContainer}>
                                                                        <nav className={styles.navbar}>
                                                                            <div className={styles.leftNav}>
                                                                                <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                                                                                <div className={styles.menuToggle} onClick={toggleSidebar}>
                                                                                    <svg
                                                                                        width="28"
                                                                                        height="28"
                                                                                        viewBox="0 0 24 24"
                                                                                        fill="none"
                                                                                        stroke="#333"
                                                                                        strokeWidth="2"
                                                                                        strokeLinecap="round"
                                                                                        strokeLinejoin="round"
                                                                                    >
                                                                                        <line x1="3" y1="12" x2="21" y2="12"></line>
                                                                                        <line x1="3" y1="6" x2="21" y2="6"></line>
                                                                                        <line x1="3" y1="18" x2="21" y2="18"></line>
                                                                                    </svg>
                                                                                </div>
                                                                            </div>

                                                                            <div className={styles.rightNav}>
                                                                                <div className={styles.searchBar}>
                                                                                    <input
                                                                                        type="text"
                                                                                        placeholder="Search ..........."
                                                                                        onClick={() => handleNavigation('/search')}
                                                                                        readOnly
                                                                                        style={{ cursor: 'pointer' }}
                                                                                    />
                                                                                    <button className={styles.searchBtn} onClick={() => handleNavigation('/search')}>
                                                                                        🔍
                                                                                    </button>
                                                                                </div>

                                                                                <div className={styles.profileIcon} title="Profil Saya">
                                                                                    <div className={styles.avatarPlaceholder}>👤</div>
                                                                                </div>
                                                                            </div>
                                                                        </nav>

                                                                        <div className={styles.contentWrapper}>
                                                                            <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                                                                                <nav className={styles.navMenu}>
                                                                                    <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}>
                                                                                        <span className={styles.icon}>🏠</span> Home
                                                                                    </div>

                                                                                    <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}>
                                                                                        <span className={styles.icon}>📅</span> Jadwal
                                                                                    </div>

                                                                                    <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}>
                                                                                        <span className={styles.icon}>📊</span> Statistik
                                                                                    </div>

                                                                                    <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}>
                                                                                        <span className={styles.icon}>💡</span> Tips Belajar
                                                                                    </div>
                                                                                </nav>
                                                                            </aside>

                                                                            <main className={styles.mainContent}>
                                                                                <div className={styles.profileWrapper}>
                                                                                    <div className={styles.glassCard}>
                                                                                        <div className={styles.avatarContainer}>
                                                                                            {avatarSrc ? (
                                                                                                <img src={avatarSrc} alt="Foto Profil" className={styles.largeAvatar} />
                                                                                            ) : (
                                                                                                <div className={styles.largeAvatar}>👤</div>
                                                                                            )}

                                                                                            <label className={styles.editIcon} title={uploading ? 'Sedang upload...' : 'Upload foto profil'}>
                                                                                                ✎
                                                                                                <input
                                                                                                    type="file"
                                                                                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                                                                                    style={{ display: 'none' }}
                                                                                                    disabled={uploading}
                                                                                                    onChange={(e) => {
                                                                                                        const f = e.target.files?.[0];
                                                                                                        e.target.value = '';
                                                                                                        handleAvatarUpload(f);
                                                                                                    }}
                                                                                                />
                                                                                            </label>
                                                                                        </div>

                                                                                        {loading ? (
                                                                                            <>
                                                                                                <h1 className={styles.userName}>Memuat...</h1>
                                                                                                <p className={styles.userEmail}> </p>
                                                                                            </>
                                                                                        ) : error ? (
                                                                                            <>
                                                                                                <h1 className={styles.userName}>Profil</h1>
                                                                                                <p className={styles.userEmail}>{error}</p>
                                                                                            </>
                                                                                        ) : (
                                                                                            <>
                                                                                                <h1 className={styles.userName}>{user?.name}</h1>
                                                                                                <p className={styles.userEmail}>{user?.email}</p>
                                                                                                <p className={styles.userEmail} style={{ marginTop: 6 }}>
                                                                                                    Total Jam Belajar : {totalStudyText}
                                                                                                </p>
                                                                                            </>
                                                                                        )}

                                                                                        {notice ? <div className={styles.notice}>{notice}</div> : null}

                                                                                        <div className={styles.divider}></div>

                                                                                        <button className={styles.logoutButton} onClick={handleLogout}>
                                                                                            LOGOUT
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </main>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            }
                                    <div className={styles.largeAvatar}>👤</div>
                                )}
                                <label className={styles.editIcon} title="Upload foto profil">
                                    ✎
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/gif"
                                        style={{ display: 'none' }}
                                        disabled={uploading}
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            // reset input so picking same file again triggers change
                                            e.target.value = '';
                                            handleAvatarUpload(f);
                                        }}
                                    />
                                </label>
            }
        };

        loadProfile();
    }, [API_BASE_URL, logout]);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    const handleLogout = () => {
        // Logika logout dari context, lalu redirect ke login
        logout();
                                    <p className={styles.userEmail} style={{ marginTop: 6 }}>
                                        Total Jam Belajar : {totalStudyText}
                                    </p>
        navigate('/login');
    };

    return (
        <div className={styles.pageContainer}>
            
            {/* --- TOP NAVBAR --- */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line>
                            <line x1="3" y1="6" x2="21" y2="6"></line>
                            <line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>

                <div className={styles.rightNav}>
                    {/* Search Bar PERBAIKAN: Menambahkan fungsi navigasi ke /search */}
                    <div className={styles.searchBar}>
                        <input 
                            type="text" 
                            placeholder="Search ..........." 
                            onClick={() => handleNavigation('/search')}
                            readOnly 
                            style={{ cursor: 'pointer' }}
                        />
                        <button 
                            className={styles.searchBtn}
                            onClick={() => handleNavigation('/search')}
                        >
                            🔍
                        </button>
                    </div>
                    
                    {/* Ikon Profil (Halaman saat ini) */}
                    <div className={styles.profileIcon} title="Profil Saya">
                        <div className={styles.avatarPlaceholder}>👤</div>
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT BAWAH --- */}
            <div className={styles.contentWrapper}>
                
                {/* --- SIDEBAR --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/dashboard')}
                        >
                            <span className={styles.icon}>🏠</span> Home
                        </div>
                        
                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/jadwal')}
                        >
                            <span className={styles.icon}>📅</span> Jadwal
                        </div>

                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/statistik')}
                        >
                            <span className={styles.icon}>📊</span> Statistik
                        </div>

                        <div 
                            className={styles.navItem}
                            onClick={() => handleNavigation('/tipsbelajar')}
                        >
                            <span className={styles.icon}>💡</span> Tips Belajar
                        </div>
                    </nav>
                </aside>

                {/* --- KONTEN UTAMA --- */}
                <main className={styles.mainContent}>
                    
                    <div className={styles.profileWrapper}>
                        <div className={styles.glassCard}>
                            {/* Avatar */}
                            <div className={styles.avatarContainer}>
                                <div className={styles.largeAvatar}>👤</div>
                                <div className={styles.editIcon}>✎</div>
                            </div>

                            {/* Info User */}
                            {loading ? (
                                <>
                                    <h1 className={styles.userName}>Memuat...</h1>
                                    <p className={styles.userEmail}> </p>
                                </>
                            ) : error ? (
                                <>
                                    <h1 className={styles.userName}>Profil</h1>
                                    <p className={styles.userEmail}>{error}</p>
                                </>
                            ) : (
                                <>
                                    <h1 className={styles.userName}>{user?.name}</h1>
                                    <p className={styles.userEmail}>{user?.email}</p>
                                </>
                            )}

                            <div className={styles.divider}></div>

                            {/* Tombol Logout */}
                            <button className={styles.logoutButton} onClick={handleLogout}>
                                LOGOUT
                            </button>
                        </div>
                    </div>

                </main>
            </div>
        </div>
    );
};

export default Profile;