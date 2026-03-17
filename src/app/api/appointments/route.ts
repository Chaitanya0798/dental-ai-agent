import { NextResponse } from 'next/server';
import { db } from '@/lib';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filters = {
    date: searchParams.get('date') ?? undefined,
    doctorId: searchParams.get('doctorId') ?? undefined,
    status: searchParams.get('status') as never ?? undefined,
    urgency: searchParams.get('urgency') as never ?? undefined,
  };
  const appointments = await db.getAppointments(filters);
  return NextResponse.json(appointments);
}
