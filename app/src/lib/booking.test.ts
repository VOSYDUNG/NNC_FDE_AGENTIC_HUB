import { describe, expect, it } from 'vitest';
import { bookingSchema } from './booking';

describe('bookingSchema', () => {
  it('accepts a valid internal meeting request', () => {
    const result = bookingSchema.safeParse({
      requesterName: 'Nguyễn Văn A', requesterEmail: 'a@example.com', department: 'Kho', role: 'Quản lý',
      meetingType: 'Review quy trình', projectName: 'Đối soát giao nhận', objective: 'Làm rõ điểm nghẽn trong đối soát.',
      expectedOutput: 'Chốt workflow và owner cho pilot.', currentProblem: 'Dữ liệu đang nằm ở nhiều bảng khác nhau.',
      priority: 'normal', deadline: '', attendees: '', documentLink: '', sensitiveData: false,
      proposedTime1: '2026-07-15T09:00', proposedTime2: '2026-07-15T10:00', proposedTime3: '2026-07-16T09:00',
      meetingMode: 'google_meet', safetyConfirmed: true
    });
    expect(result.success).toBe(true);
  });

  it('rejects a request without safety confirmation', () => {
    const result = bookingSchema.safeParse({ safetyConfirmed: false });
    expect(result.success).toBe(false);
  });
});
