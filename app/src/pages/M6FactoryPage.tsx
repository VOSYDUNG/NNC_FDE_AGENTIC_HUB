import { useCallback, useEffect, useMemo, useState } from 'react';
import type { RuntimeConfig } from '../config/types';
import './m6Factory.css';

interface M6StationMetric {
  label: string;
  value: string;
}

interface M6Station {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  status: 'active' | 'healthy' | 'warn';
  primaryMetric: number;
  primaryLabel: string;
  metrics: M6StationMetric[];
}

interface M6Event {
  at: string;
  station: string;
  stationLabel: string;
  workId: string;
  role: string;
  status: string;
  detail: string;
  model: string;
}

interface M6PublishedItem {
  id: string;
  shortId: string;
  publishedAt: string;
  permalink: string | null;
  firstCommentVerified: boolean;
}

interface M6Alert {
  level: 'warn' | 'info';
  station: string;
  title: string;
  detail: string;
}

interface M6Process {
  pid: number;
  etime: string;
  station: string;
  label: string;
}

interface M6TelemetryPayload {
  ok: boolean;
  available: boolean;
  generatedAt: string;
  vnDate?: string;
  message?: string;
  supervisor: {
    running: boolean;
    activeStation: string;
    activeWorkId?: string;
    activeRole?: string | null;
    lastTickAt: string | null;
    lastDecisionStatus?: string;
    lastActionStatus?: string;
    elapsedSeconds?: number | null;
    processes: M6Process[];
  };
  kpis: {
    publishedToday: number;
    readyToPublish: number;
    p2Packets: number;
    s01OnDisk: number;
    p4Verified: number;
    p5Reviewed: number;
    p5RiskSafe: number;
    p5Unpublished?: number;
  };
  surfaces: {
    facebookFeed: number;
    facebookStory: number;
    instagramFeed: number;
    instagramStory: number;
  };
  stations: M6Station[];
  publishedTodayList: M6PublishedItem[];
  recentEvents: M6Event[];
  alerts: M6Alert[];
}

function formatClock(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 19) || iso;
  return d.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

