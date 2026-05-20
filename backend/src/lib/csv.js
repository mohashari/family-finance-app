// Simple CSV utility to avoid extra heavy libraries and compatibility issues

function jsonToCsv(transactions) {
  const headers = ['Tanggal', 'Tipe', 'Kategori', 'Nominal', 'Keterangan', 'Anggota Keluarga', 'Dibuat Pada'];
  
  const rows = transactions.map(t => {
    // Escape quotes and wrap in quotes if contains comma
    const escape = (val) => {
      if (val === undefined || val === null) return '';
      const str = String(val).replace(/"/g, '""');
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str}"`;
      }
      return str;
    };

    return [
      t.date,
      t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      escape(t.category),
      t.amount,
      escape(t.description),
      escape(t.member),
      t.createdAt
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

function parseCsv(csvText) {
  const lines = csvText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Parse header
  const headers = parseCsvLine(lines[0]);
  
  const result = [];
  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length < 4) continue; // Must have at least basic columns

    // Map headers (case-insensitive checks) to transaction properties
    const row = {};
    headers.forEach((header, index) => {
      const val = values[index] || '';
      const key = header.toLowerCase().trim();
      
      if (key.includes('tanggal') || key.includes('date')) {
        row.date = val;
      } else if (key.includes('tipe') || key.includes('type')) {
        row.type = (val.toLowerCase().includes('masuk') || val.toLowerCase() === 'income') ? 'income' : 'expense';
      } else if (key.includes('kategori') || key.includes('category')) {
        row.category = val;
      } else if (key.includes('nominal') || key.includes('amount') || key.includes('jumlah')) {
        row.amount = Number(val.replace(/[^0-9.-]/g, '')) || 0;
      } else if (key.includes('keterangan') || key.includes('description') || key.includes('deskripsi')) {
        row.description = val;
      } else if (key.includes('anggota') || key.includes('member') || key.includes('nama')) {
        row.member = val;
      }
    });

    // Validations
    if (!row.date) {
      // Try YYYY-MM-DD
      row.date = new Date().toISOString().split('T')[0];
    }
    if (!row.category) {
      row.category = 'Lain-lain';
    }
    if (!row.amount) {
      row.amount = 0;
    }
    if (!row.type) {
      row.type = 'expense';
    }

    result.push(row);
  }

  return result;
}

// Helper to handle commas inside quotes
function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      // Handle escaped quotes
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

module.exports = {
  jsonToCsv,
  parseCsv
};
