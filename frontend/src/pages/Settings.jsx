import React, { useState, useRef } from 'react';
import { useStore } from '../store/useStore';

export default function Settings() {
  const { exportCsv, importCsv } = useStore();
  
  const [importStatus, setImportStatus] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleExport = async () => {
    const res = await exportCsv();
    if (res.success) {
      alert('Data transaksi bulan ini berhasil diunduh dalam format CSV!');
    } else {
      alert('Gagal mendownload data CSV.');
    }
  };

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      alert('Hanya file .csv yang diperbolehkan.');
      return;
    }

    setImportLoading(true);
    setImportStatus('Membaca file CSV...');

    const reader = new FileReader();
    reader.onload = async (event) => {
      const csvText = event.target.result;
      setImportStatus('Mengirim data ke server...');
      
      const res = await importCsv(csvText);
      setImportLoading(false);
      
      if (res.success) {
        setImportStatus('');
        alert(res.message || 'Import data transaksi sukses!');
      } else {
        setImportStatus('');
        alert(res.error || 'Gagal mengimpor file CSV.');
      }
    };

    reader.onerror = () => {
      setImportLoading(false);
      setImportStatus('');
      alert('Gagal membaca file lokal.');
    };

    reader.readAsText(file);
    // Reset file input value
    e.target.value = '';
  };

  return (
    <div style={styles.container}>
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>Pengaturan & Integrasi</h1>
          <p style={styles.subtitle}>Kelola ekspor-impor data dan sambungan cloud spreadsheet</p>
        </div>
      </div>

      <div style={styles.grid}>
        {/* CSV Import/Export Panel */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>Manajemen Data CSV</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
            Ekspor data transaksi untuk dianalisis di Excel/Google Sheet, atau impor transaksi dari file eksternal.
          </p>

          <div style={styles.actionsContainer}>
            {/* Export */}
            <div style={styles.actionCard}>
              <div style={styles.actionLeft}>
                <span style={{ fontSize: '1.8rem' }}>📥</span>
                <div>
                  <h4 style={styles.actionTitle}>Ekspor Data Bulan Ini</h4>
                  <p style={styles.actionDesc}>Unduh semua catatan transaksi bulan aktif ini ke file CSV.</p>
                </div>
              </div>
              <button onClick={handleExport} className="btn btn-secondary" style={styles.actionBtn}>
                Ekspor ke CSV
              </button>
            </div>

            {/* Import */}
            <div style={styles.actionCard}>
              <div style={styles.actionLeft}>
                <span style={{ fontSize: '1.8rem' }}>📤</span>
                <div>
                  <h4 style={styles.actionTitle}>Impor Data Transaksi</h4>
                  <p style={styles.actionDesc}>Unggah file CSV berisi data transaksi untuk ditambahkan ke database.</p>
                </div>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv"
                  style={{ display: 'none' }}
                />
                <button
                  onClick={handleImportClick}
                  className="btn btn-primary"
                  style={styles.actionBtn}
                  disabled={importLoading}
                >
                  {importLoading ? 'Memproses...' : 'Impor dari CSV'}
                </button>
              </div>
            </div>
            
            {importStatus && (
              <div style={styles.statusBox}>
                <span className="pulse">⏳ {importStatus}</span>
              </div>
            )}
          </div>

          <div style={styles.formatGuidelines}>
            <h5 style={styles.formatTitle}>Panduan Format File Impor CSV:</h5>
            <p style={styles.formatDesc}>
              File CSV Anda harus menyertakan baris judul (header) dengan kolom minimum berikut:
            </p>
            <div style={styles.tableCode}>
              <code>Tanggal, Tipe, Kategori, Nominal, Keterangan, Anggota Keluarga</code>
            </div>
            <p style={styles.formatDesc}>
              * Kolom <b>Tipe</b> bernilai "Pemasukan" atau "Pengeluaran".<br />
              * Kolom <b>Nominal</b> hanya angka murni (tanpa format titik/koma ribuan).
            </p>
          </div>
        </div>

        {/* Cloud Sheet Integration (Nice to Have) Panel */}
        <div className="glass-panel" style={styles.sidebarPanel}>
          <h3 style={styles.panelTitle}>Integrasi Cloud Sheet 🌟</h3>
          <span style={styles.badge}>Nice to Have</span>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '14px 0 20px 0' }}>
            Hubungkan FamiFund langsung ke Google Sheets atau Microsoft Excel Online untuk sync transaksi otomatis.
          </p>

          <div style={styles.integrationList}>
            {/* Google Sheets */}
            <div style={styles.integrationItem}>
              <div style={styles.integrationHeader}>
                <span style={styles.integrationName}>🟢 Google Sheets Sync</span>
                <span style={styles.statusBadge}>Siap Dikonfigurasi</span>
              </div>
              <p style={styles.integrationDesc}>
                Mengirim dan mencatat riwayat transaksi secara real-time ke spreadsheet Google Drive Anda.
              </p>
            </div>

            {/* Microsoft Excel */}
            <div style={styles.integrationItem}>
              <div style={styles.integrationHeader}>
                <span style={styles.integrationName}>🔵 Microsoft Excel Sync</span>
                <span style={styles.statusBadge}>Siap Dikonfigurasi</span>
              </div>
              <p style={styles.integrationDesc}>
                Sinkronisasi otomatis riwayat keuangan ke buku kerja Microsoft OneDrive Anda.
              </p>
            </div>
          </div>

          <div style={styles.setupInfoBox}>
            <h5 style={styles.setupTitle}>Persyaratan Setup Cloud:</h5>
            <p style={styles.setupDesc}>
              Untuk mengaktifkan integrasi, isi variabel berikut pada environment server (.env):
            </p>
            <pre style={styles.preCode}>
{`ENABLE_GOOGLE_SHEETS=true
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-secret
GOOGLE_SPREADSHEET_ID=your-sheet-id`}
            </pre>
            <p style={styles.setupDesc}>
              Aplikasi telah menyertakan API modul siap pakai di backend (/api/sheets).
            </p>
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
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: '28px',
    right: '28px',
    fontSize: '0.7rem',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    color: 'var(--color-primary)',
    padding: '4px 10px',
    borderRadius: '10px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  panelTitle: {
    fontSize: '1.2rem',
    color: '#fff',
    marginBottom: '10px',
  },
  actionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '28px',
  },
  actionCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    padding: '20px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(255,255,255,0.03)',
    flexWrap: 'wrap',
    gap: '16px',
  },
  actionLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
  },
  actionTitle: {
    fontSize: '0.98rem',
    color: '#fff',
    fontWeight: '600',
  },
  actionDesc: {
    fontSize: '0.82rem',
    color: 'var(--text-dark)',
    marginTop: '3px',
  },
  actionBtn: {
    padding: '10px 18px',
    fontSize: '0.88rem',
  },
  statusBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    padding: '12px',
    borderRadius: 'var(--border-radius-sm)',
    textAlign: 'center',
    fontSize: '0.88rem',
    color: 'var(--color-primary)',
    border: '1px solid var(--border-color)',
  },
  formatGuidelines: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    padding: '20px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  formatTitle: {
    fontSize: '0.9rem',
    color: '#fff',
    fontWeight: '600',
    marginBottom: '8px',
  },
  formatDesc: {
    fontSize: '0.82rem',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    marginBottom: '10px',
  },
  tableCode: {
    backgroundColor: 'var(--bg-input)',
    padding: '10px 14px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid var(--border-color)',
    fontFamily: 'monospace',
    fontSize: '0.82rem',
    color: 'var(--color-success)',
    margin: '10px 0',
  },
  integrationList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '24px',
  },
  integrationItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    padding: '16px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(255,255,255,0.03)',
  },
  integrationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '6px',
  },
  integrationName: {
    fontSize: '0.88rem',
    fontWeight: '600',
    color: '#fff',
  },
  statusBadge: {
    fontSize: '0.72rem',
    color: 'var(--text-dark)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: '2px 8px',
    borderRadius: '6px',
  },
  integrationDesc: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  setupInfoBox: {
    backgroundColor: 'rgba(99, 102, 241, 0.03)',
    border: '1px solid rgba(99, 102, 241, 0.08)',
    padding: '16px',
    borderRadius: 'var(--border-radius-sm)',
  },
  setupTitle: {
    fontSize: '0.85rem',
    color: '#fff',
    fontWeight: '600',
    marginBottom: '8px',
  },
  setupDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
    marginBottom: '8px',
  },
  preCode: {
    backgroundColor: 'var(--bg-input)',
    padding: '10px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    fontSize: '0.72rem',
    color: 'var(--text-muted)',
    border: '1px solid var(--border-color)',
    whiteSpace: 'pre-wrap',
  },
};
