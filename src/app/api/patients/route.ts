import { NextResponse } from 'next/server';
import { db } from '@/lib';

export async function GET() {
  const patients = await db.getPatients();
  return NextResponse.json(patients);
}
