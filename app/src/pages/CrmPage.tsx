import { useEffect, useMemo, useState } from 'react';
import { collection, doc, getDocs, limit, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import type { RuntimeConfig } from '../config/types';
import { getFirebaseServices } from '../lib/firebase';

type Lead = { id: string; fullName?: string; email?: string; phone?: string; campaignSlug?: string; status?: string; emailStatus?: string };

export function CrmPage({ config }: { config: RuntimeConfig }) {
  const services = useMemo(() => getFirebaseServices(config), [config]);
  const [user, setUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [message, setMessage] = useState('');
  const isAdmin = Boolean(user?.email && config.access.adminEmails.some((v) => v.toLowerCase() === user.email?.toLowerCase()));

  useEffect(() => services ? onAuthStateChanged(services.auth, setUser) : undefined, [services]);
  useEffect(() => { if (isAdmin) void load(); }, [isAdmin]);

  async function load() {
    if (!services) return;
    setMessage('Đang kết nối cơ sở dữ liệu...');
    try {
      const snap = await getDocs(query(collection(services.db, 'salesLeads'), orderBy('createdAt', 'desc'), limit(100)));
      setLeads(snap.docs.map((item) => ({ id: item.id, ...item.data() })) as Lead[]);
      setMessage('');
    } catch (error) { 
      setMessage(error instanceof Error ? `Lỗi truy xuất: ${error.message}` : 'Không thể kết nối cơ sở dữ liệu.'); 
    }
  }

  async function setStatus(id: string, status: string) {
    if (!services || !isAdmin) return;
    await updateDoc(doc(services.db, 'salesLeads', id), { status, updatedAt: serverTimestamp(), updatedBy: user?.email || '' });
    await load();
  }

  return (
    <section className="section-pad admin-page">
      <div className="page-heading">
        <span className="section-kicker">CUSTOMER INTERACTION</span>
        <h1>Hệ thống Quản trị Khách hàng</h1>
        <p>Danh sách thông tin khách hàng đăng ký từ chiến dịch NNC FDE Agentic Hub. Chỉ nhân viên vận hành được cấp quyền truy cập để cập nhật trạng thái liên hệ.</p>
      </div>

      {!user && (
        <div style={{ margin: '20px 0' }}>
          <button className="button primary" disabled={!services} onClick={() => services && signInWithPopup(services.auth, services.googleProvider)}>
            Đăng nhập quản trị viên
          </button>
        </div>
      )}
      
      {user && !isAdmin && (
        <div className="notice error">
          Tài khoản <strong>{user.email}</strong> không thuộc danh sách quản trị được cấp quyền.
        </div>
      )}
      
      {user && (
        <div className="auth-strip">
          <span>Quản trị viên: <strong>{user.email}</strong></span>
          <button type="button" className="text-button" onClick={() => services && signOut(services.auth)}>Đăng xuất</button>
        </div>
      )}

      {isAdmin && (
        <>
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
