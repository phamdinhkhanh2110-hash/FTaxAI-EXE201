
import { Link } from 'react-router-dom';
import logo from '../../../assets/logoData.js';
import '../auth.css';

function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-promo">
        <Link className="auth-brand" to="/">
          <img src={logo} alt="FTaxAI" />
          <span>FTaxAI</span>
        </Link>

        <div className="auth-promo-content">
          <h1>Hỏi đáp thuế nhanh, chính xác và có dẫn nguồn</h1>

          <p className="auth-promo-description">
            Trợ lý AI am hiểu pháp luật thuế Việt Nam – dành cho
            người làm công ăn lương, hộ kinh doanh và doanh nghiệp.
          </p>

          <ul className="auth-benefits">
            <li>Cập nhật thông tin và quy định thuế</li>
            <li>Hỗ trợ tính thuế và kiểm tra hóa đơn</li>
            <li>Tham khảo điều khoản và văn bản pháp luật</li>
          </ul>

          <div className="auth-example">
            <div className="auth-question">
              Lương 20 triệu/tháng, không có người phụ thuộc
              thì có phải nộp thuế TNCN không?
            </div>

            <div className="auth-answer">
              <span className="auth-answer-icon">%</span>
              <div>
                <p>
                  FTaxAI hỗ trợ phân tích tình huống thuế và trình bày
                  căn cứ tham khảo để bạn kiểm tra.
                </p>
                <span className="auth-source">
                  ▤ Văn bản tham khảo
                </span>
              </div>
            </div>
          </div>
        </div>

        <footer className="auth-promo-footer">
          © 2026 FTaxAI · Thông tin tham khảo, không thay thế tư vấn
          pháp lý chính thức.
        </footer>
      </aside>

      <main className="auth-main">
        <div className="auth-form-wrap">{children}</div>
        <footer className="auth-main-footer">
          Điều khoản sử dụng · Chính sách bảo mật
        </footer>
      </main>
    </div>
  );
}

export default AuthLayout;
