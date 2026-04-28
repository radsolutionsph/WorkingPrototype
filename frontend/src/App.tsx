import { useState, useEffect } from 'react';
import { ThemeProvider, useTheme, useT } from './theme';
import { Ico, ICONS } from './components/ui';
import { authApi, authStore, setOn401 } from './api/client';
import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Inventory  from './pages/Inventory';
import Customers  from './pages/Customers';
import Sales      from './pages/Sales';
import Finance    from './pages/Finance';
import Purchasing from './pages/Purchasing';
import Users      from './pages/Users';
import Reports    from './pages/Reports';
import Settings   from './pages/Settings';
import StorePage  from './pages/Store';
import ChatBot    from './components/ChatBot';

const NAV = [
  { id: 'dashboard',  label: 'Dashboard',    icon: ICONS.home,    group: '' },
  { id: 'inventory',  label: 'Inventory',     icon: ICONS.box,     group: 'Operations' },
  { id: 'customers',  label: 'Customers',     icon: ICONS.users,   group: 'Operations' },
  { id: 'sales',      label: 'Sales',         icon: ICONS.file,    group: 'Operations' },
  { id: 'store',      label: 'Store',         icon: ICONS.package, group: 'Operations' },
  { id: 'finance',    label: 'Finance',       icon: ICONS.dollar,  group: 'Business' },
  { id: 'purchasing', label: 'Purchasing',    icon: ICONS.truck,   group: 'Business' },
  { id: 'reports',    label: 'Reports',       icon: ICONS.bar,     group: 'Business' },
  { id: 'users',      label: 'Users',         icon: ICONS.shield,  group: 'Admin' },
  { id: 'settings',   label: 'Settings',      icon: ICONS.settings,group: 'Admin' },
];

const PAGES: Record<string, React.FC> = {
  dashboard: Dashboard, inventory: Inventory, customers: Customers,
  sales: Sales, store: StorePage, finance: Finance, purchasing: Purchasing,
  reports: Reports, users: Users, settings: Settings,
};

