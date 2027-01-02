import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { loginUser } from '../services/authService';

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setError('');

    if (!email.trim() || !password) {
      setError('Vui lòng nhập Email và mật khẩu.');
      return;
    }

    setLoading(true);

    try {
      const result = await loginUser({
        email,
        password,
      });

      // Lưu JWT cho phiên đăng nhập hiện tại
      sessionStorage.setItem(
        'access_token',
        result.access_token
      );

      sessionStorage.setItem(
        'user',
        JSON.stringify(result.user)
      );

      // Chuyển vào Chat
      navigate('/chat', { replace: true });

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h2>Chào mừng trở lại</h2>
        <p>Đăng nhập để tiếp tục trò chuyện với FTaxAI</p>
      </div>

      <form className="auth-form" onSubmit={handleLogin}>
        <div className="auth-field">
          <label htmlFor="login-email">Địa chỉ email</label>

          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Mật khẩu</label>

          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        {error && (
          <p className="auth-message auth-error">
            {error}
          </p>
        )}

        <button
          className="auth-primary-button"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className="auth-switch">
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;