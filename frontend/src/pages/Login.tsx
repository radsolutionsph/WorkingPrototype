import { useState, useEffect, useRef } from 'react';
import { useTheme, useT } from '../theme';
import { Ico, ICONS } from '../components/ui';
import { authApi, authStore } from '../api/client';

export default function Login({ onSuccess }: { onSuccess: (user: any) => void }) {
  const t = useT();
  const { theme, toggle } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [err, setErr]           = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const userRef = useRef<HTMLInputElement>(null);

  useEffect(() => { userRef.current?.focus(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!username.trim() || !password) {
      setErr('Username and password are required');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login(username.trim(), password);
      authStore.set(res.token);
      onSuccess(res.user);
    } catch (e: any) {
      setErr(e.message || 'Login failed');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100%', background: t.bg, color: t.text, fontFamily: t.font,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      backgroundImage: theme === 'dark'
        ? `radial-gradient(circle at 20% 20%, ${t.amber}15 0%, transparent 40%), radial-gradient(circle at 80% 80%, ${t.amber}10 0%, transparent 40%)`
        : `radial-gradient(circle at 20% 20%, ${t.amber}20 0%, transparent 45%), radial-gradient(circle at 80% 80%, ${t.amber}12 0%, transparent 45%)`,
    }}>
      {/* Theme toggle */}
      <button onClick={toggle} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} style={{
        position: 'absolute', top: 20, right: 20,
        width: 36, height: 36, borderRadius: 8, border: `1px solid ${t.border}`, background: t.s2,
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Ico d={theme === 'dark' ? ICONS.sun : ICONS.moon} size={15} color={t.text2} />
      </button>

      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo / brand */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14, margin: '0 auto 14px',
            background: `linear-gradient(135deg, ${t.amber}, ${t.amberDark})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 800, color: '#fff',
            boxShadow: `0 8px 24px ${t.amber}40`,
          }}>W</div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.4 }}>WorkingPrototype</div>
          <div style={{ fontSize: 11.5, color: t.text3, marginTop: 4, textTransform: 'uppercase', letterSpacing: 1 }}>ERP System</div>
        </div>

        {/* Card */}
        <form onSubmit={submit} style={{
          background: t.s1, border: `1px solid ${t.border}`, borderRadius: 12, padding: 28,
          boxShadow: theme === 'dark' ? '0 10px 40px rgba(0,0,0,0.4)' : '0 10px 40px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>Sign in</h3>
          <p style={{ margin: '0 0 22px', fontSize: 12.5, color: t.text3 }}>
            Enter your credentials to access your account
          </p>

          {err && (
            <div style={{
              padding: '10px 12px', marginBottom: 14, borderRadius: 7,
              background: `${t.red}15`, color: t.red, fontSize: 12.5,
              border: `1px solid ${t.red}30`,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <Ico d={ICONS.alert} size={14} color={t.red} />
              {err}
            </div>
          )}

          <label style={{ fontSize: 11.5, color: t.text2, fontWeight: 500, display: 'block', marginBottom: 6 }}>Username</label>
          <input
            ref={userRef}
            type="text"
            autoComplete="username"
            autoCapitalize="off"
            value={username}
            onChange={e => setUsername(e.target.value)}
            disabled={loading}
            style={{
              width: '100%', padding: '10px 12px', marginBottom: 14, fontSize: 13,
              background: t.s2, color: t.text, border: `1px solid ${t.border}`, borderRadius: 7,
              fontFamily: t.font, outline: 'none', boxSizing: 'border-box',
            }}
          />

          <label style={{ fontSize: 11.5, color: t.text2, fontWeight: 500, display: 'block', marginBottom: 6 }}>Password</label>
          <div style={{ position: 'relative', marginBottom: 20 }}>
            <input
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
              style={{
                width: '100%', padding: '10px 40px 10px 12px', fontSize: 13,
                background: t.s2, color: t.text, border: `1px solid ${t.border}`, borderRadius: 7,
                fontFamily: t.font, outline: 'none', boxSizing: 'border-box',
              }}
            />
            <button type="button" onClick={() => setShowPw(v => !v)} style={{
              position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', cursor: 'pointer', padding: 6,
              display: 'flex', alignItems: 'center', color: t.text3,
            }}>
              <Ico d={showPw ? ICONS.eyeOff : ICONS.eye} size={15} color={t.text3} />
            </button>
          </div>

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '11px 16px', fontSize: 13, fontWeight: 600,
            color: '#fff', background: loading ? t.amberDark : t.amber,
            border: 'none', borderRadius: 7, cursor: loading ? 'wait' : 'pointer',
            fontFamily: t.font, transition: 'background 0.15s',
            boxShadow: `0 2px 10px ${t.amber}40`,
          }}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <div style={{ marginTop: 20, padding: '12px 14px', background: t.s2, borderRadius: 7, border: `1px dashed ${t.border}` }}>
            <div style={{ fontSize: 10.5, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600, marginBottom: 4 }}>Default Admin</div>
            <div style={{ fontSize: 12, color: t.text2, fontFamily: t.mono }}>root / root</div>
          </div>
        </form>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: t.text3 }}>
          .NET 8 · React · PostgreSQL · v1.0.0
        </div>
      </div>
    </div>
  );
}
