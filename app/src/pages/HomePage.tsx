import { Link } from 'react-router-dom';
import { useRef, useState, useEffect } from 'react';
import { profile as defaultProfile } from '../content/defaultContent';
import type { RuntimeConfig, ProfileContent } from '../config/types';
import { playHoverSound, playClickSound } from '../lib/sound';

// Reusable Intersection Observer Scroll Reveal component
function ScrollReveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.1 });

    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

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
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Mouse position tracking inside the hero section for the radial ambient glow
  const heroRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  // 3D Card Depth Tilt effect for the Hero Image
  const visualRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleVisualMouseMove = (e: React.MouseEvent) => {
    if (!visualRef.current) return;
    const rect = visualRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    // Calculate rotation: max 12 degrees
    const rotateX = -((e.clientY - centerY) / (rect.height / 2)) * 12;
    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 12;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleVisualMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div className="homepage-container">
      {/* SECTION 1: HERO */}
      <section 
        ref={heroRef}
        className="hero section-pad interactive-hero"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          // @ts-ignore
          '--mouse-x': `${mousePos.x}px`,
          // @ts-ignore
          '--mouse-y': `${mousePos.y}px`,
          // @ts-ignore
          '--glow-opacity': isHovered ? '0.15' : '0.04'
        }}
      >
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
              onClick={(e) => {
                e.preventDefault();
                playClickSound();
                const target = document.getElementById('projects');
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
            >
              Các hệ thống R&amp;D <span className="btn-arrow">↓</span>
            </a>
          </div>
          <div className="trust-row">
            <span>AI Agent Systems</span><span>Industrial IoT</span><span>Data Integrations</span><span>Edge Computing</span>
          </div>
        </div>
        <div 
          ref={visualRef}
          className="hero-visual interactive-card-depth"
          onMouseMove={handleVisualMouseMove}
          onMouseLeave={handleVisualMouseLeave}
          style={{
            // @ts-ignore
            '--rotate-x': `${tilt.x}deg`,
            // @ts-ignore
            '--rotate-y': `${tilt.y}deg`
          }}
          aria-label="AI Brain &amp; IoT Connected Network Illustration"
        >
          <img src="/assets/hero_ai_iot_agentic.jpg" alt="AI Agent and IoT Hardware connection concept art" className="hero-visual-img" />
        </div>
      </section>

      {/* SECTION 2: CONTEXT */}
      <section className="context section-pad">
        <div className="context-left">
          <ScrollReveal>
            <span className="section-kicker">BỐ CẢNH THỰC TẾ</span>
            <h2>Kiến trúc vận hành doanh nghiệp dựa trên AI</h2>
          </ScrollReveal>
        </div>
        <div className="context-right">
          <ScrollReveal>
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
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 3: CAPABILITIES */}
      <section className="section-pad">
        <ScrollReveal>
          <span className="section-kicker">NĂNG LỰC CỐT LÕI</span>
          <h2 className="section-title">Khảo sát toàn diện &amp; Triển khai thực nghiệm</h2>
        </ScrollReveal>
        <div className="card-grid capabilities">
          {profile.capabilities.map((item, index) => (
            <ScrollReveal key={item.title} className="reveal-stagger">
              <article 
                className="card" 
                onMouseEnter={playHoverSound}
              >
                <div className="card-icon-wrapper">
                  {capabilityIcons[index] || capabilityIcons[0]}
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* SECTION 4: PROJECTS */}
      <section className="section-pad projects-section" id="projects">
        <ScrollReveal>
          <span className="section-kicker">DỰ ÁN NGHIÊN CỨU</span>
          <h2 className="section-title">Các nhánh đang phát triển và tích hợp thực tế</h2>
        </ScrollReveal>
        <div className="project-list">
          {projects.map((project, index) => (
            <ScrollReveal key={project.name}>
              <article 
                className="project-row" 
                onMouseEnter={playHoverSound}
              >
                <span className={`project-accent accent-${index % 5}`} />
                <div>
                  <small>{project.status}</small>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* SECTION 5: PROCESS & SPLIT */}
      <section className="section-pad split-section">
        <ScrollReveal>
          <div>
            <span className="section-kicker">NỀN TẢNG CÔNG NGHỆ</span>
            <h2 className="section-title">Kỹ thuật máy tính kết hợp công nghệ doanh nghiệp</h2>
            <p>{profile.bioLong}</p>
          </div>
        </ScrollReveal>
        <div className="process-container">
          <div className="process-timeline-line" />
          <ol className="process-list">
            {profile.process.map((step, index) => (
              <ScrollReveal key={step} className="reveal-stagger">
                <li 
                  onMouseEnter={playHoverSound}
                >
                  <span>{index + 1}</span>{step}
                </li>
              </ScrollReveal>
            ))}
          </ol>
        </div>
      </section>

      {/* SECTION 6: CTA */}
      <section className="cta">
        <div className="cta-content">
          <ScrollReveal>
            <span className="section-kicker">KẾT NỐI &amp; HỢP TÁC</span>
            <h2>Bạn có quy trình cần chuẩn hóa hoặc tự động hóa?</h2>
            <p>Hãy gửi đề xuất lịch làm việc cùng mục tiêu, điểm nghẽn hiện tại và kết quả kỳ vọng. Hệ thống sẽ tiếp nhận thông tin và phản hồi sớm nhất.</p>
          </ScrollReveal>
        </div>
        <div className="cta-action">
          <ScrollReveal>
            <Link 
              className="button glowing-tech-btn" 
              to="/dat-lich"
              onMouseEnter={playHoverSound}
              onClick={playClickSound}
            >
              Tích hợp Agentic AI &amp; IoT System <span className="btn-arrow">→</span>
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
