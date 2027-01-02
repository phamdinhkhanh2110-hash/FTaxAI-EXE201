
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleEmailSubmit = (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Vui lòng nhập địa chỉ email.');
      return;
    }

    setStep('otp');
    setMessage(
      'Đây là bản demo giao diện. Chưa có Backend nên OTP chưa được gửi đến email.'
    );
  };

  const handleOtpSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Mã OTP phải gồm 6 chữ số.');
      return;
    }

    setMessage(
      'Giao diện đã nhận mã OTP. Cần kết nối Backend để xác minh và đăng nhập.'
    );
  };

  const handleGoogleLogin = () => {
    setMessage(
      'Đăng nhập Google chưa được cấu hình. Tính năng này cần tích hợp OAuth.'
    );
    setError('');
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h2>Chào mừng trở lại</h2>
        <p>Đăng nhập để tiếp tục trò chuyện với FTaxAI</p>
      </div>

      <button
        className="auth-social-button"
        type="button"
        onClick={handleGoogleLogin}
      >
        <span className="google-mark">G</span>
        Tiếp tục với Google
      </button>

      <div className="auth-divider">
        <span>HOẶC</span>
      </div>

      {step === 'email' ? (
        <form className="auth-form" onSubmit={handleEmailSubmit}>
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

          {error && <p className="auth-message auth-error">{error}</p>}
          {message && <p className="auth-message">{message}</p>}

          <button className="auth-primary-button" type="submit">
            Tiếp tục
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={handleOtpSubmit}>
          <div className="auth-field">
            <label htmlFor="login-otp">Mã xác thực OTP</label>
            <input
              id="login-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Nhập mã OTP gồm 6 chữ số"
              maxLength={6}
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
              }
              required
            />
            <small>Email: {email}</small>
          </div>

          {error && <p className="auth-message auth-error">{error}</p>}
          {message && <p className="auth-message">{message}</p>}

          <button className="auth-primary-button" type="submit">
            Xác minh OTP
          </button>

          <button
            className="auth-social-button"
            type="button"
            onClick={() => {
              setStep('email');
              setOtp('');
              setMessage('');
              setError('');
            }}
          >
            Quay lại nhập email
          </button>
        </form>
      )}

      <p className="auth-switch">
        Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
