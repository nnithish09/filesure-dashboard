import { Card, Stat } from '../components/ui.jsx';
import Cartons from '../components/Cartons.jsx';
import { money, formatDate } from '../data.js';
export default function Overview({ records, rows, info, flags }) {
  const { latest, inc } = info;
  const loss = rows.filter(r => r.profit < 0).map(r => r.fy);
  return <>
    <Cartons records={records} rows={rows} flags={flags} />
    <div className="grid">
      <Stat label="Latest revenue" value={money(latest?.revenue)} note={`FY ${latest?.fy}, ${latest?.id}`} />
      <Stat label="Latest profit" value={money(latest?.profit)} note={`Margin ${latest?.margin}%`} />
      <Stat label="Filing records" value={records.length} note={`${new Set(records.map(r => r.id)).size} unique IDs`} />
      <Stat label="Company age" value={`${info.age} years`} note={inc && `Incorporated ${formatDate(inc.date)}`} />
    </div>
    <div className="grid two">
      <Card title="Directors"><p><b>Current:</b> {info.directors.join(', ')}</p><p><b>At incorporation:</b> {info.initial.join(', ')}</p></Card>
      <Card title="Key observations"><ul>
        <li>Latest accounts are for FY {latest?.fy}.</li>
        <li>Loss-making years: {loss.join(', ') || 'none'}.</li>
        <li><a href="#anomalies">{flags.length} items need verification</a>, {flags.filter(f => f.severity === 'High').length} of them high severity.</li>
      </ul></Card>
    </div>
    <Card title="Milestones"><ul>{info.milestones.map(m => <li key={m.key}><b>{formatDate(m.date)}</b> {m.text}</li>)}</ul></Card>
  </>;
}
