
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

  let data;

  try {
    data = await response.json();
  } catch {
    data = { error: 'invalid_server_response' };
  }

  return {
    ...data,
    httpStatus: response.status,
  };
};

export default function Plan() {
  const [s, setS] = useState(null);
  const [row, setRow] = useState({});
  const [tgStatus, setTgStatus] = useState('Checking...');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const w = window.Telegram?.WebApp;

    w?.ready();
    w?.expand();

    setTgStatus(getTelegramStatus());

    const code = new URLSearchParams(location.search).get('code');

    call('/api/me' + (code ? `?code=${encodeURIComponent(code)}` : ''))
      .then((d) => {
        setS(d);

        if (!d.error) {
          const current = (d.checkins || []).find(
            (c) => c.week === d.week
          );

          setRow(current || {});
        }
      })
      .catch(() => {
        setS({
          error: 'request_failed',
          httpStatus: 0,
        });
      });
  }, []);

  const toggle = async (key) => {
    if (saving || !s?.plan) return;

    const previous = row;

    const next = {
      ...row,
      [key]: !row[key],
      week: s.week,
    };

    setRow(next);
    setSaving(true);

    try {
      const result = await call('/api/checkin', next);

      if (result.error || result.httpStatus >= 400) {
        setRow(previous);
        return;
      }

      setS((current) => ({
        ...current,
        checkins: [
          ...(current.checkins || []).filter(
            (c) => c.week !== current.week
          ),
          next,
        ],
      }));
    } catch {
      setRow(previous);
    } finally {
      setSaving(false);
    }
  };

  const done = (week) => {
    const checkin = (s?.checkins || []).find(
      (item) => item.week === week
    );

    return !!checkin?.wash;
  };

  // Loading screen
  if (!s) {
    return (
      <main>
        <div className="card">
          <b>Connection Diagnostic</b>
          <p>Telegram: {tgStatus}</p>
          <p>API status: Waiting...</p>
          <p>Authentication: Waiting...</p>
          <p>Customer match: Waiting...</p>
          <p>Plan count: Waiting...</p>
          <p>Retrieved rows: Waiting...</p>
          <p>Plan found: Waiting...</p>
        </div>

        <p>በመጫን ላይ…</p>
      </main>
    );
  }

  // Permanent diagnostic card
  const diagnostic = (
    <div className="card">
      <b>Connection Diagnostic</b>

      <p>Telegram: {tgStatus}</p>

      <p>API status: {s.httpStatus ?? 'Unknown'}</p>

      <p>
        Authentication: {
          s.diagnostic?.authentication ||
          (s.error === 'unauthorized'
            ? 'failed'
            : s.error
              ? 'not confirmed'
              : 'not reported')
        }
      </p>

      <p>
        Customer match: {
          s.diagnostic?.customerMatch === undefined
            ? 'Not reported'
            : String(s.diagnostic.customerMatch)
        }
      </p>

      <p>
        Plan count: {
          s.diagnostic?.planCount === undefined
            ? 'Not reported'
            : s.diagnostic.planCount
        }
      </p>

      <p>
        Retrieved rows: {
          s.diagnostic?.retrievedRows === undefined
            ? 'Not reported'
            : s.diagnostic.retrievedRows
        }
      </p>

      <p>
        Plan found: {
          s.diagnostic?.planFound === undefined
            ? 'Not reported'
            : String(s.diagnostic.planFound)
        }
      </p>

      {s.error && <p>API error: {s.error}</p>}
    </div>
  );

  // API error
  if (s.error || s.httpStatus >= 400) {
    return (
      <main>
        <header>
          <h1>Connection Diagnostic</h1>
          <p>We are checking your Hair Plan connection.</p>
        </header>

        {diagnostic}

        <div className="card">
          ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።
        </div>
      </main>
    );
  }

  return (
    <main>
      {diagnostic}

      <header>
        <span className="eyebrow">YOUR PERSONAL ROUTINE</span>
        <h1>My Hair Plan</h1>
        <p>Small, consistent steps for your hair-care journey.</p>
      </header>

      {!s.plan ? (
        <div className="card">
          <b>No plan assigned yet</b>
          <p>
            እቅድ ገና አልተሰጠዎትም።
            አማካሪዎ የላከልዎትን ሊንክ ይክፈቱ።
          </p>
        </div>
      ) : (
        <>
          <div className="card planpreview">
            <b>{s.plan.client_name}</b>
            <span className="weekpill">
              Week {s.week} / 12
            </span>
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
            ].map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={!!row[key]}
                  disabled={saving}
                  onChange={() => toggle(key)}
                />
                {label}
              </label>
            ))}
          </div>

          <h2>12 ሳምንት እድገት</h2>

          <div className="weeks">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((week) => (
              <div
                key={week}
                className={`wk ${done(week) ? 'done' : ''} ${
                  week === s.week ? 'now' : ''
                }`}
              >
                {week}
                {[4, 8, 12].includes(week) && <small>📷</small>}
              </div>
            ))}
          </div>

          <div className="card warn">
            <b>ወደ ሐኪም ይሂዱ:</b>
            <ul>
              {C.redFlags.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <small>{C.disclaimer}</small>
        </>
      )}
    </main>
  );
}
