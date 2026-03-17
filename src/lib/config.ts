import { Doctor, DentalService } from './types';

// ─── Clinic Identity ─────────────────────────────────────────────────────────
export const CLINIC_CONFIG = {
  name: "Dr. Smith's Dental",
  tagline: 'Advanced Dental Care',
  phone: '(555) 800-1234',
  email: 'hello@drsmithdental.com',
  domain: 'drsmithdental.com',
  address: '123 Smile Ave, Suite 200, New York, NY 10001',
  timezone: 'America/New_York',
};

// ─── Doctors ─────────────────────────────────────────────────────────────────
export const DOCTORS: Doctor[] = [
  {
    id: 'dr-smith',
    name: 'Dr. Sarah Smith',
    title: 'DDS',
    specialty: 'General & Cosmetic Dentistry',
    avatarInitials: 'SS',
  },
  {
    id: 'dr-patel',
    name: 'Dr. Raj Patel',
    title: 'DMD',
    specialty: 'Orthodontics & Implants',
    avatarInitials: 'RP',
  },
];

// ─── Services ─────────────────────────────────────────────────────────────────
export const DENTAL_SERVICES: DentalService[] = [
  // Preventive
  { id: 'cleaning', name: 'Routine Cleaning & Check-up', duration: 60, category: 'preventive' },
  { id: 'xray', name: 'X-Ray & Exam', duration: 30, category: 'preventive' },
  // Restorative
  { id: 'filling', name: 'Dental Filling', duration: 45, category: 'restorative' },
  { id: 'crown', name: 'Crown Placement', duration: 90, category: 'restorative' },
  { id: 'root-canal', name: 'Root Canal Treatment', duration: 90, category: 'restorative' },
  { id: 'extraction', name: 'Tooth Extraction', duration: 45, category: 'restorative' },
  // Cosmetic
  { id: 'whitening', name: 'Teeth Whitening', duration: 60, category: 'cosmetic' },
  { id: 'veneer', name: 'Porcelain Veneers', duration: 90, category: 'cosmetic' },
  // Emergency
  { id: 'emergency', name: 'Emergency Visit', duration: 30, category: 'emergency' },
  { id: 'chipped', name: 'Chipped/Broken Tooth Repair', duration: 45, category: 'emergency' },
  // Orthodontic
  { id: 'invisalign', name: 'Invisalign Consultation', duration: 60, category: 'orthodontic' },
  { id: 'implant-consult', name: 'Dental Implant Consultation', duration: 60, category: 'orthodontic' },
];

// ─── Availability ─────────────────────────────────────────────────────────────
export const WORKING_HOURS = {
  // 0 = Sunday, 6 = Saturday
  workDays: [1, 2, 3, 4, 5], // Mon–Fri
  startHour: 9,   // 9:00 AM
  endHour: 17,    // 5:00 PM
  slotIntervalMinutes: 30,
  // How far in advance patients can book (days)
  maxAdvanceBookingDays: 30,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
export function getDoctorById(id: string): Doctor | undefined {
  return DOCTORS.find((d) => d.id === id);
}

export function getServiceById(id: string): DentalService | undefined {
  return DENTAL_SERVICES.find((s) => s.id === id);
}

export function getServiceByName(name: string): DentalService | undefined {
  return DENTAL_SERVICES.find((s) =>
    s.name.toLowerCase().includes(name.toLowerCase())
  );
}
