import { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { expenseApi, reportApi, invoiceApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Sel, Modal, Badge, ConfirmModal, TableWrap, THead, TH, TR, TD, Empty, KpiCard, Card, peso, fmtDate, ICONS, Ico, SectionTitle, Tabs, statusColor } from '../components/ui';

const EXP_CATEGORIES = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Logistics', 'Maintenance', 'Travel', 'Other'];
const PAY_METHODS   = ['cash', 'bank_transfer', 'credit_card', 'check'];
const defaultForm   = { category: 'Rent', description: '', amount: '', date: '', vendor: '', payment_method: 'bank_transfer', reference: '' };

export default function Finance() {
  const t = useT();
  const [tab, setTab]           = useState('Overview');
  const [finance, setFinance]   = useState<any>(null);
  const [catData, setCatData]   = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [arInvoices, setAr]     = useState<any[]>([]);
  const [modal, setModal]       = useState(false);
  const [editExp, setEdit]      = useState<any>(null);
  const [form, setForm]         = useState({ ...defaultForm });
  const [delId, setDelId]       = useState<number | null>(null);
  const [catFilter, setCatF]    = useState('');

  const load = useCallback(async () => {
    try { setFinance(await reportApi.finance()); } catch {}
    try { setCatData(await reportApi.expensesByCategory()); } catch {}
  }, []);

  const loadExpenses = useCallback(async () => {
    const p: Record<string, string> = {};
    if (catFilter) p.category = catFilter;
    try { setExpenses(await expenseApi.list(p)); } catch {}
  }, [catFilter]);

  const loadAr = useCallback(async () => {
    try { setAr(await invoiceApi.list({ status: 'sent' })); } catch {}
  }, []);

  useEffect(() => { load(); loadExpenses(); loadAr(); }, [load, loadExpenses, loadAr]);

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const openEdit = (e: any) => {
    setEdit(e);
    setForm({ category: e.category, description: e.description, amount: String(e.amount), date: e.date, vendor: e.vendor || '', payment_method: e.payment_method, reference: e.reference || '' });
    setModal(true);
  };

  const submit = async () => {
    try {
      if (editExp) await expenseApi.update(editExp.id, form);
      else await expenseApi.create(form);
      setModal(false); setEdit(null); setForm({ ...defaultForm }); load(); loadExpenses();
    } catch (e: any) { alert(e.message); }
  };

  const PIE_COLORS = [t.amber, t.teal, t.red, t.green, t.orange, t.purple, '#8884d8', '#82ca9d'];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
        <div style={{ color: t.text2, marginBottom: 4, fontWeight: 600 }}>{label}</div>
        {payload.map((p: any) => <div key={p.name} style={{ color: p.color }}>{p.name}: {peso(p.value)}</div>)}
      </div>
    );
  };

  return (
    <div>
      <SectionTitle>Finance</SectionTitle>
      <Tabs tabs={['Overview', 'Expenses', 'Accounts Receivable']} active={tab} onChange={setTab} />

      {/* ── Overview ── */}
      {tab === 'Overview' && finance && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
            <KpiCard label="Total Revenue"   value={peso(finance.totals.revenue)}    icon={ICONS.dollar} color={t.green}  />
            <KpiCard label="Total Expenses"  value={peso(finance.totals.expenses)}   icon={ICONS.tag}    color={t.red}    />
            <KpiCard label="Net Profit"      value={peso(finance.totals.net_profit)} icon={ICONS.bar}    color={finance.totals.net_profit >= 0 ? t.teal : t.red} />
            <KpiCard label="Expense Cats"    value={String(catData.length)}          icon={ICONS.layers} color={t.purple} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14, marginBottom: 14 }}>
            <Card>
              <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 13.5, fontWeight: 600 }}>Monthly P&L (2026)</h4>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={finance.monthly} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
                  <XAxis dataKey="month_name" tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="revenue"  fill={t.green} radius={[3,3,0,0]} name="Revenue" />
                  <Bar dataKey="expenses" fill={t.red}   radius={[3,3,0,0]} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 13.5, fontWeight: 600 }}>Expenses by Category</h4>
              <PieChart width={240} height={180} style={{ margin: '0 auto' }}>
                <Pie data={catData} cx={115} cy={85} innerRadius={50} outerRadius={80} dataKey="total" paddingAngle={2}>
                  {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: any) => peso(v)} />
              </PieChart>
              <div style={{ marginTop: 8 }}>
                {catData.slice(0, 5).map((c, i) => (
                  <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                      <span style={{ color: t.text2 }}>{c.category}</span>
                    </div>
                    <span style={{ fontFamily: t.mono, color: t.text }}>{peso(c.total)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Monthly P&L table */}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: `1px solid ${t.border}` }}>
              <h4 style={{ margin: 0, color: t.text, fontSize: 13.5, fontWeight: 600 }}>Monthly Summary</h4>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ background: t.s2 }}>
                {['Month','Revenue','Expenses','Net Profit','Margin'].map(h => <th key={h} style={{ padding: '9px 16px', textAlign: 'left', fontSize: 10.5, color: t.text3, fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>)}
              </tr></thead>
              <tbody>
                {finance.monthly.filter((m: any) => m.revenue > 0 || m.expenses > 0).map((m: any) => {
                  const profit = m.revenue - m.expenses;
                  const margin = m.revenue > 0 ? ((profit / m.revenue) * 100).toFixed(1) : '—';
                  return (
                    <tr key={m.month} style={{ borderTop: `1px solid ${t.border}` }}>
                      <td style={{ padding: '10px 16px', color: t.text, fontWeight: 500 }}>{m.month_name} 2026</td>
                      <td style={{ padding: '10px 16px', color: t.green,  fontFamily: t.mono }}>{peso(m.revenue)}</td>
                      <td style={{ padding: '10px 16px', color: t.red,    fontFamily: t.mono }}>{peso(m.expenses)}</td>
                      <td style={{ padding: '10px 16px', color: profit >= 0 ? t.teal : t.red, fontFamily: t.mono, fontWeight: 700 }}>{peso(profit)}</td>
                      <td style={{ padding: '10px 16px', color: t.text2 }}>{margin !== '—' ? `${margin}%` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {/* ── Expenses ── */}
      {tab === 'Expenses' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <select value={catFilter} onChange={e => setCatF(e.target.value)} style={{ padding: '8px 12px', background: t.s1, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.font }}>
                <option value="">All Categories</option>
                {EXP_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <Btn onClick={() => { setEdit(null); setForm({ ...defaultForm }); setModal(true); }}>
              <Ico d={ICONS.plus} size={14} color={t.bg} /> Add Expense
            </Btn>
          </div>
          <TableWrap>
            <THead>
              <TH>Date</TH><TH>Category</TH><TH>Description</TH><TH>Vendor</TH>
              <TH>Payment</TH><TH right>Amount</TH><TH>Actions</TH>
            </THead>
            <tbody>
              {expenses.map(e => (
                <TR key={e.id}>
                  <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{e.date}</TD>
                  <TD><span style={{ fontSize: 11.5, color: t.amber, fontWeight: 600 }}>{e.category}</span></TD>
                  <TD style={{ color: t.text }}>{e.description}</TD>
                  <TD style={{ color: t.text2 }}>{e.vendor || '—'}</TD>
                  <TD style={{ color: t.text3, textTransform: 'capitalize', fontSize: 12 }}>{e.payment_method?.replace('_', ' ')}</TD>
                  <TD right style={{ fontWeight: 700, fontFamily: t.mono, color: t.red }}>{peso(e.amount)}</TD>
                  <TD>
                    <div style={{ display: 'flex', gap: 5 }}>
                      <Btn variant="ghost" small onClick={() => openEdit(e)}><Ico d={ICONS.edit} size={12} color={t.text2} /></Btn>
                      <Btn variant="ghost" small onClick={() => setDelId(e.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                    </div>
                  </TD>
                </TR>
              ))}
            </tbody>
          </TableWrap>
          {expenses.length === 0 && <Empty message="No expenses found" />}
        </div>
      )}

      {/* ── Accounts Receivable ── */}
      {tab === 'Accounts Receivable' && (
        <div>
          <div style={{ marginBottom: 14, padding: '12px 16px', background: `${t.orange}10`, border: `1px solid ${t.orange}30`, borderRadius: 8, fontSize: 13, color: t.orange }}>
            <strong>{arInvoices.length}</strong> outstanding invoices totalling <strong>{peso(arInvoices.reduce((s, i) => s + i.total, 0))}</strong>
          </div>
          <TableWrap>
            <THead>
              <TH>Invoice #</TH><TH>Customer</TH><TH>Issue Date</TH><TH>Due Date</TH>
              <TH right>Total</TH><TH>Status</TH>
            </THead>
            <tbody>
              {arInvoices.map(inv => (
                <TR key={inv.id}>
                  <TD style={{ color: t.amber, fontFamily: t.mono, fontSize: 12.5 }}>{inv.invoice_number}</TD>
                  <TD style={{ fontWeight: 500 }}>{inv.customer?.name}</TD>
                  <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{inv.issue_date}</TD>
                  <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{inv.due_date}</TD>
                  <TD right style={{ fontWeight: 700, fontFamily: t.mono }}>{peso(inv.total)}</TD>
                  <TD><Badge color={statusColor(inv.status, t)}>{inv.status}</Badge></TD>
                </TR>
              ))}
            </tbody>
          </TableWrap>
          {arInvoices.length === 0 && <Empty message="No outstanding invoices" />}
        </div>
      )}

      {/* Expense Modal */}
      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); }} title={editExp ? 'Edit Expense' : 'Add Expense'} width={500}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Sel label="Category" value={form.category} onChange={e => f('category', e.target.value)}>
            {EXP_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </Sel>
          <Input label="Amount (₱)" type="number" value={form.amount} onChange={e => f('amount', e.target.value)} />
          <Input label="Date" type="date" value={form.date} onChange={e => f('date', e.target.value)} />
          <Sel label="Payment Method" value={form.payment_method} onChange={e => f('payment_method', e.target.value)}>
            {PAY_METHODS.map(m => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
          </Sel>
          <Input label="Vendor" value={form.vendor} onChange={e => f('vendor', e.target.value)} />
          <Input label="Reference" value={form.reference} onChange={e => f('reference', e.target.value)} />
        </div>
        <Input label="Description *" value={form.description} onChange={e => f('description', e.target.value)} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => { setModal(false); setEdit(null); }}>Cancel</Btn>
          <Btn onClick={submit} disabled={!form.description || !form.amount}>{editExp ? 'Save' : 'Add Expense'}</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={async () => { if (delId) { await expenseApi.delete(delId); setDelId(null); load(); loadExpenses(); }}} message="Delete this expense?" />
    </div>
  );
}
