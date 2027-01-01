'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Home,
  BookOpen,
  GraduationCap,
  Bell,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';

interface PublicNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  isCenter?: boolean;
}

export default function PublicMobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const centerItem: PublicNavItem =
    user?.role === 'teacher'
      ? { name: 'Teacher', href: '/teacher/dashboard', icon: Users, isCenter: true }
      : user?.role === 'admin'
      ? { name: 'Admin', href: '/admin/dashboard', icon: GraduationCap, isCenter: true }
      : {
          name: user?.role === 'student' ? 'Portal' : 'Student',
          href: user?.role === 'student' ? '/student/dashboard' : '/login',
          icon: GraduationCap,
          isCenter: true,
        };

  const rightAccountItem: PublicNavItem =
    user?.role === 'student'
      ? { name: 'Account', href: '/student/profile', icon: User }
      : user?.role === 'teacher'
      ? { name: 'Account', href: '/teacher/profile', icon: User }
      : { name: 'Teacher', href: '/teacher/login', icon: User };

  const navItems: PublicNavItem[] = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Admissions', href: '/admissions', icon: BookOpen },
    centerItem,
    { name: 'Notices', href: '/notices', icon: Bell },
    rightAccountItem,
  ];

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-50 select-none">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="bg-white dark:bg-[#101914] border-t border-slate-200/80 dark:border-emerald-900/60 shadow-[0_-8px_28px_rgba(15,23,42,0.10)] px-1.5 pt-1.5 pb-2"
      >
        <div className="grid grid-cols-5 items-end max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);

            if (item.isCenter) {
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex flex-col items-center justify-end -mt-7 group"
                >
                  <span className="relative w-14 h-14 rounded-full flex items-center justify-center text-white ring-[5px] ring-white dark:ring-[#101914] bg-gradient-to-br from-[#214F39] to-emerald-600 shadow-[0_10px_24px_rgba(33,79,57,0.42)] transition-transform duration-200 active:scale-95 group-hover:scale-105">
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.2} />
                  </span>
                  <span
                    className={`text-[11px] mt-1 tracking-tight leading-none ${
                      isActive
                        ? 'font-extrabold text-[#214F39] dark:text-emerald-400'
                        : 'font-bold text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.name}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center pt-1 pb-0.5 transition-colors active:scale-95 ${
                  isActive
                    ? 'text-[#214F39] dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <span
                  className={`h-[3px] w-7 rounded-full mb-1.5 transition-all duration-200 ${
                    isActive ? 'bg-[#214F39] dark:bg-emerald-400' : 'bg-transparent'
                  }`}
                />
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.8} />
                <span
                  className={`text-[11px] mt-1 tracking-tight leading-none ${
                    isActive ? 'font-extrabold' : 'font-semibold'
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Branded Bottom Safe-Area Accent Strip */}
      <div
        className="w-full bg-[#214F39]"
        style={{ height: 'max(6px, env(safe-area-inset-bottom))' }}
      />
    </div>
  );
}
