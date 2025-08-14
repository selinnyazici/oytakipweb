import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './admin.css';

const AdminScreen = ({ user, onLogout }) => {
  const [isAddMode, setIsAddMode] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

 
  const [id, setId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('');
  const [isim, setIsim] = useState('');
  const [soyisim, setSoyisim] = useState('');
  const [bolgeAdi, setBolgeAdi] = useState('');

  
  const [alinanTel, setAlinanTel] = useState('');
  const [alinanSifre, setAlinanSifre] = useState('');

  const sidebarRef = useRef(null);
  const modalRef = useRef(null);

  
  const handleAddUser = async () => {
    try {
      const res = await axios.post('http://192.168.1.172:3001/api/admin/kullanici-ekle', {
        role_id: user.role,
        yeniKullanici: {
          id,
          phone,
          passwords: password,
          role_id: roleId,
          isim,
          soyisim,
          bolge_adi: bolgeAdi,
        },
      });
      alert(res.data.message || 'Kullanıcı eklendi');
    
      setId('');
      setPhone('');
      setPassword('');
      setRoleId('');
      setIsim('');
      setSoyisim('');
      setBolgeAdi('');
    } catch (err) {
      alert(err.response?.data?.error || 'Kullanıcı eklenemedi');
    }
  };

  
  const handleDeleteUser = async () => {
    try {
      const res = await axios.post('http://192.168.1.172:3001/api/admin/kullanici-sil', {
        role_id: user.role,
        alinan_tel: alinanTel,
        alinan_sifre: alinanSifre,
      });
      alert(res.data.message || 'Kullanıcı silindi');
      setAlinanTel('');
      setAlinanSifre('');
    } catch (err) {
      alert(err.response?.data?.error || 'Kullanıcı silinemedi');
    }
  };


  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };


  const openLogoutConfirm = () => {
    setIsLogoutConfirmOpen(true);
  };

  const closeLogoutConfirm = () => {
    setIsLogoutConfirmOpen(false);
  };

  const confirmLogout = () => {
    setIsLogoutConfirmOpen(false);
    onLogout();
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (isSidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setIsSidebarOpen(false);
      }
      if (isLogoutConfirmOpen && modalRef.current && !modalRef.current.contains(event.target)) {
        closeLogoutConfirm();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSidebarOpen, isLogoutConfirmOpen]);

  
  if (!user || user.role !== 6) {
    return <div className="container error">Erişim reddedildi.</div>;
  }

  return (
    <>
      <div className="header-bar">
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          ☰
        </button>
        <div className="header-text">
          <h1>Hoş Geldiniz, {user.name} {user.surname}</h1>
          <p className="header-subtitle">Admin Paneli</p>
        </div>
      </div>

      <div className={`sidebar ${isSidebarOpen ? 'open' : ''}`} ref={sidebarRef}>
        <div className="sidebar-content">
          <h2>Hoş Geldiniz</h2>
          <p>{user.name} {user.surname}</p>
          <button className="logout-btn" onClick={openLogoutConfirm}>Çıkış Yap</button>
        </div>
      </div>

      {isLogoutConfirmOpen && (
        <div className="modal-backdrop">
          <div className="modal" ref={modalRef}>
            <p>Çıkmak istediğinize emin misiniz?</p>
            <div className="modal-buttons">
              <button className="btn btn-cancel" onClick={closeLogoutConfirm}>İptal</button>
              <button className="btn btn-confirm" onClick={confirmLogout}>Evet</button>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <h2>Kullanıcı Ekle / Kaldır</h2>
        <div className="mode-buttons">
          <button className="mode-button" onClick={() => setIsAddMode(true)}>Ekle</button>
          <button className="mode-button" onClick={() => setIsAddMode(false)}>Kaldır</button>
        </div>

        {isAddMode ? (
          <div className="add-user-form">
            <input
              placeholder="ID"
              value={id}
              onChange={(e) => setId(e.target.value)}
            />
            <input
              placeholder="Telefon"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              placeholder="Şifre"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              placeholder="Role ID"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
            />
            <input
              placeholder="İsim"
              value={isim}
              onChange={(e) => setIsim(e.target.value)}
            />
            <input
              placeholder="Soyisim"
              value={soyisim}
              onChange={(e) => setSoyisim(e.target.value)}
            />
            <input
              placeholder="Bölge Adı"
              value={bolgeAdi}
              onChange={(e) => setBolgeAdi(e.target.value)}
            />
            <button className="form-button" onClick={handleAddUser}>Kullanıcıyı Ekle</button>
          </div>
        ) : (
          <div className="delete-user-form">
            <input
              placeholder="Telefon"
              value={alinanTel}
              onChange={(e) => setAlinanTel(e.target.value)}
            />
            <input
              placeholder="Şifre"
              type="password"
              value={alinanSifre}
              onChange={(e) => setAlinanSifre(e.target.value)}
            />
            <button className="form-button" onClick={handleDeleteUser}>Kullanıcıyı Sil</button>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminScreen;