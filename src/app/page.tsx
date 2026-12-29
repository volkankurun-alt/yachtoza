import Link from 'next/link';
import { PrismaClient, ListingType, YachtType, YachtStatus } from '@prisma/client';
import Logo from '@/components/Logo';


export const instant = false;


const prisma = new PrismaClient();

interface HomePageProps {
  searchParams: Promise<{
    type?: string;
    yachtType?: string;
    country?: string;
    maxPrice?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const activeType = params.type === 'CHARTER' ? 'CHARTER' : 'SALE';

  const whereClause: any = {
    status: YachtStatus.ACTIVE,
    listingType:
      activeType === 'CHARTER'
        ? { in: [ListingType.CHARTER, ListingType.BOTH] }
        : { in: [ListingType.SALE, ListingType.BOTH] },
  };

  if (params.yachtType && params.yachtType !== 'ALL') {
    whereClause.yachtType = params.yachtType as YachtType;
  }

  if (params.country && params.country.trim() !== '') {
    whereClause.country = {
      contains: params.country.trim(),
      mode: 'insensitive',
    };
  }

  if (params.maxPrice && !isNaN(Number(params.maxPrice))) {
    const priceLimit = Number(params.maxPrice);
    if (activeType === 'CHARTER') {
      whereClause.charterPriceWeekly = { lte: priceLimit };
    } else {
      whereClause.salePrice = { lte: priceLimit };
    }
  }

  const yachts = await prisma.yacht.findMany({
    where: whereClause,
    include: {
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      user: { select: { companyName: true, isVerified: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 24,
  });

  const formatPrice = (amount: any, currency: string) => {
    if (!amount) return 'Price on Request';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'EUR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ÜST MENÜ */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#0A192F] text-white backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                   <Logo />


          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <Link href="/?type=SALE" className="transition hover:text-white">
              Yachts for Sale
            </Link>
            <Link href="/?type=CHARTER" className="transition hover:text-white">
              Yacht Charter
            </Link>
            <Link href="/?yachtType=CATAMARAN" className="transition hover:text-white">
              Catamarans
            </Link>
            <Link href="/?yachtType=GULET" className="transition hover:text-white">
              Gulets
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/broker/xml-sync"
              className="rounded-full border border-[#C5A059] px-4 py-2 text-xs font-semibold text-[#C5A059] transition hover:bg-[#C5A059] hover:text-[#0A192F]"
            >
              + List Your Yacht / XML
            </Link>
          </div>
        </div>
      </header>

            {/* HERO & ARAMA MOTORU */}
      <section className="relative overflow-hidden bg-[#0A192F] pb-20 pt-20 text-white">
        {/* Açık Deniz Yat Arka Plan Görseli */}
        <img
          src="https://unsplash.com"
          alt="Luxury Yacht on Open Sea"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
        />
        {/* Yazı Okunabilirliği İçin Koyu Lacivert Gradient Katmanı */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A192F]/85 via-[#0A192F]/70 to-[#0A192F]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A059] drop-shadow">
            Global Yacht Marketplace
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight drop-shadow-md sm:text-5xl lg:text-6xl">
            Buy or Charter Your Next <span className="text-[#C5A059]">Dream Yacht</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-200 drop-shadow sm:text-lg">
            Direct access to verified global yacht brokers, charter fleets, and private owners across the Mediterranean and worldwide.
          </p>

          <div className="mx-auto mt-10 max-w-4xl rounded-2xl bg-white p-4 text-left text-slate-900 shadow-2xl sm:p-6">
            <div className="mb-5 flex gap-2 border-b border-slate-100 pb-4">
              <Link
                href="/?type=SALE"
                className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                  activeType === 'SALE'
                    ? 'bg-[#0A192F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Buy a Yacht
              </Link>
              <Link
                href="/?type=CHARTER"
                className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                  activeType === 'CHARTER'
                    ? 'bg-[#0A192F] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Charter a Yacht
              </Link>
            </div>

            <form method="GET" action="/" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="type" value={activeType} />

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Yacht Type
                </label>
                <select
                  name="yachtType"
                  defaultValue={params.yachtType || 'ALL'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-[#0A192F] focus:outline-none"
                >
                  <option value="ALL">All Yacht Types</option>
                  <option value="MOTOR_YACHT">Motor Yacht</option>
                  <option value="CATAMARAN">Catamaran</option>
                  <option value="SAILING_YACHT">Sailing Yacht</option>
                  <option value="GULET">Gulet</option>
                  <option value="SUPERYACHT">Superyacht</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  Destination / Country
                </label>
                <input
                  type="text"
                  name="country"
                  defaultValue={params.country || ''}
                  placeholder="e.g. Greece, Turkey, Croatia..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-[#0A192F] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
                  {activeType === 'CHARTER' ? 'Max Weekly Budget (€)' : 'Max Price (€)'}
                </label>
                <input
                  type="number"
                  name="maxPrice"
                  defaultValue={params.maxPrice || ''}
                  placeholder={activeType === 'CHARTER' ? 'e.g. 25000' : 'e.g. 1500000'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium focus:border-[#0A192F] focus:outline-none"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#C5A059] px-6 py-2.5 text-sm font-bold text-[#0A192F] shadow-md transition hover:bg-[#b59049]"
                >
                  Search Yachts
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* İLAN VİTRİNİ */}
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#0A192F]">
              {activeType === 'CHARTER' ? 'Featured Yachts for Charter' : 'Featured Yachts for Sale'}
            </h2>
            <p className="text-sm text-slate-500">
              Showing {yachts.length} verified vessels worldwide
            </p>
          </div>
        </div>

        {yachts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold text-slate-800">No yachts match your current filters.</p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your filters or run your first XML feed import to populate listings.
            </p>
            <Link
              href={`/?type=${activeType}`}
              className="mt-5 inline-block rounded-xl bg-[#0A192F] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Reset Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {yachts.map((yacht) => {
              const coverImage =
                yacht.images[0]?.imageUrl ||
                'https://unsplash.com';
              const lengthFt = Math.round(Number(yacht.lengthM) * 3.28084);
              const displayPrice =
                activeType === 'CHARTER'
                  ? `${formatPrice(yacht.charterPriceWeekly, yacht.currency)} / week`
                  : formatPrice(yacht.salePrice, yacht.currency);

              return (
                <Link
                  key={yacht.id}
                  href={`/yacht/${yacht.slug}`}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-slate-200">
                    <img
                      src={coverImage}
                      alt={yacht.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#0A192F]/90 px-3 py-1 text-xs font-semibold text-white">
                      {yacht.yachtType.replace('_', ' ')}
                    </span>
                    {yacht.videoUrl && (
                      <span className="absolute right-3 top-3 rounded-full bg-[#C5A059] px-2.5 py-1 text-xs font-bold text-[#0A192F]">
                        ▶ Video
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                      <span>
                        {yacht.marinaPort ? `${yacht.marinaPort}, ` : ''}
                        {yacht.country}
                      </span>
                      <span>Built {yacht.year}</span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-bold text-[#0A192F] group-hover:text-[#C5A059] transition">
                      {yacht.title}
                    </h3>

                    <div className="mt-3 flex items-center gap-4 border-y border-slate-100 py-2.5 text-xs font-semibold text-slate-600">
                      <span>
                        {Number(yacht.lengthM)}m ({lengthFt}ft)
                      </span>
                      <span>•</span>
                      <span>{yacht.cabins} Cabins</span>
                      {yacht.guests && (
                        <>
                          <span>•</span>
                          <span>{yacht.guests} Guests</span>
                        </>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-[#0A192F]">{displayPrice}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {yacht.user?.companyName || 'Verified Broker'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* ALT BİLGİ (FOOTER) */}
      <footer className="border-t border-slate-200 bg-[#0A192F] py-10 text-center text-slate-400">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-sm font-semibold text-white">
            YACHTOZA — Global Yacht Sales & Charter Marketplace
          </p>
          <p className="mt-2 text-xs">
            © {new Date().getFullYear()} Yachtoza.com. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
