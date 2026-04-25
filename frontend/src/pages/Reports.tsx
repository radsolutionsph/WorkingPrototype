import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { reportApi } from '../api/client';
import { useT } from '../theme';
import { Card, TableWrap, THead, TH, TR, TD, Empty, KpiCard, peso, ICONS, SectionTitle } from '../components/ui';

export default function Reports() {
  const t = useT();
  const [pnl, setPnl]         = useState<any[]>([]);
  const [topP, setTopP]       = useState<any[]>([]);
  const [topC, setTopC]       = useState<any[]>([]);
  const [valuation, setVal]   = useState<any[]>([]);
  const [expCat, setExpCat]   = useState<any[]>([]);

  useEffect(() => {
    reportApi.monthlyPnl().then(setPnl).catch(() => {});
    reportApi.topProducts().then(setTopP).catch(() => {});
    reportApi.topCustomers().then(setTopC).catch(() => {});
    reportApi.inventoryValuation().then(setVal).catch(() => {});
    reportApi.expensesByCategory().then(setExpCat).catch(() => {});
  }, []);

  const PIE_COLORS = [t.amber, t.teal, t.red, t.green, t.orange, t.purple, '#8884d8', '#82ca9d'];
  const maxTopP = Math.max(...topP.map(p => p.total_revenue), 1);
  const maxTopC = Math.max(...topC.map(c => c.total_spent), 1);

  const CustomTip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
        <div style={{ color: t.text2, marginBottom: 4, fontWeight: 600 }}>{label}</div>
        {payload.map((p: any) => <div key={p.name} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' && p.value > 100 ? peso(p.value) : p.value}</div>)}
      </div>
    );
  };

  const activePnl = pnl.filter(m => m.revenue > 0 || m.expenses > 0);
  const totalRev  = pnl.reduce((s, m) => s + m.revenue, 0);
  const totalExp  = pnl.reduce((s, m) => s + m.expenses, 0);
  const totalProfit = totalRev - totalExp;

  return (
    <div>
      <SectionTitle>Reports & Analytics</SectionTitle>

      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <KpiCard label="YTD Revenue"   value={peso(totalRev)}    icon={ICONS.dollar} color={t.green}  />
        <KpiCard label="YTD Expenses"  value={peso(totalExp)}    icon={ICONS.tag}    color={t.red}    />
        <KpiCard label="YTD Net Profit" value={peso(totalProfit)} icon={ICONS.bar}    color={totalProfit >= 0 ? t.teal : t.red} />
      </div>

      {/* P&L Chart */}
      <Card style={{ marginBottom: 14 }}>
        <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 13.5, fontWeight: 600 }}>Monthly Revenue vs Expenses vs Profit</h4>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={activePnl} margin={{ left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
            <XAxis dataKey="month" tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTip />} />
            <Legend wrapperStyle={{ fontSize: 11, color: t.text2 }} />
            <Line type="monotone" dataKey="revenue"  stroke={t.green}  strokeWidth={2} dot={false} name="Revenue" />
            <Line type="monotone" dataKey="expenses" stroke={t.red}    strokeWidth={2} dot={false} name="Expenses" />
            <Line type="monotone" dataKey="profit"   stroke={t.teal}   strokeWidth={2} dot={false} strokeDasharray="4 2" name="Net Profit" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        {/* Top Products */}
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 16px', fontSize: 13.5, fontWeight: 600 }}>Top Products by Revenue</h4>
          {topP.map((p, i) => (
            <div key={p.product_id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: t.text3, width: 18, flexShrink: 0 }}>#{i + 1}</span>
              <span style={{ flex: 1, fontSize: 12, color: t.text2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
              <div style={{ width: 80, background: t.s3, borderRadius: 3, height: 6 }}>
                <div style={{ width: `${(p.total_revenue / maxTopP) * 100}%`, height: '100%', background: t.amber, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 11.5, fontFamily: t.mono, color: t.text, flexShrink: 0, width: 80, textAlign: 'right' }}>{peso(p.total_revenue)}</span>
            </div>
          ))}
          {topP.length === 0 && <div style={{ color: t.text3, fontSize: 13 }}>No data</div>}
        </Card>

        {/* Top Customers */}
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 16px', fontSize: 13.5, fontWeight: 600 }}>Top Customers by Spend</h4>
          {topC.map((c, i) => (
            <div key={c.customer_id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: t.text3, width: 18, flexShrink: 0 }}>#{i + 1}</span>
              <span style={{ flex: 1, fontSize: 12, color: t.text2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</span>
              <div style={{ width: 80, background: t.s3, borderRadius: 3, height: 6 }}>
                <div style={{ width: `${(c.total_spent / maxTopC) * 100}%`, height: '100%', background: t.teal, borderRadius: 3 }} />
              </div>
              <span style={{ fontSize: 11.5, fontFamily: t.mono, color: t.text, flexShrink: 0, width: 80, textAlign: 'right' }}>{peso(c.total_spent)}</span>
            </div>
          ))}
          {topC.length === 0 && <div style={{ color: t.text3, fontSize: 13 }}>No data</div>}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 14 }}>
        {/* Inventory Valuation */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: `1px solid ${t.border}` }}>
            <h4 style={{ margin: 0, color: t.text, fontSize: 13.5, fontWeight: 600 }}>Inventory Valuation by Category</h4>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: t.s2 }}>
              {['Category','Items','Cost Value','Retail Value','Margin'].map(h => <th key={h} style={{ padding: '9px 14px', textAlign: 'left', fontSize: 10.5, color: t.text3, fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {valuation.map(v => (
                <tr key={v.category} style={{ borderTop: `1px solid ${t.border}` }}>
                  <td style={{ padding: '10px 14px', color: t.text, fontWeight: 500 }}>{v.category}</td>
                  <td style={{ padding: '10px 14px', fontFamily: t.mono, color: t.text2 }}>{v.item_count}</td>
                  <td style={{ padding: '10px 14px', fontFamily: t.mono, color: t.text3 }}>{peso(v.total_cost)}</td>
                  <td style={{ padding: '10px 14px', fontFamily: t.mono, color: t.text }}>{peso(v.total_retail)}</td>
                  <td style={{ padding: '10px 14px' }}><span style={{ fontSize: 12, color: v.margin > 50 ? t.green : t.orange, fontWeight: 600 }}>{v.margin}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {valuation.length === 0 && <Empty message="No inventory data" />}
        </Card>

        {/* Expenses by Category Pie */}
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 14px', fontSize: 13.5, fontWeight: 600 }}>Expenses by Category</h4>
          {expCat.length > 0 && (
            <PieChart width={220} height={160} style={{ margin: '0 auto' }}>
              <Pie data={expCat} cx={105} cy={75} outerRadius={70} dataKey="total" paddingAngle={2}>
                {expCat.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => peso(v)} />
            </PieChart>
          )}
          <div style={{ marginTop: 8 }}>
            {expCat.map((c, i) => (
              <div key={c.category} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                  <span style={{ color: t.text2 }}>{c.category} <span style={{ color: t.text3 }}>({c.count})</span></span>
                </div>
                <span style={{ fontFamily: t.mono, color: t.text }}>{peso(c.total)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
