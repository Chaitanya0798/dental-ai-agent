'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Stethoscope, MessageCircle, LayoutDashboard, Calendar, User, Plus } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Patient Chat', icon: MessageCircle },
  { href: '/clinic', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/clinic/patients', label: 'Patients', icon: User },
  { href: '/clinic/new', label: 'New Appointment', icon: Plus },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border-b border-gray-200 dark:border-zinc-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
            <Stethoscope size={16} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 dark:text-white text-sm">SmileOS</span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 block leading-none">AI Dental System</span>
          </div>
        </Link>
        <div className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
