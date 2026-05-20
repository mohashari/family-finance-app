const { NextResponse } = require('next/server');
const { getTransactions } = require('../../../../lib/db');
const { getAuthUser } = require('../../../../lib/auth');
const { jsonToCsv } = require('../../../../lib/csv');

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return new Response('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const month = searchParams.get('month');

    let transactions = getTransactions().filter(t => t.familyId === user.familyId);
    
    if (month) {
      transactions = transactions.filter(t => t.date.startsWith(month));
    }

    // Sort by date descending
    transactions.sort((a, b) => b.date.localeCompare(a.date));

    const csvContent = jsonToCsv(transactions);

    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="transaksi-${month || 'semua'}.csv"`,
        'Cache-Control': 'no-cache'
      }
    });

  } catch (error) {
    console.error('Error in export CSV route:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
