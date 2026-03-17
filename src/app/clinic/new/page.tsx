'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DENTAL_SERVICES, DOCTORS } from '@/lib/config';
import { UrgencyLevel } from '@/lib/types';
import { Calendar, Clock, User, Phone, Mail, Stethoscope, FileText, AlertCircle, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

const URGENCY_OPTIONS: { value: UrgencyLevel; label: string; color: string }[] = [
  { value: 'routine', label: '✅ Routine', color: 'border-teal-300 bg-teal-50 text-teal-700 dark:bg-teal-900/20 dark:border-teal-700 dark:text-teal-400' },
  { value: 'urgent', label: '⚠️ Urgent', color: 'border-orange-300 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:border-orange-700 dark:text-orange-400' },
  { value: 'emergency', label: '🚨 Emergency', color: 'border-red-300 bg-red-50 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400' },
];

export default function NewAppointmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    patientName: '', patientEmail: '', patientPhone: '',
    date: '', time: '', serviceId: '', doctorId: DOCTORS[0].id,
    urgency: 'routine' as UrgencyLevel, triageNotes: '', internalNotes: '',
  });

  function update<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const selectedService = DENTAL_SERVICES.find((s) => s.id === form.serviceId);

  function timeToTime24(time12: string): string {
    if (!time12) return '';
    const [timePart, period] = time12.split(' ');
    if (!period) {
      // Already 24h format from <input type="time">
      return time12;
    }
    const [h, m] = timePart.split(':').map(Number);
    const h24 = period === 'PM' && h !== 12 ? h + 12 : period === 'AM' && h === 12 ? 0 : h;
    return `${h24.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }

  function time24ToDisplay(time24: string): string {
    if (!time24) return '';
    const [h, m] = time24.split(':').map(Number);
    const period = h < 12 ? 'AM' : 'PM';
    const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${displayH}:${m.toString().padStart(2, '0')} ${period}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.patientName || !form.date || !form.time || !form.serviceId) {
      setError('Please fill in patient name, service, date, and time.');
      return;
    }

    setLoading(true);
    setError('');

    const time24 = form.time; // comes from <input type="time"> already in HH:MM
    const timeDisplay = time24ToDisplay(time24);
    const slotId = `${form.date}T${time24}_${form.doctorId}`;

    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName: form.patientName,
          patientEmail: form.patientEmail,
          patientPhone: form.patientPhone,
          date: form.date,
          time: timeDisplay,
          time24,
          slotId,
          service: selectedService?.name ?? form.serviceId,
          serviceId: form.serviceId,
          urgency: form.urgency,
          doctorId: form.doctorId,
          triageNotes: form.triageNotes,
          bookedVia: 'manual',
        }),
      });
      if (!res.ok) throw new Error('Failed to create appointment.');
      router.push('/clinic');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full bg-gray-50 dark:bg-zinc-800/50 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all placeholder:text-gray-400";
  const labelClass = "text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href="/clinic" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-500">
            <ChevronLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">New Appointment</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Manually schedule an appointment for a patient</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Info */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <User size={14} className="text-blue-600" />
              </div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Patient Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelClass}>Full Name *</label>
                <input className={inputClass} placeholder="Jane Smith" value={form.patientName}
                  onChange={(e) => update('patientName', e.target.value)} required />
              </div>
              <div>
                <label className={labelClass}>Email Address</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <input className={inputClass + ' pl-9'} type="email" placeholder="jane@example.com"
                    value={form.patientEmail} onChange={(e) => update('patientEmail', e.target.value)} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Phone Number</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <input className={inputClass + ' pl-9'} type="tel" placeholder="(555) 000-0000"
                    value={form.patientPhone} onChange={(e) => update('patientPhone', e.target.value)} />
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Calendar size={14} className="text-blue-600" />
              </div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Appointment Details</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Service *</label>
                <div className="relative">
                  <Stethoscope size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <select className={inputClass + ' pl-9'} value={form.serviceId}
                    onChange={(e) => update('serviceId', e.target.value)} required>
                    <option value="">Select a service...</option>
                    {['preventive', 'restorative', 'cosmetic', 'emergency', 'orthodontic'].map((cat) => (
                      <optgroup key={cat} label={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                        {DENTAL_SERVICES.filter((s) => s.category === cat).map((s) => (
                          <option key={s.id} value={s.id}>{s.name} ({s.duration}min)</option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Doctor</label>
                <select className={inputClass} value={form.doctorId} onChange={(e) => update('doctorId', e.target.value)}>
                  {DOCTORS.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}, {d.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Date *</label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <input className={inputClass + ' pl-9'} type="date" required
                    min={new Date().toISOString().split('T')[0]}
                    value={form.date} onChange={(e) => update('date', e.target.value)} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Time *</label>
                <div className="relative">
                  <Clock size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <input className={inputClass + ' pl-9'} type="time" required
                    min="09:00" max="17:00"
                    value={form.time} onChange={(e) => update('time', e.target.value)} />
                </div>
              </div>
            </div>

            {/* Urgency */}
            <div className="mt-4">
              <label className={labelClass}>Urgency Level</label>
              <div className="flex gap-2 flex-wrap">
                {URGENCY_OPTIONS.map((opt) => (
                  <button key={opt.value} type="button"
                    onClick={() => update('urgency', opt.value)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                      form.urgency === opt.value ? opt.color : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <FileText size={14} className="text-blue-600" />
              </div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100">Notes</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Triage / Symptom Notes</label>
                <textarea className={inputClass + ' h-24 resize-none'} placeholder="Patient's symptoms, pain level, duration..."
                  value={form.triageNotes} onChange={(e) => update('triageNotes', e.target.value)} />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Link href="/clinic" className="flex-1 py-3 rounded-2xl border border-gray-200 dark:border-zinc-700 text-sm font-semibold text-center text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
              Cancel
            </Link>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50">
              {loading ? 'Creating...' : 'Create Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
