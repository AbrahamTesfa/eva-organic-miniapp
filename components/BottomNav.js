'use client';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/', label: 'Home', icon: '⌂' },
  { href: '/plan', label: 'Plan', icon: '▤' },
  { href: '/shop', label: 'Shop', icon: '♡' },
  { href: '/orders', label: 'Orders', icon: '▣' },
  { href: '/profile', label: 'Profile', icon: '○' },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottomnav" aria-label="Main navigation">
      {tabs.map((tab) => {
        const active = tab.href === '/' ? pathname === '/' : pathname === tab.href || pathname.startsWith(tab.href + '/');
        return (
          <a key={tab.href} href={tab.href} className={active ? 'tab active' : 'tab'} aria-current={active ? 'page' : undefined}>
            <span className="tabicon" aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
