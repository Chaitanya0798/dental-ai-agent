import {
  Appointment,
  AppointmentFilters,
  AppointmentStatus,
  CreateAppointmentInput,
  Patient,
  TimeSlot,
  UrgencyLevel,
  UpdateAppointmentInput,
} from '../types';
import { ICalendarService, IDbService, INotificationService } from './interfaces';
import { DOCTORS, WORKING_HOURS, getDoctorById, getServiceById } from '../config';

// ─────────────────────────────────────────────────────────────────────────────
// MEMORY DATABASE ADAPTER
// Production-faithful in-memory implementation.
// Mirrors exactly what a Supabase adapter would expose.
// ─────────────────────────────────────────────────────────────────────────────

function today() { return new Date().toISOString().split('T')[0]; }
function daysFromNow(n: number) {
  return new Date(Date.now() + n * 86400000).toISOString().split('T')[0];
}
function nowIso() { return new Date().toISOString(); }
function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

// ─── Seed Data ────────────────────────────────────────────────────────────────
const SEED_PATIENTS: Patient[] = [
  { id: 'pat-001', name: 'Sarah Johnson', email: 'sarah.j@example.com', phone: '(555) 123-4567', createdAt: nowIso() },
  { id: 'pat-002', name: 'Michael Chen', email: 'mchen@example.com', phone: '(555) 987-6543', createdAt: nowIso() },
  { id: 'pat-003', name: 'Emma Williams', email: 'emma.w@example.com', phone: '(555) 456-7890', createdAt: nowIso() },
  { id: 'pat-004', name: 'James Rodriguez', email: 'james.r@example.com', phone: '(555) 321-0987', createdAt: nowIso() },
  { id: 'pat-005', name: 'Olivia Brown', email: 'olivia.b@example.com', phone: '(555) 654-3210', createdAt: nowIso() },
];

const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-001', patientId: 'pat-001',
    patientName: 'Sarah Johnson', patientEmail: 'sarah.j@example.com', patientPhone: '(555) 123-4567',
    date: today(), time: '9:00 AM', time24: '09:00', duration: 60, slotId: `${today()}T09:00_dr-smith`,
    service: 'Root Canal Consultation', serviceId: 'root-canal', urgency: 'urgent',
    doctorId: 'dr-smith', doctor: 'Dr. Sarah Smith', status: 'confirmed',
    triageNotes: 'Patient reports sharp pain in lower left jaw, sensitive to cold. Pain started 3 days ago. Pain score: 7/10.',
    bookedVia: 'ai-chat', createdAt: nowIso(), updatedAt: nowIso(),
  },
  {
    id: 'apt-002', patientId: 'pat-002',
    patientName: 'Michael Chen', patientEmail: 'mchen@example.com', patientPhone: '(555) 987-6543',
    date: today(), time: '11:00 AM', time24: '11:00', duration: 45, slotId: `${today()}T11:00_dr-smith`,
    service: 'Routine Cleaning & Check-up', serviceId: 'cleaning', urgency: 'routine',
    doctorId: 'dr-smith', doctor: 'Dr. Sarah Smith', status: 'pending',
    triageNotes: 'Scheduled 6-month recall. No reported symptoms.',
    bookedVia: 'phone', createdAt: nowIso(), updatedAt: nowIso(),
  },
  {
    id: 'apt-003', patientId: 'pat-003',
    patientName: 'Emma Williams', patientEmail: 'emma.w@example.com', patientPhone: '(555) 456-7890',
    date: today(), time: '2:00 PM', time24: '14:00', duration: 90, slotId: `${today()}T14:00_dr-patel`,
    service: 'Dental Implant Consultation', serviceId: 'implant-consult', urgency: 'routine',
    doctorId: 'dr-patel', doctor: 'Dr. Raj Patel', status: 'confirmed',
    triageNotes: 'Interested in implants for upper right molar lost 2 months ago.',
    bookedVia: 'manual', createdAt: nowIso(), updatedAt: nowIso(),
  },
  {
    id: 'apt-004', patientId: 'pat-004',
    patientName: 'James Rodriguez', patientEmail: 'james.r@example.com', patientPhone: '(555) 321-0987',
    date: daysFromNow(1), time: '10:00 AM', time24: '10:00', duration: 30, slotId: `${daysFromNow(1)}T10:00_dr-smith`,
    service: 'Emergency - Chipped Tooth', serviceId: 'chipped', urgency: 'emergency',
    doctorId: 'dr-smith', doctor: 'Dr. Sarah Smith', status: 'confirmed',
    triageNotes: "Patient chipped front tooth during sports. Sharp edge causing discomfort. Needs bonding or crown.",
    bookedVia: 'ai-chat', createdAt: nowIso(), updatedAt: nowIso(),
  },
  {
    id: 'apt-005', patientId: 'pat-005',
    patientName: 'Olivia Brown', patientEmail: 'olivia.b@example.com', patientPhone: '(555) 654-3210',
    date: daysFromNow(1), time: '1:00 PM', time24: '13:00', duration: 60, slotId: `${daysFromNow(1)}T13:00_dr-patel`,
    service: 'Invisalign Consultation', serviceId: 'invisalign', urgency: 'routine',
    doctorId: 'dr-patel', doctor: 'Dr. Raj Patel', status: 'pending',
    triageNotes: 'Patient wants to explore clear aligners. Had braces 10 years ago. Mild relapse.',
    bookedVia: 'ai-chat', createdAt: nowIso(), updatedAt: nowIso(),
  },
];

