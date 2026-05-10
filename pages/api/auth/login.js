// pages/api/auth/login.js
import { sql } from '@vercel/postgres';
import bcrypt from 'bcryptjs';
import { signToken } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ error: 'ফোন নম্বর এবং পাসওয়ার্ড দিন' });
  }

  try {
    const result = await sql`
      SELECT id, phone, password_hash, name, role, area_name, is_active
      FROM users WHERE phone = ${phone.trim()}
    `;

    const user = result.rows[0];

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'ফোন নম্বর বা পাসওয়ার্ড ভুল' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'ফোন নম্বর বা পাসওয়ার্ড ভুল' });
    }

    const token = await signToken({
      id: user.id,
      phone: user.phone,
      name: user.name,
      role: user.role,
      area_name: user.area_name,
    });

    res.setHeader(
      'Set-Cookie',
      `auth_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 24 * 3600}${
        process.env.NODE_ENV === 'production' ? '; Secure' : ''
      }`
    );

    return res.status(200).json({
      user: { id: user.id, name: user.name, role: user.role, area_name: user.area_name },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'সার্ভার সমস্যা' });
  }
}
