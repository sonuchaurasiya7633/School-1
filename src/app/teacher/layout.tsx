import React from 'react';
import type { Metadata, Viewport } from 'next';
import { PortalPWAShell } from '@/components/pwa/PortalPWAShell';

export const metadata: Metadata = {
  title: 'Teacher Portal',
  applicationName: 'SPS Teacher',
  manifest: '/manifest-teacher.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'SPS Teacher',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: '/icons/teacher/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/teacher/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/teacher/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#0F2942',
};

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <PortalPWAShell portal="teacher">{children}</PortalPWAShell>;
}
