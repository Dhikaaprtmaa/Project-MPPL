// src/index.js (Kode yang Benar)
import React from 'react';
import ReactDOM from 'react-dom/client';
// PERBAIKAN: Import BrowserRouter dari react-router-dom di sini
import { BrowserRouter } from 'react-router-dom'; 
import App from './App'; 
import './styles/global.css'; 
import { AuthProvider } from './context/AuthContext'; 

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    {/* LANGKAH 1: BrowserRouter HARUS membungkus semua yang menggunakan hook router (useNavigate, useLocation, dll) */}
    <BrowserRouter>
      {/* LANGKAH 2: AuthProvider yang menggunakan useNavigate kini berada di dalam Router */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);