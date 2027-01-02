
import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';

function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    acceptedTerms: false,
  });

  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('register');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const updateField = (event) => {
    const { name, value, checked, type } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRegister = (event) => {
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

    setStep('otp');
    setMessage(
      'Đây là bản demo giao diện. Chưa có Backend nên OTP chưa được gửi đến email.'
    );
  };

  const handleVerifyOtp = (event) => {
    event.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otp)) {
      setError('Mã OTP phải gồm 6 chữ số.');
      return;
    }

    setMessage(
      'Giao diện đã nhận mã OTP. Cần kết nối Backend để xác minh và tạo tài khoản.'
    );
  };

  const handleGoogleRegister = () => {
    setMessage(
      'Đăng ký Google chưa được cấu hình. Tính năng này cần tích hợp OAuth.'
    );
    setError('');
  };

  return (
    <AuthLayout>
      <div className="auth-heading">
        <h2>{step === 'register' ? 'Tạo tài khoản' : 'Xác thực email'}</h2>
        <p>
          {step === 'register'
            ? 'Bắt đầu khám phá FTaxAI'
            : `Nhập mã xác thực gửi đến ${form.email}`}
        </p>
      </div>

      {step === 'register' ? (
        <>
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

            {error && <p className="auth-message auth-error">{error}</p>}
            {message && <p className="auth-message">{message}</p>}

            <button className="auth-primary-button" type="submit">
              Tạo tài khoản
            </button>
          </form>

          <div className="auth-divider">
            <span>HOẶC</span>
          </div>

          <button
            className="auth-social-button"
            type="button"
            onClick={handleGoogleRegister}
          >
            <span className="google-mark">G</span>
            Đăng ký với Google
          </button>
        </>
      ) : (
        <form className="auth-form" onSubmit={handleVerifyOtp}>
          <div className="auth-field">
            <label htmlFor="register-otp">Mã xác thực OTP</label>
            <input
              id="register-otp"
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
          </div>

          {message && <p className="auth-message">{message}</p>}
          {error && <p className="auth-message auth-error">{error}</p>}

          <button className="auth-primary-button" type="submit">
            Xác minh email
          </button>

          <button
            className="auth-social-button"
            type="button"
            onClick={() => {
              setStep('register');
              setOtp('');
              setMessage('');
              setError('');
            }}
          >
            Quay lại đăng ký
          </button>
        </form>
      )}

      <p className="auth-switch">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
