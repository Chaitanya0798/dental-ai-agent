'use client';

import { useEffect, useState } from 'react';
import { Patient, Appointment } from '@/lib/types';
import { Search, User, Phone, Mail, Calendar, ChevronRight, Clock, Plus } from 'lucide-react';
import Link from 'next/link';

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-900/20',
  confirmed: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20',
  'checked-in': 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20',
  'no-show': 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/20',
  completed: 'text-gray-500 bg-gray-50 dark:text-gray-400 dark:bg-zinc-800',
  cancelled: 'text-gray-400 bg-gray-50 dark:text-gray-500 dark:bg-zinc-800',
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);
  const [history, setHistory] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [histLoading, setHistLoading] = useState(false);

  useEffect(() => {
    fetch('/api/patients')
      .then((r) => r.json())
      .then((data) => { setPatients(data); setLoading(false); });
  }, []);

  async function selectPatient(patient: Patient) {
    setSelected(patient);
    setHistLoading(true);
    const res = await fetch(`/api/patients/${patient.id}`);
    const data = await res.json();
    setHistory(data.appointments ?? []);
    setHistLoading(false);
  }

  const filtered = patients.filter((p) =>
    !query || p.name.toLowerCase().includes(query.toLowerCase()) ||
    p.email.toLowerCase().includes(query.toLowerCase()) ||
    p.phone.includes(query)
  );

  function formatDate(d: string) {
    return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">
        {/* Left: Patient List */}
        <div className="flex flex-col w-80 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold">Patients</h1>
            <span className="text-xs text-gray-500 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
              {patients.length} total
            </span>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search size={14} className="absolute left-3.5 top-3 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, email, phone..."
              className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all"
            />
          </div>

          {/* List */}
          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {loading ? (
              <div className="text-center text-gray-400 text-sm pt-8">Loading patients...</div>
            ) : filtered.length === 0 ? (
              <div className="text-center text-gray-400 text-sm pt-8">No patients found.</div>
            ) : (
              filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => selectPatient(p)}
                  className={`w-full text-left bg-white dark:bg-zinc-900 border rounded-xl p-3 transition-all hover:shadow-sm flex items-center gap-3 ${
                    selected?.id === p.id ? 'border-blue-500 shadow-sm shadow-blue-500/10' : 'border-gray-200 dark:border-zinc-800'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {p.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-100 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.email}</p>
                  </div>
                  <ChevronRight size={14} className="text-gray-400 shrink-0 ml-auto" />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right: Patient Detail */}
        <div className="flex-1 min-w-0">
          {selected ? (
            <div className="space-y-5">
              {/* Header */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-lg font-bold">
                    {selected.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selected.name}</h2>
                    <div className="flex flex-wrap gap-4 mt-1">
                      <span className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                        <Mail size={13} /> {selected.email}
                      </span>
                      <span className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                        <Phone size={13} /> {selected.phone}
                      </span>
                    </div>
                  </div>
                  <Link href="/clinic/new"
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                    <Plus size={14} /> Book Appointment
                  </Link>
                </div>
              </div>

              {/* Appointment History */}
              <div>
                <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <Calendar size={16} className="text-blue-500" />
                  Appointment History
                  <span className="text-xs text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">{history.length}</span>
                </h3>
                {histLoading ? (
                  <div className="text-sm text-gray-400 text-center py-8">Loading history...</div>
                ) : history.length === 0 ? (
                  <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 text-center text-gray-400 text-sm">
                    No appointments on record for this patient.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {history.map((apt) => (
                      <div key={apt.id} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-4 flex gap-4">
                        <div className="shrink-0 text-center w-16">
                          <p className="text-xs font-bold text-blue-600">{apt.time}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{formatDate(apt.date)}</p>
                        </div>
                        <div className="h-full w-px bg-gray-100 dark:bg-zinc-800 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{apt.service}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[apt.status] ?? ''}`}>
                              {apt.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{apt.doctor} · {apt.duration}min</p>
                          {apt.triageNotes && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 italic border-t border-gray-100 dark:border-zinc-800 pt-2">
                              {apt.triageNotes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-64 text-center">
              <div className="w-14 h-14 bg-gray-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <User size={24} className="text-gray-400" />
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Select a patient to see their history</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
