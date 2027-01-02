/**
 * Service xử lý dữ liệu và logic nghiệp vụ cho tính năng Trò chuyện
 * Đóng vai trò cầu nối dữ liệu (API backend + cấu hình tĩnh) với Controller
 */

import apiClient from '../../../services/apiClient.js';
import { mapMessage } from '../models/chatMappers.js';
import {
  mockCurrentUser,
  mockChatModes,
  mockSidebarNav,
  mockQuickPrompts,
  mockTaxProfileNotice,
  mockQuotaWarning,
  mockDisclaimer,
} from '../models/mockChatData.js';

export const chatService = {
  /**
   * Cấu hình giao diện tĩnh (chưa có API): thông tin user tạm, câu hỏi gợi ý, disclaimer...
   * currentUser sẽ lấy từ API /auth/me khi phần đăng nhập hoàn thành.
   */
  getInitialConfig: () => ({
    currentUser: mockCurrentUser,
    chatModes: mockChatModes,
    sidebarNav: mockSidebarNav,
    quickPrompts: mockQuickPrompts,
    taxProfileNotice: mockTaxProfileNotice,
    quotaWarning: mockQuotaWarning,
    disclaimer: mockDisclaimer,
  }),

  /** GET /conversations → [{ id, title, updated_at }] (mới nhất trước) */
  listConversations: async () => {
    const { data } = await apiClient.get('/conversations');
    return data;
  },

  /** POST /conversations → { id, title, updated_at } */
  createConversation: async () => {
    const { data } = await apiClient.post('/conversations');
    return data;
  },

  /** GET /conversations/{id} → { id, title, updated_at, messages: [...đã map] } */
  getConversation: async (id) => {
    const { data } = await apiClient.get(`/conversations/${id}`);
    return { ...data, messages: data.messages.map(mapMessage) };
  },

  /** DELETE /conversations/{id} */
  deleteConversation: async (id) => {
    await apiClient.delete(`/conversations/${id}`);
  },

  /** POST /conversations/{id}/messages → { userMessage, assistantMessage, conversation } */
  sendMessage: async (id, content) => {
    const { data } = await apiClient.post(`/conversations/${id}/messages`, { content });
    return {
      userMessage: mapMessage(data.user_message),
      assistantMessage: mapMessage(data.assistant_message),
      conversation: data.conversation,
    };
  },
};

export default chatService;
