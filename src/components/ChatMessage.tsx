import React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, User, Bot, CheckCircle2 } from 'lucide-react';
import { ChatMessageItem } from '../types';

interface ChatMessageProps {
  message: ChatMessageItem;
  onButtonClick?: (actionValue: string) => void;
  isLastBotMessage?: boolean;
  disabledButtons?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onButtonClick,
  isLastBotMessage = false,
  disabledButtons = false,
}) => {
  const isBot = message.sender === 'bot';

  // Format linebreaks cleanly
  const formattedTextLines = message.text.split('\n');

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}
    >
      {/* Avatar for Bot */}
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0B132B] to-[#1E6091] text-white flex items-center justify-center shrink-0 text-[10px] font-extrabold shadow-xs mt-1 ring-1 ring-rose-200">
          PVC
        </div>
      )}

      {/* Message Content Bubble */}
      <div className={`max-w-[85%] sm:max-w-[75%] ${isBot ? 'items-start text-left' : 'items-end text-right flex flex-col'}`}>
        <div
          className={`rounded-2xl px-4 py-3 shadow-xs text-sm leading-relaxed text-left ${
            message.isEmergencyAlert
              ? 'bg-red-50 border-2 border-red-300 text-red-950 font-medium'
              : isBot
              ? 'bg-white border border-gray-200 text-gray-800 rounded-tl-xs'
              : 'bg-[#0B132B] text-white rounded-tr-xs'
          }`}
        >
          {message.isEmergencyAlert && (
            <div className="flex items-center gap-2 text-red-700 font-bold mb-2 pb-1 border-b border-red-200 text-left">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>EMERGENCY NOTICE</span>
            </div>
          )}

          {formattedTextLines.map((line, idx) => (
            <p key={idx} className={`text-left leading-relaxed ${idx > 0 ? 'mt-1.5' : ''}`}>
              {line}
            </p>
          ))}

          <span
            className={`block text-[10px] mt-1.5 text-left ${
              isBot ? 'text-gray-400' : 'text-blue-200'
            }`}
          >
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Buttons Attached to Bot Message - Red Pills matching user's Image 2 */}
        {isBot && message.buttons && message.buttons.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 pl-1">
            {message.buttons.map((btn, index) => (
              <motion.button
                key={index}
                whileHover={{ scale: disabledButtons ? 1 : 1.02 }}
                whileTap={{ scale: disabledButtons ? 1 : 0.98 }}
                onClick={() => onButtonClick && !disabledButtons && onButtonClick(btn.actionValue)}
                disabled={disabledButtons}
                className={`px-5 py-2.5 text-sm font-semibold rounded-full transition shadow-xs flex items-center gap-1.5 ${
                  disabledButtons
                    ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                    : 'bg-[#E13845] text-white hover:bg-[#c92d39] cursor-pointer'
                }`}
              >
                <span>{btn.label}</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Avatar for User */}
      {!isBot && (
        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 text-xs font-semibold mt-1">
          <User className="w-4 h-4 text-slate-600" />
        </div>
      )}
    </motion.div>
  );
};
