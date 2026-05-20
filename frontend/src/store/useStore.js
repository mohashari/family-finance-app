import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Setup axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add interceptor to include auth header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finance_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const useStore = create((set, get) => ({
  // Authentication State
  user: JSON.parse(localStorage.getItem('finance_user')) || null,
  token: localStorage.getItem('finance_token') || null,
  isAuthenticated: !!localStorage.getItem('finance_token'),
  authLoading: false,
  authError: null,

  // Transactions State
  transactions: [],
  transactionsLoading: false,
  currentMonth: new Date().toISOString().substring(0, 7), // YYYY-MM
  filters: {
    type: '',
    category: '',
    member: '',
  },

  // Categories State
  categories: [],
  categoriesLoading: false,

  // Budget State
  budgets: [],
  budgetsLoading: false,

  // Members State
  members: [],
  membersLoading: false,

  // --- Auth Actions ---
  login: async (email, password) => {
    set({ authLoading: true, authError: null });
    try {
      const response = await api.post('/api/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('finance_token', token);
      localStorage.setItem('finance_user', JSON.stringify(user));
      
      set({ token, user, isAuthenticated: true, authLoading: false });
      
      // Load app data
      get().fetchCategories();
      get().fetchTransactions();
      get().fetchBudgets();
      get().fetchMembers();
      
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Login gagal. Periksa koneksi Anda.';
      set({ authLoading: false, authError: errorMsg });
      return { success: false, error: errorMsg };
    }
  },

  register: async ({ name, email, password, familyName, familyCode, joinExisting }) => {
    set({ authLoading: true, authError: null });
    try {
      const response = await api.post('/api/auth/register', {
        name,
        email,
        password,
        familyName,
        familyCode,
        joinExisting
      });
      const { token, user } = response.data;

      localStorage.setItem('finance_token', token);
      localStorage.setItem('finance_user', JSON.stringify(user));

      set({ token, user, isAuthenticated: true, authLoading: false });
      
      // Load app data
      get().fetchCategories();
      get().fetchTransactions();
      get().fetchBudgets();
      get().fetchMembers();

      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Registrasi gagal.';
      set({ authLoading: false, authError: errorMsg });
      return { success: false, error: errorMsg };
    }
  },

  logout: () => {
    localStorage.removeItem('finance_token');
    localStorage.removeItem('finance_user');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      transactions: [],
      categories: [],
      budgets: [],
      members: []
    });
  },

  // --- Transactions Actions ---
  setCurrentMonth: (month) => {
    set({ currentMonth: month });
    get().fetchTransactions();
    get().fetchBudgets();
  },

  setFilters: (newFilters) => {
    set({ filters: { ...get().filters, ...newFilters } });
  },

  fetchTransactions: async () => {
    if (!get().isAuthenticated) return;
    set({ transactionsLoading: true });
    try {
      const { type, category, member } = get().filters;
      const params = { month: get().currentMonth };
      if (type) params.type = type;
      if (category) params.category = category;
      if (member) params.member = member;

      const response = await api.get('/api/transactions', { params });
      set({ transactions: response.data, transactionsLoading: false });
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
      set({ transactionsLoading: false });
    }
  },

  addTransaction: async (data) => {
    try {
      const response = await api.post('/api/transactions', data);
      set({ transactions: [response.data, ...get().transactions] });
      // Refetch to ensure sorted order and refresh dashboard charts
      get().fetchTransactions();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal menambahkan transaksi' };
    }
  },

  editTransaction: async (id, data) => {
    try {
      const response = await api.put(`/api/transactions/${id}`, data);
      set({
        transactions: get().transactions.map(t => t.id === id ? response.data : t)
      });
      get().fetchTransactions();
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal mengupdate transaksi' };
    }
  },

  deleteTransaction: async (id) => {
    try {
      await api.delete(`/api/transactions/${id}`);
      set({
        transactions: get().transactions.filter(t => t.id !== id)
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal menghapus transaksi' };
    }
  },

  // --- Categories Actions ---
  fetchCategories: async () => {
    if (!get().isAuthenticated) return;
    set({ categoriesLoading: true });
    try {
      const response = await api.get('/api/categories');
      set({ categories: response.data, categoriesLoading: false });
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      set({ categoriesLoading: false });
    }
  },

  addCategory: async (data) => {
    try {
      const response = await api.post('/api/categories', data);
      set({ categories: [...get().categories, response.data] });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal membuat kategori' };
    }
  },

  // --- Budget Actions ---
  fetchBudgets: async () => {
    if (!get().isAuthenticated) return;
    set({ budgetsLoading: true });
    try {
      const response = await api.get('/api/budget', {
        params: { month: get().currentMonth }
      });
      set({ budgets: response.data, budgetsLoading: false });
    } catch (error) {
      console.error('Failed to fetch budgets:', error);
      set({ budgetsLoading: false });
    }
  },

  setBudget: async (data) => {
    try {
      const response = await api.post('/api/budget', {
        ...data,
        month: get().currentMonth
      });
      const currentBudgets = get().budgets;
      const exists = currentBudgets.some(b => b.id === response.data.id);
      
      if (exists) {
        set({
          budgets: currentBudgets.map(b => b.id === response.data.id ? response.data : b)
        });
      } else {
        set({ budgets: [...currentBudgets, response.data] });
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal mengatur budget' };
    }
  },

  // --- Members Actions ---
  fetchMembers: async () => {
    if (!get().isAuthenticated) return;
    set({ membersLoading: true });
    try {
      const response = await api.get('/api/members');
      set({ members: response.data, membersLoading: false });
    } catch (error) {
      console.error('Failed to fetch members:', error);
      set({ membersLoading: false });
    }
  },

  // --- CSV Export/Import Actions ---
  exportCsv: async () => {
    try {
      const response = await api.get(`/api/export/csv?month=${get().currentMonth}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transaksi-${get().currentMonth}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      return { success: true };
    } catch (error) {
      console.error('CSV Export failed:', error);
      return { success: false };
    }
  },

  importCsv: async (csvText) => {
    try {
      const response = await api.post('/api/import/csv', csvText, {
        headers: {
          'Content-Type': 'text/plain'
        }
      });
      get().fetchTransactions();
      return { success: true, message: response.data.message };
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Gagal mengimpor CSV' };
    }
  }
}));

// Auto-fetch if token exists on load
if (localStorage.getItem('finance_token')) {
  useStore.getState().fetchCategories();
  useStore.getState().fetchTransactions();
  useStore.getState().fetchBudgets();
  useStore.getState().fetchMembers();
}
export { api };
