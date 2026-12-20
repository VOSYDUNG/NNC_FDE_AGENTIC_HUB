import { useEffect, useState } from 'react';
import type { RuntimeConfig } from '../config/types';
import {
  fetchAdminLeads,
  getAdminSession,
  loginAdmin,
  logoutAdmin,
  updateAdminLeadStatus
} from '../lib/adminApi';

type Lead = {
  id: string;
  fullName?: string;
  email?: string;
  phone?: string;
  campaignSlug?: string;
  status?: string;
  emailStatus?: string;
};

export function CrmPage({ config }: { config: RuntimeConfig }) {
  const defaultEmail = config.access.adminEmails[0] || 'dungvs11102002@gmail.com';
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState(defaultEmail);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [leads, setLeads] = useState<Lead[]>([]);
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
    setLeads([]);
  }

  async function load() {
    setMessage('Đang đồng bộ danh sách khách hàng từ Vostro...');
    try {
      const items = await fetchAdminLeads<Lead>(config);
      setLeads(items);
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? `Lỗi truy xuất: ${error.message}` : 'Không thể kết nối cơ sở dữ liệu.');
    }
  }

  async function setStatus(id: string, status: string) {
    await updateAdminLeadStatus(config, id, status);
    await load();
  }

  return (
    <section className="section-pad admin-page">
      <div className="page-heading">
        <span className="section-kicker">CUSTOMER INTERACTION</span>
        <h1>Hệ thống Quản trị Khách hàng</h1>
        <p>Danh sách khách hàng đăng ký từ chiến dịch NNC FDE Agentic Hub, lưu trữ trực tiếp trên máy chủ Vostro.</p>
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
            <span>Tổng cộng: <strong>{leads.length}</strong> khách hàng</span>
          </div>

          {message && <p className="form-status">{message}</p>}

          <div className="booking-cards">
            {leads.map((lead) => (
              <article className="admin-card" key={lead.id}>
                <div className="admin-card-header">
                  <span className={`status status-${lead.status || 'new'}`}>
                    {lead.status === 'contacted' ? 'Đã liên hệ' : lead.status === 'qualified' ? 'Phù hợp' : lead.status === 'closed' ? 'Đã đóng' : 'Mới'}
                  </span>
                  <small style={{ color: 'var(--aqua)', fontWeight: 600 }}>{lead.emailStatus || 'chờ gửi email'}</small>
                </div>
                <div>
                  <h3>{lead.fullName}</h3>
                  <p style={{ marginTop: '10px' }}>
                    📧 {lead.email}<br />
                    📞 {lead.phone}
                  </p>
                  <p style={{ marginTop: '10px', fontSize: '0.82rem' }}>
                    <strong>Chiến dịch:</strong> {lead.campaignSlug || 'NNC FDE Agentic Hub'}
                  </p>
                </div>
                <div className="admin-actions">
                  <button onClick={() => setStatus(lead.id, 'contacted')}>Đã liên hệ</button>
                  <button onClick={() => setStatus(lead.id, 'qualified')}>Phù hợp</button>
                  <button onClick={() => setStatus(lead.id, 'closed')}>Đóng</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
