import React, { useState } from 'react';
import { useStore } from '../store/useStore';

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    familyName: '',
    familyCode: '',
    joinExisting: false,
  });

  const { login, register, authLoading, authError } = useStore();
  const [validationError, setValidationError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setValidationError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.email || !formData.password) {
      setValidationError('Email dan password wajib diisi.');
      return;
    }

    if (isRegister) {
      if (!formData.name) {
        setValidationError('Nama lengkap wajib diisi.');
        return;
      }
      if (formData.joinExisting && !formData.familyCode) {
        setValidationError('Kode keluarga wajib diisi.');
        return;
      }
      if (!formData.joinExisting && !formData.familyName) {
        setValidationError('Nama keluarga wajib diisi.');
        return;
      }

      const res = await register(formData);
      if (!res.success) {
        setValidationError(res.error);
      }
    } else {
      const res = await login(formData.email, formData.password);
      if (!res.success) {
        setValidationError(res.error);
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.glowBg}></div>
      <div className="glass-panel" style={styles.card}>
        <div style={styles.header}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px var(--color-primary-glow))' }}>
            <line x1="12" y1="1" x2="12" y2="23"></line>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
          </svg>
          <h2 style={styles.title}>FamiFund</h2>
          <p style={styles.subtitle}>Keuangan Keluarga Harmonis & Terpantau</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <div style={styles.inputGroup}>
              <label style={styles.label}>Nama Lengkap</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input"
                placeholder="cth: Budi Setiawan"
              />
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Alamat Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="form-input"
              placeholder="cth: budi@gmail.com"
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-input"
              placeholder="••••••••"
            />
          </div>

          {isRegister && (
            <>
              <div style={styles.checkboxGroup}>
                <input
                  type="checkbox"
                  name="joinExisting"
                  id="joinExisting"
                  checked={formData.joinExisting}
                  onChange={handleChange}
                  style={styles.checkbox}
                />
                <label htmlFor="joinExisting" style={styles.checkboxLabel}>
                  Gabung Keluarga yang Sudah Ada
                </label>
              </div>

              {formData.joinExisting ? (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Kode Keluarga (6 Karakter)</label>
                  <input
                    type="text"
                    name="familyCode"
                    value={formData.familyCode}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="cth: FAM-A1B2C3"
                    style={{ textTransform: 'uppercase' }}
                  />
                </div>
              ) : (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Nama Keluarga Baru</label>
                  <input
                    type="text"
                    name="familyName"
                    value={formData.familyName}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="cth: Keluarga Budi"
                  />
                </div>
              )}
            </>
          )}

          {(validationError || authError) && (
            <div style={styles.errorAlert}>
              {validationError || authError}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={authLoading}>
            {authLoading ? (
              <span className="pulse">Memproses...</span>
            ) : (
              isRegister ? 'Buat Akun Keluarga' : 'Masuk Dashboard'
            )}
          </button>
        </form>

        <div style={styles.footer}>
          <p style={styles.footerText}>
            {isRegister ? 'Sudah memiliki akun?' : 'Belum memiliki akun keluarga?'}
            <button
              type="button"
              style={styles.toggleBtn}
              onClick={() => {
                setIsRegister(!isRegister);
                setValidationError('');
              }}
            >
              {isRegister ? 'Masuk sekarang' : 'Daftar sekarang'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    width: '100vw',
    backgroundColor: 'var(--bg-main)',
    position: 'relative',
    padding: '20px',
    overflow: 'hidden',
  },
  glowBg: {
    position: 'absolute',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, var(--color-primary-glow) 0%, transparent 70%)',
    top: '10%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    zIndex: 0,
    pointerEvents: 'none',
  },
  card: {
    width: '100%',
    maxWidth: '450px',
    padding: '40px 30px',
    position: 'relative',
    zIndex: 1,
  },
  header: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: '30px',
    textAlign: 'center',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    marginTop: '12px',
    color: '#fff',
    letterSpacing: '-0.03em',
  },
  subtitle: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    marginTop: '6px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '500',
    color: 'var(--text-muted)',
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '4px 0',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    accentColor: 'var(--color-primary)',
    cursor: 'pointer',
  },
  checkboxLabel: {
    fontSize: '0.88rem',
    color: 'var(--text-main)',
    cursor: 'pointer',
  },
  errorAlert: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: 'var(--color-danger)',
    padding: '12px',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.88rem',
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: '10px',
    fontSize: '1rem',
    fontWeight: '600',
  },
  footer: {
    marginTop: '24px',
    textAlign: 'center',
  },
  footerText: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-primary)',
    fontWeight: '600',
    marginLeft: '6px',
    cursor: 'pointer',
    fontFamily: 'var(--font-primary)',
    fontSize: '0.88rem',
  },
};
