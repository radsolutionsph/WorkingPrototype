import { useEffect, useState, useCallback } from 'react';
import { customerApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Modal, ConfirmModal, SearchBar, TableWrap, THead, TH, TR, TD, Empty, Card, ICONS, Ico, SectionTitle } from '../components/ui';

const defaultForm = { name: '', email: '', phone: '', address: '', city: '', country: 'Philippines', tax_id: '', notes: '' };

export default function Customers() {
  const t = useT();
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch]       = useState('');
  const [modal, setModal]         = useState(false);
  const [editItem, setEdit]       = useState<any>(null);
  const [form, setForm]           = useState({ ...defaultForm });
  const [delId, setDelId]         = useState<number | null>(null);
  const [viewItem, setViewItem]   = useState<any>(null);

  const load = useCallback(async () => {
    const p: Record<string, string> = {};
    if (search) p.search = search;
    try { setCustomers(await customerApi.list(p)); } catch {}
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const openEdit = (c: any) => {
    setEdit(c);
    setForm({ name: c.name, email: c.email || '', phone: c.phone || '', address: c.address || '', city: c.city || '', country: c.country, tax_id: c.tax_id || '', notes: c.notes || '' });
    setModal(true);
  };

  const submit = async () => {
    try {
      if (editItem) await customerApi.update(editItem.id, form);
      else await customerApi.create(form);
      setModal(false); setEdit(null); setForm({ ...defaultForm }); load();
    } catch (e: any) { alert(e.message); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Customers</SectionTitle>
        <Btn onClick={() => { setEdit(null); setForm({ ...defaultForm }); setModal(true); }}>
          <Ico d={ICONS.plus} size={14} color={t.bg} /> Add Customer
        </Btn>
      </div>
      <div style={{ marginBottom: 16 }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search customers…" />
      </div>
      <TableWrap>
        <THead>
          <TH>Company</TH><TH>Email</TH><TH>Phone</TH><TH>City</TH><TH>Tax ID</TH><TH>Actions</TH>
        </THead>
        <tbody>
          {customers.map(c => (
            <TR key={c.id} onClick={() => setViewItem(c)}>
              <TD style={{ fontWeight: 600 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 6, background: `${t.amber}18`, border: `1px solid ${t.amber}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, fontWeight: 700, color: t.amber }}>{c.name[0]}</div>
                  {c.name}
                </div>
              </TD>
              <TD style={{ color: t.text2 }}>{c.email || '—'}</TD>
              <TD style={{ color: t.text2 }}>{c.phone || '—'}</TD>
              <TD style={{ color: t.text2 }}>{c.city || '—'}</TD>
              <TD style={{ color: t.text3, fontFamily: t.mono, fontSize: 12 }}>{c.tax_id || '—'}</TD>
              <TD onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn variant="ghost" small onClick={() => openEdit(c)}><Ico d={ICONS.edit} size={12} color={t.text2} /></Btn>
                  <Btn variant="ghost" small onClick={() => setDelId(c.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {customers.length === 0 && <Empty message="No customers found" />}

      {/* View Customer */}
      <Modal open={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.name || ''} width={440}>
        {viewItem && (
          <div>
            {[['Email', viewItem.email], ['Phone', viewItem.phone], ['Address', viewItem.address], ['City', viewItem.city], ['Country', viewItem.country], ['Tax ID', viewItem.tax_id]].map(([k, v]) => v && (
              <div key={k as string} style={{ display: 'flex', marginBottom: 10 }}>
                <span style={{ width: 90, fontSize: 12, color: t.text3, flexShrink: 0 }}>{k}</span>
                <span style={{ fontSize: 13, color: t.text }}>{v}</span>
              </div>
            ))}
            {viewItem.notes && <div style={{ marginTop: 12, padding: '10px 12px', background: t.s2, borderRadius: 6, fontSize: 13, color: t.text2 }}>{viewItem.notes}</div>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 18 }}>
              <Btn variant="ghost" onClick={() => { setViewItem(null); openEdit(viewItem); }}>Edit</Btn>
              <Btn variant="ghost" onClick={() => setViewItem(null)}>Close</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); }} title={editItem ? 'Edit Customer' : 'Add Customer'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Input label="Company Name *" value={form.name}  onChange={e => f('name', e.target.value)} />
          <Input label="Email" type="email" value={form.email} onChange={e => f('email', e.target.value)} />
          <Input label="Phone" value={form.phone} onChange={e => f('phone', e.target.value)} />
          <Input label="Tax ID" value={form.tax_id} onChange={e => f('tax_id', e.target.value)} />
          <Input label="City"    value={form.city}    onChange={e => f('city', e.target.value)} />
          <Input label="Country" value={form.country} onChange={e => f('country', e.target.value)} />
        </div>
        <Input label="Address" value={form.address} onChange={e => f('address', e.target.value)} />
        <Input label="Notes"   value={form.notes}   onChange={e => f('notes', e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => { setModal(false); setEdit(null); }}>Cancel</Btn>
          <Btn onClick={submit} disabled={!form.name}>{editItem ? 'Save' : 'Create'}</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={async () => { if (delId) { await customerApi.delete(delId); setDelId(null); load(); }}} message="Delete this customer? All their invoices will also be deleted." />
    </div>
  );
}
