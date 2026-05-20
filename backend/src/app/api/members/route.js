const { NextResponse } = require('next/server');
const { getUsers } = require('../../../lib/db');
const { getAuthUser } = require('../../../lib/auth');

export async function GET(req) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const allUsers = getUsers();
    // Filter users belonging to the same family
    const familyMembers = allUsers
      .filter(u => u.familyId === user.familyId)
      .map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt
      }));

    return NextResponse.json(familyMembers);
  } catch (error) {
    console.error('Error in members route:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
