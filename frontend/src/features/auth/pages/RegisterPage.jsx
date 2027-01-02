import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { registerUser } from '../services/authService';

function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    acceptedTerms: false,
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    setError('');
    setMessage('');

    if (form.password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự.');
      return;
    }

    if (!form.acceptedTerms) {
      setError('Vui lòng đồng ý với điều khoản sử dụng.');
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
      });

      setMessage(
        `Đăng ký thành công! Tài khoản ${result.email} đã được tạo. Vui lòng đăng nhập.`
      );

      setForm((current) => ({
        ...current,
        password: '',
        acceptedTerms: false,
      }));

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h2>Tạo tài khoản</h2>
        <p>Bắt đầu khám phá FTaxAI</p>
      </div>

      <form className="auth-form" onSubmit={handleRegister}>
        <div className="auth-field">
          <label htmlFor="register-name">Họ và tên</label>
          <input
            id="register-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Nhập họ và tên"
            value={form.fullName}
            onChange={updateField}
            maxLength={150}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={updateField}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="register-password">Mật khẩu</label>
          <input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Tối thiểu 8 ký tự"
            value={form.password}
            onChange={updateField}
            minLength={8}
            required
          />
          <small>Tối thiểu 8 ký tự.</small>
        </div>

        <label className="auth-checkbox">
          <input
            type="checkbox"
            name="acceptedTerms"
            checked={form.acceptedTerms}
            onChange={updateField}
          />
          <span>
            Tôi đồng ý với <strong>Điều khoản sử dụng</strong> và{' '}
            <strong>Chính sách bảo mật</strong> của FTaxAI.
          </span>
        </label>

        {error && (
          <p className="auth-message auth-error">
            {error}
          </p>
        )}

        {message && (
          <p className="auth-message">
            {message}
          </p>
        )}

        <button
          className="auth-primary-button"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>
      </form>

      <p className="auth-switch">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;