// ─── In-Memory Store ──────────────────────────────────────────────────────────
let _appointments: Appointment[] = [...SEED_APPOINTMENTS];
let _patients: Patient[] = [...SEED_PATIENTS];
const _bookedSlotIds = new Set<string>(SEED_APPOINTMENTS.map((a) => a.slotId ?? '').filter(Boolean));

// ─────────────────────────────────────────────────────────────────────────────
// DB ADAPTER
// ─────────────────────────────────────────────────────────────────────────────
export const memoryDbAdapter: IDbService = {
  async getAppointments(filters) {
    let result = [..._appointments];
    if (filters?.date) result = result.filter((a) => a.date === filters.date);
    if (filters?.doctorId) result = result.filter((a) => a.doctorId === filters.doctorId);
    if (filters?.status) result = result.filter((a) => a.status === filters.status);
    if (filters?.urgency) result = result.filter((a) => a.urgency === filters.urgency);
    if (filters?.patientId) result = result.filter((a) => a.patientId === filters.patientId);
    return result.sort((a, b) => (a.date + a.time24).localeCompare(b.date + b.time24));
  },

  async getAppointmentById(id) {
    return _appointments.find((a) => a.id === id) ?? null;
  },

  async createAppointment(input) {
    const doctor = getDoctorById(input.doctorId);
    const service = input.serviceId ? getServiceById(input.serviceId) : undefined;
    const newApt: Appointment = {
      id: `apt-${uid()}`,
      patientId: undefined,
      patientName: input.patientName,
      patientEmail: input.patientEmail,
      patientPhone: input.patientPhone,
      date: input.date,
      time: input.time,
      time24: input.time24,
      duration: service?.duration ?? 45,
      slotId: input.slotId,
      service: input.service,
      serviceId: input.serviceId,
      urgency: input.urgency,
      doctorId: input.doctorId,
      doctor: doctor?.name ?? input.doctorId,
      status: 'pending',
      triageNotes: input.triageNotes ?? '',
      bookedVia: input.bookedVia,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    _appointments = [newApt, ..._appointments];
    if (input.slotId) _bookedSlotIds.add(input.slotId);
    return newApt;
  },

  async updateAppointment(id, updates) {
    const idx = _appointments.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    _appointments[idx] = { ..._appointments[idx], ...updates, updatedAt: nowIso() };
    return _appointments[idx];
  },

  async deleteAppointment(id) {
    const apt = _appointments.find((a) => a.id === id);
    if (!apt) return false;
    _appointments = _appointments.filter((a) => a.id !== id);
    if (apt.slotId) _bookedSlotIds.delete(apt.slotId);
    return true;
  },

  async getPatients() {
    return [..._patients].sort((a, b) => a.name.localeCompare(b.name));
  },

  async getPatientById(id) {
    return _patients.find((p) => p.id === id) ?? null;
  },

  async getPatientByEmail(email) {
    return _patients.find((p) => p.email.toLowerCase() === email.toLowerCase()) ?? null;
  },

  async upsertPatient(data) {
    const existing = _patients.find((p) => p.email.toLowerCase() === data.email.toLowerCase());
    if (existing) {
      const idx = _patients.findIndex((p) => p.id === existing.id);
      _patients[idx] = { ...existing, ...data };
      return _patients[idx];
    }
    const newPatient: Patient = { id: `pat-${uid()}`, ...data, createdAt: nowIso() };
    _patients = [newPatient, ..._patients];
    return newPatient;
  },

  async getPatientAppointments(patientId) {
    return _appointments.filter((a) => a.patientId === patientId)
      .sort((a, b) => (a.date + a.time24).localeCompare(b.date + b.time24));
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// CALENDAR ADAPTER
// ─────────────────────────────────────────────────────────────────────────────

function hour24ToString(h: number, m: number): string {
  const period = h < 12 ? 'AM' : 'PM';
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
}

function generateSlotsForDay(date: string, doctorId: string): TimeSlot[] {
  const d = new Date(date + 'T00:00:00');
  const dayOfWeek = d.getDay();
  if (!WORKING_HOURS.workDays.includes(dayOfWeek)) return [];

  const slots: TimeSlot[] = [];
  const { startHour, endHour, slotIntervalMinutes } = WORKING_HOURS;

  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += slotIntervalMinutes) {
      const time24 = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
      const slotId = `${date}T${time24}_${doctorId}`;
      slots.push({
        slotId,
        date,
        time: hour24ToString(h, m),
        time24,
        doctorId,
        isAvailable: !_bookedSlotIds.has(slotId),
      });
    }
  }
  return slots;
}

export const memoryCalendarAdapter: ICalendarService = {
  async getAvailableSlots(startDate, endDate, doctorId) {
    const slots: TimeSlot[] = [];
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    const cursor = new Date(start);

    while (cursor <= end) {
      const dateStr = cursor.toISOString().split('T')[0];
      const daySlots = generateSlotsForDay(dateStr, doctorId);
      slots.push(...daySlots.filter((s) => s.isAvailable));
      cursor.setDate(cursor.getDate() + 1);
    }
    return slots;
  },

  async blockSlot(slotId) {
    _bookedSlotIds.add(slotId);
  },

  async freeSlot(slotId) {
    _bookedSlotIds.delete(slotId);
  },

  async isSlotAvailable(slotId) {
    return !_bookedSlotIds.has(slotId);
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATION ADAPTER (console logger — swap with Resend/Twilio)
// ─────────────────────────────────────────────────────────────────────────────
export const consoleNotificationAdapter: INotificationService = {
  async sendConfirmation(appointment) {
    console.log(`[NOTIFICATION] Confirmation → ${appointment.patientEmail}`, {
      date: appointment.date, time: appointment.time, service: appointment.service,
    });
  },
  async sendReminder(appointment) {
    console.log(`[NOTIFICATION] Reminder → ${appointment.patientEmail}`, {
      date: appointment.date, time: appointment.time,
    });
  },
  async sendCancellation(appointment) {
    console.log(`[NOTIFICATION] Cancellation → ${appointment.patientEmail}`, {
      id: appointment.id,
    });
  },
};
