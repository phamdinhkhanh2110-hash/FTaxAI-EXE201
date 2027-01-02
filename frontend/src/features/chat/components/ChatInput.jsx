/**
 * ChatInput Component (View)
 * Quản lý ô nhập liệu câu hỏi, các nút thao tác đính kèm tệp, tra cứu văn bản,
 * ghi âm giọng nói và gửi tin nhắn.
 */

import React, { useRef, useEffect } from 'react';
import {
  Plus,
  FileSearch,
  Mic,
  ArrowUp,
  X,
  FileSpreadsheet,
  FileText,
  AlertTriangle,
  Check,
} from 'lucide-react';
import FEATURES from '../../../config/features';

export function ChatInput({
  inputText,
  onInputChange,
  onSendMessage,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  isVoiceActive,
  voiceSeconds,
  onStartVoice,
  onStopVoice,
  disclaimer,
  uploadError,
  disabled = false,
}) {
  const textareaRef = useRef(null);

  // Tự động điều chỉnh chiều cao của textarea theo nội dung
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        180
      )}px`;
    }
  }, [inputText]);

  // Xử lý sự kiện nhấn phím Enter (Enter: gửi, Shift+Enter: xuống dòng)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!disabled && (inputText.trim() || attachments.length > 0)) {
        onSendMessage();
      }
    }
  };

  const formatVoiceTime = (sec) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const hasContent = inputText.trim().length > 0 || attachments.length > 0;

  return (
    <div className="chat-input-wrapper">
      <div className="chat-input-card">
        {/* Khu vực tệp đính kèm */}
        {attachments && attachments.length > 0 && (
          <div className="input-attachments-bar">
            {attachments.map((att) => (
              <div key={att.id} className="input-attachment-tag">
                <FileSpreadsheet size={15} className="att-tag-icon excel" />
                <span className="att-tag-name truncate">{att.name}</span>
                {att.size && <span className="att-tag-size">· {att.size}</span>}
                <button
                  type="button"
                  className="att-tag-remove-btn"
                  onClick={() => onRemoveAttachment(att.id)}
                  title="Xóa tệp đính kèm"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Cảnh báo lỗi tải tệp nếu có */}
        {uploadError && (
          <div className="input-upload-error-tag">
            <AlertTriangle size={15} className="error-icon" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Chế độ Ghi âm giọng nói (Voice Waveform) */}
        {isVoiceActive ? (
          <div className="voice-recording-bar">
            <div className="voice-waves">
              <span className="wave-bar bar-1"></span>
              <span className="wave-bar bar-2"></span>
              <span className="wave-bar bar-3"></span>
              <span className="wave-bar bar-4"></span>
              <span className="wave-bar bar-5"></span>
              <span className="wave-bar bar-6"></span>
              <span className="wave-bar bar-7"></span>
              <span className="wave-bar bar-8"></span>
            </div>
            <span className="voice-timer">{formatVoiceTime(voiceSeconds)}</span>
            <div className="voice-actions">
              <button
                type="button"
                className="voice-cancel-btn"
                onClick={onStopVoice}
                title="Hủy ghi âm"
              >
                <X size={18} />
              </button>
              <button
                type="button"
                className="voice-confirm-btn"
                onClick={() => {
                  onStopVoice();
                  onSendMessage('Thuế thu nhập cho thuê nhà 10 triệu/tháng');
                }}
                title="Hoàn tất và gửi"
              >
                <Check size={18} />
              </button>
            </div>
          </div>
        ) : (
          /* Chế độ Soạn thảo Text thông thường */
          <div className="input-textarea-row">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Hỏi về thuế hộ kinh doanh, cá nhân kinh doanh..."
              value={inputText}
              maxLength={2000}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
          </div>
        )}

        {/* Thanh công cụ chân ô input */}
        {!isVoiceActive && (
          <div className="input-toolbar-row">
            <div className="toolbar-left-group">
              {/* Nút thêm tệp đính kèm */}
              {FEATURES.attachments && (
              <button
                type="button"
                className="toolbar-btn add-attachment-btn"
                onClick={onAddAttachment}
                title="Đính kèm tài liệu, bảng lương, hóa đơn"
              >
                <Plus size={18} />
              </button>
              )}

              {/* Nút Tra cứu văn bản */}
              {FEATURES.textLookupButton && (
              <button
                type="button"
                className="toolbar-btn text-lookup-btn"
                onClick={() => onInputChange(inputText + ' (Tra cứu văn bản pháp luật)')}
                title="Kích hoạt tra cứu văn bản"
              >
                <FileSearch size={16} />
                <span>Tra cứu văn bản</span>
              </button>
              )}
            </div>

            <div className="toolbar-right-group">
              {/* Nút Ghi âm giọng nói */}
              {FEATURES.voice && (
              <button
                type="button"
                className="toolbar-btn voice-btn"
                onClick={onStartVoice}
                title="Nhập câu hỏi bằng giọng nói"
              >
                <Mic size={18} />
              </button>
              )}

              {/* Nút Gửi */}
              <button
                type="button"
                className={`toolbar-btn send-btn ${hasContent && !disabled ? 'is-active' : ''}`}
                onClick={() => onSendMessage()}
                disabled={!hasContent || disabled}
                title="Gửi câu hỏi"
              >
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dòng hướng dẫn phím tắt & Miễn trừ trách nhiệm */}
      <div className="input-footer-info">
        <p className="disclaimer-text">{disclaimer}</p>
      </div>
    </div>
  );
}

export default ChatInput;
