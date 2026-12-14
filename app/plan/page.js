
'use client';

import { useEffect, useState } from 'react';
import C from '../../content/problems.json';

const tgData = () => {
  if (typeof window === 'undefined') return '';
  return window.Telegram?.WebApp?.initData || '';
};

const getTelegramStatus = () => {
  if (typeof window === 'undefined') return 'Server';
  
  const w = window.Telegram?.WebApp;

  if (!w) return 'SDK NOT LOADED';
  if (!w.initData) return 'INIT DATA MISSING';

  return `INIT DATA RECEIVED (${w.initData.length} characters)`;
};

const call = async (path, body) => {
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'x-init-data': tgData(),
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  return {
    ...data,
    httpStatus: response.status,
  };
};

export default function Plan() {
  const [s, setS] = useState(null);
  const [row, setRow] = useState({});
  const [tgStatus, setTgStatus] = useState('Checking...');

  useEffect(() => {
    const w = window.Telegram?.WebApp;

    w?.ready();
    w?.expand();

    setTgStatus(getTelegramStatus());

    const code = new URLSearchParams(location.search).get('code');

    call('/api/me' + (code ? `?code=${code}` : ''))
      .then((d) => {
        setS(d);

        if (!d.error) {
          const cur = (d.checkins || []).find(
            (c) => c.week === d.week
          );

          setRow(cur || {});
        }
      })
      .catch(() => {
        setS({ error: 'request_failed', httpStatus: 0 });
      });
  }, []);

  const toggle = async (k) => {
    const next = {
      ...row,
      [k]: !row[k],
      week: s.week,
    };

    setRow(next);

    try {
      const result = await call('/api/checkin', next);

      if (result.error) {
        setRow(row);
        return;
      }

      setS((p) => ({
        ...p,
        checkins: [
          ...(p.checkins || []).filter((c) => c.week !== p.week),
          next,
        ],
      }));
    } catch {
      setRow(row);
    }
  };

  const done = (w) => {
    const c = (s?.checkins || []).find((x) => x.week === w);
    return c && c.wash;
  };

  if (!s) {
    return (
      <main>
        <div className="card">
          Telegram connection: {tgStatus}
        </div>
        <p>በመጫን ላይ…</p>
      </main>
    );
  }

  if (s.error) {
    return (
      <main>
        <div className="card">
          <b>Telegram connection</b>
          <p>{tgStatus}</p>
        </div>

        <div className="card">
          <b>API response</b>
          <p>{s.error}</p>
          <p>HTTP status: {s.httpStatus}</p>
        </div>

        <div className="card">
          ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="card">
        Telegram connection: {tgStatus}
      </div>

      <header>
        <span className="eyebrow">YOUR PERSONAL ROUTINE</span>
        <h1>My Hair Plan</h1>
        <p>Small, consistent steps for your hair-care journey.</p>
      </header>

      {!s.plan ? (
        <div className="card">
          እቅድ ገና አልተሰጠዎትም።
          አማካሪዎ የላከልዎትን ሊንክ ይክፈቱ።
        </div>
      ) : (
        <>
          <div className="card planpreview">
            <b>{s.plan.client_name}</b>
            <span className="weekpill">Week {s.week} / 12</span>
            <p>የእርስዎ የግል እቅድ</p>
          </div>

          <h2>የእርስዎ እቅድ</h2>

          {(s.plan.problems || []).map((id) => {
            const problem = C[id];

            if (!problem) return null;

            return (
              <div className="card" key={id}>
                <b>{problem.name}</b>
                <p>{problem.support}</p>
                <small>⚠ {problem.caution}</small>
              </div>
            );
          })}

          <div className="card">
            ዘዴ: <b>{s.plan.method}</b>
            {' • '}
            Wash Day: በየ <b>{s.plan.wash_every_days}</b> ቀን
            {s.plan.note && <p>{s.plan.note}</p>}
          </div>

          <h2>የዚህ ሳምንት ቼክሊስት</h2>

          <div className="card">
            {[
              ['wash', 'Wash Day ተፈጽሟል'],
              ['loc', 'LOC/LCO ተተግብሯል'],
              ['massage', 'ማሳጅ ተደርጓል (ያለ ጥፍር)'],
              ['scalp_ok', 'የቆዳ ምቾት ተረጋግጧል'],
            ].map(([k, t]) => (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!row[k]}
                  onChange={() => toggle(k)}
                />
                {t}
              </label>
            ))}
          </div>

          <h2>12 ሳምንት እድገት</h2>

          <div className="weeks">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <div
                key={w}
                className={`wk ${done(w) ? 'done' : ''} ${
                  w === s.week ? 'now' : ''
                }`}
              >
                {w}
                {[4, 8, 12].includes(w) && <small>📷</small>}
              </div>
            ))}
          </div>

          <div className="card warn">
            <b>ወደ ሐኪም ይሂዱ:</b>
            <ul>
              {C.redFlags.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          <small>{C.disclaimer}</small>
        </>
      )}
    </main>
  );
}
