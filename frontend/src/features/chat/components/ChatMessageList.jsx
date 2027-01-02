/**
 * Component hiển thị danh sách tin nhắn (View)
 * Đảm bảo mọi dữ liệu nghiệp vụ được truyền qua props và render bằng .map().
 * Không hardcode câu hỏi hay bảng thuế vào JSX.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  FileSpreadsheet,
  FileText,
  File,
  ChevronDown,
  ChevronUp,
  Pencil,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Share2,
  Plus,
  ShieldAlert,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Info,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import FEATURES from '../../../config/features';
import '../styles/chat-api.css';

// Link trong câu trả lời của bot mở ở tab mới
const markdownComponents = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

export function ChatMessageList({
  messages,
  isLoading = false,
  currentUser,
  taxProfileNotice,
  quickPrompts,
  isTemporaryChat,
  searchStepsCollapsed,
  onToggleSearchSteps,
  editingMessageId,
  editingContent,
  onEditingContentChange,
  onStartEdit,
  onCancelEdit,
  onSubmitEdit,
  copiedMessageId,
  onCopyMessage,
  activeAnswerVersion,
  onVersionChange,
  onSelectPrompt,
  onOpenCitations,
  networkErrorVisible,
  networkErrorMessage,
  onRetryNetwork,
  onDismissNetworkError,
}) {
  const [feedbackState, setFeedbackState] = useState({}); // { [msgId]: 'up' | 'down' }
  const endRef = useRef(null);

  // Tự cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleFeedback = (msgId, type) => {
    setFeedbackState((prev) => ({
      ...prev,
      [msgId]: prev[msgId] === type ? null : type,
    }));
  };

  // 0. Đang tải tin nhắn của hội thoại
  if (isLoading) {
    return (
      <div className="chat-empty-container">
        <p className="empty-subtext">Đang tải cuộc trò chuyện...</p>
      </div>
    );
  }

  // 1. Trạng thái Chat trống / Màn hình chào mừng
  if (!messages || messages.length === 0) {
    if (isTemporaryChat) {
      return (
        <div className="chat-empty-container temporary-chat-view">
          <div className="temporary-chat-icon">
            <ShieldAlert size={44} />
          </div>
          <h2 className="empty-heading">Chat tạm thời</h2>
          <p className="empty-subtext">
            Cuộc trò chuyện này không được lưu vào lịch sử, không dùng để điều
            chỉnh hồ sơ thuế hay bộ nhớ của bạn, và sẽ bị xóa hoàn toàn khi bạn rời đi.
          </p>
        </div>
      );
    }

    return (
      <div className="chat-empty-container welcome-view">
        <h1 className="empty-heading">
          {currentUser?.name
            ? `Chào ${currentUser.name.split(' ').pop()}, hôm nay bạn cần hỗ trợ gì về thuế?`
            : 'Hôm nay bạn cần hỗ trợ gì về thuế?'}
        </h1>

        {taxProfileNotice && (
          <div className="tax-profile-pill">
            <Sparkles size={16} className="pill-icon" />
            <span>{taxProfileNotice.text}</span>
          </div>
        )}

        {networkErrorVisible && (
          <div className="network-error-banner">
            <AlertCircle size={20} className="error-icon" />
            <div className="error-content">
              <strong>Có lỗi xảy ra</strong>
              <p>{networkErrorMessage}</p>
            </div>
            <button type="button" className="retry-btn" onClick={onDismissNetworkError}>
              <span>Đóng</span>
            </button>
          </div>
        )}

        {/* Danh sách gợi ý câu hỏi mẫu */}
        {quickPrompts && quickPrompts.length > 0 && (
          <div className="quick-prompts-wrap">
            <div className="quick-prompts-grid">
              {quickPrompts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="quick-prompt-card"
                  onClick={() => onSelectPrompt(item.prompt)}
                >
                  <span className="prompt-label">{item.label}</span>
                  <span className="prompt-text">{item.prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 2. Danh sách tin nhắn đã có
  return (
    <div className="chat-message-list">
      {/* Banner cảnh báo lỗi mạng nếu có */}
      {networkErrorVisible && (
        <div className="network-error-banner">
          <AlertCircle size={20} className="error-icon" />
          <div className="error-content">
            <strong>Chưa nhận được câu trả lời</strong>
            <p>
              {(networkErrorMessage || 'Vui lòng kiểm tra kết nối mạng rồi thử lại').replace(/\.$/, '')}. Câu hỏi của bạn vẫn được giữ nguyên trong ô nhập.
            </p>
          </div>
          <button
            type="button"
            className="retry-btn"
            onClick={onRetryNetwork}
          >
            <RotateCcw size={15} />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {messages.map((msg) => {
        const isUser = msg.sender === 'user';

        // Bot đang trả lời
        if (msg.isTyping) {
          return (
            <div key={msg.id} className="message-row assistant-row">
              <div className="assistant-avatar" title="FTaxAI">
                <span>%</span>
              </div>
              <div className="assistant-message-content">
                <div className="search-steps-card typing-card">
                  <span className="typing-dots"><span /><span /><span /></span>
                  <span className="search-steps-title">Đang tra cứu văn bản pháp luật và soạn câu trả lời...</span>
                </div>
              </div>
            </div>
          );
        }

        if (isUser) {
          const isEditing = editingMessageId === msg.id;

          return (
            <div key={msg.id} className={`message-row user-row ${msg.pending ? 'is-pending' : ''}`}>
              <div className="user-message-bubble">
                {/* Tệp đính kèm nếu có */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="message-attachments">
                    {msg.attachments.map((att) => (
                      <div key={att.id || att.name} className="attachment-chip">
                        {att.type === 'spreadsheet' ? (
                          <FileSpreadsheet size={16} className="att-icon excel" />
                        ) : (
                          <FileText size={16} className="att-icon" />
                        )}
                        <span className="att-name truncate">{att.name}</span>
                        {att.size && (
                          <span className="att-size">· {att.size}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Chế độ Chỉnh sửa câu hỏi */}
                {isEditing ? (
                  <div className="edit-message-box">
                    <textarea
                      value={editingContent}
                      onChange={(e) => onEditingContentChange(e.target.value)}
                      className="edit-message-textarea"
                      rows={3}
                    />
                    <div className="edit-message-actions">
                      <button
                        type="button"
                        className="btn-cancel-edit"
                        onClick={onCancelEdit}
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        className="btn-submit-edit"
                        onClick={onSubmitEdit}
                      >
                        Gửi
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="message-text">{msg.content}</p>

                    {msg.failed && <p className="message-failed-text">Chưa gửi được câu hỏi này.</p>}

                    {/* Action buttons cho User message */}
                    <div className="user-message-actions">
                      {FEATURES.editMessage && (
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => onStartEdit(msg.id, msg.content)}
                        title="Chỉnh sửa câu hỏi"
                      >
                        <Pencil size={14} />
                      </button>
                      )}
                      <button
                        type="button"
                        className="icon-action-btn"
                        onClick={() => onCopyMessage(msg.content, msg.id)}
                        title="Sao chép câu hỏi"
                      >
                        {copiedMessageId === msg.id ? (
                          <Check size={14} />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        }

        // Tin nhắn từ trợ lý AI
        return (
          <div key={msg.id} className="message-row assistant-row">
            <div className="assistant-avatar" title="FTaxAI">
              <span>%</span>
            </div>

            <div className="assistant-message-content">
              {/* Bước tra cứu văn bản pháp luật (Collapsible) */}
              {msg.searchSteps && (
                <div className="search-steps-card">
                  <button
                    type="button"
                    className="search-steps-header"
                    onClick={onToggleSearchSteps}
                  >
                    <span className="search-steps-title">
                      {msg.searchSteps.title} · {msg.searchSteps.duration}
                    </span>
                    {searchStepsCollapsed ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronUp size={16} />
                    )}
                  </button>

                  {!searchStepsCollapsed && (
                    <ul className="search-steps-list">
                      {msg.searchSteps.steps?.map((step, idx) => (
                        <li key={idx} className="step-item">
                          <Check size={14} className="step-check-icon" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Câu trả lời từ backend (markdown) */}
              {msg.isMarkdown && msg.content && (
                <div className="assistant-summary-text assistant-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              )}

              {/* Tóm tắt câu trả lời */}
              {msg.summary && (
                <div className="assistant-summary-text">
                  <p>{msg.summary}</p>
                </div>
              )}

              {/* Các bước phân tích tính toán */}
              {msg.breakdownSteps && (
                <div className="breakdown-steps-list">
                  {msg.breakdownSteps.map((bStep) => (
                    <div key={bStep.stepIndex} className="breakdown-step-item">
                      <h4 className="step-heading">
                        {bStep.stepIndex}. {bStep.title}
                      </h4>
                      {bStep.formula && (
                        <p className="step-formula">{bStep.formula}</p>
                      )}
                      {bStep.items && (
                        <ul className="step-subitems">
                          {bStep.items.map((sub, sIdx) => (
                            <li key={sIdx}>{sub}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Bảng biểu thuế lũy tiến từng phần */}
              {msg.taxTable && (
                <div className="tax-table-container">
                  <table className="tax-table">
                    <thead>
                      <tr>
                        {msg.taxTable.headers?.map((header, hIdx) => (
                          <th key={hIdx}>{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {msg.taxTable.rows?.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={row.isUserTier ? 'is-user-tier' : ''}
                        >
                          <td className="tier-cell">{row.tier}</td>
                          <td className="range-cell">
                            {row.range}
                            {row.badge && (
                              <span className="tier-badge">{row.badge}</span>
                            )}
                          </td>
                          <td className="rate-cell">{row.rate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Hộp kết quả highlight */}
              {msg.resultHighlight && (
                <div className="result-highlight-box">
                  <span className="result-text">{msg.resultHighlight}</span>
                </div>
              )}

              {/* Ghi chú lưu ý */}
              {msg.note && (
                <div className="assistant-note">
                  <Info size={15} className="note-icon" />
                  <p>{msg.note}</p>
                </div>
              )}

              {/* Nguồn trích dẫn (Tags) */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="sources-container">
                  <span className="sources-label">Nguồn:</span>
                  <div className="sources-tags">
                    {msg.sources.map((src) => (
                      <button
                        key={src.id}
                        type="button"
                        className="source-tag-btn"
                        onClick={() => onOpenCitations(msg)}
                        title="Xem trích dẫn pháp lý chi tiết"
                      >
                        <FileText size={13} />
                        <span>{src.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Actions Bar */}
              <div className="assistant-actions-bar">
                {/* Version Pagination (nếu có nhiều phiên bản) */}
                {msg.pagination && (
                  <div className="answer-pagination">
                    <button
                      type="button"
                      className="page-nav-btn"
                      onClick={() => onVersionChange?.(1)}
                      disabled={activeAnswerVersion === 1}
                      title="Phiên bản trước"
                    >
                      &lt;
                    </button>
                    <span className="page-indicator">
                      {activeAnswerVersion}/{msg.pagination.total}
                    </span>
                    <button
                      type="button"
                      className="page-nav-btn"
                      onClick={() => onVersionChange?.(2)}
                      disabled={activeAnswerVersion === msg.pagination.total}
                      title="Phiên bản tiếp theo"
                    >
                      &gt;
                    </button>
                  </div>
                )}

                <div className="action-buttons-group">
                  {FEATURES.feedback && (
                  <>
                  <button
                    type="button"
                    className={`action-btn ${feedbackState[msg.id] === 'up' ? 'active-up' : ''
                      }`}
                    onClick={() => handleFeedback(msg.id, 'up')}
                    title="Câu trả lời hữu ích"
                  >
                    <ThumbsUp size={15} />
                  </button>

                  <button
                    type="button"
                    className={`action-btn ${feedbackState[msg.id] === 'down' ? 'active-down' : ''
                      }`}
                    onClick={() => handleFeedback(msg.id, 'down')}
                    title="Câu trả lời chưa tốt"
                  >
                    <ThumbsDown size={15} />
                  </button>
                  </>
                  )}

                  <div className="copy-btn-wrap">
                    <button
                      type="button"
                      className="action-btn"
                      onClick={() =>
                        onCopyMessage(
                          msg.content || msg.summary || msg.resultHighlight || '',
                          msg.id
                        )
                      }
                      title="Sao chép câu trả lời"
                    >
                      {copiedMessageId === msg.id ? (
                        <Check size={15} className="text-teal" />
                      ) : (
                        <Copy size={15} />
                      )}
                    </button>
                    {copiedMessageId === msg.id && (
                      <span className="copy-tooltip">
                        Đã sao chép vào bộ nhớ tạm
                      </span>
                    )}
                  </div>

                  {FEATURES.regenerate && (
                  <button
                    type="button"
                    className="action-btn"
                    title="Tạo lại câu trả lời"
                  >
                    <RotateCcw size={15} />
                  </button>
                  )}

                  {FEATURES.share && (
                  <button
                    type="button"
                    className="action-btn"
                    title="Chia sẻ cuộc trò chuyện"
                  >
                    <Share2 size={15} />
                  </button>
                  )}
                </div>
              </div>

              {/* Câu hỏi liên quan */}
              {msg.relatedQuestions && msg.relatedQuestions.length > 0 && (
                <div className="related-questions-wrap">
                  <h4 className="related-heading">Câu hỏi liên quan</h4>
                  <div className="related-list">
                    {msg.relatedQuestions.map((q, qIdx) => (
                      <button
                        key={qIdx}
                        type="button"
                        className="related-item-btn"
                        onClick={() => onSelectPrompt(q)}
                      >
                        <span className="related-item-text">{q}</span>
                        <Plus size={15} className="related-item-icon" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={endRef} />
    </div>
  );
}

export default ChatMessageList;
