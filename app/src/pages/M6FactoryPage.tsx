import { useCallback, useEffect, useMemo, useState } from 'react';
import './m6Factory.css';

type AgentState = 'working' | 'reviewing' | 'idle';

interface BoardAgent {
  id: string;
  name: string;
  role: string;
  engine: string;
  station: string;
  mascot: string;
  color: string;
  state: AgentState;
  isWorking: boolean;
  pid: number | null;
  elapsed: string | null;
  elapsedSec?: number;
  currentTicketId: string | null;
  activityText: string;
}

interface BoardCard {
  id: string;
  hash: string;
  title: string;
  subtitle: string;
  tag: { label: string; tone: string };
  badge: string;
  column: 'todo' | 'working' | 'review' | 'done';
  agentId: string | null;
  isLiveProcess?: boolean;
  elapsedSec?: number;
  elapsedLabel?: string;
  scriptName?: string;
  permalink?: string | null;
  updatedAt?: string;
}

interface InFlightCard extends BoardCard {
  fromCol: string;
  toCol: string;
  progressPct: number;
}

interface M6TelemetryPayload {
  ok: boolean;
  available: boolean;
  generatedAt: string;
  message?: string;
  supervisor: {
    running: boolean;
    activeStation: string;
    lastTickAt: string | null;
    status: string;
    processes: Array<{ pid: number; etime: string; station: string; label: string; actionText?: string }>;
  };
  liveBoard?: {
    workingCount: number;
    totalAgents: number;
    agents: BoardAgent[];
    columns: {
      todo: BoardCard[];
      working: BoardCard[];
      review: BoardCard[];
      done: BoardCard[];
    };
    counts: {
      todo: number;
      working: number;
      review: number;
      done: number;
    };
    inFlight: InFlightCard | null;
  };
}

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function getNextSlotCountdown(): { slotLabel: string; remaining: string } {
  const now = new Date();
  const next = new Date(now);
  const mins = now.getMinutes();
  if (mins < 30) {
    next.setMinutes(30, 0, 0);
  } else {
    next.setHours(now.getHours() + 1, 0, 0, 0);
  }
  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const hh = String(next.getHours()).padStart(2, '0');
  const mm = String(next.getMinutes()).padStart(2, '0');
  return { slotLabel: `${hh}:${mm}`, remaining: formatDuration(diffSec) };
}

