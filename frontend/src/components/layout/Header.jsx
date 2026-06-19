import React from 'react';

export default function Header({ nickname, onLogout, onProfileClick }) {
  const styles = {
    header: {
      height: '70px',
      backgroundColor: 'white',
      borderBottom: '1px solid #e2e8f0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-end', // Empujamos todo a la derecha
      padding: '0 30px',
      boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      zIndex: 10
    },
    userArea: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px'
    },
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer',
      padding: '5px 10px',
      borderRadius: '6px',
      transition: 'background-color 0.2s'
    },
    avatarBox: {
      backgroundColor: '#e2e8f0',
      color: '#475569',
      width: '35px',
      height: '35px',
      borderRadius: '50%',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '16px'
    },
    nickname: {
      fontWeight: '600',
      color: '#334155',
      fontSize: '14px'
    },
    logoutBtn: {
      backgroundColor: '#ef4444',
      color: 'white',
      border: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontWeight: 'bold',
      fontSize: '13px',
      transition: 'background-color 0.2s'
    }
  };

  return (
    <header style={styles.header}>
      <div style={styles.userArea}>
        
        <div 
          style={styles.userInfo} 
          onClick={onProfileClick}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          title="Ver mi perfil"
        >
          <div style={styles.avatarBox}>
            <i className="fa-solid fa-user"></i>
          </div>
          <span style={styles.nickname}>@{nickname}</span>
        </div>

        <button 
          style={styles.logoutBtn} 
          onClick={onLogout}
          onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
        >
          Cerrar Sesión
        </button>
      </div>
    </header>
  );
}