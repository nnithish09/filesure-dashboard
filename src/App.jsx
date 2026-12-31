import { useEffect, useState } from 'react';
import data from './filings.json';
import { normalize, financials, anomalies, overview } from './data.js';
import Overview from './pages/Overview.jsx';
import Performance from './pages/Performance.jsx';
import Timeline from './pages/Timeline.jsx';
import Anomalies from './pages/Anomalies.jsx';
import Explorer from './pages/Explorer.jsx';

const pages = { overview: ['Overview', Overview], performance: ['Performance', Performance], timeline: ['Timeline', Timeline], anomalies: ['Anomalies', Anomalies], filings: ['Filings', Explorer] };
let model, error;
try {
  const records = normalize(data), rows = financials(records);
  model = { records, rows, flags: anomalies(records, rows), info: overview(records, rows), company: data.company, note: data.note };
} catch (e) { error = e.message; }
const current = () => pages[location.hash.slice(1)] ? location.hash.slice(1) : 'overview';

export default function App() {
  const [page, setPage] = useState(current);
  useEffect(() => {
    const go = () => { setPage(current()); scrollTo(0, 0); };
    addEventListener('hashchange', go);
    return () => removeEventListener('hashchange', go);
  }, []);
  if (error) return <main role="alert">Could not load the filings: {error}</main>;
  const [title, Page] = pages[page];
  return <div className="shell">
    <aside><strong>{model.company}</strong>
      <nav>{Object.entries(pages).map(([k, [label]]) => <a key={k} href={`#${k}`} aria-current={k === page ? 'page' : undefined}>{label}{k === 'anomalies' && <sup>{model.flags.length}</sup>}</a>)}</nav>
    </aside>
    <main><p className="sample">Sample data. {model.note}</p><h1>{page === 'overview' ? model.company : title}</h1><Page {...model} /></main>
  </div>;
}
