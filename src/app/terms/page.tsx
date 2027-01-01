'use client';

import React from 'react';
import Link from 'next/link';
import PublicHeader from '@/components/common/PublicHeader';
import PublicFooter from '@/components/common/PublicFooter';
import { FileText, ShieldCheck, ArrowRight } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#0d1511] text-stone-800 dark:text-stone-200 font-sans">
      <PublicHeader />

      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#214F39] via-[#1a402e] to-[#0f291d] text-white p-8 sm:p-10 shadow-xl border border-emerald-800/40">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#E8B4A8] mb-4">
              <FileText className="w-4 h-4" />
              <span>Official Terms &amp; Acceptable Use</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Terms of Service</h1>
            <p className="text-sm text-emerald-100/85 mt-2 max-w-2xl leading-relaxed">
              By accessing or using the <strong>Success Point School</strong> website
              (<strong>www.successpointschool.online</strong>) or mobile app, you agree to the
              following terms designed to maintain a safe, secure digital campus.
            </p>
            <p className="text-xs text-emerald-200/75 mt-4 font-semibold">
              Effective Date: January 1, 2026 &nbsp;|&nbsp; Last Updated: January 2027
            </p>
          </div>

          <div className="bg-white dark:bg-[#141e18] rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-10 shadow-sm space-y-7 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            <section className="space-y-2.5">
              <h2 className="text-lg font-black text-stone-900 dark:text-white">
                1. Authorized Access &amp; Account Security
              </h2>
              <p>
                Student, Teacher, and Administrator portal accounts are issued strictly by Success
                Point School administration. Users are responsible for keeping their login IDs and
                passwords confidential and must immediately notify the school office if unauthorized
                access is suspected.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-black text-stone-900 dark:text-white">
                2. Acceptable Educational Use
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Students and parents may use the portal to view attendance, homework, recorded
                  lectures, timetables, fee receipts, and published exam marksheets.
                </li>
                <li>
                  Teachers may use the Educator Console solely for their assigned classes,
                  attendance marking, homework distribution, lecture uploads, and marks entry.
                </li>
                <li>
                  Users must not attempt to access other users&apos; records, bypass security
                  controls, upload harmful content, or disrupt school services.
                </li>
              </ul>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-black text-stone-900 dark:text-white">
                3. Academic Records &amp; Content Accuracy
              </h2>
              <p>
                While Success Point School strives to keep digital attendance, timetables, notices,
                and examination results accurate and up to date, official physical school registers
                and signed marksheets remain the authoritative institutional record in case of any
                technical discrepancy.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-black text-stone-900 dark:text-white">
                4. Intellectual Property
              </h2>
              <p>
                All study materials, video lectures, homework sheets, school logos, and digital
                content hosted on the platform belong to Success Point School or its respective
                educators and are provided strictly for personal educational use by enrolled
                students.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="text-lg font-black text-stone-900 dark:text-white">
                5. Privacy &amp; Account Deletion
              </h2>
              <p>
                Your use of the platform is also governed by our{' '}
                <Link href="/privacy-policy" className="text-[#214F39] dark:text-emerald-400 font-bold hover:underline">
                  Privacy Policy
                </Link>
                . You may submit an account deactivation or data deletion request at any time via
                our{' '}
                <Link href="/account-deletion" className="text-[#214F39] dark:text-emerald-400 font-bold hover:underline">
                  Account Deletion page
                </Link>
                .
              </p>
            </section>

            <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap gap-3">
              <Link
                href="/privacy-policy"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#214F39] text-white text-xs font-bold hover:opacity-95 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>View Privacy Policy</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-xs font-bold hover:bg-stone-50 dark:hover:bg-stone-800 transition"
              >
                <span>Contact School Office</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
