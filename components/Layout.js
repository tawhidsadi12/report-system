// components/Layout.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Layout({ children, requiredRole }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (!data.user) { router.push('/'); return; }
        if (requiredRole && data.user.role !== requiredRole && data.user.role !== 'admin') {
          router.push('/'); return;
        }
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => router.push('/'));
  }, []);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f7f5' }}>
      <div style={{ textAlign: 'center', color: '#1a6b3a' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
        <p style={{ fontFamily: 'Noto Sans Bengali', fontSize: 14 }}>লোড হচ্ছে...</p>
      </div>
    </div>
  );

  const roleLabel = { admin: 'অ্যাডমিন', upozela: 'উপজেলা', pouroshova_union: 'পৌরসভা/ইউনিয়ন', unit: 'ইউনিট' };
  const roleColor = { admin: '#1a6b3a', upozela: '#1a6b3a', pouroshova_union: '#1a2e5a', unit: '#7a2e1a' };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top nav */}
      <header style={hdr}>
        <div style={hdrInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 22 }}>📋</span>
            <div>
              <div style={{ fontFamily: "'Noto Serif Bengali', serif", fontWeight: 700, fontSize: 16, color: 'white' }}>
                রিপোর্ট সিস্টেম
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>সংগঠনের মাসিক রিপোর্ট পোর্টাল</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: 'white', fontWeight: 600 }}>{user.name}</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>{user.area_name}</div>
            </div>
            <span style={{ ...badge, background: roleColor[user.role] || '#555' }}>
              {roleLabel[user.role]}
            </span>
            <button onClick={logout} style={logoutBtn}>বের হন</button>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main style={{ flex: 1, padding: '24px 20px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        {children}
      </main>
    </div>
  );
}

const hdr = {
  background: 'linear-gradient(135deg, #1a2e5a 0%, #1a6b3a 100%)',
  position: 'sticky', top: 0, zIndex: 100,
  boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
};
const hdrInner = {
  maxWidth: 1200, margin: '0 auto', padding: '12px 20px',
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
};
const badge = {
  padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
  color: 'white', border: '1px solid rgba(255,255,255,0.3)',
};
const logoutBtn = {
  background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.3)',
  borderRadius: 6, padding: '6px 14px', fontSize: 13, fontFamily: "'Noto Sans Bengali', sans-serif",
};
