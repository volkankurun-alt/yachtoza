import Link from 'next/link';
import { PrismaClient, ListingType, YachtType, YachtStatus } from '@prisma/client';
import Logo from '@/components/Logo';
import { CurrencySwitcher, PriceDisplay, MaxBudgetLabel } from '@/components/CurrencyProvider';

export const instant = false;
const prisma = new PrismaClient();

interface HomeProps {
  searchParams: Promise<{ type?: string; yachtType?: string; country?: string; maxPrice?: string }>;
}

export default async function HomePage({ searchParams }: HomeProps) {
  const sp = await searchParams;
  const mode = sp.type === 'CHARTER' ? 'CHARTER' : 'SALE';

  const filter: any = {
    status: YachtStatus.ACTIVE,
    listingType:
      mode === 'CHARTER'
        ? { in: [ListingType.CHARTER, ListingType.BOTH] }
        : { in: [ListingType.SALE, ListingType.BOTH] },
  };

  if (sp.yachtType && sp.yachtType !== 'ALL') filter.yachtType = sp.yachtType as YachtType;

  if (sp.country?.trim()) {
    const q = sp.country.trim();
    filter.OR = [
      { country: { contains: q, mode: 'insensitive' } },
      { region: { contains: q, mode: 'insensitive' } },
      { marinaPort: { contains: q, mode: 'insensitive' } },
      { title: { contains: q, mode: 'insensitive' } },
    ];
  }

  if (sp.maxPrice && !isNaN(Number(sp.maxPrice))) {
    const limit = Number(sp.maxPrice);
    if (mode === 'CHARTER') filter.charterPriceWeekly = { lte: limit };
    else filter.salePrice = { lte: limit };
  }

  const boats = await prisma.yacht.findMany({
    where: filter,
    include: {
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
      user: { select: { companyName: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 24,
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#0A192F] text-white backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="shrink-0">
            <Logo />
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <Link href="/?type=SALE" className="hover:text-white">Yachts for Sale</Link>
            <Link href="/?type=CHARTER" className="hover:text-white">Yacht Charter</Link>
            <Link href="/?yachtType=CATAMARAN" className="hover:text-white">Catamarans</Link>
            <Link href="/?yachtType=GULET" className="hover:text-white">Gulets</Link>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <CurrencySwitcher />
            <Link
              href="/broker/xml-sync"
              className="whitespace-nowrap rounded-full border border-[#C5A059] px-2.5 py-1.5 text-[11px] font-semibold text-[#C5A059] transition hover:bg-[#C5A059] hover:text-[#0A192F] sm:px-4 sm:py-2 sm:text-xs"
            >
              <span className="sm:hidden">+ List Yacht</span>
              <span className="hidden sm:inline">+ List Your Yacht / XML</span>
            </Link>
          </div>
        </div>
      </header>


            <section className="relative overflow-hidden bg-[#0A192F] pb-20 pt-20 text-white">
        {/* Arka Plan Yat Videosu (Otomatik Döngü, Sessiz, Mobil Uyumlu) */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        >
          <source src="/hero-yacht.mp4" type="video/mp4" />
        </video>

        {/* Yazıların Net Okunması İçin Koyu Lacivert Gradient Katmanı */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A192F]/80 via-[#0A192F]/60 to-[#0A192F]" />
>
        <div className="relative z-10 mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#C5A059]">
            Global Yacht Marketplace
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            Buy or Charter Your Next <span className="text-[#C5A059]">Dream Yacht</span>
          </h1>
          <div className="mx-auto mt-10 max-w-4xl rounded-2xl bg-white p-4 text-left text-slate-900 shadow-2xl sm:p-6">
            <div className="mb-5 flex gap-2 border-b border-slate-100 pb-4">
              <Link
                href="/?type=SALE"
                className={`rounded-lg px-5 py-2 text-sm font-bold ${
                  mode === 'SALE' ? 'bg-[#0A192F] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Buy a Yacht
              </Link>
              <Link
                href="/?type=CHARTER"
                className={`rounded-lg px-5 py-2 text-sm font-bold ${
                  mode === 'CHARTER' ? 'bg-[#0A192F] text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                Charter a Yacht
              </Link>
            </div>
            <form method="GET" action="/" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="type" value={mode} />
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Yacht Type</label>
                <select
                  name="yachtType"
                  defaultValue={sp.yachtType || 'ALL'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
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
                  Destination / Region
                </label>
                <input
                  type="text"
                  name="country"
                  defaultValue={sp.country || ''}
                  placeholder="Caribbean, Greece, Bodrum..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <MaxBudgetLabel isCharter={mode === 'CHARTER'} />
                <input
                  type="number"
                  name="maxPrice"
                  defaultValue={sp.maxPrice || ''}
                  placeholder={mode === 'CHARTER' ? '25000' : '1500000'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#C5A059] px-6 py-2.5 text-sm font-bold text-[#0A192F] hover:bg-[#b59049]"
                >
                  Search Yachts
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
      <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#0A192F]">
              {mode === 'CHARTER' ? 'Featured Yachts for Charter' : 'Featured Yachts for Sale'}
            </h2>
            <p className="text-sm text-slate-500">Showing {boats.length} verified vessels worldwide</p>
          </div>
        </div>

        {boats.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-semibold text-slate-800">No yachts match your current filters.</p>
            <p className="mt-1 text-sm text-slate-500">Try clearing your filters or search another destination.</p>
            <Link
              href={`/?type=${mode}`}
              className="mt-5 inline-block rounded-xl bg-[#0A192F] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Reset Filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {boats.map((yacht) => {
              const coverImage = yacht.images[0]?.imageUrl || '/hero-yacht.jpg';
              const lengthFt = Math.round(Number(yacht.lengthM) * 3.28084);
              const numericAmount =
                mode === 'CHARTER'
                  ? yacht.charterPriceWeekly
                    ? Number(yacht.charterPriceWeekly)
                    : null
                  : yacht.salePrice
                  ? Number(yacht.salePrice)
                  : null;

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

                    <h3 className="mt-1.5 text-lg font-bold text-[#0A192F] transition group-hover:text-[#C5A059]">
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
                      <span className="text-lg font-extrabold text-[#0A192F]">
                        <PriceDisplay
                          amount={numericAmount}
                          sourceCurrency={yacht.currency}
                          suffix={mode === 'CHARTER' ? ' / week' : ''}
                        />
                      </span>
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

      <footer className="border-t border-slate-200 bg-[#0A192F] py-10 text-center text-slate-400">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-sm font-semibold text-white">
            YACHTOZA — Global Yacht Sales &amp; Charter Marketplace
          </p>
          <p className="mt-2 text-xs">
            © {new Date().getFullYear()} Yachtoza.com. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
