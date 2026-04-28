import { useEffect, useState, useCallback, useMemo } from 'react';
import { useT } from '../theme';
import {
  Btn, Input, SearchBar, TableWrap, THead, TH, TR, TD, Empty,
  ICONS, Ico, SectionTitle, ConfirmModal,
} from '../components/ui';
import { registerApi, storeApi } from '../api/client';

// ─── Constants from i21 ──────────────────────────────────
const toSnake = (s: string) => s.replace(/[A-Z]/g, c => `_${c.toLowerCase()}`);

const REGISTER_CLASSES = [
  'RUBY', 'SAPPHIRE/COMMANDER', 'GASSBOY', 'WAYNE', 'PASSPORT',
  'PALM', 'NUCLEUS', 'RADIANT', 'COMDATA', 'MANUAL',
];
const REGISTER_NOS  = [1, 2];
const LINE_SPEEDS   = [1200, 2400, 4800, 9600, 19200, 38400, 57600, 115200];
const PARITY_OPTS   = [
  { v: 'E', label: 'EVEN' }, { v: 'O', label: 'ODD' }, { v: 'N', label: 'NONE' },
];
const RUBY_PULL     = ['GEMCOM', 'GEMCOM32', 'RUBYLINK'];
const SAPPHIRE_PULL = ['XML'];
const PULL_PERIODS  = ['Shift Close', 'Day Close'];
const PULL_TIME_SETS = [
  'Current Data', 'Last Close Data', 'Last Close Data - 1', 'Last Close Data - 2',
  'Last Close Data - 3', 'Last Close Data - 4', 'Last Close Data - 5', 'Last Close Data - 6', 'Last Close Data - 7',
];
const WAYNE_TYPES   = [
  { v: 'G', label: 'Gateway Plus' }, { v: 'N', label: 'Nucleus N-Link' },
];
const SALES_FROM    = [
  { v: 'D', label: 'Dept Totals' }, { v: 'G', label: 'Group Totals' },
];
const FILE_PATTERNS = ['[prefix]+[MMddyyyyHHmmss]', '[version]+[yyyyMMddHHmmss]'];

const xmlVersionsFor = (cls: string): string[] => {
  switch (cls) {
    case 'PASSPORT': return ['3.3', '3.4'];
    case 'PALM':     return ['3.4'];
    case 'NUCLEUS':  return ['3.3', '3.4'];
    case 'RADIANT':  return ['3.30', '3.41'];
    case 'COMDATA':  return ['3.43'];
    default: return [];
  }
};

const pullTypesFor = (cls: string): string[] => {
  switch (cls) {
    case 'RUBY':                return RUBY_PULL;
    case 'SAPPHIRE/COMMANDER':  return SAPPHIRE_PULL;
    default: return [];
  }
};

type Register = {
  id?: number;
  storeId: number | '';
  registerNo: number;
  registerClass: string;
  description: string;
  isActive: boolean;
  ipAddress: string;
  commPort: string;
  lineSpeed: number | '';
  parity: string;
  registerPath: string;
  dcrPath: string;
  outboundPath: string;
  pullType: string;
  pullTimePeriod: string;
  pullTimeSet: string;
  xmlVersion: string;
  wayneRegisterType: string;
  updateSalesFrom: string;
  fileNamePattern: string;
  usesThirdPartyInterfaceForXmlFiles: boolean;
  notes: string;
};

const blank = (): Register => ({
  storeId: '', registerNo: 1, registerClass: 'MANUAL', description: '', isActive: true,
  ipAddress: '', commPort: '', lineSpeed: '', parity: '',
  registerPath: '', dcrPath: '', outboundPath: '',
  pullType: '', pullTimePeriod: '', pullTimeSet: '', xmlVersion: '',
  wayneRegisterType: '', updateSalesFrom: '', fileNamePattern: '',
  usesThirdPartyInterfaceForXmlFiles: false, notes: '',
});

type FormTabId = 'identity' | 'comm' | 'paths' | 'pull' | 'notes';
const FORM_TABS: { id: FormTabId; label: string }[] = [
  { id: 'identity', label: 'Identity' },
  { id: 'comm',     label: 'Communication' },
  { id: 'paths',    label: 'File Paths' },
  { id: 'pull',     label: 'Pull / Vendor' },
  { id: 'notes',    label: 'Notes' },
];

