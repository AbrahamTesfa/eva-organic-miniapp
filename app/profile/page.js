'use client';
import { useEffect, useState } from 'react';
export default function Profile() {
  const [data, setData] = useState(null);
  useEffect(() => {
    window.Telegram?.WebApp?.ready();
    fetch('/api/me', { headers: { 'x-init-data': window.Telegram?.WebApp?.initData || '' } })
      .then((r) => r.json()).then(setData).catch(() => setData({ error: true }));
  }, []);
  if (!data) return <main><p>በመጫን ላይ…</p></main>;
  if (data.error) return <main><h1>Profile</h1><div className="card">ይህን መተግበሪያ በTelegram ውስጥ ይክፈቱ።</div></main>;
  return (
    <main>
      <header><span className="eyebrow">YOUR ACCOUNT</span><h1>My Profile</h1><p>Manage your Eva Organic experience.</p></header>
      <div className="profilecard card"><div className="avatar">{(data.user?.name || 'E').slice(0, 1).toUpperCase()}</div><div><b>{data.user?.name || 'Eva Organic customer'}</b><small>Telegram account</small></div></div>
      <h2>My activity</h2>
      <a className="settingrow card" href="/plan"><span><b>My hair-care plan</b><small>View your routine and weekly progress</small></span><strong>›</strong></a>
      <a className="settingrow card" href="/orders"><span><b>My orders</b><small>Purchase history and delivery status</small></span><strong>›</strong></a>
      <a className="settingrow card" href="/shop"><span><b>Shop</b><small>Browse hair-care products</small></span><strong>›</strong></a>
      <h2>Support</h2>
      <div className="card"><b>Eva Organic</b><p>For help with your hair-care plan or an order, contact the Eva Organic team through Telegram.</p></div>
      {(data.isOwner || data.isAdvisor) && <><h2>Team tools</h2><div className="card stafflinks">{data.isOwner && <a href="/admin">Shop administration →</a>}{data.isAdvisor && <a href="/advisor">Advisor dashboard →</a>}</div></>}
    </main>
  );
}
