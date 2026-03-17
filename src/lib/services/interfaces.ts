import {
  Appointment,
  AppointmentFilters,
  CreateAppointmentInput,
  Patient,
  TimeSlot,
  UpdateAppointmentInput,
} from '../types';

// ─── Database Service Interface ───────────────────────────────────────────────
// This interface is the contract that both the in-memory adapter and
// external providers (Supabase, PlanetScale, etc.) must implement.
// To swap the implementation, change the export in db.service.ts.

export interface IDbService {
  // Appointments
  getAppointments(filters?: AppointmentFilters): Promise<Appointment[]>;
  getAppointmentById(id: string): Promise<Appointment | null>;
  createAppointment(input: CreateAppointmentInput): Promise<Appointment>;
  updateAppointment(id: string, updates: UpdateAppointmentInput): Promise<Appointment | null>;
  deleteAppointment(id: string): Promise<boolean>;

  // Patients
  getPatients(): Promise<Patient[]>;
  getPatientById(id: string): Promise<Patient | null>;
  getPatientByEmail(email: string): Promise<Patient | null>;
  upsertPatient(data: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient>;
  getPatientAppointments(patientId: string): Promise<Appointment[]>;
}

// ─── Calendar Service Interface ───────────────────────────────────────────────
export interface ICalendarService {
  getAvailableSlots(
    startDate: string,
    endDate: string,
    doctorId: string
  ): Promise<TimeSlot[]>;
  blockSlot(slotId: string): Promise<void>;
  freeSlot(slotId: string): Promise<void>;
  isSlotAvailable(slotId: string): Promise<boolean>;
}

// ─── Notification Service Interface ──────────────────────────────────────────
export interface INotificationService {
  sendConfirmation(appointment: Appointment): Promise<void>;
  sendReminder(appointment: Appointment): Promise<void>;
  sendCancellation(appointment: Appointment): Promise<void>;
}
