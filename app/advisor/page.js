'use client';
import { useEffect, useState } from 'react';
import C from '../../content/problems.json';

const hdr = () => ({ 'x-init-data': window.Telegram?.WebApp?.initData || '', 'content-type': 'application/json' });

export default function Advisor() {
  const [f, setF] = useState({ client_name: '', problems: [], method: 'LOC', wash_every_days: 7, note: '' });
  const [link, setLink] = useState(null);
  const [err, setErr] = useState(null);
  const [plans, setPlans] = useState([]);
  const load = () => fetch('/api/plan', { headers: hdr() }).then((r) => r.json()).then((d) => setPlans(d.plans || []));
  useEffect(() => { window.Telegram?.WebApp?.ready(); load(); }, []);

  const tog = (id) => setF((p) => ({ ...p, problems: p.problems.includes(id) ? p.problems.filter((x) => x !== id) : [...p.problems, id] }));
  const submit = async () => {
    setErr(null);
    const r = await fetch('/api/plan', { method: 'POST', headers: hdr(), body: JSON.stringify(f) });
    const d = await r.json();
    if (d.error) return setErr(d.error);
    setLink(d.link); load();
  };

  return (
    <main>
      <h1>የምክክር ቅጽ</h1>
      <input placeholder="የደንበኛ ስም" value={f.client_name} onChange={(e) => setF({ ...f, client_name: e.target.value })} />
      <h2>ዋና ችግር</h2>
      {['dry', 'scalp', 'stress', 'thin'].map((id) => (
        <label key={id}><input type="checkbox" checked={f.problems.includes(id)} onChange={() => tog(id)} />{C[id].name}</label>
      ))}
      <div className="card warn">ከሐኪም በፊት መላክ ያለባቸው: {C.redFlags.join(' • ')}. እርጉዝ/አጥቢ/መድኃኒት/ታይሮይድ ካለ አሽዋጋንዳ አትስጡ።</div>
      <h2>ዘዴ እና Wash Day</h2>
      <select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}><option>LOC</option><option>LCO</option></select>
      <select value={f.wash_every_days} onChange={(e) => setF({ ...f, wash_every_days: Number(e.target.value) })}><option value={7}>በየ 7 ቀን</option><option value={10}>በየ 10 ቀን</option></select>
      <textarea rows={3} placeholder="ማስታወሻ" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
      <button onClick={submit}>እቅድ ፍጠር እና ሊንክ አውጣ</button>
      {err && <p style={{ color: '#9B2C2C' }}>{err}</p>}
      {link && <div className="card">ለደንበኛው ይላኩ:<br /><input readOnly value={link} onFocus={(e) => e.target.select()} /></div>}
      <h2>የቅርብ እቅዶች</h2>
      {plans.map((p) => <div className="card" key={p.code}>{p.client_name} — {p.client_tg_id ? '✅ ተገናኝቷል' : '⏳ ገና አልከፈተም'}</div>)}
    </main>
  );
}
