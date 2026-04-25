import { useState } from 'react';
import { useTheme, useT } from '../theme';
import { Card, Btn, Input, Sel, SectionTitle, ICONS, Ico } from '../components/ui';

export default function Settings() {
  const t = useT();
  const { theme, toggle } = useTheme();
  const [company, setCompany] = useState({ name: 'WorkingPrototype Inc.', address: '42 Commerce Blvd, Makati City', phone: '+63-2-8555-0100', email: 'admin@workingprototype.com', tax_id: 'TIN-000-000-000', website: 'www.workingprototype.com' });
  const [prefs, setPrefs]     = useState({ currency: 'PHP', default_tax: '12', date_format: 'en-PH', fiscal_year_start: '01' });
  const [saved, setSaved]     = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div>
      <SectionTitle>Settings</SectionTitle>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 900 }}>
        {/* Company Info */}
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Ico d={ICONS.shield} size={16} color={t.amber} /> Company Information
          </h4>
          <Input label="Company Name"    value={company.name}    onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} />
          <Input label="Tax ID"          value={company.tax_id}  onChange={e => setCompany(c => ({ ...c, tax_id: e.target.value }))} />
          <Input label="Email"           value={company.email}   onChange={e => setCompany(c => ({ ...c, email: e.target.value }))} />
          <Input label="Phone"           value={company.phone}   onChange={e => setCompany(c => ({ ...c, phone: e.target.value }))} />
          <Input label="Website"         value={company.website} onChange={e => setCompany(c => ({ ...c, website: e.target.value }))} />
          <Input label="Address"         value={company.address} onChange={e => setCompany(c => ({ ...c, address: e.target.value }))} />
          <Btn onClick={save}>{saved ? '✓ Saved' : 'Save Company Info'}</Btn>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* System Preferences */}
          <Card>
            <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico d={ICONS.settings} size={16} color={t.amber} /> System Preferences
            </h4>
            <Sel label="Currency" value={prefs.currency} onChange={e => setPrefs(p => ({ ...p, currency: e.target.value }))}>
              <option value="PHP">PHP — Philippine Peso (₱)</option>
              <option value="USD">USD — US Dollar ($)</option>
              <option value="EUR">EUR — Euro (€)</option>
            </Sel>
            <Input label="Default Tax Rate (%)" type="number" value={prefs.default_tax} onChange={e => setPrefs(p => ({ ...p, default_tax: e.target.value }))} />
            <Sel label="Fiscal Year Start" value={prefs.fiscal_year_start} onChange={e => setPrefs(p => ({ ...p, fiscal_year_start: e.target.value }))}>
              {Array.from({ length: 12 }, (_, i) => {
                const d = new Date(2026, i, 1);
                return <option key={i + 1} value={String(i + 1).padStart(2, '0')}>{d.toLocaleString('en', { month: 'long' })}</option>;
              })}
            </Sel>
            <Btn onClick={save}>{saved ? '✓ Saved' : 'Save Preferences'}</Btn>
          </Card>

          {/* Appearance */}
          <Card>
            <h4 style={{ color: t.text, margin: '0 0 16px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico d={theme === 'dark' ? ICONS.moon : ICONS.sun} size={16} color={t.amber} /> Appearance
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: t.s2, borderRadius: 8, border: `1px solid ${t.border}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: t.text }}>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</div>
                <div style={{ fontSize: 11.5, color: t.text3, marginTop: 2 }}>Toggle between dark and light theme</div>
              </div>
              <button onClick={toggle} style={{
                width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer', position: 'relative',
                background: theme === 'dark' ? t.amber : t.border, transition: 'background 0.2s',
              }}>
                <div style={{
                  position: 'absolute', top: 3, left: theme === 'dark' ? 24 : 3, width: 20, height: 20,
                  borderRadius: '50%', background: '#fff', transition: 'left 0.2s',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }} />
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* About */}
      <Card style={{ marginTop: 14, maxWidth: 900 }}>
        <h4 style={{ color: t.text, margin: '0 0 14px', fontSize: 14, fontWeight: 600 }}>About</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            ['Version',     'v1.0.0'],
            ['Platform',    '.NET 8 + React + PostgreSQL'],
            ['Environment', 'Development'],
          ].map(([k, v]) => (
            <div key={k} style={{ padding: '12px 16px', background: t.s2, borderRadius: 8, border: `1px solid ${t.border}` }}>
              <div style={{ fontSize: 11, color: t.text3, marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 13, color: t.amber, fontFamily: t.mono, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
