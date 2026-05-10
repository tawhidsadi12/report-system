// pages/pouroshova-union.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function PouroshavaUnionPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.user) { router.push('/'); return; }
      if (!['pouroshova_union', 'upozela', 'admin'].includes(d.user.role)) { router.push('/'); return; }
      setUser(d.user);
    });
  }, []);

  function toast(m, t = 'success') { setMsg(m); setMsgType(t); setTimeout(() => setMsg(''), 4000); }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  }

  async function submitReport() {
    setSubmitting(true);
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'pouroshova_union',
        data: {},
        report_month: new Date().toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' }),
      }),
    });
    setSubmitting(false);
    if (res.ok) toast('✅ রিপোর্ট সফলভাবে জমা হয়েছে!');
    else { const d = await res.json(); toast(d.error || 'সমস্যা হয়েছে', 'error'); }
  }

  if (!user) return <div style={loading}><p>লোড হচ্ছে...</p></div>;

  return (
    <>
      <Head><title>পৌরসভা/ইউনিয়ন রিপোর্ট — {user.area_name}</title></Head>
      <div style={topBar}>
        <div style={topInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>📋</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'white', fontFamily: 'Noto Sans Bengali' }}>পৌরসভা/ইউনিয়ন রিপোর্ট</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{user.name} · {user.area_name}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={submitReport} disabled={submitting} style={submitBtn}>
              {submitting ? 'জমা হচ্ছে...' : '📤 জমা দিন'}
            </button>
            <button onClick={logout} style={logoutBtn}>বের হন</button>
          </div>
        </div>
      </div>
      <iframe
        src="/forms/pourashava_union.html"
        style={{ width: '100%', height: 'calc(100vh - 56px)', border: 'none', display: 'block' }}
        title="পৌরসভা/ইউনিয়ন রিপোর্ট ফরম"
      />
      {msg && <div style={{ ...toastStyle, background: msgType === 'error' ? '#c0392b' : '#1a6b3a' }}>{msg}</div>}
    </>
  );
}

const loading = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const topBar = { background: 'linear-gradient(135deg, #0d5c6b, #1a2e5a)', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 16px rgba(0,0,0,0.3)' };
const topInner = { maxWidth: 1200, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const submitBtn = { background: '#c9a84c', color: '#1a1a1a', border: 'none', borderRadius: 6, padding: '7px 18px', fontFamily: 'Noto Sans Bengali', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const logoutBtn = { background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 6, padding: '6px 14px', fontSize: 13, fontFamily: 'Noto Sans Bengali', cursor: 'pointer' };
const toastStyle = { position: 'fixed', bottom: 20, right: 20, padding: '12px 20px', borderRadius: 10, color: 'white', fontFamily: 'Noto Sans Bengali', fontSize: 14, fontWeight: 600, zIndex: 9999 };
