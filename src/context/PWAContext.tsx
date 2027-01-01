'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';

export type PortalType = 'school' | 'teacher' | 'student';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface Window {
    __spsDeferredPrompt?: BeforeInstallPromptEvent | null;
    __spsAppInstalled?: boolean;
  }
}

interface PWAContextType {
  portal: PortalType | null;
  isInstalled: boolean;
  canInstall: boolean;
  isOnline: boolean;
  justCameOnline: boolean;
  updateAvailable: boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  applyUpdate: () => void;
}

const defaultContext: PWAContextType = {
  portal: null,
  isInstalled: false,
  canInstall: false,
  isOnline: true,
  justCameOnline: false,
  updateAvailable: false,
  promptInstall: async () => 'unavailable',
  applyUpdate: () => {},
};

const PWAContext = createContext<PWAContextType>(defaultContext);

export const usePWA = () => useContext(PWAContext);

function detectPortalFromPath(pathname: string | null): PortalType | null {
  if (!pathname) return 'school';
  if (pathname.startsWith('/admin') || pathname.startsWith('/offline')) return null;
  if (pathname.startsWith('/teacher')) return 'teacher';
  if (pathname.startsWith('/student') || pathname === '/login') return 'student';
  return 'school';
}

interface PWAProviderProps {
  portal?: PortalType;
  children: React.ReactNode;
}

export const PWAProvider: React.FC<PWAProviderProps> = ({ portal: forcedPortal, children }) => {
  const pathname = usePathname();
  const portal = forcedPortal ?? detectPortalFromPath(pathname);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [justCameOnline, setJustCameOnline] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const refreshingRef = useRef(false);

  // 1. Detect standalone installation state
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone = () => {
      const displayStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone =
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      return displayStandalone || iosStandalone || Boolean(window.__spsAppInstalled);
    };

    setIsInstalled(checkStandalone());

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };

    mediaQuery.addEventListener?.('change', handleMediaChange);
    return () => {
      mediaQuery.removeEventListener?.('change', handleMediaChange);
    };
  }, []);

  // 2. Capture native beforeinstallprompt (both pre-hydration & live)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.__spsDeferredPrompt) {
      setDeferredPrompt(window.__spsDeferredPrompt);
    }

    const handleNativePrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.__spsDeferredPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleEarlyCaptured = () => {
      if (window.__spsDeferredPrompt) {
        setDeferredPrompt(window.__spsDeferredPrompt);
      }
    };

    const handleAppInstalled = () => {
      window.__spsDeferredPrompt = null;
      window.__spsAppInstalled = true;
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleNativePrompt);
    window.addEventListener('sps-beforeinstallprompt', handleEarlyCaptured);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('sps-appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleNativePrompt);
      window.removeEventListener('sps-beforeinstallprompt', handleEarlyCaptured);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('sps-appinstalled', handleAppInstalled);
    };
  }, []);

  // 3. Track online/offline connectivity
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOnline(navigator.onLine);
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handleOnline = () => {
      setIsOnline(true);
      setJustCameOnline(true);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setJustCameOnline(false), 3500);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setJustCameOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // 4. Register Service Worker immediately on mount
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let isMounted = true;

    const handleControllerChange = () => {
      if (refreshingRef.current) return;
      refreshingRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    const registerSW = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });

        if (!isMounted) return;

        if (registration.waiting && navigator.serviceWorker.controller) {
          waitingWorkerRef.current = registration.waiting;
          setUpdateAvailable(true);
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingWorkerRef.current = newWorker;
              if (isMounted) setUpdateAvailable(true);
            }
          });
        });

        registration.update().catch(() => {});
      } catch (err) {
        console.warn('PWA Service Worker registration skipped:', err);
      }
    };

    registerSW();

    return () => {
      isMounted = false;
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  // Direct 1-tap native OS install trigger — no manual instruction popups
  const promptInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'unavailable'
  > => {
    if (isInstalled) return 'unavailable';

    const activePrompt = deferredPrompt || window.__spsDeferredPrompt || null;
    if (!activePrompt) return 'unavailable';

    try {
      await activePrompt.prompt();
      const choice = await activePrompt.userChoice;
      window.__spsDeferredPrompt = null;
      setDeferredPrompt(null);
      return choice.outcome === 'accepted' ? 'accepted' : 'dismissed';
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt, isInstalled]);

  const applyUpdate = useCallback(() => {
    const worker = waitingWorkerRef.current;
    if (worker) {
      worker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }, []);

  return (
    <PWAContext.Provider
      value={{
        portal,
        isInstalled,
        canInstall: Boolean(deferredPrompt) && !isInstalled,
        isOnline,
        justCameOnline,
        updateAvailable,
        promptInstall,
        applyUpdate,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};
