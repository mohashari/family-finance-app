const { NextResponse } = require('next/server');
const crypto = require('crypto');
const { getCategories, saveCategories } = require('../../../lib/db');
const { getAuthUser } = require('../../../lib/auth');

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = getCategories(user.familyId);
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error getting categories:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, type, color, icon } = await req.json();

    if (!name || !type) {
      return NextResponse.json(
        { error: 'Nama dan tipe kategori wajib diisi.' },
        { status: 400 }
      );
    }

    const categories = getCategories(user.familyId);
    
    // Check if category name already exists for this family (case insensitive)
    const exists = categories.some(
      c => c.name.toLowerCase() === name.toLowerCase() && c.type === type
    );

    if (exists) {
      return NextResponse.json(
        { error: 'Nama kategori sudah terdaftar untuk tipe ini.' },
        { status: 400 }
      );
    }

    // Load full list to append
    const allCategories = require('../../../lib/db').getCategories(user.familyId); // this will ensure it's initialised
    const allSavedCategories = require('fs').existsSync(
      require('path').join(process.env.DATA_DIR || require('path').join(process.cwd(), 'data'), 'categories.json')
    ) ? JSON.parse(require('fs').readFileSync(
      require('path').join(process.env.DATA_DIR || require('path').join(process.cwd(), 'data'), 'categories.json'), 'utf-8'
    )) : [];

    const newCategory = {
      id: 'cat-' + crypto.randomUUID(),
      familyId: user.familyId,
      name,
      type, // 'income' | 'expense'
      color: color || '#6b7280',
      icon: icon || 'tag'
    };

    allSavedCategories.push(newCategory);
    saveCategories(allSavedCategories);

    return NextResponse.json(newCategory, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
