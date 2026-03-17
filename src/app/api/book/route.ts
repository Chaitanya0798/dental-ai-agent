import { NextResponse } from 'next/server';
import { db, cal, notify } from '@/lib';
import { CreateAppointmentInput } from '@/lib/types';

export async function GET() {
  const startDate = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0];
  const slots = await cal.getAvailableSlots(startDate, endDate, 'dr-smith');
  return NextResponse.json(slots);
}

export async function POST(req: Request) {
  const body = await req.json();

  const input: CreateAppointmentInput = {
    patientName: body.patientName,
    patientEmail: body.patientEmail ?? '',
    patientPhone: body.patientPhone ?? '',
    date: body.date,
    time: body.time,
    time24: body.time24,
    slotId: body.slotId,
    service: body.service,
    serviceId: body.serviceId,
    urgency: body.urgency ?? 'routine',
    doctorId: body.doctorId ?? 'dr-smith',
    triageNotes: body.triageNotes ?? 'Booked via AI assistant.',
    bookedVia: body.bookedVia ?? 'ai-chat',
  };

  // Upsert patient
  let patientId: string | undefined;
  if (input.patientEmail) {
    const patient = await db.upsertPatient({
      name: input.patientName,
      email: input.patientEmail,
      phone: input.patientPhone,
    });
    patientId = patient.id;
  }

  // Create appointment
  const appointment = await db.createAppointment({
    ...input,
    patientId,
  });

  // Block the slot in the calendar
  if (input.slotId) {
    await cal.blockSlot(input.slotId).catch(console.error);
  }

  // Send confirmation notification
  if (input.patientEmail) {
    await notify.sendConfirmation(appointment).catch(console.error);
  }

  return NextResponse.json(appointment, { status: 201 });
}
