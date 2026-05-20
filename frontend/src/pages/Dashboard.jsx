import React, { useMemo } from 'react';
import { useStore } from '../store/useStore';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Dashboard() {
  const { transactions, categories, budgets, currentMonth, setCurrentMonth, user } = useStore();

  // Format currency
  const formatIDR = (num) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(num);
  };

  // 1. Calculate Monthly Totals
  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    transactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    });
    return {
      income,
      expense,
      balance: income - expense
    };
  }, [transactions]);

  // 2. Prepare Category Pie Chart Data
  const pieChartData = useMemo(() => {
    const expensesByCategory = {};
    
    // Sum by category
    transactions.forEach(t => {
      if (t.type === 'expense') {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      }
    });

    return Object.entries(expensesByCategory).map(([name, value]) => {
      // Find category color
      const catInfo = categories.find(c => c.name.toLowerCase() === name.toLowerCase());
      return {
        name,
        value,
        color: catInfo ? catInfo.color : '#6b7280'
      };
    }).sort((a, b) => b.value - a.value);
  }, [transactions, categories]);

  // 3. Prepare Daily Trend Area Chart Data
  const trendData = useMemo(() => {
    const dailyData = {};
    
    // Initialize days of the month (e.g. 1 to 31)
    const [year, monthStr] = currentMonth.split('-');
    const daysInMonth = new Date(year, monthStr, 0).getDate();
    
    for (let d = 1; d <= daysInMonth; d++) {
      const dayKey = `${year}-${monthStr}-${String(d).padStart(2, '0')}`;
      dailyData[dayKey] = { day: String(d), income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      if (dailyData[t.date]) {
        if (t.type === 'income') {
          dailyData[t.date].income += t.amount;
        } else {
          dailyData[t.date].expense += t.amount;
        }
      }
    });

    return Object.values(dailyData);
  }, [transactions, currentMonth]);

  // 4. Prepare Budget Progress
  const budgetProgress = useMemo(() => {
    return budgets.map(b => {
      // Find total spent in this category
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category.toLowerCase() === b.category.toLowerCase())
        .reduce((sum, t) => sum + t.amount, 0);

      const percent = b.amount > 0 ? (spent / b.amount) * 100 : 0;
      
      const catInfo = categories.find(c => c.name.toLowerCase() === b.category.toLowerCase());

      return {
        category: b.category,
        limit: b.amount,
        spent,
        percent,
        color: catInfo ? catInfo.color : '#6366f1'
      };
    }).sort((a, b) => b.percent - a.percent);
  }, [budgets, transactions, categories]);

  return (
    <div style={styles.container}>
      {/* Upper bar with header & Month selector */}
      <div style={styles.topBar}>
        <div>
          <h1 style={styles.title}>Dashboard Keuangan</h1>
          <p style={styles.subtitle}>Ringkasan keuangan {user?.familyName || 'Keluarga'}</p>
        </div>
        <div style={styles.monthSelectorContainer}>
          <label style={styles.monthLabel}>Pilih Bulan:</label>
          <input
            type="month"
            value={currentMonth}
            onChange={(e) => setCurrentMonth(e.target.value)}
            className="form-input"
            style={styles.monthInput}
          />
        </div>
      </div>

      {/* Main Widgets Cards */}
      <div className="card-grid">
        {/* Income Card */}
        <div className="glass-panel" style={styles.summaryCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>Total Pemasukan</span>
            <div style={{ ...styles.cardIconCircle, backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <polyline points="19 12 12 19 5 12"></polyline>
              </svg>
            </div>
          </div>
          <h2 style={{ ...styles.cardValue, color: 'var(--color-success)' }}>{formatIDR(totals.income)}</h2>
          <p style={styles.cardFooter}>Bulan {currentMonth}</p>
        </div>

        {/* Expense Card */}
        <div className="glass-panel" style={styles.summaryCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>Total Pengeluaran</span>
            <div style={{ ...styles.cardIconCircle, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="2.5">
                <line x1="12" y1="19" x2="12" y2="5"></line>
                <polyline points="5 12 12 5 19 12"></polyline>
              </svg>
            </div>
          </div>
          <h2 style={{ ...styles.cardValue, color: 'var(--color-danger)' }}>{formatIDR(totals.expense)}</h2>
          <p style={styles.cardFooter}>Bulan {currentMonth}</p>
        </div>

        {/* Balance Card */}
        <div className="glass-panel" style={styles.summaryCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardTitle}>Saldo Bersih</span>
            <div style={{ ...styles.cardIconCircle, backgroundColor: 'rgba(99, 102, 241, 0.1)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </div>
          </div>
          <h2 style={{ ...styles.cardValue, color: totals.balance >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {formatIDR(totals.balance)}
          </h2>
          <p style={styles.cardFooter}>Bulan {currentMonth}</p>
        </div>
      </div>

      {/* Charts Section */}
      <div style={styles.chartsGrid}>
        {/* Trend Area Chart */}
        <div className="glass-panel" style={styles.chartPanel}>
          <h3 style={styles.panelTitle}>Arus Keuangan Harian</h3>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-danger)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-danger)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="var(--text-dark)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-dark)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8 }}
                  labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                />
                <Area type="monotone" name="Pemasukan" dataKey="income" stroke="var(--color-success)" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} />
                <Area type="monotone" name="Pengeluaran" dataKey="expense" stroke="var(--color-danger)" fillOpacity={1} fill="url(#colorExp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Category Breakdown */}
        <div className="glass-panel" style={styles.chartPanel}>
          <h3 style={styles.panelTitle}>Distribusi Pengeluaran</h3>
          {pieChartData.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Belum ada data pengeluaran bulan ini.</p>
            </div>
          ) : (
            <div style={styles.pieContainer}>
              <div style={{ width: '100%', height: 200 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatIDR(value)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={styles.legendContainer}>
                {pieChartData.slice(0, 4).map((entry, index) => (
                  <div key={index} style={styles.legendItem}>
                    <div style={{ ...styles.legendIndicator, backgroundColor: entry.color }}></div>
                    <span style={styles.legendName}>{entry.name}</span>
                    <span style={styles.legendValue}>{formatIDR(entry.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Budgets & Recent Transactions grid */}
      <div style={styles.bottomGrid}>
        {/* Budget Alert Panel */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>Monitoring Anggaran</h3>
          {budgetProgress.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Belum ada kategori anggaran diatur untuk bulan ini.</p>
            </div>
          ) : (
            <div style={styles.budgetList}>
              {budgetProgress.map((item, index) => (
                <div key={index} style={styles.budgetItem}>
                  <div style={styles.budgetMeta}>
                    <span style={styles.budgetName}>{item.category}</span>
                    <span style={styles.budgetValue}>
                      {formatIDR(item.spent)} / <span style={{ color: 'var(--text-muted)' }}>{formatIDR(item.limit)}</span>
                    </span>
                  </div>
                  <div style={styles.progressContainer}>
                    <div
                      style={{
                        ...styles.progressBar,
                        width: `${Math.min(item.percent, 100)}%`,
                        backgroundColor: item.percent > 100 ? 'var(--color-danger)' : item.color
                      }}
                    ></div>
                  </div>
                  <div style={styles.budgetAlert}>
                    {item.percent > 100 ? (
                      <span style={{ color: 'var(--color-danger)', fontSize: '0.78rem', fontWeight: 'bold' }}>
                        ⚠️ Melampaui anggaran sebesar {Math.round(item.percent - 100)}%!
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        Tersisa {formatIDR(item.limit - item.spent)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Transactions Panel */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>Transaksi Terakhir</h3>
          {transactions.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Belum ada data transaksi.</p>
            </div>
          ) : (
            <div style={styles.recentList}>
              {transactions.slice(0, 5).map((t, index) => (
                <div key={index} style={styles.recentItem}>
                  <div style={styles.recentLeft}>
                    <div
                      style={{
                        ...styles.iconWrapper,
                        backgroundColor: t.type === 'income' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-danger)'
                      }}
                    >
                      {t.type === 'income' ? '+' : '-'}
                    </div>
                    <div>
                      <h4 style={styles.recentText}>{t.description || t.category}</h4>
                      <p style={styles.recentMeta}>{t.date} • {t.member}</p>
                    </div>
                  </div>
                  <span
                    style={{
                      ...styles.recentAmount,
                      color: t.type === 'income' ? 'var(--color-success)' : 'var(--color-danger)'
                    }}
                  >
                    {t.type === 'income' ? '+' : '-'}{formatIDR(t.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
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
    fontWeight: '500',
  },
  monthInput: {
    width: '180px',
    padding: '10px 14px',
  },
  summaryCard: {
    padding: '24px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  cardTitle: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
  },
  cardIconCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardValue: {
    fontSize: '2rem',
    fontWeight: '800',
    marginBottom: '6px',
    letterSpacing: '-0.02em',
  },
  cardFooter: {
    fontSize: '0.78rem',
    color: 'var(--text-dark)',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '24px',
    marginBottom: '24px',
  },
  chartPanel: {
    padding: '24px',
    minHeight: '380px',
  },
  panelTitle: {
    fontSize: '1.15rem',
    marginBottom: '20px',
    color: '#fff',
  },
  emptyState: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '240px',
    color: 'var(--text-dark)',
    fontSize: '0.95rem',
  },
  pieContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  legendContainer: {
    width: '100%',
    marginTop: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.85rem',
  },
  legendIndicator: {
    width: '10px',
    height: '10px',
    borderRadius: '2px',
    marginRight: '10px',
  },
  legendName: {
    color: 'var(--text-muted)',
    flex: 1,
  },
  legendValue: {
    color: '#fff',
    fontWeight: '600',
  },
  bottomGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
  },
  panel: {
    padding: '24px',
    minHeight: '380px',
  },
  budgetList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  budgetItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  budgetMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
    fontSize: '0.88rem',
  },
  budgetName: {
    color: '#fff',
    fontWeight: '500',
  },
  budgetValue: {
    fontWeight: '600',
  },
  progressContainer: {
    height: '6px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    overflow: 'hidden',
    marginBottom: '4px',
  },
  progressBar: {
    height: '100%',
    borderRadius: '10px',
    transition: 'width 0.4s ease-in-out',
  },
  budgetAlert: {
    textAlign: 'right',
  },
  recentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  recentItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 14px',
    borderRadius: 'var(--border-radius-sm)',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.02)',
  },
  recentLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  iconWrapper: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '1.1rem',
  },
  recentText: {
    fontSize: '0.9rem',
    fontWeight: '500',
    color: '#fff',
  },
  recentMeta: {
    fontSize: '0.78rem',
    color: 'var(--text-dark)',
    marginTop: '2px',
  },
  recentAmount: {
    fontWeight: '600',
    fontSize: '0.95rem',
  },
};
