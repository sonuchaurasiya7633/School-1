'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { UserRole } from '@/types';
import {
  Home,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  Award,
  BookCheck,
  UserCheck,
  User,
  Menu,
  type LucideIcon,
} from 'lucide-react';

interface DashboardShellProps {
  title: string;
  subtitle?: string;
  allowedRoles?: UserRole[];
  onRefresh?: () => void;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  title,
  subtitle,
  allowedRoles,
  onRefresh,
  children,
}) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        if (allowedRoles?.includes('admin')) {
          router.push('/admin/login');
        } else if (allowedRoles?.includes('teacher')) {
          router.push('/teacher/login');
        } else {
          router.push('/login');
        }
      } else if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'admin') router.push('/admin/dashboard');
        else if (user.role === 'teacher') router.push('/teacher/dashboard');
        else if (user.role === 'student') router.push('/student/dashboard');
      }
    }
  }, [user, loading, allowedRoles, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center space-y-4 p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl text-center">
          <div className="relative w-12 h-12">
            <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">SUCCESS POINT SCHOOL</h3>
            <p className="text-xs text-slate-400 mt-1">Authenticating secure session...</p>
          </div>
        </div>
      </div>
    );
  }

  type MobileNavItem = {
    name: string;
    href?: string;
    icon: LucideIcon;
    isCenter?: boolean;
    isMenuTrigger?: boolean;
  };

  // Native-app 5-tab mobile bottom navigation with elevated center action button
  const mobileNavItems: MobileNavItem[] =
    user.role === 'admin'
      ? [
          { name: 'Home', href: '/admin/dashboard', icon: Home },
          { name: 'Students', href: '/admin/students', icon: GraduationCap },
          { name: 'Classes', href: '/admin/classes', icon: BookOpen, isCenter: true },
          { name: 'Faculty', href: '/admin/teachers', icon: UserCheck },
          { name: 'Menu', icon: Menu, isMenuTrigger: true },
        ]
      : user.role === 'teacher'
      ? [
          { name: 'Home', href: '/teacher/dashboard', icon: Home },
          { name: 'Homework', href: '/teacher/homework', icon: BookCheck },
          { name: 'Attendance', href: '/teacher/attendance', icon: CalendarCheck, isCenter: true },
          { name: 'Marks', href: '/teacher/marks', icon: Award },
          { name: 'Account', href: '/teacher/profile', icon: User },
        ]
      : [
          { name: 'Home', href: '/student/dashboard', icon: Home },
          { name: 'Attendance', href: '/student/attendance', icon: CalendarCheck },
          { name: 'Homework', href: '/student/homework', icon: BookCheck, isCenter: true },
          { name: 'Results', href: '/student/results', icon: Award },
          { name: 'Account', href: '/student/profile', icon: User },
        ];

  const navAccent =
    user.role === 'admin'
      ? {
          activeText: 'text-purple-700',
          indicatorBg: 'bg-purple-700',
          fabBg: 'bg-gradient-to-br from-purple-700 to-indigo-600',
          fabShadow: 'shadow-[0_10px_24px_rgba(109,40,217,0.38)]',
          bottomStrip: 'bg-purple-700',
        }
      : user.role === 'teacher'
      ? {
          activeText: 'text-[#0F2942]',
          indicatorBg: 'bg-[#1D4ED8]',
          fabBg: 'bg-gradient-to-br from-[#0F2942] to-blue-600',
          fabShadow: 'shadow-[0_10px_24px_rgba(29,78,216,0.38)]',
          bottomStrip: 'bg-[#0F2942]',
        }
      : {
          activeText: 'text-[#214F39]',
          indicatorBg: 'bg-[#214F39]',
          fabBg: 'bg-gradient-to-br from-[#214F39] to-emerald-600',
          fabShadow: 'shadow-[0_10px_24px_rgba(33,79,57,0.40)]',
          bottomStrip: 'bg-[#214F39]',
        };

  return (
    <div className="flex h-screen bg-gradient-to-br from-[#faf8f5] via-[#f1f5f9] to-[#f5f3ff] font-sans antialiased text-slate-800 overflow-hidden relative selection:bg-emerald-600 selection:text-white">
      {/* Ambient background soft glowing orbs (like in reference images) */}
      <div className="pointer-events-none fixed -top-32 -right-32 w-96 h-96 bg-purple-200/35 rounded-full blur-3xl opacity-70" />
      <div className="pointer-events-none fixed top-1/3 -left-32 w-80 h-80 bg-emerald-200/30 rounded-full blur-3xl opacity-60" />
      <div className="pointer-events-none fixed -bottom-32 right-1/4 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl opacity-60" />

      {/* Desktop Sidebar (w-64) */}
      <div className="hidden md:flex md:shrink-0 h-full w-64 relative z-20">
        <Sidebar />
      </div>

      {/* Mobile Drawer with Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-950 z-10 shadow-2xl transform transition-transform duration-300">
            <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative z-10">
        <Header
          title={title}
          subtitle={subtitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={onRefresh}
        />
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8 scroll-smooth pb-28 md:pb-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>

        {/* Native Mobile Bottom Navigation Bar with Elevated Center Action Button */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 select-none">
          <nav
            aria-label="Mobile Primary Navigation"
            className="bg-white border-t border-slate-200/80 shadow-[0_-8px_28px_rgba(15,23,42,0.09)] px-1.5 pt-1.5 pb-2"
          >
            <div className="grid grid-cols-5 items-end max-w-lg mx-auto">
              {mobileNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.href ? pathname === item.href : false;

                if (item.isCenter && item.href) {
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="flex flex-col items-center justify-end -mt-7 group"
                    >
                      <span
                        className={`relative w-14 h-14 rounded-full flex items-center justify-center text-white ring-[5px] ring-white transition-transform duration-200 active:scale-95 ${navAccent.fabBg} ${navAccent.fabShadow} ${
                          isActive ? 'scale-105' : 'group-hover:scale-105'
                        }`}
                      >
                        <Icon className="w-6 h-6 text-white" strokeWidth={2.2} />
                      </span>
                      <span
                        className={`text-[11px] mt-1 tracking-tight leading-none ${
                          isActive
                            ? `font-extrabold ${navAccent.activeText}`
                            : 'font-bold text-slate-600'
                        }`}
                      >
                        {item.name}
                      </span>
                    </Link>
                  );
                }

                if (item.isMenuTrigger) {
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setMobileMenuOpen(true)}
                      aria-label="Open full navigation menu"
                      className="flex flex-col items-center justify-center pt-1.5 pb-0.5 text-slate-500 hover:text-slate-900 transition-colors active:scale-95"
                    >
                      <span className="h-[3px] w-7 rounded-full mb-1.5 bg-transparent" />
                      <Icon className="w-5 h-5" strokeWidth={1.9} />
                      <span className="text-[11px] font-semibold mt-1 tracking-tight leading-none">
                        {item.name}
                      </span>
                    </button>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href!}
                    className={`flex flex-col items-center justify-center pt-1 pb-0.5 transition-colors active:scale-95 ${
                      isActive ? navAccent.activeText : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <span
                      className={`h-[3px] w-7 rounded-full mb-1.5 transition-all duration-200 ${
                        isActive ? navAccent.indicatorBg : 'bg-transparent'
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

          {/* Branded Native Bottom Safe-Area Accent Strip */}
          <div
            className={`w-full ${navAccent.bottomStrip}`}
            style={{ height: 'max(6px, env(safe-area-inset-bottom))' }}
          />
        </div>
      </div>
    </div>
  );
};

