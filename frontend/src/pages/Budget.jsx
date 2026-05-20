import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';

export default function Budget() {
  const {
    budgets,
    categories,
    transactions,
    setBudget,
    addCategory,
    currentMonth,
    setCurrentMonth
  } = useStore();

  const [activeTab, setActiveTab] = useState('budget'); // 'budget' | 'category'
  
  // Budget Form State
  const [budgetForm, setBudgetForm] = useState({
    category: '',
    amount: ''
  });

  // Category Form State
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    type: 'expense',
    color: '#6366f1',
    icon: 'tag'
  });

  const [message, setMessage] = useState('');
  const [catMessage, setCatMessage] = useState('');

  // Predefined gorgeous colors for categories
  const harmonyColors = [
    '#6366f1', '#10b981', '#ef4444', '#f59e0b', '#ec4899', '#8b5cf6', 
    '#3b82f6', '#06b6d4', '#14b8a6', '#f43f5e', '#84cc16', '#a855f7'
  ];

  // Calculate spent per category
  const expenseCategories = useMemo(() => {
    return categories.filter(c => c.type === 'expense');
  }, [categories]);

  const budgetStatuses = useMemo(() => {
    return expenseCategories.map(c => {
      // Find budget for this category
      const b = budgets.find(bg => bg.category.toLowerCase() === c.name.toLowerCase());
      const limit = b ? b.amount : 0;

      // Find spent in this month
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category.toLowerCase() === c.name.toLowerCase())
        .reduce((sum, t) => sum + t.amount, 0);

      const percent = limit > 0 ? (spent / limit) * 100 : 0;

      return {
        category: c.name,
        color: c.color,
        limit,
        spent,
        percent
      };
    });
  }, [expenseCategories, budgets, transactions]);

  // Format currency
  const formatIDR = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  const handleBudgetSubmit = async (e) => {
    e.preventDefault();
    if (!budgetForm.category || !budgetForm.amount) {
      alert('Mohon isi kategori dan jumlah nominal budget.');
      return;
    }

    const res = await setBudget({
      category: budgetForm.category,
      amount: Number(budgetForm.amount)
    });

    if (res.success) {
      setMessage('Anggaran berhasil diperbarui!');
      setBudgetForm({ category: '', amount: '' });
      setTimeout(() => setMessage(''), 3000);
    } else {
      alert(res.error);
    }
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryForm.name) {
      alert('Nama kategori wajib diisi.');
      return;
    }

    const res = await addCategory(categoryForm);
    if (res.success) {
      setCatMessage('Kategori baru berhasil dibuat!');
      setCategoryForm({
        name: '',
        type: 'expense',
        color: '#6366f1',
        icon: 'tag'
      });
      setTimeout(() => setCatMessage(''), 3000);
    } else {
      alert(res.error);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>Anggaran & Kategori</h1>
          <p style={styles.subtitle}>Atur batas maksimal pengeluaran bulanan keluarga</p>
        </div>
        <div style={styles.monthSelectorContainer}>
          <label style={styles.monthLabel}>Bulan:</label>
          <input
            type="month"
            value={currentMonth}
            onChange={(e) => setCurrentMonth(e.target.value)}
            className="form-input"
            style={styles.monthInput}
          />
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabContainer}>
        <button
          onClick={() => setActiveTab('budget')}
          style={{
            ...styles.tab,
            borderBottom: activeTab === 'budget' ? '3px solid var(--color-primary)' : '3px solid transparent',
            color: activeTab === 'budget' ? '#fff' : 'var(--text-muted)'
          }}
        >
          💰 Monitor Anggaran
        </button>
        <button
          onClick={() => setActiveTab('category')}
          style={{
            ...styles.tab,
            borderBottom: activeTab === 'category' ? '3px solid var(--color-primary)' : '3px solid transparent',
            color: activeTab === 'category' ? '#fff' : 'var(--text-muted)'
          }}
        >
          🏷️ Kategori Kustom
        </button>
      </div>

      {/* CONTENT TABS */}
      {activeTab === 'budget' && (
        <div style={styles.grid}>
          {/* Budget Progress Bar List */}
          <div className="glass-panel" style={styles.panel}>
            <h3 style={styles.panelTitle}>Monitoring Anggaran Kategori</h3>
            <div style={styles.statusList}>
              {budgetStatuses.map((item, index) => (
                <div key={index} style={styles.statusItem}>
                  <div style={styles.statusHeader}>
                    <div style={styles.statusName}>
                      <span style={{ ...styles.colorDot, backgroundColor: item.color }}></span>
                      {item.category}
                    </div>
                    <span style={styles.statusText}>
                      {formatIDR(item.spent)} <span style={{ color: 'var(--text-dark)' }}>/ {item.limit > 0 ? formatIDR(item.limit) : 'Belum Diatur'}</span>
                    </span>
                  </div>

                  {item.limit > 0 ? (
                    <>
                      <div style={styles.barOuter}>
                        <div
                          style={{
                            ...styles.barInner,
                            width: `${Math.min(item.percent, 100)}%`,
                            backgroundColor: item.percent > 100 ? 'var(--color-danger)' : item.color
                          }}
                        ></div>
                      </div>
                      <div style={styles.barFooter}>
                        {item.percent > 100 ? (
                          <span style={{ color: 'var(--color-danger)', fontWeight: 'bold' }}>
                            🚨 Melebihi anggaran sebesar {Math.round(item.percent - 100)}%
                          </span>
                        ) : (
                          <span>Realisasi {Math.round(item.percent)}% • Tersisa {formatIDR(item.limit - item.spent)}</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <p style={styles.noLimitText}>Batas anggaran belum diatur untuk kategori ini.</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Set Budget Form */}
          <div className="glass-panel" style={styles.sidebarPanel}>
            <h3 style={styles.panelTitle}>Atur Anggaran</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Masukkan nominal anggaran bulanan untuk membatasi pengeluaran bulan <b>{currentMonth}</b>.
            </p>

            <form onSubmit={handleBudgetSubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Pilih Kategori Pengeluaran</label>
                <select
                  value={budgetForm.category}
                  onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  {expenseCategories.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Batas Anggaran (IDR)</label>
                <input
                  type="number"
                  placeholder="cth: 1500000"
                  value={budgetForm.amount}
                  onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                  className="form-input"
                  required
                />
              </div>

              {message && <div style={styles.successAlert}>{message}</div>}

              <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                Simpan Anggaran
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'category' && (
        <div style={styles.grid}>
          {/* Categories list */}
          <div className="glass-panel" style={styles.panel}>
            <h3 style={styles.panelTitle}>Daftar Kategori Terdaftar</h3>
            <div style={styles.categoriesGrid}>
              {categories.map((c) => (
                <div key={c.id} className="glass-panel" style={styles.categoryCard}>
                  <div style={{ ...styles.categoryDot, backgroundColor: c.color, width: '12px', height: '12px' }}></div>
                  <div>
                    <h4 style={styles.catCardName}>{c.name}</h4>
                    <span style={styles.catCardType}>
                      {c.type === 'income' ? '📈 Pemasukan' : '📉 Pengeluaran'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Category Creator */}
          <div className="glass-panel" style={styles.sidebarPanel}>
            <h3 style={styles.panelTitle}>Buat Kategori Kustom</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
              Tambah kategori khusus yang sesuai dengan struktur pengeluaran/pemasukan keluarga Anda.
            </p>

            <form onSubmit={handleCategorySubmit} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nama Kategori</label>
                <input
                  type="text"
                  placeholder="cth: Biaya Kucing/Hewan"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="form-input"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Tipe Transaksi</label>
                <select
                  value={categoryForm.type}
                  onChange={(e) => setCategoryForm({ ...categoryForm, type: e.target.value })}
                  className="form-input"
                >
                  <option value="expense">Pengeluaran (-)</option>
                  <option value="income">Pemasukan (+)</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Pilih Warna Aksen</label>
                <div style={styles.colorPalette}>
                  {harmonyColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCategoryForm({ ...categoryForm, color })}
                      style={{
                        ...styles.colorBtn,
                        backgroundColor: color,
                        border: categoryForm.color === color ? '2px solid #fff' : '2px solid transparent',
                        transform: categoryForm.color === color ? 'scale(1.15)' : 'scale(1)'
                      }}
                    ></button>
                  ))}
                </div>
              </div>

              {catMessage && <div style={styles.successAlert}>{catMessage}</div>}

              <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
                Buat Kategori
              </button>
            </form>
          </div>
        </div>
      )}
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
    flexWrap: 'wrap',
    gap: '16px',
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
  monthSelectorContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  monthLabel: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
  },
  monthInput: {
    width: '180px',
    padding: '10px 14px',
  },
  tabContainer: {
    display: 'flex',
    gap: '24px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    marginBottom: '28px',
  },
  tab: {
    background: 'none',
    border: 'none',
    padding: '12px 6px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'var(--font-primary)',
    transition: 'var(--transition-smooth)',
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
    marginBottom: '16px',
  },
  statusList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  statusItem: {
    display: 'flex',
    flexDirection: 'column',
    paddingBottom: '16px',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
  },
  statusHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
  },
  statusName: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontWeight: '600',
    color: '#fff',
  },
  colorDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  barOuter: {
    height: '8px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '6px',
  },
  barInner: {
    height: '100%',
    borderRadius: '10px',
    transition: 'width 0.4s ease-in-out',
  },
  barFooter: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textAlign: 'right',
  },
  noLimitText: {
    fontSize: '0.82rem',
    color: 'var(--text-dark)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  submitBtn: {
    width: '100%',
    fontWeight: '600',
  },
  successAlert: {
    backgroundColor: 'rgba(16,185,129,0.1)',
    border: '1px solid rgba(16,185,129,0.2)',
    color: 'var(--color-success)',
    padding: '10px',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.85rem',
    textAlign: 'center',
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '16px',
  },
  categoryCard: {
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  catCardName: {
    fontSize: '0.9rem',
    color: '#fff',
    fontWeight: '600',
  },
  catCardType: {
    fontSize: '0.78rem',
    color: 'var(--text-dark)',
    display: 'block',
    marginTop: '2px',
  },
  colorPalette: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '10px',
    marginTop: '4px',
  },
  colorBtn: {
    height: '28px',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
};
