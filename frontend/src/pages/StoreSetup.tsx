import { useEffect, useState, useCallback, useMemo } from 'react';
import { useT } from '../theme';
import {
  Btn, Input, SearchBar, TableWrap, THead, TH, TR, TD, Empty,
  ICONS, Ico, SectionTitle, ConfirmModal,
} from '../components/ui';
import { taxGroupApi, fuelGradeApi, departmentApi, familyClassApi } from '../api/client';

// ─── Field definition ────────────────────────────────────
type FieldType = 'text' | 'number' | 'decimal' | 'check' | 'select' | 'textarea';
type Field = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  maxLength?: number;
  options?: string[];
  width?: number | string;
  numericOnly?: boolean;
  step?: string;
  placeholder?: string;
};

// ─── Column definition for the list ──────────────────────
type ColumnRender = (row: any, t: any) => React.ReactNode;
type Column = { key: string; label: string; render?: ColumnRender; width?: number };

// ─── CRUD module configuration ───────────────────────────
type CrudApi = {
  list: (p?: Record<string, string>) => Promise<any[]>;
  create: (d: any) => Promise<any>;
  update: (id: number, d: any) => Promise<any>;
  delete: (id: number) => Promise<any>;
  toggle?: (id: number) => Promise<any>;
};

type CrudConfig = {
  title: string;
  subtitle: string;
  api: CrudApi;
  columns: Column[];
  fields: Field[];
  blank: () => any;
  searchPlaceholder: string;
  preFilter?: (rows: any[], extra: any) => any[];
  toolbar?: (extra: any, setExtra: (v: any) => void, t: any) => React.ReactNode;
};

