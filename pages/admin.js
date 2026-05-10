// pages/admin.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import Layout from '../components/Layout';

const ROLES = [
  { value: 'unit', label: 'ইউনিট' },
  { value: 'pouroshova_union', label: 'পৌরসভা/ইউনিয়ন' },
  { value: 'upozela', label: 'উপজেলা' },
  { value: 'admin', label: 'অ্যাডমিন' },
];

const roleColors = {
  admin: '#1a6b3a',
  upozela: '#1a6b3a',
  pouroshova_union: '#1a2e5a',
  unit: '#7a2e1a',
};
const roleLabels = {
  admin: 'অ্যাডমিন',
  upozela: 'উপজেলা',
  pouroshova_union: 'পৌরসভা/ইউনিয়ন',
  unit: 'ইউনিট',
};

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('users');
  const [form, setForm] = useState({ phone: '', password: '', name: '', role: 'unit', area_name: '' });
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('success');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { loadUsers(); loadReports(); }, []);

  async function loadUsers() {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (data.users) setUsers(data.users);
  }

  async function loadReports() {
    const res = await fetch('/api/reports');
    const data = await res.json();
    if (data.reports) setReports(data.reports);
  }

  function toast(message, type = 'success') {
    setMsg(message); setMsgType(type);
    setTimeout(() => setMsg(''), 4000);
  }

  async function createUser(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { toast(data.error, 'error'); return; }
    toast('✅ নতুন ব্যবহারকারী তৈরি হয়েছে');
    setForm({ phone: '', password: '', name: '', role: 'unit', area_name: '' });
    setShowForm(false);
    loadUsers();
  }

  async function toggleUser(id, is_active) {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_active }),
    });
    loadUsers();
    toast(is_active ? '✅ অ্যাকাউন্ট সক্রিয় করা হয়েছে' : '⛔ অ্যাকাউন্ট নিষ্ক্রিয় করা হয়েছে');
  }

  async function deleteUser(id, name) {
    if (!confirm(`"${name}" কে মুছে ফেলবেন? এই কাজ ফেরানো যাবে না।`)) return;
    await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    loadUsers();
    toast('🗑️ ব্যবহারকারী মুছে ফেলা হয়েছে');
  }

  const typeLabels = { unit_male: 'ইউনিট (পুরুষ)', unit_female: 'ইউনিট (মহিলা)', pouroshova_union: 'পৌরসভা/ইউনিয়ন', upozela: 'উপজেলা' };

  return (
    <>
      <Head><title>অ্যাডমিন প্যানেল</title></Head>
      <Layout requiredRole="admin">
        <div style={{ maxWidth: 1100 }}>
          {/* Stats */}
          <div style={statRow}>
            {[
              { label: 'মোট ব্যবহারকারী', val: users.length, icon: '👥' },
              { label: 'সক্রিয়', val: users.filter(u => u.is_active).length, icon: '✅' },
              { label: 'মোট রিপোর্ট', val: reports.length, icon: '📊' },
              { label: 'এই মাসে', val: reports.filter(r => new Date(r.submitted_at).getMonth() === new Date().getMonth()).length, icon: '📅' },
            ].map(s => (
              <div key={s.label} style={statCard}>
                <span style={{ fontSize: 28 }}>{s.icon}</span>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#1a2e5a' }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: '#607080' }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={tabBar}>
            {['users', 'reports'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ ...tabBtn, ...(tab === t ? tabActive : {}) }}>
                {t === 'users' ? '👥 ব্যবহারকারী' : '📊 রিপোর্ট সমূহ'}
              </button>
            ))}
          </div>

          {/* Users tab */}
          {tab === 'users' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={sectionTitle}>ব্যবহারকারী ব্যবস্থাপনা</h2>
                <button onClick={() => setShowForm(p => !p)} style={addBtn}>
                  {showForm ? '✕ বাতিল' : '+ নতুন ব্যবহারকারী'}
                </button>
              </div>

              {/* Create form */}
              {showForm && (
                <form onSubmit={createUser} style={formCard}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1a2e5a', marginBottom: 16 }}>নতুন ব্যবহারকারী তৈরি</h3>
                  <div style={formGrid}>
                    <div style={ff}>
                      <label style={lbl}>পুরো নাম *</label>
                      <input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="নাম লিখুন" />
                    </div>
                    <div style={ff}>
                      <label style={lbl}>ফোন নম্বর *</label>
                      <input style={inp} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required placeholder="01XXXXXXXXX" />
                    </div>
                    <div style={ff}>
                      <label style={lbl}>পাসওয়ার্ড * (কমপক্ষে ৬ অক্ষর)</label>
                      <input style={inp} type="text" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required placeholder="পাসওয়ার্ড" />
                    </div>
                    <div style={ff}>
                      <label style={lbl}>রোল *</label>
                      <select style={inp} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </div>
                    <div style={{ ...ff, gridColumn: '1/-1' }}>
                      <label style={lbl}>এলাকার নাম</label>
                      <input style={inp} value={form.area_name} onChange={e => setForm(f => ({ ...f, area_name: e.target.value }))} placeholder="ইউনিট/উপজেলা/পৌরসভা নাম" />
                    </div>
                  </div>
                  <button type="submit" disabled={loading} style={{ ...addBtn, marginTop: 8, opacity: loading ? 0.6 : 1 }}>
                    {loading ? 'তৈরি হচ্ছে...' : '✅ তৈরি করুন'}
                  </button>
                </form>
              )}

              {/* Users table */}
              <div style={tableWrap}>
                <table style={tbl}>
                  <thead>
                    <tr style={{ background: '#1a2e5a', color: 'white' }}>
                      {['নাম', 'ফোন', 'রোল', 'এলাকা', 'তৈরিকারী', 'অবস্থা', 'কার্যক্রম'].map(h => (
                        <th key={h} style={th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id} style={{ background: i % 2 === 0 ? 'white' : '#f8f9fd' }}>
                        <td style={td}><strong>{u.name}</strong></td>
                        <td style={td}>{u.phone}</td>
                        <td style={td}>
                          <span style={{ ...roleBadge, background: roleColors[u.role] || '#555' }}>
                            {roleLabels[u.role]}
                          </span>
                        </td>
                        <td style={td}>{u.area_name || '—'}</td>
                        <td style={td}>{u.created_by_name || '—'}</td>
                        <td style={td}>
                          <span style={{ ...statusDot, background: u.is_active ? '#1a6b3a' : '#c0392b' }}>
                            {u.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                          </span>
                        </td>
                        <td style={{ ...td, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <button onClick={() => toggleUser(u.id, !u.is_active)}
                            style={{ ...actBtn, background: u.is_active ? '#fff3e0' : '#e8f5ed', color: u.is_active ? '#e67e22' : '#1a6b3a' }}>
                            {u.is_active ? '⛔' : '✅'}
                          </button>
                          <button onClick={() => deleteUser(u.id, u.name)}
                            style={{ ...actBtn, background: '#fdecea', color: '#c0392b' }}>
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {users.length === 0 && <p style={{ textAlign: 'center', padding: 30, color: '#607080' }}>কোনো ব্যবহারকারী নেই</p>}
              </div>
            </div>
          )}

          {/* Reports tab */}
          {tab === 'reports' && (
            <div>
              <h2 style={{ ...sectionTitle, marginBottom: 16 }}>সকল রিপোর্ট</h2>
              <div style={tableWrap}>
                <table style={tbl}>
                  <thead>
                    <tr style={{ background: '#1a2e5a', color: 'white' }}>
                      {['ধরন', 'জমাকারী', 'এলাকা', 'মাস', 'তারিখ'].map(h => (
                        <th key={h} style={th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {reports.map((r, i) => (
                      <tr key={r.id} style={{ background: i % 2 === 0 ? 'white' : '#f8f9fd' }}>
                        <td style={td}><span style={{ ...roleBadge, background: '#1a2e5a' }}>{typeLabels[r.type] || r.type}</span></td>
                        <td style={td}>{r.submitter_name}</td>
                        <td style={td}>{r.submitter_area || r.area_name || '—'}</td>
                        <td style={td}>{r.report_month || '—'}</td>
                        <td style={td}>{new Date(r.submitted_at).toLocaleDateString('bn-BD')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {reports.length === 0 && <p style={{ textAlign: 'center', padding: 30, color: '#607080' }}>কোনো রিপোর্ট নেই</p>}
              </div>
            </div>
          )}
        </div>

        {/* Toast */}
        {msg && <div style={{ ...toastStyle, background: msgType === 'error' ? '#c0392b' : '#1a6b3a' }}>{msg}</div>}
      </Layout>
    </>
  );
}

// Styles
const statRow = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 };
const statCard = { background: 'white', borderRadius: 12, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid #e0e8f0' };
const sectionTitle = { fontFamily: "'Noto Serif Bengali', serif", fontSize: 18, color: '#1a2e5a', fontWeight: 700 };
const tabBar = { display: 'flex', gap: 4, marginBottom: 20, background: 'white', borderRadius: 10, padding: 4, border: '1px solid #e0e8f0', width: 'fit-content' };
const tabBtn = { padding: '8px 20px', borderRadius: 8, border: 'none', background: 'transparent', fontFamily: "'Noto Sans Bengali', sans-serif", fontSize: 13, color: '#607080', cursor: 'pointer', transition: 'all 0.2s' };
const tabActive = { background: '#1a2e5a', color: 'white', fontWeight: 600 };
const addBtn = { background: '#1a2e5a', color: 'white', border: 'none', borderRadius: 8, padding: '10px 20px', fontFamily: "'Noto Sans Bengali', sans-serif", fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const formCard = { background: 'white', border: '1px solid #d0daf0', borderRadius: 12, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' };
const formGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 };
const ff = { display: 'flex', flexDirection: 'column', gap: 5 };
const lbl = { fontSize: 12, fontWeight: 600, color: '#1a2e5a' };
const inp = { border: '1.5px solid #c0cce0', borderRadius: 6, padding: '8px 12px', fontFamily: "'Noto Sans Bengali', sans-serif", fontSize: 13, outline: 'none' };
const tableWrap = { background: 'white', borderRadius: 12, overflow: 'hidden', border: '1px solid #e0e8f0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)', overflowX: 'auto' };
const tbl = { width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: "'Noto Sans Bengali', sans-serif" };
const th = { padding: '11px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', borderBottom: '2px solid #122050' };
const td = { padding: '10px 14px', borderBottom: '1px solid #e8f0f8', verticalAlign: 'middle' };
const roleBadge = { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, color: 'white' };
const statusDot = { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, color: 'white' };
const actBtn = { border: 'none', borderRadius: 6, padding: '5px 10px', fontSize: 14, cursor: 'pointer' };
const toastStyle = { position: 'fixed', bottom: 20, right: 20, padding: '12px 20px', borderRadius: 10, color: 'white', fontFamily: "'Noto Sans Bengali', sans-serif", fontSize: 14, fontWeight: 600, zIndex: 9999, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' };
