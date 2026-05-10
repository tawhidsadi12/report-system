// pages/api/auth/me.js
import { requireAuth } from '../../../lib/auth';

export default async function handler(req, res) {
  const user = await requireAuth(req);
  if (!user) return res.status(401).json({ error: 'লগইন করুন' });
  return res.status(200).json({ user });
}
