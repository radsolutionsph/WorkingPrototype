import { useEffect, useState, useCallback } from 'react';
import { invoiceApi, customerApi, productApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Sel, Modal, Badge, ConfirmModal, SearchBar, TableWrap, THead, TH, TR, TD, Empty, peso, fmtDate, ICONS, Ico, SectionTitle, statusColor } from '../components/ui';

const STATUSES = ['', 'draft', 'sent', 'paid', 'overdue', 'cancelled'];

export default function Sales() {
  const t = useT();
  const [invoices, setInvoices]   = useState<any[]>([]);
  const [filter, setFilter]       = useState('');
  const [search, setSearch]       = useState('');
  const [modal, setModal]         = useState(false);
  const [viewInv, setViewInv]     = useState<any>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts]   = useState<any[]>([]);
  const [delId, setDelId]         = useState<number | null>(null);
  const [form, setForm] = useState({ customer_id: '', tax_rate: '12', notes: '', due_date: '', items: [{ product_id: '', quantity: '1' }] });

  const load = useCallback(async () => {
    const p: Record<string, string> = {};
    if (filter) p.status = filter;
    if (search) p.search = search;
    try { setInvoices(await invoiceApi.list(p)); } catch {}
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  const openCreate = async () => {
    const [c, p] = await Promise.all([customerApi.list(), productApi.list()]);
    setCustomers(c); setProducts(p);
    setForm({ customer_id: '', tax_rate: '12', notes: '', due_date: '', items: [{ product_id: '', quantity: '1' }] });
    setModal(true);
  };

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { product_id: '', quantity: '1' }] }));
  const rmItem = (i: number) => setForm(f => ({ ...f, items: f.items.filter((_, j) => j !== i) }));
  const updItem = (i: number, k: string, v: string) => setForm(f => {
    const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items };
  });

  const create = async () => {
    try {
      await invoiceApi.create({
        customer_id: +form.customer_id, tax_rate: +form.tax_rate, notes: form.notes,
        due_date: form.due_date || undefined,
        items: form.items.map(i => ({ product_id: +i.product_id, quantity: +i.quantity })),
      });
      setModal(false); load();
    } catch (e: any) { alert(e.message); }
  };

  const updateStatus = async (id: number, status: string) => {
    try { await invoiceApi.updateStatus(id, status); load(); if (viewInv?.id === id) setViewInv(null); }
    catch (e: any) { alert(e.message); }
  };

  const invTotal = form.items.reduce((sum, item) => {
    const p = products.find(p => String(p.id) === item.product_id);
    return sum + (p ? p.sell_price * +item.quantity : 0);
  }, 0);
  const invTax = invTotal * (+form.tax_rate / 100);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Sales & Invoicing</SectionTitle>
        <Btn onClick={openCreate}><Ico d={ICONS.plus} size={14} color={t.bg} /> New Invoice</Btn>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search invoice # or customer…" />
        <div style={{ display: 'flex', gap: 4 }}>
          {STATUSES.map(s => (
            <Btn key={s} variant={filter === s ? 'primary' : 'ghost'} small onClick={() => setFilter(s)}>
              {s || 'All'}
            </Btn>
          ))}
        </div>
      </div>

      <TableWrap>
        <THead>
          <TH>Invoice #</TH><TH>Customer</TH><TH>Issue Date</TH><TH>Due Date</TH>
          <TH right>Subtotal</TH><TH right>Tax</TH><TH right>Total</TH><TH>Status</TH><TH>Actions</TH>
        </THead>
        <tbody>
          {invoices.map(inv => (
            <TR key={inv.id} onClick={() => setViewInv(inv)}>
              <TD style={{ color: t.amber, fontFamily: t.mono, fontSize: 12.5 }}>{inv.invoice_number}</TD>
              <TD style={{ fontWeight: 500 }}>{inv.customer?.name}</TD>
              <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{inv.issue_date}</TD>
              <TD style={{ color: inv.status === 'overdue' ? t.red : t.text2, fontFamily: t.mono, fontSize: 12 }}>{inv.due_date}</TD>
              <TD right style={{ color: t.text2, fontFamily: t.mono }}>{peso(inv.subtotal)}</TD>
              <TD right style={{ color: t.text3, fontFamily: t.mono }}>{peso(inv.tax_amount)}</TD>
              <TD right style={{ fontWeight: 700, fontFamily: t.mono }}>{peso(inv.total)}</TD>
              <TD><Badge color={statusColor(inv.status, t)}>{inv.status}</Badge></TD>
              <TD onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {inv.status === 'draft'    && <Btn variant="ghost"   small onClick={() => updateStatus(inv.id, 'sent')}>Send</Btn>}
                  {(inv.status === 'sent' || inv.status === 'overdue') && <Btn variant="success" small onClick={() => updateStatus(inv.id, 'paid')}>Mark Paid</Btn>}
                  {inv.status !== 'paid' && inv.status !== 'cancelled' && <Btn variant="ghost" small onClick={() => updateStatus(inv.id, 'cancelled')}>Cancel</Btn>}
                  <Btn variant="ghost" small onClick={() => setDelId(inv.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {invoices.length === 0 && <Empty message="No invoices found" />}

      {/* Create Invoice Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create Invoice" width={660}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Sel label="Customer *" value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}>
            <option value="">Select customer…</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Sel>
          <Input label="Due Date" type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
          <Input label="Tax Rate (%)" type="number" value={form.tax_rate} onChange={e => setForm(f => ({ ...f, tax_rate: e.target.value }))} />
          <Input label="Notes" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional" />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 11.5, color: t.text2, marginBottom: 8, fontWeight: 500 }}>Line Items *</label>
          {form.items.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <select value={item.product_id} onChange={e => updItem(i, 'product_id', e.target.value)} style={{ flex: 2, padding: '9px 10px', background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.font }}>
                <option value="">Select product…</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name} ({peso(p.sell_price)}) [Qty:{p.quantity}]</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={e => updItem(i, 'quantity', e.target.value)} placeholder="Qty" style={{ width: 70, padding: '9px 8px', background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, textAlign: 'center', fontFamily: t.mono }} />
              {form.items.length > 1 && <button onClick={() => rmItem(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Ico d={ICONS.x} size={14} color={t.red} /></button>}
            </div>
          ))}
          <Btn variant="ghost" small onClick={addItem}>+ Add Line</Btn>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: `1px solid ${t.border}`, marginTop: 4 }}>
          <div style={{ fontSize: 13, color: t.text2 }}>
            Subtotal: <strong style={{ color: t.text, fontFamily: t.mono }}>{peso(invTotal)}</strong>{' '}
            Tax ({form.tax_rate}%): <strong style={{ color: t.text, fontFamily: t.mono }}>{peso(invTax)}</strong>
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, fontFamily: t.mono, color: t.amber }}>Total: {peso(invTotal + invTax)}</div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
          <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn onClick={create} disabled={!form.customer_id || !form.items[0]?.product_id}>Create Invoice</Btn>
        </div>
      </Modal>

      {/* View Invoice Modal */}
      <Modal open={!!viewInv} onClose={() => setViewInv(null)} title={`Invoice ${viewInv?.invoice_number || ''}`} width={620}>
        {viewInv && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                ['Customer',   viewInv.customer?.name],
                ['Status',     viewInv.status.toUpperCase()],
                ['Issue Date', viewInv.issue_date],
                ['Due Date',   viewInv.due_date],
                ['Tax Rate',   `${viewInv.tax_rate}%`],
                ['Paid Date',  viewInv.paid_date || '—'],
              ].map(([k, v]) => (
                <div key={k as string}>
                  <div style={{ fontSize: 11, color: t.text3, marginBottom: 3 }}>{k}</div>
                  <div style={{ fontSize: 13, color: t.text, fontWeight: 500 }}>{v}</div>
                </div>
              ))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 13 }}>
              <thead><tr style={{ background: t.s2 }}>
                {['Product', 'Unit Price', 'Qty', 'Total'].map(h => <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t.text3, fontSize: 10.5, textTransform: 'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {(viewInv.items || []).map((item: any) => (
                  <tr key={item.id} style={{ borderTop: `1px solid ${t.border}` }}>
                    <td style={{ padding: '9px 12px', color: t.text }}>{item.product?.name}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono, color: t.text2 }}>{peso(item.unit_price)}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono }}>{item.quantity}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono, fontWeight: 600 }}>{peso(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: 'right', fontSize: 13, color: t.text2, lineHeight: 1.8 }}>
              Subtotal: {peso(viewInv.subtotal)}<br />
              Tax: {peso(viewInv.tax_amount)}<br />
              <strong style={{ fontSize: 16, color: t.text, fontFamily: t.mono }}>Total: {peso(viewInv.total)}</strong>
            </div>
            {viewInv.notes && <div style={{ marginTop: 12, padding: '10px 12px', background: t.s2, borderRadius: 6, fontSize: 13, color: t.text2 }}>Notes: {viewInv.notes}</div>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              {viewInv.status === 'draft'    && <Btn variant="ghost" onClick={() => updateStatus(viewInv.id, 'sent')}>Mark Sent</Btn>}
              {(viewInv.status === 'sent' || viewInv.status === 'overdue') && <Btn variant="success" onClick={() => updateStatus(viewInv.id, 'paid')}>Mark Paid</Btn>}
              <Btn variant="ghost" onClick={() => setViewInv(null)}>Close</Btn>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={async () => { if (delId) { await invoiceApi.delete(delId); load(); }}} message="Delete this invoice?" />
    </div>
  );
}
