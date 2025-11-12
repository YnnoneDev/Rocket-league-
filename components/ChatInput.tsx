import React, { useState } from 'react';
import { SendIcon } from './Icons';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  isOnline: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, isOnline }) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const placeholderText = isOnline
    ? "Enter online command, e.g., matchmake('doubles')"
    : "Enter offline command, e.g., runDiagnostics()";

  const themeColor = isOnline ? 'green' : 'blue';
  const focusBorderClass = `focus-within:border-${themeColor}-500`;
  const buttonBgClass = `bg-${themeColor}-500`;
  const buttonHoverBgClass = `hover:bg-${themeColor}-400`;
  const focusRingClass = `focus:ring-${themeColor}-400`;

  return (
    <div className={`flex items-center space-x-3 bg-gray-700/50 rounded-xl p-2 border border-gray-600 ${focusBorderClass} transition-colors`}>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholderText}
        className="flex-1 bg-transparent focus:outline-none resize-none placeholder-gray-400 px-2"
        rows={1}
        disabled={isLoading}
      />
      <button
        onClick={handleSend}
        disabled={isLoading || !input.trim()}
        className={`${buttonBgClass} ${buttonHoverBgClass} text-white rounded-lg p-2 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 ${focusRingClass} focus:ring-offset-2 focus:ring-offset-gray-800`}
      >
        <SendIcon className="w-5 h-5" />
      </button>
    </div>
  );
};