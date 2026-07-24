import React from 'react';
import { X, Clock, MapPin, Phone, Shield, Heart, HelpCircle, AlertTriangle } from 'lucide-react';
import { PRACTICE_INFO } from '../data/practiceInfo';
import { PrimeLogo } from './PrimeLogo';

interface PracticeInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PracticeInfoModal: React.FC<PracticeInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-[#0B132B] text-white p-6 flex items-center justify-between sticky top-0 z-10 border-b border-gray-800">
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-xl">
              <PrimeLogo size="sm" />
            </div>
            <div>
              <h2 className="text-lg font-bold">{PRACTICE_INFO.name}</h2>
              <p className="text-xs text-rose-200 mt-0.5">{PRACTICE_INFO.tagline}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 text-gray-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Emergency Notice */}
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-900 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-[#E13845] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-rose-950 mb-0.5">Emergency Care Notice</p>
              <p className="text-rose-800">
                If you are experiencing severe vascular pain, bleeding, or a medical emergency, please call <strong>911</strong> immediately.
              </p>
            </div>
          </div>

          {/* Practice Hours & Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#E13845]" /> Office Hours
              </h3>
              <p className="text-xs text-gray-700">
                <strong>Monday - Thursday:</strong> {PRACTICE_INFO.hours.monThu}
              </p>
              <p className="text-xs text-gray-700">
                <strong>Friday:</strong> {PRACTICE_INFO.hours.friday}
              </p>
              <p className="text-xs text-gray-500">
                <strong>Saturday - Sunday:</strong> Closed
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#E13845]" /> Location & Phone
              </h3>
              <p className="text-xs text-gray-700">{PRACTICE_INFO.address}</p>
              <p className="text-xs text-rose-700 font-bold flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> Phone: {PRACTICE_INFO.phone}
              </p>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-[#E13845]" /> Specialized Vascular Services
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PRACTICE_INFO.services.map((svc, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-semibold text-xs text-slate-900 mb-1">{svc.title}</p>
                  <p className="text-[11px] text-gray-600 leading-tight">{svc.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div>
            <h3 className="font-bold text-gray-900 text-sm mb-3 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#E13845]" /> Frequently Asked Questions
            </h3>
            <div className="space-y-2.5">
              {PRACTICE_INFO.faq.map((item, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-lg text-xs">
                  <p className="font-semibold text-gray-900 mb-1">Q: {item.question}</p>
                  <p className="text-gray-600">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#E13845] hover:bg-[#c92d39] text-white rounded-xl font-medium text-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
