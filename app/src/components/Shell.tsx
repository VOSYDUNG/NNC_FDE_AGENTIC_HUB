import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { playHoverSound, playClickSound, playDreamAlarmSound } from '../lib/sound';

export function Shell() {
  const [dreamActive, setDreamActive] = useState(false);
  const [fadeOutActive, setFadeOutActive] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!dreamActive) return;
    setFadeOutActive(false);

    // Silent countdown of 15 seconds
    const timer = setTimeout(() => {
      triggerAlarm();
    }, 15000);

    return () => clearTimeout(timer);
  }, [dreamActive]);

  const triggerAlarm = () => {
    setFadeOutActive(true);
    playDreamAlarmSound();

    // 3 rings * 1.5s per ring = 4.5 seconds transition window
    setTimeout(() => {
      setDreamActive(false);
      setFadeOutActive(false);
      navigate('/'); // Lock back to the home/introduction view
    }, 4500);
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    playClickSound();
    if (window.location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className={`app-shell ${dreamActive ? 'dream-blur-active' : ''} ${fadeOutActive ? 'dream-resolving' : ''}`}>
      {/* Easter Egg Dream Overlay (My Dream) */}
      {dreamActive && (
        <div 
          className={`dream-overlay ${fadeOutActive ? 'dream-fade-out' : ''}`} 
          onClick={() => {
            if (!fadeOutActive) {
              setDreamActive(false);
            }
          }}
        >
          <div className="dream-content" onClick={(e) => e.stopPropagation()}>
            <div className="dream-clouds">
              <span className="cloud cloud-1"></span>
              <span className="cloud cloud-2"></span>
              <span className="cloud cloud-3"></span>
            </div>

            <h3>My Dream (MD)</h3>
            <p className="dream-text">
              “Một thế giới nơi các hệ thống <strong>Agentic AI</strong> và <strong>Industrial IoT Systems</strong> tự động vận hành hoàn hảo, tự biên dịch mã nguồn không lỗi, giải quyết mọi bài toán quản trị luân chuyển trong khi chúng ta đang ngủ.”
            </p>
            <div className="dream-author">✨ R&amp;D Dream Scenario · Võ Sỹ Dũng ✨</div>
            <button 
              type="button" 
              className="button dream-btn"
              disabled={fadeOutActive}
              onMouseEnter={playHoverSound}
              onClick={() => {
                playClickSound();
                setDreamActive(false);
              }}
            >
              Trở về hiện tại
            </button>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="brand-container">
          <NavLink 
            to="/" 
            className="brand-logo-link"
            aria-label="Trang chủ"
            onMouseEnter={playHoverSound}
            onClick={handleHomeClick}
          >
            <img src="/assets/brand_logo.jpg" alt="NNC FDE Agentic Hub Logo" className="brand-logo-img" />
          </NavLink>
          <div className="brand-text-block">
            <div className="brand-title-line">
              <NavLink 
                to="/" 
                className="brand-title-link"
                onMouseEnter={playHoverSound}
                onClick={handleHomeClick}
              >
                NNC FDE Agentic Hub
              </NavLink>
              <button 
                type="button" 
                className="brand-md-trigger" 
                title="My Dream (Easter Egg)"
                onMouseEnter={playHoverSound}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  playClickSound();
                  setDreamActive(true);
                }}
              >
                .md
              </button>
            </div>
            <small>AI R&amp;D · Agentic systems</small>
          </div>
        </div>

        <nav aria-label="Điều hướng chính">
          <NavLink 
            to="/"
            onMouseEnter={playHoverSound}
            onClick={handleHomeClick}
          >
            Giới thiệu
          </NavLink>
          <NavLink 
            to="/dat-lich"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
          >
            Đặt lịch
          </NavLink>
          <a 
            href="/mua"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
          >
            Đào tạo Agent
          </a>
          <NavLink 
            to="/os"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
          >
            FDE OS
          </NavLink>
          <NavLink 
            to="/m6"
            onMouseEnter={playHoverSound}
            onClick={playClickSound}
          >
            Nhà máy M6
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-cols">
          <div className="footer-col brand-col">
            <div className="footer-brand">
              <img src="/assets/brand_logo.jpg" alt="Logo" className="footer-logo-img" />
              <strong>NNC FDE Agentic Hub</strong>
            </div>
            <p className="footer-desc">Tăng cường năng lực vận hành doanh nghiệp thực tế bằng các hệ thống Agentic AI, AI-Native Operations System (AI OS) và Industrial IoT Systems.</p>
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
            <h4>Thông tin R&amp;D Lead</h4>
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
      </footer>
    </div>
  );
}
