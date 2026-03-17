'use client';

import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Bot, Send, User, CalendarCheck, X, CheckCircle } from 'lucide-react';

interface TimeSlot {
  slotId: string;
  date: string;
  time: string;
  time24: string;
  doctorId: string;
}

type BookingStep = 'chat' | 'slots' | 'details' | 'confirmed';

// Create transport once outside component so it's stable across renders
// DefaultChatTransport defaults to '/api/chat' when no options given
const chatTransport = new DefaultChatTransport({ api: '/api/chat' });

export default function ChatInterface() {
  const { messages, status, sendMessage } = useChat({ transport: chatTransport });
  const isLoading = status === 'submitted' || status === 'streaming';
  const [input, setInput] = useState('');

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage({ role: 'user', parts: [{ type: 'text', text: input }] });
    setInput('');
  };

  const appendSuggestion = (text: string) => {
    sendMessage({ role: 'user', parts: [{ type: 'text', text }] });
  };

  const bottomRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<BookingStep>('chat');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', reason: '' });
  const [confirmedApt, setConfirmedApt] = useState<{
    date: string;
    time: string;
    name: string;
  } | null>(null);
  const [showBooking, setShowBooking] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Detect booking intent from last AI message
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    const lastContent = lastMsg?.parts
      ?.filter(p => p.type === 'text')
      .map(p => (p as any).text)
      .join('') || '';
      
    if (
      lastMsg?.role === 'assistant' &&
      (lastContent.toLowerCase().includes('schedule') ||
        lastContent.toLowerCase().includes('appointment') ||
        lastContent.toLowerCase().includes('book') ||
        lastContent.toLowerCase().includes('available'))
    ) {
      if (!showBooking) setShowBooking(true);
    }
  }, [messages, showBooking]);

  async function loadSlots() {
    const res = await fetch('/api/book');
    const data = await res.json();
    setSlots(data);
    setStep('slots');
  }

  async function confirmBooking() {
    if (!selectedSlot) return;
    const res = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        patientName: form.name,
        patientEmail: form.email,
        patientPhone: form.phone,
        service: form.reason || 'General Consultation',
        date: selectedSlot.date,
        time: selectedSlot.time,
        time24: selectedSlot.time24,
        slotId: selectedSlot.slotId,
        doctorId: selectedSlot.doctorId,
        urgency: 'routine',
        triageNotes: `Reason: ${form.reason}. Booked via AI Assistant.`,
      }),
    });
    if (res.ok) {
      setConfirmedApt({ date: selectedSlot.date, time: selectedSlot.time, name: form.name });
      setStep('confirmed');
    }
  }

  function formatDate(d: string) {
    const date = new Date(d + 'T00:00:00');
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    if (d === today) return 'Today';
    if (d === tomorrow) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  const slotsByDate = slots.reduce<Record<string, TimeSlot[]>>((acc, slot) => {
    acc[slot.date] = [...(acc[slot.date] || []), slot];
    return acc;
  }, {});

  return (
    <div className="relative flex flex-col h-[640px] w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl shadow-2xl rounded-3xl overflow-hidden border border-gray-100 dark:border-zinc-800">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 dark:border-zinc-800 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
          <Bot size={18} className="text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-white">SmileOS AI Assistant</h2>
          <p className="text-xs text-blue-100">Dr. Smith's Dental • Always Available</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-xs text-blue-100">Online</span>
        </div>
      </div>

      {/* Main Content */}
      {step === 'chat' && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-8">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center">
                  <Bot size={28} className="text-blue-500" />
                </div>
                <div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 text-base">
                    Hi, I&apos;m your SmileOS assistant!
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-xs">
                    Tell me what&apos;s bothering you or what service you need — I&apos;ll help you get care fast.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {[
                    'I have a toothache 😣',
                    'Book a cleaning 🦷',
                    'Emergency visit 🚨',
                    'Ask a question 💬',
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => appendSuggestion(suggestion)}
                      className="text-xs px-3 py-1.5 rounded-full border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => {
              // Extract text parts — skip rendering if there's no visible text (e.g. tool-call only messages)
              const textParts = m.parts?.filter((p: any) => p.type === 'text' && p.text?.trim()) ?? [];
              if (textParts.length === 0) return null;

              return (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`flex gap-2.5 max-w-[85%] ${
                      m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        m.role === 'user'
                          ? 'bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-gray-300'
                          : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow'
                      }`}
                    >
                      {m.role === 'user' ? <User size={13} /> : <Bot size={13} />}
                    </div>
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-blue-600 text-white rounded-tr-sm'
                          : 'bg-gray-100 dark:bg-zinc-800 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                      }`}
                    >
                      {textParts.map((p: any, i: number) => (
                        <span key={i}>{p.text}</span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-2.5 max-w-[85%]">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow shrink-0">
                    <Bot size={13} />
                  </div>
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-zinc-800 flex gap-1 items-center">
                    {[0, 150, 300].map((delay) => (
                      <div
                        key={delay}
                        className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Book Appointment Banner */}
          {showBooking && messages.length > 0 && (
            <div className="mx-4 mb-2">
              <button
                onClick={loadSlots}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:opacity-90 transition-opacity shadow-md shadow-blue-500/25"
              >
                <CalendarCheck size={16} />
                Book an Appointment
              </button>
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms or ask a question..."
                className="flex-1 bg-gray-100 dark:bg-zinc-800 border-0 text-gray-900 dark:text-gray-100 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-gray-400"
              />
              <button
                type="submit"
                disabled={isLoading || !input?.trim()}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-40 shrink-0"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </>
      )}

      {/* Slot Selection Step */}
      {step === 'slots' && (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100">Available Slots</h3>
              <p className="text-xs text-gray-500 mt-0.5">Select a convenient time</p>
            </div>
            <button onClick={() => setStep('chat')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><X size={18} /></button>
          </div>

          {Object.entries(slotsByDate).map(([date, daySlots]) => (
            <div key={date}>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                {formatDate(date)}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {daySlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => setSelectedSlot(slot)}
                    className={`py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      selectedSlot?.date === slot.date && selectedSlot?.time === slot.time
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/25'
                        : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-gray-300 hover:border-blue-400'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={() => selectedSlot && setStep('details')}
            disabled={!selectedSlot}
            className="w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-40 mt-2"
          >
            Continue →
          </button>
        </div>
      )}

      {/* Patient Details Step */}
      {step === 'details' && (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800 dark:text-gray-100">Your Details</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {selectedSlot && `${formatDate(selectedSlot.date)} at ${selectedSlot.time}`}
              </p>
            </div>
            <button onClick={() => setStep('slots')} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"><X size={18} /></button>
          </div>

          {[
            { key: 'name', label: 'Full Name *', placeholder: 'Jane Smith', type: 'text' },
            { key: 'email', label: 'Email', placeholder: 'jane@example.com', type: 'email' },
            { key: 'phone', label: 'Phone', placeholder: '(555) 000-0000', type: 'tel' },
            { key: 'reason', label: 'Reason for Visit', placeholder: 'e.g. Toothache, Cleaning...', type: 'text' },
          ].map((field) => (
            <div key={field.key}>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">
                {field.label}
              </label>
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={form[field.key as keyof typeof form]}
                onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                className="w-full bg-gray-100 dark:bg-zinc-800 rounded-xl px-4 py-2.5 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-gray-400"
              />
            </div>
          ))}

          <button
            onClick={confirmBooking}
            disabled={!form.name.trim()}
            className="w-full py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-40 mt-2"
          >
            Confirm Appointment
          </button>
        </div>
      )}

      {/* Confirmed Step */}
      {step === 'confirmed' && confirmedApt && (
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center space-y-5">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center">
            <CheckCircle size={32} className="text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">Appointment Confirmed!</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {confirmedApt.name}, you&apos;re all set.
            </p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-4 w-full text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Date</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">
                {formatDate(confirmedApt.date)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Time</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">{confirmedApt.time}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Provider</span>
              <span className="font-medium text-gray-800 dark:text-gray-100">Dr. Smith</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">A calendar invite will be sent to your email.</p>
          <button
            onClick={() => { setStep('chat'); setShowBooking(false); setSelectedSlot(null); setForm({ name: '', email: '', phone: '', reason: '' }); }}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Back to chat
          </button>
        </div>
      )}
    </div>
  );
}
