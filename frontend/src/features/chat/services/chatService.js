/**
 * Service xử lý dữ liệu và logic nghiệp vụ cho tính năng Trò chuyện
 * Đóng vai trò cầu nối dữ liệu (Model/API/Mock) với Controller
 */

import {
  mockCurrentUser,
  mockChatModes,
  mockSidebarNav,
  mockQuickPrompts,
  mockTaxProfileNotice,
  mockCitations,
  mockConversations,
  mockQuotaWarning,
  mockDisclaimer,
} from '../models/mockChatData.js';

export const chatService = {
  /**
   * Lấy dữ liệu cấu hình và trạng thái khởi tạo
   */
  getInitialConfig: () => {
    return {
      currentUser: mockCurrentUser,
      chatModes: mockChatModes,
      sidebarNav: mockSidebarNav,
      quickPrompts: mockQuickPrompts,
      taxProfileNotice: mockTaxProfileNotice,
      quotaWarning: mockQuotaWarning,
      disclaimer: mockDisclaimer,
    };
  },

  /**
   * Lấy danh sách các cuộc trò chuyện đã lưu
   */
  getAllConversations: () => {
    return mockConversations;
  },

  /**
   * Lấy chi tiết cuộc trò chuyện theo ID
   */
  getConversationById: (chatId) => {
    if (!chatId || !mockConversations[chatId]) {
      return null;
    }
    return mockConversations[chatId];
  },

  /**
   * Lấy danh sách trích dẫn nguồn luật
   */
  getCitations: () => {
    return mockCitations;
  },

  /**
   * Placeholder: Giả lập gửi tin nhắn mới
   */
  sendMessagePlaceholder: async (chatId, payload) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          messageId: `msg-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ...payload,
        });
      }, 400);
    });
  },

  /**
   * Placeholder: Giả lập tải tệp đính kèm
   */
  uploadAttachmentPlaceholder: async (file) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: `att-${Date.now()}`,
          name: file.name,
          size: `${Math.round(file.size / 1024)} KB`,
          type: file.type || 'file',
          uploadedAt: new Date().toISOString(),
        });
      }, 500);
    });
  },
};

export default chatService;
