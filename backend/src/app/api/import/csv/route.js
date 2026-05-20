const { NextResponse } = require('next/server');
const crypto = require('crypto');
const { getTransactions, saveTransactions } = require('../../../../lib/db');
const { getAuthUser } = require('../../../../lib/auth');
const { parseCsv } = require('../../../../lib/csv');

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const csvText = await req.text();
    if (!csvText || !csvText.trim()) {
      return NextResponse.json({ error: 'Data CSV kosong.' }, { status: 400 });
    }

    const parsedTransactions = parseCsv(csvText);
    if (parsedTransactions.length === 0) {
      return NextResponse.json({ error: 'Format CSV tidak dikenali atau tidak ada data.' }, { status: 400 });
    }

    const currentTransactions = getTransactions();

    const newTransactions = parsedTransactions.map(t => ({
      id: crypto.randomUUID(),
      familyId: user.familyId,
      userId: user.id,
      type: t.type,
      amount: t.amount,
      category: t.category,
      description: t.description || '',
      member: t.member || user.name,
      date: t.date,
      createdAt: new Date().toISOString()
    }));

    // Add them to the list
    currentTransactions.push(...newTransactions);
    saveTransactions(currentTransactions);

    return NextResponse.json({
      message: `Berhasil mengimpor ${newTransactions.length} transaksi.`,
      count: newTransactions.length
    });

  } catch (error) {
    console.error('Error in import CSV route:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
