import { Appointment } from './types';

// In-memory store for MVP. Replace with Supabase in production.
let appointments: Appointment[] = [
  {
    id: 'apt-001',
    patientName: 'Sarah Johnson',
    patientEmail: 'sarah.j@example.com',
    patientPhone: '(555) 123-4567',
    date: new Date().toISOString().split('T')[0],
    time: '9:00 AM',
    duration: 60,
    service: 'Root Canal Consultation',
    urgency: 'urgent',
    status: 'confirmed',
    triageNotes: 'Patient reports sharp pain in lower left jaw, sensitive to cold. Pain started 3 days ago.',
    doctor: 'Dr. Smith',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'apt-002',
    patientName: 'Michael Chen',
    patientEmail: 'mchen@example.com',
    patientPhone: '(555) 987-6543',
    date: new Date().toISOString().split('T')[0],
    time: '11:00 AM',
    duration: 45,
    service: 'Routine Cleaning & Check-up',
    urgency: 'routine',
    status: 'pending',
    triageNotes: 'Scheduled 6-month recall. No reported symptoms.',
    doctor: 'Dr. Smith',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'apt-003',
    patientName: 'Emma Williams',
    patientEmail: 'emma.w@example.com',
    patientPhone: '(555) 456-7890',
    date: new Date().toISOString().split('T')[0],
    time: '2:00 PM',
    duration: 90,
    service: 'Dental Implant Consultation',
    urgency: 'routine',
    status: 'confirmed',
    triageNotes: 'Interested in implants for upper right molar lost 2 months ago.',
    doctor: 'Dr. Smith',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'apt-004',
    patientName: 'James Rodriguez',
    patientEmail: 'james.r@example.com',
    patientPhone: '(555) 321-0987',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '10:00 AM',
    duration: 30,
    service: 'Emergency - Chipped Tooth',
    urgency: 'emergency',
    status: 'confirmed',
    triageNotes: 'Patient chipped front tooth. Sharp edge causing discomfort to tongue. Needs bonding or crown.',
    doctor: 'Dr. Smith',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'apt-005',
    patientName: 'Olivia Brown',
    patientEmail: 'olivia.b@example.com',
    patientPhone: '(555) 654-3210',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    time: '1:00 PM',
    duration: 60,
    service: 'Invisalign Consultation',
    urgency: 'routine',
    status: 'pending',
    triageNotes: 'Patient wants to explore clear aligners. Previously had braces 10 years ago.',
    doctor: 'Dr. Smith',
    createdAt: new Date().toISOString(),
  },
];

export function getAppointments(): Appointment[] {
  return appointments;
}

export function addAppointment(apt: Appointment): void {
  appointments = [apt, ...appointments];
}

export function updateAppointmentStatus(id: string, status: Appointment['status']): Appointment | null {
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) return null;
  appointments[index] = { ...appointments[index], status };
  return appointments[index];
}

export const AVAILABLE_SLOTS = [
  { date: new Date().toISOString().split('T')[0], time: '3:30 PM' },
  { date: new Date().toISOString().split('T')[0], time: '4:00 PM' },
  { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '9:00 AM' },
  { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '11:30 AM' },
  { date: new Date(Date.now() + 86400000).toISOString().split('T')[0], time: '3:00 PM' },
  { date: new Date(Date.now() + 172800000).toISOString().split('T')[0], time: '10:00 AM' },
  { date: new Date(Date.now() + 172800000).toISOString().split('T')[0], time: '2:00 PM' },
  { date: new Date(Date.now() + 172800000).toISOString().split('T')[0], time: '4:30 PM' },
];
