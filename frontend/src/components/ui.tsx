import { useT } from '../theme';

// ─── Icons ───────────────────────────────────────────────
export const Ico = ({ d, size = 18, color, style: s }: { d: string; size?: number; color?: string; style?: React.CSSProperties }) => {
  const t = useT();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || t.text2}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={s}>
      <path d={d} />
    </svg>
  );
};

export const ICONS = {
  home:     'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10',
  box:      'M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12',
  users:    'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M9 7a4 4 0 100 8 4 4 0 000-8z M16 3.13a4 4 0 010 7.75',
  file:     'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  bar:      'M18 20V10 M12 20V4 M6 20v-6',
  truck:    'M1 3h15v13H1z M16 8h4l3 3v5h-7V8z M5.5 18.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z M18.5 18.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  dollar:   'M12 1v22 M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  search:   'M11 19a8 8 0 100-16 8 8 0 000 16z M21 21l-4.35-4.35',
  plus:     'M12 5v14 M5 12h14',
  x:        'M18 6L6 18 M6 6l12 12',
  check:    'M20 6L9 17l-5-5',
  alert:    'M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01',
  edit:     'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  trash:    'M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6 M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2',
  sun:      'M12 1v2 M12 21v2 M4.22 4.22l1.42 1.42 M18.36 18.36l1.42 1.42 M1 12h2 M21 12h2 M4.22 19.78l1.42-1.42 M18.36 5.64l1.42-1.42 M12 5a7 7 0 100 14A7 7 0 0012 5z',
  moon:     'M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z',
  layers:   'M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
  tag:      'M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z M7 7h.01',
  settings: 'M12 2a10 10 0 100 20A10 10 0 0012 2z M12 8v4l3 3',
  user:     'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z',
  shield:   'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  chevronD: 'M6 9l6 6 6-6',
  package:  'M16.5 9.4l-9-5.19 M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  upload:   'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
  eye:      'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z',
  eyeOff:   'M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22',
  refresh:  'M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0020.49 15',
  logout:   'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9',
  lock:     'M5 11h14v10H5z M8 11V7a4 4 0 018 0v4',
};

// ─── Badge ───────────────────────────────────────────────
export const Badge = ({ children, color }: { children: React.ReactNode; color: string }) => (
  <span style={{
    display: 'inline-block', padding: '3px 10px', borderRadius: 4, fontSize: 10.5,
    fontWeight: 600, background: `${color}18`, color, letterSpacing: 0.4,
    textTransform: 'uppercase', border: `1px solid ${color}30`,
  }}>{children}</span>
);

// ─── Card ────────────────────────────────────────────────
export const Card = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => {
  const t = useT();
  return (
    <div style={{ background: t.s1, border: `1px solid ${t.border}`, borderRadius: 12, padding: 20, ...style }}>
      {children}
    </div>
  );
};

// ─── KPI Card ────────────────────────────────────────────
export const KpiCard = ({ label, value, icon, color, sub }: { label: string; value: string; icon: string; color: string; sub?: string }) => {
  const t = useT();
  return (
    <Card style={{ padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${color}14`, border: `1px solid ${color}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Ico d={icon} size={16} color={color} />
        </div>
        <span style={{ fontSize: 11.5, color: t.text2, fontWeight: 500, fontFamily: t.font }}>{label}</span>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color: t.text, fontFamily: t.mono, letterSpacing: -0.5 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: t.text3, marginTop: 4 }}>{sub}</div>}
    </Card>
  );
};

