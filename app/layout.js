import Script from 'next/script';
import { Noto_Sans_Ethiopic } from 'next/font/google';
const font = Noto_Sans_Ethiopic({ subsets: ['ethiopic', 'latin'], weight: ['400', '700'] });

export const metadata = { title: 'Eva Organic' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="am">
      <body className={font.className}>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <style>{`
          :root{--green:#24543e;--deep:#173b2b;--gold:#a77b35;--cream:#f6f3e9;--ink:#25332a;--muted:#718075}
          *{box-sizing:border-box}body{margin:0;background:#f8f7f1;color:var(--ink);padding:18px 15px 40px;max-width:680px;margin-inline:auto;font-size:14px;line-height:1.55}
          header{padding:16px 4px 10px}h1{color:var(--deep);font-size:25px;line-height:1.2;margin:0}header p{color:var(--muted);margin:6px 0 0}h2{color:var(--green);font-size:17px;margin:20px 0 9px}h3{margin:5px 0;font-size:16px}p{margin:8px 0}small,.muted{display:block;color:var(--muted);font-size:12px}
          nav{display:flex;gap:8px;flex-wrap:wrap;padding:10px 0 16px;border-bottom:1px solid #e3e5dc;margin-bottom:15px}nav a,.buttonlink{color:var(--green);font-weight:700;text-decoration:none;background:#e8eee7;padding:8px 12px;border-radius:999px}
          .card,.product{background:#fff;border:1px solid #e7e8df;border-radius:16px;padding:15px;margin:11px 0;box-shadow:0 4px 14px #243b2b0a}.warn{background:#fff3ed;border-color:#e8c7b8}label{display:flex;gap:9px;align-items:center;padding:7px 0}
          button,input,select,textarea{font:inherit;padding:12px;border-radius:10px;border:1px solid #d8ded5;width:100%;margin:5px 0;background:#fff;color:var(--ink)}button{background:var(--green);color:#fff;border:0;font-weight:700;cursor:pointer}button:disabled{opacity:.45}.secondary{background:#e8eee7;color:var(--green)}input[type=checkbox]{width:auto;margin:0;accent-color:var(--green)}
          .weeks{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}.wk{padding:10px 0;text-align:center;border-radius:10px;background:#e9ece7;color:#334238}.wk.done{background:var(--green);color:#fff}.wk.now{outline:2px solid var(--gold)}.wk small{display:block;font-size:10px}
          .shophead{display:flex;align-items:center;justify-content:space-between;gap:12px}.shophead h2{margin:0}.products{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product{margin:0;padding:10px;display:flex;flex-direction:column;gap:4px}.product img,.productplaceholder{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:11px;background:var(--cream)}.productplaceholder{display:grid;place-items:center;color:var(--green);font-weight:700}.product p{font-size:12px;color:var(--muted);flex:1}.product button{font-size:12px;padding:9px}.product small{font-size:11px}
          @media(max-width:380px){.products{grid-template-columns:1fr}}
        `}</style>
        {children}
      </body>
    </html>
  );
}