export function M6FactoryPage({ config }: { config: RuntimeConfig }) {
  const [data, setData] = useState<M6TelemetryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);

  const apiBase = ((config as unknown as { courseApiUrl?: string; apiBaseUrl?: string }).courseApiUrl || '').replace(/\/$/, '');

  const fetchTelemetry = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/api/m6/telemetry`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as M6TelemetryPayload;
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối API telemetry M6.');
    } finally {
      setLoading(false);
    }
  }, [apiBase]);

  useEffect(() => {
    void fetchTelemetry();
  }, [fetchTelemetry]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = window.setInterval(() => {
      void fetchTelemetry();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, fetchTelemetry]);

  const selectedStation = useMemo(() => {
    if (!data?.stations?.length) return null;
    if (selectedStationId) {
      return data.stations.find((s) => s.id === selectedStationId) || data.stations[0];
    }
    return data.stations.find((s) => s.id === data.supervisor.activeStation) || data.stations[0];
  }, [data, selectedStationId]);

  const filteredEvents = useMemo(() => {
    if (!data?.recentEvents) return [];
    if (!selectedStationId) return data.recentEvents;
    const matched = data.recentEvents.filter((e) => e.station === selectedStationId);
    return matched.length > 0 ? matched : data.recentEvents;
  }, [data, selectedStationId]);

  const maxSurface = useMemo(() => {
    if (!data) return 50;
    return Math.max(
      1,
      data.surfaces.facebookFeed,
      data.surfaces.facebookStory,
      data.surfaces.instagramFeed,
      data.surfaces.instagramStory
    );
  }, [data]);

  return (
    <section className="m6-factory-shell">
      <div className="m6-factory-backdrop">
        <div className="m6-header">
          <div>
            <div className="m6-eyebrow">
              <span>NNC FDE AUTONOMOUS FACTORY</span>
              <span>·</span>
              <span>M6 PIPELINE · HELIUM</span>
            </div>
            <h1 className="m6-title">Nhà Máy Vận Hành Nội Dung M6</h1>
            <p className="m6-subtitle">
              Giám sát dây chuyền tự động 7 công đoạn theo thời gian thực · Tick gần nhất:{' '}
              <strong>{formatClock(data?.supervisor.lastTickAt)}</strong>
              {data?.supervisor.activeWorkId ? (
                <>
                  {' · '}Phiên hiện tại: <strong>{data.supervisor.activeWorkId}</strong> (
                  {data.supervisor.activeRole || 'SUPERVISOR'})
                </>
              ) : null}
            </p>
          </div>

          <div className="m6-controls">
            <div className={`m6-live-pill ${data?.supervisor.running ? '' : 'idle'}`}>
              <span className="m6-live-dot" />
              {data?.supervisor.running ? 'LIVE · ĐANG CHẠY' : 'CHỜ LƯỢT TICK'}
            </div>
            <button
              type="button"
              className={`m6-btn ${autoRefresh ? 'active' : ''}`}
              onClick={() => setAutoRefresh((v) => !v)}
            >
              {autoRefresh ? 'Tự cập nhật: 5s' : 'Đang tạm dừng'}
            </button>
            <button
              type="button"
              className="m6-btn"
              onClick={() => void fetchTelemetry()}
              disabled={loading}
            >
              {loading ? 'Đang đọc…' : 'Làm mới ngay'}
            </button>
          </div>
        </div>

        {error && (
          <div className="m6-alert-card" style={{ marginTop: 16 }}>
            <div className="m6-alert-title">Lỗi kết nối telemetry</div>
            <div className="m6-alert-detail">{error}</div>
          </div>
        )}

        {/* KPI Strip */}
        <div className="m6-kpi-grid">
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Đã đăng hôm nay</div>
            <div className="m6-kpi-value emerald">{data?.kpis.publishedToday ?? '—'}</div>
            <div className="m6-kpi-sub">PUBLISHED_VERIFIED · {data?.vnDate || 'Hôm nay'}</div>
          </div>
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Kho chờ đăng (READY)</div>
            <div className="m6-kpi-value amber">{data?.kpis.readyToPublish ?? '—'}</div>
            <div className="m6-kpi-sub">CP234 Standing Quota</div>
          </div>
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Ảnh gốc S01 trên đĩa</div>
            <div className="m6-kpi-value cyan">{data?.kpis.s01OnDisk ?? '—'}</div>
            <div className="m6-kpi-sub">Từ {data?.kpis.p2Packets ?? 0} gói đầu vào P2</div>
          </div>
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Kiểm định Pixel P4</div>
            <div className="m6-kpi-value">{data?.kpis.p4Verified ?? '—'}</div>
            <div className="m6-kpi-sub">Prompt V5 tự nhiên (không in hoa)</div>
          </div>
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Thẩm định P5 An toàn</div>
            <div className="m6-kpi-value emerald">{data?.kpis.p5RiskSafe ?? '—'}</div>
            <div className="m6-kpi-sub">Tổng {data?.kpis.p5Reviewed ?? 0} bản P5 độc lập</div>
          </div>
        </div>

        {/* 7-Station Animated Conveyor Floor */}
        <div className="m6-conveyor-section">
          <div className="m6-section-head">
            <h2>Dây Chuyền Nhà Máy FDE (7 Công Đoạn M6)</h2>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              {selectedStationId ? (
                <button
                  type="button"
                  className="m6-btn"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => setSelectedStationId(null)}
                >
                  Xem tất cả nhật ký
                </button>
              ) : (
                'Nhấn vào từng trạm để soi chỉ số & nhật ký riêng'
              )}
            </div>
          </div>

          <div className="m6-conveyor-rail" aria-hidden="true">
            <div className="m6-conveyor-belt" />
          </div>

          <div className="m6-stations-grid">
            {(data?.stations || []).map((st) => {
              const isSelected = selectedStation?.id === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  className={`m6-station-card status-${st.status} ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedStationId((prev) => (prev === st.id ? null : st.id))}
                >
                  <div className="m6-station-top">
                    <span className="m6-station-code">{st.code}</span>
                    {st.status === 'active' ? (
                      <span className="m6-rotor" title="Đang vận hành" />
                    ) : (
                      <span className={`m6-status-dot ${st.status}`} />
                    )}
                  </div>
                  <div className="m6-station-name">{st.name}</div>
                  <div className="m6-station-sub">{st.subtitle}</div>
                  <div className="m6-station-metric">{st.primaryMetric}</div>
                  <div className="m6-station-metric-label">{st.primaryLabel}</div>
                  {st.status === 'active' && (
                    <div className="m6-station-active-tag">● Đang xử lý</div>
                  )}
                </button>
              );
            })}
          </div>

          {selectedStation && (
            <div className="m6-inspector">
              <div>
                <div style={{ fontSize: 12, color: '#38bdf8', fontWeight: 700 }}>
                  TRẠM {selectedStation.code} · {selectedStation.subtitle}
                </div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#f8fafc', marginTop: 2 }}>
                  {selectedStation.name}
                </div>
              </div>
              <div className="m6-inspector-metrics">
                {selectedStation.metrics.map((m) => (
                  <div key={m.label} className="m6-inspector-chip">
                    <span>{m.label}</span>
                    <strong>{m.value}</strong>
                  </div>
                ))}
                {data?.supervisor.processes && data.supervisor.processes.length > 0 && (
                  <div className="m6-inspector-chip">
                    <span>Tiến trình đang sống</span>
                    <strong>
                      {data.supervisor.processes.map((p) => `${p.label} (${p.etime})`).join(' · ')}
                    </strong>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Lower Section: Live Conveyor Log + Published & Alerts */}
        <div className="m6-lower-grid">
          <div className="m6-panel">
            <h3>
              Nhật Ký Băng Chuyền Thời Gian Thực{' '}
              {selectedStationId && selectedStation ? `(${selectedStation.code})` : ''}
            </h3>
            <div className="m6-event-list">
              {filteredEvents.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: 13 }}>Chưa có sự kiện gần đây.</div>
              ) : (
                filteredEvents.map((ev, idx) => (
                  <div key={`${ev.workId}-${ev.role}-${idx}`} className="m6-event-row">
                    <span className="m6-event-time">{formatClock(ev.at)}</span>
                    <span className="m6-event-station">{ev.stationLabel}</span>
                    <span className={`m6-badge ${ev.status}`}>{ev.status}</span>
                    <div className="m6-event-detail" title={ev.detail}>
                      <span className="m6-event-work">{ev.workId}</span>
                      <span>{ev.detail}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="m6-panel">
              <h3>Phân Bổ 4 Mặt Trận (CP324)</h3>
              <div className="m6-surface-bars">
                {[
                  { label: 'Facebook Feed', val: data?.surfaces.facebookFeed ?? 0 },
                  { label: 'Facebook Story', val: data?.surfaces.facebookStory ?? 0 },
                  { label: 'Instagram Feed', val: data?.surfaces.instagramFeed ?? 0 },
                  { label: 'Instagram Story', val: data?.surfaces.instagramStory ?? 0 }
                ].map((s) => (
                  <div key={s.label} className="m6-surface-item">
                    <div className="m6-surface-head">
                      <span>{s.label}</span>
                      <strong>{s.val}</strong>
                    </div>
                    <div className="m6-bar-track">
                      <div
                        className="m6-bar-fill"
                        style={{ width: `${Math.round((s.val / maxSurface) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <h3>Bài Đã Xuất Bản Hôm Nay ({data?.publishedTodayList.length ?? 0})</h3>
              {(data?.publishedTodayList || []).length === 0 ? (
                <div style={{ color: '#64748b', fontSize: 13 }}>Chưa có bài đăng hôm nay.</div>
              ) : (
                data?.publishedTodayList.map((item) => (
                  <div key={item.id} className="m6-pub-item">
                    <div>
                      <strong style={{ color: '#6ee7b7' }}>{item.shortId}</strong>
                      <span style={{ color: '#94a3b8', marginLeft: 8 }}>
                        {formatClock(item.publishedAt)}
                      </span>
                    </div>
                    {item.permalink ? (
                      <a
                        href={item.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="m6-pub-link"
                      >
                        Mở bài FB ↗
                      </a>
                    ) : (
                      <span style={{ color: '#6ee7b7', fontWeight: 600 }}>Đã xác thực ✓</span>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="m6-panel">
              <h3>Radar Nghẽn & Cảnh Báo</h3>
              {(data?.alerts || []).length === 0 ? (
                <div style={{ color: '#6ee7b7', fontSize: 13 }}>
                  Không phát hiện điểm nghẽn bất thường.
                </div>
              ) : (
                data?.alerts.map((al, i) => (
                  <div key={i} className={`m6-alert-card ${al.level}`}>
                    <div className="m6-alert-title">{al.title}</div>
                    <div className="m6-alert-detail">{al.detail}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
