import { useCallback, useEffect, useMemo, useState } from 'react';
import './m6Factory.css';

type AgentState = 'working' | 'reviewing' | 'picking' | 'idle';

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

function AgentMascot({
  variant,
  color,
  size = 32,
  working = false,
  withLaptop = false
}: {
  variant: string;
  color: string;
  size?: number;
  working?: boolean;
  withLaptop?: boolean;
}) {
  return (
    <span
      className={`m6b-mascot ${working ? 'is-working' : ''}`}
      style={{ width: size, height: size, ['--mascot-color' as string]: color }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 44 44" width={size} height={size} className="m6b-mascot-svg">
        {/* Soft under-shadow */}
        <ellipse cx="22" cy="39" rx="11" ry="2.6" fill="rgba(0,0,0,0.45)" />

        {/* Variant top accessory */}
        {variant === 'lead' && (
          <path d="M14 12 L17 6 L22 10 L27 6 L30 12 Z" fill="#facc15" stroke="#fde68a" strokeWidth="1" />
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

        {/* Cute rounded blob body */}
        <rect x="9" y="12" width="26" height="23" rx="11.5" fill={color} />
        <rect x="11" y="13.5" width="22" height="9" rx="6" fill="rgba(255,255,255,0.18)" />

        {/* Eyes */}
        {variant === 'planner' ? (
          /* Cool sunglasses */
          <g>
            <rect x="12.5" y="19" width="8.5" height="5.2" rx="2.2" fill="#0f172a" />
            <rect x="23" y="19" width="8.5" height="5.2" rx="2.2" fill="#0f172a" />
            <line x1="21" y1="21.2" x2="23" y2="21.2" stroke="#0f172a" strokeWidth="1.6" />
            <line x1="14.5" y1="20.6" x2="17" y2="20.6" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" strokeLinecap="round" />
          </g>
        ) : variant === 'inspector' ? (
          /* Cyan glowing visor */
          <g>
            <rect x="13" y="19" width="18" height="5.6" rx="2.8" fill="#082f49" />
            <circle cx="18" cy="21.8" r="1.7" fill="#38bdf8" className="m6b-eye" />
            <circle cx="26" cy="21.8" r="1.7" fill="#38bdf8" className="m6b-eye" />
          </g>
        ) : (
          /* Expressive kawaii eyes */
          <g>
            <circle cx="17.5" cy="22" r="2.2" fill="#0b0d12" className="m6b-eye" />
            <circle cx="26.5" cy="22" r="2.2" fill="#0b0d12" className="m6b-eye" />
            <circle cx="18.2" cy="21.2" r="0.75" fill="#ffffff" />
            <circle cx="27.2" cy="21.2" r="0.75" fill="#ffffff" />
            {/* Rosy cheeks */}
            <ellipse cx="14" cy="25.2" rx="1.8" ry="1" fill="rgba(255,255,255,0.3)" />
            <ellipse cx="30" cy="25.2" rx="1.8" ry="1" fill="rgba(255,255,255,0.3)" />
          </g>
        )}

        {/* Tiny smile */}
        <path d="M19.5 26.8 Q22 28.8 24.5 26.8" fill="none" stroke="#0b0d12" strokeWidth="1.5" strokeLinecap="round" />

        {/* Optional tiny glowing laptop when working on a card */}
        {withLaptop && (
          <g className="m6b-laptop">
            <rect x="13" y="29" width="18" height="9" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <rect x="15" y="31" width="14" height="5" rx="1" fill="#38bdf8" opacity="0.75" />
            <line x1="11" y1="38.5" x2="33" y2="38.5" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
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

  const fetchTelemetry = useCallback(async (force = false) => {
    try {
      setRefreshing(true);
      const res = await fetch(`/api/m6/telemetry${force ? '?force=1' : ''}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as M6TelemetryPayload;
      setData(json);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không kết nối được telemetry M6');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTelemetry(false);
    const id = window.setInterval(() => void fetchTelemetry(false), 5000);
    return () => window.clearInterval(id);
  }, [fetchTelemetry]);

  const board = data?.liveBoard;
  const agents = board?.agents || [];

  const agentMap = useMemo(() => {
    const m = new Map<string, BoardAgent>();
    for (const a of agents) m.set(a.id, a);
    return m;
  }, [agents]);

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
  const inFlightAgent = inFlight?.agentId ? agentMap.get(inFlight.agentId) : agents[0];

  const columnDefs: Array<{
    key: 'todo' | 'working' | 'review' | 'done';
    title: string;
    total: number;
    icon: string;
    accent: string;
  }> = [
    { key: 'todo', title: 'Chờ xử lý', total: board?.counts.todo ?? cols.todo.length, icon: '○', accent: '#94a3b8' },
    { key: 'working', title: 'Đang làm', total: board?.counts.working ?? cols.working.length, icon: '◔', accent: '#f59e0b' },
    { key: 'review', title: 'Đang duyệt', total: board?.counts.review ?? cols.review.length, icon: '◐', accent: '#a855f7' },
    { key: 'done', title: 'Đã xong', total: board?.counts.done ?? cols.done.length, icon: '●', accent: '#22c55e' }
  ];

  return (
    <div className="m6b-shell">
      {/* LEFT SIDEBAR: LIVE AGENTS ROSTER */}
      <aside className="m6b-sidebar">
        <div className="m6b-sidebar-top">
          <div className="m6b-brand-row">
            <span className={`m6b-live-dot ${data?.supervisor.running ? 'is-on' : ''}`} />
            <span className="m6b-brand-title">Nhà máy FDE M6</span>
            <span className="m6b-live-pill">LIVE</span>
          </div>

          <button
            type="button"
            className={`m6b-nav-item ${selectedAgentId === null ? 'is-active' : ''}`}
            onClick={() => setSelectedAgentId(null)}
          >
            <span className="m6b-nav-ico">⊞</span>
            <span>Sàn vận hành trực tiếp</span>
          </button>
        </div>

        <div className="m6b-roster-head">
          <span>AGENTS ({totalAgents})</span>
          {selectedAgentId && (
            <button type="button" className="m6b-clear-btn" onClick={() => setSelectedAgentId(null)}>
              Hiện tất cả
            </button>
          )}
        </div>

        <div className="m6b-roster-list">
          {agents.map((ag) => {
            const isSelected = selectedAgentId === ag.id;
            const isBusy = ag.state === 'working' || ag.state === 'reviewing' || ag.state === 'picking';
            return (
              <button
                key={ag.id}
                type="button"
                className={`m6b-agent-row ${isSelected ? 'is-selected' : ''} ${isBusy ? 'is-busy' : ''}`}
                onClick={() => setSelectedAgentId(isSelected ? null : ag.id)}
              >
                <div className="m6b-agent-avatar-wrap">
                  <AgentMascot variant={ag.mascot} color={ag.color} size={34} working={isBusy} />
                  <span className={`m6b-agent-status-dot is-${ag.state}`} />
                </div>
                <div className="m6b-agent-meta">
                  <div className="m6b-agent-name-line">
                    <span className="m6b-agent-name">{ag.name}</span>
                    <span className="m6b-agent-engine">{ag.engine}</span>
                  </div>
                  <div className="m6b-agent-task">{ag.activityText}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="m6b-sidebar-foot">
          <div className="m6b-foot-row">
            <span>Tiến trình sống</span>
            <strong>{data?.supervisor.processes.length ?? 0}</strong>
          </div>
          <div className="m6b-foot-row">
            <span>Trạng thái sàn</span>
            <strong>{data?.supervisor.running ? 'Đang chạy' : 'Chờ nhịp'}</strong>
          </div>
        </div>
      </aside>

      {/* MAIN LIVE KANBAN FLOOR */}
      <div className="m6b-main">
        <header className="m6b-topbar">
          <div className="m6b-topbar-left">
            <h1 className="m6b-board-title">Board</h1>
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
            {/* Activity equalizer bars like "4 of 8 working" */}
            <div className="m6b-meter" title="Số agent đang xử lý việc hiện tại">
              <div className="m6b-meter-bars">
                {Array.from({ length: totalAgents }).map((_, i) => (
                  <span
                    key={i}
                    className={`m6b-meter-bar ${i < workingCount ? 'is-active' : ''}`}
                    style={{ animationDelay: `${i * 120}ms` }}
                  />
                ))}
              </div>
              <span className="m6b-meter-label">
                {workingCount} / {totalAgents} đang chạy
              </span>
            </div>

            <button
              type="button"
              className={`m6b-refresh-btn ${refreshing ? 'is-spinning' : ''}`}
              onClick={() => void fetchTelemetry(true)}
              title="Làm mới trạng thái ngay"
            >
              ↻
            </button>
          </div>
        </header>

        {error && <div className="m6b-error-banner">Mất kết nối tạm thời: {error}</div>}

        {/* FLOATING IN-FLIGHT CARD SHOWCASE (LIVE ACTION RIBBON) */}
        {inFlight && !selectedAgentId && !search && (
          <div className="m6b-inflight-stage" aria-label="Tác vụ đang di chuyển trên dây chuyền">
            <div className="m6b-inflight-card" onClick={() => setInspectCard(inFlight)}>
              <div className="m6b-inflight-mascot">
                <AgentMascot
                  variant={inFlightAgent?.mascot || 'artist'}
                  color={inFlightAgent?.color || '#f472b6'}
                  size={44}
                  working
                  withLaptop
                />
              </div>
              <div className="m6b-inflight-body">
                <div className="m6b-inflight-top">
                  <span className="m6b-card-id">{inFlight.id}</span>
                  <span className="m6b-inflight-badge">
                    {inFlightAgent?.name || 'Agent'} đang xử lý trực tiếp
                  </span>
                </div>
                <div className="m6b-inflight-title">{inFlight.title}</div>
                <div className="m6b-inflight-sub">{inFlight.subtitle}</div>
                <div className="m6b-inflight-bar">
                  <div className="m6b-inflight-fill" style={{ width: `${inFlight.progressPct}%` }} />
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
                    <div className="m6b-empty-col">Chưa có bài nào trong cột này</div>
                  ) : (
                    list.map((card) => {
                      const ag = card.agentId ? agentMap.get(card.agentId) : null;
                      const showMascot = Boolean(ag && (col.key === 'working' || col.key === 'review'));
                      return (
                        <article
                          key={`${col.key}-${card.id}-${card.hash}`}
                          className={`m6b-card ${card.isLiveProcess ? 'is-live-proc' : ''} ${showMascot ? 'has-mascot' : ''}`}
                          onClick={() => setInspectCard(card)}
                        >
                          <div className="m6b-card-top">
                            <span className="m6b-card-id">
                              <span
                                className="m6b-card-status-ico"
                                style={{ color: col.accent }}
                              >
                                {col.icon}
                              </span>
                              {card.id}
                            </span>
                            <span className={`m6b-card-badge tone-${col.key}`}>{card.badge}</span>
                          </div>

                          <div className="m6b-card-title">{card.title}</div>

                          {(col.key === 'working' || col.key === 'review') && (
                            <div className="m6b-card-live-sub">
                              <span className="m6b-typing-dots">
                                <i />
                                <i />
                                <i />
                              </span>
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

                          {showMascot && ag && (
                            <div className="m6b-card-mascot" title={`${ag.name} (${ag.role})`}>
                              <AgentMascot
                                variant={ag.mascot}
                                color={ag.color}
                                size={36}
                                working={col.key === 'working' || ag.isWorking}
                                withLaptop={col.key === 'working'}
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
                <span>Công đoạn</span>
                <strong>{inspectCard.badge}</strong>
              </div>
              <div>
                <span>Phân loại</span>
                <strong>{inspectCard.tag.label}</strong>
              </div>
              <div>
                <span>Agent phụ trách</span>
                <strong>
                  {inspectCard.agentId ? agentMap.get(inspectCard.agentId)?.name || inspectCard.agentId : 'Đang chờ nhận'}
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
  );
}
