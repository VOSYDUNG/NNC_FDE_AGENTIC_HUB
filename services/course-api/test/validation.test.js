import test from 'node:test';
import assert from 'node:assert/strict';
import { salesLeadSchema, bookingSchema } from '../src/validation.js';

test('Bài 13 accepts ABS grader fields', () => {
  const result = salesLeadSchema.safeParse({
    ho_ten: 'Khách Kiểm Thử ABS 887YH',
    email: 'kiem-thu-bai13@agentboss.vn',
    dien_thoai: '0983458345'
  });
  assert.equal(result.success, true);
});

test('Bài 13 rejects missing standard field', () => {
  const result = salesLeadSchema.safeParse({ ho_ten: 'A', email: 'bad', dien_thoai: '' });
  assert.equal(result.success, false);
});

test('Bài 12 accepts structured booking', () => {
  const result = bookingSchema.safeParse({
    requesterName: 'Nguyễn Văn A', requesterEmail: 'a@example.com', department: 'Kho', role: 'Quản lý',
    meetingType: 'Review quy trình', projectName: 'Đối soát giao nhận', objective: 'Làm rõ điểm nghẽn trong đối soát.',
    expectedOutput: 'Chốt workflow và owner cho pilot.', currentProblem: 'Dữ liệu nằm ở nhiều bảng và chưa đồng nhất.',
    priority: 'normal', proposedTime1: '2026-07-15T09:00:00+07:00', proposedTime2: '2026-07-15T10:00:00+07:00',
    proposedTime3: '2026-07-16T09:00:00+07:00', meetingMode: 'google_meet', safetyConfirmed: true
  });
  assert.equal(result.success, true);
});
