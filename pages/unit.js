// pages/unit.js
import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function UnitPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [reportType, setReportType] = useState('unit_male');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const frameRef = useRef(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (!d.user) { router.push('/'); return; }
      if (!['unit', 'admin'].includes(d.user.role)) { router.push('/'); return; }
      setUser(d.user);
    });
  }, []);

  function toast(m, t = 'success') { setMsg(m); setMsgType(t); setTimeout(() => setMsg(''), 4000); }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  }

  async function submitReport() {
    // Collect form data from the iframe
    let formData = {};
    try {
      const doc = frameRef.current?.contentDocument;
      if (doc) {
        doc.querySelectorAll('input, textarea, select').forEach((el, i) => {
          formData['f' + i] = el.value;
        });
        // Extract report month if available
        const monthEl = doc.querySelector('#month, [name="month"], input[placeholder*="মাস"]');
        if (monthEl) formData._month = monthEl.value;
      }
    } catch (e) {
      // Cross-origin fallback: just submit empty metadata
    }

    const month = formData._month || new Date().toLocaleDateString('bn-BD', { month: 'long', year: 'numeric' });

    setSubmitting(true);
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: reportType, data: formData, report_month: month }),
    });
    setSubmitting(false);
    if (res.ok) toast('✅ রিপোর্ট সফলভাবে জমা হয়েছে!');
    else { const d = await res.json(); toast(d.error || 'সমস্যা হয়েছে', 'error'); }
  }

  if (!user) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'Noto Sans Bengali' }}>লোড হচ্ছে...</p>
    </div>
  );

  const formSrc = reportType === 'unit_male' ? '/forms/unit_male.html' : '/forms/unit_female.html';

  return (
    <>
      <Head><title>ইউনিট রিপোর্ট — {user.area_name}</title></Head>
      {/* Sticky top bar */}
      <div style={topBar}>
        <div style={topInner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20 }}>📋</span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'white', fontFamily: 'Noto Sans Bengali' }}>ইউনিট রিপোর্ট</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{user.name} · {user.area_name}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              value={reportType}
              onChange={e => setReportType(e.target.value)}
              style={select}
            >
              <option value="unit_male">পুরুষ বিভাগ</option>
              <option value="unit_female">মহিলা বিভাগ</option>
            </select>
            <button onClick={submitReport} disabled={submitting} style={submitBtn}>
              {submitting ? 'জমা হচ্ছে...' : '📤 জমা দিন'}
            </button>
            <button onClick={logout} style={logoutBtn}>বের হন</button>
          </div>
        </div>
      </div>

      {/* Embedded form */}
      <iframe
        ref={frameRef}
        src={formSrc}
        style={{ width: '100%', height: 'calc(100vh - 56px)', border: 'none', display: 'block' }}
        title="ইউনিট রিপোর্ট ফরম"
      />

      {msg && <div style={{ ...toastStyle, background: msgType === 'error' ? '#c0392b' : '#1a6b3a' }}>{msg}</div>}
    </>
  );
}

const topBar = { background: 'linear-gradient(135deg, #7a2e1a, #1a2e5a)', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 16px rgba(0,0,0,0.3)' };
const topInner = { maxWidth: 1200, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 };
const select = { border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.1)', color: 'white', borderRadius: 6, padding: '6px 12px', fontFamily: 'Noto Sans Bengali', fontSize: 13 };
const submitBtn = { background: '#c9a84c', color: '#1a1a1a', border: 'none', borderRadius: 6, padding: '7px 18px', fontFamily: 'Noto Sans Bengali', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const logoutBtn = { background: 'rgba(255,255,255,0.12)', color: 'white', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 6, padding: '6px 14px', fontSize: 13, fontFamily: 'Noto Sans Bengali', cursor: 'pointer' };
const toastStyle = { position: 'fixed', bottom: 20, right: 20, padding: '12px 20px', borderRadius: 10, color: 'white', fontFamily: 'Noto Sans Bengali', fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' };
