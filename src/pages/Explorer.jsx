import { useState } from 'react';
import { Card, Badge } from '../components/ui.jsx';
import { formatDate } from '../data.js';
export default function Explorer({ records }) {
  const [query, setQuery] = useState(''), [cat, setCat] = useState('All'), [newest, setNewest] = useState(false), [open, setOpen] = useState(null);
  const q = query.trim().toLowerCase();
  const shown = records.filter(r => (cat === 'All' || r.category === cat) && `${r.id} ${r.form}`.toLowerCase().includes(q));
  if (newest) shown.reverse();
  return <>
    <div className="filters">
      <input aria-label="Search by ID or type" placeholder="Search by ID or type" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Category" value={cat} onChange={e => setCat(e.target.value)}>{['All', ...new Set(records.map(r => r.category))].map(c => <option key={c}>{c}</option>)}</select>
      <button onClick={() => setNewest(!newest)}>{newest ? 'Newest first' : 'Oldest first'}</button>
    </div>
    <p>{shown.length} of {records.length} records</p>
    <Card><div className="scroll"><table><thead><tr><th>ID</th><th>Type</th><th>Filed</th><th>Year</th><th>Flags</th><th></th></tr></thead>
      <tbody>{shown.map(r => [<tr key={r.key}><td>{r.id}</td><td>{r.form}</td><td>{formatDate(r.date)}</td><td>{r.fy ?? '-'}</td><td>{r.flags.map(f => <Badge key={f}>{f}</Badge>)}</td>
        <td><button aria-expanded={open === r.key} onClick={() => setOpen(open === r.key ? null : r.key)}>{open === r.key ? 'Close' : 'Open'}</button></td></tr>,
        open === r.key && <tr key={r.key + 'x'}><td colSpan="6"><p>{r.text}</p><pre>{JSON.stringify(r.raw, null, 2)}</pre></td></tr>])}</tbody></table></div>
      {!shown.length && <p>No filings match. Clear the search or choose “All”.</p>}</Card>
  </>;
}
