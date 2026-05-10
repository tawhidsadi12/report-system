// pages/api/admin/users.js
import { sql } from '@vercel/postgres';
import bcrypt from 'bcryptjs';
import { requireAuth } from '../../../lib/auth';

export default async function handler(req, res) {
  const user = await requireAuth(req);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'শুধু অ্যাডমিন এক্সেস করতে পারবেন' });
  }

  // GET: list all users
  if (req.method === 'GET') {
    const result = await sql`
      SELECT u.id, u.phone, u.name, u.role, u.area_name, u.is_active, u.created_at,
             c.name AS created_by_name
      FROM users u
      LEFT JOIN users c ON c.id = u.created_by
      ORDER BY u.created_at DESC
    `;
    return res.status(200).json({ users: result.rows });
  }

  // POST: create user
  if (req.method === 'POST') {
    const { phone, password, name, role, area_name } = req.body;

    if (!phone || !password || !name || !role) {
      return res.status(400).json({ error: 'সব তথ্য দিন' });
    }
    if (!['upozela', 'pouroshova_union', 'unit', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'অবৈধ রোল' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে' });
    }

    try {
      const hash = await bcrypt.hash(password, 12);
      const result = await sql`
        INSERT INTO users (phone, password_hash, name, role, area_name, created_by)
        VALUES (${phone.trim()}, ${hash}, ${name}, ${role}, ${area_name || null}, ${user.id})
        RETURNING id, phone, name, role, area_name, created_at
      `;
      return res.status(201).json({ user: result.rows[0] });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'এই ফোন নম্বর আগেই নিবন্ধিত' });
      }
      console.error(err);
      return res.status(500).json({ error: 'সার্ভার সমস্যা' });
    }
  }

  // PATCH: toggle active status
  if (req.method === 'PATCH') {
    const { id, is_active } = req.body;
    if (!id) return res.status(400).json({ error: 'ID দিন' });

    await sql`UPDATE users SET is_active=${is_active} WHERE id=${id} AND id != ${user.id}`;
    return res.status(200).json({ ok: true });
  }

  // DELETE: remove user
  if (req.method === 'DELETE') {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: 'ID দিন' });
    if (id === user.id) return res.status(400).json({ error: 'নিজেকে মুছতে পারবেন না' });

    await sql`DELETE FROM users WHERE id=${id}`;
    return res.status(200).json({ ok: true });
  }

  return res.status(405).end();
}
