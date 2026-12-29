import { NextResponse } from 'next/server';
import { PrismaClient, UserRole } from '@prisma/client';
import { syncXmlFeed } from '@/lib/xml-sync';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      role,
      companyName,
      contactName,
      email,
      whatsappPhone,
      country,
      feedUrl,
      feedFormat,
    } = body;

    if (!contactName || !email || !country) {
      return NextResponse.json(
        { error: 'Contact name, email, and country are required.' },
        { status: 400 }
      );
    }

    // 1. Broker veya Tekne Sahibini Oluştur / Güncelle
    const user = await prisma.user.upsert({
      where: { email: email.trim().toLowerCase() },
      update: {
        role: (role as UserRole) || UserRole.BROKER,
        companyName: companyName || null,
        contactName,
        whatsappPhone: whatsappPhone || null,
        country,
      },
      create: {
        role: (role as UserRole) || UserRole.BROKER,
        companyName: companyName || null,
        contactName,
        email: email.trim().toLowerCase(),
        whatsappPhone: whatsappPhone || null,
        country,
        isVerified: false, // Admin onayından sonra true yapılır
      },
    });

    let syncResult = null;

    // 2. XML Feed URL Girildiyse Kaydet ve İlk Senkronizasyonu Başlat
    if (feedUrl && feedUrl.trim() !== '') {
      const cleanUrl = feedUrl.trim();

      let feed = await prisma.xmlFeed.findFirst({
        where: { userId: user.id, feedUrl: cleanUrl },
      });

      if (!feed) {
        feed = await prisma.xmlFeed.create({
          data: {
            userId: user.id,
            feedUrl: cleanUrl,
            feedFormat: feedFormat || 'custom',
            isActive: true,
          },
        });
      }

      try {
        syncResult = await syncXmlFeed(feed.id);
      } catch (syncErr: any) {
        // XML linki özel etiket gerektiriyorsa kayıt yine de alınır, admin inceler
        syncResult = {
          status: 'queued_for_mapping',
          message: syncErr.message,
        };
      }
    }

    return NextResponse.json({
      success: true,
      userId: user.id,
      syncResult,
    });
  } catch (error) {
    console.error('Broker XML registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register broker feed.' },
      { status: 500 }
    );
  }
}
