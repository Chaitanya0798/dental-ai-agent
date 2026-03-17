import { NextResponse } from 'next/server';
import { db, notify } from '@/lib';
import { UpdateAppointmentInput } from '@/lib/types';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apt = await db.getAppointmentById(id);
  if (!apt) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(apt);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json() as UpdateAppointmentInput;
  const updated = await db.updateAppointment(id, body);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Fire cancellation notification if status changed to cancelled
  if (body.status === 'cancelled') {
    await notify.sendCancellation(updated).catch(console.error);
  }

  return NextResponse.json(updated);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const apt = await db.getAppointmentById(id);
  if (apt) await notify.sendCancellation(apt).catch(console.error);
  const ok = await db.deleteAppointment(id);
  if (!ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ success: true });
}
