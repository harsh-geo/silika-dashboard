'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Beaker, Cylinder, ClipboardList } from 'lucide-react';

export function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Instruments', href: '/', icon: Activity },
    { name: 'Cylinders', href: '/cylinders', icon: Cylinder },
    { name: 'Inventory', href: '/inventory', icon: Beaker },
    { name: 'Log', href: '/log', icon: ClipboardList },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen border-r border-[var(--glass-border)] bg-[var(--panel-bg)] shadow-md">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--slate-blue)] to-[var(--emerald-green)]">
            SILIKA Lab
          </h1>
          <p className="text-sm text-gray-500 mt-1">Dashboard</p>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[var(--slate-blue)] to-[var(--slate-blue-dark)] text-white shadow-lg shadow-blue-500/30'
                    : 'text-[var(--foreground)] hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel border-t border-[var(--glass-border)] bg-[var(--panel-bg)]/90 flex justify-around p-3 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                isActive ? 'text-[var(--slate-blue)]' : 'text-gray-500'
              }`}
            >
              <Icon size={24} className={isActive ? 'animate-pulse' : ''} />
              <span className="text-xs mt-1 font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
