/**
 * Axios instance dùng chung cho toàn bộ frontend (chat, auth...).
 * - baseURL lấy từ biến môi trường VITE_API_URL
 * - tự gắn token đăng nhập (localStorage 'ftaxai_token') vào header Authorization
 * - chuẩn hóa lỗi thành ApiError { status, message } với thông báo tiếng Việt
 */
import axios from 'axios';

export const TOKEN_KEY = 'ftaxai_token';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status; // 0 = không kết nối được máy chủ
  }
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 90000, // câu trả lời của AI có thể mất vài chục giây
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (!err.response) {
      const msg =
        err.code === 'ECONNABORTED'
          ? 'Máy chủ phản hồi quá lâu. Bạn thử lại sau ít phút nhé.'
          : 'Không kết nối được máy chủ. Vui lòng kiểm tra kết nối mạng.';
      return Promise.reject(new ApiError(0, msg));
    }
    const { status, data } = err.response;
    let msg = data?.detail;
    if (Array.isArray(msg)) msg = 'Dữ liệu gửi lên không hợp lệ.'; // lỗi 422 của FastAPI
    if (!msg) msg = status >= 500 ? 'Máy chủ đang gặp sự cố. Bạn thử lại sau nhé.' : `Có lỗi xảy ra (${status}).`;
    return Promise.reject(new ApiError(status, msg));
  }
);

export default apiClient;
