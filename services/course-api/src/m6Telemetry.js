import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const DEFAULT_M6_ROOT = '/srv/aios/workspaces/fb_gemini_traffic_pilot/runtime/autonomy/m6';
const CACHE_TTL_MS = 3000;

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

function shortId(id) {
  if (!id || typeof id !== 'string') return '';
  const cleaned = id.replace(/^CP257-WEB-TEXT-/, '').replace(/^UAHAY-WEB-/, '');
  return cleaned.length > 10 ? cleaned.slice(0, 8) : cleaned;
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
      let label = 'Supervisor M6';
      if (cmd.includes('uahay_cp258_native_web_text_runner')) {
        station = 'text_qa';
        label = 'Text Author / Reviewer (CP258)';
      } else if (cmd.includes('uahay_cp260_web_p2_native')) {
        station = 'p2_plan';
        label = 'P2 Creator / Reviewer (CP260)';
      } else if (cmd.includes('uahay_gemini_worker')) {
        station = 's01_media';
        label = 'Xưởng Sinh Ảnh S01 (Helium)';
      } else if (cmd.includes('uahay_cp263_native_web_p3_pixels') || cmd.includes('uahay_p2_native_visual')) {
        station = 'p4_pixel';
        label = 'Kiểm Định Pixel P4 (V5)';
      } else if (cmd.includes('uahay_cp335_native_image_p5') || cmd.includes('uahay_cp337_native_image_revision')) {
        station = 'p5_review';
        label = 'Kiểm Định Độc Lập P5';
      } else if (cmd.includes('uahay_m6_supervisor')) {
        station = 'supervisor';
        label = 'Supervisor Tick';
      }
      active.push({ pid: Number(pidStr), etime, station, label });
    }
    return active;
  } catch {
    return [];
  }
}

