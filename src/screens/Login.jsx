import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaPhone, FaLock, FaSignInAlt } from 'react-icons/fa';
import './Login_screen.css';

export default function Login({ onLogin }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
  e.preventDefault();
  setError('');

  try {
    const res = await fetch('http://192.168.1.172:3001/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.message || 'Giriş başarısız');
      return;
    }

    console.log('Giriş başarılı kullanıcı:', data.user);
    onLogin(data.user);
  } catch (err) {
    setError('Sunucuya bağlanılamadı');
  }
};


  return (
    <div className="login-container" style={{ padding: 0, margin: 0 }}> 
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="login-card"
      >
        <h1 className="login-title">Oy Takip Sistemi</h1>
        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <div className="input-wrapper">
              <FaPhone className="input-icon" />
              <input
                id="phone"
                type="tel"
                placeholder=" "
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="login-input"
              />
              <label htmlFor="phone" className="input-label">Telefon Numarası</label>
            </div>
          </div>
          <div className="input-group">
            <div className="input-wrapper">
              <FaLock className="input-icon" />
              <input
                id="password"
                type="password"
                placeholder=" "
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="login-input"
              />
              <label htmlFor="password" className="input-label">Şifre</label>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 0 15px rgba(59, 130, 246, 0.5)' }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="login-button"
          >
            <FaSignInAlt className="button-icon" />
            Giriş Yap
          </motion.button>
          {error && <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="error-message"
          >{error}</motion.p>}
        </form>
      </motion.div>
    </div>
  );
}