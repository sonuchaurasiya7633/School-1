'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePWA } from '@/context/PWAContext';
import {
  Download,
  X,
  WifiOff,
  Wifi,
  RefreshCw,
  Share,
  PlusSquare,
  CheckCircle2,
  Smartphone,
} from 'lucide-react';

const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const PortalPWAUI: React.FC = () => {
  const {
    portal,
    isInstalled,
    canInstall,
    isIOS,
    isOnline,
    justCameOnline,
    updateAvailable,
    showIOSGuide,
    setShowIOSGuide,
    promptInstall,
    applyUpdate,
  } = usePWA();

  const [bannerDismissed, setBannerDismissed] = useState(true);
  const [installing, setInstalling] = useState(false);

  const dismissKey = portal ? `sps_pwa_banner_dismissed_${portal}` : 'sps_pwa_banner_dismissed';

  useEffect(() => {
    if (typeof window === 'undefined' || !portal) return;
    try {
      const raw = localStorage.getItem(dismissKey);
      if (raw) {
        const ts = parseInt(raw, 10);
        if (!Number.isNaN(ts) && Date.now() - ts < DISMISS_DURATION_MS) {
          setBannerDismissed(true);
          return;
        }
      }
      setBannerDismissed(false);
    } catch {
      setBannerDismissed(false);
    }
  }, [dismissKey, portal]);

  if (!portal) return null;

  const isTeacher = portal === 'teacher';
  const appTitle = isTeacher ? 'SPS Teacher App' : 'SPS Student App';
  const appSubtitle = isTeacher
    ? 'Quick attendance, homework & marks access from Home Screen'
    : 'Instant homework, lectures, attendance & results on your phone';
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

  const showInstallBanner = !isInstalled && !bannerDismissed && (canInstall || isIOS);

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
                  Tap reload for the latest {isTeacher ? 'Teacher' : 'Student'} features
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

      {/* 3. Floating Install App Banner (Sits above mobile bottom dock, never overlaps) */}
      {showInstallBanner && (
        <div className="fixed bottom-20 md:bottom-5 right-3 left-3 md:left-auto md:right-5 z-[60] max-w-sm md:w-96 mx-auto md:mx-0">
          <div
            className={`rounded-3xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.22)] border backdrop-blur-2xl flex items-center gap-3 ${
              isTeacher
                ? 'bg-slate-950/95 border-blue-500/30 text-white'
                : 'bg-slate-950/95 border-emerald-500/30 text-white'
            }`}
          >
            <div className="relative w-12 h-12 rounded-2xl overflow-hidden shrink-0 shadow-md ring-2 ring-white/15">
              <Image src={appIcon} alt={appTitle} width={48} height={48} className="w-full h-full object-cover" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black tracking-tight text-white truncate">
                  Install {appTitle}
                </span>
                <span
                  className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                    isTeacher
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  App
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                {appSubtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={installing}
                onClick={handleInstallClick}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold text-white shadow-md transition active:scale-95 disabled:opacity-60 ${
                  isTeacher
                    ? 'bg-blue-600 hover:bg-blue-500'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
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

      {/* 4. iOS Safari Add-to-Home-Screen Instruction Modal */}
      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Install ${appTitle} on iPhone or iPad`}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-md shrink-0">
                  <Image src={appIcon} alt={appTitle} width={48} height={48} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Install {appTitle}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add to your iPhone / iPad Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close instructions"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3">
              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                  1
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900 px-1.5 py-0.5 rounded bg-white border border-slate-200">
                    <Share className="w-3.5 h-3.5 text-blue-600" />
                    Share
                  </span>{' '}
                  button at the bottom of Safari.
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                  2
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  Scroll down and tap{' '}
                  <span className="inline-flex items-center gap-1 font-bold text-slate-900 px-1.5 py-0.5 rounded bg-white border border-slate-200">
                    <PlusSquare className="w-3.5 h-3.5 text-slate-800" />
                    Add to Home Screen
                  </span>
                  .
                </div>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                <span className="w-7 h-7 rounded-xl bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                  3
                </span>
                <div className="text-xs text-slate-700 leading-relaxed">
                  Tap{' '}
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Add
                  </span>{' '}
                  in the top-right corner to launch it like a native app!
                </div>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className={`mt-5 w-full py-3 rounded-2xl text-xs font-extrabold text-white transition active:scale-95 flex items-center justify-center gap-2 ${
                isTeacher
                  ? 'bg-[#0F2942] hover:bg-slate-800'
                  : 'bg-[#214F39] hover:bg-emerald-800'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Got It</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
