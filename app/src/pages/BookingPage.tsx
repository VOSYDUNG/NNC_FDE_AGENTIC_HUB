import { useMemo, useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import type { RuntimeConfig } from '../config/types';
import { getFirebaseServices } from '../lib/firebase';
import { bookingSchema, type BookingInput } from '../lib/booking';
import { playHoverSound, playClickSound } from '../lib/sound';

function UrgencyBlock({ context, priority, children, className = '' }: { context: 'data'|'time'|'target'|'action', priority: string, children: React.ReactNode, className?: string }) {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (priority === 'normal') {
      setIsActive(false);
      return;
    }
    const threshold = priority === 'critical' ? 0.8 : 0.4;
    const roll = () => setIsActive(Math.random() < threshold);
    roll();
    const interval = setInterval(roll, 2000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [priority]);

  return (
    <div className={`urgency-block context-${context} ${isActive ? 'is-active' : ''} ${className}`}>
      {children}
    </div>
  );
}
const initial: BookingInput = {
  requesterName: '', requesterEmail: '', department: '', role: '', meetingType: 'Khảo sát bài toán',
  projectName: '', objective: '', expectedOutput: '', currentProblem: '', priority: 'normal', deadline: '',
  attendees: '', documentLink: '', sensitiveData: false, proposedTime1: '', proposedTime2: '', proposedTime3: '',
  meetingMode: 'google_meet', safetyConfirmed: true
};

export function BookingPage({ config }: { config: RuntimeConfig }) {
  const services = useMemo(() => getFirebaseServices(config), [config]);
  const [user, setUser] = useState<User | null>(null);
  const [form, setForm] = useState<BookingInput>(initial);
  const [status, setStatus] = useState<string>('');
  const [statusType, setStatusType] = useState<'success' | 'error' | ''>('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [dropDistance, setDropDistance] = useState(1500);

  const titleText = "Đặt lịch làm việc cùng R&D";
  const subtitleText = "Đề xuất thời gian và gửi trước tài liệu nghiên cứu trước cuộc họp. Vui lòng điền thông tin chi tiết dưới đây để bộ phận chuyên trách sắp xếp lịch.";
  
  const titleFallFlags = useMemo(() => titleText.split('').map(() => Math.random() < 0.6), []);
  const subtitleFallFlags = useMemo(() => subtitleText.split('').map(() => Math.random() < 0.6), []);

  useEffect(() => {
    if (form.priority === 'critical') {
      if (sectionRef.current) {
        const heading = sectionRef.current.querySelector('.page-heading');
        if (heading) {
          const distance = sectionRef.current.getBoundingClientRect().bottom - heading.getBoundingClientRect().bottom;
          setDropDistance(distance - 40); // 40px padding to rest nicely above the edge
        }
      }
      setShake(true);
      const t = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(t);
    }
  }, [form.priority]);

  useEffect(() => services ? onAuthStateChanged(services.auth, setUser) : undefined, [services]);
  useEffect(() => {
    if (user?.email) {
      setForm((v) => ({ 
        ...v, 
        requesterName: user.displayName || v.requesterName, 
        requesterEmail: user.email || v.requesterEmail 
      }));
    }
  }, [user]);

  const update = <K extends keyof BookingInput>(key: K, value: BookingInput[K]) => setForm((v) => ({ ...v, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    playClickSound();
    setStatus('');
    setStatusType('');
    const parsed = bookingSchema.safeParse(form);
    if (!parsed.success) {
      setStatus(`Thông tin chưa hợp lệ: ${parsed.error.issues[0]?.message ?? 'kiểm tra lại form'}`);
      setStatusType('error');
      return;
    }
    if (!user) {
      setStatus('Vui lòng đăng nhập Google trước khi gửi yêu cầu.');
      setStatusType('error');
      return;
    }
    if (user.email !== parsed.data.requesterEmail) {
      setStatus('Email người đề xuất phải trùng khớp với tài khoản đăng nhập.');
      setStatusType('error');
      return;
    }
    const apiBase = config.backend?.publicApiBaseUrl?.replace(/\/$/, '');
    if (!apiBase) {
      setStatus('Hệ thống xử lý lịch đang bảo trì, vui lòng liên hệ quản trị viên.');
      setStatusType('error');
      return;
    }
    setBusy(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`${apiBase}/api/bai12/booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(parsed.data)
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Lỗi HTTP ${res.status}`);
      }
      setStatus('Đã gửi đề xuất lịch thành công! Hệ thống tự động ghi nhận.');
      setStatusType('success');
      setForm(initial);
    } catch (err: any) {
      setStatus(err.message || 'Không thể gửi đề xuất lịch.');
      setStatusType('error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section 
      ref={sectionRef} 
      className={`section-pad booking-page priority-${form.priority} ${shake ? 'screen-shake' : ''}`}
      style={{ '--drop-distance': `${dropDistance}px` } as React.CSSProperties}
    >
      <div className="urgency-ambient-overlay"></div>
      <div className="page-heading">
        <span className="section-kicker">LỊCH LÀM VIỆC &amp; HỢP TÁC</span>
        <h1 className="animated-heading">
          {titleText.split('').map((char, i) => (
            <span key={`t-${i}`} className={`letter ${char === ' ' ? 'space' : ''} ${titleFallFlags[i] ? 'will-fall' : 'will-stay'}`} style={{ '--i': i } as React.CSSProperties}>
              {char}
            </span>
          ))}
        </h1>
        <p className="animated-heading subtitle">
          {subtitleText.split('').map((char, i) => (
            <span key={`s-${i}`} className={`letter ${char === ' ' ? 'space' : ''} ${subtitleFallFlags[i] ? 'will-fall' : 'will-stay'}`} style={{ '--i': i } as React.CSSProperties}>
              {char}
            </span>
          ))}
        </p>
      </div>

      {!services && (
        <div className="notice warning">
          <strong>Thông báo hệ thống:</strong> Kết nối dịch vụ đồng bộ lịch tạm thời gián đoạn. Vui lòng quay lại sau ít phút.
        </div>
      )}

      <div className="auth-strip">
        {user ? (
          <>
            <span>Chào mừng, <strong>{user.email}</strong></span>
            <button 
              type="button" 
              className="text-button" 
              onMouseEnter={playHoverSound}
              onClick={() => {
                playClickSound();
                if (services) signOut(services.auth);
              }}
            >
              Đăng xuất
            </button>
          </>
        ) : (
          <button 
            type="button" 
            className="button secondary" 
            disabled={!services} 
            onMouseEnter={playHoverSound}
            onClick={() => {
              playClickSound();
              if (services) signInWithPopup(services.auth, services.googleProvider);
            }}
          >
            Đăng nhập Google để xác thực
          </button>
        )}
      </div>

      <form className="booking-form" onSubmit={submit}>
        <fieldset className="half-col">
          <legend>📋 1. Thông tin người đề xuất</legend>
          <div className="form-grid">
            <UrgencyBlock context="data" priority={form.priority}><label>Họ tên<input value={form.requesterName} onChange={(e) => update('requesterName', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="data" priority={form.priority}><label>Email liên hệ<input type="email" value={form.requesterEmail} onChange={(e) => update('requesterEmail', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="data" priority={form.priority}><label>Phòng ban / Bộ phận<input value={form.department} onChange={(e) => update('department', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="data" priority={form.priority}><label>Vai trò / Chức vụ<input value={form.role} onChange={(e) => update('role', e.target.value)} required /></label></UrgencyBlock>
          </div>
        </fieldset>

        <fieldset className="half-col">
          <legend>📅 2. Đề xuất khung giờ họp</legend>
          <div className="form-grid">
            <UrgencyBlock context="time" priority={form.priority}><label>Khung giờ đề xuất 1<input type="datetime-local" value={form.proposedTime1} onChange={(e) => update('proposedTime1', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="time" priority={form.priority}><label>Khung giờ đề xuất 2<input type="datetime-local" value={form.proposedTime2} onChange={(e) => update('proposedTime2', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="time" priority={form.priority}><label>Khung giờ đề xuất 3<input type="datetime-local" value={form.proposedTime3} onChange={(e) => update('proposedTime3', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="time" priority={form.priority}>
              <label>Hình thức họp
                <select value={form.meetingMode} onChange={(e) => update('meetingMode', e.target.value as BookingInput['meetingMode'])}>
                  <option value="google_meet">Trực tuyến (Google Meet)</option>
                  <option value="onsite">Trực tiếp (Onsite tại văn phòng)</option>
                </select>
              </label>
            </UrgencyBlock>
          </div>
        </fieldset>

        <fieldset>
          <legend>🎯 3. Nội dung &amp; Mục tiêu trao đổi</legend>
          <div className="form-grid">
            <UrgencyBlock context="target" priority={form.priority}>
              <label>Mục đích cuộc họp
                <select value={form.meetingType} onChange={(e) => update('meetingType', e.target.value)}>
                  {(config.booking.meetingTypes ?? []).map((m) => <option key={m.name}>{m.name}</option>)}
                </select>
              </label>
            </UrgencyBlock>
            <UrgencyBlock context="target" priority={form.priority}><label>Tên dự án / Chủ đề trao đổi<input value={form.projectName} onChange={(e) => update('projectName', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="target" priority={form.priority} className="wide"><label className="wide">Mục tiêu cụ thể mong muốn đạt được<textarea value={form.objective} onChange={(e) => update('objective', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="target" priority={form.priority} className="wide"><label className="wide">Kết quả đầu ra kỳ vọng<textarea value={form.expectedOutput} onChange={(e) => update('expectedOutput', e.target.value)} required /></label></UrgencyBlock>
            <UrgencyBlock context="target" priority={form.priority} className="wide"><label className="wide">Vấn đề hoặc khó khăn hiện tại cần giải quyết<textarea value={form.currentProblem} onChange={(e) => update('currentProblem', e.target.value)} required /></label></UrgencyBlock>
            
            <label className="wide">Mức độ ưu tiên
              <div className="priority-selector">
                {(['normal', 'high', 'critical'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`priority-btn ${p} ${form.priority === p ? 'active' : ''}`}
                    onMouseEnter={playHoverSound}
                    onClick={() => {
                      playClickSound();
                      update('priority', p);
                    }}
                  >
                    {p === 'normal' ? 'Bình thường' : p === 'high' ? 'Quan trọng' : 'Khẩn cấp'}
                  </button>
                ))}
              </div>
            </label>

            <UrgencyBlock context="time" priority={form.priority}><label>Hạn hoàn thành liên quan (nếu có)<input type="date" value={form.deadline} onChange={(e) => update('deadline', e.target.value)} /></label></UrgencyBlock>
            <UrgencyBlock context="data" priority={form.priority}><label>Thành phần tham gia dự kiến<input value={form.attendees} onChange={(e) => update('attendees', e.target.value)} placeholder="Tên hoặc email, cách nhau bằng dấu phẩy" /></label></UrgencyBlock>
            <UrgencyBlock context="data" priority={form.priority} className="wide"><label className="wide">Tài liệu tham khảo đính kèm (Drive Link)<input type="url" value={form.documentLink} onChange={(e) => update('documentLink', e.target.value)} placeholder="https://..." /></label></UrgencyBlock>
          </div>
        </fieldset>

        <div className="confirm-box">
          <UrgencyBlock context="action" priority={form.priority}>
            <label>
              <input type="checkbox" checked={form.sensitiveData} onChange={(e) => update('sensitiveData', e.target.checked)} /> 
              Tài liệu mật hoặc nội dung cần giới hạn phạm vi truy cập
            </label>
          </UrgencyBlock>
          <UrgencyBlock context="action" priority={form.priority}>
            <label>
              <input type="checkbox" checked={form.safetyConfirmed} onChange={(e) => update('safetyConfirmed', e.target.checked as true)} required /> 
              Tôi xác nhận thông tin cung cấp là chính xác và đồng ý gửi đề xuất.
            </label>
          </UrgencyBlock>
        </div>

        <div className="submit-row">
          <UrgencyBlock context="action" priority={form.priority}>
            <button 
              className="button primary" 
              disabled={busy || !user || !services}
              onMouseEnter={playHoverSound}
            >
              {busy ? 'Đang gửi thông tin...' : 'Gửi đề xuất lịch làm việc'}
            </button>
          </UrgencyBlock>
          {status && <span className={`form-status ${statusType}`} role="status">{status}</span>}
        </div>
      </form>
    </section>
  );
}
