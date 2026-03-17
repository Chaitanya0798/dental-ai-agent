// ─── Supabase Database Adapter Stub ──────────────────────────────────────────
// Replace the implementations below with real Supabase calls.
// Setup guide: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
//
// 1. `npm install @supabase/supabase-js`
// 2. Add to .env.local:
//    NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
//    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
//    SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
// 3. Uncomment the import below and swap each TODO with real Supabase queries.

import { createClient } from '@supabase/supabase-js';

// We initialize the client if the env vars are present, otherwise we leave it undefined 
// to prevent crashing at build time before the user has added their keys.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = supabaseUrl && supabaseServiceKey 
  ? createClient(supabaseUrl, supabaseServiceKey) 
  : null;

const ensureClient = () => {
  if (!supabase) throw new Error('Supabase client not initialized. Missing env vars.');
  return supabase;
};

import {
  Appointment,
  AppointmentFilters,
  CreateAppointmentInput,
  Patient,
  UpdateAppointmentInput,
} from '../types';
import { IDbService } from '../services/interfaces';

export const supabaseDbAdapter: IDbService = {
  async getAppointments(filters?: AppointmentFilters): Promise<Appointment[]> {
    const client = ensureClient();
    let query = client.from('appointments').select('*');
    if (filters?.date) query = query.eq('date', filters.date);
    if (filters?.doctorId) query = query.eq('doctorId', filters.doctorId);
    if (filters?.status) query = query.eq('status', filters.status);
    
    const { data, error } = await query.order('date').order('time24');
    if (error) throw error;
    return data as Appointment[];
  },

  async getAppointmentById(id: string): Promise<Appointment | null> {
    const client = ensureClient();
    const { data, error } = await client.from('appointments').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "No rows found"
    return data as Appointment | null;
  },

  async createAppointment(input: CreateAppointmentInput): Promise<Appointment> {
    const client = ensureClient();
    
    // Select only the fields that exist in the database table
    const dbRecord = {
      patientId: input.patientId,
      doctorId: input.doctorId,
      slotId: input.slotId,
      service: input.service,
      date: input.date,
      time: input.time,
      time24: input.time24,
      status: 'confirmed',
      urgency: input.urgency,
      bookedVia: input.bookedVia,
      triageNotes: input.triageNotes,
    };

    const { data, error } = await client.from('appointments').insert([dbRecord]).select().single();
    if (error) throw error;
    return {
      ...data,
      patientName: input.patientName,
      patientEmail: input.patientEmail,
      patientPhone: input.patientPhone,
    } as Appointment;
  },

  async updateAppointment(id: string, updates: UpdateAppointmentInput): Promise<Appointment | null> {
    const client = ensureClient();
    const { data, error } = await client
      .from('appointments')
      .update({ ...updates, updatedAt: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data as Appointment | null;
  },

  async deleteAppointment(id: string): Promise<boolean> {
    const client = ensureClient();
    const { error } = await client.from('appointments').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  async getPatients(): Promise<Patient[]> {
    const client = ensureClient();
    const { data, error } = await client.from('patients').select('*').order('name');
    if (error) throw error;
    return data as Patient[];
  },

  async getPatientById(id: string): Promise<Patient | null> {
    const client = ensureClient();
    const { data, error } = await client.from('patients').select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data as Patient | null;
  },

  async getPatientByEmail(email: string): Promise<Patient | null> {
    const client = ensureClient();
    const { data, error } = await client.from('patients').select('*').eq('email', email).maybeSingle();
    if (error) throw error;
    return data as Patient | null;
  },

  async upsertPatient(data: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient> {
    const client = ensureClient();
    const { data: patient, error } = await client
      .from('patients')
      .upsert(
        { ...data, updatedAt: new Date().toISOString() }, 
        { onConflict: 'email' }
      )
      .select()
      .single();
    if (error) throw error;
    return patient as Patient;
  },

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    const client = ensureClient();
    const { data, error } = await client
      .from('appointments')
      .select('*')
      .eq('patientId', patientId)
      .order('date', { ascending: false })
      .order('time24', { ascending: false });
    if (error) throw error;
    return data as Appointment[];
  },
};
