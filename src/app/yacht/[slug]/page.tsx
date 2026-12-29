import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import InquiryForm from '@/components/InquiryForm';
import Logo from '@/components/Logo';
import type { Metadata } from 'next';



export const instant = false;


const prisma = new PrismaClient();

interface YachtDetailProps {
  params: Promise<{ slug: string }>;
}

// YouTube linkini otomatik Embed URL formatına çevirir
function getEmbedVideoUrl(url: string | null): string | null {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return `https://youtube.com{ytMatch[1]}`;
  }
  return url;
}

export async function generateMetadata({ params }: YachtDetailProps): Promise<Metadata> {
  const { slug } = await params;

  const yacht = await prisma.yacht.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  });

  if (!yacht) {
    return {
      title: 'Yacht Not Found',
    };
  }

  const actionLabel =
    yacht.listingType === 'CHARTER'
      ? 'for Charter'
      : yacht.listingType === 'BOTH'
      ? 'for Sale & Charter'
      : 'for Sale';

  const pageTitle = `${yacht.title} ${actionLabel} in ${yacht.country}`;
  const lengthFt = Math.round(Number(yacht.lengthM) * 3.28084);
  const seoDescription = `${yacht.title} (${Number(yacht.lengthM)}m / ${lengthFt}ft, ${yacht.cabins} cabins) ${actionLabel.toLowerCase()} in ${yacht.marinaPort ? `${yacht.marinaPort}, ` : ''}${yacht.country}. ${yacht.description.slice(0, 130)}...`;
  const ogImage =
    yacht.images[0]?.imageUrl ||
    'https://unsplash.com';

  return {
    title: pageTitle,
    description: seoDescription,
    alternates: {
      canonical: `https://yachtoza.com{yacht.slug}`,
    },
    openGraph: {
      title: `${pageTitle} | Yachtoza`,
      description: seoDescription,
      url: `https://yachtoza.com{yacht.slug}`,
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: yacht.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${pageTitle} | Yachtoza`,
      description: seoDescription,
      images: [ogImage],
    },
  };
}


export default async function YachtDetailPage({ params }: YachtDetailProps) {
  const { slug } = await params;

  const yacht = await prisma.yacht.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      user: true,
    },
  });

  if (!yacht) notFound();

  const formatPrice = (amount: any, currency: string) => {
    if (!amount) return null;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'EUR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  const salePriceFormatted = formatPrice(yacht.salePrice, yacht.currency);
  const charterPriceFormatted = formatPrice(yacht.charterPriceWeekly, yacht.currency);
  const lengthFt = Math.round(Number(yacht.lengthM) * 3.28084);
  const embedVideo = getEmbedVideoUrl(yacht.videoUrl);
  const mainImage =
    yacht.images[0]?.imageUrl ||
    'https://unsplash.com';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">

              <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: yacht.title,
            description: yacht.description.slice(0, 300),
            brand: { '@type': 'Brand', name: yacht.make },
            image: mainImage,
            offers: {
              '@type': 'Offer',
              priceCurrency: yacht.currency,
              price: Number(yacht.salePrice || yacht.charterPriceWeekly || 0),
              availability: 'https://schema.org',
              url: `https://yachtoza.com{yacht.slug}`,
            },
          }),
        }}
      />

      {/* ÜST MENÜ */}
      <header className="border-b border-slate-200 bg-[#0A192F] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <Logo />

          <Link href="/" className="text-xs font-semibold text-slate-300 hover:text-white">
            ← Back to All Yachts
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* BAŞLIK VE FİYAT ÜST BARI */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C5A059]">
              <span>{yacht.yachtType.replace('_', ' ')}</span>
              <span>•</span>
              <span>
                {yacht.marinaPort ? `${yacht.marinaPort}, ` : ''}
                {yacht.country}
              </span>
            </div>
            <h1 className="mt-1 text-3xl font-extrabold text-[#0A192F] sm:text-4xl">
              {yacht.title}
            </h1>
          </div>

          <div className="text-left md:text-right">
            {salePriceFormatted && (
              <div>
                <span className="text-xs font-semibold uppercase text-slate-400">Asking Price</span>
                <p className="text-3xl font-extrabold text-[#0A192F]">{salePriceFormatted}</p>
              </div>
            )}
            {charterPriceFormatted && (
              <div className={salePriceFormatted ? 'mt-1' : ''}>
                <span className="text-xs font-semibold uppercase text-slate-400">Charter Rate</span>
                <p className="text-2xl font-extrabold text-[#C5A059]">
                  {charterPriceFormatted} <span className="text-sm font-normal text-slate-500">/ week</span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ANA İÇERİK VE SAĞ İLETİŞİM SÜTUNU */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* SOL 2 SÜTUN: GALERİ, VİDEO VE ÖZELLİKLER */}
          <div className="space-y-8 lg:col-span-2">
            {/* Ana Fotoğraf ve Küçük Resimler */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src={mainImage}
                alt={yacht.title}
                className="h-[380px] w-full object-cover sm:h-[460px]"
              />
              {yacht.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2 p-3 sm:grid-cols-6">
                  {yacht.images.slice(1, 7).map((img) => (
                    <img
                      key={img.id}
                      src={img.imageUrl}
                      alt={yacht.title}
                      className="h-20 w-full rounded-lg object-cover"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Teknik Özellikler Kartı */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-bold text-[#0A192F]">Specifications</h2>
              <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Builder / Make</span>
                  <span className="font-bold text-slate-800">{yacht.make}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Model</span>
                  <span className="font-bold text-slate-800">{yacht.model || '-'}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Year Built</span>
                  <span className="font-bold text-slate-800">{yacht.year}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Length Overall</span>
                  <span className="font-bold text-slate-800">
                    {Number(yacht.lengthM)} m ({lengthFt} ft)
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Cabins</span>
                  <span className="font-bold text-slate-800">{yacht.cabins}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <span className="block text-xs text-slate-400">Max Guests</span>
                  <span className="font-bold text-slate-800">{yacht.guests || '-'}</span>
                </div>
              </div>
            </div>

            {/* Açıklama */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-xl font-bold text-[#0A192F]">Overview & Description</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {yacht.description}
              </p>
            </div>

            {/* Video Oynatıcı (Varsa Gösterilir) */}
            {embedVideo && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-bold text-[#0A192F]">Yacht Video Tour</h2>
                <div className="aspect-video w-full overflow-hidden rounded-xl bg-slate-900">
                  <iframe
                    src={embedVideo}
                    title={`${yacht.title} Video`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            )}
          </div>

          {/* SAĞ SÜTUN: SABİT İLETİŞİM & WHATSAPP FORMU */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <InquiryForm
                yachtId={yacht.id}
                yachtTitle={yacht.title}
                listingType={yacht.listingType}
                brokerName={yacht.user?.companyName || yacht.user?.contactName || 'Verified Broker'}
                whatsappPhone={yacht.user?.whatsappPhone}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
