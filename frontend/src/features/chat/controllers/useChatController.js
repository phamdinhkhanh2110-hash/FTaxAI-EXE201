/**
 * Custom Hook đóng vai trò Controller trong mô hình MVC cho tính năng Chat
 * Quản lý state logic, xử lý sự kiện UI và kết nối View với Service/Model
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import chatService from '../services/chatService';

export function useChatController() {
  // 1. Tải cấu hình khởi tạo từ Service
  const initialConfig = useMemo(() => chatService.getInitialConfig(), []);

  // 2. Theme state (Dark/Light mode)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('ftaxai_theme');
    return saved ? saved === 'dark' : false;
  });

  useEffect(() => {
    localStorage.setItem('ftaxai_theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // 3. UI Navigation & Layout toggles
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCitationsOpen, setIsCitationsOpen] = useState(false);
  const [activeModeId, setActiveModeId] = useState(initialConfig.chatModes[0]?.id || 'deep');
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const toggleMobileSidebar = useCallback(() => {
    setMobileSidebarOpen((prev) => !prev);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setMobileSidebarOpen(false);
  }, []);

  const toggleCitations = useCallback(() => {
    setIsCitationsOpen((prev) => !prev);
  }, []);

  const toggleTemporaryChat = useCallback(() => {
    setIsTemporaryChat((prev) => !prev);
  }, []);

  // 4. Conversation & Messages state
  const [activeChatId, setActiveChatId] = useState('chat-1');
  const [messages, setMessages] = useState(() => {
    const convo = chatService.getConversationById('chat-1');
    return convo ? convo.messages : [];
  });

  const [activeAnswerVersion, setActiveAnswerVersion] = useState(1);
  const [searchStepsCollapsed, setSearchStepsCollapsed] = useState(false);

  // 5. Input & Attachment state
  const [inputText, setInputText] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  // 6. Voice Recording state
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);

  useEffect(() => {
    let interval = null;
    if (isVoiceActive) {
      interval = setInterval(() => {
        setVoiceSeconds((sec) => sec + 1);
      }, 1000);
    } else {
      setVoiceSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isVoiceActive]);

  const startVoiceInput = useCallback(() => {
    setIsVoiceActive(true);
  }, []);

  const stopVoiceInput = useCallback(() => {
    setIsVoiceActive(false);
  }, []);

  // 7. Message Editing state
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingContent, setEditingContent] = useState('');

  const startEditingMessage = useCallback((id, currentContent) => {
    setEditingMessageId(id);
    setEditingContent(currentContent);
  }, []);

  const cancelEditingMessage = useCallback(() => {
    setEditingMessageId(null);
    setEditingContent('');
  }, []);

  const submitEditedMessage = useCallback(() => {
    if (!editingMessageId || !editingContent.trim()) return;

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === editingMessageId
          ? { ...msg, content: editingContent, isEdited: true }
          : msg
      )
    );
    setEditingMessageId(null);
    setEditingContent('');
  }, [editingMessageId, editingContent]);

  // 8. Copy to clipboard feedback
  const [copiedMessageId, setCopiedMessageId] = useState(null);

  const handleCopyMessage = useCallback((text, id) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    }
    setCopiedMessageId(id);
    setTimeout(() => {
      setCopiedMessageId((current) => (current === id ? null : current));
    }, 2000);
  }, []);

  // 9. Warnings & Alerts
  const [quotaWarningVisible, setQuotaWarningVisible] = useState(false);
  const [networkErrorVisible, setNetworkErrorVisible] = useState(false);

  // 10. Handler chọn hội thoại
  const handleSelectChat = useCallback((chatId) => {
    setActiveChatId(chatId);
    const convo = chatService.getConversationById(chatId);
    setMessages(convo ? convo.messages : []);
    setIsTemporaryChat(false);
    setEditingMessageId(null);
    setMobileSidebarOpen(false);
  }, []);

  // 11. Handler tạo cuộc trò chuyện mới
  const handleNewChat = useCallback(() => {
    setActiveChatId(null);
    setMessages([]);
    setInputText('');
    setAttachments([]);
    setEditingMessageId(null);
    setMobileSidebarOpen(false);
  }, []);

  // 12. Handler gửi tin nhắn
  const handleSendMessage = useCallback(
    async (overrideText) => {
      const textToSend = typeof overrideText === 'string' ? overrideText : inputText;
      if (!textToSend.trim() && attachments.length === 0) return;

      const newUserMsg = {
        id: `msg-user-${Date.now()}`,
        sender: 'user',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content: textToSend,
        attachments: [...attachments],
      };

      setMessages((prev) => [...prev, newUserMsg]);
      setInputText('');
      setAttachments([]);

      // Giả lập bot phản hồi sau 600ms
      setTimeout(() => {
        const newBotMsg = {
          id: `msg-bot-${Date.now()}`,
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          searchSteps: {
            title: 'Đã tra cứu 2 văn bản pháp luật',
            duration: '4 giây',
            steps: [
              'Phân tích nội dung câu hỏi...',
              'Đối chiếu quy định pháp luật thuế hiện hành',
              'Hoàn thiện giải pháp tham khảo cho bạn',
            ],
          },
          summary: `FTaxAI đã ghi nhận câu hỏi: "${textToSend}". Hệ thống đang xử lý và đối chiếu các quy định pháp luật liên quan để cung cấp cho bạn thông tin chính xác nhất.`,
          sources: [
            { id: 'src-1', label: 'Luật Quản lý thuế số 38/2019/QH14' },
          ],
          relatedQuestions: [
            'Xem thêm các hướng dẫn kê khai liên quan?',
            'Cách tra cứu thông tin tại Thư viện văn bản pháp luật?',
          ],
        };
        setMessages((prev) => [...prev, newBotMsg]);
      }, 600);
    },
    [inputText, attachments]
  );

  // 13. Thêm tệp đính kèm mẫu
  const handleAddSampleAttachment = useCallback(() => {
    setAttachments((prev) => [
      ...prev,
      {
        id: `att-${Date.now()}`,
        name: 'bang-luong-thang-9-2026.xlsx',
        type: 'spreadsheet',
        size: '38 KB',
      },
    ]);
  }, []);

  const handleRemoveAttachment = useCallback((id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Lọc lịch sử chat theo search query
  const filteredHistoryGroups = useMemo(() => {
    if (!searchQuery.trim()) return initialConfig.sidebarNav.historyGroups;
    const query = searchQuery.toLowerCase();

    return initialConfig.sidebarNav.historyGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          item.title.toLowerCase().includes(query)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery, initialConfig.sidebarNav.historyGroups]);

  return {
    // Config
    currentUser: initialConfig.currentUser,
    chatModes: initialConfig.chatModes,
    sidebarNav: initialConfig.sidebarNav,
    quickPrompts: initialConfig.quickPrompts,
    taxProfileNotice: initialConfig.taxProfileNotice,
    quotaWarning: initialConfig.quotaWarning,
    disclaimer: initialConfig.disclaimer,
    citations: chatService.getCitations(),
    filteredHistoryGroups,

    // Layout states
    darkMode,
    toggleDarkMode,
    sidebarCollapsed,
    toggleSidebar,
    mobileSidebarOpen,
    toggleMobileSidebar,
    closeMobileSidebar,
    isCitationsOpen,
    toggleCitations,
    activeModeId,
    setActiveModeId,
    isTemporaryChat,
    toggleTemporaryChat,
    isVoiceModalOpen,
    setIsVoiceModalOpen,
    searchQuery,
    setSearchQuery,

    // Chat data states
    activeChatId,
    messages,
    activeAnswerVersion,
    setActiveAnswerVersion,
    searchStepsCollapsed,
    setSearchStepsCollapsed,

    // Input & Voice states
    inputText,
    setInputText,
    attachments,
    isUploading,
    uploadError,
    handleAddSampleAttachment,
    handleRemoveAttachment,
    isVoiceActive,
    voiceSeconds,
    startVoiceInput,
    stopVoiceInput,

    // Edit message states
    editingMessageId,
    editingContent,
    setEditingContent,
    startEditingMessage,
    cancelEditingMessage,
    submitEditedMessage,

    // Clipboard & Alerts
    copiedMessageId,
    handleCopyMessage,
    quotaWarningVisible,
    setQuotaWarningVisible,
    networkErrorVisible,
    setNetworkErrorVisible,

    // Actions
    handleSelectChat,
    handleNewChat,
    handleSendMessage,
  };
}

export default useChatController;
