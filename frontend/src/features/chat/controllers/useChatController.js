/**
 * Custom Hook đóng vai trò Controller trong mô hình MVC cho tính năng Chat
 * Quản lý state logic, xử lý sự kiện UI và kết nối View với Service/Model
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import chatService from '../services/chatService';
import { groupConversations } from '../models/chatMappers';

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

  // 4. Conversation & Messages state (dữ liệu thật từ backend)
  const [conversations, setConversations] = useState([]); // [{ id, title, updated_at }]
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [networkErrorMessage, setNetworkErrorMessage] = useState('');
  const lastFailedTextRef = useRef(null);   // câu hỏi gửi lỗi, để bấm "Thử lại"
  const activeChatIdRef = useRef(null);     // id hội thoại đang mở, đọc được ngay trong các hàm async

  useEffect(() => {
    activeChatIdRef.current = activeChatId;
  }, [activeChatId]);

  // Nguồn trích dẫn đang hiển thị ở drawer bên phải (mặc định: của câu trả lời mới nhất)
  const [selectedCitations, setSelectedCitations] = useState(null);

  const [activeAnswerVersion, setActiveAnswerVersion] = useState(1);
  const [searchStepsCollapsed, setSearchStepsCollapsed] = useState(false);

  // Tải danh sách hội thoại khi mở trang
  useEffect(() => {
    let cancelled = false;
    chatService
      .listConversations()
      .then((list) => {
        if (!cancelled) setConversations(list);
      })
      .catch((err) => {
        if (!cancelled) setNetworkErrorMessage(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
  const [quotaMessage, setQuotaMessage] = useState('');
  const networkErrorVisible = Boolean(networkErrorMessage);
  const setNetworkErrorVisible = useCallback((visible) => {
    if (!visible) setNetworkErrorMessage('');
  }, []);

  // 10. Handler chọn hội thoại: tải tin nhắn từ backend
  const handleSelectChat = useCallback(async (chatId) => {
    setMobileSidebarOpen(false);
    setEditingMessageId(null);
    setIsTemporaryChat(false);
    if (chatId === activeChatIdRef.current) return;

    activeChatIdRef.current = chatId;
    setActiveChatId(chatId);
    setMessages([]);
    setSelectedCitations(null);
    setNetworkErrorMessage('');
    setIsLoadingConversation(true);
    try {
      const convo = await chatService.getConversation(chatId);
      if (activeChatIdRef.current === chatId) setMessages(convo.messages);
    } catch (err) {
      if (err.status === 404) {
        // hội thoại đã bị xóa ở nơi khác
        setConversations((list) => list.filter((c) => c.id !== chatId));
        activeChatIdRef.current = null;
        setActiveChatId(null);
      }
      setNetworkErrorMessage(err.message);
    } finally {
      setIsLoadingConversation(false);
    }
  }, []);

  // 11. Handler tạo cuộc trò chuyện mới
  const handleNewChat = useCallback(() => {
    activeChatIdRef.current = null;
    setActiveChatId(null);
    setMessages([]);
    setSelectedCitations(null);
    setNetworkErrorMessage('');
    setInputText('');
    setAttachments([]);
    setEditingMessageId(null);
    setMobileSidebarOpen(false);
  }, []);

  // 12. Handler gửi tin nhắn: tạo hội thoại (nếu mới) → gọi API → hiển thị câu trả lời
  const handleSendMessage = useCallback(
    async (overrideText) => {
      const textToSend = (typeof overrideText === 'string' ? overrideText : inputText).trim();
      if (!textToSend || isSending) return;

      const tempUserId = `tmp-user-${Date.now()}`;
      const typingId = `tmp-typing-${Date.now()}`;
      setMessages((prev) => [
        ...prev.filter((m) => !m.failed),
        {
          id: tempUserId,
          sender: 'user',
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
          content: textToSend,
          pending: true,
        },
        { id: typingId, sender: 'assistant', isTyping: true },
      ]);
      setInputText('');
      setAttachments([]);
      setNetworkErrorMessage('');
      setQuotaWarningVisible(false);
      setIsSending(true);

      try {
        let chatId = activeChatIdRef.current;
        if (!chatId) {
          const created = await chatService.createConversation();
          chatId = created.id;
          setActiveChatId(chatId);
          activeChatIdRef.current = chatId;
        }

        const res = await chatService.sendMessage(chatId, textToSend);
        lastFailedTextRef.current = null;
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== tempUserId && m.id !== typingId),
          res.userMessage,
          res.assistantMessage,
        ]);
        setSelectedCitations(null); // drawer hiện nguồn của câu trả lời mới nhất
        // đưa hội thoại lên đầu danh sách, cập nhật tiêu đề
        setConversations((list) => [res.conversation, ...list.filter((c) => c.id !== res.conversation.id)]);
      } catch (err) {
        lastFailedTextRef.current = textToSend;
        setMessages((prev) =>
          prev
            .filter((m) => m.id !== typingId)
            .map((m) => (m.id === tempUserId ? { ...m, pending: false, failed: true } : m))
        );
        if (err.status === 429) {
          setQuotaMessage(err.message);
          setQuotaWarningVisible(true);
        } else {
          setNetworkErrorMessage(err.message);
        }
        setInputText(textToSend); // giữ lại câu hỏi trong ô nhập
      } finally {
        setIsSending(false);
      }
    },
    [inputText, isSending]
  );

  // Gửi lại câu hỏi vừa bị lỗi
  const handleRetry = useCallback(() => {
    const text = lastFailedTextRef.current;
    setNetworkErrorMessage('');
    if (text) handleSendMessage(text);
  }, [handleSendMessage]);

  // Xóa hội thoại
  const handleDeleteChat = useCallback(async (chatId) => {
    if (!window.confirm('Xóa cuộc trò chuyện này? Không thể khôi phục.')) return;
    try {
      await chatService.deleteConversation(chatId);
      setConversations((list) => list.filter((c) => c.id !== chatId));
      if (activeChatIdRef.current === chatId) {
        activeChatIdRef.current = null;
        setActiveChatId(null);
        setMessages([]);
        setSelectedCitations(null);
      }
    } catch (err) {
      setNetworkErrorMessage(err.message);
    }
  }, []);

  // Mở drawer trích dẫn cho 1 câu trả lời cụ thể (bấm vào tag nguồn)
  const openCitationsFor = useCallback((msg) => {
    if (msg?.citations) setSelectedCitations(msg.citations);
    setIsCitationsOpen(true);
  }, []);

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

  // Lịch sử chat nhóm theo thời gian + lọc theo ô tìm kiếm
  const historyGroups = useMemo(() => groupConversations(conversations), [conversations]);

  const filteredHistoryGroups = useMemo(() => {
    if (!searchQuery.trim()) return historyGroups;
    const query = searchQuery.toLowerCase();
    return historyGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.title.toLowerCase().includes(query)),
      }))
      .filter((group) => group.items.length > 0);
  }, [searchQuery, historyGroups]);

  // Nguồn trích dẫn cho drawer: đã chọn, hoặc của câu trả lời mới nhất
  const citations = useMemo(() => {
    if (selectedCitations) return selectedCitations;
    const lastAnswer = [...messages].reverse().find((m) => m.sender === 'assistant' && m.citations?.length);
    return lastAnswer ? lastAnswer.citations : [];
  }, [selectedCitations, messages]);

  // Thông báo hết lượt: tiêu đề cố định, nội dung lấy từ backend
  const quotaWarning = useMemo(
    () => ({ ...initialConfig.quotaWarning, description: quotaMessage || initialConfig.quotaWarning.description }),
    [initialConfig.quotaWarning, quotaMessage]
  );

  return {
    // Config
    currentUser: initialConfig.currentUser,
    chatModes: initialConfig.chatModes,
    sidebarNav: initialConfig.sidebarNav,
    quickPrompts: initialConfig.quickPrompts,
    taxProfileNotice: initialConfig.taxProfileNotice,
    quotaWarning,
    disclaimer: initialConfig.disclaimer,
    citations,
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
    isLoadingConversation,
    isSending,
    networkErrorMessage,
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
    handleRetry,
    handleDeleteChat,
    openCitationsFor,
  };
}

export default useChatController;