function AgentMascot({
  variant,
  color,
  size = 34,
  working = false,
  withLaptop = false
}: {
  variant: string;
  color: string;
  size?: number;
  working?: boolean;
  withLaptop?: boolean;
}) {
  const isZoe = variant === 'lead';
  const isPebble = variant === 'shipper' || variant === 'publisher';
  return (
    <span
      className={`m6b-mascot ${working ? 'is-working' : 'is-idle'} ${isZoe ? 'is-zoe' : ''} ${isPebble ? 'is-pebble' : ''}`}
      style={{ width: size, height: size, ['--mascot-color' as string]: color }}
      aria-hidden="true"
    >
      {working && <span className="m6b-mascot-sonar" />}
      {isZoe && <span className={`m6b-zoe-radar ${working ? 'is-fast' : ''}`} />}
      {isPebble && <span className={`m6b-pebble-ring ${working ? 'is-launching' : ''}`} />}
      <svg viewBox="0 0 44 44" width={size} height={size} className="m6b-mascot-svg">
        <ellipse cx="22" cy="39" rx="11" ry="2.6" fill="rgba(0,0,0,0.45)" />

        {isZoe && (
          <g className="m6b-zoe-crown">
            <path d="M14 12 L17 5.5 L22 9.5 L27 5.5 L30 12 Z" fill="#facc15" stroke="#fde68a" strokeWidth="1" />
            <circle cx="17" cy="5.5" r="1.1" fill="#fef08a" />
            <circle cx="27" cy="5.5" r="1.1" fill="#fef08a" />
            {working && (
              <>
                <circle cx="7.5" cy="14" r="1.4" fill="#34d399" className="m6b-zoe-spark s1" />
                <circle cx="36.5" cy="13" r="1.5" fill="#facc15" className="m6b-zoe-spark s2" />
                <path d="M33 27 L39.5 21" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" className="m6b-zoe-baton" />
                <circle cx="39.8" cy="20.6" r="1.6" fill="#34d399" className="m6b-zoe-baton" />
              </>
            )}
          </g>
        )}
        {isPebble && (
          <g className="m6b-pebble-antenna">
            <line x1="22" y1="12" x2="22" y2="5.5" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" />
            <circle cx="22" cy="4.5" r="2.1" fill="#38bdf8" className="m6b-pebble-led" />
            <path
              d="M16.5 6.5 A6.5 6.5 0 0 1 27.5 6.5"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.3"
              strokeLinecap="round"
              className="m6b-pebble-arc a1"
            />
            <path
              d="M13.5 4.2 A10 10 0 0 1 30.5 4.2"
              fill="none"
              stroke="#818cf8"
              strokeWidth="1.1"
              strokeLinecap="round"
              className="m6b-pebble-arc a2"
            />
            {working && (
              <path
                d="M17 36.5 L22 42 L27 36.5 Z"
                fill="#38bdf8"
                opacity="0.85"
                className="m6b-pebble-thruster"
              />
            )}
          </g>
        )}
        {variant === 'writer' && (
          <g>
            <line x1="22" y1="6" x2="22" y2="12" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="22" cy="5.5" r="2.4" fill="#e9d5ff" />
          </g>
        )}
        {variant === 'artist' && (
          <ellipse cx="22" cy="11.5" rx="10" ry="3.6" fill="#be185d" />
        )}
        {variant === 'reviewer' && (
          <ellipse cx="22" cy="6.5" rx="7.5" ry="2" fill="none" stroke="#fde047" strokeWidth="1.6" />
        )}

        <rect x="9" y="12" width="26" height="23" rx="11.5" fill={color} />
        <rect x="11" y="13.5" width="22" height="9" rx="6" fill="rgba(255,255,255,0.2)" />

        {variant === 'planner' ? (
          <g>
            <rect x="12.5" y="19" width="8.5" height="5.2" rx="2.2" fill="#0f172a" />
            <rect x="23" y="19" width="8.5" height="5.2" rx="2.2" fill="#0f172a" />
            <line x1="21" y1="21.2" x2="23" y2="21.2" stroke="#0f172a" strokeWidth="1.6" />
          </g>
        ) : variant === 'inspector' ? (
          <g>
            <rect x="13" y="19" width="18" height="5.6" rx="2.8" fill="#082f49" />
            <circle cx="18" cy="21.8" r="1.7" fill="#38bdf8" className="m6b-eye" />
            <circle cx="26" cy="21.8" r="1.7" fill="#38bdf8" className="m6b-eye" />
          </g>
        ) : (
          <g>
            <circle cx="17.5" cy="22" r="2.2" fill="#0b0d12" className="m6b-eye" />
            <circle cx="26.5" cy="22" r="2.2" fill="#0b0d12" className="m6b-eye" />
            <circle cx="18.2" cy="21.2" r="0.75" fill="#ffffff" />
            <circle cx="27.2" cy="21.2" r="0.75" fill="#ffffff" />
          </g>
        )}

        <path d="M19.5 26.8 Q22 28.8 24.5 26.8" fill="none" stroke="#0b0d12" strokeWidth="1.5" strokeLinecap="round" />

        {withLaptop && (
          <g className="m6b-laptop">
            <rect x="13" y="29" width="18" height="9" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <rect x="15" y="31" width="14" height="5" rx="1" fill="#38bdf8" opacity="0.85" />
            <line x1="11" y1="38.5" x2="33" y2="38.5" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
            {working && (
              <>
                <circle cx="18" cy="27" r="1.2" fill="#38bdf8" className="m6b-spark m6b-spark-1" />
                <circle cx="26" cy="26" r="1.2" fill="#facc15" className="m6b-spark m6b-spark-2" />
              </>
            )}
          </g>
        )}
      </svg>
    </span>
  );
}

