'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import PublicHeader from '@/components/common/PublicHeader';
import PublicFooter from '@/components/common/PublicFooter';
import { ShieldCheck, Lock, Mail, Phone, MapPin, Trash2, FileText } from 'lucide-react';

export default function PrivacyPolicyPage() {
  const [contact, setContact] = useState({
    schoolName: 'Success Point School',
    email: 'info@successpointschool.edu',
    phone: '+91 8051217686',
    address: 'Success Point School Campus, Knowledge Zone, City Central, Pin - 800001',
  });

  useEffect(() => {
    fetch('/api/public/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.settings) {
          setContact((prev) => ({
            schoolName: data.settings.schoolName || prev.schoolName,
            email: data.settings.email || prev.email,
            phone: data.settings.phone || prev.phone,
            address: data.settings.address || prev.address,
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#0d1511] text-stone-800 dark:text-stone-200 font-sans">
      <PublicHeader />

      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#214F39] via-[#1a402e] to-[#0f291d] text-white p-8 sm:p-10 shadow-xl border border-emerald-800/40">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#E8B4A8] mb-4">
              <ShieldCheck className="w-4 h-4" />
              <span>Official App &amp; Website Privacy Policy</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">Privacy Policy</h1>
            <p className="text-sm text-emerald-100/85 mt-2 max-w-2xl leading-relaxed">
              This Privacy Policy describes how <strong>{contact.schoolName}</strong> collects,
              uses, and safeguards personal information across our official website
              (<strong>www.successpointschool.online</strong>) and the{' '}
              <strong>Success Point School</strong> mobile application (Student Portal &amp; Teacher
              Portal).
            </p>
            <p className="text-xs text-emerald-200/75 mt-4 font-semibold">
              Effective Date: January 1, 2026 &nbsp;|&nbsp; Last Updated: January 2027
            </p>
          </div>

          {/* Policy Body */}
          <div className="bg-white dark:bg-[#141e18] rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-10 shadow-sm space-y-8 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                1. Information We Collect
              </h2>
              <p>
                We collect only the information strictly necessary to provide educational services,
                school administration, and parent-school communication:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Student &amp; Parent Information:</strong> Full name, student ID / roll
                  number, class &amp; section, parent/guardian name, phone number, email address,
                  optional profile photograph, attendance logs, homework submissions, fee receipts,
                  and examination results.
                </li>
                <li>
                  <strong>Teacher &amp; Staff Information:</strong> Name, teacher ID, contact email
                  and phone number, assigned classes/subjects, profile photo, and academic records
                  uploaded for students (attendance, homework, marks, and lecture materials).
                </li>
                <li>
                  <strong>Admission &amp; Contact Inquiries:</strong> Name, phone number, email,
                  applying class, and inquiry message voluntarily submitted through our public
                  website or app forms.
                </li>
                <li>
                  <strong>Authentication &amp; Session Data:</strong> Encrypted login tokens stored
                  securely in browser cookies/local storage solely to maintain authenticated portal
                  sessions.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                2. How We Use Collected Information
              </h2>
              <p>Information is used exclusively for legitimate school operations, including:</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Authenticating authorized Students, Parents, Teachers, and Administrators.</li>
                <li>
                  Managing daily attendance, homework assignments, recorded classroom lectures,
                  timetables, fee receipts, and published exam marksheets.
                </li>
                <li>Communicating official school notices, holiday schedules, and exam updates.</li>
                <li>Responding to admission inquiries and parent support requests.</li>
              </ul>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#214F39] dark:text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-900 dark:text-emerald-200 font-medium">
                  <strong>No Ads &amp; No Data Selling:</strong> We do <strong>NOT</strong> display
                  third-party advertisements, do <strong>NOT</strong> use advertising trackers, and
                  NEVER sell, rent, or trade student, parent, or teacher personal data to third
                  parties.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                3. Children&apos;s Privacy &amp; School-Managed Accounts
              </h2>
              <p>
                Our Student Portal is designed for enrolled school students and their parents or
                legal guardians. Students cannot independently register public accounts; all student
                accounts are provisioned and managed exclusively by authorized{' '}
                {contact.schoolName} administrators upon official school enrollment with
                parent/guardian consent.
              </p>
              <p>
                Parents or guardians may review their child&apos;s information, request corrections,
                or request deletion of non-statutory personal data at any time through the school
                office or our Account Deletion page.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                4. Data Storage, Security &amp; Third-Party Infrastructure
              </h2>
              <p>
                We apply industry-standard security measures to protect institutional records:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  All traffic between the website/app and our servers is encrypted in transit using
                  HTTPS/TLS.
                </li>
                <li>Passwords are stored using strong one-way cryptographic hashing (bcrypt).</li>
                <li>
                  Strict role-based access control ensures students can view only their own records
                  and teachers can access only their assigned classes and subjects.
                </li>
                <li>
                  Database hosting (MongoDB Atlas) and media storage (Cloudinary for profile/campus
                  images) are used strictly as data processors under secure access credentials.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                5. App Permissions
              </h2>
              <p>
                The Success Point School app does not request unnecessary device permissions.
                Internet access is required to sync live attendance, homework, lectures, and exam
                results. Optional photo/file picker access is requested only when a user explicitly
                chooses to upload a profile picture or homework attachment.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                6. Data Retention &amp; Account Deletion
              </h2>
              <p>
                Academic records are retained for the duration of a student&apos;s enrollment and as
                required by applicable educational board regulations. Users or parents/guardians can
                request account deactivation or deletion of personal data at any time via our
                dedicated deletion request portal:
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/account-deletion"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#214F39] text-white text-xs font-bold hover:opacity-95 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Request Account or Data Deletion</span>
                </Link>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-xs font-bold hover:bg-stone-50 dark:hover:bg-stone-800 transition"
                >
                  <FileText className="w-4 h-4" />
                  <span>Read Terms of Service</span>
                </Link>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                7. Policy Updates
              </h2>
              <p>
                We may update this Privacy Policy periodically to reflect institutional, technical,
                or regulatory updates. Any changes will be posted on this page with an updated
                effective date.
              </p>
            </section>

            <section className="space-y-3 pt-4 border-t border-stone-200 dark:border-stone-800">
              <h2 className="text-lg sm:text-xl font-black text-stone-900 dark:text-white">
                8. Contact Us (Data &amp; Privacy Desk)
              </h2>
              <p>
                For any privacy questions, parent requests, or data concerns, please contact{' '}
                <strong>{contact.schoolName}</strong>:
              </p>
              <div className="grid sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-white mb-1">
                    <Mail className="w-3.5 h-3.5 text-[#214F39] dark:text-emerald-400" />
                    <span>Email</span>
                  </div>
                  <a href={`mailto:${contact.email}`} className="hover:underline break-all">
                    {contact.email}
                  </a>
                </div>
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-white mb-1">
                    <Phone className="w-3.5 h-3.5 text-[#214F39] dark:text-emerald-400" />
                    <span>Phone</span>
                  </div>
                  <a href={`tel:${contact.phone.replace(/[^0-9+]/g, '')}`} className="hover:underline">
                    {contact.phone}
                  </a>
                </div>
                <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-stone-900 dark:text-white mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#214F39] dark:text-emerald-400" />
                    <span>Campus Office</span>
                  </div>
                  <p>{contact.address}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
