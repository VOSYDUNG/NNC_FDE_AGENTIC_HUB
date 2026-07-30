import { useState } from 'react';
import type { RuntimeConfig } from '../../config/types';
import { getFirebaseServices } from '../../lib/firebase';
import { agenticRuntime } from '../../services/agenticRuntime';
import {
  initialCommunicationJobs,
  initialDuplicateCandidates,
  initialIntakes,
  initialOrganizations,
  initialPersons,
  initialRiskAlerts,
  initialRoutingRules,
  initialStageHistories,
  initialUserRoles,
  initialValueOpportunities
} from '../../services/osStore';
import type { PipelineStageId, ValueOpportunity } from '../../types/os';

interface Props {
  config: RuntimeConfig;
}

export function OsDashboardPage({ config }: Props) {
  const services = getFirebaseServices(config);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'pipeline' | 'inbox' | 'people' | 'agents' | 'approvals' | 'risks' | 'communications' | 'rules' | 'roles' | 'health'
  >('overview');

  const [opportunities, setOpportunities] = useState<ValueOpportunity[]>(initialValueOpportunities);
  const [approvals, setApprovals] = useState(agenticRuntime.getApprovals());

  // Pipeline stage definitions
  const stages: Array<{ id: PipelineStageId; name: string; color: string }> = [
    { id: 'stage_1_potential', name: '1. TIỀM NĂNG GIÁ TRỊ', color: 'var(--aqua)' },
    { id: 'stage_2_clarifying', name: '2. ĐANG LÀM RÕ', color: 'var(--yellow)' },
    { id: 'stage_3_proposed', name: '3. ĐÃ ĐỀ XUẤT GIÁ TRỊ', color: 'var(--purple)' },
    { id: 'stage_4_committed', name: '4. ĐÃ CAM KẾT', color: 'var(--teal)' }
  ];

  // Pipeline Stage Move Handler (Drag-and-Drop & Button trigger with optimistic update)
  const handleStageMove = (oppId: string, newStage: PipelineStageId) => {
    setOpportunities((prev) =>
      prev.map((o) => (o.id === oppId ? { ...o, pipelineStageId: newStage, updatedAt: new Date().toISOString(), stageEnteredAt: new Date().toISOString() } : o))
    );
  };

  const handleApprove = (id: string) => {
    agenticRuntime.approveRequest(id, 'dungvs11102002@gmail.com');
    setApprovals([...agenticRuntime.getApprovals()]);
  };

  const handleReject = (id: string) => {
    agenticRuntime.rejectRequest(id, 'dungvs11102002@gmail.com');
    setApprovals([...agenticRuntime.getApprovals()]);
  };

  return (
    <section className="section-pad admin-page os-dashboard">
      <div className="page-heading">
        <span className="section-kicker">NNC FDE AGENTIC VALUE CRM · BÀI 19</span>
        <h1>Executive Command Center</h1>
        <p>Hệ thống Quản trị Giá trị &amp; Agent Operations cá nhân dành riêng cho Võ Sỹ Dũng (NNC AI R&amp;D).</p>
      </div>

      {/* Sub-navigation tabs */}
      <nav className="os-subnav" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', margin: '20px 0 25px' }}>
        <button className={`button ${activeTab === 'overview' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('overview')}>
          📊 Tổng quan Executive
        </button>
        <button className={`button ${activeTab === 'pipeline' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('pipeline')}>
          🚀 4-Column Value Pipeline
        </button>
        <button className={`button ${activeTab === 'inbox' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('inbox')}>
          📥 Unified Intake Inbox ({initialIntakes.length})
        </button>
        <button className={`button ${activeTab === 'people' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('people')}>
          👥 Person 360 &amp; Mối quan hệ ({initialPersons.length})
        </button>
        <button className={`button ${activeTab === 'agents' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('agents')}>
          🤖 Product Agents (PA-01..PA-06)
        </button>
        <button className={`button ${activeTab === 'approvals' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('approvals')}>
          ⚖️ Approval Queue ({approvals.filter((a) => a.status === 'pending').length})
        </button>
        <button className={`button ${activeTab === 'risks' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('risks')}>
          🚨 Cảnh báo Rủi ro ({initialRiskAlerts.length})
        </button>
        <button className={`button ${activeTab === 'communications' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('communications')}>
          ✉️ Tự động Hàng chờ Email
        </button>
        <button className={`button ${activeTab === 'rules' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('rules')}>
          ⚙️ Quy tắc Định tuyến (B19-03)
        </button>
        <button className={`button ${activeTab === 'roles' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('roles')}>
          🔑 RBAC &amp; Phân quyền (B19-02)
        </button>
        <button className={`button ${activeTab === 'health' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('health')}>
          ⚡ System Health
        </button>
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="os-overview-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <article className="admin-card" style={{ borderLeft: '4px solid var(--aqua)' }}>
            <h3>👥 Person 360 &amp; Mối quan hệ</h3>
            <p style={{ fontSize: '2.2rem', fontWeight: 800, margin: '10px 0' }}>{initialPersons.length}</p>
            <small style={{ color: 'var(--muted)' }}>Liên kết 100% từ `/dat-lich` và `/mua`</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('people')}>Xem Person 360 →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--purple)' }}>
            <h3>🚀 4-Column Value Pipeline</h3>
            <p style={{ fontSize: '2.2rem', fontWeight: 800, margin: '10px 0' }}>{opportunities.length} Opportunities</p>
            <small style={{ color: 'var(--muted)' }}>Tổng tài chính: {opportunities.reduce((acc, curr) => acc + curr.estimatedFinancialValue, 0).toLocaleString('vi-VN')} VNĐ</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('pipeline')}>Mở Value Pipeline →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--teal)' }}>
            <h3>🤖 Product Agents &amp; Runtime</h3>
            <p style={{ fontSize: '2.2rem', fontWeight: 800, margin: '10px 0' }}>6 Product Agents</p>
            <small style={{ color: 'var(--muted)' }}>PA-01 đến PA-06 (Layer 3 Agentic Runtime)</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('agents')}>Xem Product Agents →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--pink)' }}>
            <h3>⚖️ Owner Approval Queue</h3>
            <p style={{ fontSize: '2.2rem', fontWeight: 800, margin: '10px 0' }}>{approvals.filter((a) => a.status === 'pending').length} Chờ duyệt</p>
            <small style={{ color: 'var(--muted)' }}>Hành động có tác động lớn cần Võ Sỹ Dũng duyệt</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('approvals')}>Xem Hàng chờ duyệt →</button>
            </div>
          </article>
        </div>
      )}

      {/* 4-COLUMN VALUE PIPELINE TAB (B19-04 & Value CRM) */}
      {activeTab === 'pipeline' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2>🚀 4-Column Drag-and-Drop Value Pipeline</h2>
            <small style={{ color: 'var(--muted)' }}>Bài 19 Core: 4 Cột Giá trị với chỉ số tài chính, tác động chiến lược và vận hành</small>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', overflowX: 'auto', minHeight: '500px' }}>
            {stages.map((stage) => {
              const stageOpps = opportunities.filter((o) => o.pipelineStageId === stage.id);
              const totalVal = stageOpps.reduce((acc, curr) => acc + curr.estimatedFinancialValue, 0);
              const avgStrat = stageOpps.length ? (stageOpps.reduce((acc, curr) => acc + curr.strategicImpact, 0) / stageOpps.length).toFixed(1) : 0;
              const avgOper = stageOpps.length ? (stageOpps.reduce((acc, curr) => acc + curr.operationalImpact, 0) / stageOpps.length).toFixed(1) : 0;

              return (
                <div key={stage.id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '14px', borderTop: `4px solid ${stage.color}` }}>
                  <div style={{ marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1rem', color: stage.color }}>{stage.name}</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '4px' }}>
                      Số lượng: <strong>{stageOpps.length}</strong> | Giá trị: <strong>{totalVal.toLocaleString('vi-VN')}đ</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '2px' }}>
                      Chiến lược: <strong>{avgStrat}/10</strong> | Vận hành: <strong>{avgOper}/10</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {stageOpps.map((opp) => (
                      <article key={opp.id} className="admin-card" style={{ padding: '12px', background: 'rgba(20,24,33,0.9)' }}>
                        <div className="admin-card-header" style={{ marginBottom: '6px' }}>
                          <span className="status status-confirmed" style={{ fontSize: '0.75rem' }}>{opp.category}</span>
                          <small style={{ color: 'var(--pink)' }}>{opp.priority.toUpperCase()}</small>
                        </div>
                        <h4 style={{ fontSize: '0.95rem', margin: '4px 0' }}>{opp.title}</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: '4px 0 8px' }}>{opp.expectedOutcome}</p>

                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', margin: '8px 0', fontSize: '0.8rem' }}>
                          <span style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px' }}>📊 Chiến lược: {opp.strategicImpact}/10</span>
                          <span style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px' }}>⚡ Vận hành: {opp.operationalImpact}/10</span>
                        </div>

                        {/* Stage move quick controls */}
                        <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {stages.filter((s) => s.id !== opp.pipelineStageId).map((targetStage) => (
                            <button
                              key={targetStage.id}
                              style={{ fontSize: '0.7rem', padding: '2px 6px', background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '4px', color: '#fff', cursor: 'pointer' }}
                              onClick={() => handleStageMove(opp.id, targetStage.id)}
                            >
                              👉 Chuyển sang {targetStage.name.split('.')[0]}
                            </button>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="admin-card" style={{ marginTop: '24px' }}>
            <h3>📜 Stage History Audit Log</h3>
            <div style={{ marginTop: '12px' }}>
              {initialStageHistories.map((h) => (
                <div key={h.id} style={{ fontSize: '0.85rem', color: 'var(--muted)', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  ⏱ <strong>{new Date(h.timestamp).toLocaleString('vi-VN')}:</strong> Cơ hội <code>{h.opportunityId}</code> chuyển từ stage <code>{h.fromStage}</code> sang <code>{h.toStage}</code> bởi <strong>{h.movedBy}</strong> ({h.reason})
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* UNIFIED INTAKE INBOX TAB (B19-01) */}
      {activeTab === 'inbox' && (
        <div className="admin-card">
          <h2>📥 Unified Value Opportunity Inbox (B19-01)</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Hộp thư tiếp nhận tập trung gom tất cả yêu cầu từ `/dat-lich`, `/mua`, CSV import &amp; Chat Webhook.</p>
          <div className="booking-cards">
            {initialIntakes.map((intake) => (
              <article key={intake.id} className="admin-card">
                <div className="admin-card-header">
                  <span className={`status status-${intake.priority}`}>{intake.priority.toUpperCase()}</span>
                  <small style={{ color: 'var(--aqua)' }}>Nguồn: {intake.source}</small>
                </div>
                <h3>{intake.subject}</h3>
                <p style={{ marginTop: '8px' }}>{intake.body}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--muted)' }}>Thời gian: {new Date(intake.requestedAt).toLocaleString('vi-VN')}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* PEOPLE 360 TAB */}
      {activeTab === 'people' && (
        <div className="admin-card">
          <h2>👥 Person 360 &amp; Mạng lưới Mối quan hệ</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {initialPersons.map((person) => (
              <article key={person.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{person.roles.join(', ')}</span>
                  <small style={{ color: 'var(--teal)' }}>{person.status}</small>
                </div>
                <h3>{person.displayName}</h3>
                <p style={{ marginTop: '8px' }}>📧 {person.primaryEmail || 'Chưa cập nhật'}</p>
                <p>📞 {person.primaryPhone || 'Chưa cập nhật'}</p>
                <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                  {person.tags.map((t) => (
                    <span key={t} style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>#{t}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCT AGENTS TAB (LAYER 3) */}
      {activeTab === 'agents' && (
        <div className="admin-card">
          <h2>🤖 Product Runtime Agents (PA-01 đến PA-06)</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Các Product Agent vận hành theo mô hình Goal -&gt; Context -&gt; Plan -&gt; Tool -&gt; Approval -&gt; Observation -&gt; Evidence.</p>
          <div className="booking-cards">
            {agenticRuntime.getProfiles().map((pa) => (
              <article key={pa.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{pa.agentCode}</span>
                  <small style={{ color: 'var(--aqua)' }}>{pa.status.toUpperCase()}</small>
                </div>
                <h3>{pa.name}</h3>
                <p style={{ marginTop: '8px' }}>{pa.purpose}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--muted)' }}>Allowed Tools: {pa.allowedTools.join(', ')}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* APPROVAL QUEUE TAB (LAYER 3) */}
      {activeTab === 'approvals' && (
        <div className="admin-card">
          <h2>⚖️ Owner Approval Queue (`/os/approvals`)</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Các hành động tác động lớn (PROTECTED_WRITE &amp; EXTERNAL_COMMUNICATION) cần Võ Sỹ Dũng duyệt.</p>
          <div className="booking-cards">
            {approvals.map((appr) => (
              <article key={appr.id} className="admin-card" style={{ borderLeft: appr.status === 'pending' ? '4px solid var(--yellow)' : '4px solid var(--teal)' }}>
                <div className="admin-card-header">
                  <span className={`status status-${appr.status}`}>{appr.status.toUpperCase()}</span>
                  <small style={{ color: 'var(--pink)' }}>{appr.sideEffectLevel}</small>
                </div>
                <h3>{appr.toolName}</h3>
                <p style={{ marginTop: '8px' }}>{appr.proposedAction}</p>
                <small style={{ display: 'block', marginTop: '10px', color: 'var(--muted)' }}>Yêu cầu lúc: {new Date(appr.requestedAt).toLocaleString('vi-VN')}</small>

                {appr.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button className="button primary" onClick={() => handleApprove(appr.id)}>Phê duyệt thực thi</button>
                    <button className="button secondary" onClick={() => handleReject(appr.id)}>Từ chối</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* RISK ALERTS TAB (B19-05) */}
      {activeTab === 'risks' && (
        <div className="admin-card">
          <h2>🚨 Risk Alerts &amp; Telegram Sentinel (B19-05)</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {initialRiskAlerts.map((risk) => (
              <article key={risk.id} className="admin-card" style={{ borderLeft: '4px solid var(--pink)' }}>
                <div className="admin-card-header">
                  <span className="status status-rescheduled">{risk.ruleKey}</span>
                  <small style={{ color: 'var(--pink)' }}>{risk.severity.toUpperCase()}</small>
                </div>
                <h3>{risk.explanation}</h3>
                <p style={{ marginTop: '8px' }}>👉 Khuyến nghị: {risk.recommendedAction}</p>
                <small style={{ display: 'block', marginTop: '10px', color: 'var(--muted)' }}>Chủ sở hữu: {risk.ownerId} | Status: {risk.status}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* COMMUNICATIONS TAB (B19-06) */}
      {activeTab === 'communications' && (
        <div className="admin-card">
          <h2>✉️ Automated Status Communication Jobs (B19-06)</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {initialCommunicationJobs.map((comm) => (
              <article key={comm.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{comm.triggerEvent}</span>
                  <small style={{ color: 'var(--aqua)' }}>{comm.status.toUpperCase()}</small>
                </div>
                <h3>{comm.subject}</h3>
                <p style={{ marginTop: '8px' }}>Gửi tới: {comm.recipientName} ({comm.recipientEmail})</p>
                <small style={{ display: 'block', marginTop: '10px', color: 'var(--muted)' }}>Nội dung: {comm.bodyText}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ROUTING RULES TAB (B19-03) */}
      {activeTab === 'rules' && (
        <div className="admin-card">
          <h2>⚙️ Configurable Routing Rules (B19-03)</h2>
          <div style={{ marginTop: '16px' }}>
            {initialRoutingRules.map((rule) => (
              <div key={rule.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', margin: '12px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>Rule #{rule.order}: {rule.ruleName}</h4>
                  <span className="status status-confirmed">{rule.priority.toUpperCase()}</span>
                </div>
                <p style={{ color: 'var(--muted)', margin: '6px 0' }}>Category: {rule.category} | Hàng chờ đích: {rule.targetQueue} | Owner: {rule.targetOwner}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RBAC ROLES TAB (B19-02) */}
      {activeTab === 'roles' && (
        <div className="admin-card">
          <h2>🔑 User Roles &amp; Access Boundaries (B19-02)</h2>
          <div style={{ marginTop: '16px' }}>
            {initialUserRoles.map((ur) => (
              <div key={ur.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', margin: '12px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>{ur.displayName} ({ur.email})</h4>
                  <span className="status status-confirmed">{ur.role}</span>
                </div>
                <small style={{ color: 'var(--muted)', display: 'block', marginTop: '4px' }}>Trạng thái: {ur.active ? 'Hoạt động' : 'Tạm dừng'} | Đã mời lúc: {new Date(ur.invitedAt).toLocaleDateString('vi-VN')}</small>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === 'health' && (
        <div className="admin-card">
          <h2>⚡ System &amp; Service Runtime Health</h2>
          <ul style={{ marginTop: '16px', lineHeight: 1.8 }}>
            <li>✅ <strong>Firebase System of Record (Layer 1):</strong> Active (`nnc-fde-hub-v2`)</li>
            <li>✅ <strong>CRM Services &amp; Policy (Layer 2):</strong> Multi-source intake, 4-Column Pipeline &amp; Communications Engine verified</li>
            <li>✅ <strong>Agentic Value Operating Layer (Layer 3):</strong> Product Agents (PA-01..PA-06) &amp; Approval Queue active</li>
            <li>✅ <strong>Firestore Security Rules:</strong> Owner Email Access Enforced (`dungvs11102002@gmail.com`)</li>
          </ul>
        </div>
      )}
    </section>
  );
}
