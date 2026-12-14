import crypto from 'crypto';
export function validateInitData(initData, botToken, maxAgeSec = 86400) {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData); const hash = params.get('hash'); if (!hash) return null;
  params.delete('hash');
  const dataCheckString = [...params.entries()].map(([k,v])=>`${k}=${v}`).sort().join('\n');
  const secret = crypto.createHmac('sha256', botToken).update('WebAppData').digest();
  const calc = crypto.createHmac('sha256',secret).update(dataCheckString).digest('hex');
  const a=Buffer.from(calc,'hex'), b=Buffer.from(hash,'hex');
  if(a.length!==b.length || !crypto.timingSafeEqual(a,b)) return null;
  const authDate=Number(params.get('auth_date')||0);
  if(!authDate || Date.now()/1000-authDate>maxAgeSec || authDate>Date.now()/1000+60) return null;
  try{return JSON.parse(params.get('user'));}catch{return null;}
}
export function getUser(req){return validateInitData(req.headers.get('x-init-data'),process.env.BOT_TOKEN);}
export function isAdvisor(user){const ids=(process.env.ADVISOR_IDS||'').split(',').map(s=>s.trim()).filter(Boolean);return !!user&&ids.includes(String(user.id));}
export function isOwner(user){const ids=(process.env.OWNER_TG_IDS||'').split(',').map(s=>s.trim()).filter(Boolean);return !!user&&ids.includes(String(user.id));}
