const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Hàm dùng chung để gọi Backend
async function apiRequest(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  } catch {
    throw new Error(
      "Không thể kết nối Backend. Hãy kiểm tra FastAPI có đang chạy không."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;

    const errorMessage = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(", ")
      : detail || `Lỗi HTTP ${response.status}`;

    throw new Error(errorMessage);
  }

  return data;
}

// REGISTER
export function registerUser({ fullName, email, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

// LOGIN
export function loginUser({ email, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

// Header dùng khi gọi các API cần đăng nhập
export function getAuthHeaders() {
  const token = sessionStorage.getItem("access_token");

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}