export default function RegistersPage({ onBack }: { onBack: () => void }) {
  const t = useT();
  const [rows, setRows]     = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterStore, setFilterStore] = useState<string>('');
  const [filterClass, setFilterClass] = useState<string>('');
  const [editing, setEditing] = useState<Register | null>(null);
  const [editId, setEditId]   = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<FormTabId>('identity');
  const [delId, setDelId]   = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr]       = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (search)      params.search        = search;
      if (filterStore) params.storeId       = filterStore;
      if (filterClass) params.registerClass = filterClass;
      setRows(await registerApi.list(params));
    } catch (e: any) { setErr(e.message); }
  }, [search, filterStore, filterClass]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { storeApi.list().then(setStores).catch(() => {}); }, []);

  const storeOptions = useMemo(() =>
    stores.map((s: any) => ({ value: s.id, label: `${s.store_no ?? s.storeNo} — ${s.description ?? ''}`.trim() }))
  , [stores]);

  const openNew  = () => { setEditing(blank()); setEditId(null); setActiveTab('identity'); setErr(''); setFieldErrors({}); };
  const openEdit = (r: any) => {
    setEditing({
      storeId: r.storeId ?? r.store_id ?? '',
      registerNo: r.registerNo ?? r.register_no ?? 1,
      registerClass: r.registerClass ?? r.register_class ?? 'MANUAL',
      description: r.description ?? '',
      isActive: r.isActive ?? r.is_active ?? true,
      ipAddress: r.ipAddress ?? r.ip_address ?? '',
      commPort: r.commPort ?? r.comm_port ?? '',
      lineSpeed: r.lineSpeed ?? r.line_speed ?? '',
      parity: r.parity ?? '',
      registerPath: r.registerPath ?? r.register_path ?? '',
      dcrPath: r.dcrPath ?? r.dcr_path ?? '',
      outboundPath: r.outboundPath ?? r.outbound_path ?? '',
      pullType: r.pullType ?? r.pull_type ?? '',
      pullTimePeriod: r.pullTimePeriod ?? r.pull_time_period ?? '',
      pullTimeSet: r.pullTimeSet ?? r.pull_time_set ?? '',
      xmlVersion: r.xmlVersion ?? r.xml_version ?? '',
      wayneRegisterType: r.wayneRegisterType ?? r.wayne_register_type ?? '',
      updateSalesFrom: r.updateSalesFrom ?? r.update_sales_from ?? '',
      fileNamePattern: r.fileNamePattern ?? r.file_name_pattern ?? '',
      usesThirdPartyInterfaceForXmlFiles: r.usesThirdPartyInterfaceForXmlFiles ?? r.uses_third_party_interface_for_xml_files ?? false,
      notes: r.notes ?? '',
    });
    setEditId(r.id);
    setActiveTab('identity');
    setErr(''); setFieldErrors({});
  };
  const closeModal = () => { setEditing(null); setEditId(null); setErr(''); setFieldErrors({}); };

  const setField = (k: keyof Register, v: any) => {
    setEditing(p => p ? { ...p, [k]: v } : p);
    setFieldErrors(prev => { const n = { ...prev }; delete n[k as string]; return n; });
  };

  const save = async () => {
    if (!editing) return;
    const fe: Record<string, string> = {};
    if (!editing.storeId)        fe.storeId       = 'Store is required.';
    if (!editing.registerClass)  fe.registerClass = 'Register class is required.';
    if (!editing.registerNo)     fe.registerNo    = 'Register no is required.';
    if (Object.keys(fe).length > 0) {
      setFieldErrors(fe);
      setErr('Please fix the highlighted fields.');
      setActiveTab('identity');
      return;
    }
    setSaving(true); setErr('');
    try {
      const camel = {
        ...editing,
        storeId:   Number(editing.storeId),
        lineSpeed: editing.lineSpeed === '' ? null : Number(editing.lineSpeed),
      };
      const payload: any = {};
      for (const [k, v] of Object.entries(camel)) payload[toSnake(k)] = v;
      if (editId) await registerApi.update(editId, payload);
      else        await registerApi.create(payload);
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
    try { await registerApi.delete(id); await load(); }
    catch (e: any) { alert(e.message); }
    setDelId(null);
  };
  const doToggle = async (id: number) => {
    try { await registerApi.toggle(id); await load(); }
    catch (e: any) { alert(e.message); }
  };

  // ─── Render ──────────────────────────────────────────
  return (
    <div>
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
        <span style={{ color: t.text, fontWeight: 600 }}>Registers</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
        <div>
          <SectionTitle>Registers</SectionTitle>
          <div style={{ fontSize: 12.5, color: t.text3, marginTop: 4 }}>POS terminals — class, paths, comms, and pull settings.</div>
        </div>
        <Btn onClick={openNew}><Ico d={ICONS.plus} size={14} color={t.bg} /> New Register</Btn>
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '20px 0 16px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 240 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search by store no, description, class, or IP…" />
        </div>
        <select value={filterStore} onChange={e => setFilterStore(e.target.value)} style={selectSm(t)}>
          <option value="">All stores</option>
          {storeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={filterClass} onChange={e => setFilterClass(e.target.value)} style={selectSm(t)}>
          <option value="">All classes</option>
          {REGISTER_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <TableWrap>
        <THead>
          <TH>Store</TH>
          <TH>Reg #</TH>
          <TH>Class</TH>
          <TH>Description</TH>
          <TH>IP</TH>
          <TH>Status</TH>
          <TH>Actions</TH>
        </THead>
        <tbody>
          {rows.map(r => (
            <TR key={r.id} onClick={() => openEdit(r)}>
              <TD>
                <span style={{ fontFamily: t.mono, fontSize: 13, fontWeight: 700, color: t.amber }}>
                  {r.storeNo ?? r.store_no}
                </span>
                {(r.storeDescription ?? r.store_description) && (
                  <span style={{ fontSize: 11.5, color: t.text3, marginLeft: 6 }}>{r.storeDescription ?? r.store_description}</span>
                )}
              </TD>
              <TD>{r.registerNo ?? r.register_no}</TD>
              <TD>
                <span style={{
                  fontFamily: t.mono, fontSize: 11.5, padding: '2px 6px', borderRadius: 4,
                  background: t.s2, color: t.text2, border: `1px solid ${t.border}`,
                }}>{r.registerClass ?? r.register_class}</span>
              </TD>
              <TD>{r.description || '—'}</TD>
              <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{r.ipAddress ?? r.ip_address ?? '—'}</TD>
              <TD>
                <span style={{
                  display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11,
                  fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.3,
                  background: (r.isActive ?? r.is_active) ? `${t.green}18` : `${t.red}14`,
                  color:      (r.isActive ?? r.is_active) ? t.green : t.red,
                }}>{(r.isActive ?? r.is_active) ? 'Active' : 'Inactive'}</span>
              </TD>
              <TD onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn variant="ghost" small onClick={() => openEdit(r)}>
                    <Ico d={ICONS.edit} size={12} color={t.text2} />
                  </Btn>
                  <Btn variant="ghost" small onClick={() => doToggle(r.id)}>
                    <Ico d={(r.isActive ?? r.is_active) ? ICONS.x : ICONS.check} size={12} color={t.text2} />
                  </Btn>
                  <Btn variant="ghost" small onClick={() => setDelId(r.id)}>
                    <Ico d={ICONS.trash} size={12} color={t.red} />
                  </Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {rows.length === 0 && <Empty message="No registers configured. Click New Register to add one." />}

      {editing && (
        <div onClick={closeModal} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 900,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: t.s1, border: `1px solid ${t.border}`, borderRadius: 12,
            width: '100%', maxWidth: 720, maxHeight: '92vh', overflow: 'hidden',
            boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${t.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: t.text }}>
                {editId ? 'Edit Register' : 'New Register'}
                {editing.registerClass && (
                  <span style={{ marginLeft: 10, fontFamily: t.mono, fontSize: 11.5, padding: '2px 6px', borderRadius: 4, background: t.s2, color: t.text2, border: `1px solid ${t.border}` }}>
                    {editing.registerClass}
                  </span>
                )}
              </div>
              <button onClick={closeModal} style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                color: t.text3, fontSize: 18, lineHeight: 1, padding: 4,
              }}>×</button>
            </div>

            <div style={{ background: t.s2, borderBottom: `1px solid ${t.border}`, overflowX: 'auto' }}>
              <div style={{ display: 'flex', minWidth: 'max-content' }}>
                {FORM_TABS.map(tab => {
                  const active = activeTab === tab.id;
                  return (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                      padding: '9px 16px', border: 'none', background: active ? t.s1 : 'transparent',
                      color: active ? t.amber : t.text3, fontSize: 12.5, fontWeight: active ? 600 : 400,
                      fontFamily: t.font, cursor: 'pointer', whiteSpace: 'nowrap',
                      borderBottom: active ? `2px solid ${t.amber}` : '2px solid transparent',
                    }}>{tab.label}</button>
                  );
                })}
              </div>
            </div>

            <div style={{ padding: '18px 20px', overflow: 'auto', flex: 1 }}>
              {err && (
                <div style={{
                  background: `${t.red}14`, border: `1px solid ${t.red}40`, color: t.red,
                  padding: '8px 12px', borderRadius: 6, fontSize: 12.5, marginBottom: 14,
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <Ico d={ICONS.alert} size={12} color={t.red} /> {err}
                </div>
              )}

              {activeTab === 'identity' && (
                <div>
                  <FRow label="Store" required error={fieldErrors.storeId}>
                    <select value={editing.storeId} onChange={e => setField('storeId', e.target.value ? Number(e.target.value) : '')}
                      style={{ ...selectStyle(t, !!fieldErrors.storeId), maxWidth: 360 }}>
                      <option value="">— Select store —</option>
                      {storeOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </FRow>
                  <FRow label="Register No" required error={fieldErrors.registerNo}>
                    <select value={editing.registerNo} onChange={e => setField('registerNo', Number(e.target.value))}
                      style={{ ...selectStyle(t, !!fieldErrors.registerNo), maxWidth: 140 }}>
                      {REGISTER_NOS.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </FRow>
                  <FRow label="Register Class" required error={fieldErrors.registerClass}>
                    <select value={editing.registerClass} onChange={e => setField('registerClass', e.target.value)}
                      style={{ ...selectStyle(t, !!fieldErrors.registerClass), maxWidth: 280 }}>
                      {REGISTER_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </FRow>
                  <FRow label="Description">
                    <Input value={editing.description} onChange={e => setField('description', e.target.value.slice(0, 100))}
                      placeholder="Friendly name (e.g. Front Counter)" style={{ maxWidth: 360 }} />
                  </FRow>
                  <FCheck label="Active" checked={editing.isActive} onChange={v => setField('isActive', v)} />
                </div>
              )}

              {activeTab === 'comm' && (
                <div>
                  <FRow label="IP Address">
                    <Input value={editing.ipAddress} onChange={e => setField('ipAddress', e.target.value.slice(0, 50))}
                      placeholder="e.g. 192.168.1.10" style={{ maxWidth: 240 }} />
                  </FRow>
                  <FRow label="COM Port">
                    <Input value={editing.commPort} onChange={e => setField('commPort', e.target.value.slice(0, 20))}
                      placeholder="e.g. COM3" style={{ maxWidth: 160 }} />
                  </FRow>
                  <FRow label="Line Speed (Baud)">
                    <select value={editing.lineSpeed} onChange={e => setField('lineSpeed', e.target.value === '' ? '' : Number(e.target.value))}
                      style={{ ...selectStyle(t), maxWidth: 200 }}>
                      <option value="">—</option>
                      {LINE_SPEEDS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </FRow>
                  <FRow label="Parity">
                    <select value={editing.parity} onChange={e => setField('parity', e.target.value)}
                      style={{ ...selectStyle(t), maxWidth: 200 }}>
                      <option value="">—</option>
                      {PARITY_OPTS.map(p => <option key={p.v} value={p.v}>{p.label}</option>)}
                    </select>
                  </FRow>
                </div>
              )}

              {activeTab === 'paths' && (
                <div>
                  <FRow label="Register Path">
                    <Input value={editing.registerPath} onChange={e => setField('registerPath', e.target.value.slice(0, 500))}
                      placeholder="\\server\share\register" style={{ maxWidth: 460 }} />
                  </FRow>
                  <FRow label="DCR Path">
                    <Input value={editing.dcrPath} onChange={e => setField('dcrPath', e.target.value.slice(0, 500))}
                      placeholder="\\server\share\dcr" style={{ maxWidth: 460 }} />
                  </FRow>
                  <FRow label="Outbound Path">
                    <Input value={editing.outboundPath} onChange={e => setField('outboundPath', e.target.value.slice(0, 500))}
                      placeholder="\\server\share\outbound" style={{ maxWidth: 460 }} />
                  </FRow>
                </div>
              )}

              {activeTab === 'pull' && (
                <div>
                  {pullTypesFor(editing.registerClass).length > 0 && (
                    <FRow label="Pull Type">
                      <select value={editing.pullType} onChange={e => setField('pullType', e.target.value)}
                        style={{ ...selectStyle(t), maxWidth: 240 }}>
                        <option value="">—</option>
                        {pullTypesFor(editing.registerClass).map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </FRow>
                  )}
                  {xmlVersionsFor(editing.registerClass).length > 0 && (
                    <FRow label="XML Version">
                      <select value={editing.xmlVersion} onChange={e => setField('xmlVersion', e.target.value)}
                        style={{ ...selectStyle(t), maxWidth: 200 }}>
                        <option value="">—</option>
                        {xmlVersionsFor(editing.registerClass).map(v => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </FRow>
                  )}
                  <FRow label="Pull Time Period">
                    <select value={editing.pullTimePeriod} onChange={e => setField('pullTimePeriod', e.target.value)}
                      style={{ ...selectStyle(t), maxWidth: 240 }}>
                      <option value="">—</option>
                      {PULL_PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </FRow>
                  <FRow label="Pull Time Set">
                    <select value={editing.pullTimeSet} onChange={e => setField('pullTimeSet', e.target.value)}
                      style={{ ...selectStyle(t), maxWidth: 280 }}>
                      <option value="">—</option>
                      {PULL_TIME_SETS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </FRow>
                  {editing.registerClass === 'WAYNE' && (
                    <FRow label="Wayne Register Type">
                      <select value={editing.wayneRegisterType} onChange={e => setField('wayneRegisterType', e.target.value)}
                        style={{ ...selectStyle(t), maxWidth: 240 }}>
                        <option value="">—</option>
                        {WAYNE_TYPES.map(w => <option key={w.v} value={w.v}>{w.label}</option>)}
                      </select>
                    </FRow>
                  )}
                  <FRow label="Update Sales From">
                    <select value={editing.updateSalesFrom} onChange={e => setField('updateSalesFrom', e.target.value)}
                      style={{ ...selectStyle(t), maxWidth: 200 }}>
                      <option value="">—</option>
                      {SALES_FROM.map(s => <option key={s.v} value={s.v}>{s.label}</option>)}
                    </select>
                  </FRow>
                  <FRow label="File Name Pattern">
                    <select value={editing.fileNamePattern} onChange={e => setField('fileNamePattern', e.target.value)}
                      style={{ ...selectStyle(t), maxWidth: 320 }}>
                      <option value="">—</option>
                      {FILE_PATTERNS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </FRow>
                  <FCheck label="Uses 3rd-party interface for XML files"
                    checked={editing.usesThirdPartyInterfaceForXmlFiles}
                    onChange={v => setField('usesThirdPartyInterfaceForXmlFiles', v)} />
                </div>
              )}

              {activeTab === 'notes' && (
                <FRow label="Notes">
                  <textarea value={editing.notes} onChange={e => setField('notes', e.target.value.slice(0, 1000))}
                    rows={6}
                    style={{
                      width: '100%', maxWidth: 560, background: t.s2,
                      border: `1px solid ${t.border}`, borderRadius: 6,
                      padding: '8px 10px', color: t.text, fontSize: 13, fontFamily: t.font,
                      resize: 'vertical', outline: 'none',
                    }} />
                </FRow>
              )}
            </div>

            <div style={{ padding: '12px 20px', borderTop: `1px solid ${t.border}`, display: 'flex', justifyContent: 'flex-end', gap: 8, background: t.s1 }}>
              <Btn variant="ghost" small onClick={closeModal}>Cancel</Btn>
              <Btn small onClick={save} disabled={saving}>
                <Ico d={ICONS.check} size={12} color={t.bg} /> {saving ? 'Saving…' : 'Save'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal open={!!delId}
        message="Delete this register? This action cannot be undone."
        onConfirm={() => delId && doDelete(delId)}
        onClose={() => setDelId(null)} />
    </div>
  );
}

// ─── Local helpers ───────────────────────────────────────
const selectSm = (t: any): React.CSSProperties => ({
  background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6,
  padding: '7px 10px', color: t.text, fontSize: 12.5, fontFamily: t.font,
  outline: 'none', minWidth: 180,
});
const selectStyle = (t: any, error = false): React.CSSProperties => ({
  background: t.s2, border: `1px solid ${error ? t.red : t.border}`, borderRadius: 6,
  padding: '7px 10px', color: t.text, fontSize: 13, fontFamily: t.font,
  outline: 'none', width: '100%',
});

function FRow({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <div style={{ marginBottom: error ? 14 : 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <label style={{ width: 160, minWidth: 160, fontSize: 12.5, color: error ? t.red : t.text2, paddingTop: 7, lineHeight: 1.3 }}>
          {label}{required && <span style={{ color: t.red }}> *</span>}
        </label>
        <div style={{ flex: 1 }}>
          {children}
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

function FCheck({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  const t = useT();
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, gap: 12 }}>
      <div style={{ width: 160, minWidth: 160 }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: t.text }}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}
          style={{ accentColor: t.amber, width: 14, height: 14, cursor: 'pointer' }} />
        {label}
      </label>
    </div>
  );
}
