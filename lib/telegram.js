export async function tg(method, body) {
  const r = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.json();
}
export const openAppButton = (code) => ({
  inline_keyboard: [[{ text: 'የእኔን እቅድ ክፈት', web_app: { url: `${process.env.APP_URL}${code ? `?code=${code}` : ''}` } }]],
});
