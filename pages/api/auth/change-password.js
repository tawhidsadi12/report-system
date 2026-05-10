// pages/api/auth/change-password.js
import { sql } from '@vercel/postgres';
import bcrypt from 'bcryptjs';
import { requireAuth } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const user = await requireAuth(req);
  if (!user) return res.status(401).json({ error: 'লগইন করুন' });

  const { current_password, new_password } = req.body;
  if (!current_password || !new_password) {
    return res.status(400).json({ error: 'সব তথ্য দিন' });
  }
  if (new_password.length < 6) {
    return res.status(400).json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে' });
  }

  const result = await sql`SELECT password_hash FROM users WHERE id=${user.id}`;
  const valid = await bcrypt.compare(current_password, result.rows[0].password_hash);
  if (!valid) return res.status(401).json({ error: 'বর্তমান পাসওয়ার্ড ভুল' });

  const hash = await bcrypt.hash(new_password, 12);
  await sql`UPDATE users SET password_hash=${hash} WHERE id=${user.id}`;
  return res.status(200).json({ ok: true });
}
