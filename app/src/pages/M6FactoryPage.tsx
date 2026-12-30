import { useCallback, useEffect, useMemo, useState } from 'react';
import './m6Factory.css';

type AgentState = 'working' | 'reviewing' | 'idle';

interface BoardCard {
  id: string;
  hash: string;
  title: string;
  subtitle: string;
  tag: { label: string; tone: string };
  badge: string;
  column?: string;
  agentId?: string | null;
  isLiveProcess?: boolean;
  elapsedSec?: number;
  elapsedLabel?: string;
  permalink?: string | null;
  updatedAt?: string;
  isRevise?: boolean;
}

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
  idleReason?: string;
  concurrentCount?: number;
  skill?: string | null;
  pinnedCount?: number;
  pinnedTurns?: number;
  pinnedCap?: number;
  latestSessionUrl?: string | null;
  activeCard?: BoardCard | null;
}

interface PebbleScheduleInfo {
  poolDepth: number;
  radarSignalCount: number;
  radarHotCount: number;
  paceLabel: string;
  nextSlotAt: string | null;
  nextSlotLabel: string | null;
  nextReason: string;
}

interface PoolBucket {
  id: string;
  label: string;
  shortLabel: string;
  accent: string;
  fromAgent: string | null;
  toAgents: string[];
  count: number;
  reviseCount?: number;
  emptyNote?: string;
  items: BoardCard[];
}

