import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Account & Data Deletion Request',
  description:
    'Request deactivation of your Success Point School portal account or deletion of associated personal data in accordance with Google Play and institutional policies.',
  alternates: {
    canonical: 'https://www.successpointschool.online/account-deletion',
  },
};

export default function AccountDeletionLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
