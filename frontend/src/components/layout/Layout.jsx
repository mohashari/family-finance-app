import React from 'react';
import { useStore } from '../../store/useStore';

export default function Layout({ children, activePage, setActivePage }) {
  const { logout, user } = useStore();

  const navItems = [
    { id: 'dashboard', name: 'Dashboard', icon: '🏠' },
    { id: 'transactions', name: 'Transaksi', icon: '💸' },
    { id: 'budget', name: 'Anggaran & Kategori', icon: '📊' },
    { id: 'members', name: 'Anggota Keluarga', icon: '👨‍👩‍👧' },
    { id: 'settings', name: 'Pengaturan', icon: '⚙️' }
  ];

  return (
    <div style={styles.appContainer}>
      {/* DESKTOP SIDEBAR */}
      <aside className="glass-panel" style={styles.sidebar}>
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 4px var(--color-primary-glow))' }}>
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div>
            <h2 style={styles.logoTitle}>FamiFund</h2>
            <span style={styles.logoSubtitle}>{user?.familyName || 'Keluarga'}</span>
          </div>
        </div>

        <nav style={styles.navMenu}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              style={{
                ...styles.navLink,
                backgroundColor: activePage === item.id ? 'var(--color-primary-glow)' : 'transparent',
                color: activePage === item.id ? '#fff' : 'var(--text-muted)',
                borderColor: activePage === item.id ? 'var(--color-primary)' : 'transparent'
              }}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              <span style={styles.navName}>{item.name}</span>
            </button>
          ))}
        </nav>

        {/* User profile section bottom of sidebar */}
        <div style={styles.userProfile}>
          <div style={styles.userAvatar}>
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div style={styles.userInfo}>
            <h4 style={styles.userName}>{user?.name}</h4>
            <span style={styles.userRole}>{user?.role === 'admin' ? 'Pemilik' : 'Anggota'}</span>
          </div>
          <button onClick={logout} style={styles.logoutBtn} title="Keluar">
            🚪
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="glass-panel" style={styles.mobileNav}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePage(item.id)}
            style={{
              ...styles.mobileNavLink,
              color: activePage === item.id ? 'var(--color-primary)' : 'var(--text-muted)',
            }}
          >
            <span style={styles.mobileNavIcon}>{item.icon}</span>
            <span style={styles.mobileNavName}>{item.name.split(' ')[0]}</span>
          </button>
        ))}
        <button onClick={logout} style={styles.mobileNavLink} title="Keluar">
          <span style={styles.mobileNavIcon}>🚪</span>
          <span style={styles.mobileNavName}>Keluar</span>
        </button>
      </nav>

      {/* MAIN CONTENT AREA */}
      <main style={styles.mainContent}>
        {/* Mobile top header bar */}
        <header style={styles.mobileHeader}>
          <div style={styles.logoIconMobile}>💰</div>
          <h2 style={{ ...styles.logoTitle, fontSize: '1.25rem' }}>FamiFund</h2>
          <span style={styles.familyBadgeMobile}>{user?.familyName}</span>
        </header>

        <div style={styles.contentWrapper}>
          {children}
        </div>
      </main>
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: 'var(--bg-main)',
    width: '100vw',
  },
  sidebar: {
    width: '280px',
    height: '100vh',
    position: 'fixed',
    top: 0,
    left: 0,
    borderRadius: '0',
    borderLeft: 'none',
    borderTop: 'none',
    borderBottom: 'none',
    padding: '30px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    zIndex: 100,
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '40px',
  },
  logoIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(99, 102, 241, 0.2)',
  },
  logoTitle: {
    fontSize: '1.4rem',
    color: '#fff',
    fontWeight: '800',
    letterSpacing: '-0.02em',
  },
  logoSubtitle: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    display: 'block',
    marginTop: '2px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    flex: 1,
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 16px',
    borderRadius: 'var(--border-radius-sm)',
    border: 'none',
    borderLeft: '4px solid transparent',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    width: '100%',
    fontFamily: 'var(--font-primary)',
    fontWeight: '500',
    fontSize: '0.95rem',
    transition: 'var(--transition-smooth)',
    textAlign: 'left',
    gap: '14px',
  },
  navIcon: {
    fontSize: '1.2rem',
  },
  navName: {
    fontWeight: '500',
  },
  userProfile: {
    borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  userAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: '700',
    fontSize: '1rem',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: '0.9rem',
    color: '#fff',
    fontWeight: '600',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--text-dark)',
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.25rem',
    opacity: 0.7,
    transition: 'opacity 0.2s',
    '&:hover': {
      opacity: 1
    }
  },
  mainContent: {
    flex: 1,
    marginLeft: '280px',
    minHeight: '100vh',
    padding: '30px 40px 100px 40px',
    width: 'calc(100% - 280px)',
  },
  mobileHeader: {
    display: 'none',
  },
  mobileNav: {
    display: 'none',
  },
  contentWrapper: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  /* RESPONSIVE CSS EMULATOR IN LAYOUT */
  // Mobile responsive layout override using inline styling standard variables
  '@media (max-width: 768px)': {
    sidebar: {
      display: 'none',
    },
    mainContent: {
      marginLeft: 0,
      width: '100%',
      padding: '20px 20px 80px 20px',
    },
    mobileHeader: {
      display: 'flex',
    },
    mobileNav: {
      display: 'flex',
    }
  }
};

// Simple helper to inject standard media query into head once
if (typeof window !== 'undefined') {
  const styleTag = document.createElement('style');
  styleTag.innerHTML = `
    @media (max-width: 900px) {
      aside.glass-panel {
        display: none !important;
      }
      main {
        margin-left: 0 !important;
        width: 100% !important;
        padding: 20px 16px 100px 16px !important;
      }
      header.mobile-hdr {
        display: flex !important;
        align-items: center;
        gap: 12px;
        padding-bottom: 20px;
        border-bottom: 1px solid rgba(255,255,255,0.06);
        margin-bottom: 20px;
      }
      nav.mobile-nav-bar {
        display: flex !important;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 68px;
        border-radius: 0;
        border-bottom: none;
        border-left: none;
        border-right: none;
        justify-content: space-around;
        align-items: center;
        padding: 0 10px;
        z-index: 1000;
        background: rgba(10, 15, 30, 0.85) !important;
        backdrop-filter: blur(20px) !important;
      }
    }
    
    /* Layout structural styling */
    .mobile-hdr { display: none; }
    .mobile-nav-bar { display: none; }
    
    .mobile-nav-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: none;
      border: none;
      font-size: 0.72rem;
      cursor: pointer;
      font-family: var(--font-primary);
      font-weight: 500;
      gap: 4px;
    }
    .mobile-nav-icon {
      font-size: 1.3rem;
    }
    .mobile-badge {
      font-size: 0.75rem;
      background-color: var(--color-primary-glow);
      color: var(--color-primary);
      padding: 3px 8px;
      border-radius: 8px;
      margin-left: auto;
      font-weight: 600;
    }
    
    /* Hover transitions */
    button, select, input {
      transition: var(--transition-smooth);
    }
    
    /* Flex grid adjustments */
    @media (max-width: 1024px) {
      .card-grid {
        grid-template-columns: 1fr !important;
      }
      div[style*="gridTemplateColumns"] {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  document.head.appendChild(styleTag);
}
