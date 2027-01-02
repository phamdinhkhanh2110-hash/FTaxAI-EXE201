/**
 * Sidebar Component (View) cho tính năng Chat
 * Hiển thị thanh điều hướng, lịch sử chat mẫu, công cụ thuế, dự án và thông tin cá nhân.
 * Dữ liệu động được truyền qua props và render bằng .map().
 */

import React from 'react';
import {
  SquarePen,
  Search,
  BookOpen,
  LayoutGrid,
  Calculator,
  FileCheck2,
  FolderPlus,
  Folder,
  MessageSquare,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  X,
  Trash2,
} from 'lucide-react';
import FEATURES from '../../../config/features';
import logo from '../../../assets/logoData.js';

// Map icon name thành Lucide icon component
const ICON_MAP = {
  SquarePen,
  Search,
  BookOpen,
  LayoutGrid,
  Calculator,
  FileCheck2,
  FolderPlus,
  Folder,
  MessageSquare,
};

export function ChatSidebar({
  currentUser,
  sidebarNav,
  historyGroups,
  activeChatId,
  collapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onSelectChat,
  onDeleteChat,
  onNewChat,
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleDarkMode,
}) {
  const renderIcon = (iconName, className = 'sidebar-icon') => {
    const IconComponent = ICON_MAP[iconName] || MessageSquare;
    return <IconComponent className={className} size={18} />;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="chat-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`chat-sidebar ${collapsed ? 'is-collapsed' : ''} ${
          isMobileOpen ? 'is-mobile-open' : ''
        }`}
      >
        {/* Top Header Sidebar */}
        <div className="sidebar-header">
          {!collapsed && (
            <div className="sidebar-brand">
              <img src={logo} alt="FTaxAI" className="brand-logo-img" />
              <span className="brand-title">FTaxAI</span>
            </div>
          )}

          <div className="sidebar-header-actions">
            {/* Desktop Collapse Toggle Button */}
            <button
              type="button"
              className="sidebar-icon-btn collapse-toggle-btn"
              onClick={onToggleCollapse}
              title={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
              aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>

            {/* Mobile Close Button */}
            {isMobileOpen && (
              <button
                type="button"
                className="sidebar-icon-btn mobile-close-btn"
                onClick={onCloseMobile}
                aria-label="Đóng thanh bên"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Nút Cuộc trò chuyện mới */}
        <div className="sidebar-new-chat-wrap">
          <button
            type="button"
            className="sidebar-new-chat-btn"
            onClick={onNewChat}
            title="Cuộc trò chuyện mới"
          >
            <SquarePen size={18} />
            {!collapsed && <span>Cuộc trò chuyện mới</span>}
          </button>
        </div>

        {/* Ô Tìm kiếm (chỉ hiện khi mở rộng) */}
        {!collapsed && (
          <div className="sidebar-search-box">
            <Search size={16} className="search-box-icon" />
            <input
              type="text"
              placeholder="Tìm kiếm cuộc trò chuyện..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-box-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => onSearchChange('')}
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* Nội dung cuộn của Sidebar */}
        <div className="sidebar-scroll-content">
          {/* Menu chính */}
          {FEATURES.library && (
          <div className="sidebar-section">
            <ul className="sidebar-menu-list">
              {sidebarNav?.mainActions?.slice(2).map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href || '#'}
                    className="sidebar-menu-link"
                    title={item.label}
                  >
                    {renderIcon(item.icon)}
                    {!collapsed && <span>{item.label}</span>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          )}

          {/* Công cụ ghim */}
          {FEATURES.pinnedTools && (
          <div className="sidebar-section">
            {!collapsed && <div className="sidebar-section-title">Công cụ</div>}
            <ul className="sidebar-menu-list">
              {sidebarNav?.pinnedTools?.map((tool) => (
                <li key={tool.id}>
                  <button
                    type="button"
                    className="sidebar-menu-link"
                    title={tool.label}
                  >
                    {renderIcon(tool.icon)}
                    {!collapsed && <span>{tool.label}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          )}

          {/* Danh mục Dự án */}
          {FEATURES.projects && (
          <div className="sidebar-section">
            {!collapsed && (
              <div className="sidebar-section-header">
                <span className="sidebar-section-title">Dự án</span>
                <button
                  type="button"
                  className="sidebar-mini-action-btn"
                  title="Dự án mới"
                >
                  <FolderPlus size={15} />
                </button>
              </div>
            )}
            <ul className="sidebar-menu-list">
              {sidebarNav?.projects?.map((proj) => (
                <li key={proj.id}>
                  <button
                    type="button"
                    className="sidebar-menu-link"
                    title={proj.name}
                  >
                    <Folder size={17} className="sidebar-icon" />
                    {!collapsed && <span className="truncate">{proj.name}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          )}

          {/* Lịch sử trò chuyện theo nhóm thời gian */}
          <div className="sidebar-section history-section">
            {historyGroups?.length === 0 ? (
              !collapsed && (
                <div className="sidebar-empty-state">
                  <p className="empty-title">Chưa có cuộc trò chuyện nào</p>
                  <p className="empty-desc">
                    Các cuộc trò chuyện của bạn sẽ xuất hiện tại đây.
                  </p>
                </div>
              )
            ) : (
              historyGroups?.map((group) => (
                <div key={group.groupTitle} className="history-group">
                  {!collapsed && (
                    <div className="history-group-title">{group.groupTitle}</div>
                  )}
                  <ul className="sidebar-menu-list">
                    {group.items?.map((item) => (
                      <li key={item.id} className="history-item-row">
                        <button
                          type="button"
                          className={`sidebar-menu-link history-item ${
                            activeChatId === item.id ? 'is-active' : ''
                          }`}
                          onClick={() => onSelectChat(item.id)}
                          title={item.title}
                        >
                          <MessageSquare size={16} className="sidebar-icon" />
                          {!collapsed && (
                            <span className="truncate">{item.title}</span>
                          )}
                        </button>
                        {!collapsed && onDeleteChat && (
                          <button
                            type="button"
                            className="history-delete-btn"
                            onClick={() => onDeleteChat(item.id)}
                            title="Xóa cuộc trò chuyện"
                            aria-label="Xóa cuộc trò chuyện"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Sidebar: Banner & User Profile */}
        <div className="sidebar-footer">
          {/* Banner Nâng cấp (chỉ hiển thị khi mở rộng) */}
          {FEATURES.upgrade && !collapsed && (
            <div className="sidebar-upgrade-banner">
              <div className="banner-icon-wrap">
                <Sparkles size={16} />
              </div>
              <div className="banner-text-wrap">
                <span className="banner-title">Nâng cấp gói</span>
                <span className="banner-desc">Tra cứu không giới hạn</span>
              </div>
            </div>
          )}

          {/* User Profile Card */}
          <div className="sidebar-user-card">
            <div className="user-avatar" title={currentUser?.name}>
              {currentUser?.initials || 'U'}
            </div>

            {!collapsed && (
              <div className="user-info truncate">
                <span className="user-name truncate">{currentUser?.name}</span>
                <span className="user-plan">{currentUser?.plan}</span>
              </div>
            )}

            {!collapsed && (
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={onToggleDarkMode}
                title={darkMode ? 'Giao diện sáng' : 'Giao diện tối'}
                aria-label="Chuyển đổi giao diện sáng/tối"
              >
                {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default ChatSidebar;
