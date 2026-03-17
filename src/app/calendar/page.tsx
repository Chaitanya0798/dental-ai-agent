'use client';

import { useEffect, useState } from 'react';
import { Appointment } from '@/lib/types';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';

const HOURS = Array.from({ length: 9 }, (_, i) => i + 9); // 9am - 5pm
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900/30 dark:border-yellow-700 dark:text-yellow-300',
  confirmed: 'bg-blue-100 border-blue-300 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300',
  'checked-in': 'bg-green-100 border-green-300 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300',
  'no-show': 'bg-red-100 border-red-300 text-red-800 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300',
  completed: 'bg-gray-100 border-gray-300 text-gray-600 dark:bg-zinc-800 dark:border-zinc-600 dark:text-gray-400',
};

function parseTimeToHour(timeStr: string): number {
  const [rawTime, period] = timeStr.split(' ');
  const [hours, minutes] = rawTime.split(':').map(Number);
  let h = hours;
  if (period === 'PM' && hours !== 12) h += 12;
  if (period === 'AM' && hours === 12) h = 0;
  return h + (minutes || 0) / 60;
}

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    fetch('/api/appointments', { cache: 'no-store' })
      .then((r) => r.json())
      .then(setAppointments);
  }, []);

  // Compute week
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + weekOffset * 7);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  function isSameDay(a: Date, b: Date) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function getAptsForDay(day: Date) {
    return appointments.filter((a) => {
      const aptDate = new Date(a.date + 'T00:00:00');
      return isSameDay(aptDate, day);
    });
  }

  const monthLabel = startOfWeek.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Calendar Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">{monthLabel}</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setWeekOffset((w) => w - 1)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => setWeekOffset(0)}
              className="px-4 py-1.5 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => setWeekOffset((w) => w + 1)}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden shadow-sm">
          {/* Day Headers */}
          <div className="grid grid-cols-8 border-b border-gray-200 dark:border-zinc-800">
            <div className="py-3 px-4 text-xs text-gray-400 font-medium" />
            {weekDays.map((day, i) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div key={i} className="py-3 text-center border-l border-gray-100 dark:border-zinc-800">
                  <p className="text-xs font-medium text-gray-400">{DAYS[i]}</p>
                  <p
                    className={`text-sm font-bold mt-0.5 w-7 h-7 rounded-full flex items-center justify-center mx-auto ${
                      isToday
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {day.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Time Grid */}
          <div className="overflow-y-auto max-h-[520px]">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-8 border-b border-gray-100 dark:border-zinc-800/60 min-h-[72px]"
              >
                {/* Hour label */}
                <div className="py-2 px-3 text-xs text-gray-400 flex items-start gap-1 border-r border-gray-100 dark:border-zinc-800">
                  <Clock size={11} className="mt-0.5 shrink-0" />
                  {hour === 12 ? '12 PM' : hour < 12 ? `${hour} AM` : `${hour - 12} PM`}
                </div>
                {/* Day cells */}
                {weekDays.map((day, di) => {
                  const dayApts = getAptsForDay(day).filter((a) => {
                    const h = parseTimeToHour(a.time);
                    return Math.floor(h) === hour;
                  });
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div
                      key={di}
                      className={`border-l border-gray-100 dark:border-zinc-800 p-1 space-y-1 ${
                        isToday ? 'bg-blue-50/30 dark:bg-blue-900/5' : ''
                      }`}
                    >
                      {dayApts.map((apt) => (
                        <button
                          key={apt.id}
                          onClick={() => setSelectedApt(apt)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-all hover:shadow-sm ${
                            STATUS_COLORS[apt.status]
                          }`}
                        >
                          <p className="font-semibold truncate">{apt.patientName}</p>
                          <p className="opacity-70 truncate">{apt.service}</p>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Selected Appointment Tooltip */}
        {selectedApt && (
          <div className="fixed bottom-6 right-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-4 w-64 z-50">
            <div className="flex items-start justify-between mb-3">
              <p className="font-bold text-sm text-gray-800 dark:text-gray-100">
                {selectedApt.patientName}
              </p>
              <button
                onClick={() => setSelectedApt(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xs"
              >
                ✕
              </button>
            </div>
            <div className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400">
              <p><span className="font-medium text-gray-800 dark:text-gray-200">Service:</span> {selectedApt.service}</p>
              <p><span className="font-medium text-gray-800 dark:text-gray-200">Time:</span> {selectedApt.time} · {selectedApt.duration}min</p>
              <p><span className="font-medium text-gray-800 dark:text-gray-200">Status:</span> {selectedApt.status}</p>
              <p className="pt-1 border-t border-gray-100 dark:border-zinc-800 italic text-gray-500 dark:text-gray-400">
                {selectedApt.triageNotes}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
