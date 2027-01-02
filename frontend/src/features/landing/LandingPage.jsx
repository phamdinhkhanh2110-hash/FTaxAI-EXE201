
import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/logoData.js';
import './LandingPage.css';

const navLinks = [
  { label: 'Công cụ thuế', href: '#cong-cu' },
  { label: 'Thư viện văn bản', href: '#thu-vien' },
  { label: 'Bảng giá', href: '#bang-gia' },
];

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className={`landing-page ${darkMode ? 'dark-theme' : ''}`}>
      <header className="site-header">
        <Link className="brand" to="/" onClick={closeMenu}>
          <img className="brand-logo" src={logo} alt="FTaxAI" />
          <span className="brand-name">FTaxAI</span>
        </Link>

        <nav
          className={`main-nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Điều hướng chính"
        >
          {navLinks.map((item) => (
            <a key={item.href} href={item.href} onClick={closeMenu}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setDarkMode((value) => !value)}
            aria-label={darkMode ? 'Bật giao diện sáng' : 'Bật giao diện tối'}
            aria-pressed={darkMode}
            title={darkMode ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {darkMode ? '☀' : '☾'}
          </button>

          <Link className="button button-outline" to="/login">
            Đăng nhập
          </Link>

          <Link
            className="button button-primary header-trial"
            to="/register"
          >
            Dùng thử FTaxAI
          </Link>

          <button
            className={`menu-toggle ${menuOpen ? 'is-active' : ''}`}
            type="button"
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-content">
            <div className="eyebrow">
              <span>Sản phẩm FTaxAI</span>
              <span className="eyebrow-divider" aria-hidden="true" />
              <span className="eyebrow-category">Trợ lý thuế AI</span>
            </div>

            <h1>Giải đáp thuế dễ dàng hơn với FTaxAI</h1>

            <p className="hero-description">
              Trợ lý thuế AI của bạn. Tra cứu quy định, hiểu rõ nghĩa vụ
              thuế và tìm thông tin cần thiết nhanh chóng hơn.
            </p>

            <div className="hero-actions">
              <Link
                className="button button-primary button-large"
                to="/register"
              >
                Bắt đầu miễn phí <span aria-hidden="true">→</span>
              </Link>

              <a className="text-link" href="#cong-cu">
                Khám phá tính năng <span aria-hidden="true">›</span>
              </a>
            </div>
          </div>

          <div className="hero-note">
            Thông tin tham khảo, không thay thế tư vấn pháp lý chính thức.
          </div>
        </section>

        <section className="landing-section" id="cong-cu">
          <div className="section-heading">
            <span className="eyebrow-category">Tính năng</span>
            <h2>Hỗ trợ bạn trong từng bước xử lý thuế</h2>
            <p>
              Từ tìm hiểu quy định đến những công cụ hỗ trợ tính toán,
              FTaxAI giúp bạn tiếp cận thông tin thuận tiện hơn.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon">✦</span>
              <h3>Hỏi đáp thuế AI</h3>
              <p>
                Đặt câu hỏi bằng ngôn ngữ tự nhiên và nhận câu trả lời
                có định hướng tham khảo nguồn.
              </p>
              <Link to="/register">Trải nghiệm →</Link>
            </article>

            <article className="feature-card" id="thu-vien">
              <span className="feature-icon">▤</span>
              <h3>Thư viện văn bản</h3>
              <p>
                Hỗ trợ tìm kiếm và tiếp cận văn bản thuế liên quan
                đến nhu cầu của bạn.
              </p>
              <Link to="/register">Khám phá →</Link>
            </article>

            <article className="feature-card">
              <span className="feature-icon">▦</span>
              <h3>Công cụ thuế</h3>
              <p>
                Tiếp cận các công cụ hỗ trợ tính toán và kiểm tra
                thông tin thuế thuận tiện hơn.
              </p>
              <Link to="/register">Dùng thử →</Link>
            </article>
          </div>
        </section>

        <section className="landing-cta" id="bang-gia">
          <h2>Bắt đầu khám phá FTaxAI</h2>
          <p>
            Tạo tài khoản để trải nghiệm các tính năng khi dịch vụ sẵn sàng.
          </p>
          <Link className="button button-primary button-large" to="/register">
            Tạo tài khoản <span aria-hidden="true">→</span>
          </Link>
        </section>
      </main>

      <footer className="site-footer">
        © 2026 FTaxAI · Thông tin mang tính tham khảo.
      </footer>
    </div>
  );
}

export default LandingPage;
