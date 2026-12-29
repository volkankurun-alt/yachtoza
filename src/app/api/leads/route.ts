import { NextResponse } from 'next/server';
import { PrismaClient, InquiryType } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { yachtId, inquiryType, senderName, senderEmail, senderPhone, charterDates, message } = body;

    if (!yachtId || !senderName || !senderEmail || !message) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        yachtId,
        inquiryType: inquiryType === 'CHARTER' ? InquiryType.CHARTER : InquiryType.BUY,
        senderName,
        senderEmail,
        senderPhone: senderPhone || null,
        charterDates: charterDates || null,
        message,
      },
    });

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('Lead creation error:', error);
    return NextResponse.json({ error: 'Failed to submit inquiry.' }, { status: 500 });
  }
}
