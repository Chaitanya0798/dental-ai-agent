import { Resend } from 'resend';
import { Appointment } from '../types';
import { INotificationService } from '../services/interfaces';
import { CLINIC_CONFIG } from '../config';

const getResendClient = () => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
};

export const resendNotificationAdapter: INotificationService = {
  async sendConfirmation(appointment: Appointment) {
    const resend = getResendClient();
    if (!resend) {
      console.warn('Resend API Key missing. Skipping email confirmation.');
      return;
    }

    const doctorName = appointment.doctor || (appointment.doctorId === 'dr-smith' ? 'Dr. Sarah Smith' : 'Dr. Raj Patel');

    await resend.emails.send({
      from: `SmileOS Dental <onboarding@resend.dev>`,
      to: [appointment.patientEmail],
      subject: `Appointment Confirmed: ${CLINIC_CONFIG.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Appointment Confirmed!</h2>
          <p>Hi ${appointment.patientName},</p>
          <p>Your appointment for <strong>${appointment.service}</strong> with ${doctorName} is confirmed.</p>
          <ul>
            <li><strong>Date:</strong> ${appointment.date}</li>
            <li><strong>Time:</strong> ${appointment.time}</li>
          </ul>
          <p>If you need to reschedule or cancel, please contact us at ${CLINIC_CONFIG.phone}.</p>
          <p>Best regards,<br/>The team at ${CLINIC_CONFIG.name}</p>
        </div>
      `,
    });
  },

  async sendReminder(appointment: Appointment) {
    const resend = getResendClient();
    if (!resend) return;

    const doctorName = appointment.doctor || (appointment.doctorId === 'dr-smith' ? 'Dr. Sarah Smith' : 'Dr. Raj Patel');

    await resend.emails.send({
      from: `SmileOS Dental <onboarding@resend.dev>`,
      to: [appointment.patientEmail],
      subject: `Reminder: Upcoming Appointment at ${CLINIC_CONFIG.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Appointment Reminder</h2>
          <p>Hi ${appointment.patientName},</p>
          <p>This is a friendly reminder of your appointment for <strong>${appointment.service}</strong> with ${doctorName} tomorrow.</p>
          <ul>
            <li><strong>Date:</strong> ${appointment.date}</li>
            <li><strong>Time:</strong> ${appointment.time}</li>
          </ul>
          <p>We look forward to seeing you!</p>
          <p>Best regards,<br/>The team at ${CLINIC_CONFIG.name}</p>
        </div>
      `,
    });
  },

  async sendCancellation(appointment: Appointment) {
    const resend = getResendClient();
    if (!resend) return;

    await resend.emails.send({
      from: `SmileOS Dental <onboarding@resend.dev>`,
      to: [appointment.patientEmail],
      subject: `Appointment Cancelled: ${CLINIC_CONFIG.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Appointment Cancelled</h2>
          <p>Hi ${appointment.patientName},</p>
          <p>Your appointment for <strong>${appointment.service}</strong> on ${appointment.date} at ${appointment.time} has been successfully cancelled.</p>
          <p>If you would like to reschedule, please visit our website or call us at ${CLINIC_CONFIG.phone}.</p>
          <p>Best regards,<br/>The team at ${CLINIC_CONFIG.name}</p>
        </div>
      `,
    });
  },
};
