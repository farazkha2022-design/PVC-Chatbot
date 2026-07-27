import React, { useState, useEffect } from 'react';
import { X, Key, Mail, CheckCircle2, Send, ExternalLink, Sparkles } from 'lucide-react';

interface EmailSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmailSetupModal: React.FC<EmailSetupModalProps> = ({ isOpen, onClose }) => {
  const [web3Key, setWeb3Key] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Fetch current config
      fetch('/api/smtp-config')
        .then((res) => res.json())
        .then((data) => {
          if (data.hasWeb3Key) {
            setIsSaved(true);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveKey = async () => {
    if (!web3Key.trim() && !appPassword.trim()) {
      alert('Please paste your Web3Forms Access Key or Gmail App Password!');
      return;
    }

    try {
      const res = await fetch('/api/smtp-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: 'primevascularsupport@gmail.com',
          web3Key: web3Key.trim(),
          pass: appPassword.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setIsSaved(true);
        setTestResult('✅ Email key saved successfully!');
      }
    } catch (err: any) {
      alert('Error saving key: ' + err.message);
    }
  };

  const handleSendTestEmail = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/send-appointment-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointment: {
            id: 'TEST-' + Math.floor(1000 + Math.random() * 9000),
            patient: {
              fullName: 'Web3Forms Test Lead',
              phone: '571-631-7488',
              email: 'primevascularsupport@gmail.com',
              patientType: 'Test Submission',
              symptoms: 'Testing Web3Forms Instant Delivery Integration',
            },
          },
          recipientEmail: 'primevascularsupport@gmail.com, farazkha.2022@gmail.com',
        }),
      });
      const data = await res.json();
      setIsTesting(false);
      if (data.emailSent) {
        setTestResult(`🎉 SUCCESS! Test email delivered via ${data.dispatchMethod.toUpperCase()}! Check your inbox or spam folder now.`);
      } else {
        setTestResult(`⚠️ Email status: ${data.message || 'Check key and try again'}`);
      }
    } catch (err: any) {
      setIsTesting(false);
      setTestResult('❌ Test failed: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-rose-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0B132B] to-[#1E6091] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-500/20 rounded-xl border border-rose-400/30">
              <Key className="w-5 h-5 text-rose-300" />
            </div>
            <div>
              <h2 className="font-bold text-base">Paste Web3Forms Access Key</h2>
              <p className="text-xs text-rose-200">Connect instant email submissions to your inbox</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg text-gray-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Target Emails Banner */}
          <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex items-center gap-2.5 text-xs text-slate-700">
            <Mail className="w-4 h-4 text-[#E13845] shrink-0" />
            <div>
              <strong>Target Receiver Emails:</strong>
              <div className="text-[11px] text-gray-600">primevascularsupport@gmail.com, farazkha.2022@gmail.com</div>
            </div>
          </div>

          {/* Web3Forms Input */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-800 flex items-center justify-between">
              <span>Paste Web3Forms Access Key:</span>
              <a
                href="https://web3forms.com"
                target="_blank"
                rel="noreferrer"
                className="text-[#E13845] hover:underline flex items-center gap-1 text-[11px]"
              >
                web3forms.com <ExternalLink className="w-3 h-3" />
              </a>
            </label>
            <div className="relative">
              <input
                type="text"
                value={web3Key}
                onChange={(e) => setWeb3Key(e.target.value)}
                placeholder="Paste Access Key (e.g. xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)"
                className="w-full border-2 border-rose-200 focus:border-[#E13845] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition font-mono bg-rose-50/30"
              />
            </div>
          </div>

          {/* Save & Test Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              onClick={handleSaveKey}
              className="flex-1 bg-[#0B132B] hover:bg-slate-800 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Save Access Key</span>
            </button>

            <button
              onClick={handleSendTestEmail}
              disabled={isTesting}
              className="flex-1 bg-[#E13845] hover:bg-rose-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              {isTesting ? (
                <Sparkles className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{isTesting ? 'Sending...' : '🚀 Test Send Email Now'}</span>
            </button>
          </div>

          {/* Test Result Message */}
          {testResult && (
            <div className={`p-3 rounded-xl text-xs font-semibold ${
              testResult.includes('SUCCESS') || testResult.includes('saved')
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}>
              {testResult}
            </div>
          )}

          {/* Instructions */}
          <div className="bg-slate-900 text-white p-4 rounded-xl space-y-2 text-xs">
            <p className="font-bold text-rose-300">💡 How Web3Forms Works:</p>
            <ol className="list-decimal list-inside space-y-1 text-[11px] text-gray-300 leading-relaxed">
              <li>Copy the <strong>Access Key</strong> from your Web3Forms dashboard.</li>
              <li>Paste it in the field above and click <strong>"Save Access Key"</strong>.</li>
              <li>Click <strong>"🚀 Test Send Email Now"</strong> to verify live delivery!</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};
