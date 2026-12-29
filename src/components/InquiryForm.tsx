'use client';

import { useState } from 'react';

interface InquiryFormProps {
  yachtId: string;
  yachtTitle: string;
  listingType: 'SALE' | 'CHARTER' | 'BOTH';
  brokerName: string;
  whatsappPhone?: string | null;
}

export default function InquiryForm({
  yachtId,
  yachtTitle,
  listingType,
  brokerName,
  whatsappPhone,
}: InquiryFormProps) {
  const [inquiryType, setInquiryType] = useState<'BUY' | 'CHARTER'>(
    listingType === 'CHARTER' ? 'CHARTER' : 'BUY'
  );
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [charterDates, setCharterDates] = useState('');
  const [message, setMessage] = useState(
    `Hello ${brokerName}, I am interested in "${yachtTitle}" listed on Yachtoza. Could you please share more details?`
  );
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          yachtId,
          inquiryType,
          senderName,
          senderEmail,
          senderPhone,
          charterDates,
          message,
        }),
      });

      if (!res.ok) throw new Error('Error');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  // WhatsApp doğrudan yönlendirme linki oluştur
  const cleanPhone = whatsappPhone ? whatsappPhone.replace(/[^0-9]/g, '') : '';
  const whatsappUrl = cleanPhone
    ? `https://wa.me{cleanPhone}?text=${encodeURIComponent(
        `Hello ${brokerName}, I saw "${yachtTitle}" on Yachtoza.com and would like more information.`
      )}`
    : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Listed By</p>
        <h3 className="mt-1 text-lg font-bold text-[#0A192F]">{brokerName}</h3>
      </div>

      {status === 'success' ? (
        <div className="my-6 rounded-xl bg-emerald-50 p-5 text-center text-emerald-900">
          <p className="text-base font-bold">Inquiry Sent Successfully!</p>
          <p className="mt-1 text-xs text-emerald-700">
            Your message has been delivered directly to {brokerName}.
          </p>
          <button
            onClick={() => setStatus('idle')}
            className="mt-4 text-xs font-semibold underline"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {listingType === 'BOTH' && (
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setInquiryType('BUY')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  inquiryType === 'BUY' ? 'bg-[#0A192F] text-white' : 'text-slate-600'
                }`}
              >
                Purchase Inquiry
              </button>
              <button
                type="button"
                onClick={() => setInquiryType('CHARTER')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  inquiryType === 'CHARTER' ? 'bg-[#0A192F] text-white' : 'text-slate-600'
                }`}
              >
                Charter Inquiry
              </button>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name *</label>
            <input
              type="text"
              required
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="John Doe"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Email Address *</label>
            <input
              type="email"
              required
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="john@example.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Phone / WhatsApp</label>
            <input
              type="tel"
              value={senderPhone}
              onChange={(e) => setSenderPhone(e.target.value)}
              placeholder="+1 555 123 4567"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
            />
          </div>

          {inquiryType === 'CHARTER' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Preferred Charter Dates</label>
              <input
                type="text"
                value={charterDates}
                onChange={(e) => setCharterDates(e.target.value)}
                placeholder="e.g. 15 - 22 July 2026"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#0A192F] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Message *</label>
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-[#0A192F] focus:outline-none"
            />
          </div>

          {status === 'error' && (
            <p className="text-xs font-semibold text-red-600">
              Something went wrong. Please try again.
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full rounded-xl bg-[#0A192F] py-3 text-sm font-bold text-white transition hover:bg-[#132c52] disabled:opacity-50"
          >
            {status === 'loading' ? 'Sending...' : 'Request Info / Contact Seller'}
          </button>
        </form>
      )}

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
        >
          <span>💬 Chat via WhatsApp</span>
        </a>
      )}
    </div>
  );
}
