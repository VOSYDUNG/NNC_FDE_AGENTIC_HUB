import { z } from 'zod';

const optionalText = (max) => z.string().trim().max(max).optional().default('');

export const salesLeadSchema = z.object({
  ho_ten: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  dien_thoai: z.string().trim().min(8).max(30),
  campaign_slug: optionalText(80),
  source: optionalText(80)
});

export const bookingSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterEmail: z.string().trim().email().max(254),
  department: optionalText(100),
  role: optionalText(100),
  meetingType: z.string().trim().min(2).max(100),
  projectName: z.string().trim().min(3).max(180),
  objective: z.string().trim().min(10).max(1600),
  expectedOutput: z.string().trim().min(10).max(1600),
  currentProblem: z.string().trim().min(10).max(2200),
  priority: z.enum(['normal', 'high', 'critical']).default('normal'),
  deadline: optionalText(40),
  attendees: optionalText(500),
  documentLink: z.union([z.literal(''), z.string().url().max(500)]).optional().default(''),
  sensitiveData: z.coerce.boolean().default(false),
  proposedTime1: z.string().min(1).max(80),
  proposedTime2: z.string().min(1).max(80),
  proposedTime3: z.string().min(1).max(80),
  meetingMode: z.enum(['google_meet', 'onsite']).default('google_meet'),
  safetyConfirmed: z.coerce.boolean()
}).refine((value) => value.safetyConfirmed === true, {
  message: 'Cần xác nhận an toàn dữ liệu.',
  path: ['safetyConfirmed']
});

export function normalizePhone(value) {
  return String(value ?? '').replace(/[\s().-]/g, '');
}
