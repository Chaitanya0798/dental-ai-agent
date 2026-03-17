-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables to ensure a clean setup
DROP TABLE IF EXISTS public.appointments;
DROP TABLE IF EXISTS public.patients;

-- Table: patients
CREATE TABLE IF NOT EXISTS public.patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: appointments
CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "patientId" UUID REFERENCES public.patients(id) ON DELETE CASCADE,
    "doctorId" TEXT NOT NULL,
    "slotId" TEXT,
    service TEXT NOT NULL,
    date TEXT NOT NULL, -- Format: YYYY-MM-DD
    time TEXT NOT NULL, -- Format: 9:00 AM
    "time24" TEXT NOT NULL, -- Format: HH:MM
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'checked-in', 'no-show', 'completed', 'cancelled')),
    urgency TEXT NOT NULL CHECK (urgency IN ('routine', 'urgent', 'emergency')),
    "bookedVia" TEXT NOT NULL DEFAULT 'ai-chat',
    duration INT NOT NULL DEFAULT 30,
    "triageNotes" TEXT,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_patients_email ON public.patients(email);
CREATE INDEX IF NOT EXISTS idx_appointments_patientId ON public.appointments("patientId");
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctorId_date ON public.appointments("doctorId", date);

-- Optional Row Level Security (RLS) policies 
-- Assuming we use the service_role key to bypass RLS, we can leave RLS disabled for the tables initially 
-- or enable it and restrict to authenticated service role.
-- ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
