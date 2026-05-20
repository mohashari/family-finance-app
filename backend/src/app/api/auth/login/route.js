const { NextResponse } = require('next/server');
const { getUsers } = require('../../../../lib/db');
const { comparePassword, generateToken } = require('../../../../lib/auth');

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || !comparePassword(password, user.password)) {
      return NextResponse.json(
        { error: 'Email atau password salah.' },
        { status: 400 }
      );
    }

    const token = generateToken(user);

    return NextResponse.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        familyId: user.familyId,
        familyName: user.familyName,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Error in login route:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
