'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { usePathname } from 'next/navigation';

export type PortalType = 'school' | 'teacher' | 'student';
export type DevicePlatform = 'ios-safari' | 'ios-other' | 'android' | 'desktop';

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
  isIOS: boolean;
  platform: DevicePlatform;
  isOnline: boolean;
  justCameOnline: boolean;
  updateAvailable: boolean;
  showInstallGuide: boolean;
  setShowInstallGuide: (show: boolean) => void;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'guide' | 'installed'>;
  applyUpdate: () => void;
}

const defaultContext: PWAContextType = {
  portal: null,
  isInstalled: false,
  canInstall: false,
  isIOS: false,
  platform: 'desktop',
  isOnline: true,
  justCameOnline: false,
  updateAvailable: false,
  showInstallGuide: false,
  setShowInstallGuide: () => {},
  promptInstall: async () => 'guide',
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
  const [platform, setPlatform] = useState<DevicePlatform>('desktop');
  const [isOnline, setIsOnline] = useState(true);
  const [justCameOnline, setJustCameOnline] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const refreshingRef = useRef(false);

  // 1. Detect standalone installation state & device platform
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone = () => {
      const displayStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone =
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      return displayStandalone || iosStandalone || Boolean(window.__spsAppInstalled);
    };

    setIsInstalled(checkStandalone());

    const ua = window.navigator.userAgent || '';
    const isAppleTouchDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isNonSafariIOS = /CriOS|FxiOS|OPiOS|EdgiOS/i.test(ua);
    const isAndroid = /Android/i.test(ua);

    if (isAppleTouchDevice) {
      setPlatform(isNonSafariIOS ? 'ios-other' : 'ios-safari');
    } else if (isAndroid) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsInstalled(true);
        setDeferredPrompt(null);
        setShowInstallGuide(false);
      }
    };

    mediaQuery.addEventListener?.('change', handleMediaChange);
    return () => {
      mediaQuery.removeEventListener?.('change', handleMediaChange);
    };
  }, []);

  // 2. Capture beforeinstallprompt (both early pre-hydration & live events)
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
      setShowInstallGuide(false);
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

  // 4. Register Service Worker globally on mount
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

  const promptInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'guide' | 'installed'
  > => {
    if (isInstalled) return 'installed';

    const activePrompt = deferredPrompt || window.__spsDeferredPrompt || null;

    if (activePrompt) {
      try {
        await activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice.outcome === 'accepted') {
          window.__spsDeferredPrompt = null;
          setDeferredPrompt(null);
          return 'accepted';
        }
        return 'dismissed';
      } catch {
        setShowInstallGuide(true);
        return 'guide';
      }
    }

    setShowInstallGuide(true);
    return 'guide';
  }, [deferredPrompt, isInstalled]);

  const applyUpdate = useCallback(() => {
    const worker = waitingWorkerRef.current;
    if (worker) {
      worker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }, []);

  const isIOS = (platform === 'ios-safari' || platform === 'ios-other') && !isInstalled;

  return (
    <PWAContext.Provider
      value={{
        portal,
        isInstalled,
        canInstall: Boolean(deferredPrompt) && !isInstalled,
        isIOS,
        platform,
        isOnline,
        justCameOnline,
        updateAvailable,
        showInstallGuide,
        setShowInstallGuide,
        promptInstall,
        applyUpdate,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};
