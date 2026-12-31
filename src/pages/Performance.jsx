import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { Card } from '../components/ui.jsx';
import { money, financials } from '../data.js';
const pct = v => v == null ? 'n/a' : `${v.toLocaleString('en-IN')}%`;
function Chart({ title, data, series, format = money, bar }) {
  const Mark = bar ? Bar : Line;
  return <Card title={title}><ResponsiveContainer width="100%" height={260}>
    <ComposedChart data={data}><CartesianGrid vertical={false} stroke="#dde3ea" /><XAxis dataKey="fy" /><YAxis width={55} />
      <Tooltip content={({ active, label }) => { const row = data.find(d => d.fy === label); return active && row ?
        <div className="tip"><b>FY {label}</b>{series.map(([k, n]) => <div key={k}>{n}: {row[k] == null ? (row.revenue == null ? 'Missing' : 'n/a') : format(row[k])}</div>)}</div> : null; }} />
      <Legend />{series.map(([k, name, color]) => <Mark key={k} dataKey={k} name={name} fill={color} stroke={color} strokeWidth={2} isAnimationActive={false} />)}
    </ComposedChart></ResponsiveContainer></Card>;
}
export default function Performance({ records, rows }) {
  const [original, setOriginal] = useState(false);
  const data = original ? financials(records, true) : rows;
  const rev = ['revenue', 'Revenue', '#1f5f8b'], pro = ['profit', 'Profit', '#d08a00'];
  return <>
    <label><input type="checkbox" checked={original} onChange={e => setOriginal(e.target.checked)} /> Show original (unrevised) FY 2021-22 figures</label>
    <p>Amounts are in ₹ lakh. Gaps mean the data is missing, not zero. FY 2023-24 is unusually low and unverified.</p>
    <Chart title="Revenue and profit" data={data} series={[rev, pro]} bar />
    <div className="grid two">
      <Chart title="Revenue trend" data={data} series={[rev]} />
      <Chart title="Profit trend" data={data} series={[pro]} />
      <Chart title="Profit margin" data={data} series={[['margin', 'Margin', '#17756b']]} format={pct} />
      <Chart title="Revenue growth, year on year" data={data} series={[['revenueGrowth', 'Growth', '#1f5f8b']]} format={pct} bar />
    </div>
    <Card title="Figures"><div className="scroll"><table><thead><tr><th>Year</th><th>Revenue</th><th>Profit</th><th>Margin</th><th>Revenue growth</th><th>Profit growth</th></tr></thead>
      <tbody>{data.map(r => <tr key={r.fy}><td>{r.fy}</td><td>{money(r.revenue)}</td><td>{money(r.profit)}</td><td>{pct(r.margin)}</td><td>{pct(r.revenueGrowth)}</td><td>{pct(r.profitGrowth)}</td></tr>)}</tbody></table></div>
      <small>Growth is n/a without a positive figure for the previous year. The FY 2024-25 growth is inflated by the low FY 2023-24 base.</small></Card>
  </>;
}
