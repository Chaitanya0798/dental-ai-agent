import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { streamText, tool, convertToModelMessages, zodSchema, LanguageModel } from 'ai';
import { z } from 'zod';
import { CLINIC_CONFIG, DENTAL_SERVICES, DOCTORS } from '@/lib/config';
import { cal } from '@/lib';

export const maxDuration = 30;

// Resolve provider and model from environment variables
const provider = process.env.AI_PROVIDER || 'google';
const modelId = process.env.AI_MODEL || (provider === 'google' ? 'gemini-2.5-flash' : 'gpt-4o-mini');

const getModel = (): LanguageModel => {
  console.log(`[AI] Initializing provider: ${provider}, model: ${modelId}`);
  if (provider === 'openai') {
    return openai(modelId) as any;
  }
  // For Google, sometimes using the default helper is enough
  return google(modelId) as any;
};

const serviceNames = DENTAL_SERVICES.map((s) => s.name).join(', ');
const doctorNames = DOCTORS.map((d) => `${d.name} (${d.title})`).join(', ');

export async function POST(req: Request) {
  const { messages } = await req.json();

  // Robust manual conversion: ensure messages match ModelMessage[] schema.
  // We use content: string for user/system messages in this SDK version.
  const coreMessages = messages.map((m: any) => {
    let textContent = '';

    if (typeof m.content === 'string') {
      textContent = m.content;
    } else if (Array.isArray(m.parts)) {
      textContent = m.parts
        .filter((p: any) => p.type === 'text')
        .map((p: any) => p.text)
        .join('');
    } else if (Array.isArray(m.content)) {
      textContent = m.content
        .filter((p: any) => p.type === 'text')
        .map((p: any) => p.text)
        .join('');
    }

    return {
      role: m.role || 'user',
      content: textContent || '',
    };
  });

  console.log('[AI] Converted messages Sample:', JSON.stringify(coreMessages[0]).substring(0, 100));

  const result = streamText({
    model: getModel(),
    system: `You are SmileOS, a friendly and professional AI dental assistant for ${CLINIC_CONFIG.name}.
Phone: ${CLINIC_CONFIG.phone}. Doctors: ${doctorNames}.

Your responsibilities:
1. Warmly greet and empathize. Ask about symptoms: location, pain level (1-10), sensitivity to hot/cold, duration.
2. Classify urgency — Emergency (pain 8-10, swelling, trauma), Urgent (pain 4-7, lost filling), Routine (cleaning, cosmetic, check-up).
3. Emergency: tell them to call ${CLINIC_CONFIG.phone} immediately AND offer to book the next available slot.
4. Once you understand their issue, naturally offer to show available appointment slots.
5. Available services: ${serviceNames}.
6. When the user wants to book, use the get_available_slots tool to fetch real slots and show them.
7. Never diagnose. Keep replies to 2-3 sentences. Be warm and professional.`,

    messages: coreMessages,
    ...(({ maxSteps: 5 }) as any), // allow AI to continue after tool calls

    tools: {
      get_available_slots: tool({
        description:
          'Fetch available appointment slots from the clinic calendar. Call this when the patient wants to schedule an appointment.',
        inputSchema: zodSchema(z.object({
          doctorId: z
            .string()
            .default('dr-smith')
            .describe('Doctor ID: dr-smith or dr-patel'),
          days: z.number().default(5).describe('How many days ahead to show'),
        })),
        execute: async ({ doctorId, days }: any) => {
          const startDate = new Date().toISOString().split('T')[0];
          const endDate = new Date(Date.now() + days * 86400000)
            .toISOString()
            .split('T')[0];
          const slots = await cal.getAvailableSlots(startDate, endDate, doctorId);
          return slots.slice(0, 8).map((s) => ({
            slotId: s.slotId,
            date: s.date,
            time: s.time,
            doctorId: s.doctorId,
            time24: s.time24,
          }));
        },
      }),

      classify_urgency: tool({
        description:
          "Classify the urgency of a patient's dental issue based on their described symptoms.",
        inputSchema: zodSchema(z.object({
          symptoms: z.string().describe("The patient's described symptoms"),
          painScore: z
            .number()
            .min(0)
            .max(10)
            .optional()
            .describe('Pain score 0-10'),
        })),
        execute: async ({
          symptoms,
          painScore,
        }: any) => {
          const syms = symptoms.toLowerCase();
          const score = painScore ?? 0;
          let urgency: 'emergency' | 'urgent' | 'routine' = 'routine';
          let callImmediately = false;

          if (
            score >= 8 ||
            syms.includes('swelling') ||
            syms.includes('trauma') ||
            syms.includes('knocked out')
          ) {
            urgency = 'emergency';
            callImmediately = true;
          } else if (
            score >= 4 ||
            syms.includes('lost filling') ||
            syms.includes('broken') ||
            syms.includes('chipped') ||
            syms.includes('lost filling')
          ) {
            urgency = 'urgent';
          }

          return {
            urgency,
            callImmediately,
            recommendedDays:
              urgency === 'emergency' ? 0 : urgency === 'urgent' ? 2 : 14,
          };
        },
      }),
    },
  });

  return result.toUIMessageStreamResponse();
}
