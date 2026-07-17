import { Link } from 'react-router-dom';
import { useRef, useState, useEffect, useCallback } from 'react';
import { profile as defaultProfile } from '../content/defaultContent';
import type { RuntimeConfig, ProfileContent } from '../config/types';
import { playHoverSound, playClickSound } from '../lib/sound';

// SVG Icons mapping for capabilities
const capabilityIcons = [
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><circle cx="11" cy="14" r="3" /><line x1="16" y1="19" x2="13.5" y2="16.5" /></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="15" y="15" width="6" height="6" rx="1" /><rect x="15" y="3" width="6" height="6" rx="1" /><path d="M9 6h15m-15 12h15M18 9v6" /></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" /></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /><line x1="12" y1="2" x2="12" y2="22" /></svg>,
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><polyline points="9 11 11 13 15 9" /></svg>
];

/**
 * Fullscreen Scroll Controller
 * Intercepts wheel events on desktop and navigates exactly one section per scroll.
 * Each section gets 3D CSS transition states: active / above / below.
 */
function useFullscreenScroll(sectionCount: number) {
  const [current, setCurrent] = useState(0);
  const isAnimating = useRef(false);
  const touchStartY = useRef(0);

  const goTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(index, sectionCount - 1));
    if (clamped === current || isAnimating.current) return;
    isAnimating.current = true;
    setCurrent(clamped);
    // Allow next scroll after CSS transition completes (900ms)
    setTimeout(() => { isAnimating.current = false; }, 900);
  }, [current, sectionCount]);

  useEffect(() => {
    // Only on desktop
    const mq = window.matchMedia('(min-width: 1024px)');
    if (!mq.matches) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (isAnimating.current) return;
      if (e.deltaY > 30) goTo(current + 1);
      else if (e.deltaY < -30) goTo(current - 1);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (isAnimating.current) return;
      const delta = touchStartY.current - e.changedTouches[0].clientY;
      if (delta > 50) goTo(current + 1);
      else if (delta < -50) goTo(current - 1);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1); }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
      if (e.key === 'Home') { e.preventDefault(); goTo(0); }
      if (e.key === 'End') { e.preventDefault(); goTo(sectionCount - 1); }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [current, goTo, sectionCount]);

  return { current, goTo };
}

