import React, { useState } from 'react';
import Login from './screens/Login.jsx';
import SehirSorumlusuScreen from './screens/SehirSorumlusuScreen.jsx';
import PartiSorumlusuScreen from './screens/PartiSorumlusuScreen.jsx';
import AdminScreen from './screens/AdminScreen.jsx';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  function handleLogout() {
    setUser(null);
  }

  return (
    <div className="app-container">
      {user ? (
        user.role === 4 ? (
          <SehirSorumlusuScreen user={user} onLogout={handleLogout} />
        ) : user.role === 5 ? (
          <PartiSorumlusuScreen user={user} onLogout={handleLogout} />
        ) : user.role === 6 ? (
          <AdminScreen user={user} onLogout={handleLogout} />
        ) : (
          <p>Yetkisiz giriş. Rol: {user.role}</p>
        )
      ) : (
        <Login onLogin={setUser} />
      )}
    </div>
  );
}

export default App;
