import React from 'react';
import { X, CheckCircle2, Calendar, Phone, Mail, FileText, UserCheck, Clock, MapPin, AlertCircle } from 'lucide-react';
import { PatientData } from '../types';
import { PRACTICE_INFO } from '../data/practiceInfo';

interface PatientSummaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientData;
}

export const PatientSummaryDrawer: React.FC<PatientSummaryDrawerProps> = ({
  isOpen,
  onClose,
  patient,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-rose-300" />
              Appointment Request Summary
            </h2>
            <p className="text-xs text-rose-200 mt-0.5">Prime Vascular Care Assistant</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-gray-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 flex-1">
          {/* Status Note */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-950 mb-0.5">Request Pending Confirmation</p>
              <p className="text-amber-800">
                This is a request submitted through Emily. Our patient coordinator will reach out to confirm your date and time.
              </p>
            </div>
          </div>

          {/* Patient Details List */}
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200 pb-2">
                Patient Details
              </h3>

              <div className="flex justify-between items-center text-gray-800">
                <span className="text-gray-500 text-xs">Patient Type</span>
                <span className="font-semibold capitalize px-2 py-0.5 rounded bg-teal-100 text-teal-800 text-xs">
                  {patient.type ? `${patient.type} Patient` : 'Not Specified'}
                </span>
              </div>

              <div className="flex justify-between items-center text-gray-800">
                <span className="text-gray-500 text-xs flex items-center gap-1">
                  Full Name
                </span>
                <span className="font-medium text-gray-900">{patient.fullName || 'Pending'}</span>
              </div>

              <div className="flex justify-between items-center text-gray-800">
                <span className="text-gray-500 text-xs flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-teal-600" /> Phone
                </span>
                <span className="font-medium text-gray-900">{patient.phone || 'Pending'}</span>
              </div>

              {patient.location && (
                <div className="flex justify-between items-center text-gray-800">
                  <span className="text-gray-500 text-xs flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" /> Location (U.S.)
                  </span>
                  <span className="font-medium text-gray-900">{patient.location}</span>
                </div>
              )}

              <div className="flex justify-between items-center text-gray-800">
                <span className="text-gray-500 text-xs flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-teal-600" /> Email
                </span>
                <span className="font-medium text-gray-900">{patient.email || 'Pending'}</span>
              </div>

              <div className="flex justify-between items-center text-gray-800">
                <span className="text-gray-500 text-xs">SMS Consent</span>
                <span className={`text-xs font-medium flex items-center gap-1 ${patient.smsConsent ? 'text-emerald-700' : 'text-gray-400'}`}>
                  {patient.smsConsent ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Agreed
                    </>
                  ) : (
                    'Not Granted'
                  )}
                </span>
              </div>
            </div>

            {/* Appointment Request Info */}
            <div className="p-4 bg-teal-50/60 rounded-xl border border-teal-100 space-y-3">
              <h3 className="text-xs font-bold text-teal-800 uppercase tracking-wider border-b border-teal-200/80 pb-2">
                Appointment Details
              </h3>

              <div>
                <span className="text-xs text-teal-700 block mb-1">Reason for Visit</span>
                <p className="text-sm font-medium text-gray-900 bg-white p-2.5 rounded-lg border border-teal-100">
                  {patient.reason || 'None provided yet'}
                </p>
              </div>

              {patient.referralSource && (
                <div className="flex justify-between items-center text-gray-800">
                  <span className="text-gray-500 text-xs">How you found us</span>
                  <span className="font-medium text-teal-900 text-xs bg-white px-2 py-1 rounded border border-teal-100">
                    {patient.referralSource}
                  </span>
                </div>
              )}

              {(patient.requestedTiming || patient.requestedDateTime) && (
                <div>
                  <span className="text-xs text-teal-700 block mb-1">Requested Timing</span>
                  <div className="flex items-center gap-2 text-sm font-bold text-teal-950 bg-white p-2.5 rounded-lg border border-teal-200">
                    <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{patient.requestedDateTime || patient.requestedTiming}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Office Hours */}
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
              <h3 className="text-xs font-bold text-gray-600 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-teal-600" /> Practice Hours
              </h3>
              <p className="text-xs text-gray-700">Mon - Thu: {PRACTICE_INFO.hours.monThu}</p>
              <p className="text-xs text-gray-700">Friday: {PRACTICE_INFO.hours.friday}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-[#E13845] hover:bg-[#c92d39] text-white rounded-xl font-medium text-sm transition shadow-xs"
          >
            Close Summary
          </button>
        </div>
      </div>
    </div>
  );
};
