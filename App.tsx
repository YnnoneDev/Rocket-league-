import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Chat } from '@google/genai';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { createGameBotChat } from './services/geminiService';
import { Message, ChatRole } from './types';
import { BotIcon, WifiIcon, WifiOffIcon } from './components/Icons';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: ChatRole.MODEL,
      content: "Autonomous Tactical Droid online. Systems nominal. Currently OFFLINE. Use the toggle to establish a network connection.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  
  useEffect(() => {
    chatRef.current = createGameBotChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);
  
  const handleToggleConnection = useCallback(() => {
    setIsOnline(prev => {
        const newOnlineState = !prev;
        const statusMessage: Message = {
            role: ChatRole.MODEL,
            content: newOnlineState
                ? "Connection established. Network protocols engaged. Online commands enabled."
                : "Connection terminated. Operating on local protocols. Offline mode activated.",
        };
        setMessages(prevMessages => [...prevMessages, statusMessage]);
        return newOnlineState;
    });
  }, []);

  const handleSendMessage = useCallback(async (userInput: string) => {
    if (!userInput.trim() || !chatRef.current) return;

    setIsLoading(true);
    const userMessage: Message = { role: ChatRole.USER, content: userInput };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    const context = isOnline ? '[MODE: ONLINE]' : '[MODE: OFFLINE]';
    const messageWithContext = `${context} ${userInput}`;

    try {
      const stream = await chatRef.current.sendMessageStream({ message: messageWithContext });
      
      let botResponse = '';
      setMessages((prev) => [...prev, { role: ChatRole.MODEL, content: '' }]);

      for await (const chunk of stream) {
        const chunkText = chunk.text;
        botResponse += chunkText;
        setMessages((prev) => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1].content = botResponse;
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Gemini API error:", error);
      const errorMessage: Message = {
        role: ChatRole.MODEL,
        content: "Critical system error. A connection fault has occurred. Please reboot and try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isOnline]);

  const themeColor = isOnline ? 'green' : 'blue';
  const themeClasses = {
    border: `border-${themeColor}-500/30`,
    text: `text-${themeColor}-400`,
    ring: `focus:ring-${themeColor}-400`,
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 font-sans">
      <header className={`bg-gray-800/50 backdrop-blur-sm border-b ${themeClasses.border} p-4 shadow-lg z-10`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <BotIcon className={`w-8 h-8 ${themeClasses.text}`} />
                <h1 className={`text-2xl font-bold font-orbitron ${themeClasses.text} tracking-wider`}>
                    AUTONOMOUS TACTICAL DROID
                </h1>
            </div>
            <button
                onClick={handleToggleConnection}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isOnline ? 'bg-green-500/20 text-green-300 hover:bg-green-500/30' : 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                }`}
            >
                {isOnline ? <WifiIcon className="w-5 h-5"/> : <WifiOffIcon className="w-5 h-5"/>}
                <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} isOnline={isOnline} />
          ))}
          {isLoading && <ChatMessage message={{role: ChatRole.MODEL, content: "..."}} isLoading={true} isOnline={isOnline} />}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className={`bg-gray-800/50 backdrop-blur-sm p-4 border-t ${themeClasses.border}`}>
        <div className="max-w-4xl mx-auto">
          <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} isOnline={isOnline} />
        </div>
      </footer>
    </div>
  );
};

export default App;