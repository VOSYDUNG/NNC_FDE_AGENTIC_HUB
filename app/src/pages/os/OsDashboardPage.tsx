import React, { useEffect, useState } from 'react';
import type { RuntimeConfig } from '../../config/types';
import { getFirebaseServices } from '../../lib/firebase';
import { agenticRuntime } from '../../services/agenticRuntime';
import { crmStore, initialUserRoles } from '../../services/osStore';
import type { Intake, Organization, Person, PipelineStageId, ValueOpportunity } from '../../types/os';

interface Props {
  config: RuntimeConfig;
}

export function OsDashboardPage({ config }: Props) {
  const services = getFirebaseServices(config);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'pipeline' | 'inbox' | 'people' | 'agents' | 'approvals' | 'risks' | 'communications' | 'rules' | 'roles' | 'health'
  >('pipeline');

  // Reactive State from Store
  const [persons, setPersons] = useState<Person[]>(crmStore.getPersons());
  const [organizations, setOrganizations] = useState<Organization[]>(crmStore.getOrganizations());
  const [opportunities, setOpportunities] = useState<ValueOpportunity[]>(crmStore.getOpportunities());
  const [intakes, setIntakes] = useState<Intake[]>(crmStore.getIntakes());
  const [routingRules, setRoutingRules] = useState(crmStore.getRoutingRules());
  const [riskAlerts, setRiskAlerts] = useState(crmStore.getRiskAlerts());
  const [communicationJobs, setCommunicationJobs] = useState(crmStore.getCommunicationJobs());
  const [approvals, setApprovals] = useState(agenticRuntime.getApprovals());

  // Subscribe to store updates
  useEffect(() => {
    const unsubscribe = crmStore.subscribe(() => {
      setPersons([...crmStore.getPersons()]);
      setOrganizations([...crmStore.getOrganizations()]);
      setOpportunities([...crmStore.getOpportunities()]);
      setIntakes([...crmStore.getIntakes()]);
      setRoutingRules([...crmStore.getRoutingRules()]);
      setRiskAlerts([...crmStore.getRiskAlerts()]);
      setCommunicationJobs([...crmStore.getCommunicationJobs()]);
    });
    return unsubscribe;
  }, []);

  // Filter & Search Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modals visibility state
  const [showCreateOppModal, setShowCreateOppModal] = useState(false);
  const [showCreatePersonModal, setShowCreatePersonModal] = useState(false);
  const [showCsvImportModal, setShowCsvImportModal] = useState(false);
  const [selectedOppDetail, setSelectedOppDetail] = useState<ValueOpportunity | null>(null);

  // Form State: Create Opportunity
  const [newOppTitle, setNewOppTitle] = useState('');
  const [newOppPersonId, setNewOppPersonId] = useState('');
  const [newOppCategory, setNewOppCategory] = useState<ValueOpportunity['category']>('AI_OS_DISCOVERY');
  const [newOppVal, setNewOppVal] = useState<number>(0);
  const [newOppStrat, setNewOppStrat] = useState<number>(8);
  const [newOppOper, setNewOppOper] = useState<number>(8);
  const [newOppPriority, setNewOppPriority] = useState<ValueOpportunity['priority']>('high');
  const [newOppOutcome, setNewOppOutcome] = useState('');

  // Form State: Create Person
  const [newPersonName, setNewPersonName] = useState('');
  const [newPersonEmail, setNewPersonEmail] = useState('');
  const [newPersonPhone, setNewPersonPhone] = useState('');
  const [newPersonOrgName, setNewPersonOrgName] = useState('');
  const [newPersonRole, setNewPersonRole] = useState('Partner / Client');

  // Form State: CSV Import
  const [csvText, setCsvText] = useState('');
  const [csvResultNotice, setCsvResultNotice] = useState('');

  // Form State: Convert Intake
  const [convertingIntake, setConvertingIntake] = useState<Intake | null>(null);
  const [convertTitle, setConvertTitle] = useState('');
  const [convertVal, setConvertVal] = useState(0);

  // Drag and Drop HTML5 Handlers
  const [draggedOppId, setDraggedOppId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, oppId: string) => {
    setDraggedOppId(oppId);
    e.dataTransfer.setData('text/plain', oppId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStage: PipelineStageId) => {
    e.preventDefault();
    const oppId = e.dataTransfer.getData('text/plain') || draggedOppId;
    if (oppId) {
      crmStore.moveOpportunityStage(oppId, targetStage, 'dungvs11102002@gmail.com', 'Thao tác kéo thả Pipeline');
      setDraggedOppId(null);
    }
  };

  // Create Opportunity Handler
  const handleCreateOppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOppTitle || !newOppPersonId) return;

    crmStore.addOpportunity({
      title: newOppTitle,
      personId: newOppPersonId,
      category: newOppCategory,
      estimatedFinancialValue: Number(newOppVal),
      strategicImpact: Number(newOppStrat),
      operationalImpact: Number(newOppOper),
      priority: newOppPriority,
      expectedOutcome: newOppOutcome,
      pipelineStageId: 'stage_1_potential'
    });

    setShowCreateOppModal(false);
    setNewOppTitle('');
    setNewOppOutcome('');
    setNewOppVal(0);
  };

  // Create Person Handler
  const handleCreatePersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonName) return;

    let orgId: string | undefined = undefined;
    if (newPersonOrgName.trim()) {
      const org = crmStore.addOrganization({ name: newPersonOrgName.trim() });
      orgId = org.id;
    }

    crmStore.addPerson({
      displayName: newPersonName,
      primaryEmail: newPersonEmail || undefined,
      primaryPhone: newPersonPhone || undefined,
      organizationId: orgId,
      roles: [newPersonRole]
    });

    setShowCreatePersonModal(false);
    setNewPersonName('');
    setNewPersonEmail('');
    setNewPersonPhone('');
    setNewPersonOrgName('');
  };

  // CSV Import Handler
  const handleCsvImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvText.trim()) return;

    const res = crmStore.importCsvContacts(csvText);
    setCsvResultNotice(`Đã nhập thành công ${res.importedCount} liên hệ mới (${res.duplicateCount} liên hệ đã tồn tại).`);
    setCsvText('');
  };

  // Convert Intake Handler
  const handleConvertIntakeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertingIntake) return;

    crmStore.convertIntakeToOpportunity(convertingIntake.id, convertTitle || convertingIntake.subject, 'AI_OS_DISCOVERY', Number(convertVal));
    setConvertingIntake(null);
  };

  // Approvals Handler
  const handleApprove = (id: string) => {
    agenticRuntime.approveRequest(id, 'dungvs11102002@gmail.com');
    setApprovals([...agenticRuntime.getApprovals()]);
  };

  const handleReject = (id: string) => {
    agenticRuntime.rejectRequest(id, 'dungvs11102002@gmail.com');
    setApprovals([...agenticRuntime.getApprovals()]);
  };

  // Filtered Opportunities
  const filteredOpps = opportunities.filter((o) => {
    const matchesSearch = o.title.toLowerCase().includes(searchQuery.toLowerCase()) || o.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || o.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Pipeline Stages Definition
  const stages: Array<{ id: PipelineStageId; name: string; color: string }> = [
    { id: 'stage_1_potential', name: '1. TIỀM NĂNG GIÁ TRỊ', color: 'var(--aqua)' },
    { id: 'stage_2_clarifying', name: '2. ĐANG LÀM RÕ', color: 'var(--yellow)' },
    { id: 'stage_3_proposed', name: '3. ĐÃ ĐỀ XUẤT GIÁ TRỊ', color: 'var(--purple)' },
    { id: 'stage_4_committed', name: '4. ĐÃ CAM KẾT', color: 'var(--teal)' }
  ];

  return (
    <section className="section-pad admin-page os-dashboard" style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Enterprise Header */}
      <div className="page-heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="section-kicker" style={{ letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--aqua)' }}>NNC FDE CRM ENTERPRISE</span>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '4px 0' }}>Executive Command Center</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>Hệ thống Quản trị Giá trị &amp; Agent Operations sản xuất dành riêng cho Võ Sỹ Dũng.</p>
        </div>

        {/* Global Action Bar */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="button primary" onClick={() => setShowCreateOppModal(true)}>+ Cơ hội Giá trị Mới</button>
          <button className="button secondary" onClick={() => setShowCreatePersonModal(true)}>+ Thêm Liên hệ</button>
          <button className="button secondary" onClick={() => setShowCsvImportModal(true)}>📥 Import CSV</button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="os-subnav" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', margin: '20px 0 25px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <button className={`button ${activeTab === 'pipeline' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('pipeline')}>🚀 4-Column Pipeline</button>
        <button className={`button ${activeTab === 'inbox' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('inbox')}>📥 Intake Inbox ({intakes.filter(i => i.status === 'new').length} Mới)</button>
        <button className={`button ${activeTab === 'people' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('people')}>👥 Person 360 ({persons.length})</button>
        <button className={`button ${activeTab === 'overview' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('overview')}>📊 Executive Dashboard</button>
        <button className={`button ${activeTab === 'agents' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('agents')}>🤖 AI Product Agents</button>
        <button className={`button ${activeTab === 'approvals' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('approvals')}>⚖️ Owner Approvals ({approvals.filter((a) => a.status === 'pending').length})</button>
        <button className={`button ${activeTab === 'risks' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('risks')}>🚨 Risk Sentinel ({riskAlerts.filter(r => r.status === 'open').length})</button>
        <button className={`button ${activeTab === 'communications' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('communications')}>✉️ Auto Comms</button>
        <button className={`button ${activeTab === 'rules' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('rules')}>⚙️ Routing Rules</button>
        <button className={`button ${activeTab === 'roles' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('roles')}>🔑 RBAC</button>
        <button className={`button ${activeTab === 'health' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('health')}>⚡ System Health</button>
      </nav>

      {/* PIPELINE TAB */}
      {activeTab === 'pipeline' && (
        <div>
          {/* Controls: Search & Category Filter */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '280px' }}>
              <input
                type="text"
                placeholder="🔍 Tìm kiếm cơ hội theo tên hoặc nội dung..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(20,24,33,0.9)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}
              >
                <option value="ALL">Tất cả Hạng mục</option>
                <option value="AI_OS_DISCOVERY">AI OS Discovery</option>
                <option value="TECHNICAL_CONSULTATION">Tư vấn Kỹ thuật</option>
                <option value="AGENT_TRAINING">Đào tạo Agent</option>
                <option value="COLLABORATION">Hợp tác Phát triển</option>
              </select>
            </div>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Kéo thả thẻ để chuyển giai đoạn pipeline</span>
          </div>

          {/* 4 Columns Board */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', minHeight: '560px' }}>
            {stages.map((stage) => {
              const stageOpps = filteredOpps.filter((o) => o.pipelineStageId === stage.id);
              const totalVal = stageOpps.reduce((acc, curr) => acc + curr.estimatedFinancialValue, 0);
              const avgStrat = stageOpps.length ? (stageOpps.reduce((acc, curr) => acc + curr.strategicImpact, 0) / stageOpps.length).toFixed(1) : '0';
              const avgOper = stageOpps.length ? (stageOpps.reduce((acc, curr) => acc + curr.operationalImpact, 0) / stageOpps.length).toFixed(1) : '0';

              return (
                <div
                  key={stage.id}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, stage.id)}
                  style={{
                    background: 'rgba(255,255,255,0.02)',
                    borderRadius: '12px',
                    padding: '16px',
                    borderTop: `4px solid ${stage.color}`,
                    border: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div style={{ marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <h3 style={{ fontSize: '1.05rem', color: stage.color, margin: 0 }}>{stage.name}</h3>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '6px' }}>
                      Số lượng: <strong style={{ color: '#fff' }}>{stageOpps.length}</strong> | Giá trị: <strong style={{ color: '#fff' }}>{totalVal.toLocaleString('vi-VN')}đ</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '2px' }}>
                      Chiến lược: <strong>{avgStrat}/10</strong> | Vận hành: <strong>{avgOper}/10</strong>
                    </div>
                  </div>

                  {/* Column Cards */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                    {stageOpps.map((opp) => {
                      const person = persons.find((p) => p.id === opp.personId);
                      return (
                        <article
                          key={opp.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, opp.id)}
                          onClick={() => setSelectedOppDetail(opp)}
                          className="admin-card"
                          style={{
                            padding: '14px',
                            background: 'rgba(20,24,33,0.95)',
                            cursor: 'grab',
                            border: '1px solid rgba(255,255,255,0.08)',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div className="admin-card-header" style={{ marginBottom: '8px' }}>
                            <span className="status status-confirmed" style={{ fontSize: '0.75rem' }}>{opp.category}</span>
                            <span style={{ fontSize: '0.75rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,64,129,0.15)', color: 'var(--pink)' }}>
                              {opp.priority.toUpperCase()}
                            </span>
                          </div>
                          <h4 style={{ fontSize: '0.98rem', margin: '4px 0 6px', color: '#fff', fontWeight: 600 }}>{opp.title}</h4>
                          <small style={{ color: 'var(--aqua)', display: 'block', marginBottom: '8px' }}>
                            👤 {person ? person.displayName : 'Chưa gán liên hệ'}
                          </small>
                          <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: '4px 0 10px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {opp.expectedOutcome}
                          </p>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--muted)', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                            <span>💰 {opp.estimatedFinancialValue ? `${opp.estimatedFinancialValue.toLocaleString('vi-VN')}đ` : 'Phi thương mại'}</span>
                            <button
                              className="text-button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOppDetail(opp);
                              }}
                              style={{ fontSize: '0.8rem' }}
                            >
                              Chi tiết →
                            </button>
                          </div>
                        </article>
                      );
                    })}
                    {stageOpps.length === 0 && (
                      <div style={{ padding: '30px 10px', textAlign: 'center', color: 'var(--muted)', fontSize: '0.85rem', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '8px' }}>
                        Thả cơ hội vào đây
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* INTAKE INBOX TAB */}
      {activeTab === 'inbox' && (
        <div className="admin-card">
          <h2>📥 Unified Intake Inbox</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Hộp thư tiếp nhận yêu cầu tập trung gom tất cả booking từ `/dat-lich`, `/mua`, CSV Import và Webhook.</p>
          <div className="booking-cards">
            {intakes.map((intake) => (
              <article key={intake.id} className="admin-card">
                <div className="admin-card-header">
                  <span className={`status status-${intake.status}`}>{intake.status.toUpperCase()}</span>
                  <small style={{ color: 'var(--aqua)' }}>Nguồn: {intake.source}</small>
                </div>
                <h3>{intake.subject}</h3>
                <p style={{ marginTop: '8px', color: 'var(--muted)' }}>{intake.body}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--muted)' }}>Yêu cầu lúc: {new Date(intake.requestedAt).toLocaleString('vi-VN')}</small>

                {intake.status !== 'converted' && (
                  <div style={{ marginTop: '14px' }}>
                    <button
                      className="button primary"
                      onClick={() => {
                        setConvertingIntake(intake);
                        setConvertTitle(intake.subject);
                      }}
                    >
                      🚀 Chuyển đổi thành Cơ hội Giá trị
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* PERSON 360 TAB */}
      {activeTab === 'people' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>👥 Person 360 &amp; Mối quan hệ Mạng lưới</h2>
            <button className="button primary" onClick={() => setShowCreatePersonModal(true)}>+ Thêm Liên hệ Mới</button>
          </div>

          <div className="booking-cards">
            {persons.map((person) => {
              const personOpps = opportunities.filter((o) => o.personId === person.id);
              const org = organizations.find((o) => o.id === person.organizationId);

              return (
                <article key={person.id} className="admin-card" style={{ borderLeft: '4px solid var(--teal)' }}>
                  <div className="admin-card-header">
                    <span className="status status-confirmed">{person.roles.join(', ')}</span>
                    <small style={{ color: 'var(--aqua)' }}>{person.status.toUpperCase()}</small>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', margin: '6px 0' }}>{person.displayName}</h3>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '4px 0' }}>🏢 Tổ chức: <strong>{org ? org.name : 'Cá nhân'}</strong></p>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '4px 0' }}>📧 Email: <strong>{person.primaryEmail || 'Chưa cập nhật'}</strong></p>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: '4px 0' }}>📞 Số ĐT: <strong>{person.primaryPhone || 'Chưa cập nhật'}</strong></p>

                  <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <small style={{ color: 'var(--muted)' }}>Cơ hội đang tham gia: <strong>{personOpps.length}</strong></small>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                      {person.tags.map((tag) => (
                        <span key={tag} style={{ background: 'rgba(255,255,255,0.08)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>#{tag}</span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* EXECUTIVE DASHBOARD OVERVIEW */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <article className="admin-card" style={{ borderLeft: '4px solid var(--aqua)' }}>
            <h3>👥 Tổng Liên hệ Person 360</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: '10px 0' }}>{persons.length}</p>
            <button className="text-button" onClick={() => setActiveTab('people')}>Quản lý Liên hệ →</button>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--purple)' }}>
            <h3>🚀 Tổng Cơ hội Value Pipeline</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: '10px 0' }}>{opportunities.length}</p>
            <small style={{ color: 'var(--muted)' }}>Giá trị tài chính: {opportunities.reduce((acc, curr) => acc + curr.estimatedFinancialValue, 0).toLocaleString('vi-VN')}đ</small>
            <div style={{ marginTop: '10px' }}>
              <button className="text-button" onClick={() => setActiveTab('pipeline')}>Mở Board Pipeline →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--pink)' }}>
            <h3>🚨 Risk Sentinel Alerts</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: '10px 0' }}>{riskAlerts.filter(r => r.status === 'open').length}</p>
            <button className="text-button" onClick={() => setActiveTab('risks')}>Xem Cảnh báo Rủi ro →</button>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--teal)' }}>
            <h3>⚖️ Owner Approval Queue</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 800, margin: '10px 0' }}>{approvals.filter(a => a.status === 'pending').length}</p>
            <button className="text-button" onClick={() => setActiveTab('approvals')}>Duyệt Hành động →</button>
          </article>
        </div>
      )}

      {/* AI PRODUCT AGENTS TAB */}
      {activeTab === 'agents' && (
        <div className="admin-card">
          <h2>🤖 AI Product Agents (PA-01 đến PA-06)</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Các AI Product Agents thực thi quy trình tác nghiệp tự động.</p>
          <div className="booking-cards">
            {agenticRuntime.getProfiles().map((pa) => (
              <article key={pa.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{pa.agentCode}</span>
                  <small style={{ color: 'var(--teal)' }}>{pa.status.toUpperCase()}</small>
                </div>
                <h3>{pa.name}</h3>
                <p style={{ marginTop: '8px', color: 'var(--muted)' }}>{pa.purpose}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--aqua)' }}>Công cụ cho phép: {pa.allowedTools.join(', ')}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* APPROVALS QUEUE TAB */}
      {activeTab === 'approvals' && (
        <div className="admin-card">
          <h2>⚖️ Owner Approval Queue</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Tất cả hành động tác động lớn cần Võ Sỹ Dũng xác nhận trước khi thực thi.</p>
          <div className="booking-cards">
            {approvals.map((appr) => (
              <article key={appr.id} className="admin-card" style={{ borderLeft: appr.status === 'pending' ? '4px solid var(--yellow)' : '4px solid var(--teal)' }}>
                <div className="admin-card-header">
                  <span className={`status status-${appr.status}`}>{appr.status.toUpperCase()}</span>
                  <small style={{ color: 'var(--pink)' }}>{appr.sideEffectLevel}</small>
                </div>
                <h3>{appr.toolName}</h3>
                <p style={{ marginTop: '8px' }}>{appr.proposedAction}</p>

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

      {/* RISKS TAB */}
      {activeTab === 'risks' && (
        <div className="admin-card">
          <h2>🚨 Risk Alerts &amp; Telegram Sentinel</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {riskAlerts.map((risk) => (
              <article key={risk.id} className="admin-card" style={{ borderLeft: '4px solid var(--pink)' }}>
                <div className="admin-card-header">
                  <span className="status status-rescheduled">{risk.ruleKey}</span>
                  <small style={{ color: 'var(--pink)' }}>{risk.severity.toUpperCase()}</small>
                </div>
                <h3>{risk.explanation}</h3>
                <p style={{ marginTop: '8px' }}>👉 Khuyến nghị: {risk.recommendedAction}</p>
                {risk.status === 'open' && (
                  <button className="button primary" style={{ marginTop: '12px' }} onClick={() => crmStore.resolveRiskAlert(risk.id)}>
                    ✓ Đánh dấu Đã Khắc phục
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* COMMUNICATIONS TAB */}
      {activeTab === 'communications' && (
        <div className="admin-card">
          <h2>✉️ Automated Status Communications</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {communicationJobs.map((comm) => (
              <article key={comm.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{comm.triggerEvent}</span>
                  <small style={{ color: 'var(--teal)' }}>{comm.status.toUpperCase()}</small>
                </div>
                <h3>{comm.subject}</h3>
                <p style={{ marginTop: '8px' }}>Người nhận: {comm.recipientName} ({comm.recipientEmail})</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '4px' }}>{comm.bodyText}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ROUTING RULES TAB */}
      {activeTab === 'rules' && (
        <div className="admin-card">
          <h2>⚙️ Configurable Routing Rules</h2>
          <div style={{ marginTop: '16px' }}>
            {routingRules.map((rule) => (
              <div key={rule.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', margin: '12px 0' }}>
                <h4>Rule #{rule.order}: {rule.ruleName}</h4>
                <p style={{ color: 'var(--muted)', margin: '6px 0' }}>Category: {rule.category} | Hàng chờ đích: {rule.targetQueue} | Owner: {rule.targetOwner}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RBAC TAB */}
      {activeTab === 'roles' && (
        <div className="admin-card">
          <h2>🔑 RBAC &amp; User Roles</h2>
          <div style={{ marginTop: '16px' }}>
            {initialUserRoles.map((ur) => (
              <div key={ur.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', margin: '12px 0' }}>
                <h4>{ur.displayName} ({ur.email})</h4>
                <span className="status status-confirmed">{ur.role}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === 'health' && (
        <div className="admin-card">
          <h2>⚡ System Runtime &amp; Service Health</h2>
          <ul style={{ marginTop: '16px', lineHeight: 1.8 }}>
            <li>✅ <strong>Production State Persistence Engine:</strong> LocalStorage &amp; Firestore synchronized</li>
            <li>✅ <strong>Layer 1 Firebase System of Record:</strong> Active (`nnc-fde-hub-v2`)</li>
            <li>✅ <strong>Layer 2 CRM Policy Subsystems:</strong> Multi-source intake, 4-Column Pipeline, Routing Rules, Risk Sentinel, Status Comms</li>
            <li>✅ <strong>Layer 3 Agentic Runtime:</strong> Product Agents PA-01..PA-06 &amp; Owner Approval Queue active</li>
          </ul>
        </div>
      )}

      {/* MODAL 1: CREATE OPPORTUNITY */}
      {showCreateOppModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '600px', background: 'rgba(20,24,33,0.98)', border: '1px solid var(--aqua)' }}>
            <h2>🚀 Tạo Cơ hội Giá trị Mới</h2>
            <form onSubmit={handleCreateOppSubmit} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Tên Cơ hội / Dự án *</label>
                <input type="text" required value={newOppTitle} onChange={(e) => setNewOppTitle(e.target.value)} placeholder="Nhập tên cơ hội..." style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Liên hệ Person 360 *</label>
                <select required value={newOppPersonId} onChange={(e) => setNewOppPersonId(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(20,24,33,0.9)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}>
                  <option value="">-- Chọn khách hàng / đối tác --</option>
                  {persons.map((p) => (
                    <option key={p.id} value={p.id}>{p.displayName} ({p.primaryEmail || 'Không có email'})</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Hạng mục</label>
                  <select value={newOppCategory} onChange={(e) => setNewOppCategory(e.target.value as any)} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(20,24,33,0.9)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}>
                    <option value="AI_OS_DISCOVERY">AI OS Discovery</option>
                    <option value="TECHNICAL_CONSULTATION">Tư vấn Kỹ thuật</option>
                    <option value="AGENT_TRAINING">Đào tạo Agent</option>
                    <option value="COLLABORATION">Hợp tác Phát triển</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Ưu tiên</label>
                  <select value={newOppPriority} onChange={(e) => setNewOppPriority(e.target.value as any)} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(20,24,33,0.9)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }}>
                    <option value="low">Thấp (Low)</option>
                    <option value="normal">Bình thường</option>
                    <option value="high">Cao (High)</option>
                    <option value="critical">Khẩn cấp (Critical)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Giá trị Tài chính (VNĐ)</label>
                  <input type="number" value={newOppVal} onChange={(e) => setNewOppVal(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Tác động Chiến lược (1-10)</label>
                  <input type="number" min="1" max="10" value={newOppStrat} onChange={(e) => setNewOppStrat(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Tác động Vận hành (1-10)</label>
                  <input type="number" min="1" max="10" value={newOppOper} onChange={(e) => setNewOppOper(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Đầu ra Kỳ vọng (Outcome)</label>
                <textarea rows={3} value={newOppOutcome} onChange={(e) => setNewOppOutcome(e.target.value)} placeholder="Mô tả kết quả cam kết bàn giao..." style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" className="button secondary" onClick={() => setShowCreateOppModal(false)}>Hủy</button>
                <button type="submit" className="button primary">Tạo Cơ hội</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: CREATE PERSON */}
      {showCreatePersonModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '500px', background: 'rgba(20,24,33,0.98)', border: '1px solid var(--teal)' }}>
            <h2>👥 Thêm Liên hệ Mới (Person 360)</h2>
            <form onSubmit={handleCreatePersonSubmit} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Họ và Tên *</label>
                <input type="text" required value={newPersonName} onChange={(e) => setNewPersonName(e.target.value)} placeholder="Nhập tên đối tác / khách hàng..." style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Email chính</label>
                <input type="email" value={newPersonEmail} onChange={(e) => setNewPersonEmail(e.target.value)} placeholder="name@example.com" style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Số Điện thoại</label>
                <input type="text" value={newPersonPhone} onChange={(e) => setNewPersonPhone(e.target.value)} placeholder="090..." style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Tổ chức / Công ty</label>
                <input type="text" value={newPersonOrgName} onChange={(e) => setNewPersonOrgName(e.target.value)} placeholder="Tên tổ chức..." style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                <button type="button" className="button secondary" onClick={() => setShowCreatePersonModal(false)}>Hủy</button>
                <button type="submit" className="button primary">Thêm Liên hệ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CSV IMPORT */}
      {showCsvImportModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '600px', background: 'rgba(20,24,33,0.98)', border: '1px solid var(--purple)' }}>
            <h2>📥 Import Danh sách Khách hàng từ CSV</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '8px 0 16px' }}>
              Dán dữ liệu CSV theo định dạng: <code>Họ Tên, Email, Số ĐT, Tên Tổ chức</code>
            </p>
            <form onSubmit={handleCsvImportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <textarea
                rows={8}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={`Ví dụ:\nNguyễn Văn A, a@domain.com, 090111222, Công ty ABC\nBác sĩ B, b@hospital.gov, 090333444, Bệnh viện XYZ`}
                style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff', fontFamily: 'monospace' }}
              />
              {csvResultNotice && <div style={{ color: 'var(--aqua)', fontSize: '0.9rem' }}>{csvResultNotice}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="button secondary" onClick={() => setShowCsvImportModal(false)}>Đóng</button>
                <button type="submit" className="button primary">Thực hiện Import</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: CONVERT INTAKE */}
      {convertingIntake && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '500px', background: 'rgba(20,24,33,0.98)', border: '1px solid var(--aqua)' }}>
            <h2>🚀 Chuyển đổi Intake thành Cơ hội</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '6px 0 14px' }}>Chuyển đổi yêu cầu từ <strong>{convertingIntake.source}</strong> thành cơ hội giá trị mới.</p>
            <form onSubmit={handleConvertIntakeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Tên Cơ hội Mới</label>
                <input type="text" required value={convertTitle} onChange={(e) => setConvertTitle(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '4px' }}>Giá trị Dự kiến (VNĐ)</label>
                <input type="number" value={convertVal} onChange={(e) => setConvertVal(Number(e.target.value))} style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: '#fff' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="button secondary" onClick={() => setConvertingIntake(null)}>Hủy</button>
                <button type="submit" className="button primary">Xác nhận Chuyển đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL MODAL: OPPORTUNITY DETAILS & HISTORY */}
      {selectedOppDetail && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="admin-card" style={{ width: '100%', maxWidth: '650px', background: 'rgba(20,24,33,0.98)', border: '1px solid var(--purple)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="status status-confirmed">{selectedOppDetail.category}</span>
              <button className="text-button" onClick={() => setSelectedOppDetail(null)}>✕ Đóng</button>
            </div>
            <h2 style={{ margin: '10px 0 6px' }}>{selectedOppDetail.title}</h2>
            <p style={{ color: 'var(--muted)', marginBottom: '14px' }}>{selectedOppDetail.description}</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px' }}>
              <div>
                <small style={{ color: 'var(--muted)' }}>Giá trị Tài chính:</small>
                <p style={{ fontWeight: 700, margin: '2px 0' }}>{selectedOppDetail.estimatedFinancialValue ? `${selectedOppDetail.estimatedFinancialValue.toLocaleString('vi-VN')}đ` : 'Phi thương mại'}</p>
              </div>
              <div>
                <small style={{ color: 'var(--muted)' }}>Ưu tiên:</small>
                <p style={{ fontWeight: 700, margin: '2px 0', color: 'var(--pink)' }}>{selectedOppDetail.priority.toUpperCase()}</p>
              </div>
              <div>
                <small style={{ color: 'var(--muted)' }}>Tác động Chiến lược:</small>
                <p style={{ fontWeight: 700, margin: '2px 0' }}>{selectedOppDetail.strategicImpact}/10</p>
              </div>
              <div>
                <small style={{ color: 'var(--muted)' }}>Tác động Vận hành:</small>
                <p style={{ fontWeight: 700, margin: '2px 0' }}>{selectedOppDetail.operationalImpact}/10</p>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <h3>📜 Lịch sử Chuyển Giai đoạn (Stage History)</h3>
              <div style={{ marginTop: '8px', maxHeight: '150px', overflowY: 'auto' }}>
                {crmStore.getStageHistories().filter(h => h.opportunityId === selectedOppDetail.id).map(h => (
                  <div key={h.id} style={{ fontSize: '0.85rem', color: 'var(--muted)', padding: '6px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    ⏱ <strong>{new Date(h.timestamp).toLocaleString('vi-VN')}:</strong> Chuyển từ <code>{h.fromStage}</code> sang <code>{h.toStage}</code> bởi <strong>{h.movedBy}</strong> ({h.reason})
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
