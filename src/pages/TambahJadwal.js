// src/pages/TambahJadwal.js
import React from 'react';
import Layout from '../components/Layout';
import styles from './tambahJadwal.module.css';

const TambahJadwal = () => {
    return (
        <Layout>
            <div className={styles.formContainer}>
                <div className={styles.formCard}>
                    <h2 className={styles.formTitle}>Tambah Jadwal</h2>
                    
                    <form className={styles.jadwalForm}>
                        <label>Mata Kuliah</label>
                        <input type="text" placeholder="Nama MataKuliah" />

                        <label>Hari</label>
                        <input type="text" placeholder="Nama Hari" />

                        <div className={styles.timeInputs}>
                            <div className={styles.timeGroup}>
                                <label>Jam Mulai</label>
                                <input type="time" placeholder="08.00" />
                            </div>
                            <div className={styles.timeGroup}>
                                <label>Jam Selesai</label>
                                <input type="time" placeholder="09.40" />
                            </div>
                        </div>
                        
                        <div className={styles.formActions}>
                            <button type="submit" className={styles.simpanButton}>
                                Simpan Jadwal
                            </button>
                            <button type="button" className={styles.batalButton}>
                                Batal
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default TambahJadwal;