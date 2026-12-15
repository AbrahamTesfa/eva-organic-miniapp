import Script from 'next/script';
import { Noto_Sans_Ethiopic } from 'next/font/google';
import BottomNav from '../components/BottomNav';
const font = Noto_Sans_Ethiopic({ subsets: ['ethiopic', 'latin'], weight: ['400', '700'] });

export const metadata = { title: 'Eva Organic' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="am">
      <body className={font.className}>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        <style>{`

        
.bottomnav {
  position: fixed;
  z-index: 100;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: min(100%, 680px);
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 9px 8px calc(9px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.97);
  border-top: 1px solid #e8eee4;
  box-shadow: 0 -5px 20px rgba(25, 65, 35, 0.05);
  backdrop-filter: blur(16px);
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 68px;
  border-radius: 15px;
  color: #849087;
  text-decoration: none;
  font-size: 11px;
  font-weight: 600;
  transition: background 0.2s ease, color 0.2s ease;
}

.tabicon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.tabicon svg {
  width: 23px;
  height: 23px;
}

.tab.active {
  color: #185b35;
  background: #eaf2e5;
  font-weight: 800;
}

.tab:active {
  transform: scale(0.96);
}

          .assessmenthome{
  background:linear-gradient(135deg,#edf3eb,#fff);
  border-color:#dce6da;
  padding:19px;
}
.assessmenthome h2{
  font-size:21px;
  margin:8px 0;
}
.assessmenttags{
  display:flex;
  flex-wrap:wrap;
  gap:7px;
  margin:13px 0;
}
.assessmenttags span{
  background:#e8eee7;
  color:var(--green);
  padding:5px 9px;
  border-radius:20px;
  font-size:10px;
  font-weight:700;
}
          :root{--green:#24543e;--deep:#173b2b;--gold:#a77b35;--cream:#f6f3e9;--ink:#25332a;--muted:#718075}
          *{box-sizing:border-box}html{background:#f8f7f1}body{margin:0;background:#f8f7f1;color:var(--ink);padding:16px 15px 105px;max-width:680px;margin-inline:auto;font-size:14px;line-height:1.55;min-height:100vh}
          header{padding:16px 4px 10px}h1{color:var(--deep);font-size:25px;line-height:1.2;margin:4px 0}header p{color:var(--muted);margin:6px 0 0}h2{color:var(--green);font-size:17px;margin:20px 0 9px}h3{margin:5px 0;font-size:15px}p{margin:8px 0}small,.muted{display:block;color:var(--muted);font-size:12px}
          .eyebrow{display:block;color:#8b744b;font-size:10px;letter-spacing:1.5px;font-weight:700}.homehero{padding:12px 4px 18px}.homehero h1{font-size:30px;letter-spacing:-.7px}.homehero>p:last-child{font-size:13px}
          .card,.product{background:#fff;border:1px solid #e7e8df;border-radius:16px;padding:15px;margin:11px 0;box-shadow:0 4px 14px #243b2b0a}.warn{background:#fff3ed;border-color:#e8c7b8}label{display:flex;gap:9px;align-items:center;padding:7px 0}
          button,input,select,textarea{font:inherit;padding:12px;border-radius:10px;border:1px solid #d8ded5;width:100%;margin:5px 0;background:#fff;color:var(--ink)}button{background:var(--green);color:#fff;border:0;font-weight:700;cursor:pointer}button:disabled{opacity:.45}.secondary{background:#e8eee7;color:var(--green)}input[type=checkbox]{width:auto;margin:0;accent-color:var(--green)}
          .weeks{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}.wk{padding:10px 0;text-align:center;border-radius:10px;background:#e9ece7;color:#334238}.wk.done{background:var(--green);color:#fff}.wk.now{outline:2px solid var(--gold)}.wk small{display:block;font-size:10px}
          .shophead{display:flex;align-items:center;justify-content:space-between;gap:12px}.shophead h2{margin:0}.products{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.product{margin:0;padding:10px;display:flex;flex-direction:column;gap:4px;min-width:0}.product img,.productplaceholder{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:11px;background:var(--cream)}.productplaceholder{display:grid;place-items:center;color:var(--green);font-weight:700}.product p{font-size:12px;color:var(--muted);flex:1}.product button{font-size:12px;padding:9px}.product small{font-size:11px}.productlink{font-size:12px;font-weight:700;color:var(--green);text-decoration:none;margin-top:4px}
          .sectionheading{display:flex;justify-content:space-between;align-items:end;gap:10px;margin:23px 2px 10px}.sectionheading h2{margin:2px 0 0}.sectionheading>a,.planpreview>a{color:var(--green);font-weight:700;text-decoration:none;font-size:12px}.welcome{background:linear-gradient(135deg,#edf3eb,#fff);padding:18px}.welcome h2{font-size:21px;margin:6px 0}.primarylink{display:flex;justify-content:space-between;align-items:center;background:var(--green);color:white;text-decoration:none;padding:12px 14px;border-radius:11px;font-weight:700;margin-top:14px}.planpreview>div{display:flex;justify-content:space-between;align-items:center;gap:8px}.weekpill{font-size:11px;background:#e8eee7;color:var(--green);padding:5px 9px;border-radius:99px;white-space:nowrap}.quicklinks{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}.quicklinks a{display:flex;flex-direction:column;gap:3px;background:#fff;border:1px solid #e7e8df;border-radius:14px;padding:13px;text-decoration:none;color:var(--ink)}.quicklinks a>span{font-size:20px;color:var(--green)}.quicklinks small{font-size:11px}.stafflinks{display:flex;flex-direction:column;gap:10px}.stafflinks a{color:var(--green);font-weight:700;text-decoration:none}
          .profilecard{display:flex;align-items:center;gap:12px}.avatar{width:44px;height:44px;border-radius:50%;background:#e8eee7;color:var(--green);display:grid;place-items:center;font-size:20px;font-weight:700}.settingrow{display:flex;align-items:center;justify-content:space-between;text-decoration:none;color:var(--ink)}.settingrow small{margin-top:3px}.settingrow strong{font-size:22px;color:var(--green)}
          .bottomnav{position:fixed;z-index:50;bottom:0;left:50%;transform:translateX(-50%);width:min(100%,680px);display:grid;grid-template-columns:repeat(5,1fr);gap:2px;padding:9px 9px calc(9px + env(safe-area-inset-bottom));background:rgba(255,255,255,.97);border-top:1px solid #e5e8e1;box-shadow:0 -5px 20px #1d34200c;backdrop-filter:blur(12px)}
          .bottomnav .tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-decoration:none;color:#89938b;font-size:10px;font-weight:600;padding:3px 1px;border-radius:10px;min-width:0}.bottomnav .tabicon{font-size:19px;line-height:1.2}.bottomnav .tab.active{color:var(--green);background:#edf3eb}.bottomnav .tab.active .tabicon{font-weight:700}
          @media(max-width:380px){.products{grid-template-columns:1fr}.bottomnav .tab{font-size:9px}}
        `}</style>
        {children}
        <BottomNav />
      </body>
    </html>
  );
}
