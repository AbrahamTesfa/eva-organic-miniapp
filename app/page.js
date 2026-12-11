'use client';
import { useEffect, useState } from 'react';
import C from '../content/problems.json';

const tgData = () => (typeof window !== 'undefined' ? window.Telegram?.WebApp?.initData || '' : '');
const call = (path, body) =>
  fetch(path, { method: body ? 'POST' : 'GET', headers: { 'x-init-data': tgData(), 'content-type': 'application/json' }, body: body && JSON.stringify(body) }).then((r) => r.json());

export default function Home() {
  const [s, setS] = useState(null);
  const [row, setRow] = useState({});
  useEffect(() => {
    const w = window.Telegram?.WebApp; w?.ready(); w?.expand();
    const code = new URLSearchParams(location.search).get('code');
    call('/api/me' + (code ? `?code=${code}` : '')).then((d) => {
      setS(d);
      const cur = (d.checkins || []).find((c) => c.week === d.week);
      setRow(cur || {});
    });
  }, []);

  if (!s) return <p>በመጫን ላይ…</p>;
  if (s.error) return <p>ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።</p>;

  const toggle = async (k) => {
    const next = { ...row, [k]: !row[k], week: s.week };
    setRow(next);
    await call('/api/checkin', next);
    setS((p) => ({ ...p, checkins: [...p.checkins.filter((c) => c.week !== p.week), next] }));
  };
  const done = (w) => { const c = s.checkins.find((x) => x.week === w); return c && c.wash; };

  return (
    <main>
      <header><h1>Eva Organic</h1><p>Natural hair care, guided with care.</p></header>
      <nav><a href="/">Home</a><a href="/shop">Shop</a><a href="/orders">My Orders</a>{s.isOwner && <a href="/admin">Admin</a>}</nav>
      {s.isAdvisor && <a href="/advisor"><button>የአማካሪ ገጽ →</button></a>}
      {!s.plan ? (
        <div className="card">እቅድ ገና አልተሰጠዎትም። አማካሪዎ የላከልዎትን ሊንክ ይክፈቱ።</div>
      ) : (
        <>
          <div className="card"><b>{s.plan.client_name}</b> — ሳምንት {s.week} / 12</div>
          <h2>የእርስዎ እቅድ</h2>
          {s.plan.problems.map((id) => (
            <div className="card" key={id}>
              <b>{C[id].name}</b><br />{C[id].support}<br /><small>⚠ {C[id].caution}</small>
            </div>
          ))}
          <div className="card">
            ዘዴ: <b>{s.plan.method}</b> • Wash Day: በየ <b>{s.plan.wash_every_days}</b> ቀን
            {s.plan.note && <><br />{s.plan.note}</>}
          </div>
          <h2>የዚህ ሳምንት ቼክሊስት</h2>
          <div className="card">
            {[['wash', 'Wash Day ተፈጽሟል'], ['loc', 'LOC/LCO ተተግብሯል'], ['massage', 'ማሳጅ ተደርጓል (ያለ ጥፍር)'], ['scalp_ok', 'የቆዳ ምቾት ተረጋግጧል']].map(([k, t]) => (
              <label key={k}><input type="checkbox" checked={!!row[k]} onChange={() => toggle(k)} />{t}</label>
            ))}
          </div>
          <h2>12 ሳምንት</h2>
          <div className="weeks">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <div key={w} className={`wk ${done(w) ? 'done' : ''} ${w === s.week ? 'now' : ''}`}>
                {w}{[4, 8, 12].includes(w) && <small>📷</small>}
              </div>
            ))}
          </div>
          <div className="card warn"><b>ወደ ሐኪም ይሂዱ:</b><ul>{C.redFlags.map((r) => <li key={r}>{r}</li>)}</ul></div>
          <small>{C.disclaimer}</small>
        </>
      )}
    </main>
  );
}
