import { useState } from 'react';
import { money, story } from '../data.js';

// One carton per financial year; height is revenue on a true linear scale.
export default function Cartons({ records, rows, flags }) {
  const [fy, setFy] = useState(() => rows.filter(r => r.revenue != null).at(-1)?.fy);
  const max = Math.max(1, ...rows.map(r => r.revenue ?? 0));
  const row = rows.find(r => r.fy === fy);
  const raw = records.find(r => r.id === row?.id && r.fy === fy)?.raw;
  const chapters = story(rows);
  const notes = flags.filter(f => f.title.includes(`FY ${fy}`));
  return <section className="hero">
    <h2>Nine years of revenue, one carton per year</h2>
    <ol className="chapters">{chapters.map((c, i) => <li key={c.title}><button aria-pressed={c.fy === fy} onClick={() => setFy(c.fy)}><b>{i + 1}. {c.title}</b>FY {c.fy}</button></li>)}</ol>
    <p className="narration" aria-live="polite">{chapters.filter(c => c.fy === fy).map(c => c.text).join(' ') || `Accounts for FY ${fy}.`}</p>
    <div className="shelf">{rows.map(r => {
      const flagged = flags.some(f => f.title.includes(`FY ${r.fy}`));
      return <button key={r.fy} className="slot" aria-pressed={r.fy === fy} aria-label={`FY ${r.fy}: revenue ${money(r.revenue)}${flagged ? ', needs checking' : ''}`} onClick={() => setFy(r.fy)}>
        {flagged && <i>Check</i>}
        <span className={r.revenue == null ? 'carton gap' : r.profit < 0 ? 'carton loss' : 'carton'} style={{ height: r.revenue == null ? 90 : Math.max(8, r.revenue / max * 210) }}>{r.revenue == null && '?'}</span>
        <small>{r.fy.slice(2)}</small>
      </button>;
    })}</div>
    {row && <dl className="label" aria-live="polite">
      <div><dt>Financial year</dt><dd>{row.fy}</dd></div>
      <div><dt>Revenue</dt><dd>{money(row.revenue)}</dd></div>
      <div><dt>Profit</dt><dd>{money(row.profit)}</dd></div>
      <div><dt>Source filing</dt><dd>{row.id ?? 'None'}</dd></div>
      {notes.length > 0 && <p>{notes.map(n => n.title).join('. ')}. <a href="#anomalies">See what to verify</a></p>}
    </dl>}
    {raw && <details key={row.id}><summary>Show the working</summary>
      <p>Filed in {raw.unit}: revenue {raw.revenue}, profit {raw.profit}. Converted to ₹ lakh: {{ rupees: 'divide by 1,00,000', lakhs: 'no change', crores: 'multiply by 100' }[raw.unit]}.</p>
      <pre>{JSON.stringify(raw, null, 2)}</pre></details>}
    <small>Brown: profit. Red: loss. Dashed: no accounts in the data, which is not zero.</small>
  </section>;
}
