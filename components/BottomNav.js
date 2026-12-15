
'use client';

import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/plan', label: 'Plan', icon: 'plan' },
  { href: '/shop', label: 'Shop', icon: 'shop' },
  { href: '/orders', label: 'Orders', icon: 'orders' },
  { href: '/profile', label: 'Profile', icon: 'profile' },
];

function TabIcon({ name }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  switch (name) {
    case 'home':
      return (
        <svg {...common}>
          <path d="M3.5 10.5 12 3.5l8.5 7" />
          <path d="M5.5 9.5v10h13v-10" />
          <path d="M9.5 19.5v-6h5v6" />
        </svg>
      );

    case 'plan':
      return (
        <svg {...common}>
          <rect x="4" y="4.5" width="16" height="16" rx="3" />
          <path d="M8 2.8v3.5M16 2.8v3.5M4 9h16" />
          <path d="m8 14 2 2 4-4" />
        </svg>
      );

    case 'shop':
      return (
        <svg {...common}>
          <path d="M4 8h16l-1.2 12H5.2L4 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </svg>
      );

    case 'orders':
      return (
        <svg {...common}>
          <path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
          <path d="m4.5 7.5 7.5 4 7.5-4M12 11.5V21" />
          <path d="m9 5 8 4" />
        </svg>
      );

    case 'profile':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="9" r="3" />
          <path d="M6.5 18a6 6 0 0 1 11 0" />
        </svg>
      );

    default:
      return null;
  }
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bottomnav" aria-label="Main navigation">
      {tabs.map((tab) => {
        const active =
          tab.href === '/'
            ? pathname === '/'
            : pathname === tab.href ||
              pathname.startsWith(tab.href + '/');

        return (
          <a
            key={tab.href}
            href={tab.href}
            className={active ? 'tab active' : 'tab'}
            aria-current={active ? 'page' : undefined}
          >
            <span className="tabicon">
              <TabIcon name={tab.icon} />
            </span>

            <span className="tablabel">{tab.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
