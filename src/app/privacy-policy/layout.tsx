import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Official Privacy Policy for Success Point School website and mobile app (Student Portal & Teacher Portal). Learn how we protect student, parent, and educator data.',
  alternates: {
    canonical: 'https://www.successpointschool.online/privacy-policy',
  },
};

export default function PrivacyPolicyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
