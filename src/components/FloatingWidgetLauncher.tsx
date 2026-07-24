import React, { useState } from 'react';
import { MessageSquare, X, Minus, Maximize2, Minimize2, ShieldCheck, Phone, Code, Sparkles } from 'lucide-react';
import { PrimeLogo } from './PrimeLogo';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ChatMessageItem } from '../types';

interface FloatingWidgetLauncherProps {
  messages: ChatMessageItem[];
  isTyping: boolean;
  soundEnabled: boolean;
  onSendMessage: (text: string) => void;
  onReset: () => void;
  onToggleSound: () => void;
  onAskQuestionClick: () => void;
  onButtonClick: (value: string) => void;
  onOpenEmbedModal: () => void;
  chatEndRef: React.RefObject<HTMLDivElement | null>;
}

export const FloatingWidgetLauncher: React.FC<FloatingWidgetLauncherProps> = ({
  messages,
  isTyping,
  soundEnabled,
  onSendMessage,
  onReset,
  onToggleSound,
  onAskQuestionClick,
  onButtonClick,
  onOpenEmbedModal,
  chatEndRef,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Floating Chat Widget Window */}
      {isOpen && (
        <div
          className={`bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden transition-all duration-300 mb-3 ${
            isExpanded
              ? 'w-[92vw] sm:w-[540px] h-[85vh] max-h-[750px]'
              : 'w-[90vw] sm:w-[410px] h-[80vh] max-h-[640px]'
          }`}
        >
          {/* Widget Header Bar */}
          <div className="bg-[#0B132B] text-white p-3.5 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0B132B] to-[#1E6091] flex items-center justify-center text-white font-extrabold text-[10px] ring-2 ring-rose-400">
                  PVC
                </div>
                <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 border border-white rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <h3 className="text-xs font-bold leading-tight">Prime Vascular Care</h3>
                  <ShieldCheck className="w-3 h-3 text-blue-400" />
                </div>
                <p className="text-[10px] text-rose-200 font-medium">PVC Assistant • Online</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={onOpenEmbedModal}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-slate-800 rounded-lg transition text-[11px] flex items-center gap-1 font-mono"
                title="Get website code snippet"
              >
                <Code className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Code</span>
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
                title={isExpanded ? 'Restore window size' : 'Expand window'}
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-[#E13845] rounded-lg transition"
                title="Close chat widget"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sub Header Notice */}
          <div className="bg-[#E13845] text-white px-3 py-1 text-[11px] font-medium flex items-center justify-between shrink-0">
            <span>Ask PVC Assistant anything or Request Appointment</span>
            <span className="bg-white/20 text-white text-[9px] px-1.5 py-0.5 rounded uppercase font-bold">Live AI</span>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 p-3 sm:p-4 overflow-y-auto space-y-3.5 bg-slate-50/50">
            {messages.map((msg, idx) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onButtonClick={(val) => onButtonClick(val)}
                isLastBotMessage={idx === messages.length - 1}
                disabledButtons={idx !== messages.length - 1}
              />
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 text-[#E13845] text-xs font-medium bg-white border border-rose-100 px-3 py-2 rounded-2xl w-fit shadow-xs animate-pulse">
                <div className="w-1.5 h-1.5 rounded-full bg-[#E13845] animate-bounce"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#E13845] animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-[#E13845] animate-bounce delay-200"></div>
                <span className="text-gray-500 text-[11px]">PVC Assistant is typing...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Bottom Chat Input */}
          <div className="shrink-0">
            <ChatInput
              onSendMessage={onSendMessage}
              onReset={onReset}
              isTyping={isTyping}
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
              onAskQuestionClick={onAskQuestionClick}
            />
          </div>
        </div>
      )}

      {/* Floating Button / Bubble Launcher */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative bg-[#0B132B] hover:bg-[#121c3b] text-white p-3.5 sm:p-4 rounded-full shadow-2xl border-2 border-[#E13845] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-3 cursor-pointer"
        title="Open Prime Vascular Care Chatbot"
      >
        <div className="relative">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E13845] flex items-center justify-center text-white font-black text-xs shadow-inner">
            PVC
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full animate-ping"></span>
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>

        <div className="text-left hidden sm:block pr-1">
          <p className="text-xs font-extrabold text-white leading-tight flex items-center gap-1">
            <span>Chat with PVC Assistant</span>
            <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
          </p>
          <p className="text-[10px] text-rose-200">Prime Vascular Care</p>
        </div>

        <div className="bg-[#E13845] text-white p-1.5 rounded-full text-xs">
          {isOpen ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        </div>
      </button>
    </div>
  );
};
