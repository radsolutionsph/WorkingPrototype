import { useEffect, useState, useCallback } from 'react';
import { productApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Sel, Modal, Badge, ConfirmModal, SearchBar, TableWrap, THead, TH, TR, TD, Empty, peso, ICONS, Ico, SectionTitle } from '../components/ui';

const CATEGORIES = ['Electronics', 'Office Supplies', 'Furniture', 'Cleaning', 'General'];

const defaultForm = { sku: '', name: '', description: '', category: 'Electronics', unit: 'pcs', cost_price: '', sell_price: '', quantity: '', reorder_level: '10' };

export default function Inventory() {
  const t = useT();
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch]     = useState('');
  const [catFilter, setCat]     = useState('');
  const [lowOnly, setLow]       = useState(false);
  const [modal, setModal]       = useState(false);
  const [editItem, setEdit]     = useState<any>(null);
  const [form, setForm]         = useState({ ...defaultForm });
  const [delId, setDelId]       = useState<number | null>(null);
  const [stockModal, setStockModal] = useState<any>(null);
  const [stockForm, setStockForm]   = useState({ type: 'in', quantity: '', reason: '' });

  const load = useCallback(async () => {
    const p: Record<string, string> = {};
    if (search) p.search = search;
    if (catFilter) p.category = catFilter;
    if (lowOnly) p.low_stock = 'true';
    try { setProducts(await productApi.list(p)); } catch {}
  }, [search, catFilter, lowOnly]);

  useEffect(() => { load(); }, [load]);

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const openEdit = (p: any) => {
    setEdit(p);
    setForm({ sku: p.sku, name: p.name, description: p.description || '', category: p.category, unit: p.unit, cost_price: String(p.cost_price), sell_price: String(p.sell_price), quantity: String(p.quantity), reorder_level: String(p.reorder_level) });
    setModal(true);
  };

  const submit = async () => {
    const payload = { ...form, cost_price: +form.cost_price, sell_price: +form.sell_price, quantity: +form.quantity, reorder_level: +form.reorder_level };
    try {
      if (editItem) await productApi.update(editItem.id, payload);
      else await productApi.create(payload);
      setModal(false); setEdit(null); setForm({ ...defaultForm }); load();
    } catch (e: any) { alert(e.message); }
  };

  const doDelete = async () => {
    if (!delId) return;
    try { await productApi.delete(delId); setDelId(null); load(); } catch (e: any) { alert(e.message); }
  };

  const doStock = async () => {
    if (!stockModal || !stockForm.quantity) return;
    try {
      await fetch('/api/stock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product_id: stockModal.id, type: stockForm.type, quantity: +stockForm.quantity, reason: stockForm.reason }) });
      setStockModal(null); setStockForm({ type: 'in', quantity: '', reason: '' }); load();
    } catch {}
  };

  const stockColor = (qty: number, reorder: number) => qty <= 0 ? t.red : qty <= reorder ? t.orange : t.green;
  const stockLabel = (qty: number, reorder: number) => qty <= 0 ? 'Out' : qty <= reorder ? 'Low' : 'In Stock';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>Inventory</SectionTitle>
        <Btn onClick={() => { setEdit(null); setForm({ ...defaultForm }); setModal(true); }}>
          <Ico d={ICONS.plus} size={14} color={t.bg} /> Add Product
        </Btn>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search by name, SKU, category…" />
        <select value={catFilter} onChange={e => setCat(e.target.value)} style={{ padding: '9px 12px', background: t.s1, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.font }}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <Btn variant={lowOnly ? 'danger' : 'ghost'} small onClick={() => setLow(!lowOnly)}>Low Stock</Btn>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[
          { label: `${products.length} total`, color: t.text2 },
          { label: `${products.filter(p => p.quantity <= 0).length} out of stock`, color: t.red },
          { label: `${products.filter(p => p.quantity > 0 && p.quantity <= p.reorder_level).length} low stock`, color: t.orange },
        ].map(c => <span key={c.label} style={{ fontSize: 12, color: c.color, padding: '3px 10px', background: `${c.color}12`, borderRadius: 20, border: `1px solid ${c.color}28` }}>{c.label}</span>)}
      </div>

      <TableWrap>
        <THead>
          <TH>SKU</TH><TH>Product Name</TH><TH>Category</TH><TH>Unit</TH>
          <TH right>Cost</TH><TH right>Price</TH><TH right>Qty</TH><TH right>Reorder</TH>
          <TH>Status</TH><TH>Actions</TH>
        </THead>
        <tbody>
          {products.map(p => (
            <TR key={p.id}>
              <TD style={{ color: t.amber, fontFamily: t.mono, fontSize: 12 }}>{p.sku}</TD>
              <TD style={{ fontWeight: 500 }}>{p.name}</TD>
              <TD style={{ color: t.text2 }}>{p.category}</TD>
              <TD style={{ color: t.text3 }}>{p.unit}</TD>
              <TD right style={{ color: t.text3, fontFamily: t.mono }}>{peso(p.cost_price)}</TD>
              <TD right style={{ fontWeight: 600, fontFamily: t.mono }}>{peso(p.sell_price)}</TD>
              <TD right style={{ fontWeight: 700, fontFamily: t.mono, color: stockColor(p.quantity, p.reorder_level) }}>{p.quantity}</TD>
              <TD right style={{ color: t.text3, fontFamily: t.mono }}>{p.reorder_level}</TD>
              <TD><Badge color={stockColor(p.quantity, p.reorder_level)}>{stockLabel(p.quantity, p.reorder_level)}</Badge></TD>
              <TD>
                <div style={{ display: 'flex', gap: 5 }}>
                  <Btn variant="ghost" small onClick={() => { setStockModal(p); setStockForm({ type: 'in', quantity: '', reason: '' }); }}>
                    <Ico d={ICONS.layers} size={12} color={t.text2} /> Stock
                  </Btn>
                  <Btn variant="ghost" small onClick={() => openEdit(p)}><Ico d={ICONS.edit} size={12} color={t.text2} /></Btn>
                  <Btn variant="ghost" small onClick={() => setDelId(p.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {products.length === 0 && <Empty message="No products found" />}

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); }} title={editItem ? 'Edit Product' : 'Add Product'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Input label="SKU *" value={form.sku} onChange={e => f('sku', e.target.value)} disabled={!!editItem} placeholder="ELC-006" />
          <Input label="Product Name *" value={form.name} onChange={e => f('name', e.target.value)} />
          <Sel label="Category" value={form.category} onChange={e => f('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </Sel>
          <Input label="Unit" value={form.unit} onChange={e => f('unit', e.target.value)} />
          <Input label="Cost Price" type="number" value={form.cost_price} onChange={e => f('cost_price', e.target.value)} />
          <Input label="Sell Price" type="number" value={form.sell_price} onChange={e => f('sell_price', e.target.value)} />
          <Input label="Quantity" type="number" value={form.quantity} onChange={e => f('quantity', e.target.value)} />
          <Input label="Reorder Level" type="number" value={form.reorder_level} onChange={e => f('reorder_level', e.target.value)} />
        </div>
        <Input label="Description" value={form.description} onChange={e => f('description', e.target.value)} placeholder="Optional" />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => { setModal(false); setEdit(null); }}>Cancel</Btn>
          <Btn onClick={submit} disabled={!form.sku || !form.name}>{editItem ? 'Save Changes' : 'Create'}</Btn>
        </div>
      </Modal>

      {/* Stock Adjustment Modal */}
      <Modal open={!!stockModal} onClose={() => setStockModal(null)} title={`Stock Adjustment — ${stockModal?.name}`} width={400}>
        <div style={{ padding: '10px 0', marginBottom: 14, color: t.text2, fontSize: 13 }}>
          Current quantity: <strong style={{ color: t.text, fontFamily: t.mono }}>{stockModal?.quantity}</strong>
        </div>
        <Sel label="Type" value={stockForm.type} onChange={e => setStockForm(f => ({ ...f, type: e.target.value }))}>
          <option value="in">Stock In (+)</option>
          <option value="out">Stock Out (−)</option>
          <option value="adjustment">Set Quantity</option>
        </Sel>
        <Input label="Quantity" type="number" value={stockForm.quantity} onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))} />
        <Input label="Reason" value={stockForm.reason} onChange={e => setStockForm(f => ({ ...f, reason: e.target.value }))} placeholder="Optional" />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => setStockModal(null)}>Cancel</Btn>
          <Btn onClick={doStock} disabled={!stockForm.quantity}>Submit</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={doDelete} message="Delete this product? This cannot be undone." />
    </div>
  );
}
