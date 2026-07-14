import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, orderBy, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import type { RuntimeConfig } from '../config/types';
import { getFirebaseServices } from '../lib/firebase';

type BookingRecord = Record<string, unknown> & { id: string; status?: string; requesterName?: string; requesterEmail?: string; projectName?: string; objective?: string; priority?: string };

export function AdminPage({ config }: { config: RuntimeConfig }) {
  const services = useMemo(() => getFirebaseServices(config), [config]);
  const [user, setUser] = useState<User | null>(null);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [message, setMessage] = useState('');
  const isAdmin = Boolean(user?.email && config.access.adminEmails.map((v) => v.toLowerCase()).includes(user.email.toLowerCase()));

  useEffect(() => services ? onAuthStateChanged(services.auth, setUser) : undefined, [services]);
  useEffect(() => { if (isAdmin) void load(); }, [isAdmin]);

  async function load() {
    if (!services) return;
    setMessage('Đang kết nối hệ thống dữ liệu...');
    try {
      const snapshot = await getDocs(query(collection(services.db, 'bookings'), orderBy('createdAt', 'desc'), limit(50)));
      setBookings(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? `Lỗi truy xuất: ${error.message}` : 'Không thể kết nối dữ liệu.');
    }
  }

  async function decide(id: string, status: 'approved' | 'rejected' | 'reschedule_required') {
    if (!services || !isAdmin) return;
    const reason = status === 'approved' ? '' : window.prompt('Nhập lý do phản hồi / hướng xử lý:')?.trim();
    if (status !== 'approved' && !reason) return;
    await updateDoc(doc(services.db, 'bookings', id), {
      status,
      decisionReason: reason || '',
      decidedBy: user?.email,
      decidedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    await load();
  }

  return (
    <section className="section-pad admin-page">
      <div className="page-heading">
        <span className="section-kicker">MEETING MANAGEMENT</span>
        <h1>Trung tâm Phê duyệt Yêu cầu</h1>
        <p>Hệ thống phê duyệt đề xuất lịch làm việc, thiết lập hình thức họp và phản hồi thông tin. Chỉ nhân viên được phân quyền quản trị mới có thể thực hiện thao tác.</p>
      </div>

      {!services && (
        <div className="notice warning">
          <strong>Thông báo hệ thống:</strong> Kết nối dịch vụ đồng bộ lịch tạm thời gián đoạn. Vui lòng quay lại sau ít phút.
        </div>
      )}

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
