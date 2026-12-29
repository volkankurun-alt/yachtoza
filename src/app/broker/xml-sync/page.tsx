'use client';

import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';


export default function BrokerXmlSyncPage() {
  const [role, setRole] = useState('BROKER');
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [country, setCountry] = useState('');
  const [feedUrl, setFeedUrl] = useState('');
  const [feedFormat, setFeedFormat] = useState('custom');

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [resultInfo, setResultInfo] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const res = await fetch('/api/broker/register-xml', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          companyName,
          contactName,
          email,
          whatsappPhone,
          country,
          feedUrl,
          feedFormat,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      setResultInfo(data);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong.');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ÜST MENÜ */}
      <header className="border-b border-slate-200 bg-[#0A192F] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-wider">
            <Logo />

            <span>YACHTOZA</span>
          </Link>
          <Link href="/" className="text-xs font-semibold text-slate-300 hover:text-white">
            ← Back to Marketplace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {/* ÜST BAŞLIK */}
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full bg-[#C5A059]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#9e7c38]">
            Founding Partner Program — Free Unlimited Listings
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-[#0A192F] sm:text-4xl">
            List Your Fleet on Yachtoza
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Connect your CRM XML feed for automatic daily synchronization of your yachts, photos, and videos — zero commission, direct buyer &amp; charter leads via Email and WhatsApp.
          </p>
        </div>

        {/* AVANTAJ KARTLARI */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-lg font-bold text-[#0A192F]">⚡ Auto XML Sync</p>
            <p className="mt-1 text-xs text-slate-500">
              Compatible with YachtCloser, OpenMarine, WordPress XML, and custom feeds. Updated every 24h.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-lg font-bold text-[#0A192F]">💬 Direct WhatsApp Leads</p>
            <p className="mt-1 text-xs text-slate-500">
              Buyers and charter clients contact your team directly without middleman delays.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-lg font-bold text-[#0A192F]">🌍 Global Reach</p>
            <p className="mt-1 text-xs text-slate-500">
              Reach international yacht buyers and charterers across the Mediterranean and worldwide.
            </p>
          </div>
        </div>
        {/* KAYIT FORMU */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-10">
          {status === 'success' ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">
                ✓
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#0A192F]">
                Welcome to Yachtoza!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Your partner profile has been registered.
                {resultInfo?.syncResult?.syncedCount > 0
                  ? ` We automatically imported ${resultInfo.syncResult.syncedCount} yachts from your XML feed!`
                  : ' Our technical team will verify your feed and activate your listings shortly.'}
              </p>
              <div className="mt-6 flex justify-center gap-4">
                <Link
                  href="/"
                  className="rounded-xl bg-[#0A192F] px-6 py-3 text-sm font-bold text-white hover:bg-[#132c52]"
                >
                  View Live Marketplace
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Account Type *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium focus:border-[#0A192F] focus:outline-none"
                  >
                    <option value="BROKER">Yacht Brokerage</option>
                    <option value="CHARTER_AGENCY">Charter Fleet / Agency</option>
                    <option value="PRIVATE_OWNER">Private Yacht Owner</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Company / Brokerage Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Mediterranean Yachts Ltd."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Business Email (For Leads) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="broker@company.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    WhatsApp Number (International)
                  </label>
                  <input
                    type="tel"
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="+30 690 000 0000"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                    Country / Main Hub *
                  </label>
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Greece, Turkey, Croatia, Italy"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                  />
                </div>
              </div>

              {/* XML FEED BÖLÜMÜ */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="text-sm font-bold text-[#0A192F]">
                  XML Feed Integration (Optional for Private Owners)
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Paste your public XML feed URL below. Our engine will automatically import your yachts, photos, and YouTube video links.
                </p>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                      XML Feed URL
                    </label>
                    <input
                      type="url"
                      value={feedUrl}
                      onChange={(e) => setFeedUrl(e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                      CRM / Format
                    </label>
                    <select
                      value={feedFormat}
                      onChange={(e) => setFeedFormat(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
                    >
                      <option value="custom">Auto-Detect / Custom XML</option>
                      <option value="yachtcloser">YachtCloser</option>
                      <option value="openmarine">OpenMarine</option>
                      <option value="wordpress">WordPress / WooCommerce</option>
                    </select>
                  </div>
                </div>
              </div>

              {status === 'error' && (
                <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full rounded-xl bg-[#C5A059] py-3.5 text-sm font-extrabold text-[#0A192F] shadow-lg transition hover:bg-[#b59049] disabled:opacity-50"
              >
                {status === 'loading'
                  ? 'Connecting & Importing Fleet...'
                  : 'Register & Connect Fleet for Free'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
