import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DEFAULT_M6_ROOT = '/srv/aios/workspaces/fb_gemini_traffic_pilot/runtime/autonomy/m6';
const CACHE_TTL_MS = 2500;

let cachedPayload = null;
let cachedAt = 0;

function readJsonSafe(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function statMtimeMs(filePath) {
  try {
    return fs.statSync(filePath).mtimeMs;
  } catch {
    return 0;
  }
}

function extractHash(id) {
  if (!id || typeof id !== 'string') return '';
  return id
    .replace(/^CP257-WEB-TEXT-/, '')
    .replace(/^UAHAY-WEB-/, '')
    .replace(/\.json$/, '');
}

function ticketCode(id) {
  const h = extractHash(id);
  return h ? `M6-${h.slice(0, 6).toUpperCase()}` : 'M6-ITEM';
}

function cleanHeadline(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/\s+-\s+(Báo|VnExpress|Tuổi Trẻ|Thanh Niên|Trung tâm|Dân trí|VietnamNet|VTV|Lao Động|Sài Gòn|Người Lao Động|Znews|Kênh 14).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferTag(title, sourceKind, stage) {
  const t = String(title || '').toLowerCase();
  if (stage === 'revise') return { label: 'Cần sửa P5', tone: 'amber' };
  if (stage === 'published') return { label: 'Đã lên sóng', tone: 'emerald' };
  if (t.includes('vành đai') || t.includes('metro') || t.includes('giao thông') || t.includes('tp.hcm') || t.includes('tp. hồ chí minh') || t.includes('thành phố')) {
    return { label: 'Đô thị', tone: 'blue' };
  }
  if (t.includes('festival') || t.includes('lễ hội') || t.includes('văn hóa') || t.includes('nhật bản') || t.includes('gốm') || t.includes('nghệ thuật')) {
    return { label: 'Văn hóa', tone: 'violet' };
  }
  if (t.includes('thủ khoa') || t.includes('học sinh') || t.includes('trường') || t.includes('công nghệ') || t.includes('ai ')) {
    return { label: 'Tri thức', tone: 'cyan' };
  }
  if (String(sourceKind || '').includes('LOCAL_NEWS')) {
    return { label: 'Tin địa phương', tone: 'slate' };
  }
  return { label: 'Nội dung M6', tone: 'indigo' };
}

function detectLiveProcesses() {
  try {
    const out = execFileSync('ps', ['-eo', 'pid,etime,args'], {
      encoding: 'utf8',
      timeout: 1500
    });
    const active = [];
    for (const rawLine of out.split('\n')) {
      const line = rawLine.trim();
      if (!line || !line.includes('uahay_')) continue;
      if (line.includes('ps -eo')) continue;
      const m = line.match(/^(\d+)\s+(\S+)\s+(.*)$/);
      if (!m) continue;
      const [, pidStr, etime, cmd] = m;
      let station = 'supervisor';
      let label = 'Điều phối M6';
      let actionText = 'Đang chạy vòng điều phối...';
      if (cmd.includes('uahay_cp258_native_web_text_runner') || cmd.includes('uahay_cp327_local_editorial_refill')) {
        station = 'text_qa';
        label = 'Biên tập Text';
        actionText = cmd.includes('cp327') ? 'Đang nạp tín hiệu & nguồn mới...' : 'Đang viết & duyệt bài Text...';
      } else if (cmd.includes('uahay_cp260_web_p2_native')) {
        station = 'p2_plan';
        label = 'Lập gói P2';
        actionText = 'Đang dựng kịch bản & duyệt P2...';
      } else if (cmd.includes('uahay_gemini_worker')) {
        station = 's01_media';
        label = 'Xưởng ảnh S01';
        actionText = 'Đang sinh ảnh trên Helium...';
      } else if (cmd.includes('uahay_cp263_native_web_p3_pixels') || cmd.includes('uahay_p2_native_visual')) {
        station = 'p4_pixel';
        label = 'Kiểm Pixel P4';
        actionText = 'Đang kiểm định pixel P4...';
      } else if (cmd.includes('uahay_cp335_native_image_p5') || cmd.includes('uahay_cp337_native_image_revision')) {
        station = 'p5_review';
        label = 'Thẩm định P5';
        actionText = cmd.includes('cp337') ? 'Đang sửa ảnh theo góp ý P5...' : 'Đang thẩm định rủi ro P5...';
      } else if (cmd.includes('publish')) {
        station = 'publish_hub';
        label = 'Xuất bản S6';
        actionText = 'Đang xuất bản lên FB & IG...';
      } else if (cmd.includes('uahay_m6_supervisor')) {
        station = 'supervisor';
        label = 'Điều phối M6';
        actionText = 'Đang điều phối dây chuyền';
      }
      const idMatch = cmd.match(/(?:UAHAY-WEB-|CP257-WEB-TEXT-)([a-f0-9]{6,24})/i);
      active.push({
        pid: Number(pidStr),
        etime,
        station,
        label,
        actionText,
        workHash: idMatch ? idMatch[1] : null
      });
    }
    return active;
  } catch {
    return [];
  }
}

function listRecentFiles(dirPath, predicate, limit = 40) {
  try {
    if (!fs.existsSync(dirPath)) return [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const files = [];
    for (const e of entries) {
      if (!e.isFile()) continue;
      if (predicate && !predicate(e.name)) continue;
      const full = path.join(dirPath, e.name);
      const mtimeMs = statMtimeMs(full);
      if (mtimeMs > 0) files.push({ name: e.name, full, mtimeMs });
    }
    files.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return files.slice(0, limit);
  } catch {
    return [];
  }
}

function listRecentDirs(dirPath, limit = 24) {
  try {
    if (!fs.existsSync(dirPath)) return [];
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    const dirs = [];
    for (const e of entries) {
      if (!e.isDirectory()) continue;
      const full = path.join(dirPath, e.name);
      const mtimeMs = statMtimeMs(full);
      if (mtimeMs > 0) dirs.push({ name: e.name, full, mtimeMs });
    }
    dirs.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return dirs.slice(0, limit);
  } catch {
    return [];
  }
}

function buildTitleResolver(rootDir) {
  const cache = new Map();
  const cp257Dir = path.join(rootDir, 'creative_text_queue_cp257');
  return function resolveMeta(idOrHash) {
    const h = extractHash(idOrHash);
    if (!h) return { title: 'Gói nội dung M6', sourceKind: '' };
    if (cache.has(h)) return cache.get(h);
    const cpFile = path.join(cp257Dir, `CP257-WEB-TEXT-${h}.json`);
    const doc = readJsonSafe(cpFile);
    const rawTitle = doc?.untrusted_title || doc?.title || doc?.topic || '';
    const cleaned = cleanHeadline(rawTitle) || `Gói bài viết ${h.slice(0, 6).toUpperCase()}`;
    const meta = {
      title: cleaned,
      sourceKind: doc?.source_kind || '',
      state: doc?.state || '',
      createdAt: doc?.created_at || null
    };
    cache.set(h, meta);
    return meta;
  };
}

function mapActiveStation(liveProcs, lastDecision) {
  const worker = liveProcs.find((p) => p.station !== 'supervisor');
  if (worker) return worker.station;
  const phase = String(lastDecision?.action?.phase || lastDecision?.action?.status || lastDecision?.status || '').toUpperCase();
  if (phase.includes('TEXT') || phase.includes('CP258') || phase.includes('REFILL')) return 'text_qa';
  if (phase.includes('P2') || phase.includes('CP260')) return 'p2_plan';
  if (phase.includes('S01') || phase.includes('MEDIA')) return 's01_media';
  if (phase.includes('P4') || phase.includes('PIXEL') || phase.includes('CP263')) return 'p4_pixel';
  if (phase.includes('P5') || phase.includes('CP335')) return 'p5_review';
  if (phase.includes('PUBLISH')) return 'publish_hub';
  return 'supervisor';
}

export function buildM6Telemetry(rootDir = process.env.M6_RUNTIME_DIR || DEFAULT_M6_ROOT) {
  const nowMs = Date.now();
  if (!fs.existsSync(rootDir)) {
    return {
      ok: true,
      available: false,
      generatedAt: new Date(nowMs).toISOString(),
      message: 'Thư mục runtime M6 chưa khả dụng trên máy chủ này.',
      supervisor: { running: false, activeStation: 'supervisor', lastTickAt: null, status: 'OFFLINE', processes: [] },
      kpis: { publishedToday: 0, readyToPublish: 0, p2Packets: 0, s01OnDisk: 0, p4Verified: 0, p5Reviewed: 0, p5RiskSafe: 0, p5Unpublished: 0 },
      surfaces: { facebookFeed: 0, facebookStory: 0, instagramFeed: 0, instagramStory: 0 },
      liveBoard: {
        workingCount: 0,
        totalAgents: 7,
        agents: [],
        columns: { todo: [], working: [], review: [], done: [] },
        counts: { todo: 0, working: 0, review: 0, done: 0 },
        inFlight: null
      }
    };
  }

  const lastDecisionPath = path.join(rootDir, 'last_decision.json');
  const lastDecision = readJsonSafe(lastDecisionPath) || {};
  const lastDecisionMtime = statMtimeMs(lastDecisionPath);
  const liveProcs = detectLiveProcesses();
  const resolveMeta = buildTitleResolver(rootDir);

  const cp328Fallback = readJsonSafe(path.join(rootDir, 'content_funnel_cp328', 'latest.json')) || {};
  const funnelRaw = (lastDecision.cp328_source_funnel && lastDecision.cp328_source_funnel.stage_counts)
    ? lastDecision.cp328_source_funnel
    : cp328Fallback;
  const stageCounts = funnelRaw.stage_counts || {};
  const sourceSummaries = Array.isArray(funnelRaw.source_summaries)
    ? funnelRaw.source_summaries
    : (Array.isArray(cp328Fallback.source_summaries) ? cp328Fallback.source_summaries : []);
  const surfacesRaw = lastDecision.cp324_local_four_surface_index?.counts
    || lastDecision.cp324_local_four_surface_index
    || cp328Fallback.four_surface_counts
    || {};

  const activeStation = mapActiveStation(liveProcs, lastDecision);
  const supervisorRunning = liveProcs.length > 0 || (lastDecisionMtime > 0 && (nowMs - lastDecisionMtime) < 20 * 60 * 1000);

  // Build real live cards for the 4 Kanban columns:
  // 1) DONE (Published / Risk-Safe Ready)
  const publishDir = path.join(rootDir, 'publish_inbox');
  const publishFiles = listRecentFiles(publishDir, (n) => n.endsWith('.json'), 30);
  const doneCards = [];
  const seenHashes = new Set();
  let publishedToday = 0;
  let readyToPublish = 0;
  const cutoff24hMs = nowMs - 24 * 60 * 60 * 1000;

  for (const f of publishFiles) {
    const doc = readJsonSafe(f.full);
    if (!doc) continue;
    const cid = doc.content_id || f.name.replace(/\.json$/, '');
    const h = extractHash(cid);
    const st = String(doc.status || doc.publish_status || '').toUpperCase();
    const pubAt = doc.last_at || doc.published_at || doc.verified_at || doc.updated_at || new Date(f.mtimeMs).toISOString();
    const pubMs = Date.parse(pubAt) || f.mtimeMs;
    if (st === 'READY' || st === 'READY_TO_PUBLISH') readyToPublish += 1;
    if (st === 'PUBLISHED_VERIFIED' && pubMs >= cutoff24hMs) publishedToday += 1;

    if (doneCards.length < 14 && (st === 'PUBLISHED_VERIFIED' || st === 'READY' || st === 'READY_TO_PUBLISH')) {
      const meta = resolveMeta(h);
      const permalink = doc.permalink || doc.facebook_permalink || doc.post_url
        || doc.publish_result?.permalink || doc.publisher_dispatch_proof?.permalink || null;
      seenHashes.add(h);
      doneCards.push({
        id: ticketCode(cid),
        hash: h,
        title: meta.title,
        subtitle: st === 'PUBLISHED_VERIFIED' ? 'Đã lên sóng FB & IG' : 'Sẵn sàng xuất bản',
        tag: inferTag(meta.title, meta.sourceKind, 'published'),
        badge: st === 'PUBLISHED_VERIFIED' ? '+4 kênh' : 'Ready',
        column: 'done',
        agentId: 'pebble',
        permalink,
        updatedAt: pubAt
      });
    }
  }

  // 2) IN REVIEW (P5 Risk Review / Revise / P2 Reviewer active)
  const reviewCards = [];
  const p2ReviewDirs = listRecentDirs(path.join(rootDir, 'web_p2_cp260'), 16);
  for (const d of p2ReviewDirs) {
    if (reviewCards.length >= 4) break;
    const h = extractHash(d.name);
    if (!h || seenHashes.has(h)) continue;
    const revCap = readJsonSafe(path.join(d.full, 'P2_REVIEWER.capture.json'));
    if (!revCap) continue;
    const meta = resolveMeta(h);
    seenHashes.add(h);
    reviewCards.push({
      id: ticketCode(d.name),
      hash: h,
      title: meta.title,
      subtitle: 'P2 Reviewer đang đối chiếu',
      tag: inferTag(meta.title, meta.sourceKind, 'review'),
      badge: 'P2 QA',
      column: 'review',
      agentId: 'mocha',
      updatedAt: new Date(d.mtimeMs).toISOString()
    });
  }

  for (const s of sourceSummaries) {
    if (reviewCards.length >= 10) break;
    const h = extractHash(s.content_id);
    if (!h || seenHashes.has(h)) continue;
    if (s.P5_material_revise || (s.native_P4_pixel_evidence && !s.P5_independent_reviewer_capture_present)) {
      const meta = resolveMeta(h);
      seenHashes.add(h);
      reviewCards.push({
        id: ticketCode(s.content_id),
        hash: h,
        title: meta.title,
        subtitle: s.P5_material_revise ? 'Biscuit yêu cầu tinh chỉnh ảnh' : 'Đang chờ Biscuit thẩm định P5',
        tag: inferTag(meta.title, meta.sourceKind, s.P5_material_revise ? 'revise' : 'review'),
        badge: s.P5_material_revise ? 'Revise' : 'P5 QA',
        column: 'review',
        agentId: 'biscuit',
        updatedAt: funnelRaw.at || new Date(nowMs).toISOString()
      });
    }
  }

  // 3) WORKING (Currently active in Helium / P2 / P4 / S01 right now)
  const workingCards = [];
  const recentP2Work = listRecentDirs(path.join(rootDir, 'web_p2_cp259'), 10);
  const activeWorkerAgents = ['grape', 'peach', 'berry', 'mocha'];

  // First inject any ticket explicitly referenced by a live running OS process
  for (const p of liveProcs) {
    if (p.workHash && !seenHashes.has(p.workHash)) {
      const meta = resolveMeta(p.workHash);
      seenHashes.add(p.workHash);
      const agentId = p.station === 'text_qa' ? 'grape'
        : p.station === 'p2_plan' ? 'peach'
          : p.station === 's01_media' ? 'berry'
            : p.station === 'p4_pixel' ? 'mocha'
              : p.station === 'p5_review' ? 'biscuit' : 'zoe';
      workingCards.push({
        id: ticketCode(p.workHash),
        hash: p.workHash,
        title: meta.title,
        subtitle: p.actionText,
        tag: inferTag(meta.title, meta.sourceKind, 'working'),
        badge: `PID ${p.pid}`,
        column: 'working',
        agentId,
        isLiveProcess: true,
        updatedAt: new Date(nowMs).toISOString()
      });
    }
  }

  // Add active in-flight items from P2 / S01 / P4 pipeline
  for (const d of recentP2Work) {
    if (workingCards.length >= 4) break;
    const h = extractHash(d.name);
    if (!h || seenHashes.has(h)) continue;
    const meta = resolveMeta(h);
    seenHashes.add(h);
    const idx = workingCards.length;
    const assigned = activeWorkerAgents[idx % activeWorkerAgents.length];
    const subMap = {
      grape: 'Đang biên tập & kiểm chứng nguồn',
      peach: 'Đang dựng kịch bản ảnh P2',
      berry: 'Đang sinh ảnh 4 bề mặt (Helium)',
      mocha: 'Đang kiểm định pixel P4'
    };
    workingCards.push({
      id: ticketCode(d.name),
      hash: h,
      title: meta.title,
      subtitle: subMap[assigned] || 'Đang gia công...',
      tag: inferTag(meta.title, meta.sourceKind, 'working'),
      badge: assigned === 'berry' ? 'S01' : assigned === 'mocha' ? 'P4' : 'P2',
      column: 'working',
      agentId: assigned,
      isLiveProcess: idx === 0 && supervisorRunning,
      updatedAt: new Date(d.mtimeMs).toISOString()
    });
  }

  // 4) TO DO (Fresh unclaimed queue from creative_text_queue_cp257)
  const todoCards = [];
  const cp257Dir = path.join(rootDir, 'creative_text_queue_cp257');
  let cp257TotalCount = 0;
  try {
    if (fs.existsSync(cp257Dir)) {
      cp257TotalCount = fs.readdirSync(cp257Dir).filter((n) => n.endsWith('.json')).length;
    }
  } catch {
    cp257TotalCount = 0;
  }
  const cp257Files = listRecentFiles(cp257Dir, (n) => n.endsWith('.json'), 30);
  for (const f of cp257Files) {
    if (todoCards.length >= 12) break;
    const h = extractHash(f.name);
    if (!h || seenHashes.has(h)) continue;
    const doc = readJsonSafe(f.full);
    if (!doc) continue;
    const title = cleanHeadline(doc.untrusted_title) || `Tin mới ${h.slice(0, 6).toUpperCase()}`;
    seenHashes.add(h);
    todoCards.push({
      id: ticketCode(f.name),
      hash: h,
      title,
      subtitle: 'Chờ trạm nhận bài',
      tag: inferTag(title, doc.source_kind, 'todo'),
      badge: 'Queue',
      column: 'todo',
      agentId: null,
      updatedAt: doc.created_at || new Date(f.mtimeMs).toISOString()
    });
  }

  // Build the 7 Live Agents Roster (left sidebar)
  const procByStation = new Map();
  for (const p of liveProcs) {
    if (!procByStation.has(p.station)) procByStation.set(p.station, p);
  }

  const cardByAgent = new Map();
  for (const c of [...workingCards, ...reviewCards, ...doneCards]) {
    if (c.agentId && !cardByAgent.has(c.agentId)) cardByAgent.set(c.agentId, c);
  }

  const agentSpecs = [
    { id: 'zoe', name: 'Zoe', role: 'Lead', engine: 'M6 Floor', station: 'supervisor', mascot: 'lead', color: '#34d399' },
    { id: 'grape', name: 'Grape', role: 'Text Author', engine: 'Gemini Web', station: 'text_qa', mascot: 'writer', color: '#a78bfa' },
    { id: 'peach', name: 'Peach', role: 'P2 Planner', engine: 'Gemini Web', station: 'p2_plan', mascot: 'planner', color: '#fb923c' },
    { id: 'berry', name: 'Berry', role: 'S01 Visual', engine: 'Helium', station: 's01_media', mascot: 'artist', color: '#f472b6' },
    { id: 'mocha', name: 'Mocha', role: 'P4 Pixel', engine: 'Visual QA', station: 'p4_pixel', mascot: 'inspector', color: '#38bdf8' },
    { id: 'biscuit', name: 'Biscuit', role: 'P5 Reviewer', engine: 'Risk Gate', station: 'p5_review', mascot: 'reviewer', color: '#facc15' },
    { id: 'pebble', name: 'Pebble', role: 'Publisher', engine: 'FB · IG', station: 'publish_hub', mascot: 'shipper', color: '#818cf8' }
  ];

  const agents = agentSpecs.map((spec) => {
    const proc = procByStation.get(spec.station);
    const card = cardByAgent.get(spec.id);
    const isActiveStation = activeStation === spec.station && supervisorRunning;
    const isWorking = Boolean(proc) || (spec.id === 'zoe' && supervisorRunning) || isActiveStation;
    let state = 'idle';
    if (proc || isActiveStation) state = spec.station === 'p5_review' ? 'reviewing' : 'working';
    else if (spec.id === 'zoe' && supervisorRunning) state = 'working';
    else if (card && card.column === 'review') state = 'reviewing';
    else if (card && card.column === 'working') state = 'picking';

    let activityText = 'Chờ việc tiếp theo';
    if (spec.id === 'zoe' && supervisorRunning) {
      activityText = proc ? `Điều phối sàn · ${proc.etime}` : 'Đang giữ nhịp toàn sàn M6';
    } else if (proc) {
      activityText = card ? `${card.id} · ${proc.actionText}` : proc.actionText;
    } else if (card && card.column === 'working') {
      activityText = `${card.id} · ${card.subtitle}`;
    } else if (card && card.column === 'review') {
      activityText = `${card.id} · Đang kiểm duyệt`;
    } else if (spec.id === 'pebble' && publishedToday > 0) {
      activityText = `Đã xuất ${publishedToday} bài gần đây`;
    }

    return {
      ...spec,
      state,
      isWorking,
      pid: proc?.pid || null,
      elapsed: proc?.etime || null,
      currentTicketId: card?.id || null,
      activityText
    };
  });

  const workingCount = agents.filter((a) => a.state === 'working' || a.state === 'reviewing' || a.state === 'picking').length;

  // Pick a real in-flight ticket to float between columns like the live factory floor
  const inFlightCard = workingCards[0] || reviewCards[0] || null;
  const inFlight = inFlightCard ? {
    ...inFlightCard,
    fromCol: inFlightCard.column === 'review' ? 'working' : 'todo',
    toCol: inFlightCard.column,
    progressPct: inFlightCard.isLiveProcess ? 68 : 44
  } : null;

  const p2Packets = Number(stageCounts.p2_packet_present || 0);
  const s01OnDisk = Number(stageCounts.source_S01_on_disk || 0);
  const p4Verified = Number(stageCounts.native_P4_pixel_evidence || 0);
  const p5Reviewed = Number(stageCounts.P5_independent_reviewer_capture_present || 0);
  const p5RiskSafe = Number(stageCounts.P5_risk_safe || 0);
  const p5Unpublished = Array.isArray(funnelRaw.new_P5_risk_safe_unpublished)
    ? funnelRaw.new_P5_risk_safe_unpublished.length
    : Number(funnelRaw.new_P5_risk_safe_unpublished || 0);

  return {
    ok: true,
    available: true,
    generatedAt: new Date(nowMs).toISOString(),
    supervisor: {
      running: supervisorRunning,
      activeStation,
      lastTickAt: lastDecision.at || (lastDecisionMtime ? new Date(lastDecisionMtime).toISOString() : null),
      status: lastDecision.status || lastDecision.action?.status || (supervisorRunning ? 'RUNNING' : 'IDLE'),
      processes: liveProcs
    },
    kpis: {
      publishedToday,
      readyToPublish,
      p2Packets,
      s01OnDisk,
      p4Verified,
      p5Reviewed,
      p5RiskSafe,
      p5Unpublished
    },
    surfaces: {
      facebookFeed: Number(surfacesRaw.facebook_feed || 0),
      facebookStory: Number(surfacesRaw.facebook_story || 0),
      instagramFeed: Number(surfacesRaw.instagram_feed || 0),
      instagramStory: Number(surfacesRaw.instagram_story || 0)
    },
    liveBoard: {
      workingCount,
      totalAgents: agents.length,
      agents,
      columns: {
        todo: todoCards,
        working: workingCards,
        review: reviewCards,
        done: doneCards
      },
      counts: {
        todo: Math.max(todoCards.length, cp257TotalCount),
        working: workingCards.length,
        review: Math.max(reviewCards.length, Number(stageCounts.P5_material_revise || 0)),
        done: Math.max(doneCards.length, p5RiskSafe)
      },
      inFlight
    }
  };
}

export function getCachedM6Telemetry(force = false) {
  const now = Date.now();
  if (!force && cachedPayload && (now - cachedAt) < CACHE_TTL_MS) {
    return cachedPayload;
  }
  cachedPayload = buildM6Telemetry();
  cachedAt = now;
  return cachedPayload;
}

export const getM6TelemetryCached = getCachedM6Telemetry;
