// pages/api/reports/index.js
import { sql } from '@vercel/postgres';
import { requireAuth } from '../../../lib/auth';

const ROLE_TYPES = {
  unit: ['unit_male', 'unit_female'],
  pouroshova_union: ['pouroshova_union'],
  upozela: ['upozela', 'unit_male', 'unit_female', 'pouroshova_union'],
  admin: ['unit_male', 'unit_female', 'pouroshova_union', 'upozela'],
};

export default async function handler(req, res) {
  const user = await requireAuth(req);
  if (!user) return res.status(401).json({ error: 'লগইন করুন' });

  // GET: fetch reports (role-filtered)
  if (req.method === 'GET') {
    let result;
    if (user.role === 'admin') {
      result = await sql`
        SELECT r.*, u.name as submitter_name, u.area_name as submitter_area, u.role as submitter_role
        FROM reports r JOIN users u ON u.id = r.submitted_by
        ORDER BY r.submitted_at DESC LIMIT 200
      `;
    } else {
      result = await sql`
        SELECT r.*, u.name as submitter_name, u.area_name as submitter_area
        FROM reports r JOIN users u ON u.id = r.submitted_by
        WHERE r.submitted_by = ${user.id}
        ORDER BY r.submitted_at DESC LIMIT 100
      `;
    }
    return res.status(200).json({ reports: result.rows });
  }

  // POST: submit report
  if (req.method === 'POST') {
    const { type, data, report_month } = req.body;

    if (!type || !data) return res.status(400).json({ error: 'type এবং data দিন' });

    const allowed = ROLE_TYPES[user.role] || [];
    if (!allowed.includes(type)) {
      return res.status(403).json({ error: 'এই রিপোর্ট জমা দেওয়ার অনুমতি নেই' });
    }

    const result = await sql`
      INSERT INTO reports (type, submitted_by, area_name, report_month, data)
      VALUES (${type}, ${user.id}, ${user.area_name}, ${report_month || null}, ${JSON.stringify(data)})
      RETURNING id, submitted_at
    `;
    return res.status(201).json({ report: result.rows[0] });
  }

  return res.status(405).end();
}
