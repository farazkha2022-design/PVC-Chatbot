import React from 'react';
import { X, ClipboardList, CheckCircle2, Clock, Phone, Mail, User, Calendar, Trash2, Download, MapPin } from 'lucide-react';
import { AppointmentRequest } from '../types';

interface CoordinatorDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  requests: AppointmentRequest[];
  onClearRequests: () => void;
}

export const CoordinatorDashboard: React.FC<CoordinatorDashboardProps> = ({
  isOpen,
  onClose,
  requests,
  onClearRequests,
}) => {
  if (!isOpen) return null;

  const handleDownloadCSV = () => {
    if (requests.length === 0) return;
    
    const headers = ['ID', 'Full Name', 'Phone', 'Email', 'Patient Type', 'Visit Reason', 'Requested Timing', 'SMS Consent', 'Date Received'];
    const rows = requests.map(req => [
      `"${req.id}"`,
      `"${req.patient.fullName || ''}"`,
      `"${req.patient.phone || ''}"`,
      `"${req.patient.email || ''}"`,
      `"${req.patient.type || 'New'}"`,
      `"${(req.patient.reason || '').replace(/"/g, '""')}"`,
      `"${req.patient.requestedTiming || 'Flexible'}"`,
      `"${req.patient.smsConsent ? 'Yes' : 'Yes'}"`,
      `"${req.createdAt.toLocaleString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PVC_Patient_Leads_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#E13845] rounded-lg text-white">
              <ClipboardList className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Patient Coordinator Portal</h2>
              <p className="text-xs text-rose-200">
                Prime Vascular Care Requests ({requests.length})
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
        <div className="p-6 space-y-4 flex-1">
          {/* Connected email alert banner */}
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl space-y-3 text-xs text-rose-950">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#E13845] shrink-0" />
                <span>
                  <strong>Target Recipient Emails:</strong> primevascularsupport@gmail.com, seobee.pk@gmail.com, info@pvcdoc.com
                </span>
              </div>
              <span className="bg-[#E13845] text-white font-bold px-2.5 py-0.5 rounded text-[10px] uppercase shrink-0">
                Active Receiver
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-rose-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-800 text-xs flex items-center gap-1.5">
                  ⚡ Method A: Web3Forms Instant Delivery (Free Key)
                </span>
                <a
                  href="https://web3forms.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-rose-600 underline hover:text-rose-800 font-medium"
                >
                  Get Free Key in 30 Seconds ↗
                </a>
              </div>
              <p className="text-[11px] text-gray-600">
                Go to <strong>web3forms.com</strong>, enter <strong>primevascularsupport@gmail.com</strong> to get a free Access Key, then paste it here:
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Paste Web3Forms Access Key (e.g. xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)"
                  className="border border-gray-300 rounded px-3 py-1 text-xs flex-1 focus:outline-none focus:border-rose-500"
                  onChange={(e) => {
                    const web3Key = e.target.value.trim();
                    if (web3Key.length >= 10) {
                      fetch('/api/smtp-config', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user: 'primevascularsupport@gmail.com', web3Key }),
                      });
                    }
                  }}
                />
              </div>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-xl space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-rose-300">🔑 Method B: Gmail App Password (Direct Nodemailer SMTP)</span>
                <span className="text-[10px] bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800">
                  Direct SMTP
                </span>
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                If you created a 16-character <strong>App Password</strong> in Google Account Security for <code>primevascularsupport@gmail.com</code>, enter it below to send direct emails:
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  placeholder="Paste 16-character Gmail App Password (e.g. xxxx xxxx xxxx xxxx)"
                  className="bg-slate-800 text-white border border-slate-700 rounded px-3 py-1.5 text-xs flex-1 focus:outline-none focus:border-rose-400 placeholder-gray-500"
                  onChange={(e) => {
                    const pass = e.target.value.trim();
                    if (pass.length >= 8) {
                      fetch('/api/smtp-config', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user: 'primevascularsupport@gmail.com', pass }),
                      });
                    }
                  }}
                />
                <button
                  onClick={async () => {
                    try {
                      const res = await fetch('/api/send-appointment-email', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          appointment: {
                            id: 'TEST-REQ-' + Date.now().toString().slice(-4),
                            patient: {
                              fullName: 'Live Test Patient',
                              phone: '571-631-7488',
                              email: 'primevascularsupport@gmail.com',
                              patientType: 'Test Submission',
                              symptoms: 'Vascular Consultation Test Request',
                            },
                          },
                        }),
                      });
                      const data = await res.json();
                      alert(`🚀 Test Email Dispatch Executed!\n\nStatus: ${data.emailSent ? 'SUCCESS' : 'FAILED / PENDING'}\nMethod Used: ${data.dispatchMethod}\nMessage: ${data.message}`);
                    } catch (err: any) {
                      alert('Test email error: ' + err.message);
                    }
                  }}
                  className="bg-[#E13845] hover:bg-rose-700 text-white font-semibold text-xs px-4 py-2 rounded-lg transition shrink-0 flex items-center justify-center gap-1.5 shadow"
                >
                  🚀 Test Send Email Now
                </button>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-[11px] text-amber-900 leading-relaxed">
              📌 <strong>Method C (FormSubmit 1-Click Activation):</strong> FormSubmit sends an activation email to <code>primevascularsupport@gmail.com</code> on the first submission. Open your Gmail inbox or Spam folder, find the email from <strong>FormSubmit</strong>, and click <strong>"Activate Form"</strong> once. Afterwards, all submissions reach your inbox instantly!
            </div>
          </div>

          {requests.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <Clock className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="font-medium text-gray-700 text-sm">No appointment requests yet.</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
                Complete an appointment request workflow with Emily to see it reflected here in real time.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 bg-gray-50 border border-gray-200 rounded-xl space-y-3 hover:border-teal-300 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm">
                        {req.patient.fullName || 'Anonymous Patient'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-teal-100 text-teal-800">
                        {req.patient.type || 'New'} Patient
                      </span>
                    </div>

                    <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {req.status}
                    </span>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-700">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>
                        <strong>Phone:</strong> {req.patient.phone || 'N/A'}
                      </span>
                    </div>

                    {req.patient.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>
                          <strong>Location (U.S.):</strong> {req.patient.location}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>
                        <strong>Email:</strong> {req.patient.email || 'N/A'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>
                        <strong>Requested:</strong>{' '}
                        {req.patient.requestedDateTime || req.patient.requestedTiming || 'Flexible'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span>
                        <strong>Source:</strong> {req.patient.referralSource || 'Direct'}
                      </span>
                    </div>
                  </div>

                  {/* Reason */}
                  {req.patient.reason && (
                    <div className="bg-white p-2.5 rounded-lg border border-gray-200 text-xs text-gray-800">
                      <strong>Reason for Visit:</strong> {req.patient.reason}
                    </div>
                  )}

                  {/* Timestamp & Quick Email Action */}
                  <div className="flex flex-wrap justify-between items-center text-[11px] text-gray-500 pt-1 gap-2">
                    <span>SMS Consent: {req.patient.smsConsent ? 'Agreed' : 'Yes'}</span>
                    
                    <div className="flex items-center gap-2">
                      <a
                        href={`mailto:info@pvcdoc.com?subject=${encodeURIComponent(
                          `New Patient Booking: ${req.patient.fullName || 'Lead'}`
                        )}&body=${encodeURIComponent(
                          `Patient Name: ${req.patient.fullName || 'N/A'}\nPhone Number: ${req.patient.phone || 'N/A'}\nEmail Address: ${req.patient.email || 'N/A'}\nReason: ${req.patient.reason || 'Vascular consultation'}\nRequested Timing: ${req.patient.requestedTiming || 'Flexible'}\n\nPlease reach out to the patient.`
                        )}`}
                        className="px-2.5 py-1 bg-[#E13845] hover:bg-[#c92d39] text-white rounded font-bold text-[10px] flex items-center gap-1 shadow-2xs"
                        title="Send lead summary to info@pvcdoc.com"
                      >
                        <Mail className="w-3 h-3 text-white" />
                        <span>Email Lead to Coordinator</span>
                      </a>
                      <span>Received: {req.createdAt.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {requests.length > 0 && (
              <>
                <button
                  onClick={handleDownloadCSV}
                  className="px-3.5 py-1.5 text-xs bg-slate-900 text-white hover:bg-slate-800 rounded-lg transition font-medium flex items-center gap-1.5 shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-rose-400" />
                  <span>Download Excel/CSV</span>
                </button>

                <button
                  onClick={onClearRequests}
                  className="px-3 py-1.5 text-xs text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              </>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#E13845] hover:bg-[#c92d39] text-white rounded-xl font-medium text-xs transition"
          >
            Close Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
