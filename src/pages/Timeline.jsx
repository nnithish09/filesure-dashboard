import { Badge } from '../components/ui.jsx';
import { formatDate } from '../data.js';
export default function Timeline({ records }) {
  return <ol className="timeline">{records.map(r => <li key={r.key}>
    <time>{formatDate(r.date)}</time>
    <div><b>{r.form}</b> <small>{r.id}, {r.category}</small> {r.flags.map(f => <Badge key={f}>{f}</Badge>)}<p>{r.text}</p></div>
  </li>)}</ol>;
}
