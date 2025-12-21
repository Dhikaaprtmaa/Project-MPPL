// src/pages/Jadwal.js
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './jadwal.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
// Import Logo
import studiaLogo from '../assets/logo.png'; 

const Jadwal = () => {
    const navigate = useNavigate();
    // Default Sidebar TERBUKA (true)
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination
    const PAGE_SIZE = 3;
    const [page, setPage] = useState(1);

    // Sorting dan urutan user (drag)
    const SORT_MODE_KEY = 'scheduleSortMode';
    const ORDER_KEY = 'scheduleOrder';
    const [sortMode, setSortMode] = useState(() => {
        try {
            return localStorage.getItem(SORT_MODE_KEY) || 'user';
        } catch (e) {
            return 'user';
        }
    });
    const [userOrder, setUserOrder] = useState(() => {
        try {
            const raw = localStorage.getItem(ORDER_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    });
    const [draggingId, setDraggingId] = useState(null);

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ subject: '', day: 'Senin', startTime: '', endTime: '' });

    const dayOrder = {
        Senin: 1,
        Selasa: 2,
        Rabu: 3,
        Kamis: 4,
        Jumat: 5,
        Sabtu: 6,
        Minggu: 7,
    };

    const dayColor = {
        Senin: '#2563eb',
        Selasa: '#7c3aed',
        Rabu: '#059669',
        Kamis: '#f59e0b',
        Jumat: '#ef4444',
        Sabtu: '#0ea5e9',
        Minggu: '#8b5cf6',
    };

    const canReorder = sortMode === 'user' && !editingId;

    const persistSortMode = useCallback((next) => {
        setSortMode(next);
        try {
            localStorage.setItem(SORT_MODE_KEY, next);
        } catch (e) {
            // ignore
        }
    }, []);

    const persistOrder = useCallback((nextOrder) => {
        setUserOrder(nextOrder);
        try {
            localStorage.setItem(ORDER_KEY, JSON.stringify(nextOrder));
        } catch (e) {
            // ignore
        }
    }, []);

    const reorderByIds = (items, orderIds) => {
        if (!Array.isArray(items) || items.length === 0) return [];
        const map = new Map(items.map((it) => [it.id, it]));
        const ordered = [];
        (orderIds || []).forEach((id) => {
            if (map.has(id)) {
                ordered.push(map.get(id));
                map.delete(id);
            }
        });
        // Tambahkan item baru yang belum ada di order
        map.forEach((it) => ordered.push(it));
        return ordered;
    };

    const sortedSchedules = useMemo(() => {
        if (!Array.isArray(schedules)) return [];
        if (sortMode === 'day') {
            return [...schedules].sort((a, b) => {
                const da = dayOrder[a.day] ?? 99;
                const db = dayOrder[b.day] ?? 99;
                if (da !== db) return da - db;
                return String(a.startTime || '').localeCompare(String(b.startTime || ''));
            });
        }
        return reorderByIds(schedules, userOrder);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [schedules, sortMode, userOrder]);

    const totalPages = useMemo(() => {
        const count = Array.isArray(sortedSchedules) ? sortedSchedules.length : 0;
        return Math.max(1, Math.ceil(count / PAGE_SIZE));
    }, [sortedSchedules]);

    useEffect(() => {
        setPage((p) => Math.min(Math.max(1, p), totalPages));
    }, [totalPages]);

    const pagedSchedules = useMemo(() => {
        if (!Array.isArray(sortedSchedules)) return [];
        const start = (page - 1) * PAGE_SIZE;
        return sortedSchedules.slice(start, start + PAGE_SIZE);
    }, [sortedSchedules, page]);

    const handleDelete = async (id) => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            alert('Anda belum login.');
            navigate('/login');
            return;
        }

        const ok = window.confirm('Hapus jadwal ini?');
        if (!ok) return;

        try {
            const res = await fetch(`${API_BASE_URL}/schedules/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.message || 'Gagal menghapus jadwal');
            }

            setSchedules((prev) => prev.filter((s) => s.id !== id));
        } catch (err) {
            console.error(err);
            alert('Gagal menghapus jadwal. Pastikan backend menyala dan token valid.');
        }
    };

    useEffect(() => {
        const loadSchedules = async () => {
            const token = localStorage.getItem('userToken');
            if (!token) {
                setSchedules([]);
                setLoading(false);
                return;
            }

            try {
                const res = await fetch(`${API_BASE_URL}/schedules`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data?.message || 'Gagal memuat jadwal');
                setSchedules(data.schedules || []);

                // seed default user order jika belum ada
                try {
                    if (!Array.isArray(userOrder) || userOrder.length === 0) {
                        const ids = (data.schedules || []).map((s) => s.id);
                        persistOrder(ids);
                    }
                } catch (e) {
                    // ignore
                }
            } catch (err) {
                console.error(err);
                setSchedules([]);
            } finally {
                setLoading(false);
            }
        };

        loadSchedules();
    }, [API_BASE_URL, persistOrder, userOrder]);

    const startEdit = (item) => {
        setEditingId(item.id);
        setEditForm({
            subject: item.subject || '',
            day: item.day || 'Senin',
            startTime: item.startTime || '',
            endTime: item.endTime || '',
        });
    };

    const cancelEdit = () => {
        setEditingId(null);
    };

    const handleDragStart = (id) => {
        if (!canReorder) return;
        setDraggingId(id);
    };

    const handleDragOver = (e) => {
        if (!canReorder) return;
        e.preventDefault();
    };

    const handleDrop = (targetId) => {
        if (!canReorder) return;
        if (!draggingId || draggingId === targetId) return;

        const base = reorderByIds(schedules, userOrder);
        const fromIndex = base.findIndex((x) => x.id === draggingId);
        const toIndex = base.findIndex((x) => x.id === targetId);
        if (fromIndex < 0 || toIndex < 0) return;

        const next = [...base];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        persistOrder(next.map((x) => x.id));
        setDraggingId(null);
    };

    const handleDragEnd = () => setDraggingId(null);

    const saveEdit = async () => {
        const token = localStorage.getItem('userToken');
        if (!token) {
            alert('Anda belum login.');
            navigate('/login');
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/schedules/${editingId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(editForm),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.message || 'Gagal update jadwal');

            setSchedules((prev) => prev.map((s) => (s.id === editingId ? data.schedule : s)));
            setEditingId(null);
        } catch (err) {
            console.error(err);
            alert('Gagal update jadwal. Pastikan backend menyala dan token valid.');
        }
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    return (
        <div className={styles.jadwalPage}>
            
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
                    
                    <div 
                        className={styles.profileIcon} 
                        onClick={() => handleNavigation('/profile')}
                        title="Lihat Profil"
                    >
                        <NavbarAvatar className={styles.avatarPlaceholder} apiBaseUrl={API_BASE_URL} />
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT BAWAH (Sidebar + Main Content) --- */}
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
                        
                        {/* Item Jadwal (Aktif) */}
                        <div 
                            className={`${styles.navItem} ${styles.active}`}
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
                    
                    <div className={styles.headerRow}>
                        <h1 className={styles.pageTitle}>Jadwal Minggu Ini</h1>
                        <Link to="/tambahjadwal" className={styles.addButton}>
                            + Tambah Jadwal
                        </Link>
                    </div>

                    <div className={styles.toolsRow}>
                        <div className={styles.sortBox}>
                            <label className={styles.sortLabel}>Urutkan:</label>
                            <select
                                className={styles.sortSelect}
                                value={sortMode}
                                onChange={(e) => persistSortMode(e.target.value)}
                            >
                                <option value="user">Sort By User Preference</option>
                                <option value="day">Sort By Day</option>
                            </select>
                        </div>
                        {sortMode === 'day' ? (
                            <div className={styles.sortHint}>
                                Mode Sort By Day aktif — pengurutan manual dinonaktifkan.
                            </div>
                        ) : null}
                    </div>

                    <div className={styles.scheduleList}>
                        {loading ? (
                            <div className={styles.scheduleItem}>
                                <div className={styles.info}>
                                    <p className={styles.subject}>Memuat jadwal...</p>
                                </div>
                            </div>
                        ) : schedules.length === 0 ? (
                            <div className={styles.scheduleItem}>
                                <div className={styles.info}>
                                    <p className={styles.subject}>Belum ada jadwal. Klik “+ Tambah Jadwal”.</p>
                                </div>
                            </div>
                        ) : (
                            pagedSchedules.map((item) => (
                                <div
                                    key={item.id}
                                    className={styles.scheduleItem}
                                    draggable={canReorder}
                                    onDragStart={() => handleDragStart(item.id)}
                                    onDragOver={handleDragOver}
                                    onDrop={() => handleDrop(item.id)}
                                    onDragEnd={handleDragEnd}
                                    style={
                                        draggingId === item.id
                                            ? { opacity: 0.6 }
                                            : undefined
                                    }
                                >
                                    <div className={styles.info}>
                                        <div className={styles.leftRow}>
                                            <button
                                                className={styles.dragHandle}
                                                title={canReorder ? 'Drag untuk pindah urutan' : 'Tidak bisa memindahkan urutan pada mode Sort By Day'}
                                                disabled={!canReorder}
                                            >
                                                ⠿
                                            </button>
                                        {editingId === item.id ? (
                                            <div>
                                                <input
                                                    value={editForm.subject}
                                                    onChange={(e) => setEditForm((p) => ({ ...p, subject: e.target.value }))}
                                                    style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd' }}
                                                    placeholder="Mata kuliah"
                                                />
                                                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                                                    <select
                                                        value={editForm.day}
                                                        onChange={(e) => setEditForm((p) => ({ ...p, day: e.target.value }))}
                                                        style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd' }}
                                                    >
                                                        <option>Senin</option>
                                                        <option>Selasa</option>
                                                        <option>Rabu</option>
                                                        <option>Kamis</option>
                                                        <option>Jumat</option>
                                                        <option>Sabtu</option>
                                                        <option>Minggu</option>
                                                    </select>
                                                    <input
                                                        type="time"
                                                        value={editForm.startTime}
                                                        onChange={(e) => setEditForm((p) => ({ ...p, startTime: e.target.value }))}
                                                        style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd' }}
                                                    />
                                                    <input
                                                        type="time"
                                                        value={editForm.endTime}
                                                        onChange={(e) => setEditForm((p) => ({ ...p, endTime: e.target.value }))}
                                                        style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #ddd' }}
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <p className={styles.subject}>{item.subject}</p>
                                                <p
                                                    className={styles.dayText}
                                                    style={{ color: dayColor[item.day] || '#64748b' }}
                                                >
                                                    {item.day}
                                                </p>
                                            </>
                                        )}
                                        </div>
                                    </div>
                                    <div className={styles.meta}>
                                        <span className={styles.time}>{item.startTime} - {item.endTime}</span>
                                        <div className={styles.actions}>
                                            {editingId === item.id ? (
                                                <>
                                                    <button className={styles.iconBtn} onClick={saveEdit} title="Simpan">💾</button>
                                                    <button className={styles.iconBtn} onClick={cancelEdit} title="Batal">✖</button>
                                                </>
                                            ) : (
                                                <>
                                                    <button className={styles.iconBtn} onClick={() => startEdit(item)} title="Edit">✎</button>
                                                    <button className={styles.iconBtn} onClick={() => handleDelete(item.id)} title="Hapus">🗑️</button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {(!loading && totalPages > 1) ? (
                        <div className={styles.paginationWrap}>
                            <div className={styles.pagination}>
                                <button
                                    type="button"
                                    className={styles.paginationBtn}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                >
                                    Prev
                                </button>
                                <span className={styles.paginationLabel}>
                                    {page} / {totalPages}
                                </span>
                                <button
                                    type="button"
                                    className={styles.paginationBtn}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    ) : null}

                </main>
            </div>
        </div>
    );
};

export default Jadwal;