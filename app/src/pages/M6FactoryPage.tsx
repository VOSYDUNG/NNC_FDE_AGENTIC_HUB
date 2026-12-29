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

interface M6FunnelStep {
  id: string;
  label: string;
  count: number;
  pctOfStart: number;
  color: string;
}

interface M6HourlyBucket {
  label: string;
  pass: number;
  hold: number;
  publish: number;
  total: number;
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
  quality?: {
    s01YieldPct: number;
    p4YieldPct: number;
    p5SafePct: number;
    textPassPct: number;
  };
  funnel?: M6FunnelStep[];
  hourlyActivity?: M6HourlyBucket[];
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

// 2-tier serpentine industrial DAG layout (viewBox 1100 x 370)
const NODE_POS: Record<string, { x: number; y: number }> = {
  radar: { x: 24, y: 30 },
  text_qa: { x: 294, y: 30 },
  p2_plan: { x: 564, y: 30 },
  s01_media: { x: 834, y: 30 },
  p4_pixel: { x: 834, y: 214 },
  p5_review: { x: 484, y: 214 },
  publish_hub: { x: 134, y: 214 }
};

const NODE_W = 228;
const NODE_H = 114;

const DAG_EDGES: Array<{ id: string; from: string; to: string; d: string; kind: 'main' | 'rework'; label?: string }> = [
  { id: 'e01', from: 'radar', to: 'text_qa', d: 'M 252 87 C 272 87, 274 87, 294 87', kind: 'main' },
  { id: 'e12', from: 'text_qa', to: 'p2_plan', d: 'M 522 87 C 542 87, 544 87, 564 87', kind: 'main' },
  { id: 'e23', from: 'p2_plan', to: 's01_media', d: 'M 792 87 C 812 87, 814 87, 834 87', kind: 'main' },
  { id: 'e34', from: 's01_media', to: 'p4_pixel', d: 'M 948 144 C 948 178, 948 180, 948 214', kind: 'main' },
  { id: 'e45', from: 'p4_pixel', to: 'p5_review', d: 'M 834 271 C 770 271, 770 271, 712 271', kind: 'main' },
  { id: 'e56', from: 'p5_review', to: 'publish_hub', d: 'M 484 271 C 420 271, 420 271, 362 271', kind: 'main' },
  {
    id: 'rework',
    from: 'p5_review',
    to: 'p2_plan',
    d: 'M 598 214 C 598 168, 678 186, 678 144',
    kind: 'rework',
    label: 'REVISE LOOP'
  }
];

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

function RadialGauge({ value, label, color }: { value: number; label: string; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circ - (clamped / 100) * circ;
  return (
    <div className="m6-gauge-card">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="6" />
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 36 36)"
          style={{ transition: 'stroke-dashoffset 0.7s ease' }}
        />
        <text
          x="36"
          y="40"
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="14"
          fontWeight="800"
          fontFamily="ui-monospace, monospace"
        >
          {clamped}%
        </text>
      </svg>
      <div className="m6-gauge-label">{label}</div>
    </div>
  );
}

export function M6FactoryPage({ config }: { config: RuntimeConfig }) {
  const [data, setData] = useState<M6TelemetryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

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

  const stationById = useMemo(() => {
    const map: Record<string, M6Station> = {};
    for (const s of data?.stations || []) map[s.id] = s;
    return map;
  }, [data]);

  const selectedStation = useMemo(() => {
    if (!data?.stations?.length) return null;
    if (selectedStationId && stationById[selectedStationId]) return stationById[selectedStationId];
    return stationById[data.supervisor.activeStation] || data.stations[0];
  }, [data, selectedStationId, stationById]);

  const filteredEvents = useMemo(() => {
    let list = data?.recentEvents || [];
    if (selectedStationId) {
      const byStation = list.filter((e) => e.station === selectedStationId);
      if (byStation.length > 0) list = byStation;
    }
    if (statusFilter !== 'ALL') {
      list = list.filter((e) => e.status === statusFilter);
    }
    return list;
  }, [data, selectedStationId, statusFilter]);

  const maxHourly = useMemo(() => {
    const arr = data?.hourlyActivity || [];
    return Math.max(1, ...arr.map((b) => b.total));
  }, [data]);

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
        {/* Header */}
        <div className="m6-header">
          <div>
            <div className="m6-eyebrow">
              <span>NNC FDE AGENTIC OBSERVATORY</span>
              <span>·</span>
              <span>M6 WORKFLOW TOPOLOGY</span>
              <span>·</span>
              <span>HELIUM</span>
            </div>
            <h1 className="m6-title">Nhà Máy Vận Hành Nội Dung M6</h1>
            <p className="m6-subtitle">
              Sơ đồ luồng Agentic trực quan theo thời gian thực · Tick gần nhất:{' '}
              <strong>{formatClock(data?.supervisor.lastTickAt)}</strong>
              {data?.supervisor.lastActionStatus ? (
                <>
                  {' · '}Trạng thái: <strong>{data.supervisor.lastActionStatus}</strong>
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

        {/* Live Worker Scanner Strip */}
        <div className="m6-scanner-bar">
          <div>
            <span style={{ color: '#38bdf8', fontWeight: 700, marginRight: 8 }}>RUNTIME PULSE:</span>
            <span style={{ color: '#e2e8f0' }}>
              Trạm tâm điểm:{' '}
              <strong>{stationById[data?.supervisor.activeStation || '']?.name || 'Đang quét…'}</strong>
              {data?.supervisor.activeWorkId ? ` · Work ${data.supervisor.activeWorkId}` : ''}
            </span>
          </div>
          <div className="m6-proc-list">
            {(data?.supervisor.processes || []).length === 0 ? (
              <span style={{ color: '#64748b', fontSize: 12 }}>Đang nghỉ giữa 2 chu kỳ supervisor</span>
            ) : (
              data?.supervisor.processes.map((p) => (
                <span key={p.pid} className="m6-proc-chip">
                  ● {p.label} · {p.etime}
                </span>
              ))
            )}
          </div>
        </div>

        {error && (
          <div className="m6-alert-card" style={{ marginTop: 14 }}>
            <div className="m6-alert-title">Lỗi kết nối telemetry</div>
            <div className="m6-alert-detail">{error}</div>
          </div>
        )}

        {/* KPI Strip */}
        <div className="m6-kpi-grid">
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Đã đăng 24h qua</div>
            <div className="m6-kpi-value emerald">{data?.kpis.publishedToday ?? '—'}</div>
            <div className="m6-kpi-sub">PUBLISHED_VERIFIED · Facebook Feed</div>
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
            <div className="m6-kpi-value violet">{data?.kpis.p4Verified ?? '—'}</div>
            <div className="m6-kpi-sub">Prompt V5 tự nhiên (không in hoa)</div>
          </div>
          <div className="m6-kpi-card">
            <div className="m6-kpi-label">Thẩm định P5 An toàn</div>
            <div className="m6-kpi-value emerald">{data?.kpis.p5RiskSafe ?? '—'}</div>
            <div className="m6-kpi-sub">Tổng {data?.kpis.p5Reviewed ?? 0} bản P5 độc lập</div>
          </div>
        </div>

        {/* ===== INTERACTIVE AGENTIC DAG TOPOLOGY ===== */}
        <div className="m6-dag-section">
          <div className="m6-section-head">
            <h2>Sơ Đồ Luồng Nhà Máy FDE (LangGraph / Asset Lineage Topology)</h2>
            <div className="m6-dag-legend">
              <span className="m6-legend-item">
                <span className="m6-legend-dot" style={{ background: '#34d399' }} />
                Đang chạy (Active)
              </span>
              <span className="m6-legend-item">
                <span className="m6-legend-dot" style={{ background: '#38bdf8' }} />
                Ổn định (Healthy)
              </span>
              <span className="m6-legend-item">
                <span className="m6-legend-dot" style={{ background: '#f59e0b' }} />
                Cổng Hold / Chú ý
              </span>
              <span className="m6-legend-item">
                <span className="m6-legend-dot" style={{ background: '#a78bfa' }} />
                Vòng phản hồi Revise
              </span>
            </div>
          </div>

          <div className="m6-dag-scroll">
            <svg className="m6-dag-svg" viewBox="0 0 1090 360" role="img" aria-label="Sơ đồ dây chuyền Agentic M6">
              <defs>
                <linearGradient id="m6FlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
                <filter id="m6Glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Edges + Travelling Energy Packets */}
              {DAG_EDGES.map((edge, idx) => {
                const isActiveEdge =
                  data?.supervisor.activeStation === edge.to ||
                  data?.supervisor.activeStation === edge.from;
                return (
                  <g key={edge.id}>
                    <path d={edge.d} className="m6-edge-base" />
                    <path
                      id={`path-${edge.id}`}
                      d={edge.d}
                      className={
                        edge.kind === 'rework'
                          ? 'm6-edge-rework'
                          : isActiveEdge
                            ? 'm6-edge-active'
                            : 'm6-edge-flow'
                      }
                    />
                    {edge.kind === 'main' && (
                      <circle
                        r={isActiveEdge ? 5 : 3.5}
                        fill={isActiveEdge ? '#6ee7b7' : '#38bdf8'}
                        filter="url(#m6Glow)"
                      >
                        <animateMotion
                          dur={isActiveEdge ? '1.3s' : '2.4s'}
                          repeatCount="indefinite"
                          begin={`${(idx * 0.35).toFixed(2)}s`}
                        >
                          <mpath href={`#path-${edge.id}`} />
                        </animateMotion>
                      </circle>
                    )}
                    {edge.label && (
                      <text
                        x="638"
                        y="182"
                        textAnchor="middle"
                        fill="#c4b5fd"
                        fontSize="10"
                        fontWeight="700"
                        letterSpacing="0.08em"
                      >
                        ↺ {edge.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* 7 Station Nodes */}
              {(data?.stations || []).map((st) => {
                const pos = NODE_POS[st.id];
                if (!pos) return null;
                const isSelected = selectedStation?.id === st.id;
                const isActive = st.status === 'active';
                return (
                  <g
                    key={st.id}
                    className={`m6-node-group status-${st.status} ${isSelected ? 'selected' : ''}`}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedStationId((prev) => (prev === st.id ? null : st.id))}
                  >
                    {isActive && (
                      <rect
                        x="-4"
                        y="-4"
                        width={NODE_W + 8}
                        height={NODE_H + 8}
                        rx="17"
                        className="m6-sonar-ring"
                      />
                    )}
                    <rect width={NODE_W} height={NODE_H} className="m6-node-rect" />

                    {/* Code pill */}
                    <rect
                      x="12"
                      y="12"
                      width="34"
                      height="20"
                      rx="6"
                      fill={isActive ? 'rgba(16,185,129,0.28)' : 'rgba(56,189,248,0.18)'}
                    />
                    <text
                      x="29"
                      y="26"
                      textAnchor="middle"
                      fill={isActive ? '#6ee7b7' : '#7dd3fc'}
                      fontSize="11"
                      fontWeight="800"
                      fontFamily="ui-monospace, monospace"
                    >
                      {st.code}
                    </text>

                    {/* Status indicator */}
                    <circle
                      cx={NODE_W - 18}
                      cy="22"
                      r="5"
                      fill={isActive ? '#34d399' : st.status === 'warn' ? '#f59e0b' : '#22c55e'}
                    />

                    {/* Station Name & Subtitle */}
                    <text x="12" y="52" fill="#f8fafc" fontSize="13.5" fontWeight="800">
                      {st.name}
                    </text>
                    <text x="12" y="68" fill="#64748b" fontSize="10.5" fontWeight="600">
                      {st.subtitle}
                    </text>

                    {/* Metric bottom row */}
                    <text
                      x="12"
                      y="98"
                      fill={isActive ? '#6ee7b7' : '#f8fafc'}
                      fontSize="22"
                      fontWeight="800"
                      fontFamily="ui-monospace, monospace"
                    >
                      {st.primaryMetric}
                    </text>
                    <text x="72" y="96" fill="#94a3b8" fontSize="10.5">
                      {st.primaryLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Selected Station Inspector */}
          {selectedStation && (
            <div className="m6-inspector">
              <div>
                <div style={{ fontSize: 11.5, color: '#38bdf8', fontWeight: 800, letterSpacing: '0.06em' }}>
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
                {selectedStationId && (
                  <button
                    type="button"
                    className="m6-btn"
                    onClick={() => setSelectedStationId(null)}
                  >
                    Bỏ lọc trạm
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ===== VISUAL ANALYTICS TRIO ===== */}
        <div className="m6-analytics-grid">
          {/* A. Asset Conversion Funnel */}
          <div className="m6-panel">
            <h3>
              <span>Phễu Chuyển Đổi Tài Sản</span>
              <span style={{ fontSize: 11, color: '#64748b' }}>Asset Lineage</span>
            </h3>
            <div className="m6-funnel-list">
              {(data?.funnel || []).map((step) => (
                <div key={step.id} className="m6-funnel-row">
                  <div className="m6-funnel-meta">
                    <span>{step.label}</span>
                    <strong>
                      {step.count} <span style={{ color: '#64748b', fontWeight: 500 }}>({step.pctOfStart}%)</span>
                    </strong>
                  </div>
                  <div className="m6-funnel-track">
                    <div
                      className="m6-funnel-fill"
                      style={{
                        width: `${Math.max(4, step.pctOfStart)}%`,
                        background: `linear-gradient(90deg, ${step.color}, #38bdf8)`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* B. 24h Activity Stacked Bar Chart */}
          <div className="m6-panel">
            <h3>
              <span>Nhịp Hoạt Động 24 Giờ</span>
              <span style={{ fontSize: 11, color: '#64748b' }}>Mỗi cột = 2 giờ</span>
            </h3>
            <div className="m6-chart-wrap">
              <div className="m6-chart-bars">
                {(data?.hourlyActivity || []).map((b, i) => {
                  const totalH = Math.max(4, Math.round((b.total / maxHourly) * 124));
                  const passH = b.total ? Math.round((b.pass / b.total) * totalH) : 0;
                  const holdH = b.total ? Math.round((b.hold / b.total) * totalH) : 0;
                  const pubH = b.total ? Math.max(b.publish > 0 ? 4 : 0, totalH - passH - holdH) : 0;
                  return (
                    <div
                      key={`${b.label}-${i}`}
                      className="m6-bar-col"
                      title={`${b.label}: ${b.pass} PASS/DONE · ${b.hold} HOLD/REVISE · ${b.publish} ĐĂNG`}
                    >
                      <div className="m6-bar-stack" style={{ height: `${b.total > 0 ? totalH : 3}px` }}>
                        {passH > 0 && <div className="m6-seg-pass" style={{ height: `${passH}px` }} />}
                        {holdH > 0 && <div className="m6-seg-hold" style={{ height: `${holdH}px` }} />}
                        {pubH > 0 && <div className="m6-seg-pub" style={{ height: `${pubH}px` }} />}
                      </div>
                      <span className="m6-bar-label">{i % 2 === 0 ? b.label.slice(0, 2) : ''}</span>
                    </div>
                  );
                })}
              </div>
              <div className="m6-dag-legend" style={{ marginTop: 10 }}>
                <span className="m6-legend-item">
                  <span className="m6-legend-dot" style={{ background: '#10b981' }} /> Đạt / Hoàn tất
                </span>
                <span className="m6-legend-item">
                  <span className="m6-legend-dot" style={{ background: '#f59e0b' }} /> Hold / Revise
                </span>
                <span className="m6-legend-item">
                  <span className="m6-legend-dot" style={{ background: '#38bdf8' }} /> Đã đăng FB
                </span>
              </div>
            </div>
          </div>

          {/* C. QA Gate Health Radial Gauges */}
          <div className="m6-panel">
            <h3>
              <span>Sức Khỏe Cổng QA</span>
              <span style={{ fontSize: 11, color: '#64748b' }}>Yield &amp; Pass</span>
            </h3>
            <div className="m6-gauges-grid">
              <RadialGauge value={data?.quality?.s01YieldPct ?? 0} label="S01 / P2 Yield" color="#38bdf8" />
              <RadialGauge value={data?.quality?.p4YieldPct ?? 0} label="P4 Pixel / S01" color="#818cf8" />
              <RadialGauge value={data?.quality?.p5SafePct ?? 0} label="P5 Risk-Safe" color="#34d399" />
              <RadialGauge value={data?.quality?.textPassPct ?? 0} label="Text QA Gần Đây" color="#fbbf24" />
            </div>
          </div>
        </div>

        {/* ===== LOWER: LIVE TRACE & PUBLISHED / ALERTS ===== */}
        <div className="m6-lower-grid">
          <div className="m6-panel">
            <h3>
              <span>
                Dòng Thực Thi Agentic (Live Trace)
                {selectedStationId && selectedStation ? ` · ${selectedStation.code}` : ''}
              </span>
              <div className="m6-filter-pills">
                {['ALL', 'PASS', 'DONE', 'HOLD', 'REVISE'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`m6-pill ${statusFilter === f ? 'active' : ''}`}
                    onClick={() => setStatusFilter(f)}
                  >
                    {f === 'ALL' ? 'Tất cả' : f}
                  </button>
                ))}
              </div>
            </h3>
            <div className="m6-event-list">
              {filteredEvents.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: 13 }}>Không có sự kiện khớp bộ lọc hiện tại.</div>
              ) : (
                filteredEvents.map((ev, idx) => (
                  <div key={`${ev.workId}-${ev.role}-${idx}`} className={`m6-event-row ${ev.status}`}>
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

              <h3>Bài Đã Xuất Bản 24h Qua ({data?.publishedTodayList.length ?? 0})</h3>
              {(data?.publishedTodayList || []).length === 0 ? (
                <div style={{ color: '#64748b', fontSize: 13 }}>Chưa có bài đăng trong 24h qua.</div>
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
              <h3>Radar Nghẽn &amp; Cảnh Báo</h3>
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
