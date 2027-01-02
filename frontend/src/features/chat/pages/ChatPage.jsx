/**
 * Entry point Page của tính năng Chat
 * Kết nối Controller với View Layout theo mô hình MVC
 */

import React from 'react';
import useChatController from '../controllers/useChatController';
import ChatLayout from '../components/ChatLayout';
import '../styles/chat.css';

export function ChatPage() {
  const controller = useChatController();

  return <ChatLayout controller={controller} />;
}

export default ChatPage;
