// src/pages/Pandoromo.js
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import styles from './pandoromo.module.css';
import NavbarAvatar from '../components/NavbarAvatar';
// Import Logo
import studiaLogo from '../assets/logo.png'; 
import { stopAllPomodoroTimersInStorage } from '../utils/pomodoroTimerCleanup';

// Default durasi (fallback jika session belum dipilih)
const DEFAULT_POMODORO_MINUTES = 25;
const DEFAULT_BREAK_MINUTES = 5;

const Pandoromo = () => {
    const { courseId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();

    const requestedSessionId = useMemo(() => {
        try {
            const sp = new URLSearchParams(location.search);
            const sid = sp.get('sessionId');
            return sid ? Number(sid) : null;
        } catch (e) {
            return null;
        }
    }, [location.search]);

    const requestedSessionAppliedRef = useRef(false);
    const [sessionSwitchNotice, setSessionSwitchNotice] = useState('');

    // Notifikasi inline untuk pergantian fase (fokus <-> istirahat)
    const [phaseNotice, setPhaseNotice] = useState('');
    const phaseNoticeTimerRef = useRef(null);
    const showPhaseNotice = useCallback((msg) => {
        setPhaseNotice(msg);
        if (phaseNoticeTimerRef.current) clearTimeout(phaseNoticeTimerRef.current);
        phaseNoticeTimerRef.current = setTimeout(() => setPhaseNotice(''), 4500);
    }, []);

    useEffect(() => {
        return () => {
            if (phaseNoticeTimerRef.current) clearTimeout(phaseNoticeTimerRef.current);
        };
    }, [showPhaseNotice]);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:4000';
    const token = useMemo(() => localStorage.getItem('userToken'), []);
    
    // --- SETUP LAYOUT & SIDEBAR (Sama seperti page lain) ---
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
    const handleNavigation = (path) => navigate(path);

    // --- DATA SESSION + TASKS (Backend) ---
    const [sessions, setSessions] = useState([]);
    const [activeSessionId, setActiveSessionId] = useState(null);

    // --- INLINE FORMS (tanpa modal/prompt) ---
    const [isAddingSession, setIsAddingSession] = useState(false);
    const [newSessionTitle, setNewSessionTitle] = useState('');
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTaskTitle, setNewTaskTitle] = useState('');

    const [editingTaskId, setEditingTaskId] = useState(null);
    const [editingTaskTitle, setEditingTaskTitle] = useState('');
    const activeSession = useMemo(
        () => sessions.find((s) => s.id === activeSessionId) || null,
        [sessions, activeSessionId]
    );

    const tasks = useMemo(() => activeSession?.tasks || [], [activeSession]);
    const tasksDoneCount = useMemo(() => tasks.filter((t) => t.isDone).length, [tasks]);

    const [spentTodayMinutes, setSpentTodayMinutes] = useState(0);
    const spentSyncRef = useRef({
        lastTickAt: null, // epoch ms
        carriedSeconds: 0,
    });
    const spentBatchRef = useRef({ pendingMinutes: 0, flushing: false });

    // --- LOGIKA TIMER (persist + background) ---
    const focusSeconds = ((activeSession?.focusMinutes ?? DEFAULT_POMODORO_MINUTES) * 60);
    const breakSeconds = ((activeSession?.breakMinutes ?? DEFAULT_BREAK_MINUTES) * 60);
    const getTimerKey = useCallback((sessionId) => `pomodoroTimer:${sessionId}`, []);

    // Timer state disimpan sebagai timestamp endAt agar tetap berjalan walau pindah page
    const [time, setTime] = useState(focusSeconds);
    const [isRunning, setIsRunning] = useState(false);
    const [isBreak, setIsBreak] = useState(false);
    const [endAt, setEndAt] = useState(null); // epoch ms

    const tickRef = useRef(null);

    const clearTick = useCallback(() => {
        if (tickRef.current) clearInterval(tickRef.current);
        tickRef.current = null;
    }, []);

    const persistTimerState = useCallback((next) => {
        if (!activeSessionId) return;
        try {
            localStorage.setItem(getTimerKey(activeSessionId), JSON.stringify({
                sessionId: activeSessionId,
                isRunning: !!next.isRunning,
                isBreak: !!next.isBreak,
                endAt: next.endAt ?? null,
                remainingSeconds: next.remainingSeconds ?? null,
                updatedAt: Date.now(),
            }));
        } catch (e) {
            // ignore
        }
    }, [activeSessionId, getTimerKey]);

    const getSpentKey = useCallback((sessionId) => `pomodoroSpentRT:${sessionId}`, []);
    const persistSpentRT = useCallback((sessionId, payload) => {
        if (!sessionId) return;
        try {
            localStorage.setItem(getSpentKey(sessionId), JSON.stringify({
                ...payload,
                updatedAt: Date.now(),
            }));
        } catch (e) {
            // ignore
        }
    }, [getSpentKey]);

    const restoreSpentRT = useCallback((sessionId) => {
        if (!sessionId) return;
        try {
            const raw = localStorage.getItem(getSpentKey(sessionId));
            if (!raw) return;
            const saved = JSON.parse(raw);
            spentSyncRef.current = {
                lastTickAt: typeof saved.lastTickAt === 'number' ? saved.lastTickAt : null,
                carriedSeconds: typeof saved.carriedSeconds === 'number' ? saved.carriedSeconds : 0,
            };
        } catch (e) {
            // ignore
        }
    }, [getSpentKey]);
    
    const formatTime = useCallback((totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, []);

    // Cross-page notice (muncul sekali di halaman pertama setelah user meninggalkan Pomodoro)
    const POMODORO_NOTICE_KEY = 'pomodoroNoticePending';
    const POMODORO_NOTICE_SESSION_KEY = 'pomodoroNoticeSessionId';

    // --- API helpers ---
    const authHeaders = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

    const loadSpentToday = useCallback(async () => {
        if (!token) return;
        const res = await fetch(`${API_BASE_URL}/pomodoro/spent-today`, { headers: authHeaders });
        const data = await res.json().catch(() => ({}));
        if (res.ok) setSpentTodayMinutes(data.minutes || 0);
    }, [API_BASE_URL, authHeaders, token]);

    const completeFocus = useCallback(async (minutes) => {
        if (!token || !activeSessionId) return;
        try {
            await fetch(`${API_BASE_URL}/pomodoro/sessions/${activeSessionId}/complete-focus`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ minutes }),
            });
            await loadSpentToday();
        } catch (e) {
            console.error(e);
        }
    }, [API_BASE_URL, activeSessionId, loadSpentToday, token]);

    const flushSpentMinutes = useCallback(async () => {
        if (!token || !activeSessionId) return;
        if (spentBatchRef.current.flushing) return;
        if (spentBatchRef.current.pendingMinutes <= 0) return;

        const minutesToSend = spentBatchRef.current.pendingMinutes;
        spentBatchRef.current.flushing = true;

        try {
            // re-use endpoint yang sudah ada
            await fetch(`${API_BASE_URL}/pomodoro/sessions/${activeSessionId}/complete-focus`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ minutes: minutesToSend }),
            });
            spentBatchRef.current.pendingMinutes = 0;
        } catch (e) {
            // keep pending, try later
            console.error(e);
        } finally {
            spentBatchRef.current.flushing = false;
        }
    }, [API_BASE_URL, activeSessionId, token]);

    const getBaseSeconds = useCallback((breakMode) => (breakMode ? breakSeconds : focusSeconds), [breakSeconds, focusSeconds]);

    const startTimer = useCallback((opts = {}) => {
        const nextIsBreak = typeof opts.isBreak === 'boolean' ? opts.isBreak : isBreak;
        const remainingSeconds = typeof opts.remainingSeconds === 'number' ? opts.remainingSeconds : time;
        const clampRemaining = Math.max(0, Math.floor(remainingSeconds));
        const nextEndAt = Date.now() + (clampRemaining * 1000);
        setIsRunning(true);
        setIsBreak(nextIsBreak);
        setEndAt(nextEndAt);
        setTime(clampRemaining);
        persistTimerState({ isRunning: true, isBreak: nextIsBreak, endAt: nextEndAt, remainingSeconds: clampRemaining });

        // set notice flag for first page user visits after leaving Pomodoro
        try {
            localStorage.setItem(POMODORO_NOTICE_KEY, '1');
            localStorage.setItem(POMODORO_NOTICE_SESSION_KEY, String(activeSessionId));
        } catch (e) {
            // ignore
        }
    }, [POMODORO_NOTICE_KEY, POMODORO_NOTICE_SESSION_KEY, activeSessionId, isBreak, persistTimerState, time]);

    const stopTimer = useCallback(() => {
        setIsRunning(false);
        setEndAt(null);
        persistTimerState({ isRunning: false, isBreak, endAt: null, remainingSeconds: time });
        clearTick();

        // stop clears pending notice
        try {
            localStorage.removeItem(POMODORO_NOTICE_KEY);
            localStorage.removeItem(POMODORO_NOTICE_SESSION_KEY);
        } catch (e) {
            // ignore
        }
    }, [clearTick, isBreak, persistTimerState, time]);

    // Notifikasi sederhana saat user pindah tab/page
    useEffect(() => {
        const onVisibilityChange = async () => {
            if (document.visibilityState !== 'hidden') return;
            if (!isRunning) return;

            // Web Notification (opsional) - tidak pakai modal/popup
            try {
                if (!('Notification' in window)) return;
                if (Notification.permission === 'default') {
                    // requestPermission dapat memunculkan prompt browser bawaan.
                    // Karena requirement hanya melarang modal pop-up untuk CRUD,
                    // ini opsional dan hanya dipanggil saat user meninggalkan halaman.
                    await Notification.requestPermission();
                }
                if (Notification.permission === 'granted') {
                    new Notification('Studia — Timer masih berjalan', {
                        body: `${isBreak ? 'Mode Istirahat' : 'Mode Fokus'} · sisa ${formatTime(time)}`,
                        silent: true,
                    });
                }
            } catch (e) {
                // ignore
            }
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        return () => document.removeEventListener('visibilitychange', onVisibilityChange);
    }, [formatTime, isBreak, isRunning, showPhaseNotice, time]);

    const accrueSpentFromElapsedSeconds = useCallback((elapsedSeconds) => {
        if (!activeSessionId) return;
        if (!isRunning || isBreak) return;
        if (elapsedSeconds <= 0) return;

        spentSyncRef.current.carriedSeconds += elapsedSeconds;
        const addMinutes = Math.floor(spentSyncRef.current.carriedSeconds / 60);
        if (addMinutes > 0) {
            spentSyncRef.current.carriedSeconds = spentSyncRef.current.carriedSeconds % 60;
            setSpentTodayMinutes((prev) => prev + addMinutes);
            spentBatchRef.current.pendingMinutes += addMinutes;
            flushSpentMinutes();
        }

        persistSpentRT(activeSessionId, spentSyncRef.current);
    }, [activeSessionId, flushSpentMinutes, isBreak, isRunning, persistSpentRT]);

    // Tick berbasis endAt, jadi tetap akurat walau browser throttling
    useEffect(() => {
        clearTick();
        if (!isRunning || !endAt) return;

        const tick = () => {
            const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));

            // spent realtime: hitung elapsed berdasarkan waktu nyata
            const now = Date.now();
            if (isBreak || !isRunning) {
                spentSyncRef.current.lastTickAt = null;
            } else {
                if (spentSyncRef.current.lastTickAt == null) {
                    spentSyncRef.current.lastTickAt = now;
                } else {
                    const elapsedSeconds = Math.max(0, Math.floor((now - spentSyncRef.current.lastTickAt) / 1000));
                    spentSyncRef.current.lastTickAt = now;
                    accrueSpentFromElapsedSeconds(elapsedSeconds);
                }
            }

            setTime(remaining);
            if (remaining <= 0) {
                clearTick();
                setIsRunning(false);
                setEndAt(null);

                // Phase selesai
                if (!isBreak) {
                    // Fokus selesai -> catat 1 blok fokus ke backend
                    completeFocus(activeSession?.focusMinutes ?? DEFAULT_POMODORO_MINUTES);

                    showPhaseNotice(`Waktu belajar selesai! Saatnya istirahat ${activeSession?.breakMinutes ?? DEFAULT_BREAK_MINUTES} menit.`);
                    // Lanjut break otomatis
                    const nextRemaining = getBaseSeconds(true);
                    startTimer({ isBreak: true, remainingSeconds: nextRemaining });
                } else {
                    showPhaseNotice('Waktu istirahat selesai! Kembali belajar.');
                    // Setelah break selesai, set ke fokus tapi tidak auto start (konsisten dengan sebelumnya)
                    const nextRemaining = getBaseSeconds(false);
                    setIsBreak(false);
                    setTime(nextRemaining);
                    persistTimerState({ isRunning: false, isBreak: false, endAt: null, remainingSeconds: nextRemaining });
                }
            } else {
                // persist ringan tiap tick supaya kalau crash, tetap ada sisa terbaru
                persistTimerState({ isRunning: true, isBreak, endAt, remainingSeconds: remaining });
            }
        };

        tick();
        tickRef.current = setInterval(tick, 1000);
        return () => clearTick();
    }, [
        activeSession,
        accrueSpentFromElapsedSeconds,
        clearTick,
        completeFocus,
        endAt,
        getBaseSeconds,
        isBreak,
        isRunning,
        persistTimerState,
        showPhaseNotice,
        startTimer,
    ]);

    const handleStartStop = () => {
        if (!activeSessionId) {
            showPhaseNotice('Buat / pilih sesi Pomodoro dulu.');
            return;
        }
        if (isRunning) {
            stopTimer();
        } else {
            startTimer({ isBreak, remainingSeconds: time });
        }
    };

    const handleReset = () => {
        stopTimer();
        setIsBreak(false);
        setTime(focusSeconds);
        persistTimerState({ isRunning: false, isBreak: false, endAt: null, remainingSeconds: focusSeconds });

        try {
            localStorage.removeItem('pomodoroNoticePending');
            localStorage.removeItem('pomodoroNoticeSessionId');
        } catch (e) {
            // ignore
        }
    };

    const loadSessions = useCallback(async () => {
        if (!token) {
            stopAllPomodoroTimersInStorage();
            navigate('/login');
            return;
        }
        const res = await fetch(`${API_BASE_URL}/pomodoro/sessions`, { headers: authHeaders });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || 'Gagal memuat sesi');
        setSessions(data.sessions || []);
        // auto-select:
        // 1) jika URL mengandung sessionId, prefer itu
        // 2) kalau tidak ada, pilih sesi terbaru
        const desiredId = requestedSessionId;
        if (!requestedSessionAppliedRef.current && desiredId && (data.sessions || []).some((s) => s.id === desiredId)) {
            requestedSessionAppliedRef.current = true;
            setActiveSessionId(desiredId);
        } else if (activeSessionId && !(data.sessions || []).some((s) => s.id === activeSessionId) && (data.sessions || []).length > 0) {
            // active session was deleted or unavailable
            setActiveSessionId(data.sessions[0].id);
        } else if (!activeSessionId && !requestedSessionId && (data.sessions || []).length > 0) {
            // hanya auto-select default kalau tidak ada request dari Dashboard
            setActiveSessionId(data.sessions[0].id);
        }
    }, [API_BASE_URL, authHeaders, token, navigate, activeSessionId, requestedSessionId]);

    // Jika URL query berubah (user datang dari Dashboard), apply sekali
    useEffect(() => {
        if (!requestedSessionId) return;
        requestedSessionAppliedRef.current = false;

        // Jika sessions sudah ada di state, apply langsung biar tidak ketimpa auto-select
        if (sessions.length > 0 && sessions.some((s) => s.id === requestedSessionId)) {
            requestedSessionAppliedRef.current = true;
            setActiveSessionId(requestedSessionId);
        }
    }, [requestedSessionId, sessions]);

    const handleSelectSession = (nextId) => {
        setSessionSwitchNotice('');
        // close inline forms when switching
        setIsAddingSession(false);
        setIsAddingTask(false);
        cancelEditTask();

        // block switching while running
        if (isRunning) {
            setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
            return;
        }

        // allow clearing selection only when not running
        if (!nextId) {
            setActiveSessionId(null);
            navigate('/pandoromo', { replace: true });
            return;
        }

        if (!sessions.some((s) => s.id === nextId)) {
            setSessionSwitchNotice('Sesi tidak ditemukan. Silakan refresh halaman.');
            return;
        }

        setActiveSessionId(nextId);
        navigate(`/pandoromo?sessionId=${nextId}`, { replace: true });
    };

    useEffect(() => {
        loadSessions().catch((e) => console.error(e));
        loadSpentToday().catch((e) => console.error(e));
    }, [loadSessions, loadSpentToday]);

    // When active session changes, restore from persisted state (if any)
    useEffect(() => {
        clearTick();
        setIsRunning(false);
        setEndAt(null);
        setIsBreak(false);

        if (!activeSessionId) {
            setTime(focusSeconds);
            return;
        }

        // spent today bisa bertambah setelah sesi fokus selesai; refresh saat ganti sesi juga
        loadSpentToday().catch((e) => console.error(e));

        // restore timer
        try {
            const raw = localStorage.getItem(getTimerKey(activeSessionId));
            if (!raw) {
                setTime(focusSeconds);
                return;
            }
            const saved = JSON.parse(raw);

            const savedIsBreak = !!saved.isBreak;
            const baseSeconds = getBaseSeconds(savedIsBreak);
            const savedIsRunning = !!saved.isRunning;
            const savedEndAt = typeof saved.endAt === 'number' ? saved.endAt : null;
            const savedRemaining = typeof saved.remainingSeconds === 'number' ? saved.remainingSeconds : baseSeconds;

            setIsBreak(savedIsBreak);

            if (savedIsRunning && savedEndAt) {
                const remaining = Math.max(0, Math.ceil((savedEndAt - Date.now()) / 1000));
                if (remaining <= 0) {
                    // sudah selesai saat user tidak di halaman -> set ke state selesai
                    setIsRunning(false);
                    setEndAt(null);
                    setTime(0);
                } else {
                    setIsRunning(true);
                    setEndAt(savedEndAt);
                    setTime(remaining);
                }
            } else {
                setIsRunning(false);
                setEndAt(null);
                setTime(Math.min(baseSeconds, Math.max(0, Math.floor(savedRemaining))));
            }
        } catch (e) {
            setTime(focusSeconds);
        }
    }, [activeSessionId, clearTick, focusSeconds, getBaseSeconds, getTimerKey, loadSpentToday]);

    // restore spent realtime accumulator when switching sessions
    useEffect(() => {
        if (!activeSessionId) return;
        restoreSpentRT(activeSessionId);
    }, [activeSessionId, restoreSpentRT]);

    // (spent realtime sekarang di-handle di tick loop timer agar pasti jalan tiap detik)

    // best-effort flush on unmount / page close
    useEffect(() => {
        const onBeforeUnload = () => {
            // attempt async flush (may be cancelled by browser)
            flushSpentMinutes();
            // also stop persisted timer so it doesn't continue after closing the tab
            stopAllPomodoroTimersInStorage();
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [flushSpentMinutes]);

    const createSession = async (title) => {
        const trimmed = String(title || '').trim();
        if (!trimmed) return;

        // Safety: jangan buat sesi baru ketika timer masih berjalan
        if (isRunning) {
            setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
            return;
        }

        const res = await fetch(`${API_BASE_URL}/pomodoro/sessions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify({
                title: trimmed,
                courseId: courseId || null,
                focusMinutes: DEFAULT_POMODORO_MINUTES,
                breakMinutes: DEFAULT_BREAK_MINUTES,
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            alert(data?.message || 'Gagal membuat sesi');
            return;
        }
        setSessions((prev) => [data.session, ...prev]);
        setActiveSessionId(data.session.id);

        // init timer untuk sesi baru (pastikan tidak bentrok dengan sesi lain)
        try {
            localStorage.setItem(getTimerKey(data.session.id), JSON.stringify({
                sessionId: data.session.id,
                isRunning: false,
                isBreak: false,
                endAt: null,
                remainingSeconds: DEFAULT_POMODORO_MINUTES * 60,
                updatedAt: Date.now(),
            }));
        } catch (e) {
            // ignore
        }

        // reset UI timer state to default for the new session
        setIsRunning(false);
        setEndAt(null);
        setIsBreak(false);
        setTime(DEFAULT_POMODORO_MINUTES * 60);

        // sync URL
        navigate(`/pandoromo?sessionId=${data.session.id}`, { replace: true });

        // reset inline form
        setIsAddingSession(false);
        setNewSessionTitle('');
    };

    const deleteSession = async (id) => {
        const res = await fetch(`${API_BASE_URL}/pomodoro/sessions/${id}`, {
            method: 'DELETE',
            headers: authHeaders,
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            alert(data?.message || 'Gagal menghapus sesi');
            return;
        }
        setSessions((prev) => prev.filter((s) => s.id !== id));
        if (activeSessionId === id) setActiveSessionId(null);
        setIsRunning(false);
        setIsBreak(false);
    };

    const addTask = async (title) => {
        if (!activeSessionId) {
            alert('Pilih sesi dulu');
            return;
        }
        const trimmed = String(title || '').trim();
        if (!trimmed) return;
        const res = await fetch(`${API_BASE_URL}/pomodoro/sessions/${activeSessionId}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify({ title: trimmed }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            alert(data?.message || 'Gagal tambah tugas');
            return;
        }
        setSessions((prev) => prev.map((s) => (s.id === activeSessionId ? { ...s, tasks: [...(s.tasks || []), data.task] } : s)));

        // reset inline form
        setIsAddingTask(false);
        setNewTaskTitle('');
    };

    const toggleTaskDone = async (task) => {
        if (editingTaskId === task.id) return;
        const res = await fetch(`${API_BASE_URL}/pomodoro/tasks/${task.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify({ isDone: !task.isDone }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            alert(data?.message || 'Gagal update tugas');
            return;
        }
        setSessions((prev) => prev.map((s) => (s.id === activeSessionId ? {
            ...s,
            tasks: (s.tasks || []).map((t) => (t.id === task.id ? data.task : t)),
        } : s)));
    };

    const startEditTask = (task) => {
        setEditingTaskId(task.id);
        setEditingTaskTitle(task.title || '');
        setIsAddingTask(false);
        setNewTaskTitle('');
    };

    const cancelEditTask = () => {
        setEditingTaskId(null);
        setEditingTaskTitle('');
    };

    const saveEditTask = async () => {
        if (!editingTaskId) return;
        const trimmed = String(editingTaskTitle || '').trim();
        if (!trimmed) return;

        const res = await fetch(`${API_BASE_URL}/pomodoro/tasks/${editingTaskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...authHeaders },
            body: JSON.stringify({ title: trimmed }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            alert(data?.message || 'Gagal update tugas');
            return;
        }

        setSessions((prev) => prev.map((s) => (s.id === activeSessionId ? {
            ...s,
            tasks: (s.tasks || []).map((t) => (t.id === editingTaskId ? data.task : t)),
        } : s)));

        cancelEditTask();
    };

    const deleteTask = async (task) => {
        const res = await fetch(`${API_BASE_URL}/pomodoro/tasks/${task.id}`, {
            method: 'DELETE',
            headers: authHeaders,
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            alert(data?.message || 'Gagal hapus tugas');
            return;
        }
        setSessions((prev) => prev.map((s) => (s.id === activeSessionId ? {
            ...s,
            tasks: (s.tasks || []).filter((t) => t.id !== task.id),
        } : s)));
    };
    
    // Format Judul
    const courseName = courseId ? courseId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : "Sesi Belajar";

    // Hitung progress (Untuk visual bar)
    const maxTime = isBreak ? breakSeconds : focusSeconds;
    const progressPercent = ((maxTime - time) / maxTime) * 100;

    const spentHours = Math.floor(spentTodayMinutes / 60);
    const spentMins = spentTodayMinutes % 60;

    return (
        <div className={styles.pageContainer}>
            
            {/* --- TOP NAVBAR --- */}
            <nav className={styles.navbar}>
                <div className={styles.leftNav}>
                    <img src={studiaLogo} alt="Studia Logo" className={styles.logoImage} />
                    <div className={styles.menuToggle} onClick={toggleSidebar}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line>
                        </svg>
                    </div>
                </div>
                <div className={styles.rightNav}>
                    <div className={styles.searchBar}>
                        <input type="text" placeholder="Search ..........." onClick={() => handleNavigation('/search')} readOnly style={{ cursor: 'pointer' }} />
                        <button className={styles.searchBtn} onClick={() => handleNavigation('/search')}>🔍</button>
                    </div>
                    <div className={styles.profileIcon} onClick={() => handleNavigation('/profile')}>
                        <NavbarAvatar
                            className={styles.avatarPlaceholder}
                            apiBaseUrl={API_BASE_URL}
                            title="Lihat Profil"
                        />
                    </div>
                </div>
            </nav>

            {/* --- LAYOUT WRAPPER --- */}
            <div className={styles.contentWrapper}>
                
                {/* --- SIDEBAR --- */}
                <aside className={`${styles.sidebar} ${isSidebarOpen ? styles.open : ''}`}>
                    <nav className={styles.navMenu}>
                        <div className={styles.navItem} onClick={() => handleNavigation('/dashboard')}><span className={styles.icon}>🏠</span> Home</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/jadwal')}><span className={styles.icon}>📅</span> Jadwal</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/statistik')}><span className={styles.icon}>📊</span> Statistik</div>
                        <div className={styles.navItem} onClick={() => handleNavigation('/tipsbelajar')}><span className={styles.icon}>💡</span> Tips Belajar</div>
                    </nav>
                </aside>

                {/* --- MAIN CONTENT (DESIGN BARU) --- */}
                <main className={styles.mainContent}>
                    
                    <div className={styles.timerContainer}>

                        {/* Notif timer berjalan sekarang ditampilkan di page pertama setelah user meninggalkan Pomodoro */}
                        
                        {/* Header: Judul & Status */}
                        <div className={styles.headerSection}>
                            <h1 className={styles.courseTitle}>{courseName}</h1>
                            <span className={`${styles.statusBadge} ${isBreak ? styles.badgeBreak : styles.badgeFocus}`}>
                                {isBreak ? '☕ Mode Istirahat' : '🔥 Mode Fokus'}
                            </span>
                        </div>

                        {/* Session controls */}
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 10 }}>
                            <button
                                className={styles.resetBtn}
                                onClick={() => {
                                    if (isRunning) {
                                        setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
                                        return;
                                    }
                                    setIsAddingSession((v) => !v);
                                    setIsAddingTask(false);
                                }}
                                disabled={isRunning}
                                style={isRunning ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                            >
                                + Sesi Baru
                            </button>
                            <select
                                value={activeSessionId || ''}
                                onChange={(e) => handleSelectSession(e.target.value ? Number(e.target.value) : null)}
                                disabled={isRunning}
                                style={{
                                    padding: '8px 10px',
                                    borderRadius: 10,
                                    border: '1px solid #ddd',
                                    minWidth: 240,
                                    opacity: isRunning ? 0.6 : 1,
                                    cursor: isRunning ? 'not-allowed' : 'pointer',
                                }}
                            >
                                <option value="">Pilih sesi...</option>
                                {sessions.map((s) => (
                                    <option key={s.id} value={s.id}>{s.title}</option>
                                ))}
                            </select>
                            {activeSessionId ? (
                                <button
                                    className={styles.resetBtn}
                                    onClick={() => {
                                        if (isRunning) {
                                            setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
                                            return;
                                        }
                                        deleteSession(activeSessionId);
                                    }}
                                    title="Hapus sesi"
                                    disabled={isRunning}
                                    style={isRunning ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                                >
                                    🗑 Hapus Sesi
                                </button>
                            ) : null}
                        </div>

                        {sessionSwitchNotice ? (
                            <div style={{
                                marginBottom: 12,
                                background: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.25)',
                                color: '#7f1d1d',
                                padding: '10px 12px',
                                borderRadius: 12,
                                fontWeight: 600,
                            }}>
                                {sessionSwitchNotice}
                            </div>
                        ) : null}

                        {phaseNotice ? (
                            <div style={{
                                marginBottom: 12,
                                background: 'rgba(59, 130, 246, 0.12)',
                                border: '1px solid rgba(59, 130, 246, 0.25)',
                                color: '#0f172a',
                                padding: '10px 12px',
                                borderRadius: 12,
                                fontWeight: 600,
                            }}>
                                {phaseNotice}
                            </div>
                        ) : null}

                        {isAddingSession ? (
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
                                <input
                                    value={newSessionTitle}
                                    onChange={(e) => setNewSessionTitle(e.target.value)}
                                    placeholder="Nama sesi Pomodoro (contoh: Manajemen Basis Data)"
                                    style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', minWidth: 320 }}
                                />
                                <button
                                    className={styles.resetBtn}
                                    onClick={() => {
                                        if (isRunning) {
                                            setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
                                            return;
                                        }
                                        createSession(newSessionTitle);
                                    }}
                                    disabled={isRunning || !newSessionTitle.trim()}
                                    style={isRunning ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                                    title="Simpan"
                                >
                                    Simpan
                                </button>
                                <button
                                    className={styles.resetBtn}
                                    onClick={() => {
                                        if (isRunning) {
                                            setSessionSwitchNotice('Tidak bisa berpindah sesi jika timer masih berjalan!!');
                                            return;
                                        }
                                        setIsAddingSession(false);
                                        setNewSessionTitle('');
                                    }}
                                    disabled={isRunning}
                                    style={isRunning ? { opacity: 0.6, cursor: 'not-allowed' } : undefined}
                                    title="Batal"
                                >
                                    Batal
                                </button>
                            </div>
                        ) : null}

                        {/* SECTION ATAS: TIMER BESAR */}
                        <div className={styles.glassCard}>
                            <div className={styles.timerDisplay}>
                                {formatTime(time)}
                            </div>
                            
                            {/* Progress Bar */}
                            <div className={styles.progressTrack}>
                                <div className={styles.progressBar} style={{ width: `${progressPercent}%` }}></div>
                            </div>

                            {/* Controls */}
                            <div className={styles.controls}>
                                <button className={styles.resetBtn} onClick={handleReset}>
                                    ↺ Reset
                                </button>
                                <button 
                                    className={`${styles.mainBtn} ${isRunning ? styles.stopBtn : styles.startBtn}`} 
                                    onClick={handleStartStop}
                                >
                                    {isRunning ? 'STOP' : 'MULAI'}
                                </button>
                            </div>
                        </div>

                        {/* SECTION BAWAH: STATS & TASKS */}
                        <div className={styles.bottomGrid}>
                            
                            {/* Kiri: Stats Kecil */}
                            <div className={styles.statsColumn}>
                                <div className={styles.smallGlassCard}>
                                    <p>Spent Today</p>
                                    <h3>{spentHours}h {String(spentMins).padStart(2, '0')}m</h3>
                                </div>
                                <div className={styles.smallGlassCard}>
                                    <p>Tasks Done</p>
                                    <h3>{tasksDoneCount}/{tasks.length}</h3>
                                </div>
                            </div>

                            {/* Kanan: Task List */}
                            <div className={`${styles.glassCard} ${styles.taskCard}`}>
                                <h3 className={styles.sectionTitle}>Daftar Tugas</h3>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
                                    <button
                                        className={styles.resetBtn}
                                        onClick={() => {
                                            if (!activeSessionId) return;
                                            setIsAddingTask((v) => !v);
                                            setIsAddingSession(false);
                                        }}
                                        disabled={!activeSessionId}
                                    >
                                        + Tambah
                                    </button>
                                </div>

                                {isAddingTask ? (
                                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                                        <input
                                            value={newTaskTitle}
                                            onChange={(e) => setNewTaskTitle(e.target.value)}
                                            placeholder="Nama tugas"
                                            style={{ padding: '8px 10px', borderRadius: 10, border: '1px solid #ddd', minWidth: 260 }}
                                        />
                                        <button
                                            className={styles.resetBtn}
                                            onClick={() => addTask(newTaskTitle)}
                                            disabled={!newTaskTitle.trim()}
                                        >
                                            Simpan
                                        </button>
                                        <button
                                            className={styles.resetBtn}
                                            onClick={() => { setIsAddingTask(false); setNewTaskTitle(''); }}
                                        >
                                            Batal
                                        </button>
                                    </div>
                                ) : null}
                                <div className={styles.taskList}>
                                    {tasks.map((task) => (
                                        <div 
                                            key={task.id} 
                                            className={`${styles.taskItem} ${task.isDone ? styles.taskDone : ''}`}
                                            onClick={() => toggleTaskDone(task)}
                                        >
                                            <div className={styles.checkCircle}>
                                                {task.isDone && '✔'}
                                            </div>
                                            {editingTaskId === task.id ? (
                                                <input
                                                    value={editingTaskTitle}
                                                    onChange={(e) => setEditingTaskTitle(e.target.value)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className={styles.taskText}
                                                    style={{ flex: 1, background: 'transparent', border: '1px solid #ddd', borderRadius: 10, padding: '6px 10px' }}
                                                />
                                            ) : (
                                                <span className={styles.taskText} style={{ flex: 1 }}>{task.title}</span>
                                            )}

                                            {editingTaskId === task.id ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); saveEditTask(); }}
                                                        className={styles.iconBtn}
                                                        title="Simpan"
                                                        style={{ marginLeft: 10 }}
                                                        disabled={!editingTaskTitle.trim()}
                                                    >
                                                        💾
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); cancelEditTask(); }}
                                                        className={styles.iconBtn}
                                                        title="Batal"
                                                        style={{ marginLeft: 10 }}
                                                    >
                                                        ✖
                                                    </button>
                                                </>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); startEditTask(task); }}
                                                    className={styles.iconBtn}
                                                    title="Edit"
                                                    style={{ marginLeft: 10 }}
                                                >
                                                    ✏️
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); deleteTask(task); }}
                                                className={styles.iconBtn}
                                                title="Hapus"
                                                style={{ marginLeft: 10 }}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>

                    </div>

                </main>
            </div>
        </div>
    );
};

export default Pandoromo;