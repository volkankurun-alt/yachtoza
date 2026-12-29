import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { syncXmlFeed } from '@/lib/xml-sync';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const activeFeeds = await prisma.xmlFeed.findMany({
    where: { isActive: true },
  });

  const results = [];
  for (const feed of activeFeeds) {
    try {
      const res = await syncXmlFeed(feed.id);
      results.push({ feedId: feed.id, ...res });
    } catch (error: any) {
      results.push({ feedId: feed.id, status: 'error', message: error.message });
    }
  }

  return NextResponse.json({ timestamp: new Date().toISOString(), results });
}
