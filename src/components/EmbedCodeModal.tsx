import React, { useState } from 'react';
import { X, Code, Copy, Check, ExternalLink, Globe, Layers, Sparkles, MessageSquare } from 'lucide-react';
import { PRACTICE_INFO } from '../data/practiceInfo';

interface EmbedCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  appUrl: string;
}

export const EmbedCodeModal: React.FC<EmbedCodeModalProps> = ({
  isOpen,
  onClose,
  appUrl,
}) => {
  const [activeTab, setActiveTab] = useState<'iframe' | 'script' | 'button' | 'wordpress'>('wordpress');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const currentAppUrl = appUrl && !appUrl.includes('ais-dev') && !appUrl.includes('localhost') 
    ? appUrl 
    : 'https://pvc-chatbot.vercel.app';

  const wordpressPluginCode = `<?php
/**
 * Plugin Name: Prime Vascular Care - PVC Chatbot
 * Plugin URI: https://primevascularcare.com
 * Description: Embeds PVC Chatbot widget on your WordPress site with custom admin leads dashboard.
 * Version: 1.0.0
 * Author: Prime Vascular Care AI Team
 */

if (!defined('ABSPATH')) exit; // Exit if accessed directly

// 1. Inject Floating Chatbot Widget in Footer
add_action('wp_footer', 'pvc_inject_chatbot_widget');
function pvc_inject_chatbot_widget() {
    ?>
    <!-- Prime Vascular Care Floating Widget -->
    <style>
      iframe#pvc-chat-iframe,
      iframe#pvc-chatbot-widget-iframe,
      iframe[src*="pvc-chatbot"] {
        height: 720px !important;
        width: 440px !important;
        max-height: calc(100vh - 20px) !important;
        max-width: calc(100vw - 20px) !important;
      }
    </style>
    <iframe
      src="${currentAppUrl}"
      id="pvc-chat-iframe"
      style="border: none !important; background: transparent !important; position: fixed !important; bottom: 10px !important; right: 10px !important; width: 440px !important; height: 720px !important; z-index: 999999 !important; max-width: calc(100vw - 20px) !important; max-height: calc(100vh - 20px) !important;"
      allow="microphone"
      allowtransparency="true"
      title="Prime Vascular Care Chatbot"
    ></iframe>
    <?php
}

// 2. Add WordPress Admin Dashboard Menu "PVC Chatbot Leads"
add_action('admin_menu', 'pvc_chatbot_admin_menu');
function pvc_chatbot_admin_menu() {
    add_menu_page(
        'PVC Chatbot Leads',
        'PVC Chatbot Leads',
        'manage_options',
        'pvc-chatbot-leads',
        'pvc_chatbot_leads_dashboard_page',
        'dashicons-format-chat',
        25
    );
}

// 3. Render Admin Dashboard Page in WordPress
function pvc_chatbot_leads_dashboard_page() {
    ?>
    <div class="wrap">
        <h1 style="color: #0B132B; display: flex; align-items: center; gap: 10px;">
            <span style="background: #E13845; color: white; padding: 4px 10px; border-radius: 6px; font-size: 14px;">PVC</span>
            Prime Vascular Care Admin Dashboard
        </h1>
        <p>Manage patient appointment requests and inquiries received through PVC Assistant.</p>
        
        <div style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); margin-top: 15px;">
            <h2 style="margin-top: 0;">Live Chatbot Management</h2>
            <p>You can view and manage live lead requests directly inside the integrated cloud portal:</p>
            <a href="${currentAppUrl}" target="_blank" class="button button-primary" style="background: #E13845; border-color: #E13845; font-weight: bold; padding: 6px 16px;">
                Open Full Coordinator Dashboard
            </a>
        </div>
    </div>
    <?php
}
`;

  const iframeCode = `<!-- Prime Vascular Care - PVC Chatbot Widget (Floating Bottom Right) -->
<style>
  iframe#pvc-chatbot-widget-iframe,
  iframe#pvc-chat-iframe,
  iframe[src*="pvc-chatbot"] {
    height: 720px !important;
    width: 440px !important;
    max-height: calc(100vh - 20px) !important;
    max-width: calc(100vw - 20px) !important;
  }
</style>
<iframe
  src="${currentAppUrl}"
  id="pvc-chatbot-widget-iframe"
  width="440"
  height="720"
  style="border: none !important; background: transparent !important; position: fixed !important; bottom: 10px !important; right: 10px !important; width: 440px !important; height: 720px !important; z-index: 999999 !important; max-width: calc(100vw - 20px) !important; max-height: calc(100vh - 20px) !important;"
  allow="microphone"
  allowtransparency="true"
  title="Prime Vascular Care Assistant"
></iframe>`;

  const scriptCode = `<!-- Prime Vascular Care Floating Widget Integration -->
<script>
  (function() {
    var iframe = document.createElement('iframe');
    iframe.src = '${currentAppUrl}';
    iframe.id = 'pvc-chatbot-widget';
    iframe.allowTransparency = "true";
    iframe.style.cssText = 'border:none !important; background:transparent !important; position:fixed !important; bottom:10px !important; right:10px !important; width:440px !important; height:720px !important; z-index:999999 !important; max-width: calc(100vw - 20px) !important; max-height: calc(100vh - 20px) !important;';
    document.body.appendChild(iframe);
  })();
</script>`;

  const buttonCode = `<!-- Custom Button to Open Chatbot Popup -->
<button 
  onclick="window.open('${currentAppUrl}', 'PVC_Chatbot', 'width=450,height=680,scrollbars=yes,resizable=yes')"
  style="background-color: #E13845; color: white; padding: 12px 24px; border-radius: 8px; border: none; font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; font-family: sans-serif; box-shadow: 0 4px 12px rgba(225,56,69,0.3);"
>
  💬 Chat with PVC Assistant (Prime Vascular Care)
</button>`;

  const getActiveCode = () => {
    switch (activeTab) {
      case 'wordpress':
        return wordpressPluginCode;
      case 'iframe':
        return iframeCode;
      case 'script':
        return scriptCode;
      case 'button':
        return buttonCode;
      default:
        return wordpressPluginCode;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col border border-gray-100">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-6 flex items-center justify-between sticky top-0 z-10 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#E13845] rounded-xl text-white shadow-xs">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Website Integration Code</h2>
              <p className="text-xs text-rose-200">
                Embed Prime Vascular Care Chatbot on your Website
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-gray-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Info Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
            <Globe className="w-5 h-5 text-[#E13845] shrink-0 mt-0.5" />
            <div className="text-xs text-slate-700">
              <p className="font-bold text-slate-900 mb-0.5">Ready for WordPress, HTML, Wix, or Custom Websites</p>
              <p className="leading-relaxed">
                Copy any of the code snippets below and paste it into your website's HTML before the closing <code className="bg-slate-200 px-1 py-0.5 rounded text-[#E13845] font-mono">&lt;/body&gt;</code> tag to display Assistant Emily as a live floating chatbot widget!
              </p>
            </div>
          </div>

          {/* Code Type Tabs */}
          <div className="flex border-b border-gray-200 text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => setActiveTab('wordpress')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition shrink-0 ${
                activeTab === 'wordpress'
                  ? 'border-[#E13845] text-[#E13845] font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Globe className="w-4 h-4 text-[#E13845]" />
              <span>WordPress Plugin (PHP Code)</span>
            </button>
            <button
              onClick={() => setActiveTab('iframe')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition shrink-0 ${
                activeTab === 'iframe'
                  ? 'border-[#E13845] text-[#E13845] font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>HTML iFrame Widget</span>
            </button>
            <button
              onClick={() => setActiveTab('script')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition shrink-0 ${
                activeTab === 'script'
                  ? 'border-[#E13845] text-[#E13845] font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Code className="w-4 h-4" />
              <span>JS Script Injector</span>
            </button>
            <button
              onClick={() => setActiveTab('button')}
              className={`pb-3 px-4 flex items-center gap-2 border-b-2 transition shrink-0 ${
                activeTab === 'button'
                  ? 'border-[#E13845] text-[#E13845] font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Custom Popup Button</span>
            </button>
          </div>

          {activeTab === 'wordpress' && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 space-y-1">
              <p className="font-bold text-amber-950">How to install on WordPress:</p>
              <ol className="list-decimal pl-4 space-y-0.5 text-[11px]">
                <li>Copy the PHP code below.</li>
                <li>In your WordPress hosting or File Manager, create a new file named <code className="bg-amber-200/60 px-1 rounded font-mono">prime-vascular-chatbot.php</code> inside <code className="bg-amber-200/60 px-1 rounded font-mono">wp-content/plugins/</code> directory (or use a Plugin like <strong>Header and Footer Scripts</strong> or <strong>Code Snippets</strong>).</li>
                <li>Paste the code and save.</li>
                <li>Go to <strong>WordPress Admin &gt; Plugins</strong> and click <strong>Activate</strong>!</li>
                <li>You will get the chatbot floating widget on all pages + a custom <strong>"PVC Chatbot Leads"</strong> admin menu dashboard!</li>
              </ol>
            </div>
          )}

          {/* Code Snippet Box */}
          <div className="relative group">
            <div className="bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800 shadow-inner max-h-60">
              <pre className="whitespace-pre-wrap break-all">{getActiveCode()}</pre>
            </div>

            <button
              onClick={handleCopy}
              className={`absolute top-3 right-3 px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 shadow-md ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#E13845] text-white hover:bg-[#c92d39]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>

          {/* Features Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-100 text-xs">
              <span className="font-bold text-rose-950 block mb-1">⚡ Instant Load</span>
              <p className="text-gray-600 text-[11px]">No external database or setup needed. Connects directly to coordinator inbox.</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-900 block mb-1">📱 Fully Responsive</span>
              <p className="text-gray-600 text-[11px]">Adapts seamlessly to desktop screens, iPads, and mobile browsers.</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <span className="font-bold text-slate-900 block mb-1">🔒 Safe & Encrypted</span>
              <p className="text-gray-600 text-[11px]">HIPAA emergency notices & secure coordinator notification routing.</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <a
            href={currentAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#E13845] hover:underline font-semibold flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Chatbot in New Window</span>
          </a>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#0B132B] hover:bg-slate-800 text-white rounded-xl font-medium text-xs transition"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};