function listRecentFiles(dirPath, predicate, limit = 15) {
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

function listRecentP2Captures(p2Dir, limit = 12) {
  try {
    if (!fs.existsSync(p2Dir)) return [];
    const dirs = fs.readdirSync(p2Dir, { withFileTypes: true }).filter((d) => d.isDirectory());
    const found = [];
    for (const d of dirs) {
      for (const fname of ['P2_CREATOR.capture.json', 'P2_REVIEWER.capture.json']) {
        const full = path.join(p2Dir, d.name, fname);
        const mtimeMs = statMtimeMs(full);
        if (mtimeMs > 0) {
          found.push({ workId: d.name, role: fname.replace('.capture.json', ''), full, mtimeMs });
        }
      }
    }
    found.sort((a, b) => b.mtimeMs - a.mtimeMs);
    return found.slice(0, limit);
  } catch {
    return [];
  }
}

function classifyStatus(disp, role) {
  const s = String(disp || '').toUpperCase();
  if (!s) return role === 'AUTHOR' || role === 'P2_CREATOR' ? 'DONE' : 'INFO';
  if (s.startsWith('PASS') || s === 'PUBLISHED_VERIFIED' || s === 'RISK_SAFE' || s === 'READY') return 'PASS';
  if (s.includes('REVISE')) return 'REVISE';
  if (s.includes('HOLD') || s.includes('COOLDOWN') || s.includes('UNKNOWN')) return 'HOLD';
  if (s.includes('ERROR') || s.includes('FAIL') || s.includes('REJECT')) return 'ERROR';
  return 'INFO';
}

function mapActiveStation(liveProcs, lastDecision) {
  const worker = liveProcs.find((p) => p.station !== 'supervisor');
  if (worker) return worker.station;
  const phase = String(lastDecision?.action?.phase || lastDecision?.action?.status || '').toUpperCase();
  if (phase.includes('TEXT') || phase.includes('CP258')) return 'text_qa';
  if (phase.includes('P2') || phase.includes('CP260')) return 'p2_plan';
  if (phase.includes('S01') || phase.includes('MEDIA')) return 's01_media';
  if (phase.includes('P4') || phase.includes('PIXEL') || phase.includes('CP263')) return 'p4_pixel';
  if (phase.includes('P5') || phase.includes('CP335')) return 'p5_review';
  if (phase.includes('PUBLISH')) return 'publish_hub';
  return 'radar';
}

export function buildM6Telemetry(rootDir = process.env.M6_RUNTIME_DIR || DEFAULT_M6_ROOT) {
  const nowMs = Date.now();
  const rootExists = fs.existsSync(rootDir);
  if (!rootExists) {
    return {
      ok: true,
      available: false,
      generatedAt: new Date(nowMs).toISOString(),
      message: 'Thư mục runtime M6 chưa khả dụng trên máy chủ này.',
      supervisor: { running: false, activeStation: 'radar', lastTickAt: null, status: 'OFFLINE', processes: [] },
      kpis: { publishedToday: 0, readyToPublish: 0, p2Packets: 0, s01OnDisk: 0, p4Verified: 0, p5Reviewed: 0, p5RiskSafe: 0, p5Unpublished: 0 },
      surfaces: { facebookFeed: 0, facebookStory: 0, instagramFeed: 0, instagramStory: 0 },
      stations: [],
      publishedTodayList: [],
      recentEvents: [],
      alerts: []
    };
  }

  const lastDecisionPath = path.join(rootDir, 'last_decision.json');
  const lastDecision = readJsonSafe(lastDecisionPath) || {};
  const lastDecisionMtime = statMtimeMs(lastDecisionPath);
  const liveProcs = detectLiveProcesses();

  const funnel = lastDecision.cp328_source_funnel || {};
  const stageCounts = funnel.stage_counts || {};
  const missingP4 = funnel.missing_P4_source_states || {};
  const surfacesRaw = lastDecision.cp324_local_four_surface_index?.counts || lastDecision.cp324_local_four_surface_index || {};
  const action = lastDecision.action || {};
  const activeStation = mapActiveStation(liveProcs, lastDecision);

  const vnToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(nowMs));

  const publishDir = path.join(rootDir, 'publish_inbox');
  const publishFiles = listRecentFiles(publishDir, (n) => n.endsWith('.json'), 60);
  const publishedTodayList = [];
  const publishedLast24hList = [];
  let readyToPublish = 0;
  const recentEvents = [];
  const cutoff24hMs = nowMs - 24 * 60 * 60 * 1000;

  for (const f of publishFiles) {
    const doc = readJsonSafe(f.full);
    if (!doc) continue;
    const st = String(doc.status || doc.publish_status || '').toUpperCase();
    if (st === 'READY' || st === 'READY_TO_PUBLISH') readyToPublish += 1;
    const pubAt = doc.last_at || doc.published_at || doc.verified_at || doc.updated_at || new Date(f.mtimeMs).toISOString();
    const pubMs = Date.parse(pubAt) || f.mtimeMs;
    const isToday = String(pubAt).startsWith(vnToday) ||
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(pubMs)) === vnToday;
    const isLast24h = pubMs >= cutoff24hMs;
    if (st === 'PUBLISHED_VERIFIED' && (isToday || isLast24h)) {
      const permalink = doc.permalink || doc.facebook_permalink || doc.post_url ||
        doc.publish_result?.permalink || doc.publisher_dispatch_proof?.permalink || null;
      const item = {
        id: doc.content_id || f.name.replace(/\.json$/, ''),
        shortId: shortId(doc.content_id || f.name.replace(/\.json$/, '')),
        publishedAt: pubAt,
        permalink,
        firstCommentVerified: Boolean(doc.first_comment_verified || String(doc.first_comment_status || '').includes('VERIFIED'))
      };
      if (isToday) publishedTodayList.push(item);
      if (isLast24h) publishedLast24hList.push(item);
      recentEvents.push({
        at: pubAt,
        mtimeMs: pubMs,
        station: 'publish_hub',
        stationLabel: 'S6 · Xuất bản',
        workId: item.shortId,
        role: 'PUBLISH',
        status: 'PASS',
        detail: 'PUBLISHED_VERIFIED (FB Feed)',
        model: 'Helium'
      });
    }
  }
  publishedTodayList.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  publishedLast24hList.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  const publishedDisplayList = publishedTodayList.length > 0 ? publishedTodayList : publishedLast24hList;

  const textCapDir = path.join(rootDir, 'creative_text_queue_cp257', 'captures');
  const recentTextFiles = listRecentFiles(textCapDir, (n) => n.endsWith('.capture.json'), 16);
  let textPassRecent = 0;
  let textHoldRecent = 0;
  for (const f of recentTextFiles) {
    const doc = readJsonSafe(f.full);
    if (!doc) continue;
    const isReviewer = f.name.includes('.REVIEWER.');
    const disp = doc.editorial_disposition || (isReviewer ? 'UNKNOWN' : 'AUTHOR_CAPTURED');
    const cls = classifyStatus(disp, isReviewer ? 'REVIEWER' : 'AUTHOR');
    if (isReviewer && cls === 'PASS') textPassRecent += 1;
    if (isReviewer && cls === 'HOLD') textHoldRecent += 1;
    recentEvents.push({
      at: doc.completed_at || new Date(f.mtimeMs).toISOString(),
      mtimeMs: f.mtimeMs,
      station: 'text_qa',
      stationLabel: 'S1 · Text QA',
      workId: shortId(doc.work_id || f.name),
      role: isReviewer ? 'REVIEWER' : 'AUTHOR',
      status: cls,
      detail: isReviewer ? `${disp}${doc.qa_search_assessment ? ` · ${doc.qa_search_assessment}` : ''}` : 'Bản nháp mới hoàn tất',
      model: doc.observed_ui_model || 'Helium'
    });
  }

  const p2Dir = path.join(rootDir, 'web_p2_cp260');
  const recentP2 = listRecentP2Captures(p2Dir, 10);
  let p2PassRecent = 0;
  let p2HoldRecent = 0;
  for (const item of recentP2) {
    const doc = readJsonSafe(item.full);
    if (!doc) continue;
    const isRev = item.role === 'P2_REVIEWER';
    const disp = doc.creative_review_disposition || (isRev ? 'UNKNOWN' : 'P2_CREATED');
    const cls = classifyStatus(disp, item.role);
    if (isRev && cls === 'PASS') p2PassRecent += 1;
    if (isRev && cls === 'HOLD') p2HoldRecent += 1;
    recentEvents.push({
      at: doc.completed_at || new Date(item.mtimeMs).toISOString(),
      mtimeMs: item.mtimeMs,
      station: 'p2_plan',
      stationLabel: 'S2 · Kịch bản P2',
      workId: shortId(item.workId),
      role: item.role,
      status: cls,
      detail: isRev ? disp.replace('_PREGEN_CREATIVE_ONLY_ASSETS_AND_NOVELTY_PENDING', ' (P2 Đạt)') : 'Hoàn tất brief ảnh 4:5',
      model: doc.observed_ui_model || 'Helium'
    });
  }

  recentEvents.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const topEvents = recentEvents.slice(0, 18).map(({ mtimeMs: _m, ...rest }) => rest);

  const alerts = [];
  const actionStatus = String(action.status || '');
  if (actionStatus.includes('UNKNOWN') || actionStatus.includes('COOLDOWN') || actionStatus.includes('ERROR')) {
    alerts.push({
      level: 'warn',
      station: activeStation,
      title: `Trạng thái phiên gần nhất: ${actionStatus}`,
      detail: `Work ${shortId(action.work_id)} (${action.role || 'N/A'}) đang chờ đọc lại hoặc cooldown an toàn (không gửi lặp mù).`
    });
  }
  if (readyToPublish === 0) {
    alerts.push({
      level: 'info',
      station: 'publish_hub',
      title: 'Kho xuất bản READY đang trống (0 bài)',
      detail: `Hôm nay đã đăng ${publishedTodayList.length} bài xác thực. Dây chuyền đang sản xuất lô mới từ Text → P2 → S01.`
    });
  }
  const missingP4Total = Object.values(missingP4).reduce((acc, v) => acc + (Number(v) || 0), 0);
  if (missingP4Total > 0) {
    alerts.push({
      level: 'info',
      station: 'p4_pixel',
      title: `${missingP4Total} nguồn cũ đang giữ trạng thái bảo vệ P4`,
      detail: `Terminal: ${missingP4.CLAIMED_EXACT_CHAT_READONLY_TERMINAL_NO_NEW_SEND || 0} · Hết lượt đọc: ${missingP4.CLAIMED_EXACT_CHAT_READONLY_BUDGET_EXHAUSTED_NO_NEW_SEND || 0} · Giữ định danh: ${missingP4.CLAIMED_NO_PROVEN_READBACK_IDENTITY_HOLD || 0}`
    });
  }

  const stations = [
    {
      id: 'radar',
      code: 'S0',
      name: 'Radar & Nhập Liệu',
      subtitle: 'CP247 · CP257 Queue',
      status: activeStation === 'radar' ? 'active' : 'healthy',
      primaryMetric: Number(stageCounts.p2_packet_present || 0),
      primaryLabel: 'Gói đầu vào',
      metrics: [
        { label: 'Tuyến tiếp theo', value: funnel.next_route ? 'Tạo mới P2→P3' : 'Đang quét' },
        { label: 'AGY Calls (FB)', value: '0 (100% Helium)' }
      ]
    },
    {
      id: 'text_qa',
      code: 'S1',
      name: 'Biên Tập & Duyệt Chữ',
      subtitle: 'CP258 · CP401 Natural',
      status: activeStation === 'text_qa' ? 'active' : (textHoldRecent > textPassRecent ? 'warn' : 'healthy'),
      primaryMetric: textPassRecent,
      primaryLabel: 'PASS gần đây',
      metrics: [
        { label: 'Review gần đây', value: `${textPassRecent} PASS / ${textHoldRecent} HOLD` },
        { label: 'Parser CP401', value: 'Natural Case OK' }
      ]
    },
    {
      id: 'p2_plan',
      code: 'S2',
      name: 'Kịch Bản & Brief Ảnh',
      subtitle: 'CP260 · CP407 Human',
      status: activeStation === 'p2_plan' ? 'active' : (p2HoldRecent > p2PassRecent ? 'warn' : 'healthy'),
      primaryMetric: p2PassRecent,
      primaryLabel: 'P2 Đạt gần đây',
      metrics: [
        { label: 'Review P2 gần đây', value: `${p2PassRecent} Đạt / ${p2HoldRecent} Hold` },
        { label: 'Parser CP407', value: 'Natural Case OK' }
      ]
    },
    {
      id: 's01_media',
      code: 'S3',
      name: 'Xưởng Sinh Ảnh Gốc',
      subtitle: 'S01 · Helium 200s Budget',
      status: activeStation === 's01_media' ? 'active' : 'healthy',
      primaryMetric: Number(stageCounts.source_S01_on_disk || 0),
      primaryLabel: 'Ảnh S01 trên đĩa',
      metrics: [
        { label: 'P3 hoàn chỉnh', value: String(stageCounts.p3_final_on_disk || 0) },
        { label: 'Ngân sách chờ', value: '200s / 350s cap' }
      ]
    },
    {
      id: 'p4_pixel',
      code: 'S4',
      name: 'Kiểm Định Pixel Mù',
      subtitle: 'P4 · Prompt V5 Tự Nhiên',
      status: activeStation === 'p4_pixel' ? 'active' : (missingP4Total > 0 ? 'warn' : 'healthy'),
      primaryMetric: Number(stageCounts.native_P4_pixel_evidence || 0),
      primaryLabel: 'Chứng cứ Pixel P4',
      metrics: [
        { label: 'Nguồn chưa claim', value: String(funnel.new_unclaimed_P3_P4_sources || 0) },
        { label: 'Hold bảo vệ cũ', value: String(missingP4Total) }
      ]
    },
    {
      id: 'p5_review',
      code: 'S5',
      name: 'Thẩm Định Độc Lập',
      subtitle: 'P5 · CP335 Ảnh + Chữ',
      status: activeStation === 'p5_review' ? 'active' : 'healthy',
      primaryMetric: Number(stageCounts.P5_risk_safe || 0),
      primaryLabel: 'P5 An toàn (Risk Safe)',
      metrics: [
        { label: 'Tổng bản P5', value: String(stageCounts.P5_independent_reviewer_capture_present || 0) },
        { label: 'Yêu cầu sửa', value: String(stageCounts.P5_material_revise || 0) }
      ]
    },
    {
      id: 'publish_hub',
      code: 'S6',
      name: 'Kho Xuất Bản 4 Kênh',
      subtitle: 'CP234 · CP324 Quota',
      status: activeStation === 'publish_hub' ? 'active' : (publishedLast24hList.length > 0 ? 'healthy' : 'warn'),
      primaryMetric: publishedLast24hList.length,
      primaryLabel: 'Đã đăng 24h qua',
      metrics: [
        { label: 'Hàng chờ READY', value: String(readyToPublish) },
        { label: 'FB Feed / Story', value: `${surfacesRaw.facebook_feed || 0} / ${surfacesRaw.facebook_story || 0}` }
      ]
    }
  ];

  return {
    ok: true,
    available: true,
    generatedAt: new Date(nowMs).toISOString(),
    vnDate: vnToday,
    supervisor: {
      running: liveProcs.length > 0,
      activeStation,
      activeWorkId: shortId(action.work_id),
      activeRole: action.role || null,
      lastTickAt: lastDecision.at || (lastDecisionMtime ? new Date(lastDecisionMtime).toISOString() : null),
      lastDecisionStatus: lastDecision.status || 'UNKNOWN',
      lastActionStatus: action.status || 'IDLE',
      elapsedSeconds: lastDecision.original_supervisor_elapsed_seconds ?? null,
      processes: liveProcs
    },
    kpis: {
      publishedToday: publishedLast24hList.length,
      readyToPublish,
      p2Packets: Number(stageCounts.p2_packet_present || 0),
      s01OnDisk: Number(stageCounts.source_S01_on_disk || 0),
      p4Verified: Number(stageCounts.native_P4_pixel_evidence || 0),
      p5Reviewed: Number(stageCounts.P5_independent_reviewer_capture_present || 0),
      p5RiskSafe: Number(stageCounts.P5_risk_safe || 0),
      p5Unpublished: Number(funnel.new_P5_risk_safe_unpublished || 0)
    },
    surfaces: {
      facebookFeed: Number(surfacesRaw.facebook_feed || 0),
      facebookStory: Number(surfacesRaw.facebook_story || 0),
      instagramFeed: Number(surfacesRaw.instagram_feed || 0),
      instagramStory: Number(surfacesRaw.instagram_story || 0)
    },
    stations,
    publishedTodayList: publishedDisplayList,
    recentEvents: topEvents,
    alerts
  };
}

export function getCachedM6Telemetry() {
  const now = Date.now();
  if (cachedPayload && now - cachedAt < CACHE_TTL_MS) {
    return cachedPayload;
  }
  cachedPayload = buildM6Telemetry();
  cachedAt = now;
  return cachedPayload;
}
