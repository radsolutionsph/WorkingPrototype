import { useEffect, useState, useCallback } from 'react';
import { poApi, supplierApi, productApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Sel, Modal, Badge, ConfirmModal, TableWrap, THead, TH, TR, TD, Empty, KpiCard, Card, SearchBar, peso, fmtDate, ICONS, Ico, SectionTitle, Tabs, statusColor } from '../components/ui';

const defaultPOForm = { supplier_id: '', notes: '', expected_date: '', items: [{ product_id: '', quantity: '1', unit_cost: '' }] };
const defaultSupForm = { name: '', email: '', phone: '', address: '', city: '', country: 'Philippines', contact_person: '', tax_id: '', notes: '' };

export default function Purchasing() {
  const t = useT();
  const [tab, setTab]           = useState('Purchase Orders');
  const [pos, setPos]           = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [products, setProducts]   = useState<any[]>([]);
  const [poModal, setPoModal]     = useState(false);
  const [supModal, setSupModal]   = useState(false);
  const [editSup, setEditSup]     = useState<any>(null);
  const [viewPo, setViewPo]       = useState<any>(null);
  const [poForm, setPoForm]       = useState({ ...defaultPOForm });
  const [supForm, setSupForm]     = useState({ ...defaultSupForm });
  const [delSupId, setDelSupId]   = useState<number | null>(null);
  const [delPoId, setDelPoId]     = useState<number | null>(null);
  const [receiveModal, setReceiveModal] = useState<any>(null);
  const [receiveQtys, setReceiveQtys]   = useState<Record<number, number>>({});
  const [supSearch, setSupSearch] = useState('');

  const loadPos = useCallback(async () => { try { setPos(await poApi.list()); } catch {} }, []);
  const loadSups = useCallback(async () => {
    const p: Record<string, string> = {};
    if (supSearch) p.search = supSearch;
    try { setSuppliers(await supplierApi.list(p)); } catch {}
  }, [supSearch]);

  useEffect(() => { loadPos(); loadSups(); productApi.list().then(setProducts).catch(() => {}); }, [loadPos, loadSups]);

  // PO form helpers
  const addItem = () => setPoForm(f => ({ ...f, items: [...f.items, { product_id: '', quantity: '1', unit_cost: '' }] }));
  const rmItem  = (i: number) => setPoForm(f => ({ ...f, items: f.items.filter((_, j) => j !== i) }));
  const updItem = (i: number, k: string, v: string) => {
    setPoForm(f => { const items = [...f.items]; items[i] = { ...items[i], [k]: v }; return { ...f, items }; });
  };

  const createPo = async () => {
    try {
      await poApi.create({
        supplier_id: +poForm.supplier_id, notes: poForm.notes,
        expected_date: poForm.expected_date || undefined,
        items: poForm.items.map(i => ({ product_id: +i.product_id, quantity: +i.quantity, unit_cost: +i.unit_cost })),
      });
      setPoModal(false); setPoForm({ ...defaultPOForm }); loadPos();
    } catch (e: any) { alert(e.message); }
  };

  const updatePoStatus = async (id: number, status: string) => {
    try { await poApi.updateStatus(id, status); loadPos(); } catch (e: any) { alert(e.message); }
  };

  const doReceive = async () => {
    if (!receiveModal) return;
    const items = receiveModal.items.map((item: any) => ({ item_id: item.id, received_qty: receiveQtys[item.id] || 0 }));
    try { await poApi.receive(receiveModal.id, { items }); setReceiveModal(null); loadPos(); } catch (e: any) { alert(e.message); }
  };

  const openReceive = (po: any) => {
    setReceiveQtys(Object.fromEntries(po.items.map((i: any) => [i.id, i.quantity - i.received_qty])));
    setReceiveModal(po);
  };

  const openEditSup = (s: any) => {
    setEditSup(s);
    setSupForm({ name: s.name, email: s.email || '', phone: s.phone || '', address: s.address || '', city: s.city || '', country: s.country, contact_person: s.contact_person || '', tax_id: s.tax_id || '', notes: s.notes || '' });
    setSupModal(true);
  };

  const submitSup = async () => {
    try {
      if (editSup) await supplierApi.update(editSup.id, supForm);
      else await supplierApi.create(supForm);
      setSupModal(false); setEditSup(null); setSupForm({ ...defaultSupForm }); loadSups();
    } catch (e: any) { alert(e.message); }
  };

  const poTotal = poForm.items.reduce((s, i) => s + (+i.unit_cost * +i.quantity), 0);

  return (
    <div>
      <SectionTitle>Purchasing</SectionTitle>
      <Tabs tabs={['Purchase Orders', 'Suppliers']} active={tab} onChange={setTab} />

      {/* ── Purchase Orders ── */}
      {tab === 'Purchase Orders' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <Btn onClick={() => { setPoForm({ ...defaultPOForm }); setPoModal(true); }}>
              <Ico d={ICONS.plus} size={14} color={t.bg} /> New Purchase Order
            </Btn>
          </div>
          <TableWrap>
            <THead>
              <TH>PO Number</TH><TH>Supplier</TH><TH>Order Date</TH><TH>Expected</TH>
              <TH right>Total</TH><TH>Status</TH><TH>Actions</TH>
            </THead>
            <tbody>
              {pos.map(po => (
                <TR key={po.id} onClick={() => setViewPo(po)}>
                  <TD style={{ color: t.amber, fontFamily: t.mono, fontSize: 12.5 }}>{po.po_number}</TD>
                  <TD style={{ fontWeight: 500 }}>{po.supplier?.name}</TD>
                  <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{po.order_date}</TD>
                  <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{po.expected_date || '—'}</TD>
                  <TD right style={{ fontWeight: 700, fontFamily: t.mono }}>{peso(po.total)}</TD>
                  <TD><Badge color={statusColor(po.status, t)}>{po.status}</Badge></TD>
                  <TD onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {po.status === 'draft'   && <Btn variant="ghost" small onClick={() => updatePoStatus(po.id, 'ordered')}>Order</Btn>}
                      {(po.status === 'ordered' || po.status === 'partial') && <Btn variant="success" small onClick={() => openReceive(po)}>Receive</Btn>}
                      {po.status !== 'received' && po.status !== 'cancelled' && <Btn variant="ghost" small onClick={() => updatePoStatus(po.id, 'cancelled')}>Cancel</Btn>}
                      {po.status !== 'received' && <Btn variant="ghost" small onClick={() => setDelPoId(po.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>}
                    </div>
                  </TD>
                </TR>
              ))}
            </tbody>
          </TableWrap>
          {pos.length === 0 && <Empty message="No purchase orders yet" />}
        </div>
      )}

      {/* ── Suppliers ── */}
      {tab === 'Suppliers' && (
        <div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', marginBottom: 16 }}>
            <SearchBar value={supSearch} onChange={setSupSearch} placeholder="Search suppliers…" />
            <Btn onClick={() => { setEditSup(null); setSupForm({ ...defaultSupForm }); setSupModal(true); }}>
              <Ico d={ICONS.plus} size={14} color={t.bg} /> Add Supplier
            </Btn>
          </div>
          <TableWrap>
            <THead>
              <TH>Supplier</TH><TH>Contact Person</TH><TH>Email</TH><TH>Phone</TH>
              <TH>City</TH><TH>Tax ID</TH><TH>Status</TH><TH>Actions</TH>
            </THead>
            <tbody>
              {suppliers.map(s => (
                <TR key={s.id}>
                  <TD style={{ fontWeight: 600 }}>{s.name}</TD>
                  <TD style={{ color: t.text2 }}>{s.contact_person || '—'}</TD>
                  <TD style={{ color: t.text2 }}>{s.email || '—'}</TD>
                  <TD style={{ color: t.text2 }}>{s.phone || '—'}</TD>
                  <TD style={{ color: t.text2 }}>{s.city || '—'}</TD>
                  <TD style={{ color: t.text3, fontFamily: t.mono, fontSize: 12 }}>{s.tax_id || '—'}</TD>
                  <TD><Badge color={s.is_active ? t.green : t.text3}>{s.is_active ? 'Active' : 'Inactive'}</Badge></TD>
                  <TD>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <Btn variant="ghost" small onClick={() => openEditSup(s)}><Ico d={ICONS.edit} size={12} color={t.text2} /></Btn>
                      <Btn variant="ghost" small onClick={() => supplierApi.toggle(s.id).then(loadSups)}>
                        {s.is_active ? 'Deactivate' : 'Activate'}
                      </Btn>
                      <Btn variant="ghost" small onClick={() => setDelSupId(s.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                    </div>
                  </TD>
                </TR>
              ))}
            </tbody>
          </TableWrap>
          {suppliers.length === 0 && <Empty message="No suppliers found" />}
        </div>
      )}

      {/* Create PO Modal */}
      <Modal open={poModal} onClose={() => setPoModal(false)} title="Create Purchase Order" width={660}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Sel label="Supplier *" value={poForm.supplier_id} onChange={e => setPoForm(f => ({ ...f, supplier_id: e.target.value }))}>
            <option value="">Select supplier…</option>
            {suppliers.filter(s => s.is_active).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Sel>
          <Input label="Expected Date" type="date" value={poForm.expected_date} onChange={e => setPoForm(f => ({ ...f, expected_date: e.target.value }))} />
          <Input label="Notes" value={poForm.notes} onChange={e => setPoForm(f => ({ ...f, notes: e.target.value }))} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 11.5, color: t.text2, marginBottom: 8, fontWeight: 500 }}>Items *</label>
          {poForm.items.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
              <select value={item.product_id} onChange={e => updItem(i, 'product_id', e.target.value)} style={{ flex: 2, padding: '9px 10px', background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.font }}>
                <option value="">Select product…</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
              </select>
              <input type="number" min="1" value={item.quantity} onChange={e => updItem(i, 'quantity', e.target.value)} placeholder="Qty" style={{ width: 60, padding: '9px 8px', background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, textAlign: 'center', fontFamily: t.mono }} />
              <input type="number" min="0" value={item.unit_cost} onChange={e => updItem(i, 'unit_cost', e.target.value)} placeholder="Unit cost" style={{ width: 100, padding: '9px 8px', background: t.s2, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.mono }} />
              {poForm.items.length > 1 && <button onClick={() => rmItem(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}><Ico d={ICONS.x} size={14} color={t.red} /></button>}
            </div>
          ))}
          <Btn variant="ghost" small onClick={addItem}>+ Add Item</Btn>
        </div>
        <div style={{ textAlign: 'right', fontSize: 14, fontWeight: 700, fontFamily: t.mono, color: t.amber, marginBottom: 16 }}>Total: {peso(poTotal)}</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <Btn variant="ghost" onClick={() => setPoModal(false)}>Cancel</Btn>
          <Btn onClick={createPo} disabled={!poForm.supplier_id || !poForm.items[0]?.product_id}>Create PO</Btn>
        </div>
      </Modal>

      {/* View PO Modal */}
      <Modal open={!!viewPo} onClose={() => setViewPo(null)} title={`Purchase Order ${viewPo?.po_number || ''}`} width={580}>
        {viewPo && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
              {[['Supplier', viewPo.supplier?.name], ['Status', viewPo.status], ['Order Date', viewPo.order_date], ['Expected', viewPo.expected_date || '—'], ['Received', viewPo.received_date || '—'], ['Notes', viewPo.notes || '—']].map(([k, v]) => (
                <div key={k as string}>
                  <div style={{ fontSize: 11, color: t.text3, marginBottom: 2 }}>{k}</div>
                  <div style={{ fontSize: 13, color: t.text }}>{v}</div>
                </div>
              ))}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 12, fontSize: 13 }}>
              <thead><tr style={{ background: t.s2 }}>
                {['Product', 'Unit Cost', 'Ordered', 'Received', 'Total'].map(h => <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: t.text3, fontSize: 10.5, textTransform: 'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {(viewPo.items || []).map((item: any) => (
                  <tr key={item.id} style={{ borderTop: `1px solid ${t.border}` }}>
                    <td style={{ padding: '9px 12px', color: t.text }}>{item.product?.name}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono, color: t.text2 }}>{peso(item.unit_cost)}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono }}>{item.quantity}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono, color: item.received_qty >= item.quantity ? t.green : t.orange }}>{item.received_qty}</td>
                    <td style={{ padding: '9px 12px', fontFamily: t.mono, fontWeight: 600 }}>{peso(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ textAlign: 'right', fontWeight: 700, fontFamily: t.mono, fontSize: 15, color: t.amber }}>Total: {peso(viewPo.total)}</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <Btn variant="ghost" onClick={() => setViewPo(null)}>Close</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Receive Items Modal */}
      <Modal open={!!receiveModal} onClose={() => setReceiveModal(null)} title="Receive Items" width={520}>
        {receiveModal && (
          <div>
            {receiveModal.items.map((item: any) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, padding: '10px 12px', background: t.s2, borderRadius: 8 }}>
                <div style={{ flex: 1, fontSize: 13, color: t.text }}>{item.product?.name}</div>
                <div style={{ fontSize: 12, color: t.text2 }}>Ordered: {item.quantity}, Received: {item.received_qty}</div>
                <input type="number" min="0" max={item.quantity - item.received_qty} value={receiveQtys[item.id] || 0}
                  onChange={e => setReceiveQtys(q => ({ ...q, [item.id]: +e.target.value }))}
                  style={{ width: 70, padding: '7px 8px', background: t.s1, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, textAlign: 'center', fontFamily: t.mono }} />
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <Btn variant="ghost" onClick={() => setReceiveModal(null)}>Cancel</Btn>
              <Btn variant="success" onClick={doReceive}>Confirm Receipt</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Supplier Modal */}
      <Modal open={supModal} onClose={() => { setSupModal(false); setEditSup(null); }} title={editSup ? 'Edit Supplier' : 'Add Supplier'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Input label="Company Name *" value={supForm.name} onChange={e => setSupForm(f => ({ ...f, name: e.target.value }))} />
          <Input label="Contact Person"  value={supForm.contact_person} onChange={e => setSupForm(f => ({ ...f, contact_person: e.target.value }))} />
          <Input label="Email" type="email" value={supForm.email} onChange={e => setSupForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="Phone" value={supForm.phone} onChange={e => setSupForm(f => ({ ...f, phone: e.target.value }))} />
          <Input label="City"  value={supForm.city}  onChange={e => setSupForm(f => ({ ...f, city: e.target.value }))} />
          <Input label="Country" value={supForm.country} onChange={e => setSupForm(f => ({ ...f, country: e.target.value }))} />
          <Input label="Tax ID"  value={supForm.tax_id} onChange={e => setSupForm(f => ({ ...f, tax_id: e.target.value }))} />
        </div>
        <Input label="Address" value={supForm.address} onChange={e => setSupForm(f => ({ ...f, address: e.target.value }))} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => { setSupModal(false); setEditSup(null); }}>Cancel</Btn>
          <Btn onClick={submitSup} disabled={!supForm.name}>{editSup ? 'Save' : 'Add Supplier'}</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!delSupId} onClose={() => setDelSupId(null)} onConfirm={async () => { if (delSupId) { await supplierApi.delete(delSupId); setDelSupId(null); loadSups(); }}} message="Delete this supplier?" />
      <ConfirmModal open={!!delPoId} onClose={() => setDelPoId(null)} onConfirm={async () => { if (delPoId) { await poApi.delete(delPoId); setDelPoId(null); loadPos(); }}} message="Delete this purchase order?" />
    </div>
  );
}
