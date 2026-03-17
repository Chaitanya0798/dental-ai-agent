// ─── Status / Urgency Enums ─────────────────────────────────────────────────
export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'checked-in'
  | 'no-show'
  | 'completed'
  | 'cancelled';

export type UrgencyLevel = 'emergency' | 'urgent' | 'routine';

// ─── Core Entities ───────────────────────────────────────────────────────────
export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  notes?: string; // General patient notes
  createdAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  title: string; // e.g. "DDS", "DMD"
  specialty?: string;
  avatarInitials: string;
}

export interface DentalService {
  id: string;
  name: string;
  duration: number; // minutes
  category: 'preventive' | 'restorative' | 'cosmetic' | 'emergency' | 'orthodontic';
}

export interface TimeSlot {
  slotId: string;        // Unique identifier, e.g. "2026-03-16T09:00"
  date: string;          // ISO date "YYYY-MM-DD"
  time: string;          // Display string "9:00 AM"
  time24: string;        // "09:00" for sorting/comparison
  doctorId: string;
  isAvailable: boolean;
}

export interface Appointment {
  id: string;
  // Patient info (denormalised for quick display without joins)
  patientId?: string;    // FK to Patient (optional until Supabase is wired)
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  // Scheduling
  date: string;          // ISO date "YYYY-MM-DD"
  time: string;          // "10:00 AM"
  time24: string;        // "10:00"
  duration: number;      // minutes
  slotId?: string;       // The slot that was booked
  // Service
  service: string;
  serviceId?: string;
  urgency: UrgencyLevel;
  // Clinic
  doctorId: string;
  doctor: string;        // display name
  // State
  status: AppointmentStatus;
  triageNotes: string;
  internalNotes?: string;  // Notes added by clinic staff
  // Meta
  bookedVia: 'ai-chat' | 'manual' | 'phone';
  createdAt: string;
  updatedAt: string;
}

// ─── API / Service Shapes ────────────────────────────────────────────────────
export interface CreateAppointmentInput {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientId?: string;
  date: string;
  time: string;
  time24: string;
  slotId?: string;
  service: string;
  serviceId?: string;
  urgency: UrgencyLevel;
  doctorId: string;
  triageNotes?: string;
  bookedVia: Appointment['bookedVia'];
}

export interface UpdateAppointmentInput {
  status?: AppointmentStatus;
  internalNotes?: string;
  triageNotes?: string;
  urgency?: UrgencyLevel;
}

export interface AppointmentFilters {
  date?: string;
  doctorId?: string;
  status?: AppointmentStatus;
  urgency?: UrgencyLevel;
  patientId?: string;
}

// ─── AI Structures ───────────────────────────────────────────────────────────
export interface BookingIntent {
  patientName?: string;
  patientPhone?: string;
  patientEmail?: string;
  symptoms?: string;
  urgency?: UrgencyLevel;
  preferredDate?: string;
  preferredTime?: string;
  service?: string;
  readyToBook: boolean;
}

export interface TriageResult {
  urgency: UrgencyLevel;
  confidence: number; // 0-1
  reasoning: string;
  recommendedService?: string;
  callClinicImmediately: boolean;
}

// ─── Notification Payloads ───────────────────────────────────────────────────
export interface NotificationPayload {
  to: string;   // email address
  appointment: Appointment;
  type: 'confirmation' | 'reminder' | 'cancellation' | 'reschedule';
}
