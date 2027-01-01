import React from 'react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of Service and Acceptable Use Policy for Success Point School official website, Student Portal, and Teacher Portal.',
  alternates: {
    canonical: 'https://www.successpointschool.online/terms',
  },
};

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
