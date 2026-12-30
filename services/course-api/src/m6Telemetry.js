import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DEFAULT_M6_ROOT = '/srv/aios/workspaces/fb_gemini_traffic_pilot/runtime/autonomy/m6';
const CACHE_TTL_MS = 2000;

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
  return h ? `M6-${h.slice(0, 6).toUpperCase()}` : 'M6-LIVE';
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
  if (stage === 'live_proc') return { label: 'Đang xử lý', tone: 'amber' };
  if (stage === 'revise') return { label: 'Cần chỉnh ảnh', tone: 'amber' };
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
  return { label: 'Nội dung mới', tone: 'indigo' };
}

function parseElapsedSeconds(etime) {
  // Formats: MM:SS, HH:MM:SS, D-HH:MM:SS
  const s = String(etime || '').trim();
  if (!s) return 0;
  let days = 0;
  let rest = s;
  if (s.includes('-')) {
    const [d, r] = s.split('-');
    days = Number(d) || 0;
    rest = r || '';
  }
  const parts = rest.split(':').map((x) => Number(x) || 0);
  if (parts.length === 2) return days * 86400 + parts[0] * 60 + parts[1];
  if (parts.length === 3) return days * 86400 + parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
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
      // Ignore persistent background infrastructure daemons so Zoe never duplicates
      if (line.includes('uahay_gemini_browser_daemon') || line.includes('uahay_m6_parallel_lanes')) continue;
      const m = line.match(/^(\d+)\s+(\S+)\s+(.*)$/);
      if (!m) continue;
      const [, pidStr, etime, cmd] = m;
      const scriptMatch = cmd.match(/(uahay_[a-zA-Z0-9_]+\.py)(?:\s+([a-zA-Z0-9_-]+))?/);
      const scriptName = scriptMatch ? scriptMatch[1] : 'uahay_worker.py';
      const subCmd = scriptMatch?.[2] || '';

      let station = 'supervisor';
      let agentId = 'zoe';
      let label = 'Điều phối dây chuyền';
      let taskTitle = 'Giám sát dây chuyền tự động';
      let stageCode = 'ĐIỀU PHỐI';
      let actionText = 'Đang điều phối nhịp vận hành toàn sàn';

      if (cmd.includes('uahay_m6_supervisor')) {
        station = 'supervisor';
        agentId = 'zoe';
        label = 'Điều phối dây chuyền';
        taskTitle = 'Giám sát dây chuyền tự động';
        stageCode = 'ĐIỀU PHỐI';
        actionText = 'Đang điều phối nhịp vận hành toàn sàn';
      } else if (cmd.includes('cp258') || cmd.includes('cp327') || cmd.includes('cp329') || cmd.includes('cp257') || cmd.includes('editorial') || cmd.includes('text_runner')) {
        station = 'text_qa';
        agentId = 'grape';
        label = 'Biên tập nội dung';
        taskTitle = (cmd.includes('cp327') || cmd.includes('cp329')) ? 'Nạp tin mới vào hàng chờ viết' : 'Biên tập & kiểm chứng bài viết';
        stageCode = 'BIÊN TẬP';
        actionText = (cmd.includes('cp327') || cmd.includes('cp329')) ? 'Đang nạp nguồn tin mới vào hàng chờ' : 'Đang viết và rà soát nội dung bài mới';
      } else if (cmd.includes('gemini_worker')) {
        station = 's01_media';
        agentId = 'berry';
        label = 'Xưởng hình ảnh';
        taskTitle = 'Tạo bộ hình ảnh minh họa';
        stageCode = 'HÌNH ẢNH';
        actionText = 'Đang dựng bộ ảnh minh họa cho bài viết';
      } else if (cmd.includes('cp261') || cmd.includes('cp335')) {
        station = 'supervisor';
        agentId = 'zoe';
        label = 'Điều phối dây chuyền';
        taskTitle = 'Đồng bộ hàng đợi ảnh & nguồn';
        stageCode = 'ĐIỀU PHỐI';
        actionText = 'Đang đồng bộ trạng thái kho nguồn & ảnh';
      } else if (cmd.includes('cp260') || cmd.includes('cp259') || cmd.includes('web_p2')) {
        station = 'p2_plan';
        agentId = 'peach';
        label = 'Lên kịch bản';
        taskTitle = 'Dựng kịch bản & bố cục hình ảnh';
        stageCode = 'KỊCH BẢN';
        actionText = 'Đang dựng kịch bản chi tiết cho bài viết';
      } else if (cmd.includes('cp263') || cmd.includes('cp266') || cmd.includes('p3_pixels') || cmd.includes('native_visual') || cmd.includes('p4')) {
        station = 'p4_pixel';
        agentId = 'mocha';
        label = 'Kiểm tra ảnh';
        taskTitle = cmd.includes('cp266') ? 'Đọc lại kết quả kiểm ảnh' : 'Kiểm tra độ sắc nét & bố cục ảnh';
        stageCode = 'KIỂM ẢNH';
        actionText = cmd.includes('cp266') ? 'Đang đối chiếu kết quả kiểm ảnh đã gửi' : 'Đang kiểm tra chất lượng và độ nét hình ảnh';
      } else if (cmd.includes('cp265') || cmd.includes('cp335') || cmd.includes('cp337') || cmd.includes('p5') || cmd.includes('dossier') || cmd.includes('reviewer')) {
        station = 'p5_review';
        agentId = 'biscuit';
        label = 'Thẩm định cuối';
        taskTitle = cmd.includes('cp337') ? 'Tinh chỉnh hình ảnh theo góp ý' : 'Thẩm định an toàn & chất lượng bài';
        stageCode = 'THẨM ĐỊNH';
        actionText = cmd.includes('cp265')
          ? 'Đang tổng hợp hồ sơ kiểm duyệt chất lượng'
          : cmd.includes('cp337')
            ? 'Đang tinh chỉnh lại ảnh cho đạt chuẩn'
            : 'Đang thẩm định an toàn trước khi đăng';
      } else if (cmd.includes('publish') || cmd.includes('cp315') || cmd.includes('cp319')) {
        station = 'publish_hub';
        agentId = 'pebble';
        label = 'Đăng đa kênh';
        taskTitle = 'Xuất bản bài lên Facebook & Instagram';
        stageCode = 'XUẤT BẢN';
        actionText = 'Đang đăng bài lên các kênh Facebook & IG';
      }

      const idMatch = cmd.match(/(?:UAHAY-WEB-|CP257-WEB-TEXT-)([a-f0-9]{6,24})/i);
      active.push({
        pid: Number(pidStr),
        etime,
        elapsedSec: parseElapsedSeconds(etime),
        station,
        agentId,
        label,
        taskTitle,
        stageCode,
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

  const primaryWorkerProc = liveProcs.find((p) => p.station !== 'supervisor') || liveProcs[0] || null;
  const activeStation = primaryWorkerProc ? primaryWorkerProc.station : 'supervisor';
  const supervisorRunning = liveProcs.length > 0;

  const seenHashes = new Set();

  // 1) DONE (Published / Ready)
  const publishDir = path.join(rootDir, 'publish_inbox');
  const publishFiles = listRecentFiles(publishDir, (n) => n.endsWith('.json'), 30);
  const doneCards = [];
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

    if (doneCards.length < 12 && (st === 'PUBLISHED_VERIFIED' || st === 'READY' || st === 'READY_TO_PUBLISH')) {
      const meta = resolveMeta(h);
      const permalink = doc.permalink || doc.facebook_permalink || doc.post_url
        || doc.publish_result?.permalink || doc.publisher_dispatch_proof?.permalink || null;
      seenHashes.add(h);
      doneCards.push({
        id: ticketCode(cid),
        hash: h,
        title: meta.title,
        subtitle: st === 'PUBLISHED_VERIFIED' ? 'Đã lên sóng Facebook & IG' : 'Sẵn sàng xuất bản',
        tag: inferTag(meta.title, meta.sourceKind, 'published'),
        badge: st === 'PUBLISHED_VERIFIED' ? '+4 kênh' : 'Sẵn sàng',
        column: 'done',
        agentId: 'pebble',
        permalink,
        updatedAt: pubAt
      });
    }
  }

  // Helper: infer the most recently active real article hash for a live stage worker
  function inferActiveWorkHash(agentId) {
    if (agentId === 'mocha' || agentId === 'biscuit') {
      const prodDir = path.join(rootDir, '..', '..', 'production');
      try {
        const dirs = fs.readdirSync(prodDir, { withFileTypes: true });
        let best = null;
        for (const d of dirs) {
          if (!d.isDirectory()) continue;
          const h = extractHash(d.name);
          if (!h || !/^[a-f0-9]{8,}$/i.test(h)) continue;
          const qcDir = path.join(prodDir, d.name, 'qc');
          let newest = 0;
          try { newest = Math.max(newest, fs.statSync(path.join(prodDir, d.name)).mtimeMs); } catch {}
          try {
            if (fs.existsSync(qcDir)) {
              for (const f of fs.readdirSync(qcDir)) {
                try { newest = Math.max(newest, fs.statSync(path.join(qcDir, f)).mtimeMs); } catch {}
              }
            }
          } catch {}
          if (newest > 0 && nowMs - newest <= 45 * 60 * 1000) {
            if (!best || newest > best.mtimeMs) best = { h, mtimeMs: newest };
          }
        }
        if (best) return best.h;
      } catch {}
    }
    const dirMap = {
      grape: path.join(rootDir, 'creative_text_queue_cp257'),
      peach: path.join(rootDir, 'web_p2_cp260'),
      berry: path.join(rootDir, 'media_inbox'),
      mocha: path.join(rootDir, '..', '..', 'production'),
      biscuit: path.join(rootDir, 'native_web_p5_review_cp291')
    };
    const dir = dirMap[agentId];
    if (!dir) return null;
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      let best = null;
      for (const e of entries) {
        const h = extractHash(e.name);
        if (!h || !/^[a-f0-9]{8,}$/i.test(h)) continue;
        const full = path.join(dir, e.name);
        let mtimeMs = 0;
        try { mtimeMs = fs.statSync(full).mtimeMs; } catch { continue; }
        if (nowMs - mtimeMs > 45 * 60 * 1000) continue;
        if (!best || mtimeMs > best.mtimeMs) best = { h, mtimeMs };
      }
      return best ? best.h : null;
    } catch {
      return null;
    }
  }

  // 2) WORKING — STRICTLY 100% REAL RUNNING TASKS ONLY (HUMAN-FRIENDLY LABELS)
  const workingCards = [];
  const seenAgentCards = new Set();
  for (const p of liveProcs) {
    if (seenAgentCards.has(p.agentId)) continue;
    seenAgentCards.add(p.agentId);
    const activeHash = p.workHash || (p.agentId !== 'zoe' ? inferActiveWorkHash(p.agentId) : null);
    const meta = activeHash ? resolveMeta(activeHash) : null;
    if (activeHash) seenHashes.add(activeHash);
    workingCards.push({
      id: activeHash ? ticketCode(activeHash) : p.stageCode,
      hash: activeHash || `task-${p.pid}`,
      title: meta ? meta.title : p.taskTitle,
      subtitle: p.actionText,
      tag: inferTag(meta?.title || p.label, meta?.sourceKind || '', 'live_proc'),
      badge: 'Đang chạy',
      column: 'working',
      agentId: p.agentId,
      isLiveProcess: true,
      elapsedSec: p.elapsedSec,
      elapsedLabel: p.etime,
      updatedAt: new Date(nowMs).toISOString()
    });
  }

  // 3) IN REVIEW — Real items currently waiting in review queue
  const reviewCards = [];
  const p2ReviewDirs = listRecentDirs(path.join(rootDir, 'web_p2_cp260'), 12);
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
      subtitle: 'Chờ duyệt kịch bản & nội dung',
      tag: inferTag(meta.title, meta.sourceKind, 'review'),
      badge: 'Duyệt kịch bản',
      column: 'review',
      agentId: 'peach',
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
        subtitle: s.P5_material_revise ? 'Chờ chỉnh lại hình ảnh cho đạt chuẩn' : 'Chờ thẩm định an toàn trước khi đăng',
        tag: inferTag(meta.title, meta.sourceKind, s.P5_material_revise ? 'revise' : 'review'),
        badge: s.P5_material_revise ? 'Chỉnh ảnh' : 'Thẩm định',
        column: 'review',
        agentId: 'biscuit',
        updatedAt: funnelRaw.at || new Date(nowMs).toISOString()
      });
    }
  }

  // 4) TO DO — Real UNCLAIMED queue in creative_text_queue_cp257 (excludes historic claimed/captured archive)
  const todoCards = [];
  const cp257Dir = path.join(rootDir, 'creative_text_queue_cp257');
  let cp257UnclaimedCount = 0;
  let cp257HistoricalCount = 0;
  const claimedStems = new Set();
  const capturedStems = new Set();
  try {
    for (const n of fs.readdirSync(path.join(cp257Dir, 'claims'))) {
      if (n.endsWith('.json')) claimedStems.add(n);
    }
  } catch {}
  try {
    for (const n of fs.readdirSync(path.join(cp257Dir, 'captures'))) {
      if (n.endsWith('.json')) capturedStems.add(n);
    }
  } catch {}
  const isCp257Unclaimed = (fileName) => {
    const stem = fileName.replace(/\.json$/, '');
    for (const c of claimedStems) { if (c.includes(stem)) return false; }
    for (const c of capturedStems) { if (c.includes(stem)) return false; }
    return true;
  };
  try {
    if (fs.existsSync(cp257Dir)) {
      const allJson = fs.readdirSync(cp257Dir).filter((n) => n.endsWith('.json'));
      cp257HistoricalCount = allJson.length;
      const unclaimedFiles = allJson.filter(isCp257Unclaimed);
      cp257UnclaimedCount = unclaimedFiles.length;
      for (const name of unclaimedFiles.slice(-14).reverse()) {
        const full = path.join(cp257Dir, name);
        const h = extractHash(name);
        if (!h || seenHashes.has(h)) continue;
        const doc = readJsonSafe(full);
        if (!doc) continue;
        const title = cleanHeadline(doc.untrusted_title) || `Tin mới ${h.slice(0, 6).toUpperCase()}`;
        seenHashes.add(h);
        todoCards.push({
          id: ticketCode(name),
          hash: h,
          title,
          subtitle: 'Chờ Grape nhận viết bài',
          tag: inferTag(title, doc.source_kind, 'todo'),
          badge: 'Chờ viết',
          column: 'todo',
          agentId: null,
          updatedAt: doc.created_at || new Date(statMtimeMs(full) || nowMs).toISOString()
        });
      }
    }
  } catch {
    cp257UnclaimedCount = 0;
  }

  // Read live parallel lanes status (freshness window: 15 min)
  const m6bDir = path.join(rootDir, '..', 'm6b');
  const parallelStatusPath = path.join(m6bDir, 'parallel_lanes_status.json');
  const parallelStatus = readJsonSafe(parallelStatusPath);
  const parallelFresh = Boolean(
    parallelStatus &&
    (nowMs - statMtimeMs(parallelStatusPath)) < 15 * 60 * 1000
  );
  const laneInfo = parallelFresh && parallelStatus?.lanes ? parallelStatus.lanes : {};

  // Real pending media_inbox jobs (exact match to Berry's worker)
  const mediaInboxDir = path.join(m6bDir, 'media_inbox');
  const realPendingMediaItems = [];
  try {
    if (fs.existsSync(mediaInboxDir)) {
      const mFiles = fs.readdirSync(mediaInboxDir).filter((n) => n.endsWith('.json')).sort();
      for (const name of mFiles) {
        const doc = readJsonSafe(path.join(mediaInboxDir, name));
        if (!doc || !doc.request_id) continue;
        const receipt = path.join(mediaInboxDir, 'requests', `${doc.request_id}.json`);
        if (fs.existsSync(receipt)) continue;
        const h = extractHash(doc.content_id || name);
        const meta = h ? resolveMeta(h) : null;
        realPendingMediaItems.push({
          id: ticketCode(doc.content_id || name),
          hash: h || name,
          title: meta?.title || cleanHeadline(doc.title || doc.prompt || name),
          subtitle: 'Đang chờ Berry dựng ảnh',
          badge: 'Chờ ảnh',
          tag: inferTag(meta?.title || name, meta?.sourceKind || '', 'pool')
        });
      }
    }
  } catch {}

  // 5) AGENTS ROSTER — HUMAN-FRIENDLY VIETNAMESE ROLES
  const procByAgent = new Map();
  for (const p of liveProcs) {
    if (!procByAgent.has(p.agentId)) procByAgent.set(p.agentId, p);
  }

  const agentSpecs = [
    { id: 'zoe', name: 'Zoe', role: 'Trưởng sàn', engine: 'Điều phối', station: 'supervisor', mascot: 'lead', color: '#34d399' },
    { id: 'grape', name: 'Grape', role: 'Biên tập viên', engine: 'Viết bài', station: 'text_qa', mascot: 'writer', color: '#a78bfa' },
    { id: 'peach', name: 'Peach', role: 'Lên kịch bản', engine: 'Bố cục', station: 'p2_plan', mascot: 'planner', color: '#fb923c' },
    { id: 'berry', name: 'Berry', role: 'Thiết kế ảnh', engine: 'Tạo ảnh', station: 's01_media', mascot: 'artist', color: '#f472b6' },
    { id: 'mocha', name: 'Mocha', role: 'Kiểm tra ảnh', engine: 'Sắc nét', station: 'p4_pixel', mascot: 'inspector', color: '#38bdf8' },
    { id: 'biscuit', name: 'Biscuit', role: 'Thẩm định cuối', engine: 'Duyệt bài', station: 'p5_review', mascot: 'reviewer', color: '#facc15' },
    { id: 'pebble', name: 'Pebble', role: 'Đăng đa kênh', engine: 'FB · IG', station: 'publish_hub', mascot: 'shipper', color: '#818cf8' }
  ];

  const nonZoeRunningCount = Array.from(procByAgent.keys()).filter((id) => id !== 'zoe').length;

  const agents = agentSpecs.map((spec) => {
    const proc = procByAgent.get(spec.id) || null;
    const zoeCoordinatingParallel = spec.id === 'zoe' && !proc && nonZoeRunningCount > 0;
    const isWorking = Boolean(proc) || zoeCoordinatingParallel;
    const state = isWorking ? (spec.station === 'p5_review' ? 'reviewing' : 'working') : 'idle';
    let activityText = 'Đang nghỉ · Chờ lượt';
    if (proc) {
      activityText = proc.actionText;
    } else if (zoeCoordinatingParallel) {
      activityText = `Đang điều phối ${nonZoeRunningCount} luồng song song`;
    } else if (spec.id === 'pebble' && publishedToday > 0) {
      activityText = `Nghỉ · Đã đăng ${publishedToday} bài (24h)`;
    }
    return {
      ...spec,
      state,
      isWorking,
      pid: proc?.pid || null,
      elapsed: proc?.etime || null,
      elapsedSec: proc?.elapsedSec || 0,
      currentTicketId: proc ? (proc.workHash ? ticketCode(proc.workHash) : proc.stageCode) : null,
      activityText
    };
  });

  const workingCount = agents.filter((a) => a.isWorking).length;

  // In-flight card strictly tracks the primary real running OS process (non-supervisor first, else supervisor)
  const primaryCard = workingCards.find((c) => c.agentId !== 'zoe') || workingCards[0] || null;
  const inFlight = primaryCard ? {
    ...primaryCard,
    fromCol: 'todo',
    toCol: 'working',
    progressPct: Math.min(92, 20 + ((primaryCard.elapsedSec || 0) % 70))
  } : null;

  const p2Packets = Number(stageCounts.p2_packet_present || 0);
  const s01OnDisk = Number(stageCounts.source_S01_on_disk || 0);
  const p4Verified = Number(stageCounts.native_P4_pixel_evidence || 0);
  const p5Reviewed = Number(stageCounts.P5_independent_reviewer_capture_present || 0);
  const p5RiskSafe = Number(stageCounts.P5_risk_safe || 0);
  const p5MaterialRevise = Number(stageCounts.P5_material_revise || 0);
  const p5Unpublished = Array.isArray(funnelRaw.new_P5_risk_safe_unpublished)
    ? funnelRaw.new_P5_risk_safe_unpublished.length
    : Number(funnelRaw.new_P5_risk_safe_unpublished || 0);

  // 6) POOL-TO-POOL REAL QUEUE SNAPSHOTS BETWEEN AGENTS
  const poolMediaItems = [];
  const poolVisualQaItems = [];
  const poolReviewItems = [];
  const poolPublishItems = [];

  for (const s of sourceSummaries) {
    const h = extractHash(s.content_id);
    if (!h) continue;
    const meta = resolveMeta(h);
    const baseItem = {
      id: ticketCode(s.content_id),
      hash: h,
      title: meta.title,
      tag: inferTag(meta.title, meta.sourceKind, 'pool')
    };
    if (s.p2_packet_present && !s.source_S01_on_disk && poolMediaItems.length < 14) {
      poolMediaItems.push({ ...baseItem, subtitle: 'Đã xong nội dung · chờ dựng ảnh', badge: 'Chờ ảnh' });
    } else if (s.p3_final_on_disk && !s.native_P4_pixel_evidence && poolVisualQaItems.length < 14) {
      poolVisualQaItems.push({ ...baseItem, subtitle: 'Đã có ảnh · chờ kiểm tra sắc nét', badge: 'Chờ kiểm nét' });
    } else if ((s.P5_material_revise || (s.native_P4_pixel_evidence && !s.P5_independent_reviewer_capture_present)) && poolReviewItems.length < 14) {
      poolReviewItems.push({
        ...baseItem,
        subtitle: s.P5_material_revise ? 'Cần chỉnh lại ảnh theo góp ý' : 'Chờ thẩm định an toàn cuối',
        badge: s.P5_material_revise ? 'Hồi lưu sửa ảnh' : 'Chờ thẩm định',
        isRevise: Boolean(s.P5_material_revise)
      });
    } else if (s.P5_risk_safe && !s.published_verified && poolPublishItems.length < 10) {
      poolPublishItems.push({ ...baseItem, subtitle: 'Đạt chuẩn · chờ mốc :00 / :30 để lên sóng', badge: 'Sẵn sàng đăng' });
    }
  }

  // Merge any staged P2 review cards into poolMediaItems if still light
  for (const rc of reviewCards) {
    if (rc.agentId === 'peach' && poolMediaItems.length < 12 && !poolMediaItems.some((x) => x.hash === rc.hash)) {
      poolMediaItems.push({ id: rc.id, hash: rc.hash, title: rc.title, subtitle: rc.subtitle, badge: rc.badge, tag: rc.tag });
    }
  }

  const laneNoWork = (laneKey, markers) => {
    const st = String(laneInfo[laneKey]?.last_status || '').toUpperCase();
    return Boolean(st) && markers.some((m) => st.includes(m));
  };

  // True actionable pool counts (never inflated by historic processed archives)
  const newsPoolCount = laneNoWork('p2_text', ['NO_PENDING', 'NO_DUE']) && cp257UnclaimedCount === 0
    ? 0
    : cp257UnclaimedCount;

  // Include Peach's real pending intake queue (web_p2_cp259 -> web_p2_cp260) alongside
  // Berry's media_inbox so pool_media never shows "0 · Trống" while Peach x2 is actively processing articles.
  const peachAllIdle =
    laneNoWork('p2_plan', ['NO_ELIGIBLE', 'NO_PENDING', 'NO_DUE']) &&
    (!laneInfo.p2_plan_2 || laneNoWork('p2_plan_2', ['NO_ELIGIBLE', 'NO_PENDING', 'NO_DUE']));
  const realPendingPeachItems = [];
  if (!peachAllIdle) {
    const cp259Dir = path.join(rootDir, 'web_p2_cp259');
    const cp260Dir = path.join(rootDir, 'web_p2_cp260');
    const nowMs = Date.now();
    try {
      const entries = fs.readdirSync(cp259Dir, { withFileTypes: true });
      const freshPending = [];
      for (const ent of entries) {
        if (!ent.isDirectory() || !ent.name.startsWith('CP257-WEB-TEXT-')) continue;
        const wid = ent.name;
        const intakePath = path.join(cp259Dir, wid, 'p2_intake.web.json');
        let st;
        try { st = fs.statSync(intakePath); } catch { continue; }
        if (nowMs - st.mtimeMs > 48 * 3600 * 1000) continue;
        const outDir = path.join(cp260Dir, wid);
        const done =
          fs.existsSync(path.join(outDir, 'preproduction_p2_packet.json')) ||
          fs.existsSync(path.join(outDir, 'P2_REVIEWER', 'native_web_p2_capture.json'));
        if (done) continue;
        freshPending.push({ wid, mtimeMs: st.mtimeMs, inProgress: fs.existsSync(outDir) });
      }
      freshPending.sort((a, b) => b.mtimeMs - a.mtimeMs);
      for (const fp of freshPending) {
        const h = extractHash(fp.wid);
        const meta = h ? resolveMeta(h) : { title: fp.wid, sourceKind: 'web' };
        realPendingPeachItems.push({
          id: ticketCode(fp.wid),
          hash: h || fp.wid,
          title: meta.title || fp.wid,
          subtitle: fp.inProgress ? 'Peach đang dựng kịch bản bố cục 4:5' : 'Chờ Peach dựng kịch bản bố cục 4:5',
          badge: fp.inProgress ? 'Đang bố cục' : 'Chờ Peach',
          tag: inferTag(meta.title || fp.wid, meta.sourceKind, 'pool')
        });
      }
    } catch {
      // ignore fs errors
    }
  }

  const berryPendingCount = laneNoWork('s01_image', ['NO_JOB', 'NO_DUE']) && realPendingMediaItems.length === 0
    ? 0
    : realPendingMediaItems.length;
  const peachPendingCount = realPendingPeachItems.length;
  const combinedMediaItems = [...realPendingMediaItems, ...realPendingPeachItems];
  const mediaPoolCount = berryPendingCount + peachPendingCount;

  const p4Candidates = poolVisualQaItems.filter((x) => !x.isRevise);
  const visualQaPoolCount = laneNoWork('p4_visual', ['NO_NEW', 'NO_DUE', 'NO_CANDIDATE', 'NO_UNREVIEWED'])
    ? 0
    : p4Candidates.length;

  const p5Candidates = poolReviewItems.filter((x) => !x.isRevise);
  const reviewPoolCount = laneNoWork('p5_review', ['NO_P5', 'NO_DUE'])
    ? 0
    : p5Candidates.length;

  const unpublishedIds = new Set(
    Array.isArray(funnelRaw.new_P5_risk_safe_unpublished)
      ? funnelRaw.new_P5_risk_safe_unpublished.map((x) => extractHash(String(x || ''))).filter(Boolean)
      : []
  );
  const realPublishItems = unpublishedIds.size > 0
    ? poolPublishItems.filter((it) => unpublishedIds.has(it.hash))
    : poolPublishItems.slice(0, Math.max(readyToPublish, p5Unpublished));
  const publishPoolCount = Math.max(readyToPublish, p5Unpublished);

  // Read Pebble's live dynamic Pool + Radar 24h schedule (replaces hardcoded :00/:30 timer)
  const pebbleSchedulePath = path.join(m6bDir, 'pebble_schedule_live.json');
  const pebbleSchedule = readJsonSafe(pebbleSchedulePath);
  const scheduleByHash = new Map();
  if (Array.isArray(pebbleSchedule?.schedule)) {
    for (const s of pebbleSchedule.schedule) {
      if (s?.hash) scheduleByHash.set(s.hash, s);
    }
  }
  const enrichedPublishItems = realPublishItems.map((it) => {
    const sched = scheduleByHash.get(it.hash);
    if (!sched) return it;
    return {
      ...it,
      subtitle: `${sched.slotLabel} · ${sched.reason}`,
      badge: sched.radarHot ? `Radar nóng · ${sched.slotLabel}` : `Dự kiến ${sched.slotLabel}`,
      scheduledAt: sched.scheduledAt,
      slotLabel: sched.slotLabel,
      radarHot: Boolean(sched.radarHot)
    };
  });

  // True actionable revise count: ONLY real pending revision jobs currently in Berry's media_inbox
  // (never inflated by historic cumulative P5_material_revise archive records).
  const activeReviseCount = realPendingMediaItems.filter((it) =>
    String(it.hash || it.id || '').toUpperCase().includes('P5IMG') ||
    String(it.subtitle || '').toLowerCase().includes('chỉnh')
  ).length;

  const pools = [
    {
      id: 'pool_news',
      label: 'Hồ Tin Chờ',
      shortLabel: 'Tin chờ',
      accent: '#a78bfa',
      fromAgent: null,
      toAgents: ['grape'],
      count: newsPoolCount,
      historicalCount: cp257HistoricalCount,
      emptyNote: publishPoolCount >= 5
        ? 'Kho chờ đăng đã đủ bài · Hệ thống đang giữ nhịp chờ tin RSS mới'
        : 'Đang chờ nguồn tin mới nạp vào hồ',
      items: newsPoolCount > 0 ? todoCards.slice(0, 14) : []
    },
    {
      id: 'pool_media',
      label: 'Hồ Chờ Ảnh & Bố Cục',
      shortLabel: 'Chờ ảnh',
      accent: '#fb923c',
      fromAgent: 'grape',
      toAgents: ['peach', 'berry'],
      count: mediaPoolCount,
      peachPendingCount,
      berryPendingCount,
      emptyNote: 'Chưa có bài mới từ Grape chuyển sang dựng bố cục & ảnh',
      items: mediaPoolCount > 0 ? combinedMediaItems.slice(0, 14) : []
    },
    {
      id: 'pool_visual_qa',
      label: 'Hồ Chờ Kiểm Ảnh',
      shortLabel: 'Kiểm ảnh',
      accent: '#38bdf8',
      fromAgent: 'berry',
      toAgents: ['mocha'],
      count: visualQaPoolCount,
      emptyNote: 'Tất cả ảnh mới đã được Mocha kiểm xong',
      items: visualQaPoolCount > 0 ? p4Candidates.slice(0, 14) : []
    },
    {
      id: 'pool_review',
      label: 'Hồ Thẩm Định Cuối',
      shortLabel: 'Thẩm định',
      accent: '#facc15',
      fromAgent: 'mocha',
      toAgents: ['biscuit'],
      reviseCount: activeReviseCount,
      count: reviewPoolCount,
      emptyNote: activeReviseCount > 0
        ? `${activeReviseCount} bài đang hồi lưu chờ Berry chỉnh ảnh`
        : 'Tất cả bài đã được Biscuit thẩm định xong',
      items: reviewPoolCount > 0 ? p5Candidates.slice(0, 14) : []
    },
    {
      id: 'pool_publish',
      label: 'Hồ Sẵn Sàng Lên Sóng',
      shortLabel: 'Chờ đăng',
      accent: '#818cf8',
      fromAgent: 'biscuit',
      toAgents: ['pebble'],
      count: publishPoolCount,
      emptyNote: 'Chưa có bài đạt chuẩn chờ lên sóng',
      items: enrichedPublishItems
    }
  ];

  // Build concise human-friendly floor flow status
  const activePoolWork = newsPoolCount + mediaPoolCount + visualQaPoolCount + reviewPoolCount;
  let flowMode = 'idle';
  let flowHeadline = 'Các hồ xử lý đang trống · Chờ tin mới nạp vào';
  let flowDetail = 'Dây chuyền song song đang sẵn sàng, có tin mới sẽ tự động chạy ngay.';
  if (workingCount > 0) {
    flowMode = 'active';
    flowHeadline = `Đang vận hành trực tiếp ${workingCount}/${agents.length} trạm`;
    flowDetail = publishPoolCount > 0
      ? `Kho chờ đăng đang giữ sẵn ${publishPoolCount} bài đạt chuẩn.`
      : 'Các trạm đang bốc bài song song từ các hồ đệm.';
  } else if (publishPoolCount > 0 && activePoolWork === 0) {
    flowMode = 'buffered';
    flowHeadline = `Kho chờ đăng đang có sẵn ${publishPoolCount} bài · Các trạm sản xuất đã xử lý xong`;
    flowDetail = 'Pebble sẽ đăng đều mỗi 30 phút (:00 / :30). Các trạm phía trước đang tạm nghỉ chờ nguồn tin mới.';
  }

  // Attach active working card + honest idle reason onto each agent
  const idleReasonByAgent = {
    grape: newsPoolCount > 0 ? `Sắp nhận ${newsPoolCount} tin chờ` : 'Hồ tin trống · Chờ tin mới',
    peach: mediaPoolCount > 0 ? `Sắp bố cục ${mediaPoolCount} bài` : 'Hồ trống · Đã xử lý hết',
    berry: mediaPoolCount > 0 ? `Sắp dựng ${mediaPoolCount} ảnh` : 'Hồ trống · Đã xử lý hết',
    mocha: visualQaPoolCount > 0 ? `Sắp kiểm ${visualQaPoolCount} ảnh` : 'Hồ trống · Đã kiểm hết',
    biscuit: reviewPoolCount > 0 ? `Sắp duyệt ${reviewPoolCount} bài` : 'Hồ trống · Đã duyệt hết',
    pebble: publishPoolCount > 0 ? `Giữ sẵn ${publishPoolCount} bài chờ đăng` : 'Chưa có bài chờ đăng'
  };

  const workingCardByAgent = new Map();
  for (const wc of workingCards) {
    if (wc.agentId && !workingCardByAgent.has(wc.agentId)) {
      workingCardByAgent.set(wc.agentId, wc);
    }
  }

  // Read live rolling pinned Gemini sessions per agent
  const pinnedRaw = readJsonSafe(path.join(m6bDir, 'pinned_sessions.json'))?.sessions || {};
  const skillByAgent = {
    grape: 'm6-grape',
    peach: 'm6-peach',
    berry: 'm6-berry',
    mocha: 'm6-mocha',
    biscuit: 'm6-biscuit'
  };
  const lanePrefixByAgent = {
    grape: ['p2_text:', 'p2_text_2:'],
    peach: ['p2_plan:', 'p2_plan_2:'],
    berry: ['s01_image:', 's01_image_2:'],
    mocha: ['p4_visual:'],
    biscuit: ['p5_review:']
  };
  const pinnedByAgent = (agentId) => {
    const prefixes = lanePrefixByAgent[agentId] || [];
    const list = [];
    for (const [k, v] of Object.entries(pinnedRaw)) {
      if (!v || typeof v !== 'object') continue;
      if (prefixes.some((pf) => k.startsWith(pf))) {
        list.push({
          key: k,
          url: v.conversation_url || null,
          turns: Number(v.turn_count || 0),
          maxTurns: Number(v.max_turns || 15),
          lastUsedAt: v.last_used_at || null
        });
      }
    }
    list.sort((a, b) => String(b.lastUsedAt || '').localeCompare(String(a.lastUsedAt || '')));
    return list;
  };

  const enrichedAgents = agents.map((ag) => {
    const sessions = pinnedByAgent(ag.id);
    const totalTurns = sessions.reduce((acc, s) => acc + s.turns, 0);
    const totalCap = sessions.reduce((acc, s) => acc + s.maxTurns, 0);
    return {
      ...ag,
      skill: skillByAgent[ag.id] || null,
      pinnedSessions: sessions,
      pinnedCount: sessions.length,
      pinnedTurns: totalTurns,
      pinnedCap: totalCap,
      latestSessionUrl: sessions[0]?.url || null,
      concurrentCount: Math.max(ag.isWorking ? 1 : 0, liveProcs.filter((p) => p.agentId === ag.id).length),
      idleReason: idleReasonByAgent[ag.id] || 'Đang nghỉ · Chờ lượt',
      activeCard: workingCardByAgent.get(ag.id) || null
    };
  });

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
      totalAgents: enrichedAgents.length,
      agents: enrichedAgents,
      pools,
      reviseLoopCount: activeReviseCount,
      pebbleSchedule: pebbleSchedule || null,
      flowStatus: {
        mode: flowMode,
        headline: flowHeadline,
        detail: flowDetail,
        parallelActive: parallelFresh
      },
      columns: {
        todo: todoCards,
        working: workingCards,
        review: reviewCards,
        done: doneCards
      },
      counts: {
        todo: newsPoolCount,
        working: workingCards.length,
        review: reviewPoolCount,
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