export function HomePage({ config }: { config: RuntimeConfig }) {
  const profile: ProfileContent = { ...defaultProfile, ...(config.content.profile ?? {}), projects: undefined } as unknown as ProfileContent;
  const projects = config.content.projects?.length ? config.content.projects : defaultProfile.projects;

  const SECTION_COUNT = 5;
  const { current, goTo } = useFullscreenScroll(SECTION_COUNT);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(min-width: 1024px)').matches;
    }
    return false;
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    const mq = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Lock native scrollbar on desktop
  useEffect(() => {
    if (isDesktop) {
      document.documentElement.classList.add('fp-locked');
    } else {
      document.documentElement.classList.remove('fp-locked');
    }
    return () => document.documentElement.classList.remove('fp-locked');
  }, [isDesktop]);

  // Hero mouse tracking
  const heroRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  // Hero 3D tilt
  const visualRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const handleVisualMouseMove = (e: React.MouseEvent) => {
    if (!visualRef.current) return;
    const rect = visualRef.current.getBoundingClientRect();
    const rotateX = -((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 12;
    const rotateY = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 12;
    setTilt({ x: rotateX, y: rotateY });
  };

  // Helper: get CSS class for 3D panel state
  const panelClass = (index: number) => {
    if (!isDesktop) return 'fp-panel';
    if (index === current) return 'fp-panel fp-active';
    if (index < current) return 'fp-panel fp-above';
    return 'fp-panel fp-below';
  };

  return (
    <div className={`homepage-container ${isDesktop ? 'fp-mode' : ''}`}>
      {/* ====== SECTION 0: HERO ====== */}
      <section
        ref={heroRef}
        className={`${panelClass(0)} hero interactive-hero`}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          // @ts-ignore
          '--mouse-x': `${mousePos.x}px`, '--mouse-y': `${mousePos.y}px`, '--glow-opacity': isHovered ? '0.15' : '0.04'
        }}
      >
        <div className="fp-inner hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">AI R&amp;D AT NNC · AGENTIC SYSTEMS</span>
            <h1>{profile.name}</h1>
            <h2>{profile.taglineVi}</h2>
            <p className="lead">{profile.bioShort}</p>
            <div className="hero-actions">
              <Link className="button primary" to="/dat-lich" onMouseEnter={playHoverSound} onClick={playClickSound}>
                Đề xuất trao đổi giải pháp <span className="btn-arrow">→</span>
              </Link>
              <button type="button" className="button secondary" onMouseEnter={playHoverSound} onClick={() => { playClickSound(); goTo(3); }}>
                Các hệ thống R&amp;D <span className="btn-arrow">↓</span>
              </button>
            </div>
            <div className="trust-row">
              <span>AI Agent Systems</span><span>Industrial IoT</span><span>Data Integrations</span><span>Edge Computing</span>
            </div>
          </div>
          <div
            ref={visualRef}
            className="hero-visual interactive-card-depth"
            onMouseMove={handleVisualMouseMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              // @ts-ignore
              '--rotate-x': `${tilt.x}deg`, '--rotate-y': `${tilt.y}deg`
            }}
          >
            <img src="/assets/hero_ai_iot_agentic.jpg" alt="AI Agent and IoT Hardware" className="hero-visual-img" />
          </div>
        </div>
      </section>

      {/* ====== SECTION 1: CONTEXT ====== */}
      <section className={`${panelClass(1)} context`}>
        <div className="fp-inner section-pad">
          <div className="context-left">
            <span className="section-kicker">BỐ CẢNH THỰC TẾ</span>
            <h2>Kiến trúc vận hành doanh nghiệp dựa trên AI</h2>
          </div>
          <div className="context-right">
            <p>{profile.companyContext}</p>
            <div className="context-stats">
              <div className="stat-box" onMouseEnter={playHoverSound}><strong>100%</strong><span>Đồng bộ hóa dữ liệu thực tế</span></div>
              <div className="stat-box" onMouseEnter={playHoverSound}><strong>AI-Native</strong><span>Kiến trúc vận hành tối ưu</span></div>
              <div className="stat-box" onMouseEnter={playHoverSound}><strong>+40%</strong><span>Hiệu suất điều phối vận hành</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ====== SECTION 2: CAPABILITIES ====== */}
      <section className={`${panelClass(2)}`}>
        <div className="fp-inner section-pad">
          <span className="section-kicker">NĂNG LỰC CỐT LÕI</span>
          <h2 className="section-title">Khảo sát toàn diện &amp; Triển khai thực nghiệm</h2>
          <div className="card-grid capabilities">
            {profile.capabilities.map((item, index) => (
              <article key={item.title} className="card" onMouseEnter={playHoverSound}>
                <div className="card-icon-wrapper">{capabilityIcons[index] || capabilityIcons[0]}</div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====== SECTION 3: PROCESS + PROJECTS (merged compact) ====== */}
      <section className={`${panelClass(3)} projects-section`} id="projects">
        <div className="fp-inner section-pad fp-split-two">
          <div className="fp-col">
            <span className="section-kicker">NỀN TẢNG CÔNG NGHỆ</span>
            <h2 className="section-title">Quy trình triển khai</h2>
            <ol className="process-list process-compact">
              {profile.process.map((step, index) => (
                <li key={step} onMouseEnter={playHoverSound}><span>{index + 1}</span>{step}</li>
              ))}
            </ol>
          </div>
          <div className="fp-col">
            <span className="section-kicker">DỰ ÁN R&amp;D</span>
            <h2 className="section-title">Các nhánh đang phát triển</h2>
            <div className="project-list project-compact">
              {projects.map((project, index) => (
                <article key={project.name} className="project-row" onMouseEnter={playHoverSound}>
                  <span className={`project-accent accent-${index % 5}`} />
                  <div><small>{project.status}</small><h3>{project.name}</h3></div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====== SECTION 4: CTA + FOOTER (merged) ====== */}
      <section className={`${panelClass(4)} cta-footer-panel`}>
        <div className="fp-inner">
          <div className="cta-content" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="section-kicker">KẾT NỐI &amp; HỢP TÁC</span>
            <h2>Bạn có quy trình cần chuẩn hóa hoặc tự động hóa?</h2>
            <p>Hãy gửi đề xuất lịch làm việc cùng mục tiêu, điểm nghẽn hiện tại và kết quả kỳ vọng.</p>
            <div className="cta-action" style={{ marginTop: '24px' }}>
              <Link className="button glowing-tech-btn" to="/dat-lich" onMouseEnter={playHoverSound} onClick={playClickSound}>
                Tích hợp Agentic AI &amp; IoT System <span className="btn-arrow">→</span>
              </Link>
            </div>
          </div>
          <div className="fp-footer-info">
            <div className="footer-cols">
              <div className="footer-col brand-col">
                <div className="footer-brand">
                  <img src="/assets/brand_logo.jpg" alt="Logo" className="footer-logo-img" />
                  <strong>NNC FDE Agentic Hub</strong>
                </div>
                <p className="footer-desc">Agentic AI · AI-Native OS · Industrial IoT Systems</p>
              </div>
              <div className="footer-col links-col">
                <h4>Lĩnh vực R&amp;D</h4>
                <ul>
                  <li onMouseEnter={playHoverSound}><a href="/">Agentic AI Workflows</a></li>
                  <li onMouseEnter={playHoverSound}><a href="/">AI-Native OS Architecture</a></li>
                  <li onMouseEnter={playHoverSound}><a href="/">Industrial IoT Systems</a></li>
                  <li onMouseEnter={playHoverSound}><a href="/">Enterprise Data Systems</a></li>
                </ul>
              </div>
              <div className="footer-col contact-col">
                <h4>R&amp;D Lead</h4>
                <p className="lead-name">Võ Sỹ Dũng</p>
                <p>FDE Agentic Systems · AI R&amp;D tại NNC</p>
                <p className="lead-email">dungvs11102002@gmail.com</p>
              </div>
            </div>
            <div className="footer-bottom">
              <p>© 2026 NNC. All rights reserved.</p>
              <div className="footer-tech-meta">
                <span>Built with React + Vite</span>
                <span className="divider">·</span>
                <span>Cloud Architecture: Firebase</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section indicator dots */}
      {isDesktop && (
        <nav className="fp-dots" aria-label="Section navigation">
          {Array.from({ length: SECTION_COUNT }).map((_, i) => (
            <button
              key={i}
              type="button"
              className={`fp-dot ${i === current ? 'fp-dot-active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Section ${i + 1}`}
            />
          ))}
        </nav>
      )}
    </div>
  );
}

