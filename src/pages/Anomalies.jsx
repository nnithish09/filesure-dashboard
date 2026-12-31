import { Card, Badge } from '../components/ui.jsx';
export default function Anomalies({ flags }) {
  return <><p>These are prompts for checking the source. None of them proves fraud or wrongdoing.</p>
    {flags.length === 0 && <p>No anomalies detected.</p>}
    {flags.map(f => <Card key={f.title + f.ids}><Badge>{f.severity}</Badge><h2>{f.title}</h2><small>Filing: {f.ids}</small>
      <p>{f.explanation}</p><p><b>Why it matters:</b> {f.why}</p><p><b>Verify:</b> {f.verify}</p></Card>)}</>;
}
