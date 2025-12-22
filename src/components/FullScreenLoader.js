import React from 'react';
import styles from './fullScreenLoader.module.css';

export default function FullScreenLoader({ label = 'Memuat...' }) {
  return (
    <div className={styles.backdrop} role="status" aria-live="polite" aria-busy="true">
      <div className={styles.card}>
        <div className={styles.spinner} />
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
}
