import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { reportApi } from '../api/client';
import { useT } from '../theme';
import { Card, KpiCard, peso, fmtDate, ICONS, Badge, statusColor } from '../components/ui';

export default function Dashboard() {
  const t = useT();
  const [dash, setDash]   = useState<any>(null);
  const [pnl, setPnl]     = useState<any[]>([]);
  const [topP, setTopP]   = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    reportApi.dashboard().then(setDash).catch(() => {});
    reportApi.monthlyPnl().then(setPnl).catch(() => {});
    reportApi.topProducts().then(d => setTopP(d.slice(0, 5))).catch(() => {});
    fetch('/api/invoices?').then(r => r.json()).then(d => setRecent(d.slice(0, 6))).catch(() => {});
  }, []);

  if (!dash) return <div style={{ padding: 40, color: t.text2, textAlign: 'center' }}>Loading dashboard…</div>;

  const inv  = dash.inventory;
  const bill = dash.invoicing;
  const fin  = dash.finance;

  const kpis = [
    { label: 'Total Revenue',      value: peso(bill.total_revenue),     icon: ICONS.dollar,  color: t.green  },
    { label: 'Net Profit',         value: peso(fin.net_profit),         icon: ICONS.bar,     color: fin.net_profit >= 0 ? t.teal : t.red },
    { label: 'Outstanding AR',     value: peso(bill.total_outstanding), icon: ICONS.alert,   color: t.orange },
    { label: 'Total Expenses',     value: peso(fin.total_expenses),     icon: ICONS.tag,     color: t.red    },
    { label: 'Products',           value: String(inv.total_products),   icon: ICONS.box,     color: t.amber  },
    { label: 'Low Stock',          value: String(inv.low_stock_products),icon: ICONS.alert,  color: inv.low_stock_products > 0 ? t.red : t.green },
    { label: 'Customers',          value: String(dash.customers.total_customers), icon: ICONS.users, color: t.teal },
    { label: 'Pending POs',        value: String(fin.pending_po_count), icon: ICONS.package, color: t.purple },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: t.s1, border: `1px solid ${t.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12 }}>
        <div style={{ color: t.text2, marginBottom: 6, fontWeight: 600 }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>{p.name}: {peso(p.value)}</div>
        ))}
      </div>
    );
  };

  const maxTopP = Math.max(...topP.map(p => p.total_revenue), 1);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: t.text, margin: '0 0 4px', fontSize: 22, fontWeight: 700 }}>Dashboard</h2>
        <div style={{ color: t.text2, fontSize: 13 }}>
          {new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14, marginBottom: 14 }}>
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 13.5, fontWeight: 600 }}>Revenue vs Expenses (2026)</h4>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pnl} margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.chartGrid} />
              <XAxis dataKey="month" tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: t.text3, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11, color: t.text2 }} />
              <Bar dataKey="revenue"  fill={t.green}  radius={[3,3,0,0]} name="Revenue" />
              <Bar dataKey="expenses" fill={t.red}    radius={[3,3,0,0]} name="Expenses" />
              <Bar dataKey="profit"   fill={t.teal}   radius={[3,3,0,0]} name="Net Profit" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 18px', fontSize: 13.5, fontWeight: 600 }}>Top Products by Revenue</h4>
          {topP.map(p => (
            <div key={p.product_id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ color: t.text2, fontSize: 12, width: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>{p.name}</span>
              <div style={{ flex: 1, background: t.s3, borderRadius: 3, height: 10 }}>
                <div style={{ width: `${(p.total_revenue / maxTopP) * 100}%`, height: '100%', background: `linear-gradient(90deg, ${t.amber}, ${t.amberLight})`, borderRadius: 3 }} />
              </div>
              <span style={{ color: t.text, fontSize: 11.5, fontFamily: t.mono, width: 80, textAlign: 'right', flexShrink: 0 }}>{peso(p.total_revenue)}</span>
            </div>
          ))}
          {topP.length === 0 && <div style={{ color: t.text3, fontSize: 13 }}>No data yet</div>}
        </Card>
      </div>

      {/* Recent Invoices + Inventory value */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14 }}>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 18px 12px', borderBottom: `1px solid ${t.border}` }}>
            <h4 style={{ color: t.text, margin: 0, fontSize: 13.5, fontWeight: 600 }}>Recent Invoices</h4>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: t.s2 }}>
                {['Invoice #', 'Customer', 'Date', 'Total', 'Status'].map(h => (
                  <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 10.5, color: t.text3, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map(inv => (
                <tr key={inv.id} style={{ borderTop: `1px solid ${t.border}` }}>
                  <td style={{ padding: '10px 14px', fontSize: 12.5, color: t.amber, fontFamily: t.mono }}>{inv.invoice_number}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, color: t.text }}>{inv.customer?.name}</td>
                  <td style={{ padding: '10px 14px', fontSize: 12, color: t.text2, fontFamily: t.mono }}>{inv.issue_date}</td>
                  <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 600, fontFamily: t.mono }}>{peso(inv.total)}</td>
                  <td style={{ padding: '10px 14px' }}><Badge color={statusColor(inv.status, t)}>{inv.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card>
          <h4 style={{ color: t.text, margin: '0 0 16px', fontSize: 13.5, fontWeight: 600 }}>Inventory Summary</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'Stock Value (Cost)',   value: peso(inv.total_inventory_value), color: t.text2 },
              { label: 'Stock Value (Retail)', value: peso(inv.total_retail_value),    color: t.amber },
            ].map(item => (
              <div key={item.label} style={{ background: t.s2, borderRadius: 8, padding: '12px 14px', border: `1px solid ${t.border}` }}>
                <div style={{ fontSize: 11, color: t.text3, marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, fontFamily: t.mono, color: item.color }}>{item.value}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 12, color: t.text2, marginBottom: 10 }}>Invoice Status Breakdown</div>
            {[
              { label: 'Paid',     count: bill.paid_count,    color: t.green  },
              { label: 'Unpaid',   count: bill.unpaid_count,  color: t.orange },
              { label: 'Overdue',  count: bill.overdue_count, color: t.red    },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                  <span style={{ fontSize: 13, color: t.text2 }}>{item.label}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: item.color, fontFamily: t.mono }}>{item.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
