import { Link } from 'react-router-dom';
import { profile as defaultProfile } from '../content/defaultContent';
import type { RuntimeConfig, ProfileContent } from '../config/types';
import { playHoverSound, playClickSound } from '../lib/sound';

// SVG Icons mapping for capabilities
const capabilityIcons = [
  // 0: Khảo sát bài toán vận hành
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <circle cx="11" cy="14" r="3" />
    <line x1="16" y1="19" x2="13.5" y2="16.5" />
  </svg>,
  // 1: Agentic Workflow Design
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="6" height="6" rx="1" />
    <rect x="15" y="15" width="6" height="6" rx="1" />
    <rect x="15" y="3" width="6" height="6" rx="1" />
    <path d="M9 6h15m-15 12h15M18 9v6" />
  </svg>,
  // 2: Data & Integration Mapping
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <ellipse cx="12" cy="5" rx="9" ry="3" />
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
  </svg>,
  // 3: Prototype & Pilot
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
    <line x1="12" y1="2" x2="12" y2="22" />
  </svg>,
  // 4: Technical Review & Handoff
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 11 11 13 15 9" />
  </svg>
];

export function HomePage({ config }: { config: RuntimeConfig }) {
  const profile: ProfileContent = { ...defaultProfile, ...(config.content.profile ?? {}), projects: undefined } as unknown as ProfileContent;
  const projects = config.content.projects?.length ? config.content.projects : defaultProfile.projects;
  
  return (
    <>
      <section className="hero section-pad">
        <div className="hero-copy">
          <span className="eyebrow">AI R&amp;D AT NNC · AGENTIC SYSTEMS</span>
          <h1>{profile.name}</h1>
          <h2>{profile.taglineVi}</h2>
          <p className="lead">{profile.bioShort}</p>
          <div className="hero-actions">
            <Link 
              className="button primary" 
              to="/dat-lich"
              onMouseEnter={playHoverSound}
              onClick={playClickSound}
            >
              Đề xuất trao đổi giải pháp <span className="btn-arrow">→</span>
            </Link>
            <a 
              className="button secondary" 
              href="#projects"
              onMouseEnter={playHoverSound}
              onClick={playClickSound}
            >
              Các hệ thống R&amp;D <span className="btn-arrow">↓</span>
            </a>
          </div>
          <div className="trust-row">
            <span>AI Agent Systems</span><span>Industrial IoT</span><span>Data Integrations</span><span>Edge Computing</span>
          </div>
        </div>
        <div className="hero-visual" aria-label="AI Brain &amp; IoT Connected Network Illustration">
          <img src="/assets/hero_ai_iot_agentic.jpg" alt="AI Agent and IoT Hardware connection concept art" className="hero-visual-img" />
        </div>
      </section>

      <section className="context section-pad">
        <div className="context-left">
          <span className="section-kicker">BỐ CẢNH THỰC TẾ</span>
          <h2>Kiến trúc vận hành doanh nghiệp dựa trên AI</h2>
        </div>
        <div className="context-right">
          <p>{profile.companyContext}</p>
          <div className="context-stats">
            <div className="stat-box" onMouseEnter={playHoverSound}>
              <strong>100%</strong>
              <span>Đồng bộ hóa dữ liệu thực tế</span>
            </div>
            <div className="stat-box" onMouseEnter={playHoverSound}>
              <strong>AI-Native</strong>
              <span>Kiến trúc vận hành tối ưu</span>
            </div>
            <div className="stat-box" onMouseEnter={playHoverSound}>
              <strong>+40%</strong>
              <span>Hiệu suất điều phối vận hành</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <span className="section-kicker">NĂNG LỰC CỐT LÕI</span>
        <h2 className="section-title">Khảo sát toàn diện &amp; Triển khai thực nghiệm</h2>
        <div className="card-grid capabilities">
          {profile.capabilities.map((item, index) => (
            <article 
              className="card" 
              key={item.title}
              onMouseEnter={playHoverSound}
            >
              <div className="card-icon-wrapper">
                {capabilityIcons[index] || capabilityIcons[0]}
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-pad projects-section" id="projects">
        <span className="section-kicker">DỰ ÁN NGHIÊN CỨU</span>
        <h2 className="section-title">Các nhánh đang phát triển và tích hợp thực tế</h2>
        <div className="project-list">
          {projects.map((project, index) => (
            <article 
              className="project-row" 
              key={project.name}
              onMouseEnter={playHoverSound}
            >
              <span className={`project-accent accent-${index % 5}`} />
              <div>
                <small>{project.status}</small>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-pad split-section">
        <div>
          <span className="section-kicker">NỀN TẢNG CÔNG NGHỆ</span>
          <h2 className="section-title">Kỹ thuật máy tính kết hợp công nghệ doanh nghiệp</h2>
          <p>{profile.bioLong}</p>
        </div>
        <div className="process-container">
          <div className="process-timeline-line" />
          <ol className="process-list">
            {profile.process.map((step, index) => (
              <li 
                key={step}
                onMouseEnter={playHoverSound}
              >
                <span>{index + 1}</span>{step}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cta">
        <div className="cta-content">
          <span className="section-kicker">KẾT NỐI &amp; HỢP TÁC</span>
          <h2>Bạn có quy trình cần chuẩn hóa hoặc tự động hóa?</h2>
          <p>Hãy gửi đề xuất lịch làm việc cùng mục tiêu, điểm nghẽn hiện tại và kết quả kỳ vọng. Hệ thống sẽ tiếp nhận thông tin và phản hồi sớm nhất.</p>
        </div>
        <div className="cta-action">
          <Link 
            className="button glowing-tech-btn" 
            to="/dat-lich"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
          >
            Tích hợp Agentic AI &amp; IoT System <span className="btn-arrow">→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
