'use client';

import { useEffect, useState } from 'react';
import { Appointment, AppointmentStatus } from '@/lib/types';
import {
  Calendar,
  Clock,
  User,
  Phone,
  AlertCircle,
  CheckCircle2,
  XCircle,
  LogIn,
  ChevronRight,
  Stethoscope,
  RefreshCw,
  LogOut,
} from 'lucide-react';
import { logout } from '@/app/login/actions';

const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; color: string; dot: string; icon: React.ReactNode }
> = {
  pending: {
    label: 'Pending',
    color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    dot: 'bg-yellow-400',
    icon: <Clock size={12} />,
  },
  confirmed: {
    label: 'Confirmed',
    color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    dot: 'bg-blue-400',
    icon: <CheckCircle2 size={12} />,
  },
  'checked-in': {
    label: 'Checked In',
    color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    dot: 'bg-green-400',
    icon: <LogIn size={12} />,
  },
  'no-show': {
    label: 'No Show',
    color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    dot: 'bg-red-400',
    icon: <XCircle size={12} />,
  },
  completed: {
    label: 'Completed',
    color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    dot: 'bg-gray-400',
    icon: <CheckCircle2 size={12} />,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-500',
    dot: 'bg-gray-400',
    icon: <XCircle size={12} />,
  },
};

