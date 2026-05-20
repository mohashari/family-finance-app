const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');

// Make sure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getFilePath(filename) {
  return path.join(DATA_DIR, filename);
}

function readData(filename, defaultData = []) {
  const filePath = getFilePath(filename);
  if (!fs.existsSync(filePath)) {
    writeData(filename, defaultData);
    return defaultData;
  }
  try {
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    if (!rawContent.trim()) {
      return defaultData;
    }
    return JSON.parse(rawContent);
  } catch (error) {
    console.error(`Error reading database file ${filename}:`, error);
    return defaultData;
  }
}

function writeData(filename, data) {
  const filePath = getFilePath(filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error writing database file ${filename}:`, error);
    return false;
  }
}

// Generate default categories if they don't exist
const DEFAULT_CATEGORIES = [
  { id: 'cat-1', name: 'Makanan & Minuman', type: 'expense', color: '#ef4444', icon: 'utensils' },
  { id: 'cat-2', name: 'Transportasi', type: 'expense', color: '#3b82f6', icon: 'car' },
  { id: 'cat-3', name: 'Belanja Bulanan', type: 'expense', color: '#10b981', icon: 'shopping-cart' },
  { id: 'cat-4', name: 'Kesehatan', type: 'expense', color: '#f59e0b', icon: 'heart' },
  { id: 'cat-5', name: 'Pendidikan', type: 'expense', color: '#8b5cf6', icon: 'graduation-cap' },
  { id: 'cat-6', name: 'Hiburan', type: 'expense', color: '#ec4899', icon: 'film' },
  { id: 'cat-7', name: 'Gaji', type: 'income', color: '#10b981', icon: 'wallet' },
  { id: 'cat-8', name: 'Investasi/Dividen', type: 'income', color: '#059669', icon: 'trending-up' },
  { id: 'cat-9', name: 'Bonus', type: 'income', color: '#f59e0b', icon: 'award' },
  { id: 'cat-10', name: 'Lain-lain', type: 'expense', color: '#6b7280', icon: 'more-horizontal' }
];

module.exports = {
  getUsers: () => readData('users.json'),
  saveUsers: (users) => writeData('users.json', users),
  
  getTransactions: () => readData('transactions.json'),
  saveTransactions: (transactions) => writeData('transactions.json', transactions),
  
  getCategories: (familyId) => {
    const categories = readData('categories.json');
    // If empty, save and return default categories
    if (categories.length === 0) {
      writeData('categories.json', DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    // Filter categories that are either default (no familyId) or match the familyId
    return categories.filter(c => !c.familyId || c.familyId === familyId);
  },
  saveCategories: (categories) => writeData('categories.json', categories),
  
  getBudgets: () => readData('budget.json'),
  saveBudgets: (budgets) => writeData('budget.json', budgets)
};
