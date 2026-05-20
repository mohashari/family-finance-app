const { NextResponse } = require('next/server');
const crypto = require('crypto');
const { getTransactions, saveTransactions } = require('../../../lib/db');
const { getAuthUser } = require('../../../lib/auth');

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month'); // YYYY-MM
    const category = searchParams.get('category');
    const type = searchParams.get('type'); // income, expense
    const member = searchParams.get('member');

    let transactions = getTransactions().filter(t => t.familyId === user.familyId);

    // Apply filters
    if (month) {
      transactions = transactions.filter(t => t.date.startsWith(month));
    }
    if (category) {
      transactions = transactions.filter(t => t.category.toLowerCase() === category.toLowerCase());
    }
    if (type) {
      transactions = transactions.filter(t => t.type === type);
    }
    if (member) {
      transactions = transactions.filter(t => t.member === member || t.userId === member);
    }

    // Sort by date descending, then by createdAt descending
    transactions.sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.createdAt.localeCompare(a.createdAt);
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Error getting transactions:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, amount, category, description, date, memberName } = await req.json();

    if (!type || !amount || !category || !date) {
      return NextResponse.json(
        { error: 'Tipe, nominal, kategori, dan tanggal wajib diisi.' },
        { status: 400 }
      );
    }

    const transactions = getTransactions();
    const newTransaction = {
      id: crypto.randomUUID(),
      familyId: user.familyId,
      userId: user.id,
      type, // 'income' | 'expense'
      amount: Number(amount),
      category,
      description: description || '',
      member: memberName || user.name, // Fallback to current user's name
      date, // YYYY-MM-DD
      createdAt: new Date().toISOString()
    };

    transactions.push(newTransaction);
    saveTransactions(transactions);

    return NextResponse.json(newTransaction, { status: 201 });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
