const { NextResponse } = require('next/server');
const crypto = require('crypto');
const { getUsers, saveUsers } = require('../../../../lib/db');
const { hashPassword, generateToken } = require('../../../../lib/auth');

export async function POST(req) {
  try {
    const { name, email, password, familyName, familyCode, joinExisting } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nama, email, dan password wajib diisi.' },
        { status: 400 }
      );
    }

    const users = getUsers();
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar.' },
        { status: 400 }
      );
    }

    let familyId;
    let finalFamilyName;

    if (joinExisting) {
      if (!familyCode) {
        return NextResponse.json(
          { error: 'Kode Keluarga wajib diisi jika ingin bergabung dengan keluarga yang sudah ada.' },
          { status: 400 }
        );
      }
      
      // Find another user with this familyId to verify it exists
      const targetUser = users.find(u => u.familyId === familyCode);
      if (!targetUser) {
        return NextResponse.json(
          { error: 'Kode Keluarga tidak ditemukan.' },
          { status: 404 }
        );
      }
      familyId = familyCode;
      finalFamilyName = targetUser.familyName || 'Keluarga Bersama';
    } else {
      if (!familyName) {
        return NextResponse.json(
          { error: 'Nama Keluarga wajib diisi.' },
          { status: 400 }
        );
      }
      // Generate a unique 6-character family code/ID
      familyId = 'FAM-' + crypto.randomBytes(3).toString('hex').toUpperCase();
      finalFamilyName = familyName;
    }

    const newUser = {
      id: crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      password: hashPassword(password),
      familyId,
      familyName: finalFamilyName,
      role: joinExisting ? 'member' : 'admin', // First creator is admin
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    const token = generateToken(newUser);

    return NextResponse.json({
      message: 'Registrasi berhasil',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        familyId: newUser.familyId,
        familyName: newUser.familyName,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Error in register route:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server.' },
      { status: 500 }
    );
  }
}
