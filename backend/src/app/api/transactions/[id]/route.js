const { NextResponse } = require('next/server');
const { getTransactions, saveTransactions } = require('../../../../lib/db');
const { getAuthUser } = require('../../../../lib/auth');

export async function PUT(req, { params }) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const { type, amount, category, description, date, memberName } = await req.json();

    const transactions = getTransactions();
    const index = transactions.findIndex(t => t.id === id && t.familyId === user.familyId);

    if (index === -1) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan.' }, { status: 404 });
    }

    const updatedTransaction = {
      ...transactions[index],
      type: type || transactions[index].type,
      amount: amount !== undefined ? Number(amount) : transactions[index].amount,
      category: category || transactions[index].category,
      description: description !== undefined ? description : transactions[index].description,
      member: memberName || transactions[index].member,
      date: date || transactions[index].date,
      updatedAt: new Date().toISOString()
    };

    transactions[index] = updatedTransaction;
    saveTransactions(transactions);

    return NextResponse.json(updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    const transactions = getTransactions();
    const index = transactions.findIndex(t => t.id === id && t.familyId === user.familyId);

    if (index === -1) {
      return NextResponse.json({ error: 'Transaksi tidak ditemukan.' }, { status: 404 });
    }

    transactions.splice(index, 1);
    saveTransactions(transactions);

    return NextResponse.json({ message: 'Transaksi berhasil dihapus.' });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
