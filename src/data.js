// Pure functions: no React, so they can be tested with Node.
const TO_LAKH = { rupees: 1e-5, lakhs: 1, crores: 100 };
const round = n => Math.round(n * 100) / 100;
export function toISO(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : s;
}
export const toLakh = (v, unit) => {
  if (!(unit in TO_LAKH)) throw new Error(`Unknown unit: ${unit}`);
  return round(v * TO_LAKH[unit]);
};
export const formatDate = iso => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const money = v => v == null ? 'Missing' : `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 2 })} lakh`;
export const rupees = v => money(round(v / 1e5));

export function describe(r) {
  switch (r.form) {
    case 'Incorporation': return `Company incorporated with capital of ${rupees(r.capital_inr)}; directors ${r.directors.join(' and ')}.`;
    case 'Accounts': return `FY ${r.financial_year}${r.note ? ' (revised)' : ''}: revenue ${money(toLakh(r.revenue, r.unit))}, profit ${money(toLakh(r.profit, r.unit))}.`;
    case 'Annual return': return `FY ${r.financial_year}: ${r.shareholders} shareholders.`;
    case 'Share allotment': return `${r.shares.toLocaleString('en-IN')} shares allotted, raising ${rupees(r.raised_inr)}.`;
    case 'Loan registered': return `Loan of ${rupees(r.amount_inr)} from ${r.lender} registered.`;
    case 'Loan repaid': return `Loan of ${rupees(r.amount_inr)} to ${r.lender} recorded as repaid.`;
    case 'Director left': return `${r.name} left the board.`;
    case 'Director joined': return `${r.name} joined the board.`;
    default: return r.form;
  }
}
const category = f => f.startsWith('Director') ? 'Directors' : f.startsWith('Loan') ? 'Loans' : f === 'Accounts' || f === 'Annual return' ? f : 'Capital and formation';

export function normalize(data) {
  if (!Array.isArray(data?.filings)) throw new Error('The data file has no "filings" list.');
  const count = {};
  data.filings.forEach(f => count[f.id] = (count[f.id] || 0) + 1);
  return data.filings.map((raw, i) => ({
    key: `${raw.id}-${i}`, id: raw.id, form: raw.form, date: toISO(raw.filed), fy: raw.financial_year,
    category: category(raw.form), text: describe(raw), raw,
    flags: [count[raw.id] > 1 && 'Duplicate ID', raw.note === 'Revised' && 'Revised'].filter(Boolean),
  })).sort((a, b) => a.date.localeCompare(b.date));
}

export function financials(records, useOriginal = false) {
  const byYear = {};
  records.filter(r => r.form === 'Accounts').forEach(r => {
    const v = { id: r.id, revenue: toLakh(r.raw.revenue, r.raw.unit), profit: toLakh(r.raw.profit, r.raw.unit) };
    const y = byYear[r.fy] ||= {};
    // records are date-sorted, so a later or revised filing wins
    if (r.raw.note === 'Revised') { y.original = y.selected; }
    y.selected = v;
  });
  const starts = Object.keys(byYear).map(y => +y.slice(0, 4));
  if (!starts.length) return [];
  const rows = [];
  for (let s = Math.min(...starts); s <= Math.max(...starts); s++) {
    const fy = `${s}-${String(s + 1).slice(2)}`, y = byYear[fy], prev = rows.at(-1);
    const pick = (useOriginal && y?.original) || y?.selected;
    const revenue = pick?.revenue ?? null, profit = pick?.profit ?? null;
    const growth = (now, old) => now == null || old == null || old <= 0 ? null : round((now - old) / old * 100);
    rows.push({ fy, revenue, profit, id: pick?.id, original: y?.original,
      margin: revenue ? round(profit / revenue * 100) : null,
      revenueGrowth: growth(revenue, prev?.revenue), profitGrowth: growth(profit, prev?.profit) });
  }
  return rows;
}