export function M6FactoryPage(_props?: { config?: unknown }) {
  const [data, setData] = useState<M6TelemetryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [inspectCard, setInspectCard] = useState<BoardCard | null>(null);
  const [tickDelta, setTickDelta] = useState(0);

  const fetchTelemetry = useCallback(async (force = false) => {
    try {
      setRefreshing(true);
      const res = await fetch(`/api/m6/telemetry${force ? '?force=1' : ''}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as M6TelemetryPayload;
      setData(json);
      setTickDelta(0);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không kết nối được telemetry M6');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTelemetry(false);
    const pollId = window.setInterval(() => void fetchTelemetry(false), 5000);
    const secId = window.setInterval(() => setTickDelta((s) => s + 1), 1000);
    return () => {
      window.clearInterval(pollId);
      window.clearInterval(secId);
    };
  }, [fetchTelemetry]);

  const board = data?.liveBoard;
  const agents = board?.agents || [];

  const agentMap = useMemo(() => {
    const m = new Map<string, BoardAgent>();
    for (const a of agents) m.set(a.id, a);
    return m;
  }, [agents]);

  const selectedAgent = selectedAgentId ? agentMap.get(selectedAgentId) || null : null;

  const filterCards = useCallback(
    (cards: BoardCard[]) => {
      const q = search.trim().toLowerCase();
      return cards.filter((c) => {
        if (selectedAgentId && c.agentId !== selectedAgentId) return false;
        if (!q) return true;
        return (
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.tag.label.toLowerCase().includes(q)
        );
      });
    },
    [search, selectedAgentId]
  );

  const cols = useMemo(() => {
    const raw = board?.columns || { todo: [], working: [], review: [], done: [] };
    return {
      todo: filterCards(raw.todo),
      working: filterCards(raw.working),
      review: filterCards(raw.review),
      done: filterCards(raw.done)
    };
  }, [board, filterCards]);

  const workingCount = board?.workingCount ?? 0;
  const totalAgents = board?.totalAgents ?? 7;
  const inFlight = board?.inFlight || null;
  const inFlightAgent = inFlight?.agentId ? agentMap.get(inFlight.agentId) : null;

  const columnDefs: Array<{
    key: 'todo' | 'working' | 'review' | 'done';
    title: string;
    total: number;
    icon: string;
    accent: string;
  }> = [
    { key: 'todo', title: 'Chờ xử lý', total: board?.counts.todo ?? cols.todo.length, icon: '○', accent: '#94a3b8' },
    { key: 'working', title: 'Đang thực hiện', total: board?.counts.working ?? cols.working.length, icon: '◔', accent: '#f59e0b' },
    { key: 'review', title: 'Chờ kiểm duyệt', total: board?.counts.review ?? cols.review.length, icon: '◐', accent: '#a855f7' },
    { key: 'done', title: 'Đã hoàn tất', total: board?.counts.done ?? cols.done.length, icon: '●', accent: '#22c55e' }
  ];

  return (
    <div className="m6b-page-wrap">
      <div className="m6b-shell">
        {/* LEFT SIDEBAR: LIVE AGENTS ROSTER (100% REAL OS PROCESS STATE) */}
        <aside className="m6b-sidebar">
          <div className="m6b-sidebar-top">
            <div className="m6b-brand-row">
              <span className={`m6b-live-dot ${workingCount > 0 ? 'is-on' : ''}`} />
              <span className="m6b-brand-title">Nhà máy FDE M6</span>
              <span className="m6b-live-pill">{workingCount > 0 ? 'LIVE' : 'IDLE'}</span>
            </div>

            <button
              type="button"
              className={`m6b-nav-item ${selectedAgentId === null ? 'is-active' : ''}`}
              onClick={() => setSelectedAgentId(null)}
            >
              <span className="m6b-nav-ico">⊞</span>
              <span>Toàn sàn trực tiếp</span>
            </button>
          </div>

          <div className="m6b-roster-head">
            <span>AGENTS ({workingCount}/{totalAgents} CHẠY)</span>
            {selectedAgentId && (
              <button type="button" className="m6b-clear-btn" onClick={() => setSelectedAgentId(null)}>
                Hiện tất cả
              </button>
            )}
          </div>

          <div className="m6b-roster-list">
            {agents.map((ag) => {
              const isSelected = selectedAgentId === ag.id;
              const liveTimer = ag.isWorking && ag.elapsedSec !== undefined
                ? formatDuration(ag.elapsedSec + tickDelta)
                : null;
              const isZoe = ag.id === 'zoe';
              const isPebble = ag.id === 'pebble';
              const nextSlot = isPebble ? getNextSlotCountdown() : null;
              return (
                <button
                  key={ag.id}
                  type="button"
                  className={`m6b-agent-row ${isSelected ? 'is-selected' : ''} ${ag.isWorking ? 'is-busy' : 'is-idle'} ${isZoe ? 'is-zoe-row' : ''} ${isPebble ? 'is-pebble-row' : ''}`}
                  onClick={() => setSelectedAgentId(isSelected ? null : ag.id)}
                >
                  <div className="m6b-agent-avatar-wrap">
                    <AgentMascot variant={ag.mascot} color={ag.color} size={34} working={ag.isWorking} />
                    <span className={`m6b-agent-status-dot is-${ag.state}`} />
                  </div>
                  <div className="m6b-agent-meta">
                    <div className="m6b-agent-name-line">
                      <span className="m6b-agent-name">{ag.name}</span>
                      <span className="m6b-agent-engine">{ag.engine}</span>
                      {isZoe && ag.isWorking && (
                        <span className="m6b-zoe-eq" aria-hidden="true">
                          <i /><i /><i /><i />
                        </span>
                      )}
                      {liveTimer && <span className="m6b-agent-timer">{liveTimer}</span>}
                    </div>
                    <div className="m6b-agent-task">
                      {isPebble && !ag.isWorking && nextSlot ? (
                        <span className="m6b-pebble-standby">
                          <span className="m6b-pebble-beacon" />
                          Canh mốc {nextSlot.slotLabel} · {nextSlot.remaining}
                        </span>
                      ) : isPebble && ag.isWorking ? (
                        <span className="m6b-pebble-live-txt">✦ Đang phát sóng đa kênh...</span>
                      ) : (
                        ag.activityText
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="m6b-sidebar-foot">
            <div className="m6b-foot-row">
              <span>Tác vụ đang chạy</span>
              <strong>{data?.supervisor.processes.length ?? 0}</strong>
            </div>
            <div className="m6b-foot-row">
              <span>Tự làm mới</span>
              <strong>5 giây · +{tickDelta}s</strong>
            </div>
          </div>
        </aside>

        {/* MAIN LIVE KANBAN FLOOR */}
        <div className="m6b-main">
          <header className="m6b-topbar">
            <div className="m6b-topbar-left">
              <h1 className="m6b-board-title">Sàn vận hành</h1>
              <div className="m6b-search-wrap">
                <span className="m6b-search-ico">⌕</span>
                <input
                  type="text"
                  className="m6b-search-input"
                  placeholder="Tìm mã bài, tiêu đề, công đoạn..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="m6b-topbar-right">
              <div className="m6b-meter" title="Số trạm đang làm việc tại thời điểm hiện tại">
                <div className="m6b-meter-bars">
                  {Array.from({ length: totalAgents }).map((_, i) => (
                    <span
                      key={i}
                      className={`m6b-meter-bar ${i < workingCount ? 'is-active' : ''}`}
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
                <span className="m6b-meter-label">
                  {workingCount} / {totalAgents} đang làm việc
                </span>
              </div>

              <button
                type="button"
                className={`m6b-refresh-btn ${refreshing ? 'is-spinning' : ''}`}
                onClick={() => void fetchTelemetry(true)}
                title="Quét lại tiến trình ngay"
              >
                ↻
              </button>
            </div>
          </header>

          {error && <div className="m6b-error-banner">Mất kết nối tạm thời: {error}</div>}

          {selectedAgent && (
            <div className="m6b-filter-banner">
              <span>
                Đang lọc riêng thẻ của <strong>{selectedAgent.name}</strong> ({selectedAgent.role})
              </span>
              <button type="button" onClick={() => setSelectedAgentId(null)}>
                Bỏ lọc · Xem toàn sàn
              </button>
            </div>
          )}

          {/* LIVE MOTION CONVEYOR STAGE — REAL CURRENTLY RUNNING WORKER */}
          {inFlight && !selectedAgentId && !search && (
            <div className="m6b-conveyor-stage" aria-label="Tiến trình đang chạy thực tế trên máy">
              <div className="m6b-conveyor-track">
                <span className="m6b-energy-beam" />
                <span className="m6b-energy-packet p1" />
                <span className="m6b-energy-packet p2" />
              </div>
              <div className="m6b-inflight-card" onClick={() => setInspectCard(inFlight)}>
                <div className="m6b-scan-sweep" />
                <div className="m6b-inflight-mascot">
                  <AgentMascot
                    variant={inFlightAgent?.mascot || 'lead'}
                    color={inFlightAgent?.color || '#34d399'}
                    size={48}
                    working
                    withLaptop
                  />
                </div>
                <div className="m6b-inflight-body">
                  <div className="m6b-inflight-top">
                    <span className="m6b-live-tag">● ĐANG XỬ LÝ TRỰC TIẾP · {inFlight.id}</span>
                    <span className="m6b-live-clock">
                      ⏱ {formatDuration((inFlight.elapsedSec || 0) + tickDelta)}
                    </span>
                  </div>
                  <div className="m6b-inflight-title">{inFlight.title}</div>
                  <div className="m6b-inflight-sub">
                    <strong>{inFlightAgent?.name || 'Agent'}:</strong> {inFlight.subtitle}
                  </div>
                  <div className="m6b-inflight-bar">
                    <div className="m6b-inflight-scanner" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 4-COLUMN LIVE KANBAN FLOOR */}
          <div className="m6b-columns">
            {columnDefs.map((col) => {
              const list = cols[col.key];
              return (
                <section key={col.key} className={`m6b-col m6b-col-${col.key}`}>
                  <div className="m6b-col-head">
                    <span className="m6b-col-icon" style={{ color: col.accent }}>
                      {col.icon}
                    </span>
                    <h2 className="m6b-col-title">{col.title}</h2>
                    <span className="m6b-col-count">{col.total}</span>
                  </div>

                  <div className="m6b-col-cards">
                    {list.length === 0 ? (
                      <div className="m6b-empty-col">
                        {col.key === 'working'
                          ? 'Hiện đang nghỉ giữa 2 nhịp tick'
                          : 'Không có thẻ phù hợp'}
                      </div>
                    ) : (
                      list.map((card) => {
                        const ag = card.agentId ? agentMap.get(card.agentId) : null;
                        const isLive = Boolean(card.isLiveProcess);
                        const isZoeCard = isLive && card.agentId === 'zoe';
                        const isPebbleCard = isLive && card.agentId === 'pebble';
                        return (
                          <article
                            key={`${col.key}-${card.id}-${card.hash}`}
                            className={`m6b-card ${isLive ? 'is-live-proc has-mascot' : ''} ${isZoeCard ? 'is-zoe-card' : ''} ${isPebbleCard ? 'is-pebble-card' : ''}`}
                            onClick={() => setInspectCard(card)}
                          >
                            {isLive && <div className="m6b-card-laser" />}
                            {isZoeCard && <div className="m6b-zoe-card-sweep" aria-hidden="true" />}
                            {isPebbleCard && (
                              <span className="m6b-pebble-plane" aria-hidden="true">✈</span>
                            )}
                            <div className="m6b-card-top">
                              <span className="m6b-card-id">
                                <span className="m6b-card-status-ico" style={{ color: col.accent }}>
                                  {col.icon}
                                </span>
                                {card.id}
                              </span>
                              <span className={`m6b-card-badge tone-${col.key}`}>
                                {isLive && card.elapsedSec !== undefined
                                  ? `${card.badge} · ${formatDuration(card.elapsedSec + tickDelta)}`
                                  : card.badge}
                              </span>
                            </div>

                            <div className="m6b-card-title">{card.title}</div>

                            {(isLive || col.key === 'review') && (
                              <div className="m6b-card-live-sub">
                                {isLive && (
                                  <span className="m6b-typing-dots">
                                    <i />
                                    <i />
                                    <i />
                                  </span>
                                )}
                                <span>{card.subtitle}</span>
                              </div>
                            )}

                            <div className="m6b-card-foot">
                              <span className={`m6b-tag tone-${card.tag.tone}`}>
                                <span className="m6b-tag-dot" />
                                {card.tag.label}
                              </span>
                              {col.key === 'done' && card.permalink && (
                                <a
                                  href={card.permalink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="m6b-link-chip"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  Xem bài ↗
                                </a>
                              )}
                            </div>

                            {isLive && ag && (
                              <div className="m6b-card-mascot" title={`${ag.name} (${ag.role}) đang chạy`}>
                                <AgentMascot
                                  variant={ag.mascot}
                                  color={ag.color}
                                  size={38}
                                  working
                                  withLaptop
                                />
                              </div>
                            )}
                          </article>
                        );
                      })
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* LIVE TICKET INSPECTOR MODAL */}
        {inspectCard && (
          <div className="m6b-modal-backdrop" onClick={() => setInspectCard(null)}>
            <div className="m6b-modal" onClick={(e) => e.stopPropagation()}>
              <div className="m6b-modal-head">
                <span className="m6b-card-id">{inspectCard.id}</span>
                <button type="button" className="m6b-modal-close" onClick={() => setInspectCard(null)}>
                  ✕
                </button>
              </div>
              <h3 className="m6b-modal-title">{inspectCard.title}</h3>
              <p className="m6b-modal-sub">{inspectCard.subtitle}</p>
              <div className="m6b-modal-meta">
                <div>
                  <span>Trạng thái</span>
                  <strong>{inspectCard.badge}</strong>
                </div>
                <div>
                  <span>Phân loại</span>
                  <strong>{inspectCard.tag.label}</strong>
                </div>
                <div>
                  <span>Agent phụ trách</span>
                  <strong>
                    {inspectCard.agentId ? agentMap.get(inspectCard.agentId)?.name || inspectCard.agentId : 'Chưa gán'}
                  </strong>
                </div>
              </div>
              {inspectCard.permalink && (
                <a
                  href={inspectCard.permalink}
                  target="_blank"
                  rel="noreferrer"
                  className="m6b-modal-link"
                >
                  Mở bài đăng thực tế ↗
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
