import { MetadataRoute } from 'next';
import { PrismaClient, YachtStatus } from '@prisma/client';

const prisma = new PrismaClient();

export const instant = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://yachtoza.com';

  // 1. Veritabanındaki tüm aktif yat ilanlarını çek
  const yachts = await prisma.yacht.findMany({
    where: { status: YachtStatus.ACTIVE },
    select: {
      slug: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: 'desc' },
  });

  const yachtEntries: MetadataRoute.Sitemap = yachts.map((yacht) => ({
    url: `${baseUrl}/yacht/${yacht.slug}`,
    lastModified: yacht.updatedAt,
    changeFrequency: 'daily',
    priority: 0.8,
  }));

  // 2. Statik ve Programatik SEO Giriş Sayfaları
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/broker/xml-sync`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/?type=SALE`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?type=CHARTER`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/?yachtType=CATAMARAN`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/?yachtType=GULET`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  return [...staticEntries, ...yachtEntries];
}
