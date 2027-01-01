import React from 'react';
import type { Metadata, Viewport } from 'next';
import { PortalPWAShell } from '@/components/pwa/PortalPWAShell';

export const metadata: Metadata = {
  title: 'Student & Staff Portal Sign-In',
  description: 'Authorized sign-in gateway for enrolled students, faculty, and administration of Success Point School.',
  applicationName: 'SPS Student',
  manifest: '/manifest-student.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'SPS Student',
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: '/icons/student/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/student/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/student/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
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
  themeColor: '#214F39',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <PortalPWAShell portal="student">{children}</PortalPWAShell>;
}
