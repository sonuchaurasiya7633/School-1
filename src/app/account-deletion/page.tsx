'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import PublicHeader from '@/components/common/PublicHeader';
import PublicFooter from '@/components/common/PublicFooter';
import { Trash2, ShieldCheck, CheckCircle2, AlertCircle, Send, Clock } from 'lucide-react';

export default function AccountDeletionPage() {
  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState<'Student / Parent' | 'Teacher / Staff'>('Student / Parent');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: name,
          parentName: `${role} (${userId || 'ID Not Provided'})`,
          phone,
          email,
          applyingClass: 'Account Deletion Request',
          message: `[ACCOUNT & DATA DELETION REQUEST]\nRole: ${role}\nUser ID / Roll No: ${userId || 'N/A'}\nReason / Details: ${reason || 'Requesting account deactivation and deletion of personal profile data.'}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(
          'Your account & data deletion request has been logged with Success Point School Administration. We will verify identity and complete processing within 7–14 working days.'
        );
        setName('');
        setUserId('');
        setPhone('');
        setEmail('');
        setReason('');
      } else {
        setErrorMsg(data.message || 'Unable to submit request. Please contact the school office directly.');
      }
    } catch {
      setErrorMsg('Network error. Please check your connection or contact the school office directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#0d1511] text-stone-800 dark:text-stone-200 font-sans">
      <PublicHeader />

      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#214F39] via-[#1a402e] to-[#0f291d] text-white p-8 sm:p-10 shadow-xl border border-emerald-800/40">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#E8B4A8] mb-4">
              <Trash2 className="w-4 h-4" />
              <span>User Data Control &amp; Deletion</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Account &amp; Data Deletion Request
            </h1>
            <p className="text-sm text-emerald-100/85 mt-2 leading-relaxed">
              Students, Parents/Guardians, and Teachers of <strong>Success Point School</strong> can
              use this page to request deactivation of their portal account and removal of
              associated personal profile data.
            </p>
          </div>

          {/* What gets deleted vs retained */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#141e18] rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-2">
              <h2 className="text-sm font-black text-stone-900 dark:text-white flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Data Deleted Upon Verification</span>
              </h2>
              <ul className="text-xs text-stone-600 dark:text-stone-400 list-disc pl-4 space-y-1">
                <li>Portal login credentials and active sessions</li>
                <li>Uploaded profile avatar photograph</li>
                <li>Optional contact email/phone stored in portal profile</li>
                <li>Inquiry messages linked to the request</li>
              </ul>
            </div>

            <div className="bg-white dark:bg-[#141e18] rounded-2xl border border-stone-200 dark:border-stone-800 p-5 space-y-2">
              <h2 className="text-sm font-black text-stone-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#214F39] dark:text-emerald-400" />
                <span>Retention &amp; Processing Timeline</span>
              </h2>
              <ul className="text-xs text-stone-600 dark:text-stone-400 list-disc pl-4 space-y-1">
                <li>Identity verification is performed by School Admin to prevent unauthorized deletion.</li>
                <li>Requests are processed within <strong>7–14 working days</strong>.</li>
                <li>
                  Statutory academic records (e.g., exam marksheets, transfer certificates, fee
                  ledgers) may be retained offline/archived as required by school education board
                  regulations.
                </li>
              </ul>
            </div>
          </div>

          {/* Deletion Request Form */}
          <div className="bg-white dark:bg-[#141e18] rounded-3xl border border-stone-200 dark:border-stone-800 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-black text-stone-900 dark:text-white mb-1">
              Submit Deletion Request
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-6">
              For students under 18, requests must be submitted by a Parent or Legal Guardian.
            </p>

            {successMsg && (
              <div className="mb-5 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-semibold flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Account Holder / Parent Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Account Type *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'Student / Parent' | 'Teacher / Staff')}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                  >
                    <option value="Student / Parent">Student / Parent Account</option>
                    <option value="Teacher / Staff">Teacher / Staff Account</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Student / Teacher ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="e.g. STD001 or TCH001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Registered Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                    Registered Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  Request Details / Reason
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Specify whether you want full portal account deactivation or deletion of specific profile data..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#214F39]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#214F39] hover:bg-emerald-800 text-white text-xs font-extrabold uppercase tracking-wider shadow-md transition active:scale-95 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{loading ? 'Submitting Request...' : 'Submit Deletion Request'}</span>
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between flex-wrap gap-2 text-xs text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#214F39] dark:text-emerald-400" />
                <span>Protected under Success Point School Privacy Policy</span>
              </span>
              <Link href="/privacy-policy" className="text-[#214F39] dark:text-emerald-400 font-bold hover:underline">
                Read Privacy Policy →
              </Link>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
