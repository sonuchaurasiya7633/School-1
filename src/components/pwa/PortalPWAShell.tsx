'use client';

import React from 'react';
import { PWAProvider, PortalType } from '@/context/PWAContext';
import { PortalPWAUI } from './PortalPWAUI';

interface PortalPWAShellProps {
  portal: PortalType;
  children: React.ReactNode;
}

export const PortalPWAShell: React.FC<PortalPWAShellProps> = ({ portal, children }) => {
  return (
    <PWAProvider portal={portal}>
      {children}
      <PortalPWAUI />
    </PWAProvider>
  );
};
