import { z } from 'zod';

export const bookingSchema = z.object({
  requesterName: z.string().trim().min(2).max(100),
  requesterEmail: z.string().trim().email().max(200),
  department: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(100),
  meetingType: z.string().trim().min(2).max(100),
  projectName: z.string().trim().min(3).max(160),
  objective: z.string().trim().min(10).max(1200),
  expectedOutput: z.string().trim().min(10).max(1200),
  currentProblem: z.string().trim().min(10).max(1800),
  priority: z.enum(['normal', 'high', 'critical']),
  deadline: z.string().max(40),
  attendees: z.string().max(500),
  documentLink: z.union([z.literal(''), z.string().url().max(500)]),
  sensitiveData: z.boolean(),
  proposedTime1: z.string().min(1),
  proposedTime2: z.string().min(1),
  proposedTime3: z.string().min(1),
  meetingMode: z.enum(['google_meet', 'onsite']),
  safetyConfirmed: z.literal(true)
});

export type BookingInput = z.infer<typeof bookingSchema>;
