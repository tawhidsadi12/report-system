// pages/index.js  (Login Page)
import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); setLoading(false); return; }

      const role = data.user.role;
      if (role === 'admin') router.push('/admin');
      else if (role === 'upozela') router.push('/upozela');
      else if (role === 'pouroshova_union') router.push('/pouroshova-union');
      else router.push('/unit');
    } catch {
      setError('সংযোগ সমস্যা। আবার চেষ্টা করুন।');
      setLoading(false);
    }
  }

  return (
    <>
      <Head><title>লগইন — রিপোর্ট সিস্টেম</title></Head>
      <div style={styles.bg}>
        {/* Decorative top bar */}
        <div style={styles.topBar} />

        <div style={styles.card}>
          {/* Logo area */}
          <div style={styles.logoArea}>
            <div style={styles.logoIcon}>📋</div>
            <h1 style={styles.title}>রিপোর্ট সিস্টেম</h1>
            <p style={styles.subtitle}>সংগঠনের মাসিক রিপোর্ট পোর্টাল</p>
          </div>

          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>📞 ফোন নম্বর</label>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="০১XXXXXXXXX"
                style={styles.input}
                required
                autoFocus
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>🔒 পাসওয়ার্ড</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="পাসওয়ার্ড দিন"
                  style={{ ...styles.input, paddingRight: 40 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  style={styles.eyeBtn}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <div style={styles.error}>⚠️ {error}</div>}

            <button type="submit" disabled={loading} style={loading ? styles.btnDisabled : styles.btn}>
              {loading ? 'অপেক্ষা করুন...' : 'লগইন করুন →'}
            </button>
          </form>

          <p style={styles.footer}>
            অ্যাডমিন কর্তৃক প্রদত্ত ফোন নম্বর ও পাসওয়ার্ড ব্যবহার করুন
          </p>
        </div>
      </div>
    </>
  );
}

const styles = {
  bg: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a2e5a 0%, #1a6b3a 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  topBar: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    height: 4,
    background: 'linear-gradient(90deg, #c9a84c, #e8a060, #c9a84c)',
  },
  card: {
    background: 'white',
    borderRadius: 16,
    padding: '40px 36px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
  },
  logoArea: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logoIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontFamily: "'Noto Serif Bengali', serif",
    fontSize: 24,
    color: '#1a2e5a',
    fontWeight: 700,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#607080',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#1a2e5a',
  },
  input: {
    border: '1.5px solid #c0cce0',
    borderRadius: 8,
    padding: '11px 14px',
    fontSize: 14,
    fontFamily: "'Noto Sans Bengali', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s',
    width: '100%',
  },
  eyeBtn: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    fontSize: 16,
    cursor: 'pointer',
  },
  error: {
    background: '#fdf0ef',
    border: '1px solid #f5c6c2',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    color: '#c0392b',
  },
  btn: {
    background: 'linear-gradient(135deg, #1a2e5a, #2a4480)',
    color: 'white',
    border: 'none',
    borderRadius: 8,
    padding: '13px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Noto Sans Bengali', sans-serif",
    transition: 'opacity 0.2s',
    marginTop: 4,
  },
  btnDisabled: {
    background: '#9ab0cc',
    color: 'white',
    border: 'none',
    borderRadius: 8,
    padding: '13px',
    fontSize: 15,
    fontWeight: 700,
    fontFamily: "'Noto Sans Bengali', sans-serif",
    cursor: 'not-allowed',
    marginTop: 4,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9aabb8',
    marginTop: 20,
    lineHeight: 1.5,
  },
};
