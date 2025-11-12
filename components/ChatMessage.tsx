import React from 'react';
import { Message, ChatRole } from '../types';
import { BotIcon, UserIcon } from './Icons';

// Since we are using CDN, we have to access these on the window object
const ReactMarkdown = (window as any).ReactMarkdown;
const remarkGfm = (window as any).remarkGfm;

interface ChatMessageProps {
  message: Message;
  isLoading?: boolean;
  isOnline?: boolean;
}

const TypingIndicator: React.FC<{ isOnline?: boolean }> = ({ isOnline }) => {
    const color = isOnline ? 'bg-green-400' : 'bg-blue-400';
    return (
        <div className="flex items-center space-x-1">
            <span className={`w-2 h-2 ${color} rounded-full animate-bounce [animation-delay:-0.3s]`}></span>
            <span className={`w-2 h-2 ${color} rounded-full animate-bounce [animation-delay:-0.15s]`}></span>
            <span className={`w-2 h-2 ${color} rounded-full animate-bounce`}></span>
        </div>
    );
};


export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isLoading = false, isOnline = false }) => {
  const isBot = message.role === ChatRole.MODEL;

  const themeColor = isOnline ? 'green' : 'blue';

  const containerClasses = `flex items-start gap-4 ${isBot ? '' : 'flex-row-reverse'}`;
  const bubbleClasses = `max-w-2xl rounded-2xl px-5 py-3 shadow-md ${
    isBot
      ? 'bg-gray-700/50 rounded-tl-none text-gray-200'
      : `${isOnline ? 'bg-green-600/80' : 'bg-blue-600/80'} rounded-tr-none text-white`
  }`;

  const Avatar = isBot ? BotIcon : UserIcon;
  const avatarClasses = `w-8 h-8 rounded-full flex-shrink-0 mt-1 ${isBot ? `text-${themeColor}-400` : 'text-gray-300'}`;
  const proseClasses = `prose prose-invert prose-p:my-2 prose-headings:text-${themeColor}-300 prose-strong:text-white prose-a:text-${themeColor}-400 hover:prose-a:text-${themeColor}-300`;

  return (
    <div className={containerClasses}>
      <Avatar className={avatarClasses} />
      <div className={bubbleClasses}>
        {isLoading ? (
          <TypingIndicator isOnline={isOnline} />
        ) : (
          <div className={proseClasses}>
            {ReactMarkdown ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown> : <p>{message.content}</p>}
          </div>
        )}
      </div>
    </div>
  );
};