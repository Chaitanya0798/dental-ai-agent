// ─── Google Calendar Adapter Stub ─────────────────────────────────────────────
// Replace the implementations below with real Google Calendar API calls.
// Guide: https://developers.google.com/calendar/api/quickstart/nodejs
//
// Setup:
// 1. Create a Google Cloud Project, enable Calendar API
// 2. Create a Service Account and download JSON key
// 3. Share clinic calendar with the service account email
// 4. Add to .env.local:
//    GOOGLE_CALENDAR_ID=your-calendar-id@group.calendar.google.com
//    GOOGLE_SERVICE_ACCOUNT_EMAIL=service@project.iam.gserviceaccount.com
//    GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."
//
// 5. `npm install googleapis`
// 6. Uncomment the imports below.

import { google } from 'googleapis';
import { WORKING_HOURS } from '../config';

const getCalendarAuth = () => {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || !process.env.GOOGLE_PRIVATE_KEY) {
    return null;
  }
  return new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/calendar']
  });
};

const getCalendarClient = () => {
  const auth = getCalendarAuth();
  if (!auth) throw new Error('Google Calendar credentials missing.');
  return google.calendar({ version: 'v3', auth });
};

const getCalendarId = () => {
  const id = process.env.GOOGLE_CALENDAR_ID;
  if (!id) throw new Error('GOOGLE_CALENDAR_ID is missing in .env.local');
  return id;
};

import { TimeSlot } from '../types';
import { ICalendarService } from '../services/interfaces';

export const googleCalendarAdapter: ICalendarService = {
  async getAvailableSlots(
    startDate: string,
    endDate: string,
    doctorId: string
  ): Promise<TimeSlot[]> {
    const calendar = getCalendarClient();
    const calendarId = getCalendarId();

    // 1. Fetch all events within the date range
    const timeMin = new Date(`${startDate}T00:00:00`).toISOString();
    const timeMax = new Date(`${endDate}T23:59:59`).toISOString();

    const { data } = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const busyEvents = data.items || [];
    const busySlotIds = new Set(
      busyEvents
        .map(e => e.extendedProperties?.private?.slotId)
        .filter(Boolean)
    );

    // 2. Generate all possible slots and filter out busy ones
    const slots: TimeSlot[] = [];
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    const cursor = new Date(start);

    while (cursor <= end) {
      const dateStr = cursor.toISOString().split('T')[0];
      const d = new Date(dateStr + 'T00:00:00');

      if (WORKING_HOURS.workDays.includes(d.getDay())) {
        for (let h = WORKING_HOURS.startHour; h < WORKING_HOURS.endHour; h++) {
          for (let m = 0; m < 60; m += WORKING_HOURS.slotIntervalMinutes) {
            const time24 = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
            const slotId = `${dateStr}T${time24}_${doctorId}`;

            const startDateTime = new Date(`${dateStr}T${time24}:00`).getTime();
            const endDateTime = startDateTime + (WORKING_HOURS.slotIntervalMinutes * 60000);

            // Check if this slot overlaps with any calendar event that doesn't have a slotId
            const hasOverlap = busyEvents.some(event => {
              const eventStart = new Date(event.start?.dateTime || event.start?.date || 0).getTime();
              const eventEnd = new Date(event.end?.dateTime || event.end?.date || 0).getTime();
              return (startDateTime >= eventStart && startDateTime < eventEnd) ||
                (endDateTime > eventStart && endDateTime <= eventEnd);
            });

            if (!busySlotIds.has(slotId) && !hasOverlap) {
              const period = h < 12 ? 'AM' : 'PM';
              const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h;
              slots.push({
                slotId,
                date: dateStr,
                time: `${displayH}:${m.toString().padStart(2, '0')} ${period}`,
                time24,
                doctorId,
                isAvailable: true,
              });
            }
          }
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    return slots;
  },

  async blockSlot(slotId: string): Promise<void> {
    const calendar = getCalendarClient();
    const calendarId = getCalendarId();

    // Parse slotId (e.g. "2026-03-16T09:00_dr-smith")
    const [datePart, timeAndDoctor] = slotId.split('T');
    const [time24] = timeAndDoctor.split('_');

    const startDateTime = new Date(`${datePart}T${time24}:00`);
    const endDateTime = new Date(startDateTime.getTime() + (WORKING_HOURS.slotIntervalMinutes * 60000));

    await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: `Reserved Appointment - ${slotId.split('_')[1]}`,
        start: { dateTime: startDateTime.toISOString() },
        end: { dateTime: endDateTime.toISOString() },
        extendedProperties: { private: { slotId } },
      },
    });
  },

  async freeSlot(slotId: string): Promise<void> {
    const calendar = getCalendarClient();
    const calendarId = getCalendarId();

    const { data } = await calendar.events.list({
      calendarId,
      privateExtendedProperty: [`slotId=${slotId}`],
    });

    if (data.items && data.items.length > 0) {
      await calendar.events.delete({
        calendarId,
        eventId: data.items[0].id!,
      });
    }
  },

  async isSlotAvailable(slotId: string): Promise<boolean> {
    const calendar = getCalendarClient();
    const calendarId = getCalendarId();

    const { data } = await calendar.events.list({
      calendarId,
      privateExtendedProperty: [`slotId=${slotId}`],
    });

    return !data.items || data.items.length === 0;
  },
};
