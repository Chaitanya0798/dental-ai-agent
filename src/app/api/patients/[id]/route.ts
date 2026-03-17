import { NextResponse } from 'next/server';
import { db } from '@/lib';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const [patient, appointments] = await Promise.all([
    db.getPatientById(id),
    db.getPatientAppointments(id),
  ]);
  if (!patient) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ patient, appointments });
}