export function anomalies(records, rows) {
  const out = [];
  const add = (severity, title, ids, explanation, why, verify) => out.push({ severity, title, ids, explanation, why, verify });
  const groups = Object.groupBy(records, r => r.id);
  for (const [id, g] of Object.entries(groups)) if (g.length > 1) {
    add('Medium', 'Duplicate filing identifier', id, `${g.length} records share ${id}. Charts count it once.`, 'Counting both would double-count the filing.', 'Confirm with the registry which entry is authoritative.');
    const formats = g.map(r => r.raw.filed);
    if (new Set(formats).size > 1) add('Low', 'Mixed date formats', id, `The duplicate dates are written as ${formats.join(' and ')}.`, 'Inconsistent formats can break sorting and matching.', 'Check how the source system records dates.');
  }
  for (const paid of records.filter(r => r.form === 'Loan repaid')) {
    const reg = records.find(r => r.form === 'Loan registered' && r.raw.lender === paid.raw.lender && r.raw.amount_inr === paid.raw.amount_inr);
    if (reg && paid.date < reg.date) add('High', 'Loan repaid before it was registered', `${paid.id}, ${reg.id}`, `Repayment is dated ${formatDate(paid.date)}; registration is dated ${formatDate(reg.date)}.`, 'The loan history cannot be read in order. A date error, late registration or a different loan are possible.', 'Check the charge documents and lender statements.');
  }
  for (const r of rows) {
    if (r.original) add('Medium', `FY ${r.fy} accounts revised`, `${r.original.id}, ${r.id}`, `Revenue ${money(r.original.revenue)} became ${money(r.revenue)}; profit ${money(r.original.profit)} became ${money(r.profit)}.`, 'Restatements change trends and ratios.', 'Read the revision notes and auditor’s report.');
    if (r.revenue == null) add('Medium', `FY ${r.fy} accounts missing`, 'None', 'No accounts filing for this year is in the dataset.', 'Trends and growth across the gap are unknown. Missing is not zero.', 'Search the registry for the filing.');
  }
  rows.forEach((r, i) => {
    const p = rows[i - 1];
    if (p?.revenue > 0 && r.revenue != null && r.revenue < p.revenue * 0.2)
      add('High', `Unusually low FY ${r.fy} revenue`, r.id, `Revenue of ${money(r.revenue)} follows ${money(p.revenue)}. A unit labelling error is one possibility, not a finding.`, 'It distorts growth for this year and the next.', 'Compare with the source filing. The figure is shown unchanged.');
  });
  const rank = { High: 0, Medium: 1, Low: 2 };
  return out.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

export function overview(records, rows, today = new Date()) {
  const inc = records.find(r => r.form === 'Incorporation');
  let age = null;
  if (inc) age = today.getFullYear() - +inc.date.slice(0, 4) - (today.toISOString().slice(5, 10) < inc.date.slice(5) ? 1 : 0);
  const directors = new Set(inc?.raw.directors);
  records.forEach(r => { if (r.form === 'Director joined') directors.add(r.raw.name); if (r.form === 'Director left') directors.delete(r.raw.name); });
  return { inc, age, directors: [...directors], initial: inc?.raw.directors ?? [], latest: rows.filter(r => r.revenue != null).at(-1),
    milestones: records.filter(r => !['Accounts', 'Annual return'].includes(r.form)) };
}

// Short chapters for the overview, built only from the yearly rows.
export function story(rows) {
  const has = rows.filter(r => r.revenue != null), out = [];
  const add = (r, title, text) => r && out.push({ fy: r.fy, title, text });
  const [first] = has, last = has.at(-1);
  add(first, 'The first accounts', `Revenue of ${money(first?.revenue)} and profit of ${money(first?.profit)}.`);
  const loss = has.slice(1).find(r => r.profit < 0);
  add(loss, 'Back into loss', `Profit was ${money(loss?.profit)} on revenue of ${money(loss?.revenue)}.`);
  const gap = rows.find(r => r.revenue == null);
  add(gap, 'A year is missing', 'The dataset has no accounts, so nothing is assumed.');
  const rev = rows.find(r => r.original);
  add(rev, 'Accounts revised', `Revenue moved from ${money(rev?.original.revenue)} to ${money(rev?.revenue)}.`);
  const low = has.find((r, i) => i && r.revenue < has[i - 1].revenue * 0.2);
  add(low, 'A figure to question', `Revenue reads ${money(low?.revenue)}. Check it against the source.`);
  add(last, 'Latest position', `Revenue of ${money(last?.revenue)} and profit of ${money(last?.profit)}.`);
  return out;
}