function Layout({ user, onLogout }: { user: any; onLogout: () => void }) {
  const [page, setPage]       = useState('dashboard');
  const [navTick, setNavTick] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const goto = (id: string) => { setPage(id); setNavTick(n => n + 1); };
  const { theme, toggle }     = useTheme();
  const t                     = useT();
  const Page                  = PAGES[page] || Dashboard;
  const groups = [...new Set(NAV.map(n => n.group))];
  const initials = (user?.name || user?.username || '?')
    .split(/\s+/).map((s: string) => s[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ display: 'flex', height: '100vh', background: t.bg, fontFamily: t.font, color: t.text, overflow: 'hidden' }}>
      {/* ── Sidebar ── */}
      <div style={{ width: t.sidebarW, background: t.s1, borderRight: `1px solid ${t.border}`, display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: `1px solid ${t.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: `linear-gradient(135deg, ${t.amber}, ${t.amberDark})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: '#fff', flexShrink: 0, boxShadow: `0 2px 12px ${t.amber}40` }}>W</div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: t.text, letterSpacing: -0.3 }}>WorkingPrototype</div>
              <div style={{ fontSize: 10, color: t.text3, marginTop: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>ERP System</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', overflow: 'auto' }}>
          {groups.map(group => (
            <div key={group}>
              {group && (
                <div style={{ fontSize: 10, fontWeight: 700, color: t.text3, textTransform: 'uppercase', letterSpacing: 0.8, padding: '14px 12px 4px', marginTop: 4 }}>{group}</div>
              )}
              {NAV.filter(n => n.group === group).map(item => {
                const active = page === item.id;
                return (
                  <button key={item.id} onClick={() => goto(item.id)} style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 9, padding: '9px 12px',
                    marginBottom: 1, borderRadius: 7, border: 'none', cursor: 'pointer', textAlign: 'left',
                    background: active ? `${t.amber}16` : 'transparent',
                    color: active ? t.amber : t.text2,
                    fontSize: 13, fontWeight: active ? 600 : 400, fontFamily: t.font,
                    borderLeft: `2px solid ${active ? t.amber : 'transparent'}`,
                    transition: 'all 0.15s',
                  }}>
                    <Ico d={item.icon} size={15} color={active ? t.amber : t.text3} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom: version */}
        <div style={{ padding: '12px 16px', borderTop: `1px solid ${t.border}` }}>
          <div style={{ fontSize: 10.5, color: t.text3 }}>.NET 8 · React · PostgreSQL</div>
          <span style={{ fontSize: 10.5, color: t.amber, fontWeight: 600, fontFamily: t.mono }}>v1.0.0</span>
        </div>
      </div>

      {/* ── Main ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ height: 54, background: t.s1, borderBottom: `1px solid ${t.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', flexShrink: 0 }}>
          <div style={{ fontSize: 14, color: t.text2 }}>
            {NAV.find(n => n.id === page)?.label}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Theme toggle */}
            <button onClick={toggle} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} style={{
              width: 34, height: 34, borderRadius: 8, border: `1px solid ${t.border}`, background: t.s2,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s',
            }}>
              <Ico d={theme === 'dark' ? ICONS.sun : ICONS.moon} size={15} color={t.text2} />
            </button>

            {/* User avatar + dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setMenuOpen(v => !v)}
                style={{
                  width: 34, height: 34, borderRadius: 8, background: `${t.amber}18`,
                  border: `1px solid ${t.amber}30`, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer',
                }}
                title={user?.name}
              >
                <span style={{ fontSize: 12, fontWeight: 700, color: t.amber }}>{initials}</span>
              </button>
              {menuOpen && (
                <>
                  <div
                    onClick={() => setMenuOpen(false)}
                    style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                  />
                  <div style={{
                    position: 'absolute', top: 42, right: 0, minWidth: 220, zIndex: 20,
                    background: t.s1, border: `1px solid ${t.border}`, borderRadius: 9,
                    boxShadow: theme === 'dark' ? '0 8px 24px rgba(0,0,0,0.5)' : '0 8px 24px rgba(0,0,0,0.12)',
                    overflow: 'hidden',
                  }}>
                    <div style={{ padding: '12px 14px', borderBottom: `1px solid ${t.border}` }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: t.text }}>{user?.name}</div>
                      <div style={{ fontSize: 11.5, color: t.text3, marginTop: 2 }}>{user?.email}</div>
                      <div style={{ marginTop: 6 }}>
                        <span style={{
                          display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 10,
                          fontWeight: 600, background: `${t.amber}18`, color: t.amber,
                          textTransform: 'uppercase', letterSpacing: 0.4,
                        }}>{user?.role}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => { setMenuOpen(false); onLogout(); }}
                      style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                        padding: '10px 14px', border: 'none', background: 'transparent',
                        color: t.text2, fontSize: 13, cursor: 'pointer', textAlign: 'left',
                        fontFamily: t.font,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = t.s2)}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <Ico d={ICONS.logout} size={14} color={t.text2} />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          <Page key={`${page}-${navTick}`} />
        </div>
      </div>

      <ChatBot />
    </div>
  );
}

function AuthGate() {
  const [user, setUser]         = useState<any | null>(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    setOn401(() => setUser(null));
    const token = authStore.get();
    if (!token) { setLoading(false); return; }
    authApi.me()
      .then(u => setUser(u))
      .catch(() => { authStore.clear(); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const logout = async () => {
    try { await authApi.logout(); } catch { /* ignore */ }
    authStore.clear();
    setUser(null);
  };

  if (loading) {
    return <LoadingScreen />;
  }
  if (!user) {
    return <Login onSuccess={setUser} />;
  }
  return <Layout user={user} onLogout={logout} />;
}

function LoadingScreen() {
  const t = useT();
  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: t.bg, color: t.text3, fontFamily: t.font, fontSize: 13,
    }}>
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthGate />
    </ThemeProvider>
  );
}