// ─── Button ──────────────────────────────────────────────
type BtnVariant = 'primary' | 'success' | 'danger' | 'ghost' | 'warning';
export const Btn = ({ children, variant = 'primary', onClick, style, small, disabled, type = 'button' }: {
  children: React.ReactNode; variant?: BtnVariant; onClick?: () => void;
  style?: React.CSSProperties; small?: boolean; disabled?: boolean; type?: 'button' | 'submit';
}) => {
  const t = useT();
  const vs: Record<BtnVariant, React.CSSProperties> = {
    primary: { background: t.amber,   color: t.bg,    fontWeight: 700 },
    success: { background: t.green,   color: '#fff' },
    danger:  { background: t.red,     color: '#fff' },
    warning: { background: t.orange,  color: '#fff' },
    ghost:   { background: 'transparent', color: t.text2, border: `1px solid ${t.border}` },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      padding: small ? '5px 12px' : '9px 18px', borderRadius: 6, border: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer', fontSize: small ? 11.5 : 13,
      fontWeight: 600, opacity: disabled ? 0.4 : 1, transition: 'all 0.15s',
      fontFamily: t.font, display: 'inline-flex', alignItems: 'center', gap: 6,
      ...vs[variant], ...style,
    }}>{children}</button>
  );
};

// ─── Input ───────────────────────────────────────────────
export const Input = ({ label, ...p }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) => {
  const t = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 11.5, color: t.text2, marginBottom: 5, fontWeight: 500, fontFamily: t.font }}>{label}</label>}
      <input {...p} style={{
        width: '100%', padding: '9px 12px', background: t.s2, border: `1px solid ${t.border}`,
        borderRadius: 6, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box',
        fontFamily: t.font, transition: 'border 0.2s', ...(p.style || {}),
      }}
      onFocus={e => { e.target.style.borderColor = t.amber; p.onFocus?.(e); }}
      onBlur={e => { e.target.style.borderColor = t.border; p.onBlur?.(e); }}
      />
    </div>
  );
};

// ─── Textarea ────────────────────────────────────────────
export const Textarea = ({ label, ...p }: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const t = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 11.5, color: t.text2, marginBottom: 5, fontWeight: 500 }}>{label}</label>}
      <textarea {...p} style={{
        width: '100%', padding: '9px 12px', background: t.s2, border: `1px solid ${t.border}`,
        borderRadius: 6, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box',
        fontFamily: t.font, resize: 'vertical', minHeight: 80, ...(p.style || {}),
      }} />
    </div>
  );
};

// ─── Select ──────────────────────────────────────────────
export const Sel = ({ label, children, ...p }: { label?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) => {
  const t = useT();
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: 'block', fontSize: 11.5, color: t.text2, marginBottom: 5, fontWeight: 500 }}>{label}</label>}
      <select {...p} style={{
        width: '100%', padding: '9px 12px', background: t.s2, border: `1px solid ${t.border}`,
        borderRadius: 6, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box',
        fontFamily: t.font, ...(p.style || {}),
      }}>{children}</select>
    </div>
  );
};

// ─── Modal ───────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, width = 540 }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: number }) => {
  const t = useT();
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: t.s1, border: `1px solid ${t.border}`, borderRadius: 14,
        padding: 28, width, maxWidth: '94vw', maxHeight: '88vh', overflow: 'auto',
        boxShadow: '0 24px 80px rgba(0,0,0,0.45)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h3 style={{ margin: 0, color: t.text, fontSize: 17, fontFamily: t.font, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6 }}>
            <Ico d={ICONS.x} color={t.text2} size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── Table helpers ───────────────────────────────────────
export const TH = ({ children, right }: { children: React.ReactNode; right?: boolean }) => {
  const t = useT();
  return (
    <th style={{ padding: '10px 14px', textAlign: right ? 'right' : 'left', color: t.text3, fontWeight: 600, fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.6, whiteSpace: 'nowrap' }}>
      {children}
    </th>
  );
};

export const TD = ({ children, style, right, onClick }: { children: React.ReactNode; style?: React.CSSProperties; right?: boolean; onClick?: (e: React.MouseEvent) => void }) => {
  const t = useT();
  return (
    <td onClick={onClick} style={{ padding: '11px 14px', fontSize: 13, fontFamily: t.font, textAlign: right ? 'right' : 'left', color: t.text, ...style }}>
      {children}
    </td>
  );
};

