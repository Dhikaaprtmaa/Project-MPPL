// src/context/AuthContext.js
import React, { createContext, useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 1. Buat Context Object
const AuthContext = createContext();

// 2. Custom Hook untuk mempermudah penggunaan
export const useAuth = () => useContext(AuthContext);

// 3. Provider Component
export const AuthProvider = ({ children }) => {
    // Cek di Local Storage saat aplikasi dimuat
    const [isAuthenticated, setIsAuthenticated] = useState(
        localStorage.getItem('userToken') ? true : false
    );
    const navigate = useNavigate(); // Hook ini harus berada di dalam komponen yang dibungkus <BrowserRouter>

    // Fungsi untuk Login
    const login = (email, password) => {
        console.log(`Attempting login for: ${email}`);
        
        // --- LOGIC AUTENTIKASI API NYATA DI SINI ---
        
        // Simulasi sukses login
        if (email === "test@studia.com" && password === "password123") {
            localStorage.setItem('userToken', 'dummy_token_123');
            setIsAuthenticated(true);
            navigate('/dashboard'); 
            return true;
        } else {
            alert("Email atau password salah. Coba: test@studia.com / password123");
            return false;
        }
    };

    // Fungsi untuk Logout
    const logout = () => {
        localStorage.removeItem('userToken');
        setIsAuthenticated(false);
        navigate('/login');
    };
    
    // Fungsi untuk Sign Up (Simulasi)
    const signup = (data) => {
        console.log("Attempting to sign up:", data);
        // Simulasi sukses signup
        alert("Pendaftaran berhasil! Silakan Login.");
        navigate('/login');
        return true;
    };


    const value = {
        isAuthenticated,
        login,
        logout,
        signup,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};