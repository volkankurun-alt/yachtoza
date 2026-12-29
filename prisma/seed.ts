import { PrismaClient, UserRole, ListingType, YachtType, YachtStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Yachtoza database...');

  // 1. Örnek Broker & Charter Acenteleri Oluştur
  const broker1 = await prisma.user.upsert({
    where: { email: 'sales@aegeanyachting-demo.com' },
    update: {},
    create: {
      role: UserRole.BROKER,
      companyName: 'Aegean Blue Yachting',
      contactName: 'Alexandros Papadopoulos',
      email: 'sales@aegeanyachting-demo.com',
      whatsappPhone: '+306900000000',
      country: 'Greece',
      isVerified: true,
    },
  });

  const broker2 = await prisma.user.upsert({
    where: { email: 'charter@turkishriviera-demo.com' },
    update: {},
    create: {
      role: UserRole.CHARTER_AGENCY,
      companyName: 'Turquoise Coast Charters',
      contactName: 'Kerem Yılmaz',
      email: 'charter@turkishriviera-demo.com',
      whatsappPhone: '+905320000000',
      country: 'Turkey',
      isVerified: true,
    },
  });

  // 2. 6 Adet Gerçekçi Yat İlanı (Satılık, Kiralık ve Videolu)
  const sampleYachts = [
    {
      userId: broker1.id,
      externalId: 'DEMO-001',
      slug: '2023-lagoon-46-catamaran-for-sale-greece-001',
      title: '2023 Lagoon 46 Owner Version',
      listingType: ListingType.SALE,
      yachtType: YachtType.CATAMARAN,
      make: 'Lagoon',
      model: '46',
      year: 2023,
      lengthM: 13.99,
      beamM: 7.96,
      cabins: 3,
      guests: 6,
      country: 'Greece',
      region: 'Cyclades',
      marinaPort: 'Alimos Marina, Athens',
      currency: 'EUR',
      salePrice: 685000,
      charterPriceWeekly: null,
      description:
        'Immaculate 3-cabin Owner Version Lagoon 46 located in Athens. Equipped with upgraded Yanmar 57HP engines, generator, full air conditioning, watermaker, and complete Raymarine navigation suite. Never chartered, VAT not paid.',
      videoUrl: 'https://youtube.com',
      images: [
        'https://unsplash.com',
        'https://unsplash.com',
      ],
    },
    {
      userId: broker2.id,
      externalId: 'DEMO-002',
      slug: '2022-custom-luxury-gulet-charter-bodrum-turkey-002',
      title: '2022 Custom 28m Luxury Gulet',
      listingType: ListingType.CHARTER,
      yachtType: YachtType.GULET,
      make: 'Custom Bodrum',
      model: '28m Ketch Gulet',
      year: 2022,
      lengthM: 28.0,
      beamM: 7.2,
      cabins: 5,
      guests: 10,
      crew: 4,
      country: 'Turkey',
      region: 'Turkish Riviera',
      marinaPort: 'Yalıkavak Marina, Bodrum',
      currency: 'EUR',
      salePrice: null,
      charterPriceWeekly: 24500,
      description:
        'Experience the Turkish Riviera and Greek Dodecanese islands aboard this handcrafted 28-meter luxury gulet. Features 5 en-suite staterooms, expansive sun deck, jacuzzi, jet ski, and an experienced 4-person crew.',
      videoUrl: 'https://youtube.com',
      images: [
        'https://unsplash.com',
        'https://unsplash.com',
      ],
    },
    {
      userId: broker1.id,
      externalId: 'DEMO-003',
      slug: '2021-azimut-60-flybridge-motor-yacht-italy-003',
      title: '2021 Azimut 60 Flybridge',
      listingType: ListingType.BOTH,
      yachtType: YachtType.MOTOR_YACHT,
      make: 'Azimut',
      model: '60 Fly',
      year: 2021,
      lengthM: 18.25,
      beamM: 5.05,
      cabins: 3,
      guests: 6,
      crew: 2,
      country: 'Italy',
      region: 'Amalfi Coast',
      marinaPort: 'Marina di Stabia, Naples',
      currency: 'EUR',
      salePrice: 1490000,
      charterPriceWeekly: 29000,
      description:
        'Stunning Azimut 60 Flybridge available for both private purchase and luxury Amalfi Coast charters. Seakeeper gyro stabilizer, hydraulic swim platform, and contemporary Italian interior.',
      videoUrl: null,
      images: [
        'https://unsplash.com',
      ],
    },
    {
      userId: broker1.id,
      externalId: 'DEMO-004',
      slug: '2020-beneteau-oceanis-46-1-sailing-yacht-croatia-004',
      title: '2020 Beneteau Oceanis 46.1',
      listingType: ListingType.SALE,
      yachtType: YachtType.SAILING_YACHT,
      make: 'Beneteau',
      model: 'Oceanis 46.1',
      year: 2020,
      lengthM: 14.6,
      beamM: 4.5,
      cabins: 4,
      guests: 8,
      country: 'Croatia',
      region: 'Dalmatian Coast',
      marinaPort: 'ACI Marina Split',
      currency: 'EUR',
      salePrice: 315000,
      charterPriceWeekly: null,
      description:
        'Well-maintained 4-cabin Beneteau Oceanis 46.1 in Split, Croatia. Furling mainsail, bow thruster, solar panels, and teak cockpit. Ideal for Mediterranean bluewater cruising.',
      videoUrl: null,
      images: [
        'https://unsplash.com',
      ],
    },
    {
      userId: broker2.id,
      externalId: 'DEMO-005',
      slug: '2024-sunseeker-76-yacht-charter-spain-ibiza-005',
      title: '2024 Sunseeker 76 Yacht',
      listingType: ListingType.CHARTER,
      yachtType: YachtType.MOTOR_YACHT,
      make: 'Sunseeker',
      model: '76 Yacht',
      year: 2024,
      lengthM: 23.6,
      beamM: 5.95,
      cabins: 4,
      guests: 8,
      crew: 3,
      country: 'Spain',
      region: 'Balearic Islands',
      marinaPort: 'Marina Ibiza',
      currency: 'EUR',
      salePrice: null,
      charterPriceWeekly: 52000,
      description:
        'Brand new 2024 Sunseeker 76 Yacht based in Ibiza. Features zero-speed fin stabilizers, beach club with drop-down balcony, Williams jet tender, and Seabobs.',
      videoUrl: 'https://youtube.com',
      images: [
        'https://unsplash.com',
      ],
    },
    {
      userId: broker1.id,
      externalId: 'DEMO-006',
      slug: '2019-sanlorenzo-sl96-superyacht-for-sale-france-006',
      title: '2019 Sanlorenzo SL96 Superyacht',
      listingType: ListingType.SALE,
      yachtType: YachtType.SUPERYACHT,
      make: 'Sanlorenzo',
      model: 'SL96',
      year: 2019,
      lengthM: 29.1,
      beamM: 6.75,
      cabins: 4,
      guests: 8,
      crew: 4,
      country: 'France',
      region: 'French Riviera',
      marinaPort: 'Port Vauban, Antibes',
      currency: 'EUR',
      salePrice: 5450000,
      charterPriceWeekly: null,
      description:
        'Timeless Sanlorenzo SL96 planing superyacht berthed in Antibes. Twin MTU 2216HP engines, low engine hours, main deck master suite, and bespoke Minotti furnishings.',
      videoUrl: 'https://youtube.com',
      images: [
        'https://unsplash.com',
      ],
    },
  ];

  for (const item of sampleYachts) {
    const { images, ...yachtData } = item;

    const createdYacht = await prisma.yacht.upsert({
      where: { slug: yachtData.slug },
      update: { ...yachtData, status: YachtStatus.ACTIVE },
      create: { ...yachtData, status: YachtStatus.ACTIVE },
    });

    await prisma.yachtImage.deleteMany({ where: { yachtId: createdYacht.id } });
    await prisma.yachtImage.createMany({
      data: images.map((url, idx) => ({
        yachtId: createdYacht.id,
        imageUrl: url,
        sortOrder: idx,
      })),
    });
  }

  console.log('Successfully seeded 6 luxury yachts!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