export const TableWrap = ({ children }: { children: React.ReactNode }) => {
  const t = useT();
  return (
    <div style={{ background: t.s1, border: `1px solid ${t.border}`, borderRadius: 12, overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        {children}
      </table>
    </div>
  );
};

export const THead = ({ children }: { children: React.ReactNode }) => {
  const t = useT();
  return <thead><tr style={{ background: t.s2, borderBottom: `1px solid ${t.border}` }}>{children}</tr></thead>;
};

export const TR = ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => {
  const t = useT();
  return (
    <tr onClick={onClick} style={{ borderTop: `1px solid ${t.border}`, cursor: onClick ? 'pointer' : undefined, transition: 'background 0.1s' }}
      onMouseEnter={e => onClick && ((e.currentTarget as HTMLTableRowElement).style.background = t.s2)}
      onMouseLeave={e => onClick && ((e.currentTarget as HTMLTableRowElement).style.background = '')}
    >{children}</tr>
  );
};

// ─── Empty state ─────────────────────────────────────────
export const Empty = ({ message }: { message: string }) => {
  const t = useT();
  return <div style={{ padding: '48px 20px', textAlign: 'center', color: t.text3, fontSize: 13 }}>{message}</div>;
};

// ─── Section header ──────────────────────────────────────
export const SectionTitle = ({ children }: { children: React.ReactNode }) => {
  const t = useT();
  return <h2 style={{ color: t.text, margin: '0 0 22px', fontSize: 21, fontWeight: 700, fontFamily: t.font }}>{children}</h2>;
};

// ─── Formatters ──────────────────────────────────────────
export const peso = (n: number | string) =>
  `₱${Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtDate = (d?: string | null) => d ? new Date(d).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const statusColor = (status: string, t: ReturnType<typeof useT>) =>
  ({ paid: t.green, sent: t.teal, draft: t.text3, overdue: t.red, cancelled: '#666', ordered: t.amber, received: t.green, partial: t.orange }[status] || t.text2);

// ─── Search bar ──────────────────────────────────────────
export const SearchBar = ({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) => {
  const t = useT();
  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <div style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}>
        <Ico d={ICONS.search} size={15} />
      </div>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder || 'Search…'} style={{
        width: '100%', padding: '9px 12px 9px 36px', background: t.s1, border: `1px solid ${t.border}`,
        borderRadius: 6, color: t.text, fontSize: 13, outline: 'none', boxSizing: 'border-box', fontFamily: t.font,
      }} />
    </div>
  );
};

// ─── Confirm dialog ──────────────────────────────────────
export const ConfirmModal = ({ open, onClose, onConfirm, message }: { open: boolean; onClose: () => void; onConfirm: () => void; message: string }) => (
  <Modal open={open} onClose={onClose} title="Confirm Action" width={380}>
    <p style={{ margin: '0 0 24px', fontSize: 14 }}>{message}</p>
    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
      <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      <Btn variant="danger" onClick={() => { onConfirm(); onClose(); }}>Confirm</Btn>
    </div>
  </Modal>
);

// ─── Tabs ────────────────────────────────────────────────
export const Tabs = ({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (t: string) => void }) => {
  const t = useT();
  return (
    <div style={{ display: 'flex', gap: 2, marginBottom: 22, borderBottom: `1px solid ${t.border}`, paddingBottom: 0 }}>
      {tabs.map(tab => (
        <button key={tab} onClick={() => onChange(tab)} style={{
          padding: '9px 18px', background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 13, fontWeight: active === tab ? 600 : 400, fontFamily: t.font,
          color: active === tab ? t.amber : t.text2,
          borderBottom: active === tab ? `2px solid ${t.amber}` : '2px solid transparent',
          marginBottom: -1, transition: 'all 0.15s',
        }}>{tab}</button>
      ))}
    </div>
  );
};
