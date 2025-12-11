// src/pages/Pandoromo.js
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import styles from './pandoromo.module.css';

// Durasi dalam detik
const POMODORO_DURATION = 25 * 60; // 25 menit
const BREAK_DURATION = 5 * 60;     // 5 menit

const Pandoromo = () => {
    // Ambil parameter courseId dari URL (misal: /pandoromo/manajemen-perangkat-lunak)
    const { courseId } = useParams(); 
    
    // State untuk Timer
    const [time, setTime] = useState(POMODORO_DURATION);
    const [isRunning, setIsRunning] = useState(false);
    const [isBreak, setIsBreak] = useState(false);
    
    // Perbaikan: Hapus 'setTasks' karena tidak digunakan
    const [tasks] = useState(['Review Materi', 'Kerjakan Latihan 1', 'Istirahat']);
    
    const [activeTaskIndex, setActiveTaskIndex] = useState(0);

    const timerRef = useRef(null);
    
    // Konversi detik menjadi format MM:SS
    const formatTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    // Efek samping untuk mengelola timer (interval)
    useEffect(() => {
        if (isRunning && time > 0) {
            timerRef.current = setInterval(() => {
                setTime((prevTime) => prevTime - 1);
            }, 1000);
        } 
        
        // Timer mencapai 0 (Selesai)
        if (time === 0) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            
            if (!isBreak) {
                // Sesi Pomodoro Selesai -> Mulai Istirahat
                alert("Waktu belajar selesai! Saatnya istirahat 5 menit.");
                setIsBreak(true);
                setTime(BREAK_DURATION);
                setIsRunning(true);
            } else {
                // Sesi Istirahat Selesai -> Kembali ke Pomodoro
                alert("Waktu istirahat selesai! Kembali belajar.");
                setIsBreak(false);
                setTime(POMODORO_DURATION);
                // Biarkan isRunning false, user harus menekan Start lagi
            }
        }

        // Cleanup function (Diperbarui dependency array)
        return () => clearInterval(timerRef.current);
    }, [isRunning, time, isBreak]); 

    // Fungsi untuk memulai/menghentikan timer
    const handleStartStop = () => {
        if (isRunning) {
            clearInterval(timerRef.current);
        }
        setIsRunning(!isRunning);
    };

    // Fungsi untuk mereset timer
    const handleReset = () => {
        clearInterval(timerRef.current);
        setIsRunning(false);
        setIsBreak(false);
        setTime(POMODORO_DURATION);
    };
    
    // Fungsi untuk menyelesaikan tugas
    const handleTaskDone = (index) => {
        // Logika sederhana: Pindahkan tugas yang sudah selesai
        if (index === activeTaskIndex) {
            setActiveTaskIndex((prev) => prev + 1);
        }
    };
    
    // Simulasi Nama Mata Kuliah: Mengubah format URL menjadi judul yang rapi
    const courseName = courseId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

    // Hitung progress bar (misalnya 30% berdasarkan waktu berjalan)
    const progress = (1 - (time / (isBreak ? BREAK_DURATION : POMODORO_DURATION))) * 100;

    return (
        <Layout>
            <div className={styles.pandoromoContainer}>
                
                {/* Header Progres */}
                <div className={styles.progressHeader}>
                    <h2 className={styles.courseTitle}>{courseName}</h2>
                    <p>{isBreak ? 'Istirahat' : 'Sesi Pomodoro'}: {formatTime(time)}</p>
                    <div className={styles.progressBar}>
                        <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                    </div>
                </div>

                {/* Grid Statistik dan Timer */}
                <div className={styles.statsGrid}>
                    <div className={styles.statBox}>
                        <p>Spent Today</p>
                        <h3>0h 00m</h3>
                    </div>
                    <div className={styles.statBox}>
                        <p>Spent Total</p>
                        <h3>0h 00m</h3>
                    </div>
                    <div className={styles.statBox}>
                        <p>Part Done</p>
                        <h3>{activeTaskIndex}/10</h3>
                    </div>
                </div>

                {/* Main Grid: Task List, Start/Stop, Timer Display */}
                <div className={styles.mainGrid}>
                    
                    {/* Kolom 1: Task List */}
                    <div className={styles.taskListContainer}>
                        <h3 style={{color: '#3b5b7b'}}>Daftar Tugas</h3>
                        <div className={styles.taskList}>
                            {tasks.map((task, index) => (
                                <div 
                                    key={index} 
                                    className={styles.taskItem}
                                    style={{ 
                                        backgroundColor: index < activeTaskIndex ? 'var(--color-success)' : '#2c4763'
                                    }}
                                >
                                    <span>{task}</span>
                                    {index >= activeTaskIndex && (
                                        <button 
                                            className={styles.taskAddButton} 
                                            onClick={() => handleTaskDone(index)}>
                                            {index === activeTaskIndex ? '✔' : '...'}
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Kolom 2: Start/Stop Button */}
                    <div className={styles.startButtonContainer}>
                        <button 
                            className={`${styles.startButton} ${isRunning ? styles.stop : styles.start}`}
                            onClick={handleStartStop}
                        >
                            {isRunning ? 'STOP' : 'START'}
                        </button>
                    </div>

                    {/* Kolom 3: Active Timer */}
                    <div className={styles.activeTimerCard}>
                        <div className={styles.pieChartPlaceholder}>
                            {/* Placeholder untuk visualisasi pie chart */}
                        </div>
                        <p style={{ margin: 0 }}>{isBreak ? 'WAKTU ISTIRAHAT' : 'SESI AKTIF'}</p>
                        <h3 className={styles.currentTimer}>{formatTime(time)}</h3>
                        <button 
                            style={{ 
                                marginTop: '15px', 
                                background: 'transparent', 
                                border: '1px solid white', 
                                padding: '5px 15px', 
                                borderRadius: '5px',
                                color: 'white',
                                cursor: 'pointer'
                            }} 
                            onClick={handleReset}>
                            Reset
                        </button>
                    </div>
                </div>
                
            </div>
        </Layout>
    );
};

export default Pandoromo;