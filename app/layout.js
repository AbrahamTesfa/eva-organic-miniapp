
import Script from 'next/script';
import { Noto_Sans_Ethiopic } from 'next/font/google';
import BottomNav from '../components/BottomNav';

const font = Noto_Sans_Ethiopic({
  subsets: ['ethiopic', 'latin'],
  weight: ['400', '700'],
});

export const metadata = { title: 'Eva Organic' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="am">
      <body className={font.className}>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />

        <style>{`

          :root {
            --green: #24543e;
            --deep: #173b2b;
            --gold: #a77b35;
            --cream: #f6f3e9;
            --ink: #25332a;
            --muted: #718075;
          }

          * {
            box-sizing: border-box;
          }

          html {
            background: #f8f7f1;
          }

          body {
            margin: 0;
            background: #f8f7f1;
            color: var(--ink);
            padding: 16px 15px 105px;
            max-width: 680px;
            margin-inline: auto;
            font-size: 14px;
            line-height: 1.55;
            min-height: 100vh;
          }

          header {
            padding: 16px 4px 10px;
          }

          h1 {
            color: var(--deep);
            font-size: 25px;
            line-height: 1.2;
            margin: 4px 0;
          }

          header p {
            color: var(--muted);
            margin: 6px 0 0;
          }

          h2 {
            color: var(--green);
            font-size: 17px;
            margin: 20px 0 9px;
          }

          h3 {
            margin: 5px 0;
            font-size: 15px;
          }

          p {
            margin: 8px 0;
          }

          small, .muted {
            display: block;
            color: var(--muted);
            font-size: 12px;
          }

          .eyebrow {
            display: block;
            color: #8b744b;
            font-size: 10px;
            letter-spacing: 1.5px;
            font-weight: 700;
          }

          .homehero {
            padding: 12px 4px 18px;
          }

          .homehero h1 {
            font-size: 30px;
            letter-spacing: -.7px;
          }

          .homehero > p:last-child {
            font-size: 13px;
          }

          .card, .product {
            background: #fff;
            border: 1px solid #e7e8df;
            border-radius: 16px;
            padding: 15px;
            margin: 11px 0;
            box-shadow: 0 4px 14px #243b2b0a;
          }

          .warn {
            background: #fff3ed;
            border-color: #e8c7b8;
          }

          label {
            display: flex;
            gap: 9px;
            align-items: center;
            padding: 7px 0;
          }

          button, input, select, textarea {
            font: inherit;
            padding: 12px;
            border-radius: 10px;
            border: 1px solid #d8ded5;
            width: 100%;
            margin: 5px 0;
            background: #fff;
            color: var(--ink);
          }

          button {
            background: var(--green);
            color: #fff;
            border: 0;
            font-weight: 700;
            cursor: pointer;
          }

          button:disabled {
            opacity: .45;
          }

          .secondary {
            background: #e8eee7;
            color: var(--green);
          }

          input[type=checkbox] {
            width: auto;
            margin: 0;
            accent-color: var(--green);
          }

          .weeks {
            display: grid;
            grid-template-columns: repeat(6, 1fr);
            gap: 7px;
          }

          .wk {
            padding: 10px 0;
            text-align: center;
            border-radius: 10px;
            background: #e9ece7;
            color: #334238;
          }

          .wk.done {
            background: var(--green);
            color: #fff;
          }

          .wk.now {
            outline: 2px solid var(--gold);
          }

          .wk small {
            display: block;
            font-size: 10px;
          }

          /* ASSESSMENT */

          .assessmenthome {
            background: linear-gradient(135deg, #edf3eb, #fff);
            border-color: #dce6da;
            padding: 19px;
          }

          .assessmenthome h2 {
            font-size: 21px;
            margin: 8px 0;
          }

          .assessmenttags {
            display: flex;
            flex-wrap: wrap;
            gap: 7px;
            margin: 13px 0;
          }

          .assessmenttags span {
            background: #e8eee7;
            color: var(--green);
            padding: 5px 9px;
            border-radius: 20px;
            font-size: 10px;
            font-weight: 700;
          }

          /* SHOP HEADER */

          .shophead {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin: 18px 0 14px;
          }

          .shophead h2 {
            margin: 0;
            font-size: 19px;
            font-weight: 800;
            color: var(--deep);
          }

          .shophead .buttonlink {
            background: #edf3eb;
            color: var(--green);
            text-decoration: none;
            padding: 9px 14px;
            border-radius: 22px;
            font-size: 12px;
            font-weight: 800;
            white-space: nowrap;
          }

          /* PRODUCT GRID */

          .products {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            align-items: stretch;
            margin-top: 12px;
          }

          /* PRODUCT CARD */

          .product {
            min-width: 0;
            margin: 0;
            padding: 9px;
            display: flex;
            flex-direction: column;
            gap: 5px;
            background: #fff;
            border: 1px solid #e9ebe5;
            border-radius: 15px;
            box-shadow: 0 3px 12px rgba(30, 55, 35, .05);
            overflow: hidden;
          }

          .product img,
          .productplaceholder {
            display: block;
            width: 100%;
            aspect-ratio: 1 / 1;
            object-fit: contain;
            padding: 5px;
            border-radius: 10px;
            background: #faf9f5;
          }

          .productplaceholder {
            display: grid;
            place-items: center;
            color: var(--green);
            font-weight: 700;
          }

          .product small {
            font-size: 10px;
            line-height: 1.4;
          }

          .product h3 {
            font-size: 13px;
            line-height: 1.4;
            font-weight: 800;
            margin: 3px 0;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            min-height: 36px;
          }

          .product p {
            font-size: 11px;
            line-height: 1.5;
            color: var(--muted);
            margin: 2px 0;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
            flex: 1;
          }

          .product b {
            font-size: 14px;
            color: var(--deep);
            margin-top: 5px;
          }

          .product button {
            font-size: 11px;
            padding: 10px 5px;
            border-radius: 9px;
            margin-top: 5px;
          }

          .productlink {
            font-size: 12px;
            font-weight: 700;
            color: var(--green);
            text-decoration: none;
            margin-top: 4px;
          }

          /* HOME SECTIONS */

          .sectionheading {
            display: flex;
            justify-content: space-between;
            align-items: end;
            gap: 10px;
            margin: 23px 2px 10px;
          }

          .sectionheading h2 {
            margin: 2px 0 0;
          }

          .sectionheading > a,
          .planpreview > a {
            color: var(--green);
            font-weight: 700;
            text-decoration: none;
            font-size: 12px;
          }

          .welcome {
            background: linear-gradient(135deg, #edf3eb, #fff);
            padding: 18px;
          }

          .welcome h2 {
            font-size: 21px;
            margin: 6px 0;
          }

          .primarylink {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--green);
            color: white;
            text-decoration: none;
            padding: 12px 14px;
            border-radius: 11px;
            font-weight: 700;
            margin-top: 14px;
          }

          .planpreview > div {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
          }

          .weekpill {
            font-size: 11px;
            background: #e8eee7;
            color: var(--green);
            padding: 5px 9px;
            border-radius: 99px;
            white-space: nowrap;
          }

          .quicklinks {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 16px;
          }

          .quicklinks a {
            display: flex;
            flex-direction: column;
            gap: 3px;
            background: #fff;
            border: 1px solid #e7e8df;
            border-radius: 14px;
            padding: 13px;
            text-decoration: none;
            color: var(--ink);
          }

          .quicklinks a > span {
            font-size: 20px;
            color: var(--green);
          }

          .quicklinks small {
            font-size: 11px;
          }

          .stafflinks {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }

          .stafflinks a {
            color: var(--green);
            font-weight: 700;
            text-decoration: none;
          }

          /* PROFILE */

          .profilecard {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: #e8eee7;
            color: var(--green);
            display: grid;
            place-items: center;
            font-size: 20px;
            font-weight: 700;
          }

          .settingrow {
            display: flex;
            align-items: center;
            justify-content: space-between;
            text-decoration: none;
            color: var(--ink);
          }

          .settingrow small {
            margin-top: 3px;
          }

          .settingrow strong {
            font-size: 22px;
            color: var(--green);
          }

          /* BOTTOM NAVIGATION */

          .bottomnav {
            position: fixed;
            z-index: 100;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: min(100%, 680px);
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 2px;
            padding: 9px 9px calc(9px + env(safe-area-inset-bottom));
            background: rgba(255, 255, 255, .97);
            border-top: 1px solid #e5e8e1;
            box-shadow: 0 -5px 20px #1d34200c;
            backdrop-filter: blur(12px);
          }

          .bottomnav .tab {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            text-decoration: none;
            color: #89938b;
            font-size: 10px;
            font-weight: 600;
            padding: 5px 1px;
            border-radius: 10px;
            min-width: 0;
          }

          .bottomnav .tabicon {
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 19px;
            line-height: 1.2;
          }

          .bottomnav .tabicon svg {
            width: 23px;
            height: 23px;
          }

          .bottomnav .tab.active {
            color: var(--green);
            background: #edf3eb;
            font-weight: 800;
          }

          .bottomnav .tab:active {
            transform: scale(.96);
          }

          /* RESPONSIVE */

          @media (min-width: 600px) {
            .products {
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 15px;
            }
          }

          @media (max-width: 380px) {
            body {
              padding-left: 10px;
              padding-right: 10px;
            }

            .products {
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 8px;
            }

            .product {
              padding: 7px;
            }

            .bottomnav .tab {
              font-size: 9px;
            }
          }
        
/* PREMIUM STOREFRONT HEADER */

.storeheader {
  padding: 15px 2px 12px;
}

.storeeyebrow {
  color: #a17b42;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2px;
}

.storeheader h1 {
  font-size: 25px;
  letter-spacing: -.7px;
  margin: 7px 0;
}

.storeheader p {
  color: var(--muted);
  font-size: 12px;
  margin: 0;
}

/* SEARCH BAR */

.storesearch {
  display: flex;
  align-items: center;
  gap: 9px;
  background: #fff;
  border: 1px solid #e4e8df;
  border-radius: 13px;
  padding: 0 12px;
  margin: 15px 0;
  box-shadow: 0 3px 12px #243b2b08;
}

.storesearch > span {
  font-size: 25px;
  color: var(--green);
}

.storesearch input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  box-shadow: none;
  margin: 0;
  padding: 13px 0;
  background: transparent;
  font-size: 13px;
}

.storesearch .clearsearch {
  width: 28px;
  height: 28px;
  padding: 0;
  margin: 0;
  background: #edf3eb;
  color: var(--green);
  border-radius: 50%;
  font-size: 19px;
}

/* CATEGORY FILTERS */

.categorylist {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 3px 1px 10px;
  scrollbar-width: none;
}

.categorylist::-webkit-scrollbar {
  display: none;
}

.categorychip {
  width: auto;
  flex: 0 0 auto;
  margin: 0;
  padding: 8px 14px;
  border: 1px solid #e3e8df;
  border-radius: 30px;
  background: #fff;
  color: #68766c;
  font-size: 11px;
  font-weight: 700;
}

.categorychip.selected {
  background: var(--green);
  color: #fff;
  border-color: var(--green);
}

/* SORTING */

.sortrow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 8px 0 12px;
}

.sortrow span {
  color: var(--muted);
  font-size: 11px;
}

.sortrow select {
  width: auto;
  max-width: 175px;
  margin: 0;
  padding: 8px 25px 8px 9px;
  border: 1px solid #e3e8df;
  border-radius: 9px;
  background: #fff;
  font-size: 11px;
}

/* EMPTY AND ERROR STATES */

.storemessage {
  padding: 12px;
  color: var(--muted);
  font-size: 12px;
}

.storeerror {
  color: #a33d32;
}

.storeempty {
  text-align: center;
  padding: 35px 15px;
  background: #fff;
  border: 1px solid #e8ebe4;
  border-radius: 16px;
}

.storeempty > span {
  font-size: 35px;
  color: var(--green);
}

.storeempty h3 {
  font-size: 16px;
}

.storeempty p {
  color: var(--muted);
  font-size: 12px;
}

/* CART CHECKOUT */

.storecheckout {
  position: sticky;
  bottom: 105px;
  z-index: 20;
  margin-top: 18px;
  padding: 15px;
  border-radius: 12px;
  box-shadow: 0 5px 18px #173b2b25;
}

/* RESPONSIVE */

@media (min-width: 600px) {
  .products {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 380px) {
  .storeheader h1 {
    font-size: 22px;
  }

  .sortrow select {
    max-width: 150px;
    font-size: 10px;
  }
}

.productdetail {
  padding-bottom: 20px;
}

.detailback {
  width: auto;
  padding: 8px 12px;
  background: #edf3eb;
  color: var(--green);
  margin: 5px 0 15px;
}

.detailimage {
  width: 100%;
  background: #fff;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid #e8ebe4;
}

.detailimage img,
.detailimage .productplaceholder {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: contain;
  padding: 15px;
}

.detailinfo {
  padding: 17px 3px;
}

.detailinfo h1 {
  font-size: 23px;
  margin: 8px 0;
}

.detailprice {
  display: block;
  font-size: 21px;
  color: var(--deep);
  margin-top: 12px;
}

.detailstock {
  color: var(--green);
  font-size: 12px;
}

.detaildescription {
  border-top: 1px solid #e5e9e2;
  border-bottom: 1px solid #e5e9e2;
  padding: 14px 0;
  margin: 18px 0;
}

.detaildescription h3 {
  font-size: 15px;
}

.detaildescription p {
  color: var(--muted);
  line-height: 1.8;
}

.quantitycontrol {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 15px 0;
}

.quantitycontrol > div {
  display: flex;
  align-items: center;
  gap: 13px;
}

.quantitycontrol button {
  width: 36px;
  height: 36px;
  padding: 0;
  margin: 0;
  background: #edf3eb;
  color: var(--green);
  font-size: 19px;
}

.detailadd {
  padding: 14px;
  border-radius: 12px;
}

/* SHOPPING CART */
.checkoutpage {
  padding-bottom: 30px;
}

.checkoutpage h1 {
  font-size: 25px;
  margin: 12px 0 5px;
}

.checkoutpage h2 {
  font-size: 17px;
  margin-bottom: 15px;
}

.cartitem {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 15px 0;
  border-bottom: 1px solid #e8ebe4;
}

.cartimage {
  width: 82px;
  min-width: 82px;
  height: 92px;
  background: #f5f7f2;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  font-size: 11px;
  color: var(--green);
}

.cartimage img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 5px;
}

.cartinfo {
  flex: 1;
  min-width: 0;
}

.cartinfo strong {
  font-size: 14px;
}

.cartinfo p {
  font-size: 12px;
  color: var(--muted);
  margin: 5px 0 9px;
}

.cartquantity {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cartquantity button {
  width: 30px;
  height: 30px;
  padding: 0;
  margin: 0;
  background: #edf3eb;
  color: var(--green);
  font-size: 18px;
}

.cartquantity button:disabled {
  opacity: .35;
}

.cartremove {
  width: auto;
  padding: 4px 0;
  margin-top: 7px;
  background: transparent;
  color: #a34d43;
  font-size: 11px;
}

.cartsubtotal {
  font-size: 12px;
  white-space: nowrap;
}

.carttotal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 18px;
  margin-top: 8px;
  font-size: 14px;
}

.carttotal strong {
  font-size: 19px;
  color: var(--deep);
}

.checkoutpage textarea {
  width: 100%;
  box-sizing: border-box;
}

.checkoutpage .card + .card {
  margin-top: 16px;
}

@media (max-width: 380px) {
  .cartimage {
    width: 65px;
    min-width: 65px;
    height: 78px;
  }

  .cartitem {
    gap: 8px;
  }

  .cartsubtotal {
    font-size: 10px;
  }
}

/* EVA ORGANIC ADMIN DASHBOARD */

.eva-admin {
  padding-bottom: 35px;
}

.adminheader,
.orderheading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.adminheader small,
.orderheading small {
  color: var(--green);
  font-size: 10px;
  letter-spacing: 1.5px;
}

.adminheader h1,
.orderheading h2 {
  margin: 6px 0;
}

.adminheader p,
.orderheading p {
  color: var(--muted);
  font-size: 12px;
}

.adminsection {
  margin-top: 25px;
}

.adminsection > h2 {
  margin: 22px 0 12px;
}

.adminpreview {
  display: block;
  width: 150px;
  height: 150px;
  object-fit: cover;
  border-radius: 14px;
  margin: 12px 0;
}

.adminactive {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 15px 0;
}

.adminproduct {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.adminproduct img {
  width: 65px;
  height: 65px;
  object-fit: cover;
  border-radius: 10px;
}

.adminproduct div {
  flex: 1;
  min-width: 0;
}

.adminproduct p {
  font-size: 12px;
  color: var(--muted);
}

.adminmessage {
  padding: 12px;
  background: #edf3eb;
  border-radius: 10px;
  margin: 12px 0;
  color: var(--green);
  overflow-wrap: anywhere;
}

.ordersearch {
  margin-bottom: 12px;
}

.orderfilters {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  padding: 5px 0 12px;
}

.orderfilters button {
  width: auto;
  flex-shrink: 0;
  padding: 8px 11px;
  margin: 0;
  border-radius: 20px;
  font-size: 11px;
}

.filterbutton {
  background: #f0f2ed;
  color: var(--deep);
}

.filteractive {
  background: var(--green);
  color: white;
}

.orderfilters span {
  margin-left: 5px;
  opacity: .75;
}

.ordercard {
  margin: 13px 0;
  padding: 15px;
}

.ordercardtop {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.ordercardtop > div {
  min-width: 0;
}

.ordercardtop small {
  display: block;
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1px;
}

.orderreference {
  display: block;
  font-size: 11px;
  overflow-wrap: anywhere;
  margin-top: 5px;
}

.statusbadge {
  border-radius: 20px;
  padding: 6px 9px;
  font-size: 10px;
  text-transform: capitalize;
  background: #edf0eb;
  color: var(--deep);
  white-space: nowrap;
}

.status-pending {
  background: #fff3d8;
  color: #8b6416;
}

.status-confirmed {
  background: #e5efff;
  color: #315c9c;
}

.status-processing,
.status-shipped {
  background: #eee8ff;
  color: #6547a0;
}

.status-delivered {
  background: #e4f4e7;
  color: #28733c;
}

.status-cancelled {
  background: #fbe8e6;
  color: #a33d35;
}

.orderdate {
  font-size: 11px;
  color: var(--muted);
  margin: 10px 0;
}

.ordercustomer {
  padding: 12px 0;
  border-top: 1px solid #e8ebe4;
  border-bottom: 1px solid #e8ebe4;
}

.ordercustomer strong,
.ordercustomer a {
  display: block;
  margin-bottom: 5px;
}

.ordercustomer a {
  color: var(--green);
  font-size: 13px;
  text-decoration: none;
}

.ordercustomer p {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.6;
}

.orderitems {
  padding: 13px 0;
}

.orderitems > strong {
  display: block;
  font-size: 13px;
  margin-bottom: 10px;
}

.orderitem,
.ordertotal {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 0;
  font-size: 12px;
}

.orderitem span {
  flex: 1;
}

.ordertotal {
  border-top: 1px solid #e8ebe4;
  padding-top: 13px;
  margin-bottom: 13px;
}

.ordertotal strong {
  color: var(--deep);
  font-size: 16px;
}

.statuslabel {
  display: block;
  font-size: 11px;
  margin: 10px 0 6px;
  color: var(--muted);
}

.orderempty {
  text-align: center;
  padding: 25px;
  color: var(--muted);
}

@media (max-width: 380px) {
  .adminheader,
  .orderheading {
    align-items: flex-start;
    flex-direction: column;
  }
}
.salesdashboard {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 20px 0 28px;
}

.salescard {
  background: white;
  border: 1px solid #e5e9e3;
  border-radius: 16px;
  padding: 18px 14px;
  min-width: 0;
}

.salescard small {
  display: block;
  color: #718071;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .6px;
}

.salescard h2 {
  margin: 12px 0 5px;
  color: #214b35;
  font-size: 23px;
  overflow-wrap: anywhere;
}

.salescard span {
  color: #788478;
  font-size: 12px;
}
        `}</style>

        {children}

        <BottomNav />
      </body>
    </html>
  );
}
