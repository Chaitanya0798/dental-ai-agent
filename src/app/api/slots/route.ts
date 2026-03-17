import { NextResponse } from 'next/server';
import { cal } from '@/lib';
import { WORKING_HOURS } from '@/lib/config';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const doctorId = searchParams.get('doctorId') ?? 'dr-smith';
  const days = Math.min(parseInt(searchParams.get('days') ?? '7'), WORKING_HOURS.maxAdvanceBookingDays);

  const startDate = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + days * 86400000).toISOString().split('T')[0];

  const slots = await cal.getAvailableSlots(startDate, endDate, doctorId);
  return NextResponse.json(slots);
}
