import React, { useState } from 'react';
import { useStore } from '../store/useStore';

export default function Members() {
  const { members, user } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (user?.familyId) {
      navigator.clipboard.writeText(user.familyId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>Anggota Keluarga</h1>
          <p style={styles.subtitle}>Kelola anggota keluarga yang terhubung dalam pencatatan ini</p>
        </div>
      </div>

      <div style={styles.grid}>
        {/* Members List Panel */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>Daftar Anggota Aktif ({members.length})</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
            Semua anggota di bawah ini berbagi akses penuh terhadap data transaksi, kategori, dan anggaran keluarga ini.
          </p>

          <div style={styles.memberList}>
            {members.map((m) => (
              <div key={m.id} className="glass-panel" style={styles.memberItem}>
                <div style={styles.avatarWrapper}>
                  <span style={styles.avatarText}>
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div style={styles.memberInfo}>
                  <div style={styles.nameRow}>
                    <h4 style={styles.memberName}>{m.name}</h4>
                    <span
                      style={{
                        ...styles.roleBadge,
                        backgroundColor: m.role === 'admin' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.05)',
                        color: m.role === 'admin' ? 'var(--color-primary)' : 'var(--text-muted)'
                      }}
                    >
                      {m.role === 'admin' ? 'Pemilik' : 'Anggota'}
                    </span>
                  </div>
                  <p style={styles.memberEmail}>{m.email}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Family Metadata Panel */}
        <div className="glass-panel" style={styles.sidebarPanel}>
          <h3 style={styles.panelTitle}>Hubungkan Keluarga</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
            Bagikan kode keluarga di bawah kepada pasangan atau anak Anda saat mereka mendaftar agar data terintegrasi.
          </p>

          <div style={styles.metaBox}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Nama Keluarga</span>
              <span style={styles.metaValue}>{user?.familyName || 'Keluarga Bersama'}</span>
            </div>

            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Kode Keluarga Unik</span>
              <div style={styles.codeContainer}>
                <span style={styles.codeText}>{user?.familyId}</span>
                <button onClick={handleCopyCode} className="btn btn-secondary" style={styles.copyBtn}>
                  {copied ? 'Tersalin! ✓' : 'Salin Kode'}
                </button>
              </div>
            </div>
          </div>

          <div style={styles.tipBox}>
            <span style={{ fontSize: '1.2rem' }}>💡</span>
            <div>
              <h5 style={styles.tipTitle}>Cara Bergabung:</h5>
              <ol style={styles.tipList}>
                <li>Minta anggota keluarga mengunduh / membuka app ini.</li>
                <li>Klik "Daftar Sekarang".</li>
                <li>Centang "Gabung Keluarga yang Sudah Ada".</li>
                <li>Masukkan kode keluarga unik di atas.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '24px 0',
  },
  topBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  title: {
    fontSize: '2rem',
    color: '#fff',
    fontWeight: '800',
  },
  subtitle: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginTop: '4px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
  },
  panel: {
    padding: '28px',
  },
  sidebarPanel: {
    padding: '28px',
    height: 'fit-content',
  },
  panelTitle: {
    fontSize: '1.2rem',
    color: '#fff',
    marginBottom: '10px',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  memberItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 20px',
    gap: '18px',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
  },
  avatarWrapper: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  avatarText: {
    fontSize: '1.1rem',
    color: '#fff',
    fontWeight: '700',
  },
  memberInfo: {
    flex: 1,
  },
  nameRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  memberName: {
    fontSize: '1rem',
    color: '#fff',
    fontWeight: '600',
  },
  roleBadge: {
    fontSize: '0.75rem',
    padding: '3px 8px',
    borderRadius: '8px',
    fontWeight: '500',
  },
  memberEmail: {
    fontSize: '0.82rem',
    color: 'var(--text-dark)',
    marginTop: '3px',
  },
  metaBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    marginBottom: '24px',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '20px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  metaLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  metaValue: {
    fontSize: '1.05rem',
    fontWeight: '600',
    color: '#fff',
  },
  codeContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'var(--bg-input)',
    padding: '10px 14px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid var(--border-color)',
  },
  codeText: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    letterSpacing: '0.05em',
  },
  copyBtn: {
    padding: '6px 12px',
    fontSize: '0.8rem',
  },
  tipBox: {
    display: 'flex',
    gap: '14px',
    backgroundColor: 'rgba(99, 102, 241, 0.05)',
    border: '1px solid rgba(99, 102, 241, 0.12)',
    padding: '16px',
    borderRadius: 'var(--border-radius-sm)',
  },
  tipTitle: {
    fontSize: '0.88rem',
    color: '#fff',
    fontWeight: '600',
    marginBottom: '6px',
  },
  tipList: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    paddingLeft: '14px',
    lineHeight: '1.4',
  },
};
