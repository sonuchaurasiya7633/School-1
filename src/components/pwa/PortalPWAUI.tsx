'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePWA } from '@/context/PWAContext';
import { Download, X, WifiOff, Wifi, RefreshCw } from 'lucide-react';

const DISMISS_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

export const PortalPWAUI: React.FC = () => {
  const {
    portal,
    isInstalled,
    canInstall,
    isOnline,
    justCameOnline,
    updateAvailable,
    promptInstall,
    applyUpdate,
  } = usePWA();

  const [bannerDismissed, setBannerDismissed] = useState(true);
  const [installing, setInstalling] = useState(false);

  const dismissKey = 'sps_pwa_direct_install_dismissed';

  useEffect(() => {
    if (typeof window === 'undefined' || !portal) return;

    let dismissed = false;
    try {
      const raw = localStorage.getItem(dismissKey);
      if (raw) {
        const ts = parseInt(raw, 10);
        if (!Number.isNaN(ts) && Date.now() - ts < DISMISS_DURATION_MS) {
          dismissed = true;
        }
      }
    } catch {}

    setBannerDismissed(dismissed);
  }, [portal]);

  if (!portal) return null;

  const isTeacher = portal === 'teacher';
  const isSchool = portal === 'school';

  const appTitle = 'Success Point School';
  const appSubtitle = 'Install app on your device with 1 tap';
  const appIcon = isTeacher
    ? '/icons/teacher/icon-192x192.png'
    : '/icons/student/icon-192x192.png';

  const handleDismiss = () => {
    setBannerDismissed(true);
    try {
      localStorage.setItem(dismissKey, String(Date.now()));
    } catch {}
  };

  const handleInstallClick = async () => {
    setInstalling(true);
    try {
      const outcome = await promptInstall();
      if (outcome === 'accepted') {
        setBannerDismissed(true);
      }
    } finally {
      setInstalling(false);
    }
  };

  // Show ONLY when native 1-tap direct install is ready — zero instruction popups
  const showInstallBanner = !isInstalled && canInstall && !bannerDismissed;

  const bannerPositionClass = isSchool
    ? 'fixed bottom-24 left-3 right-16 md:right-auto md:left-5 md:bottom-5 z-[60] max-w-sm md:w-[380px]'
    : 'fixed bottom-24 md:bottom-5 right-3 left-3 md:left-auto md:right-5 z-[60] max-w-sm md:w-[380px] mx-auto md:mx-0';

  return (
    <>
      {/* 1. Offline / Back Online Connectivity Toast */}
      {(!isOnline || justCameOnline) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-3 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-1.5rem)] max-w-md pointer-events-none"
        >
          <div
            className={`pointer-events-auto flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold shadow-2xl border backdrop-blur-xl transition-all ${
              !isOnline
                ? 'bg-slate-900/95 text-amber-300 border-amber-500/40'
                : 'bg-emerald-950/95 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {!isOnline ? (
              <>
                <WifiOff className="w-4 h-4 shrink-0 text-amber-400" />
                <span>You&apos;re offline — reconnect to sync live data</span>
              </>
            ) : (
              <>
                <Wifi className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Back online! Live connection restored.</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. New App Update Available Toast */}
      {updateAvailable && (
        <div className="fixed top-16 sm:top-auto sm:bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-[75] w-[calc(100%-1.5rem)] max-w-sm">
          <div className="bg-slate-900 text-white border border-emerald-500/40 rounded-2xl p-3.5 shadow-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-white truncate">App Update Ready</p>
                <p className="text-[11px] text-slate-400 truncate">
                  Tap reload for the latest features
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={applyUpdate}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shrink-0 transition active:scale-95"
            >
              Reload
            </button>
          </div>
        </div>
      )}

      {/* 3. Direct 1-Tap Native Install Banner */}
      {showInstallBanner && (
        <div className={bannerPositionClass}>
          <div className="rounded-3xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.32)] border border-emerald-500/40 bg-slate-950/95 text-white backdrop-blur-2xl flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden shrink-0 shadow-md ring-2 ring-white/20">
              <Image
                src={appIcon}
                alt={appTitle}
                width={44}
                height={44}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <span className="block text-xs font-black tracking-tight text-white truncate">
                {appTitle}
              </span>
              <p className="text-[11px] text-slate-300 leading-snug mt-0.5 truncate">
                {appSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={installing}
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg transition active:scale-95 disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{installing ? '...' : 'Install'}</span>
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss install prompt"
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