// ─── Generic CRUD page ───────────────────────────────────
function SetupCrudPage({ config, onBack }: { config: CrudConfig; onBack: () => void }) {
  const t = useT();
  const [rows, setRows]       = useState<any[]>([]);
  const [search, setSearch]   = useState('');
  const [extra, setExtra]     = useState<any>(null);
  const [editing, setEditing] = useState<any | null>(null);
  const [delId, setDelId]     = useState<number | null>(null);
  const [saving, setSaving]   = useState(false);
  const [err, setErr]         = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      const res = await config.api.list(params);
      setRows(res);
    } catch (e: any) { setErr(e.message); }
  }, [config.api, search]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    if (config.preFilter) return config.preFilter(rows, extra);
    return rows;
  }, [rows, extra, config]);

  const openNew    = () => { setEditing(config.blank()); setErr(''); setFieldErrors({}); };
  const openEdit   = (r: any) => { setEditing({ ...r }); setErr(''); setFieldErrors({}); };
  const closeModal = () => { setEditing(null); setErr(''); setFieldErrors({}); };

  const setField = (k: string, v: any) => {
    setEditing((p: any) => ({ ...p, [k]: v }));
    setFieldErrors(prev => { const n = { ...prev }; delete n[k]; return n; });
  };

  const save = async () => {
    const fe: Record<string, string> = {};
    for (const f of config.fields) {
      if (f.required) {
        const v = editing[f.key];
        if (v === undefined || v === null || v === '') fe[f.key] = `${f.label} is required.`;
      }
    }
    if (Object.keys(fe).length > 0) { setFieldErrors(fe); return; }
    setSaving(true); setErr('');
    try {
      const payload: any = {};
      for (const f of config.fields) {
        let v = editing[f.key];
        if (f.type === 'number' || f.type === 'decimal') {
          v = v === '' || v === null || v === undefined ? null : Number(v);
        }
        payload[f.key] = v;
      }
      if (editing.id) await config.api.update(editing.id, payload);
      else            await config.api.create(payload);
      await load();
      closeModal();
    } catch (e: any) {
      if (e.fieldErrors) {
        const mapped: Record<string, string> = {};
        for (const [k, msgs] of Object.entries(e.fieldErrors as Record<string, string[]>)) {
          const camel = k.charAt(0).toLowerCase() + k.slice(1);
          mapped[camel] = (msgs as string[])[0];
        }
        setFieldErrors(mapped);
      }
      setErr(e.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const doDelete = async (id: number) => {
    try { await config.api.delete(id); await load(); }
    catch (e: any) { alert(e.message); }
    setDelId(null);
  };

  const doToggle = async (id: number) => {
    if (!config.api.toggle) return;
    try { await config.api.toggle(id); await load(); }
    catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13, color: t.text2 }}>
        <button onClick={onBack} style={{
          background: 'transparent', border: 'none', cursor: 'pointer',
          color: t.text2, fontFamily: t.font, fontSize: 13, padding: 0,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Ico d="M15 18l-6-6 6-6" size={14} color={t.text2} />
          Store hub
        </button>
        <span style={{ opacity: 0.5 }}>›</span>
        <span style={{ color: t.text, fontWeight: 600 }}>{config.title}</span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div>
          <SectionTitle>{config.title}</SectionTitle>
          <div style={{ fontSize: 12.5, color: t.text3, marginTop: 4 }}>{config.subtitle}</div>
        </div>
        <Btn onClick={openNew}><Ico d={ICONS.plus} size={14} color={t.bg} /> New</Btn>
      </div>

      {/* Search and toolbar */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '20px 0 16px' }}>
        <div style={{ flex: 1 }}>
          <SearchBar value={search} onChange={setSearch} placeholder={config.searchPlaceholder} />
        </div>
        {config.toolbar?.(extra, setExtra, t)}
      </div>

      <TableWrap>
        <THead>
          {config.columns.map(c => <TH key={c.key}>{c.label}</TH>)}
          <TH>Actions</TH>
        </THead>
        <tbody>
          {filtered.map(r => (
            <TR key={r.id} onClick={() => openEdit(r)}>
              {config.columns.map(c => (
                <TD key={c.key}>{c.render ? c.render(r, t) : (r[c.key] ?? '—')}</TD>
              ))}
              <TD onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn variant="ghost" small onClick={() => openEdit(r)}>
                    <Ico d={ICONS.edit} size={12} color={t.text2} />
                  </Btn>
                  {config.api.toggle && (
                    <Btn variant="ghost" small onClick={() => doToggle(r.id)}>
                      <Ico d={r.isActive ? ICONS.x : ICONS.check} size={12} color={t.text2} />
                    </Btn>
                  )}
                  <Btn variant="ghost" small onClick={() => setDelId(r.id)}>
                    <Ico d={ICONS.trash} size={12} color={t.red} />
                  </Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {filtered.length === 0 && <Empty message={`No records yet. Click New to add the first one.`} />}

      {/* Modal */}
      {editing && (
        <div onClick={closeModal} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 900,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: t.s1, border: `1px solid ${t.border}`, borderRadius: 12,
            width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'auto',
            boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
          }}>
            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: t.text }}>
                {editing.id ? `Edit ${config.title.replace(/s$/, '')}` : `New ${config.title.replace(/s$/, '')}`}
              </div>
              <button onClick={closeModal} style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: t.text3, fontSize: 18, lineHeight: 1, padding: 4,
              }}>×</button>
            </div>
            <div style={{ padding: 20 }}>
              {err && (
                <div style={{
                  background: `${t.red}14`, border: `1px solid ${t.red}40`, color: t.red,
                  padding: '8px 12px', borderRadius: 6, fontSize: 12.5, marginBottom: 14,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <Ico d={ICONS.alert} size={12} color={t.red} /> {err}
                </div>
              )}
              {config.fields.map(field => (
                <FieldRow
                  key={field.key}
                  field={field}
                  value={editing[field.key]}
                  onChange={v => setField(field.key, v)}
                  error={fieldErrors[field.key]}
                />
              ))}
            </div>
            <div style={{ padding: '12px 20px', borderTop: `1px solid ${t.border}`, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <Btn variant="ghost" small onClick={closeModal}>Cancel</Btn>
              <Btn small onClick={save} disabled={saving}>
                <Ico d={ICONS.check} size={12} color={t.bg} /> {saving ? 'Saving…' : 'Save'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal open={!!delId}
        message="Delete this record? This action cannot be undone."
        onConfirm={() => delId && doDelete(delId)}
        onClose={() => setDelId(null)} />
    </div>
  );
}

function FieldRow({ field, value, onChange, error }: { field: Field; value: any; onChange: (v: any) => void; error?: string }) {
  const t = useT();
  const labelWidth = 150;
  const v = value ?? '';

  let control: React.ReactNode;
  if (field.type === 'check') {
    control = (
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: t.text }}>
        <input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)}
          style={{ accentColor: t.amber, width: 14, height: 14, cursor: 'pointer' }} />
        Yes
      </label>
    );
  } else if (field.type === 'select') {
    control = (
      <select value={v} onChange={e => onChange(e.target.value)} style={{
        background: t.s2, border: `1px solid ${error ? t.red : t.border}`, borderRadius: 6,
        padding: '7px 10px', color: t.text, fontSize: 13, fontFamily: t.font,
        width: field.width ?? '100%', maxWidth: field.width ?? 320, outline: 'none',
      }}>
        <option value="">— Select —</option>
        {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  } else if (field.type === 'textarea') {
    control = (
      <textarea value={v} onChange={e => onChange(e.target.value)} rows={3}
        maxLength={field.maxLength}
        placeholder={field.placeholder}
        style={{
          width: '100%', maxWidth: field.width ?? 360, background: t.s2,
          border: `1px solid ${error ? t.red : t.border}`, borderRadius: 6,
          padding: '7px 10px', color: t.text, fontSize: 13, fontFamily: t.font,
          resize: 'vertical', outline: 'none',
        }} />
    );
  } else {
    const inputType = field.type === 'number' || field.type === 'decimal' ? 'number' : 'text';
    control = (
      <Input
        type={inputType}
        value={v}
        step={field.step}
        maxLength={field.maxLength}
        placeholder={field.placeholder}
        onChange={e => {
          let val: any = e.target.value;
          if (field.numericOnly) val = val.replace(/\D/g, '');
          if (field.maxLength) val = val.slice(0, field.maxLength);
          onChange(val);
        }}
        style={{ maxWidth: field.width ?? 320, borderColor: error ? t.red : undefined }}
      />
    );
  }

  return (
    <div style={{ marginBottom: error ? 14 : 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <label style={{ width: labelWidth, minWidth: labelWidth, fontSize: 12.5, color: error ? t.red : t.text2, paddingTop: 7, lineHeight: 1.3 }}>
          {field.label}{field.required && <span style={{ color: t.red }}> *</span>}
        </label>
        <div style={{ flex: 1 }}>
          {control}
          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
              <Ico d={ICONS.alert} size={11} color={t.red} />
              <span style={{ fontSize: 11.5, color: t.red }}>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Status pill renderer ────────────────────────────────
const statusPill = (row: any, t: any) => (
  <span style={{
    display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11,
    fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3,
    background: row.is_active ? `${t.green}18` : `${t.red}14`,
    color: row.is_active ? t.green : t.red,
  }}>{row.is_active ? 'Active' : 'Inactive'}</span>
);

const monoCode = (row: any, t: any) => (
  <span style={{ fontFamily: t.mono, fontSize: 13, fontWeight: 700, color: t.amber }}>{row.code}</span>
);

// ─── Tax Groups ─────────────────────────────────────────
const taxGroupsConfig: CrudConfig = {
  title: 'Tax groups',
  subtitle: 'Configure tax codes and rates applied to items at the register.',
  searchPlaceholder: 'Search by code, name, or description…',
  api: taxGroupApi,
  blank: () => ({ code: '', name: '', rate: 0, description: '', is_active: true }),
  columns: [
    { key: 'code',        label: 'Code', render: monoCode },
    { key: 'name',        label: 'Name' },
    { key: 'rate',        label: 'Rate %', render: r => Number(r.rate ?? 0).toFixed(3) },
    { key: 'description', label: 'Description' },
    { key: 'is_active',   label: 'Status', render: statusPill },
  ],
  fields: [
    { key: 'code', label: 'Code', required: true, maxLength: 20, width: 180 },
    { key: 'name', label: 'Name', required: true, maxLength: 100 },
    { key: 'rate', label: 'Rate (%)', type: 'decimal', step: '0.001', width: 140 },
    { key: 'description', label: 'Description', type: 'textarea', maxLength: 500 },
    { key: 'is_active',   label: 'Active', type: 'check' },
  ],
};

// ─── Fuel Grades ─────────────────────────────────────────
const fuelGradesConfig: CrudConfig = {
  title: 'Fuel grades',
  subtitle: 'Define grades, octane ratings and pricing tiers used at the pump.',
  searchPlaceholder: 'Search by code or name…',
  api: fuelGradeApi,
  blank: () => ({ code: '', name: '', octane: '', price_per_gallon: '', color: '', description: '', is_active: true }),
  columns: [
    { key: 'code',             label: 'Code',   render: monoCode },
    { key: 'name',             label: 'Name' },
    { key: 'octane',           label: 'Octane', render: r => r.octane ?? '—' },
    { key: 'price_per_gallon', label: 'Price/gal',
      render: r => r.price_per_gallon == null ? '—' : `$${Number(r.price_per_gallon).toFixed(4)}` },
    { key: 'color',            label: 'Color',  render: r => r.color || '—' },
    { key: 'is_active',        label: 'Status', render: statusPill },
  ],
  fields: [
    { key: 'code', label: 'Code', required: true, maxLength: 20, width: 180 },
    { key: 'name', label: 'Name', required: true, maxLength: 100 },
    { key: 'octane',           label: 'Octane',     type: 'number', width: 140 },
    { key: 'price_per_gallon', label: 'Price/Gal',  type: 'decimal', step: '0.0001', width: 160 },
    { key: 'color',            label: 'Color',      maxLength: 20, width: 200, placeholder: 'e.g. Green, Blue' },
    { key: 'description',      label: 'Description',type: 'textarea', maxLength: 500 },
    { key: 'is_active',        label: 'Active',     type: 'check' },
  ],
};

// ─── Departments ─────────────────────────────────────────
const departmentsConfig: CrudConfig = {
  title: 'Departments',
  subtitle: 'Department codes used for reporting, taxation and register routing.',
  searchPlaceholder: 'Search by code, name, or reporting group…',
  api: departmentApi,
  blank: () => ({ code: '', name: '', reporting_group: '', description: '', is_taxable: true, is_active: true }),
  columns: [
    { key: 'code',            label: 'Code',  render: monoCode },
    { key: 'name',            label: 'Name' },
    { key: 'reporting_group', label: 'Reporting Group', render: r => r.reporting_group || '—' },
    { key: 'is_taxable',      label: 'Taxable', render: r => r.is_taxable ? 'Yes' : 'No' },
    { key: 'is_active',       label: 'Status', render: statusPill },
  ],
  fields: [
    { key: 'code',            label: 'Code', required: true, maxLength: 20, width: 180 },
    { key: 'name',            label: 'Name', required: true, maxLength: 100 },
    { key: 'reporting_group', label: 'Reporting Group', maxLength: 100 },
    { key: 'description',     label: 'Description', type: 'textarea', maxLength: 500 },
    { key: 'is_taxable',      label: 'Taxable', type: 'check' },
    { key: 'is_active',       label: 'Active',  type: 'check' },
  ],
};

// ─── Family & Class ──────────────────────────────────────
const FAMILY_TYPES = ['Family', 'Class', 'Subclass'];

const familyClassConfig: CrudConfig = {
  title: 'Family & class',
  subtitle: 'Item categorization codes — Family, Class, and Subclass values.',
  searchPlaceholder: 'Search by value, description, or comments…',
  api: familyClassApi,
  blank: () => ({ code_type: 'Family', user_value: '', description: '', comments: '' }),
  preFilter: (rows, extra) => extra && extra !== 'All'
    ? rows.filter(r => r.code_type === extra)
    : rows,
  toolbar: (extra, setExtra, t) => (
    <div style={{ display: 'flex', gap: 6, background: t.s2, border: `1px solid ${t.border}`, borderRadius: 8, padding: 3 }}>
      {['All', ...FAMILY_TYPES].map(opt => {
        const active = (extra ?? 'All') === opt;
        return (
          <button key={opt} onClick={() => setExtra(opt)} style={{
            background: active ? t.amber : 'transparent',
            color: active ? '#fff' : t.text2,
            border: 'none', borderRadius: 5, padding: '5px 12px', fontSize: 12.5,
            fontFamily: t.font, fontWeight: active ? 600 : 400, cursor: 'pointer',
          }}>{opt}</button>
        );
      })}
    </div>
  ),
  columns: [
    { key: 'code_type',   label: 'Type',
      render: (r, t) => <span style={{ fontFamily: t.mono, fontSize: 12, color: t.text2 }}>{r.code_type}</span> },
    { key: 'user_value',  label: 'Value',
      render: (r, t) => <span style={{ fontFamily: t.mono, fontWeight: 600, color: t.amber }}>{r.user_value}</span> },
    { key: 'description', label: 'Description' },
    { key: 'comments',    label: 'Comments', render: r => r.comments || '—' },
  ],
  fields: [
    { key: 'code_type',   label: 'Code Type', type: 'select', options: FAMILY_TYPES, required: true, width: 200 },
    { key: 'user_value',  label: 'User Value', required: true, maxLength: 24 },
    { key: 'description', label: 'Description', required: true, maxLength: 30 },
    { key: 'comments',    label: 'Comments', type: 'textarea', maxLength: 90 },
  ],
};

// ─── Exports ─────────────────────────────────────────────
export function TaxGroupsPage  ({ onBack }: { onBack: () => void }) { return <SetupCrudPage config={taxGroupsConfig}  onBack={onBack} />; }
export function FuelGradesPage ({ onBack }: { onBack: () => void }) { return <SetupCrudPage config={fuelGradesConfig} onBack={onBack} />; }
export function DepartmentsPage({ onBack }: { onBack: () => void }) { return <SetupCrudPage config={departmentsConfig} onBack={onBack} />; }
export function FamilyClassPage({ onBack }: { onBack: () => void }) { return <SetupCrudPage config={familyClassConfig} onBack={onBack} />; }
