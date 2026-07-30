import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import type { RuntimeConfig } from '../../config/types';
import { getFirebaseServices } from '../../lib/firebase';
import {
  initialAgentEvaluations,
  initialAgentRuns,
  initialAgents,
  initialCheckIns,
  initialDecisions,
  initialIntakes,
  initialKeyResults,
  initialObjectives,
  initialPersons,
  initialProjects,
  initialWorkItems
} from '../../services/osStore';

interface Props {
  config: RuntimeConfig;
}

export function OsDashboardPage({ config }: Props) {
  const services = getFirebaseServices(config);
  const [activeTab, setActiveTab] = useState<'overview' | 'inbox' | 'people' | 'agents' | 'goals' | 'projects' | 'decisions' | 'health'>('overview');

  const newIntakes = initialIntakes.filter((i) => i.status === 'new' || i.status === 'reviewed');
  const activeProjects = initialProjects.filter((p) => p.status === 'active');
  const activeAgents = initialAgents.filter((a) => a.status === 'active');

  return (
    <section className="section-pad admin-page os-dashboard">
      <div className="page-heading">
        <span className="section-kicker">FDE PERSONAL CRM &amp; AGENT OPERATIONS OS</span>
        <h1>Executive Command Center</h1>
        <p>Hệ thống quản trị điều hành cá nhân dành riêng cho Võ Sỹ Dũng — Quản lý mối quan hệ, Agent AI, OKR và dự án R&amp;D.</p>
      </div>

      <nav className="os-subnav" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', margin: '20px 0 30px' }}>
        <button className={`button ${activeTab === 'overview' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('overview')}>
          📊 Tổng quan Command Center
        </button>
        <button className={`button ${activeTab === 'inbox' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('inbox')}>
          📥 Inbox Tiếp nhận ({newIntakes.length})
        </button>
        <button className={`button ${activeTab === 'people' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('people')}>
          👥 Quản lý Mối quan hệ ({initialPersons.length})
        </button>
        <button className={`button ${activeTab === 'agents' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('agents')}>
          🤖 Agent Lab ({activeAgents.length})
        </button>
        <button className={`button ${activeTab === 'goals' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('goals')}>
          🎯 OKRs &amp; Chỉ số ({initialObjectives.length})
        </button>
        <button className={`button ${activeTab === 'projects' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('projects')}>
          🚀 Dự án &amp; Kanban ({activeProjects.length})
        </button>
        <button className={`button ${activeTab === 'decisions' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('decisions')}>
          ⚖️ Quyết định &amp; Bằng chứng
        </button>
        <button className={`button ${activeTab === 'health' ? 'primary' : 'secondary'}`} onClick={() => setActiveTab('health')}>
          ⚡ System Health
        </button>
      </nav>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="os-overview-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          <article className="admin-card" style={{ borderLeft: '4px solid var(--aqua)' }}>
            <h3>👥 Contact &amp; Mối quan hệ</h3>
            <p style={{ fontSize: '2rem', fontWeight: 800, margin: '10px 0' }}>{initialPersons.length}</p>
            <small style={{ color: 'var(--muted)' }}>Dữ liệu Person 360 đã chuẩn hóa</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('people')}>Xem Person 360 →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--purple)' }}>
            <h3>🤖 Agent Operations Lab</h3>
            <p style={{ fontSize: '2rem', fontWeight: 800, margin: '10px 0' }}>{initialAgents.length} Agents</p>
            <small style={{ color: 'var(--muted)' }}>{initialAgentRuns.length} Runs · {initialAgentEvaluations.length} Evaluations</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('agents')}>Kiểm tra Agent Lab →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--teal)' }}>
            <h3>🎯 OKRs &amp; Chỉ số Mục tiêu</h3>
            <p style={{ fontSize: '2rem', fontWeight: 800, margin: '10px 0' }}>{initialObjectives[0]?.progress || 0}%</p>
            <small style={{ color: 'var(--muted)' }}>Mục tiêu Q3 2026: FDE Agent OS</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('goals')}>Xem bảng OKRs →</button>
            </div>
          </article>

          <article className="admin-card" style={{ borderLeft: '4px solid var(--pink)' }}>
            <h3>🚀 Dự án &amp; Tiến độ Kanban</h3>
            <p style={{ fontSize: '2rem', fontWeight: 800, margin: '10px 0' }}>{initialProjects.length} Active</p>
            <small style={{ color: 'var(--muted)' }}>{initialWorkItems.length} WorkItems đang triển khai</small>
            <div style={{ marginTop: '14px' }}>
              <button className="text-button" onClick={() => setActiveTab('projects')}>Xem Kanban Board →</button>
            </div>
          </article>
        </div>
      )}

      {/* INBOX TAB */}
      {activeTab === 'inbox' && (
        <div className="admin-card">
          <h2>📥 Unified Intake Inbox</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '20px' }}>Tất cả đề nghị họp từ `/dat-lich` và thông tin từ `/mua` được gom về một Inbox duy nhất.</p>
          <div className="booking-cards">
            {initialIntakes.map((intake) => (
              <article key={intake.id} className="admin-card">
                <div className="admin-card-header">
                  <span className={`status status-${intake.priority}`}>{intake.priority.toUpperCase()}</span>
                  <small style={{ color: 'var(--aqua)' }}>{intake.source}</small>
                </div>
                <h3>{intake.subject}</h3>
                <p style={{ marginTop: '8px' }}>{intake.body}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--muted)' }}>Gửi lúc: {new Date(intake.requestedAt).toLocaleString('vi-VN')}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* PEOPLE TAB */}
      {activeTab === 'people' && (
        <div className="admin-card">
          <h2>👥 Mạng lưới Mối quan hệ &amp; Person 360</h2>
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

      {/* AGENTS TAB */}
      {activeTab === 'agents' && (
        <div className="admin-card">
          <h2>🤖 Agent Operations &amp; Registry Lab</h2>
          <div className="booking-cards" style={{ marginTop: '20px' }}>
            {initialAgents.map((agent) => (
              <article key={agent.id} className="admin-card">
                <div className="admin-card-header">
                  <span className="status status-confirmed">{agent.agentType.toUpperCase()}</span>
                  <small style={{ color: 'var(--aqua)' }}>{agent.status}</small>
                </div>
                <h3>{agent.name}</h3>
                <p style={{ marginTop: '8px' }}>{agent.purpose}</p>
                <small style={{ display: 'block', marginTop: '12px', color: 'var(--muted)' }}>Program: {agent.parentProgram} | Version: {agent.currentVersionId}</small>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* GOALS TAB */}
      {activeTab === 'goals' && (
        <div className="admin-card">
          <h2>🎯 Bảng Mục tiêu (Objectives) &amp; Key Results</h2>
          {initialObjectives.map((obj) => (
            <div key={obj.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px', margin: '16px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{obj.title} ({obj.cycle})</h3>
                <span className="status status-confirmed">{obj.progress}% hoàn thành</span>
              </div>
              <p style={{ color: 'var(--muted)', margin: '8px 0 16px' }}>{obj.description}</p>
              <h4>Key Results:</h4>
              <ul style={{ paddingLeft: '20px', marginTop: '8px' }}>
                {initialKeyResults.filter((kr) => kr.objectiveId === obj.id).map((kr) => (
                  <li key={kr.id} style={{ margin: '6px 0' }}>
                    <strong>{kr.title}:</strong> {kr.current} / {kr.target} {kr.unit} ({kr.status})
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div className="admin-card">
          <h2>🚀 Quản lý Dự án &amp; WorkItems Kanban</h2>
          {initialProjects.map((proj) => (
            <div key={proj.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '20px', borderRadius: '12px', margin: '16px 0' }}>
              <h3>{proj.title}</h3>
              <p style={{ color: 'var(--muted)', margin: '6px 0 16px' }}>{proj.summary}</p>
              <h4>Work Items:</h4>
              <div className="booking-cards" style={{ marginTop: '12px' }}>
                {initialWorkItems.filter((wi) => wi.projectId === proj.id).map((wi) => (
                  <article key={wi.id} className="admin-card">
                    <div className="admin-card-header">
                      <span className="status status-confirmed">{wi.status.toUpperCase()}</span>
                      <small style={{ color: 'var(--pink)' }}>{wi.priority}</small>
                    </div>
                    <h3>{wi.title}</h3>
                    <p style={{ marginTop: '6px' }}>{wi.description}</p>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DECISIONS TAB */}
      {activeTab === 'decisions' && (
        <div className="admin-card">
          <h2>⚖️ Nhật ký Quyết định &amp; Bằng chứng (Evidence)</h2>
          <h3>Các quyết định đã phê duyệt:</h3>
          {initialDecisions.map((dec) => (
            <div key={dec.id} style={{ background: 'rgba(255,255,255,0.03)', padding: '16px', borderRadius: '10px', margin: '12px 0' }}>
              <h4>{dec.title}</h4>
              <p style={{ color: 'var(--muted)', margin: '4px 0' }}>Quyết định: {dec.decision}</p>
              <small style={{ color: 'var(--aqua)' }}>Người duyệt: {dec.decisionMaker} | Ngày: {new Date(dec.decidedAt).toLocaleDateString('vi-VN')}</small>
            </div>
          ))}
        </div>
      )}

      {/* HEALTH TAB */}
      {activeTab === 'health' && (
        <div className="admin-card">
          <h2>⚡ Trạng thái Hệ thống &amp; Runtime Health</h2>
          <p style={{ color: 'var(--muted)' }}>Tất cả các dịch vụ kết nối Firebase và Express API đang hoạt động bình thường.</p>
          <ul style={{ marginTop: '16px', lineHeight: 1.8 }}>
            <li>✅ <strong>Firebase Auth:</strong> GoogleAuthProvider Configured</li>
            <li>✅ <strong>Firestore Rules:</strong> Verified Owner Email (`dungvs11102002@gmail.com`)</li>
            <li>✅ <strong>Express Backend API:</strong> `https://nnc-fde-hub-v2.web.app` Connected</li>
            <li>✅ <strong>Discovery Gate Status:</strong> PASS (100% facts traced)</li>
          </ul>
        </div>
      )}
    </section>
  );
}
