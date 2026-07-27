import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, HelpCircle } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onReset: () => void;
  isTyping: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAskQuestionClick: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onReset,
  isTyping,
  soundEnabled,
  onToggleSound,
  onAskQuestionClick,
}) => {
  const [inputText, setInputText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus the input whenever bot finishes typing or when widget opens
  useEffect(() => {
    if (!isTyping) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isTyping]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isTyping) return;
    const msg = inputText.trim();
    setInputText('');
    onSendMessage(msg);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 p-3 sm:p-4 sticky bottom-0 z-10">
      <div className="max-w-4xl mx-auto">
        {/* Quick Helper Pill Row */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <button
              type="button"
              onClick={() => {
                onAskQuestionClick();
                setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className="shrink-0 px-3 py-1 rounded-full bg-rose-50 text-[#E13845] font-medium border border-rose-200 hover:bg-rose-100 transition flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3 h-3 text-[#E13845]" />
              <span>Ask PVC Assistant a Question</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onReset();
                setTimeout(() => inputRef.current?.focus(), 50);
              }}
              className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 text-xs transition flex items-center gap-1 cursor-pointer"
              title="Restart Conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Start Over</span>
            </button>
          </div>
        </div>

        {/* Form Input */}
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <textarea
            ref={inputRef}
            autoFocus
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your response or ask PVC Assistant..."
            rows={1}
            disabled={isTyping}
            className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#E13845]/40 focus:border-[#E13845] text-sm text-gray-800 placeholder-gray-400 resize-none transition"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className={`absolute right-2.5 p-2 rounded-lg text-white transition flex items-center justify-center ${
              !inputText.trim() || isTyping
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-[#E13845] hover:bg-[#c92d39] cursor-pointer'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

