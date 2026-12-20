import { useEffect, useState } from 'react';
import type { RuntimeConfig } from '../config/types';
import {
  decideAdminBooking,
  fetchAdminBookings,
  getAdminSession,
  loginAdmin,
  logoutAdmin
} from '../lib/adminApi';

type BookingRecord = Record<string, unknown> & {
  id: string;
  status?: string;
  requesterName?: string;
  requesterEmail?: string;
  projectName?: string;
  objective?: string;
  priority?: string;
};

export function AdminPage({ config }: { config: RuntimeConfig }) {
  const defaultEmail = config.access.adminEmails[0] || 'dungvs11102002@gmail.com';
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState(defaultEmail);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    void getAdminSession(config)
      .then((res) => { if (res.authenticated && res.email) setAdminEmail(res.email); })
      .catch(() => undefined);
  }, [config]);

  useEffect(() => { if (adminEmail) void load(); }, [adminEmail]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await loginAdmin(config, emailInput, passwordInput);
      setAdminEmail(res.email);
      setPasswordInput('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Đăng nhập thất bại.');
    }
  }

  async function handleLogout() {
    await logoutAdmin(config).catch(() => undefined);
    setAdminEmail(null);
    setBookings([]);
  }

  async function load() {
    setMessage('Đang đồng bộ dữ liệu từ Vostro...');
    try {
      const items = await fetchAdminBookings<BookingRecord>(config);
      setBookings(items);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? `Lỗi truy xuất: ${error.message}` : 'Không thể kết nối dữ liệu.');
    }
  }

  async function decide(id: string, status: 'approved' | 'rejected' | 'reschedule_required') {
    const reason = status === 'approved' ? '' : window.prompt('Nhập lý do phản hồi / hướng xử lý:')?.trim();
    if (status !== 'approved' && !reason) return;
    await decideAdminBooking(config, id, status, reason || '');
    await load();
  }

  return (
    <section className="section-pad admin-page">
      <div className="page-heading">
        <span className="section-kicker">MEETING MANAGEMENT</span>
        <h1>Trung tâm Phê duyệt Yêu cầu</h1>
        <p>Hệ thống phê duyệt đề xuất lịch làm việc chạy trực tiếp trên máy chủ Vostro (AIOS). Chỉ quản trị viên mới có quyền truy cập.</p>
      </div>

      {!adminEmail && (
        <form onSubmit={handleLogin} className="admin-card" style={{ maxWidth: '420px', margin: '20px 0', display: 'grid', gap: '12px' }}>
          <label style={{ display: 'grid', gap: '6px' }}>
            <span>Email quản trị</span>
            <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} required />
          </label>
          <label style={{ display: 'grid', gap: '6px' }}>
            <span>Mật khẩu quản trị</span>
            <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="Nhập ADMIN_PASSWORD" required />
          </label>
          {authError && <div className="notice error">{authError}</div>}
          <button type="submit" className="button primary">Đăng nhập quản trị viên</button>
        </form>
      )}

      {adminEmail && (
        <>
          <div className="auth-strip">
            <span>Quản trị viên: <strong>{adminEmail}</strong></span>
            <button type="button" className="text-button" onClick={handleLogout}>Đăng xuất</button>
          </div>

          <div className="admin-toolbar">
            <button className="button secondary" onClick={load}>Đồng bộ dữ liệu</button>
            <span>Tổng cộng: <strong>{bookings.length}</strong> yêu cầu</span>
          </div>

          {message && <p className="form-status">{message}</p>}

          <div className="booking-cards">
            {bookings.map((item) => (
              <article className="admin-card" key={item.id}>
                <div className="admin-card-header">
                  <span className={`status status-${item.status ?? 'pending'}`}>
                    {item.status === 'approved' ? 'Đã duyệt' : item.status === 'rejected' ? 'Từ chối' : item.status === 'reschedule_required' ? 'Hẹn giờ khác' : 'Chờ duyệt'}
                  </span>
                  <span style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: item.priority === 'critical' ? '#ef4444' : item.priority === 'high' ? '#f59e0b' : 'var(--muted)'
                  }}>
                    {item.priority === 'critical' ? '🔴 Khẩn cấp' : item.priority === 'high' ? '🟡 Quan trọng' : '🟢 Bình thường'}
                  </span>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem' }}>{item.projectName}</h3>
                  <p style={{ marginTop: '8px', fontSize: '0.88rem' }}><strong>Mục tiêu:</strong> {item.objective}</p>
                  <p style={{ marginTop: '14px', fontSize: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                    👤 <strong>{item.requesterName}</strong><br />
                    ✉️ {item.requesterEmail}
                  </p>
                </div>
                <div className="admin-actions">
                  <button onClick={() => decide(item.id, 'approved')}>Duyệt</button>
                  <button onClick={() => decide(item.id, 'reschedule_required')}>Hẹn giờ khác</button>
                  <button onClick={() => decide(item.id, 'rejected')}>Từ chối</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
