/**
 * ChatLayout Component (View)
 * Khung bố cục tổng thể bao gồm Header, Sidebar, Khu vực hội thoại, Ô nhập liệu,
 * Drawer Trích dẫn pháp luật và Modal giọng nói.
 */

import React from 'react';
import {
  Menu,
  ChevronDown,
  Sparkles,
  BookOpen,
  Share2,
  X,
  ExternalLink,
  Shield,
  ShieldAlert,
  Mic,
  MicOff,
  Captions,
  PhoneOff,
  AlertTriangle,
  Sun,
  Moon,
} from 'lucide-react';
import ChatSidebar from './ChatSidebar';
import ChatMessageList from './ChatMessageList';
import ChatInput from './ChatInput';
import FEATURES from '../../../config/features';

export function ChatLayout({ controller }) {
  const {
    // Config & Dữ liệu
    currentUser,
    chatModes,
    sidebarNav,
    quickPrompts,
    taxProfileNotice,
    quotaWarning,
    disclaimer,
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
    uploadError,
    handleAddSampleAttachment,
    handleRemoveAttachment,
    isVoiceActive,
    voiceSeconds,
    startVoiceInput,
    stopVoiceInput,

    // Edit states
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
  } = controller;

  const currentMode = chatModes.find((m) => m.id === activeModeId) || chatModes[0];

  return (
    <div className={`chat-layout-root ${darkMode ? 'dark-theme' : ''}`}>
      {/* 1. Sidebar điều hướng */}
      <ChatSidebar
        currentUser={currentUser}
        sidebarNav={sidebarNav}
        historyGroups={filteredHistoryGroups}
        activeChatId={activeChatId}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        isMobileOpen={mobileSidebarOpen}
        onCloseMobile={closeMobileSidebar}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onNewChat={handleNewChat}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* 2. Main Chat Container */}
      <div className="chat-main-container">
        {/* Top Header */}
        <header className="chat-top-header">
          <div className="header-left-section">
            {/* Nút mở sidebar trên Mobile hoặc khi Desktop thu gọn */}
            <button
              type="button"
              className="header-icon-btn mobile-menu-btn"
              onClick={toggleMobileSidebar}
              title="Menu danh mục"
              aria-label="Mở menu danh mục"
            >
              <Menu size={20} />
            </button>

            {/* Dropdown chọn Model/Chế độ (Chuyên sâu / Nhanh) */}
            {FEATURES.chatModes && (
            <div className="mode-selector-wrap">
              <div className="mode-dropdown-btn">
                <span className="mode-name">{currentMode.name}</span>
                <ChevronDown size={16} />
              </div>
              <select
                className="mode-select-hidden"
                value={activeModeId}
                onChange={(e) => setActiveModeId(e.target.value)}
                aria-label="Chọn chế độ trợ lý thuế"
              >
                {chatModes.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.name} ({mode.badge})
                  </option>
                ))}
              </select>
            </div>
            )}

            {/* Nút Chat Tạm Thời (Incognito) */}
            {FEATURES.temporaryChat && (
            <button
              type="button"
              className={`header-pill-btn temp-chat-toggle ${
                isTemporaryChat ? 'is-active' : ''
              }`}
              onClick={toggleTemporaryChat}
              title={
                isTemporaryChat
                  ? 'Tắt chế độ chat tạm thời'
                  : 'Bật chế độ chat tạm thời (không lưu lịch sử)'
              }
            >
              {isTemporaryChat ? <ShieldAlert size={15} /> : <Shield size={15} />}
              <span>{isTemporaryChat ? 'Chat tạm thời: Bật' : 'Chat tạm thời'}</span>
            </button>
            )}

            {!FEATURES.chatModes && <span className="header-page-title">Hỏi đáp thuế</span>}
          </div>

          <div className="header-right-section">
            {/* Nút Toggle Theme Sáng / Tối */}
            <button
              type="button"
              className="header-icon-btn theme-btn"
              onClick={toggleDarkMode}
              title={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              aria-label="Chuyển đổi giao diện sáng tối"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Nút Nâng cấp lên Plus */}
            {FEATURES.upgrade && (
            <button
              type="button"
              className="header-upgrade-btn"
              onClick={() => setQuotaWarningVisible((prev) => !prev)}
              title="Nâng cấp tài khoản Plus"
            >
              <Sparkles size={16} />
              <span>Nâng cấp lên Plus</span>
            </button>
            )}

            {/* Nút Mở Drawer Nguồn trích dẫn */}
            <button
              type="button"
              className={`header-icon-btn ${isCitationsOpen ? 'is-active' : ''}`}
              onClick={toggleCitations}
              title="Xem nguồn trích dẫn pháp lý"
            >
              <BookOpen size={18} />
            </button>

            {/* Nút Chia sẻ */}
            {FEATURES.share && (
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => handleCopyMessage(window.location.href, 'share-url')}
              title="Chia sẻ cuộc trò chuyện"
            >
              <Share2 size={18} />
            </button>
            )}
          </div>
        </header>

        {/* Banner Hết lượt Chuyên sâu nếu có */}
        {quotaWarningVisible && (
          <div className="quota-limit-banner">
            <div className="quota-banner-icon">
              <AlertTriangle size={18} />
            </div>
            <div className="quota-banner-body">
              <strong>{quotaWarning.title}</strong>
              <p>{quotaWarning.description}</p>
            </div>
            <div className="quota-banner-actions">
              {FEATURES.upgrade && (
              <button
                type="button"
                className="quota-action-btn"
              >
                <Sparkles size={14} />
                <span>{quotaWarning.actionLabel}</span>
              </button>
              )}
              <button
                type="button"
                className="quota-close-btn"
                onClick={() => setQuotaWarningVisible(false)}
                title="Đóng thông báo"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Nội dung tin nhắn cuộn */}
        <main className="chat-messages-viewport">
          <ChatMessageList
            messages={messages}
            isLoading={isLoadingConversation}
            currentUser={currentUser}
            taxProfileNotice={taxProfileNotice}
            quickPrompts={quickPrompts}
            isTemporaryChat={isTemporaryChat}
            searchStepsCollapsed={searchStepsCollapsed}
            onToggleSearchSteps={() => setSearchStepsCollapsed((prev) => !prev)}
            editingMessageId={editingMessageId}
            editingContent={editingContent}
            onEditingContentChange={setEditingContent}
            onStartEdit={startEditingMessage}
            onCancelEdit={cancelEditingMessage}
            onSubmitEdit={submitEditedMessage}
            copiedMessageId={copiedMessageId}
            onCopyMessage={handleCopyMessage}
            activeAnswerVersion={activeAnswerVersion}
            onVersionChange={setActiveAnswerVersion}
            onSelectPrompt={handleSendMessage}
            onOpenCitations={openCitationsFor}
            networkErrorVisible={networkErrorVisible}
            networkErrorMessage={networkErrorMessage}
            onRetryNetwork={handleRetry}
            onDismissNetworkError={() => setNetworkErrorVisible(false)}
          />
        </main>

        {/* Khu vực ô nhập liệu */}
        <footer className="chat-input-sticky-footer">
          <ChatInput
            inputText={inputText}
            onInputChange={setInputText}
            onSendMessage={handleSendMessage}
            attachments={attachments}
            onAddAttachment={handleAddSampleAttachment}
            onRemoveAttachment={handleRemoveAttachment}
            isVoiceActive={isVoiceActive}
            voiceSeconds={voiceSeconds}
            onStartVoice={startVoiceInput}
            onStopVoice={stopVoiceInput}
            disclaimer={disclaimer}
            uploadError={uploadError}
            disabled={isSending}
          />
        </footer>
      </div>

      {/* 3. Right Drawer: Nguồn trích dẫn pháp luật */}
      {isCitationsOpen && (
        <aside className="citations-sidebar-drawer">
          <div className="citations-drawer-header">
            <div className="citations-title-wrap">
              <BookOpen size={18} className="text-teal" />
              <h3>Nguồn trích dẫn ({citations.length})</h3>
            </div>
            <button
              type="button"
              className="drawer-close-btn"
              onClick={toggleCitations}
              title="Đóng bảng trích dẫn"
            >
              <X size={18} />
            </button>
          </div>

          <div className="citations-drawer-body">
            {citations.length === 0 && (
              <p className="citations-empty">Chưa có điều luật nào được tra cứu trong cuộc trò chuyện này.</p>
            )}
            {citations.map((cite) => (
              <div key={cite.id} className="citation-card">
                <h4 className="citation-law-title">{cite.law}</h4>
                <p className="citation-article-name">{cite.article}</p>
                {cite.excerpt && (
                  <blockquote className="citation-excerpt">
                    "{cite.excerpt}"
                  </blockquote>
                )}
                {cite.link && (
                  <a
                    href={cite.link}
                    className="citation-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Xem văn bản gốc</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            ))}

            <div className="citations-footer-note">
              <p>
                Các điều luật trên được FTaxAI tra cứu từ kho văn bản pháp luật về thuế hộ kinh doanh đang có hiệu lực.
              </p>
            </div>
          </div>
        </aside>
      )}

      {/* 4. Modal Trò chuyện bằng giọng nói toàn màn hình (Dựa trên thiết kế trang 8) */}
      {isVoiceModalOpen && (
        <div className="voice-modal-overlay">
          <div className="voice-modal-container">
            <div className="voice-modal-header">
              <div className="voice-modal-title">
                <span className="voice-modal-badge">%</span>
                <span>Trò chuyện bằng giọng nói</span>
              </div>
              <div className="voice-selector">
                <span>Giọng Mai – Miền Bắc ⌵</span>
              </div>
            </div>

            <div className="voice-modal-body">
              <div className="voice-pulse-circle">
                <div className="voice-inner-pulse"></div>
              </div>
              <p className="voice-status-text">Đang nghe...</p>
              <p className="voice-realtime-transcription">
                "Mình vừa có thêm thu nhập cho thuê nhà 10 triệu/tháng thì có phải tự kê khai và nộp thuế riêng không?"
              </p>
            </div>

            <div className="voice-modal-footer">
              <button type="button" className="voice-control-btn" title="Tắt mic">
                <MicOff size={20} />
                <span>Tắt mic</span>
              </button>
              <button type="button" className="voice-control-btn" title="Phụ đề">
                <Captions size={20} />
                <span>Phụ đề</span>
              </button>
              <button
                type="button"
                className="voice-control-btn btn-end-call"
                onClick={() => setIsVoiceModalOpen(false)}
                title="Kết thúc"
              >
                <PhoneOff size={20} />
                <span>Kết thúc</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatLayout;
