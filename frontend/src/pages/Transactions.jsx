import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';

export default function Transactions() {
  const {
    transactions,
    categories,
    members,
    addTransaction,
    editTransaction,
    deleteTransaction,
    filters,
    setFilters,
    user
  } = useStore();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    memberName: user?.name || ''
  });

  const [search, setSearch] = useState('');

  // Handle Form Inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, name: value })); // Typo safety below
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Submit new / edit transaction
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.category || !formData.date) {
      alert('Mohon isi kolom nominal, kategori, dan tanggal.');
      return;
    }

    const payload = {
      ...formData,
      amount: Number(formData.amount)
    };

    let res;
    if (editingId) {
      res = await editTransaction(editingId, payload);
    } else {
      res = await addTransaction(payload);
    }

    if (res.success) {
      setIsFormOpen(false);
      setEditingId(null);
      resetForm();
    } else {
      alert(res.error);
    }
  };

  const handleEditClick = (t) => {
    setEditingId(t.id);
    setFormData({
      type: t.type,
      amount: t.amount,
      category: t.category,
      description: t.description,
      date: t.date,
      memberName: t.member
    });
    setIsFormOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
      const res = await deleteTransaction(id);
      if (!res.success) alert(res.error);
    }
  };

  const resetForm = () => {
    setFormData({
      type: 'expense',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      memberName: user?.name || ''
    });
    setEditingId(null);
  };

  // Format currency
  const formatIDR = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Filter categories by type
  const filteredCategories = useMemo(() => {
    return categories.filter(c => c.type === formData.type);
  }, [categories, formData.type]);

  // Client side search + server-filtered transactions
  const searchedTransactions = useMemo(() => {
    if (!search.trim()) return transactions;
    const query = search.toLowerCase();
    return transactions.filter(t => 
      t.description.toLowerCase().includes(query) ||
      t.category.toLowerCase().includes(query) ||
      t.member.toLowerCase().includes(query)
    );
  }, [transactions, search]);

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>Transaksi</h1>
          <p style={styles.subtitle}>Catat dan kelola pemasukan serta pengeluaran keluarga</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { resetForm(); setIsFormOpen(true); }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Tambah Transaksi
        </button>
      </div>

      {/* Search & Filter Panel */}
      <div className="glass-panel" style={styles.filterPanel}>
        <div style={styles.searchWrapper}>
          <input
            type="text"
            placeholder="Cari transaksi (keterangan, kategori, anggota)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={styles.searchInput}
          />
        </div>
        <div style={styles.filterRow}>
          {/* Filter Tipe */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Tipe</label>
            <select
              value={filters.type}
              onChange={(e) => setFilters({ type: e.target.value })}
              className="form-input"
              style={styles.filterSelect}
            >
              <option value="">Semua Tipe</option>
              <option value="income">Pemasukan (+)</option>
              <option value="expense">Pengeluaran (-)</option>
            </select>
          </div>

          {/* Filter Kategori */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Kategori</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ category: e.target.value })}
              className="form-input"
              style={styles.filterSelect}
            >
              <option value="">Semua Kategori</option>
              {categories.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Filter Anggota */}
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Anggota</label>
            <select
              value={filters.member}
              onChange={(e) => setFilters({ member: e.target.value })}
              className="form-input"
              style={styles.filterSelect}
            >
              <option value="">Semua Anggota</option>
              {members.map(m => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="glass-panel" style={styles.tablePanel}>
        {searchedTransactions.length === 0 ? (
          <div style={styles.emptyState}>
            <p>Tidak ada transaksi ditemukan.</p>
          </div>
        ) : (
          <div style={styles.tableResponsive}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Tanggal</th>
                  <th style={styles.th}>Anggota</th>
                  <th style={styles.th}>Kategori</th>
                  <th style={styles.th}>Keterangan</th>
                  <th style={styles.th}>Nominal</th>
                  <th style={{ ...styles.th, textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {searchedTransactions.map((t) => {
                  const catInfo = categories.find(c => c.name.toLowerCase() === t.category.toLowerCase());
                  return (
                    <tr key={t.id} style={styles.tr}>
                      <td style={styles.td}>{t.date}</td>
                      <td style={styles.td}>
                        <span style={styles.memberBadge}>{t.member}</span>
                      </td>
                      <td style={styles.td}>
                        <div style={styles.categoryCell}>
                          <span
                            style={{
                              ...styles.categoryDot,
                              backgroundColor: catInfo ? catInfo.color : '#6b7280'
                            }}
                          ></span>
                          {t.category}
                        </div>
                      </td>
                      <td style={{ ...styles.td, color: 'var(--text-main)' }}>{t.description || '-'}</td>
                      <td
                        style={{
                          ...styles.td,
                          fontWeight: '600',
                          color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-danger)'
                        }}
                      >
                        {t.type === 'income' ? '+' : '-'}{formatIDR(t.amount)}
                      </td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>
                        <div style={styles.actions}>
                          <button
                            onClick={() => handleEditClick(t)}
                            style={{ ...styles.actionBtn, color: 'var(--color-primary)' }}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDeleteClick(t.id)}
                            style={{ ...styles.actionBtn, color: 'var(--color-danger)' }}
                            title="Hapus"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Modal Form */}
      {isFormOpen && (
        <div style={styles.modalOverlay}>
          <div className="glass-panel" style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>{editingId ? 'Edit Transaksi' : 'Tambah Transaksi'}</h3>
              <button onClick={() => setIsFormOpen(false)} style={styles.closeBtn}>✕</button>
            </div>
            
            <form onSubmit={handleSubmit} style={styles.form}>
              {/* Type toggle */}
              <div style={styles.typeToggle}>
                <button
                  type="button"
                  onClick={() => handleInputChange('type', 'expense')}
                  style={{
                    ...styles.toggleBtn,
                    backgroundColor: formData.type === 'expense' ? 'var(--color-danger)' : 'rgba(255,255,255,0.03)',
                    color: '#fff'
                  }}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => handleInputChange('type', 'income')}
                  style={{
                    ...styles.toggleBtn,
                    backgroundColor: formData.type === 'income' ? 'var(--color-success)' : 'rgba(255,255,255,0.03)',
                    color: '#fff'
                  }}
                >
                  Pemasukan
                </button>
              </div>

              {/* Amount */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Nominal (IDR)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  className="form-input"
                  placeholder="cth: 50000"
                  required
                />
              </div>

              {/* Category */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Kategori</label>
                <select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="form-input"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  {filteredCategories.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Member */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Dicatat Oleh</label>
                <select
                  value={formData.memberName}
                  onChange={(e) => handleInputChange('memberName', e.target.value)}
                  className="form-input"
                  required
                >
                  <option value="">Pilih Anggota</option>
                  {members.map(m => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Tanggal</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              {/* Description */}
              <div style={styles.inputGroup}>
                <label style={styles.label}>Keterangan (Opsional)</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="form-input"
                  placeholder="cth: Makan siang Padang"
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="btn btn-secondary"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className={`btn ${formData.type === 'income' ? 'btn-success' : 'btn-danger'}`}
                >
                  Simpan Transaksi
                </button>
              </div>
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
  filterPanel: {
    padding: '20px',
    marginBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  searchWrapper: {
    width: '100%',
  },
  searchInput: {
    width: '100%',
    padding: '12px 18px',
    fontSize: '0.95rem',
  },
  filterRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  filterLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  filterSelect: {
    padding: '10px 14px',
    fontSize: '0.9rem',
  },
  tablePanel: {
    padding: '20px',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '200px',
    color: 'var(--text-dark)',
  },
  tableResponsive: {
    overflowX: 'auto',
    width: '100%',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  th: {
    padding: '16px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    color: 'var(--text-muted)',
    fontWeight: '600',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tr: {
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    transition: 'background-color 0.2s',
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.01)',
    }
  },
  td: {
    padding: '16px 20px',
    color: 'var(--text-muted)',
    fontSize: '0.92rem',
  },
  memberBadge: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    color: '#fff',
    fontWeight: '500',
  },
  categoryCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: '#fff',
    fontWeight: '500',
  },
  categoryDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  actions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '14px',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1.05rem',
    padding: '4px',
    transition: 'transform 0.1s',
    '&:hover': {
      transform: 'scale(1.2)'
    }
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(5px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '16px',
  },
  modal: {
    width: '100%',
    maxWidth: '500px',
    padding: '28px',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  modalTitle: {
    fontSize: '1.25rem',
    color: '#fff',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  typeToggle: {
    display: 'flex',
    gap: '10px',
    marginBottom: '4px',
  },
  toggleBtn: {
    flex: 1,
    padding: '12px',
    border: 'none',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
    fontWeight: '600',
    fontFamily: 'var(--font-primary)',
    fontSize: '0.95rem',
    transition: 'var(--transition-smooth)',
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
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '12px',
  },
};
