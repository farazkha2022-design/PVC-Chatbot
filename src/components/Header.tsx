import React from 'react';
import { HeartPulse, Clock, ShieldCheck, ClipboardList, Info, Code, MessageSquare, Key } from 'lucide-react';
import { PrimeLogo } from './PrimeLogo';

interface HeaderProps {
  onOpenSummary: () => void;
  onOpenInfo: () => void;
  onOpenDashboard: () => void;
  onOpenEmbedCode: () => void;
  onOpenEmailSetup: () => void;
  isWidgetMode: boolean;
  onToggleWidgetMode: () => void;
  widgetPosition: 'bottom-left' | 'bottom-right';
  onTogglePosition: () => void;
  requestCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSummary,
  onOpenInfo,
  onOpenDashboard,
  onOpenEmbedCode,
  onOpenEmailSetup,
  isWidgetMode,
  onToggleWidgetMode,
  widgetPosition,
  onTogglePosition,
  requestCount,
}) => {
  return (
    <header className="bg-white border-b border-gray-200 shadow-xs sticky top-0 z-20">
      {/* Top Banner - Simple Clean Crimson Red Bar */}
      <div className="bg-[#E13845] text-white px-4 py-1.5 text-xs font-semibold tracking-wide text-center">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <span className="hidden sm:inline">PRIME VASCULAR CARE • VIRTUAL ASSISTANT</span>
          <span className="sm:hidden font-bold">PRIME VASCULAR CARE</span>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenEmailSetup}
              className="bg-amber-400 hover:bg-amber-300 text-slate-900 px-2.5 py-0.5 rounded text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
              title="Paste Web3Forms Access Key for instant email delivery"
            >
              <Key className="w-3 h-3 text-slate-900" />
              <span>🔑 Paste Email Key</span>
            </button>

            <button
              onClick={onToggleWidgetMode}
              className="bg-white/20 hover:bg-white/30 text-white px-2.5 py-0.5 rounded text-[11px] transition flex items-center gap-1 font-medium"
              title="Switch between Floating Widget and Centered view"
            >
              <MessageSquare className="w-3 h-3" />
              <span>{isWidgetMode ? 'Centered View' : 'Floating Widget View'}</span>
            </button>

            {isWidgetMode && (
              <button
                onClick={onTogglePosition}
                className="bg-white/20 hover:bg-white/30 text-white px-2 py-0.5 rounded text-[11px] transition font-medium"
                title="Toggle position between Left and Right"
              >
                <span>Position: {widgetPosition === 'bottom-left' ? '👈 Left' : '👉 Right'}</span>
              </button>
            )}

            <button
              onClick={onOpenEmbedCode}
              className="bg-white text-[#E13845] hover:bg-rose-50 px-2.5 py-0.5 rounded text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
              title="Get HTML/Script code for your website"
            >
              <Code className="w-3 h-3 text-[#E13845]" />
              <span>Website Embed Code</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Bar - Prime Vascular Care Logo & Navigation */}
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Practice Logo & Name */}
        <div className="flex items-center gap-3 sm:gap-4">
          <PrimeLogo size="md" />

          {/* Assistant & Practice Info */}
          <div className="flex items-center gap-2.5 pl-3 sm:pl-4 border-l border-gray-200">
            <div className="relative shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-[#0B132B] to-[#1E6091] flex items-center justify-center text-white font-extrabold text-[11px] sm:text-xs tracking-tight shadow-xs ring-2 ring-rose-100">
                PVC
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <h1 className="text-xs sm:text-sm font-extrabold text-gray-900 leading-tight">
                  Prime Vascular Care
                </h1>
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              </div>
              <div className="text-[11px] font-semibold text-[#E13845] flex items-center gap-1">
                <span>PVC Virtual Assistant</span>
              </div>
              <p className="text-[10px] text-gray-500 hidden md:flex items-center gap-1 mt-0.5">
                <Clock className="w-2.5 h-2.5 text-[#E13845]" /> Mon-Thu 9a-5p | Fri 9a-1p
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenEmailSetup}
            className="p-2 bg-amber-100 text-slate-900 hover:bg-amber-200 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border border-amber-300"
            title="Paste Web3Forms Access Key"
          >
            <Key className="w-4 h-4 text-amber-700" />
            <span className="hidden sm:inline">Email Key</span>
          </button>

          <button
            onClick={onOpenEmbedCode}
            className="p-2 bg-rose-50 text-[#E13845] hover:bg-rose-100 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border border-rose-200"
            title="Get Website Embed Code"
          >
            <Code className="w-4 h-4 text-[#E13845]" />
            <span className="hidden sm:inline">Website Code</span>
          </button>

          <button
            onClick={onOpenInfo}
            className="p-2 text-gray-700 hover:text-[#E13845] hover:bg-rose-50 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border border-gray-200"
            title="Practice Info & Services"
          >
            <Info className="w-4 h-4 text-[#E13845]" />
            <span className="hidden lg:inline">Practice Info</span>
          </button>

          <button
            onClick={onOpenSummary}
            className="p-2 text-gray-700 hover:text-[#0B132B] hover:bg-slate-100 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border border-gray-200 bg-slate-50"
            title="View Request Details"
          >
            <HeartPulse className="w-4 h-4 text-blue-600" />
            <span className="hidden lg:inline">My Details</span>
          </button>

          <button
            onClick={onOpenDashboard}
            className="relative p-2 bg-[#E13845] hover:bg-[#c92d39] text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
            title="Coordinator Review Panel"
          >
            <ClipboardList className="w-4 h-4" />
            <span className="hidden md:inline">Requests ({requestCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};
