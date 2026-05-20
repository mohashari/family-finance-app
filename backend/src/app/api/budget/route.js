const { NextResponse } = require('next/server');
const crypto = require('crypto');
const { getBudgets, saveBudgets } = require('../../../lib/db');
const { getAuthUser } = require('../../../lib/auth');

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month'); // YYYY-MM

    let budgets = getBudgets().filter(b => b.familyId === user.familyId);

    if (month) {
      budgets = budgets.filter(b => b.month === month);
    }

    return NextResponse.json(budgets);
  } catch (error) {
    console.error('Error getting budgets:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { category, amount, month } = await req.json();

    if (!category || amount === undefined || !month) {
      return NextResponse.json(
        { error: 'Kategori, nominal budget, dan bulan wajib diisi.' },
        { status: 400 }
      );
    }

    const budgets = getBudgets();
    
    // Check if budget for this category and month already exists for this family
    const existingIndex = budgets.findIndex(
      b => b.familyId === user.familyId && b.category === category && b.month === month
    );

    if (existingIndex > -1) {
      // Update
      budgets[existingIndex].amount = Number(amount);
      budgets[existingIndex].updatedAt = new Date().toISOString();
      saveBudgets(budgets);
      return NextResponse.json(budgets[existingIndex]);
    } else {
      // Create new
      const newBudget = {
        id: crypto.randomUUID(),
        familyId: user.familyId,
        category,
        amount: Number(amount),
        month, // YYYY-MM
        createdAt: new Date().toISOString()
      };
      budgets.push(newBudget);
      saveBudgets(budgets);
      return NextResponse.json(newBudget, { status: 201 });
    }
  } catch (error) {
    console.error('Error setting budget:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
