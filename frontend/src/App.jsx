import React, { useState } from 'react';
import { useStore } from './store/useStore';
import Layout from './components/layout/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';
import Members from './pages/Members';
import Settings from './pages/Settings';

export default function App() {
  const { isAuthenticated } = useStore();
  const [activePage, setActivePage] = useState('dashboard');

  if (!isAuthenticated) {
    return <Auth />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'transactions':
        return <Transactions />;
      case 'budget':
        return <Budget />;
      case 'members':
        return <Members />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activePage={activePage} setActivePage={setActivePage}>
      {/* Structural Mobile Header Bar for small screens */}
      <header className="mobile-hdr">
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(99, 102, 241, 0.2)',
          fontSize: '1.1rem'
        }}>💰</div>
        <h2 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: '800', fontFamily: 'var(--font-display)' }}>FamiFund</h2>
        <span className="mobile-badge">
          {useStore.getState().user?.familyName}
        </span>
      </header>

      {renderPage()}

      {/* Structural Mobile Bottom Nav Bar */}
      <nav className="mobile-nav-bar glass-panel">
        <button
          onClick={() => setActivePage('dashboard')}
          className="mobile-nav-btn"
          style={{ color: activePage === 'dashboard' ? 'var(--color-primary)' : 'var(--text-muted)' }}
        >
          <span className="mobile-nav-icon">🏠</span>
          <span>Home</span>
        </button>
        <button
          onClick={() => setActivePage('transactions')}
          className="mobile-nav-btn"
          style={{ color: activePage === 'transactions' ? 'var(--color-primary)' : 'var(--text-muted)' }}
        >
          <span className="mobile-nav-icon">💸</span>
          <span>Transaksi</span>
        </button>
        <button
          onClick={() => setActivePage('budget')}
          className="mobile-nav-btn"
          style={{ color: activePage === 'budget' ? 'var(--color-primary)' : 'var(--text-muted)' }}
        >
          <span className="mobile-nav-icon">📊</span>
          <span>Budget</span>
        </button>
        <button
          onClick={() => setActivePage('members')}
          className="mobile-nav-btn"
          style={{ color: activePage === 'members' ? 'var(--color-primary)' : 'var(--text-muted)' }}
        >
          <span className="mobile-nav-icon">👨‍👩‍👧</span>
          <span>Anggota</span>
        </button>
        <button
          onClick={() => setActivePage('settings')}
          className="mobile-nav-btn"
          style={{ color: activePage === 'settings' ? 'var(--color-primary)' : 'var(--text-muted)' }}
        >
          <span className="mobile-nav-icon">⚙️</span>
          <span>Setelan</span>
        </button>
      </nav>
    </Layout>
  );
}