interface M6TelemetryPayload {
  ok: boolean;
  available: boolean;
  generatedAt: string;
  kpis?: {
    publishedToday: number;
    readyToPublish: number;
    p5RiskSafe: number;
  };
  liveBoard?: {
    workingCount: number;
    totalAgents: number;
    agents: BoardAgent[];
    pools?: PoolBucket[];
    reviseLoopCount?: number;
    pebbleSchedule?: PebbleScheduleInfo | null;
    flowStatus?: {
      mode: 'active' | 'buffered' | 'idle';
      headline: string;
      detail: string;
      parallelActive?: boolean;
    };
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

function getDynamicPebbleCountdown(schedule?: PebbleScheduleInfo | null): {
  slotLabel: string;
  remaining: string;
  reason: string;
  isRadarHot: boolean;
} {
  if (schedule?.nextSlotAt && schedule.nextSlotLabel) {
    const targetMs = Date.parse(schedule.nextSlotAt);
    if (!Number.isNaN(targetMs)) {
      const diffSec = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      return {
        slotLabel: schedule.nextSlotLabel,
        remaining: diffSec > 0 ? formatDuration(diffSec) : 'Sắp lên sóng',
        reason: schedule.nextReason || schedule.paceLabel || 'Theo lịch Pool + Radar',
        isRadarHot: (schedule.radarHotCount || 0) > 0
      };
    }
  }
  return {
    slotLabel: '--:--',
    remaining: 'Đang tính lịch...',
    reason: schedule?.paceLabel || 'Lịch động Pool + Radar',
    isRadarHot: false
  };
}

function AgentMascot({
  variant,
  color,
  size = 42,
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
      className={`p2p-mascot ${working ? 'is-working' : 'is-idle'} ${isZoe ? 'is-zoe' : ''} ${isPebble ? 'is-pebble' : ''}`}
      style={{ width: size, height: size, ['--mascot-color' as string]: color }}
      aria-hidden="true"
    >
      {working && <span className="p2p-mascot-sonar" />}
      {isZoe && <span className={`p2p-zoe-radar ${working ? 'is-fast' : ''}`} />}
      {isPebble && <span className={`p2p-pebble-ring ${working ? 'is-launching' : ''}`} />}
      <svg viewBox="0 0 44 44" width={size} height={size} className="p2p-mascot-svg">
        <ellipse cx="22" cy="39" rx="11" ry="2.6" fill="rgba(0,0,0,0.45)" />

        {isZoe && (
          <g className="p2p-zoe-crown">
            <path d="M14 12 L17 5.5 L22 9.5 L27 5.5 L30 12 Z" fill="#facc15" stroke="#fde68a" strokeWidth="1" />
            <circle cx="17" cy="5.5" r="1.1" fill="#fef08a" />
            <circle cx="27" cy="5.5" r="1.1" fill="#fef08a" />
            {working && (
              <>
                <circle cx="7.5" cy="14" r="1.4" fill="#34d399" className="p2p-zoe-spark s1" />
                <circle cx="36.5" cy="13" r="1.5" fill="#facc15" className="p2p-zoe-spark s2" />
                <path d="M33 27 L39.5 21" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" className="p2p-zoe-baton" />
                <circle cx="39.8" cy="20.6" r="1.6" fill="#34d399" className="p2p-zoe-baton" />
              </>
            )}
          </g>
        )}

        {variant === 'writer' && (
          <g>
            <line x1="22" y1="6" x2="22" y2="12" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="22" cy="5.5" r="2.4" fill="#e9d5ff" />
          </g>
        )}
        {variant === 'artist' && <ellipse cx="22" cy="11.5" rx="10" ry="3.6" fill="#be185d" />}
        {variant === 'reviewer' && (
          <ellipse cx="22" cy="6.5" rx="7.5" ry="2" fill="none" stroke="#fde047" strokeWidth="1.6" className="p2p-halo" />
        )}
        {isPebble && (
          <g className="p2p-pebble-antenna">
            <line x1="22" y1="12" x2="22" y2="5.5" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" />
            <circle cx="22" cy="4.5" r="2.1" fill="#38bdf8" className="p2p-pebble-led" />
            <path d="M16.5 6.5 A6.5 6.5 0 0 1 27.5 6.5" fill="none" stroke="#38bdf8" strokeWidth="1.3" strokeLinecap="round" className="p2p-pebble-arc a1" />
            <path d="M13.5 4.2 A10 10 0 0 1 30.5 4.2" fill="none" stroke="#818cf8" strokeWidth="1.1" strokeLinecap="round" className="p2p-pebble-arc a2" />
            {working && <path d="M17 36.5 L22 42 L27 36.5 Z" fill="#38bdf8" opacity="0.88" className="p2p-pebble-thruster" />}
          </g>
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
            <circle cx="18" cy="21.8" r="1.7" fill="#38bdf8" className="p2p-eye" />
            <circle cx="26" cy="21.8" r="1.7" fill="#38bdf8" className="p2p-eye" />
          </g>
        ) : (
          <g>
            <circle cx="17.5" cy="22" r="2.2" fill="#0b0d12" className="p2p-eye" />
            <circle cx="26.5" cy="22" r="2.2" fill="#0b0d12" className="p2p-eye" />
            <circle cx="18.2" cy="21.2" r="0.75" fill="#ffffff" />
            <circle cx="27.2" cy="21.2" r="0.75" fill="#ffffff" />
          </g>
        )}

        <path d="M19.5 26.8 Q22 28.8 24.5 26.8" fill="none" stroke="#0b0d12" strokeWidth="1.5" strokeLinecap="round" />

        {withLaptop && (
          <g className="p2p-laptop">
            <rect x="13" y="29" width="18" height="9" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <rect x="15" y="31" width="14" height="5" rx="1" fill="#38bdf8" opacity="0.85" />
            <line x1="11" y1="38.5" x2="33" y2="38.5" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
            {working && (
              <>
                <circle cx="18" cy="27" r="1.2" fill="#38bdf8" className="p2p-spark s1" />
                <circle cx="26" cy="26" r="1.2" fill="#facc15" className="p2p-spark s2" />
              </>
            )}
          </g>
        )}
      </svg>
    </span>
  );
}

function FlowPipe({
  active,
  hasFlow,
  accent,
  dimmed
}: {
  active: boolean;
  hasFlow: boolean;
  accent: string;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`p2p-pipe ${active ? 'is-active' : hasFlow ? 'is-ready' : 'is-quiet'} ${dimmed ? 'is-dimmed' : ''}`}
      style={{ ['--pipe-color' as string]: accent }}
      aria-hidden="true"
    >
      <div className="p2p-pipe-rail">
        <span className="p2p-pipe-beam" />
        {(active || hasFlow) && <span className="p2p-pipe-packet p1" />}
        {active && <span className="p2p-pipe-packet p2" />}
      </div>
      <span className="p2p-pipe-arrow">▸</span>
    </div>
  );
}

function BranchPipe({
  direction,
  active,
  hasFlow,
  topColor = '#fb923c',
  bottomColor = '#f472b6',
  dimmed
}: {
  direction: 'split' | 'merge';
  active: boolean;
  hasFlow: boolean;
  topColor?: string;
  bottomColor?: string;
  dimmed?: boolean;
}) {
  const isSplit = direction === 'split';
  const pathTop = isSplit
    ? 'M 2 56 C 18 56, 18 22, 36 22'
    : 'M 2 22 C 20 22, 20 56, 36 56';
  const pathBottom = isSplit
    ? 'M 2 56 C 18 56, 18 90, 36 90'
    : 'M 2 90 C 20 90, 20 56, 36 56';
  const strokeOpacity = active ? 0.95 : hasFlow ? 0.6 : 0.3;

  return (
    <div
      className={`p2p-branch-pipe ${active ? 'is-active' : hasFlow ? 'is-ready' : 'is-quiet'} ${dimmed ? 'is-dimmed' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 38 112" width="34" height="112" fill="none">
        <path d={pathTop} stroke="rgba(148,163,184,0.18)" strokeWidth="4" strokeLinecap="round" />
        <path d={pathBottom} stroke="rgba(148,163,184,0.18)" strokeWidth="4" strokeLinecap="round" />
        <path
          d={pathTop}
          stroke={topColor}
          strokeOpacity={strokeOpacity}
          strokeWidth={active ? '2.6' : '2'}
          strokeLinecap="round"
          strokeDasharray={active || hasFlow ? '6 6' : undefined}
          className={active ? 'p2p-svg-dash-fast' : hasFlow ? 'p2p-svg-dash-slow' : ''}
        />
        <path
          d={pathBottom}
          stroke={bottomColor}
          strokeOpacity={strokeOpacity}
          strokeWidth={active ? '2.6' : '2'}
          strokeLinecap="round"
          strokeDasharray={active || hasFlow ? '6 6' : undefined}
          className={active ? 'p2p-svg-dash-fast' : hasFlow ? 'p2p-svg-dash-slow' : ''}
        />
      </svg>
    </div>
  );
}

function PoolCapsule({
  pool,
  highlighted,
  dimmed,
  onOpen
}: {
  pool: PoolBucket;
  highlighted: boolean;
  dimmed: boolean;
  onOpen: (pool: PoolBucket) => void;
}) {
  const fillPct = pool.count === 0 ? 0 : Math.min(92, Math.max(24, Math.round(Math.log10(pool.count + 1) * 52)));
  return (
    <button
      type="button"
      className={`p2p-pool ${pool.count > 0 ? 'has-items' : 'is-empty'} ${highlighted ? 'is-highlighted' : ''} ${dimmed ? 'is-dimmed' : ''}`}
      style={{ ['--pool-color' as string]: pool.accent }}
      onClick={() => onOpen(pool)}
      title={pool.count > 0 ? `Bấm xem ${pool.count} bài trong ${pool.label}` : (pool.emptyNote || `${pool.label} đang trống`)}
    >
      <div className="p2p-pool-tank">
        <span className="p2p-pool-glass-shine" aria-hidden="true" />
        {pool.count > 0 && (
          <div className="p2p-pool-liquid" style={{ height: `${fillPct}%` }}>
            <span className="p2p-pool-meniscus" />
          </div>
        )}
        <span className="p2p-pool-count">{pool.count}</span>
      </div>
      <div className="p2p-pool-name">{pool.shortLabel}</div>
      <div className={`p2p-pool-hint ${pool.count > 0 ? 'is-filled' : ''}`}>
        {pool.count > 0 ? `${pool.count} bài` : 'Trống'}
      </div>
    </button>
  );
}

function AgentStation({
  agent,
  tickDelta,
  selected,
  dimmed,
  onSelect,
  compact = false,
  pebbleSchedule = null
}: {
  agent: BoardAgent;
  tickDelta: number;
  selected: boolean;
  dimmed: boolean;
  onSelect: (id: string) => void;
  compact?: boolean;
  pebbleSchedule?: PebbleScheduleInfo | null;
}) {
  const isPebble = agent.id === 'pebble';
  const nextSlot = isPebble ? getDynamicPebbleCountdown(pebbleSchedule) : null;
  const elapsedSec = agent.activeCard?.elapsedSec ?? agent.elapsedSec ?? 0;
  const liveTimer = agent.isWorking ? formatDuration(elapsedSec + tickDelta) : null;
  const cardTitle = agent.activeCard?.title;
  const multiCount = agent.concurrentCount && agent.concurrentCount > 1 ? agent.concurrentCount : 0;

  return (
    <button
      type="button"
      className={`p2p-station ${agent.isWorking ? 'is-working' : 'is-idle'} ${selected ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''} ${compact ? 'is-compact' : ''} is-agent-${agent.id}`}
      style={{ ['--agent-color' as string]: agent.color }}
      onClick={() => onSelect(agent.id)}
    >
      <div className="p2p-station-accent" aria-hidden="true" />
      {agent.isWorking && <div className="p2p-station-laser" />}
      {isPebble && agent.isWorking && (
        <span className="p2p-pebble-plane" aria-hidden="true">✈</span>
      )}

      <div className="p2p-station-head">
        <AgentMascot
          variant={agent.mascot}
          color={agent.color}
          size={compact ? 38 : 44}
          working={agent.isWorking}
          withLaptop={agent.isWorking && !isPebble}
        />
        <div className="p2p-station-id">
          <div className="p2p-station-name-row">
            <span className="p2p-station-name">{agent.name}</span>
            <span className={`p2p-station-dot ${agent.isWorking ? 'is-on' : ''}`} />
            {multiCount > 1 && <span className="p2p-multi-badge">×{multiCount}</span>}
          </div>
          <span className="p2p-station-role">{agent.engine}</span>
        </div>
        {liveTimer && <span className="p2p-station-timer">⏱ {liveTimer}</span>}
      </div>

      <div className="p2p-station-body">
        {agent.isWorking ? (
          <>
            <div className="p2p-station-work-title">
              {cardTitle || agent.activityText}
            </div>
            <div className="p2p-station-work-sub">
              <span className="p2p-typing-dots"><i /><i /><i /></span>
              <span>{agent.activeCard?.subtitle || agent.activityText}</span>
            </div>
            <div className="p2p-station-scanbar">
              <span className="p2p-station-scanner" />
            </div>
          </>
        ) : isPebble && nextSlot ? (
          <div className="p2p-pebble-standby-box">
            <div className="p2p-pebble-standby-line">
              <span className="p2p-pebble-beacon" />
              <span>Lịch động <strong>{nextSlot.slotLabel}</strong></span>
            </div>
            <div className="p2p-pebble-countdown">{nextSlot.remaining}</div>
            <div className={`p2p-pebble-reason ${nextSlot.isRadarHot ? 'is-hot' : ''}`}>
              {nextSlot.reason}
            </div>
          </div>
        ) : (
          <div className="p2p-station-idle-box">
            <span className="p2p-idle-pill">{agent.idleReason || 'Hồ trống · Đã xử lý hết'}</span>
          </div>
        )}
      </div>

      {agent.skill && (
        <div className="p2p-station-skill-bar">
          <span className="p2p-skill-tag">/{agent.skill}</span>
          {agent.pinnedCount && agent.pinnedCount > 0 ? (
            agent.latestSessionUrl ? (
              <a
                href={agent.latestSessionUrl}
                target="_blank"
                rel="noreferrer"
                className="p2p-pin-pill is-pinned"
                onClick={(e) => e.stopPropagation()}
                title={`Mở phiên Gemini đang ghim (${agent.pinnedCount} phiên · ${agent.pinnedTurns}/${agent.pinnedCap} lượt)`}
              >
                📌 {agent.pinnedCount} phiên · {agent.pinnedTurns}/{agent.pinnedCap} ↗
              </a>
            ) : (
              <span className="p2p-pin-pill is-pinned">
                📌 {agent.pinnedCount} phiên · {agent.pinnedTurns}/{agent.pinnedCap}
              </span>
            )
          ) : (
            <span className="p2p-pin-pill">
              {agent.id === 'berry' || agent.id === 'mocha' ? '⚡ Media/Vision' : '📌 Sẵn sàng ghim'}
            </span>
          )}
        </div>
      )}
    </button>
  );
}

export function M6FactoryPage(_props?: { config?: unknown }) {
  const [data, setData] = useState<M6TelemetryPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [focusedAgentId, setFocusedAgentId] = useState<string | null>(null);
  const [openPoolId, setOpenPoolId] = useState<string | null>(null);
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
      setError(e instanceof Error ? e.message : 'Mất kết nối tạm thời với sàn M6');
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
  const pools = board?.pools || [];
  const doneCards = board?.columns.done || [];

  const agentById = useMemo(() => {
    const m = new Map<string, BoardAgent>();
    for (const a of agents) m.set(a.id, a);
    return m;
  }, [agents]);

  const poolById = useMemo(() => {
    const m = new Map<string, PoolBucket>();
    for (const p of pools) m.set(p.id, p);
    return m;
  }, [pools]);

  const zoe = agentById.get('zoe');
  const grape = agentById.get('grape');
  const peach = agentById.get('peach');
  const berry = agentById.get('berry');
  const mocha = agentById.get('mocha');
  const biscuit = agentById.get('biscuit');
  const pebble = agentById.get('pebble');

  const poolNews = poolById.get('pool_news') || { id: 'pool_news', label: 'Hồ Tin Chờ', shortLabel: 'Tin chờ', accent: '#94a3b8', fromAgent: null, toAgents: ['grape'], count: board?.counts.todo ?? 0, items: board?.columns.todo ?? [] };
  const poolMedia = poolById.get('pool_media') || { id: 'pool_media', label: 'Hồ Chờ Ảnh & Bố Cục', shortLabel: 'Chờ ảnh', accent: '#fb923c', fromAgent: 'grape', toAgents: ['peach', 'berry'], count: 0, items: [] };
  const poolVisualQa = poolById.get('pool_visual_qa') || { id: 'pool_visual_qa', label: 'Hồ Chờ Kiểm Ảnh', shortLabel: 'Kiểm ảnh', accent: '#38bdf8', fromAgent: 'berry', toAgents: ['mocha'], count: 0, items: [] };
  const poolReview = poolById.get('pool_review') || { id: 'pool_review', label: 'Hồ Thẩm Định & Sửa', shortLabel: 'Thẩm định', accent: '#facc15', fromAgent: 'mocha', toAgents: ['biscuit'], count: board?.counts.review ?? 0, items: board?.columns.review ?? [] };
  const poolPublish = poolById.get('pool_publish') || { id: 'pool_publish', label: 'Hồ Sẵn Sàng Lên Sóng', shortLabel: 'Chờ đăng', accent: '#818cf8', fromAgent: 'biscuit', toAgents: ['pebble'], count: data?.kpis?.readyToPublish ?? 0, items: [] };

  const openPool = openPoolId ? poolById.get(openPoolId) || null : null;
  const workingCount = board?.workingCount ?? 0;
  const totalAgents = board?.totalAgents ?? 7;
  const reviseLoopCount = board?.reviseLoopCount ?? poolReview.reviseCount ?? 0;
  const totalInPools = pools.reduce((acc, p) => acc + p.count, 0);

  const toggleAgent = (id: string) => {
    setFocusedAgentId((prev) => (prev === id ? null : id));
  };

  const isPoolRelated = (p: PoolBucket) => {
    if (!focusedAgentId) return false;
    return p.fromAgent === focusedAgentId || p.toAgents.includes(focusedAgentId);
  };

  const isAgentDimmed = (id: string) => Boolean(focusedAgentId && focusedAgentId !== id);
  const isPoolDimmed = (p: PoolBucket) => Boolean(focusedAgentId && !isPoolRelated(p));

  const creativeActive = Boolean(peach?.isWorking || berry?.isWorking);

  return (
    <div className="p2p-page">
      {/* 1. ZOE COMMAND BRIDGE */}
      <header className={`p2p-bridge ${zoe?.isWorking ? 'is-conducting' : ''}`}>
        <div className="p2p-bridge-left">
          <div className="p2p-zoe-badge" onClick={() => setFocusedAgentId(null)} title="Bấm để xem toàn sàn">
            <AgentMascot
              variant="lead"
              color={zoe?.color || '#34d399'}
              size={44}
              working={Boolean(zoe?.isWorking)}
            />
            <div className="p2p-zoe-info">
              <div className="p2p-zoe-title-row">
                <span className="p2p-zoe-name">Nhà máy FDE M6</span>
                <span className={`p2p-live-chip ${workingCount > 0 ? 'is-live' : ''}`}>
                  {workingCount > 0 ? 'LIVE' : 'STANDBY'}
                </span>
                {zoe?.isWorking && (
                  <span className="p2p-zoe-eq" aria-hidden="true">
                    <i /><i /><i /><i />
                  </span>
                )}
              </div>
              <div className="p2p-zoe-sub">
                <strong>Zoe:</strong> {zoe?.activityText || 'Đang giữ nhịp điều phối toàn sàn'}
              </div>
            </div>
          </div>
        </div>

        <div className="p2p-bridge-right">
          <div className="p2p-stat-pill">
            <span className="p2p-stat-label">Đang vận hành</span>
            <div className="p2p-meter-bars">
              {Array.from({ length: totalAgents }).map((_, i) => (
                <span
                  key={i}
                  className={`p2p-meter-bar ${i < workingCount ? 'is-on' : ''}`}
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
            <strong>{workingCount}/{totalAgents}</strong>
          </div>

          <div className="p2p-stat-pill">
            <span className="p2p-stat-label">Trong các hồ</span>
            <strong>{totalInPools}</strong>
          </div>

          <div className="p2p-stat-pill">
            <span className="p2p-stat-label">Lên sóng 24h</span>
            <strong className="is-green">{data?.kpis?.publishedToday ?? 0}</strong>
          </div>

          <button
            type="button"
            className={`p2p-refresh-btn ${refreshing ? 'is-spinning' : ''}`}
            onClick={() => void fetchTelemetry(true)}
            title={`Làm mới trực tiếp (+${tickDelta}s)`}
          >
            ↻
          </button>
        </div>
      </header>

      {error && <div className="p2p-error-banner">Mất kết nối tạm thời: {error}</div>}

      {focusedAgentId && (
        <div className="p2p-focus-bar">
          <span>
            Đang soi luồng Pool-to-Pool của <strong>{agentById.get(focusedAgentId)?.name}</strong> ({agentById.get(focusedAgentId)?.role})
          </span>
          <button type="button" onClick={() => setFocusedAgentId(null)}>
            Hiện toàn bộ dây chuyền
          </button>
        </div>
      )}

      {/* 2. LIVING POOL-TO-POOL ASSEMBLY FLOOR */}
      <section className="p2p-floor" aria-label="Dây chuyền Pool-to-Pool giữa các Agent">
        <div className="p2p-floor-head">
          <div className="p2p-floor-title">
            <span className={`p2p-floor-dot is-${board?.flowStatus?.mode || 'idle'}`} />
            <span>{board?.flowStatus?.headline || 'Dây chuyền Pool-to-Pool trực tiếp'}</span>
          </div>
          <span className="p2p-floor-tip">
            {board?.flowStatus?.detail || 'Bấm vào Hồ đệm để xem danh sách bài · Bấm vào Agent để soi đường vào/ra'}
          </span>
        </div>

        <div className="p2p-line">
          {/* POOL 1: TIN CHỜ */}
          <PoolCapsule
            pool={poolNews}
            highlighted={isPoolRelated(poolNews)}
            dimmed={isPoolDimmed(poolNews)}
            onOpen={(p) => setOpenPoolId(p.id)}
          />
          <FlowPipe
            active={Boolean(grape?.isWorking)}
            hasFlow={poolNews.count > 0}
            accent="#a78bfa"
            dimmed={Boolean(focusedAgentId && focusedAgentId !== 'grape')}
          />

          {/* STATION 1: GRAPE */}
          {grape && (
            <AgentStation
              agent={grape}
              tickDelta={tickDelta}
              selected={focusedAgentId === 'grape'}
              dimmed={isAgentDimmed('grape')}
              onSelect={toggleAgent}
            />
          )}
          <FlowPipe
            active={Boolean(grape?.isWorking || creativeActive)}
            hasFlow={poolMedia.count > 0}
            accent="#fb923c"
            dimmed={Boolean(focusedAgentId && !['grape', 'peach', 'berry'].includes(focusedAgentId))}
          />

          {/* POOL 2: CHỜ ẢNH */}
          <PoolCapsule
            pool={poolMedia}
            highlighted={isPoolRelated(poolMedia)}
            dimmed={isPoolDimmed(poolMedia)}
            onOpen={(p) => setOpenPoolId(p.id)}
          />
          <BranchPipe
            direction="split"
            active={creativeActive}
            hasFlow={poolMedia.count > 0}
            topColor="#fb923c"
            bottomColor="#f472b6"
            dimmed={Boolean(focusedAgentId && !['peach', 'berry'].includes(focusedAgentId))}
          />

          {/* STATION 2: CREATIVE STUDIO (PEACH + BERRY PARALLEL PODS) */}
          <div className={`p2p-studio-pod ${creativeActive ? 'is-working' : ''}`}>
            <div className="p2p-studio-label">Xưởng sáng tạo · song song</div>
            <div className="p2p-studio-stack">
              {peach && (
                <AgentStation
                  agent={peach}
                  tickDelta={tickDelta}
                  selected={focusedAgentId === 'peach'}
                  dimmed={isAgentDimmed('peach')}
                  onSelect={toggleAgent}
                  compact
                />
              )}
              {berry && (
                <AgentStation
                  agent={berry}
                  tickDelta={tickDelta}
                  selected={focusedAgentId === 'berry'}
                  dimmed={isAgentDimmed('berry')}
                  onSelect={toggleAgent}
                  compact
                />
              )}
            </div>
          </div>
          <BranchPipe
            direction="merge"
            active={Boolean(berry?.isWorking || mocha?.isWorking)}
            hasFlow={poolVisualQa.count > 0}
            topColor="#fb923c"
            bottomColor="#38bdf8"
            dimmed={Boolean(focusedAgentId && !['peach', 'berry', 'mocha'].includes(focusedAgentId))}
          />

          {/* POOL 3: KIỂM ẢNH */}
          <PoolCapsule
            pool={poolVisualQa}
            highlighted={isPoolRelated(poolVisualQa)}
            dimmed={isPoolDimmed(poolVisualQa)}
            onOpen={(p) => setOpenPoolId(p.id)}
          />
          <FlowPipe
            active={Boolean(mocha?.isWorking)}
            hasFlow={poolVisualQa.count > 0}
            accent="#38bdf8"
            dimmed={Boolean(focusedAgentId && focusedAgentId !== 'mocha')}
          />

          {/* STATION 3: MOCHA */}
          {mocha && (
            <AgentStation
              agent={mocha}
              tickDelta={tickDelta}
              selected={focusedAgentId === 'mocha'}
              dimmed={isAgentDimmed('mocha')}
              onSelect={toggleAgent}
            />
          )}
          <FlowPipe
            active={Boolean(mocha?.isWorking || biscuit?.isWorking)}
            hasFlow={poolReview.count > 0}
            accent="#facc15"
            dimmed={Boolean(focusedAgentId && !['mocha', 'biscuit'].includes(focusedAgentId))}
          />

          {/* POOL 4: THẨM ĐỊNH */}
          <PoolCapsule
            pool={poolReview}
            highlighted={isPoolRelated(poolReview)}
            dimmed={isPoolDimmed(poolReview)}
            onOpen={(p) => setOpenPoolId(p.id)}
          />
          <FlowPipe
            active={Boolean(biscuit?.isWorking)}
            hasFlow={poolReview.count > 0}
            accent="#facc15"
            dimmed={Boolean(focusedAgentId && focusedAgentId !== 'biscuit')}
          />

          {/* STATION 4: BISCUIT */}
          {biscuit && (
            <AgentStation
              agent={biscuit}
              tickDelta={tickDelta}
              selected={focusedAgentId === 'biscuit'}
              dimmed={isAgentDimmed('biscuit')}
              onSelect={toggleAgent}
            />
          )}
          <FlowPipe
            active={Boolean(biscuit?.isWorking || pebble?.isWorking)}
            hasFlow={poolPublish.count > 0}
            accent="#818cf8"
            dimmed={Boolean(focusedAgentId && !['biscuit', 'pebble'].includes(focusedAgentId))}
          />

          {/* POOL 5: CHỜ ĐĂNG */}
          <PoolCapsule
            pool={poolPublish}
            highlighted={isPoolRelated(poolPublish)}
            dimmed={isPoolDimmed(poolPublish)}
            onOpen={(p) => setOpenPoolId(p.id)}
          />
          <FlowPipe
            active={Boolean(pebble?.isWorking)}
            hasFlow={poolPublish.count > 0}
            accent="#4ade80"
            dimmed={Boolean(focusedAgentId && focusedAgentId !== 'pebble')}
          />

          {/* STATION 5: PEBBLE */}
          {pebble && (
            <AgentStation
              agent={pebble}
              tickDelta={tickDelta}
              selected={focusedAgentId === 'pebble'}
              dimmed={isAgentDimmed('pebble')}
              onSelect={toggleAgent}
              pebbleSchedule={board?.pebbleSchedule || null}
            />
          )}
        </div>

        {/* CURVED GLOWING FEEDBACK LOOP-BACK PIPE (BISCUIT -> BERRY) */}
        <div className={`p2p-loopback-wrap ${reviseLoopCount > 0 ? 'has-loop' : ''}`}>
          <svg className="p2p-loopback-svg" viewBox="0 0 1000 54" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="p2pLoopGrad" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#facc15" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#fb923c" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            <path
              d="M 745 4 C 745 44, 720 44, 675 44 L 385 44 C 340 44, 315 44, 315 4"
              fill="none"
              stroke="rgba(250, 204, 21, 0.16)"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M 745 4 C 745 44, 720 44, 675 44 L 385 44 C 340 44, 315 44, 315 4"
              fill="none"
              stroke="url(#p2pLoopGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="10 8"
              className={reviseLoopCount > 0 ? 'p2p-loop-svg-flow' : ''}
            />
            <polygon points="315,2 309,12 321,12" fill="#f472b6" />
          </svg>
          <button
            type="button"
            className="p2p-loop-pill"
            onClick={() => setOpenPoolId('pool_review')}
          >
            <span className="p2p-loop-icon">↺</span>
            <span>Luồng hồi lưu chỉnh ảnh:</span>
            <strong>{reviseLoopCount} bài tạm giữ</strong>
            <span className="p2p-loop-dir">Biscuit → Berry</span>
          </button>
        </div>
      </section>

      {/* 3. RECENTLY BROADCAST STRIP */}
      <section className="p2p-showcase" aria-label="Bài vừa lên sóng">
        <div className="p2p-showcase-head">
          <span className="p2p-showcase-dot" />
          <h2>Vừa lên sóng ({board?.counts.done ?? doneCards.length})</h2>
          <span className="p2p-showcase-sub">Bấm vào bài để xem trực tiếp trên Facebook</span>
        </div>
        <div className="p2p-showcase-grid">
          {doneCards.slice(0, 5).map((card) => (
            <a
              key={`${card.id}-${card.hash}`}
              href={card.permalink || '#'}
              target={card.permalink ? '_blank' : undefined}
              rel="noreferrer"
              className="p2p-done-card"
              onClick={(e) => {
                if (!card.permalink) e.preventDefault();
              }}
            >
              <div className="p2p-done-top">
                <span className="p2p-done-id">{card.id}</span>
                <span className="p2p-done-badge">{card.badge}</span>
              </div>
              <div className="p2p-done-title">{card.title}</div>
              <div className="p2p-done-foot">
                <span className="p2p-done-live">● Đã lên sóng</span>
                {card.permalink && <span className="p2p-done-link">Mở bài ↗</span>}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* SLIDE-OVER POOL DRAWER */}
      {openPool && (
        <div className="p2p-drawer-backdrop" onClick={() => setOpenPoolId(null)}>
          <aside className="p2p-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="p2p-drawer-head">
              <div>
                <span className="p2p-drawer-eyebrow" style={{ color: openPool.accent }}>
                  HỒ ĐỆM · {openPool.count} BÀI
                </span>
                <h3>{openPool.label}</h3>
              </div>
              <button type="button" className="p2p-drawer-close" onClick={() => setOpenPoolId(null)}>
                ✕
              </button>
            </div>
            <div className="p2p-drawer-list">
              {openPool.items.length === 0 ? (
                <div className="p2p-drawer-empty">Hồ hiện đang trống — các trạm đã bốc sạch bài.</div>
              ) : (
                openPool.items.map((item) => (
                  <div key={`${item.id}-${item.hash}`} className="p2p-drawer-item">
                    <div className="p2p-drawer-item-top">
                      <span className="p2p-drawer-item-id">{item.id}</span>
                      <span className={`p2p-drawer-item-badge ${item.isRevise ? 'is-revise' : ''}`}>
                        {item.badge}
                      </span>
                    </div>
                    <div className="p2p-drawer-item-title">{item.title}</div>
                    <div className="p2p-drawer-item-sub">{item.subtitle}</div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
