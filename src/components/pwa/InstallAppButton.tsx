'use client';

import React, { useState } from 'react';
import { usePWA } from '@/context/PWAContext';
import { Download, Smartphone, CheckCircle2 } from 'lucide-react';

interface InstallAppButtonProps {
  variant: 'sidebar' | 'header' | 'login' | 'public-header' | 'public-drawer';
  onAction?: () => void;
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({ variant, onAction }) => {
  const { portal, isInstalled, promptInstall } = usePWA();
  const [installing, setInstalling] = useState(false);

  if (!portal) return null;

  const isTeacher = portal === 'teacher';
  const isSchool = portal === 'school';
  const label = isTeacher
    ? 'Install Teacher App'
    : isSchool
    ? 'Install School App'
    : 'Install Student App';
  const shortLabel = isTeacher ? 'Teacher App' : isSchool ? 'School App' : 'Student App';

  if (isInstalled) {
    if (variant === 'sidebar') {
      return (
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{shortLabel} Installed</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    setInstalling(true);
    try {
      await promptInstall();
      onAction?.();
    } finally {
      setInstalling(false);
    }
  };

  if (variant === 'public-header') {
    return (
      <button
        type="button"
        disabled={installing}
        onClick={handleClick}
        title="Install Success Point School App"
        aria-label="Install Success Point School App"
        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl bg-[#214F39] hover:bg-emerald-800 text-white text-xs font-extrabold shadow-xs transition active:scale-95 disabled:opacity-60"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">{installing ? '...' : 'Install App'}</span>
      </button>
    );
  }

  if (variant === 'public-drawer') {
    return (
      <button
        type="button"
        disabled={installing}
        onClick={handleClick}
        className="w-full flex items-center justify-between p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[#214F39] transition active:scale-95"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#214F39] text-white flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="text-left">
            <p className="text-xs font-black text-[#214F39]">Install School App</p>
            <p className="text-[10px] text-emerald-700">Student &amp; Teacher quick access</p>
          </div>
        </div>
        <Download className="w-4 h-4 text-[#214F39] shrink-0" />
      </button>
    );
  }

  if (variant === 'header') {
    return (
      <button
        type="button"
        disabled={installing}
        onClick={handleClick}
        title={label}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold text-white shadow-sm transition-all active:scale-95 disabled:opacity-60 ${
          isTeacher
            ? 'bg-[#0F2942] hover:bg-blue-900'
            : 'bg-[#214F39] hover:bg-emerald-800'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{installing ? 'Installing...' : 'Install App'}</span>
        <span className="sm:hidden">Install</span>
      </button>
    );
  }

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        disabled={installing}
        onClick={handleClick}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
          isTeacher
            ? 'bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border-blue-500/30'
            : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
        }`}
      >
        <span className="flex items-center gap-2.5 truncate">
          <Smartphone className="w-4 h-4 shrink-0" />
          <span className="truncate">{installing ? 'Installing...' : label}</span>
        </span>
        <Download className="w-3.5 h-3.5 shrink-0 opacity-80" />
      </button>
    );
  }

  // variant === 'login'
  return (
    <button
      type="button"
      disabled={installing}
      onClick={handleClick}
      className={`mt-4 w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border transition-all active:scale-[0.99] text-left shadow-lg ${
        isTeacher
          ? 'bg-stone-900/90 hover:bg-stone-800 border-blue-500/40 text-white'
          : 'bg-slate-800/95 hover:bg-slate-800 border-emerald-500/40 text-white'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isTeacher ? 'bg-blue-500/20 text-blue-300' : 'bg-emerald-500/20 text-emerald-300'
          }`}
        >
          <Smartphone className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-white truncate">{label}</p>
          <p className="text-[11px] text-slate-300 truncate">
            Add to your Home Screen for one-tap access
          </p>
        </div>
      </div>
      <span
        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-white shrink-0 ${
          isTeacher ? 'bg-blue-600' : 'bg-emerald-600'
        }`}
      >
        <Download className="w-3 h-3" />
        <span>{installing ? '...' : 'Install'}</span>
      </span>
    </button>
  );
};
