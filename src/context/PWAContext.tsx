'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';

export type PortalType = 'teacher' | 'student';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PWAContextType {
  portal: PortalType | null;
  isInstalled: boolean;
  canInstall: boolean;
  isIOS: boolean;
  isOnline: boolean;
  justCameOnline: boolean;
  updateAvailable: boolean;
  showIOSGuide: boolean;
  setShowIOSGuide: (show: boolean) => void;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'ios' | 'unavailable'>;
  applyUpdate: () => void;
}

const defaultContext: PWAContextType = {
  portal: null,
  isInstalled: false,
  canInstall: false,
  isIOS: false,
  isOnline: true,
  justCameOnline: false,
  updateAvailable: false,
  showIOSGuide: false,
  setShowIOSGuide: () => {},
  promptInstall: async () => 'unavailable',
  applyUpdate: () => {},
};

const PWAContext = createContext<PWAContextType>(defaultContext);

export const usePWA = () => useContext(PWAContext);

interface PWAProviderProps {
  portal: PortalType;
  children: React.ReactNode;
}

export const PWAProvider: React.FC<PWAProviderProps> = ({ portal, children }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [justCameOnline, setJustCameOnline] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const refreshingRef = useRef(false);

  // 1. Detect standalone installation state & iOS Safari
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkStandalone = () => {
      const displayStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      return displayStandalone || iosStandalone;
    };

    setIsInstalled(checkStandalone());

    const ua = window.navigator.userAgent || '';
    const isAppleTouchDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isWebKit = /WebKit/i.test(ua);
    const isNonSafariIOS = /CriOS|FxiOS|OPiOS|EdgiOS/i.test(ua);
    setIsIOS(isAppleTouchDevice && isWebKit && !isNonSafariIOS);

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

  // 2. Capture beforeinstallprompt & appinstalled events
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowIOSGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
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

  // 4. Register Service Worker for Teacher & Student PWAs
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

        // Periodically check for updates while app is open
        registration.update().catch(() => {});
      } catch (err) {
        // Silent fail on unsupported environments (e.g., insecure HTTP non-localhost)
        console.warn('PWA Service Worker registration skipped:', err);
      }
    };

    if (document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW, { once: true });
    }

    return () => {
      isMounted = false;
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<
    'accepted' | 'dismissed' | 'ios' | 'unavailable'
  > => {
    if (isInstalled) return 'unavailable';

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setDeferredPrompt(null);
          return 'accepted';
        }
        return 'dismissed';
      } catch {
        return 'unavailable';
      }
    }

    if (isIOS) {
      setShowIOSGuide(true);
      return 'ios';
    }

    return 'unavailable';
  }, [deferredPrompt, isInstalled, isIOS]);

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
        isIOS: isIOS && !isInstalled,
        isOnline,
        justCameOnline,
        updateAvailable,
        showIOSGuide,
        setShowIOSGuide,
        promptInstall,
        applyUpdate,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
};
