import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { PrismaClient } from '@prisma/client';
import { syncXmlFeed } from '@/lib/xml-sync';

const prisma = new PrismaClient();

export const instant = false;

export default async function AdminPage() {
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('yachtoza_admin')?.value === process.env.ADMIN_PASSWORD;

  async function loginAction(formData: FormData) {
    'use server';
    const password = formData.get('password') as string;
    if (password && password === process.env.ADMIN_PASSWORD) {
      const store = await cookies();
      store.set('yachtoza_admin', password, {
        httpOnly: true,
        secure: true,
        sameSite: 'strict',
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    redirect('/admin');
  }

  async function logoutAction() {
    'use server';
    const store = await cookies();
    store.delete('yachtoza_admin');
    redirect('/admin');
  }

  async function toggleVerifyBroker(formData: FormData) {
    'use server';
    const userId = formData.get('userId') as string;
    const currentStatus = formData.get('currentStatus') === 'true';
    await prisma.user.update({
      where: { id: userId },
      data: { isVerified: !currentStatus },
    });
    redirect('/admin');
  }

  async function runXmlSyncNow(formData: FormData) {
    'use server';
    const feedId = formData.get('feedId') as string;
    try {
      await syncXmlFeed(feedId);
    } catch (err) {
      console.error('Manual admin XML sync error:', err);
    }
    redirect('/admin');
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A192F] px-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
          <div className="text-center">
            <span className="text-3xl text-[#C5A059]">⚓</span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#0A192F]">Yachtoza Admin</h1>
            <p className="mt-1 text-xs text-slate-500">Restricted Access — Marketplace Control</p>
          </div>
          <form action={loginAction} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-500">
                Admin Password
              </label>
              <input
                type="password"
                name="password"
                required
                placeholder="Enter ADMIN_PASSWORD"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-[#0A192F] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#C5A059] py-3 text-sm font-extrabold text-[#0A192F] transition hover:bg-[#b59049]"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }
  const [totalYachts, totalBrokers, leads, brokers, xmlFeeds] = await Promise.all([
    prisma.yacht.count({ where: { status: 'ACTIVE' } }),
    prisma.user.count(),
    prisma.lead.findMany({
      include: {
        yacht: {
          select: {
            title: true,
            slug: true,
            user: { select: { companyName: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.user.findMany({
      include: { _count: { select: { yachts: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.xmlFeed.findMany({
      include: { user: { select: { companyName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ÜST BAR */}
      <header className="bg-[#0A192F] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl text-[#C5A059]">⚓</span>
            <span className="font-bold tracking-wider">YACHTOZA ADMIN</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xs font-semibold text-slate-300 hover:text-white">
              View Live Site →
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {/* ÖZET İSTATİSTİKLER */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-400">Active Yachts</p>
            <p className="mt-2 text-3xl font-extrabold text-[#0A192F]">{totalYachts}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-400">Registered Brokers / Owners</p>
            <p className="mt-2 text-3xl font-extrabold text-[#0A192F]">{totalBrokers}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase text-slate-400">Total Customer Leads</p>
            <p className="mt-2 text-3xl font-extrabold text-[#C5A059]">{leads.length}</p>
          </div>
        </div>

        {/* 1. GELEN MÜŞTERİ TALEPLERİ */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-lg font-bold text-[#0A192F]">Recent Buyer &amp; Charter Inquiries (Leads)</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Yacht</th>
                  <th className="px-6 py-3">Customer Contact</th>
                  <th className="px-6 py-3">Message / Dates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                      No inquiries received yet.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500">
                        {new Date(lead.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            lead.inquiryType === 'CHARTER'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {lead.inquiryType}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#0A192F]">
                        <Link href={`/yacht/${lead.yacht.slug}`} className="hover:underline">
                          {lead.yacht.title}
                        </Link>
                        <span className="block text-xs font-normal text-slate-400">
                          Broker: {lead.yacht.user?.companyName || lead.yacht.user?.email}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-800">{lead.senderName}</p>
                        <p className="text-xs text-slate-500">{lead.senderEmail}</p>
                        {lead.senderPhone && <p className="text-xs text-emerald-700">{lead.senderPhone}</p>}
                      </td>
                      <td className="max-w-xs px-6 py-4 text-xs text-slate-600">
                        {lead.charterDates && (
                          <span className="mb-1 block font-bold text-[#0A192F]">
                            Dates: {lead.charterDates}
                          </span>
                        )}
                        <p className="line-clamp-2">{lead.message}</p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        {/* 2. BROKER ONAY LİSTESİ */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-lg font-bold text-[#0A192F]">Brokers &amp; Yacht Owners</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Company / Contact</th>
                  <th className="px-6 py-3">Country</th>
                  <th className="px-6 py-3">Yachts</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {brokers.map((b) => (
                  <tr key={b.id}>
                    <td className="px-6 py-4">
                      <p className="font-bold text-[#0A192F]">{b.companyName || b.contactName}</p>
                      <p className="text-xs text-slate-500">
                        {b.email} {b.whatsappPhone ? `• ${b.whatsappPhone}` : ''}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs">{b.country || '-'}</td>
                    <td className="px-6 py-4 font-bold">{b._count.yachts}</td>
                    <td className="px-6 py-4">
                      {b.isVerified ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          ✓ Verified
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <form action={toggleVerifyBroker}>
                        <input type="hidden" name="userId" value={b.id} />
                        <input type="hidden" name="currentStatus" value={String(b.isVerified)} />
                        <button
                          type="submit"
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                        >
                          {b.isVerified ? 'Revoke' : 'Approve & Verify'}
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. XML FEED YÖNETİMİ */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-lg font-bold text-[#0A192F]">Connected XML Feeds</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Broker</th>
                  <th className="px-6 py-3">Feed URL</th>
                  <th className="px-6 py-3">Last Synced</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {xmlFeeds.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-6 text-center text-slate-400">
                      No XML feeds connected yet.
                    </td>
                  </tr>
                ) : (
                  xmlFeeds.map((feed) => (
                    <tr key={feed.id}>
                      <td className="px-6 py-4 font-semibold">
                        {feed.user.companyName || feed.user.email}
                      </td>
                      <td className="max-w-xs truncate px-6 py-4 text-xs text-blue-600">
                        {feed.feedUrl}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {feed.lastSyncedAt
                          ? new Date(feed.lastSyncedAt).toLocaleString('en-GB')
                          : 'Never'}
                      </td>
                      <td className="px-6 py-4">
                        <form action={runXmlSyncNow}>
                          <input type="hidden" name="feedId" value={feed.id} />
                          <button
                            type="submit"
                            className="rounded-lg bg-[#0A192F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#132c52]"
                          >
                            Sync Now
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