const URGENCY_CONFIG = {
  emergency: { label: 'Emergency', color: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400', icon: '🚨' },
  urgent: { label: 'Urgent', color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400', icon: '⚠️' },
  routine: { label: 'Routine', color: 'text-teal-600 bg-teal-50 dark:bg-teal-900/20 dark:text-teal-400', icon: '✅' },
};

function formatDate(dateStr: string) {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (dateStr === today.toISOString().split('T')[0]) return 'Today';
  if (dateStr === tomorrow.toISOString().split('T')[0]) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

export default function ClinicDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState<string>('all');

  async function fetchAppointments() {
    setLoading(true);
    const res = await fetch('/api/appointments', { cache: 'no-store' });
    const data = await res.json();
    setAppointments(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchAppointments();
  }, []);

  async function updateStatus(id: string, status: AppointmentStatus) {
    await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await fetchAppointments();
    if (selectedApt?.id === id) {
      setSelectedApt((prev) => (prev ? { ...prev, status } : null));
    }
  }

  const grouped = appointments.reduce<Record<string, Appointment[]>>((acc, apt) => {
    acc[apt.date] = [...(acc[apt.date] || []), apt];
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort();

  const stats = {
    total: appointments.length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    emergency: appointments.filter((a) => a.urgency === 'emergency').length,
  };

  const filteredDates =
    filterDate === 'all' ? sortedDates : sortedDates.filter((d) => d === filterDate);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-gray-900 dark:text-gray-100">
      {/* Top Stats Bar */}
      <div className="bg-white dark:bg-zinc-900 border-b border-gray-200 dark:border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
              <Stethoscope size={18} className="text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Today's Provider</p>
              <p className="font-semibold text-sm">Dr. Smith</p>
            </div>
          </div>
          <div className="h-8 w-px bg-gray-200 dark:bg-zinc-700" />
          {[
            { label: 'Total', value: stats.total, color: 'text-gray-700 dark:text-gray-300' },
            { label: 'Confirmed', value: stats.confirmed, color: 'text-blue-600' },
            { label: 'Pending', value: stats.pending, color: 'text-yellow-600' },
            { label: 'Emergency', value: stats.emergency, color: 'text-red-600' },
          ].map((s) => (
            <div key={s.label} className="flex items-baseline gap-1.5">
              <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{s.label}</span>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={fetchAppointments}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
            <div className="w-px h-5 bg-gray-200 dark:bg-zinc-700 mx-1" />
            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">
        {/* Appointments List */}
        <div className="flex-1 min-w-0">
          {/* Date Filter */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            <button
              onClick={() => setFilterDate('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filterDate === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-blue-300'
              }`}
            >
              All Days
            </button>
            {sortedDates.map((d) => (
              <button
                key={d}
                onClick={() => setFilterDate(d)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  filterDate === d
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 hover:border-blue-300'
                }`}
              >
                {formatDate(d)}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-48 text-gray-400">
              <RefreshCw size={24} className="animate-spin mr-3" />
              Loading appointments...
            </div>
          ) : (
            <div className="space-y-8">
              {filteredDates.map((date) => (
                <div key={date}>
                  <div className="flex items-center gap-3 mb-3">
                    <Calendar size={16} className="text-blue-500" />
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                      {formatDate(date)}
                    </h3>
                    <span className="text-xs text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                      {grouped[date].length} appointments
                    </span>
                  </div>
                  <div className="space-y-3">
                    {grouped[date].map((apt) => {
                      const statusCfg = STATUS_CONFIG[apt.status];
                      const urgencyCfg = URGENCY_CONFIG[apt.urgency];
                      return (
                        <button
                          key={apt.id}
                          onClick={() => setSelectedApt(apt)}
                          className={`w-full text-left bg-white dark:bg-zinc-900 border rounded-2xl p-4 transition-all hover:shadow-md flex items-start gap-4 cursor-pointer ${
                            selectedApt?.id === apt.id
                              ? 'border-blue-500 shadow-md shadow-blue-500/10'
                              : 'border-gray-200 dark:border-zinc-800'
                          }`}
                        >
                          {/* Time column */}
                          <div className="shrink-0 w-20 text-center">
                            <p className="text-sm font-bold text-blue-600">{apt.time}</p>
                            <p className="text-xs text-gray-400">{apt.duration}min</p>
                          </div>
                          <div className="h-full w-px bg-gray-100 dark:bg-zinc-800 shrink-0 self-stretch" />
                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-gray-800 dark:text-gray-100 truncate">
                                {apt.patientName}
                              </p>
                              <span
                                className={`shrink-0 inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${statusCfg.color}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                                {statusCfg.label}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                              {apt.service}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span
                                className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${urgencyCfg.color}`}
                              >
                                {urgencyCfg.icon} {urgencyCfg.label}
                              </span>
                            </div>
                          </div>
                          <ChevronRight size={16} className="text-gray-400 shrink-0 mt-1" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div className="w-80 shrink-0">
          {selectedApt ? (
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-5 sticky top-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-gray-100">Appointment Details</h3>
                <button
                  onClick={() => setSelectedApt(null)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XCircle size={18} />
                </button>
              </div>

              {/* Patient Info */}
              <div className="space-y-3 mb-5">
                <div className="flex items-center gap-3 bg-gray-50 dark:bg-zinc-800/50 p-3 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <User size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{selectedApt.patientName}</p>
                    <p className="text-xs text-gray-500">{selectedApt.patientEmail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Phone size={14} />
                  <span>{selectedApt.patientPhone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock size={14} />
                  <span>
                    {selectedApt.time} · {selectedApt.duration} min
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Calendar size={14} />
                  <span>{formatDate(selectedApt.date)}</span>
                </div>
              </div>

              {/* Service & Urgency */}
              <div className="mb-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1 font-medium">
                  Service
                </p>
                <p className="text-sm font-medium">{selectedApt.service}</p>
                <span
                  className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium mt-2 ${
                    URGENCY_CONFIG[selectedApt.urgency].color
                  }`}
                >
                  {URGENCY_CONFIG[selectedApt.urgency].icon}{' '}
                  {URGENCY_CONFIG[selectedApt.urgency].label}
                </span>
              </div>

              {/* AI Triage Notes */}
              <div className="mb-5">
                <div className="flex items-center gap-1.5 mb-2">
                  <AlertCircle size={13} className="text-blue-500" />
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide">
                    AI Triage Notes
                  </p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-xl p-3 leading-relaxed">
                  {selectedApt.triageNotes}
                </p>
              </div>

              {/* Status Actions */}
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 font-medium">
                  Update Status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    ['confirmed', 'checked-in', 'completed', 'no-show'] as AppointmentStatus[]
                  ).map((s) => {
                    const cfg = STATUS_CONFIG[s];
                    return (
                      <button
                        key={s}
                        onClick={() => updateStatus(selectedApt.id, s)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                          selectedApt.status === s
                            ? cfg.color + ' border-transparent'
                            : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400 hover:border-blue-300'
                        }`}
                      >
                        {cfg.icon}
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 text-center sticky top-8">
              <div className="w-12 h-12 bg-gray-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Calendar size={22} className="text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Select an appointment to view details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
