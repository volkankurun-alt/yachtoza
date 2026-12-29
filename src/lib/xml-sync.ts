import { XMLParser } from 'fast-xml-parser';
import { PrismaClient, ListingType, YachtType, YachtStatus } from '@prisma/client';

const prisma = new PrismaClient();

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
});

// URL dostu SEO slug üretici
function createSlug(title: string, country: string, externalId: string): string {
  const base = `${title}-${country}-${externalId}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return base;
}

// Değerleri farklı etiket alternatiflerinden güvenli okuma
function extractField(item: any, mappingKey: string | undefined, fallbacks: string[]): any {
  if (mappingKey && item[mappingKey] !== undefined) return item[mappingKey];
  for (const key of fallbacks) {
    if (item[key] !== undefined && item[key] !== null && item[key] !== '') {
      return item[key];
    }
  }
  return null;
}

// Feet -> Metre dönüşümü ve sayı temizleme
function parseLengthToMeters(rawLength: any, unitHint?: string): number {
  if (!rawLength) return 10.0;
  const str = String(rawLength).toLowerCase();
  const num = parseFloat(str.replace(/[^0-9.]/g, ''));
  if (isNaN(num)) return 10.0;

  // Eğer ft / feet ibaresi varsa veya değer 85'ten büyükse (veya birim ft ise) metreye çevir
  if (str.includes('ft') || str.includes('feet') || unitHint === 'ft') {
    return Number((num * 0.3048).toFixed(2));
  }
  return Number(num.toFixed(2));
}

function parsePrice(rawPrice: any): number | null {
  if (!rawPrice) return null;
  const num = parseFloat(String(rawPrice).replace(/[^0-9.]/g, ''));
  return isNaN(num) || num <= 0 ? null : num;
}

function mapYachtType(rawType: any): YachtType {
  const t = String(rawType || '').toLowerCase();
  if (t.includes('catamaran')) return YachtType.CATAMARAN;
  if (t.includes('sail')) return YachtType.SAILING_YACHT;
  if (t.includes('gulet')) return YachtType.GULET;
  if (t.includes('super') || t.includes('mega')) return YachtType.SUPERYACHT;
  return YachtType.MOTOR_YACHT;
}

export async function syncXmlFeed(feedId: string) {
  const feed = await prisma.xmlFeed.findUnique({
    where: { id: feedId },
    include: { user: true },
  });

  if (!feed || !feed.isActive) return { status: 'skipped' };

  const response = await fetch(feed.feedUrl, { cache: 'no-store' });
  if (!response.ok) throw new Error(`XML çekilemedi: ${response.statusText}`);

  const xmlText = await response.text();
  const parsed = parser.parse(xmlText);
  const mapping = (feed.fieldMapping as Record<string, string>) || {};

  // Farklı XML kök yapılarını yakala (<Yachts><Yacht>, <Boats><Boat>, <Listings><Listing>)
  const root = parsed.Yachts || parsed.Boats || parsed.Listings || parsed.rss?.channel || parsed;
  let items = root.Yacht || root.Boat || root.Listing || root.item || [];
  if (!Array.isArray(items)) items = [items];

  const activeExternalIds: string[] = [];
  let syncedCount = 0;

  for (const item of items) {
    const externalId = String(
      extractField(item, mapping.externalId, ['ID', 'Id', 'BoatID', 'YachtID', '@_id']) || ''
    );
    if (!externalId) continue;

    activeExternalIds.push(externalId);

    const make = String(extractField(item, mapping.make, ['Make', 'Builder', 'Manufacturer']) || 'Unknown');
    const model = String(extractField(item, mapping.model, ['Model', 'ModelName']) || '');
    const year = parseInt(String(extractField(item, mapping.year, ['Year', 'ModelYear', 'BuiltYear']) || '2020'), 10);
    const title = String(
      extractField(item, mapping.title, ['Title', 'BoatName', 'Name']) || `${year} ${make} ${model}`.trim()
    );

    const country = String(extractField(item, mapping.country, ['Country', 'LocationCountry']) || 'Mediterranean');
    const region = extractField(item, mapping.region, ['Region', 'State', 'Area']);
    const marinaPort = extractField(item, mapping.marinaPort, ['City', 'Port', 'Marina', 'Location']);

    const rawLength = extractField(item, mapping.lengthM, ['LengthMeters', 'LOA', 'Length', 'LengthOverall']);
    const lengthM = parseLengthToMeters(rawLength, mapping.lengthUnit);

    const cabins = parseInt(String(extractField(item, mapping.cabins, ['Cabins', 'CabinsCount', 'Staterooms']) || '2'), 10);
    const guests = parseInt(String(extractField(item, mapping.guests, ['Guests', 'MaxGuests', 'Berths']) || '0'), 10) || null;

    const currency = String(extractField(item, mapping.currency, ['Currency', 'PriceCurrency']) || 'EUR').toUpperCase().slice(0, 3);
    const salePrice = parsePrice(extractField(item, mapping.salePrice, ['SalePrice', 'Price', 'AskingPrice']));
    const charterPriceWeekly = parsePrice(extractField(item, mapping.charterPriceWeekly, ['CharterPrice', 'WeeklyPrice', 'CharterRateWeekly']));

    // Satılık mı Kiralık mı otomatik belirle
    let listingType: ListingType = ListingType.SALE;
    if (salePrice && charterPriceWeekly) listingType = ListingType.BOTH;
    else if (charterPriceWeekly && !salePrice) listingType = ListingType.CHARTER;

    const yachtType = mapYachtType(extractField(item, mapping.yachtType, ['Type', 'Category', 'BoatType', 'HullType']));
    const description = String(extractField(item, mapping.description, ['Description', 'Remarks', 'Overview']) || title);

    // Video ve 360 Sanal Tur linkleri
    const videoUrl = extractField(item, mapping.videoUrl, ['VideoUrl', 'Video', 'YouTubeUrl', 'MediaVideo']);
    const virtualTourUrl = extractField(item, mapping.virtualTourUrl, ['VirtualTour', 'MatterportUrl', 'Tour360']);

    // Fotoğrafları çek (<Images><Image> veya <Photos><Photo>)
    const rawImagesObj = extractField(item, mapping.images, ['Images', 'Photos', 'Media', 'Gallery']);
    let imageUrls: string[] = [];
    if (rawImagesObj) {
      const imgList = rawImagesObj.Image || rawImagesObj.Photo || rawImagesObj.Url || rawImagesObj;
      if (Array.isArray(imgList)) {
        imageUrls = imgList.map((img: any) => (typeof img === 'string' ? img : img['#text'] || img.Url || img['@_url'])).filter(Boolean);
      } else if (typeof imgList === 'string') {
        imageUrls = [imgList];
      }
    }

    const slug = createSlug(title, country, externalId);

    // Veritabanına Upsert (Varsa güncelle, yoksa ekle)
    const upsertedYacht = await prisma.yacht.upsert({
      where: {
        userId_externalId: {
          userId: feed.userId,
          externalId,
        },
      },
      update: {
        title,
        listingType,
        yachtType,
        make,
        model,
        year,
        lengthM,
        cabins,
        guests,
        country,
        region: region ? String(region) : null,
        marinaPort: marinaPort ? String(marinaPort) : null,
        currency,
        salePrice,
        charterPriceWeekly,
        description,
        videoUrl: videoUrl ? String(videoUrl) : null,
        virtualTourUrl: virtualTourUrl ? String(virtualTourUrl) : null,
        status: YachtStatus.ACTIVE,
      },
      create: {
        userId: feed.userId,
        externalId,
        slug,
        title,
        listingType,
        yachtType,
        make,
        model,
        year,
        lengthM,
        cabins,
        guests,
        country,
        region: region ? String(region) : null,
        marinaPort: marinaPort ? String(marinaPort) : null,
        currency,
        salePrice,
        charterPriceWeekly,
        description,
        videoUrl: videoUrl ? String(videoUrl) : null,
        virtualTourUrl: virtualTourUrl ? String(virtualTourUrl) : null,
        status: YachtStatus.ACTIVE,
      },
    });

    // Fotoğrafları güncelle (Eskileri temizleyip güncel sırayla ekle)
    if (imageUrls.length > 0) {
      await prisma.yachtImage.deleteMany({ where: { yachtId: upsertedYacht.id } });
      await prisma.yachtImage.createMany({
        data: imageUrls.slice(0, 30).map((url, index) => ({
          yachtId: upsertedYacht.id,
          imageUrl: url,
          sortOrder: index,
        })),
      });
    }

    syncedCount++;
  }

  // XML'den çıkarılan (satılmış) ilanları otomatik arşivle
  if (activeExternalIds.length > 0) {
    await prisma.yacht.updateMany({
      where: {
        userId: feed.userId,
        externalId: { notIn: activeExternalIds, not: null },
        status: YachtStatus.ACTIVE,
      },
      data: { status: YachtStatus.ARCHIVED },
    });
  }

  await prisma.xmlFeed.update({
    where: { id: feed.id },
    data: { lastSyncedAt: new Date() },
  });

  return { status: 'success', syncedCount };
}
