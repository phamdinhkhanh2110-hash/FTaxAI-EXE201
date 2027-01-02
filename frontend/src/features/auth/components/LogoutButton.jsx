import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user');

    navigate('/login', { replace: true });
  };

  return (
    <button
      type="button"
      className="sidebar-logout-button"
      onClick={handleLogout}
      title="Đăng xuất"
      aria-label="Đăng xuất"
    >
      <LogOut size={16} />
      <span>Đăng xuất</span>
    </button>
  );
}

export default LogoutButton;