import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { PatientSummaryDrawer } from './components/PatientSummaryDrawer';
import { PracticeInfoModal } from './components/PracticeInfoModal';
import { CoordinatorDashboard } from './components/CoordinatorDashboard';
import { EmbedCodeModal } from './components/EmbedCodeModal';
import { FloatingWidgetLauncher } from './components/FloatingWidgetLauncher';
import {
  ChatMessageItem,
  PatientData,
  FlowStep,
  AppointmentRequest,
} from './types';
import { isCrisisMention, CRISIS_RESPONSE } from './utils/crisisCheck';

export default function App() {
  // Patient state
  const [patient, setPatient] = useState<PatientData>({
    type: null,
    fullName: '',
    phone: '',
    smsConsent: false,
    email: '',
    reason: '',
    referralSource: '',
    requestedTiming: '',
    requestedDateTime: '',
    feedback: '',
    updatedInfo: '',
  });

  // Flow State
  const [currentStep, setCurrentStep] = useState<FlowStep>('START');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Layout View Mode (Full Screen vs Floating Widget)
  const [isWidgetMode, setIsWidgetMode] = useState<boolean>(true);

  // Modals & Drawers
  const [isSummaryOpen, setIsSummaryOpen] = useState<boolean>(false);
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [isEmbedCodeOpen, setIsEmbedCodeOpen] = useState<boolean>(false);

  // Appointment Requests stored for Coordinator View (persisted in localStorage)
  const [requests, setRequests] = useState<AppointmentRequest[]>(() => {
    try {
      const saved = localStorage.getItem('pvc_patient_requests');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => ({ ...item, createdAt: new Date(item.createdAt) }));
      }
      return [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('pvc_patient_requests', JSON.stringify(requests));
    } catch (e) {
      console.error(e);
    }
  }, [requests]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sound chime helper
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {
      // AudioContext safe catch
    }
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Helper to add bot message with typing delay
  const addBotMessages = async (
    items: { text: string; buttons?: { label: string; actionValue: string }[]; isEmergency?: boolean }[],
    delayMs = 600
  ) => {
    for (let i = 0; i < items.length; i++) {
      setIsTyping(true);
      await new Promise((res) => setTimeout(res, delayMs));
      setIsTyping(false);

      const newMsg: ChatMessageItem = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        sender: 'bot',
        text: items[i].text,
        timestamp: new Date(),
        buttons: items[i].buttons,
        isEmergencyAlert: items[i].isEmergency,
      };

      setMessages((prev) => [...prev, newMsg]);
      playChime();
    }
  };

  // Start initial conversation on mount
  useEffect(() => {
    if (currentStep === 'START') {
      setCurrentStep('ASK_PATIENT_TYPE');
      addBotMessages(
        [
          {
            text: "Hi! 👋\nI am your PVC Virtual Assistant at Prime Vascular Care.",
          },
          {
            text: "Are you a New or Existing Patient?",
            buttons: [
              { label: 'New Patient', actionValue: 'NEW' },
              { label: 'Existing Patient', actionValue: 'EXISTING' },
              { label: 'Ask a Question', actionValue: 'ASK_QUESTION' },
            ],
          },
        ],
        400
      );
    }
  }, []);

  // Save request to coordinator list and send email dispatch to connected coordinator email
  const finalizeAppointmentRequest = async (updatedPatient: PatientData) => {
    const newReq: AppointmentRequest = {
      id: `REQ-${Date.now().toString().slice(-6)}`,
      patient: updatedPatient,
      status: 'Pending Coordinator Review',
      createdAt: new Date(),
    };
    setRequests((prev) => [newReq, ...prev]);

    try {
      await fetch('/api/send-appointment-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointment: newReq,
          recipientEmail: 'info@pvcdoc.com',
        }),
      });
    } catch (err) {
      console.error('Email dispatch notification error:', err);
    }
  };

  // Handle user selecting an action button or typing text
  const handleUserAction = async (actionValue: string, isFromButton = true) => {
    // 1. Emergency Crisis Check on input
    if (isCrisisMention(actionValue)) {
      const userMsg: ChatMessageItem = {
        id: `msg-user-${Date.now()}`,
        sender: 'user',
        text: actionValue,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);

      await addBotMessages([
        {
          text: CRISIS_RESPONSE,
          isEmergency: true,
        },
      ]);
      return;
    }

    // Record user message in chat
    const userMsg: ChatMessageItem = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: actionValue,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Check if user is asking a general question mid-flow
    const isQuestion =
      !isFromButton &&
      (actionValue.endsWith('?') ||
        /^(what|where|when|how|why|can|do|is|are|could|who|price|cost|insurance|location|hour|doctor|therapist|service)/i.test(
          actionValue.trim()
        ));

    if (isQuestion) {
      await handleGeneralQuestion(actionValue);
      return;
    }

    // Process State Machine: Patient Type -> Name -> Phone -> Email -> English Confirmation & Reach-out Notice
    switch (currentStep) {
      case 'ASK_PATIENT_TYPE': {
        if (actionValue === 'NEW') {
          setPatient((p) => ({ ...p, type: 'new' }));
          setCurrentStep('NP_FULL_NAME');
          await addBotMessages([
            {
              text: 'Thank you for choosing Prime Vascular Care. May I have your full name?',
            },
          ]);
        } else if (actionValue === 'EXISTING') {
          setPatient((p) => ({ ...p, type: 'existing' }));
          setCurrentStep('NP_FULL_NAME');
          await addBotMessages([
            {
              text: "Thank you for letting me know you're an existing patient. May I have your full name?",
            },
          ]);
        } else if (actionValue === 'ASK_QUESTION') {
          setCurrentStep('UNLIMITED_QUESTIONS');
          await addBotMessages([
            {
              text: 'I would be happy to answer any questions you have about Prime Vascular Care! What would you like to know?',
            },
          ]);
        }
        break;
      }

      case 'NP_FULL_NAME': {
        const name = actionValue.trim();
        const digits = name.replace(/\D/g, '');
        if (name.length < 2 || digits.length > 3) {
          await addBotMessages([
            {
              text: 'Please enter a valid full name using letters (e.g., John Smith).',
            },
          ]);
          break;
        }

        setPatient((p) => ({ ...p, fullName: name }));
        setCurrentStep('NP_PHONE');
        await addBotMessages([
          {
            text: `Thank you, ${name}. What is your phone number?`,
          },
        ]);
        break;
      }

      case 'NP_PHONE': {
        const phone = actionValue.trim();
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
          await addBotMessages([
            {
              text: 'Please enter a valid phone number with digits (e.g., 571-631-7488 or 10 digits) so our coordinator can reach you.',
            },
          ]);
          break;
        }

        setPatient((p) => ({ ...p, phone }));
        setCurrentStep('NP_EMAIL');
        await addBotMessages([
          {
            text: 'Thank you! What is your email address?',
          },
        ]);
        break;
      }

      case 'NP_EMAIL': {
        const email = actionValue.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          await addBotMessages([
            {
              text: 'Please enter a valid email address (e.g., patient@example.com).',
            },
          ]);
          break;
        }

        const updated = { ...patient, email };
        setPatient(updated);
        setCurrentStep('NP_CONFIRMATION');

        // Send email dispatch & save to coordinator database
        finalizeAppointmentRequest(updated);

        await addBotMessages([
          {
            text: `Thank you, ${updated.fullName || 'there'}! Your information has been saved successfully.`,
          },
          {
            text: `✅ Your information has been registered with our care team.\n\n📞 Our patient coordinator team at Prime Vascular Care will reach out directly to your phone number (${updated.phone}) shortly!`,
          },
          {
            text: 'Is there anything else I can assist you with today?',
            buttons: [
              { label: 'Ask a Question', actionValue: 'ASK_QUESTION' },
              { label: "No, That's All", actionValue: 'NO_THATS_ALL' },
            ],
          },
        ]);
        break;
      }

      case 'NP_CONFIRMATION': {
        if (actionValue === 'NO_THATS_ALL') {
          setCurrentStep('NP_END');
          await addBotMessages([
            {
              text: 'Thank you for contacting Prime Vascular Care. Have a wonderful day!',
            },
          ]);
        } else if (actionValue === 'ASK_QUESTION') {
          setCurrentStep('UNLIMITED_QUESTIONS');
          await addBotMessages([
            {
              text: 'Feel free to ask me any questions about Prime Vascular Care! How can I help you?',
            },
          ]);
        }
        break;
      }

      case 'UNLIMITED_QUESTIONS': {
        await handleGeneralQuestion(actionValue);
        break;
      }

      default:
        break;
    }
  };

  // Answer user question mid-flow or in free QA mode
  const handleGeneralQuestion = async (questionText: string) => {
    setIsTyping(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: questionText,
          patientName: patient.fullName,
          previousWorkflowStep: currentStep,
        }),
      });

      const data = await res.json();
      setIsTyping(false);

      if (data.isEmergency) {
        await addBotMessages([{ text: data.reply, isEmergency: true }]);
        return;
      }

      // Add Gemini answer message
      await addBotMessages([{ text: data.reply }]);

      // Prompt to continue or check if anything else
      await addBotMessages([
        {
          text: 'Is there anything else I can help you with?',
          buttons:
            currentStep === 'ASK_PATIENT_TYPE'
              ? [
                  { label: 'New Patient', actionValue: 'NEW' },
                  { label: 'Existing Patient', actionValue: 'EXISTING' },
                ]
              : [
                  { label: "No, That's All", actionValue: 'NO_THATS_ALL' },
                  { label: 'Ask Another Question', actionValue: 'ASK_QUESTION' },
                ],
        },
      ]);
    } catch (err) {
      setIsTyping(false);
      await addBotMessages([
        {
          text: 'Simply Psychology is dedicated to offering warm, compassionate therapy sessions. Is there anything else I can help you with today?',
        },
      ]);
    }
  };

  // Reset conversation to initial state
  const handleReset = () => {
    setPatient({
      type: null,
      fullName: '',
      phone: '',
      smsConsent: false,
      email: '',
      reason: '',
      referralSource: '',
      requestedTiming: '',
      requestedDateTime: '',
      feedback: '',
      updatedInfo: '',
    });
    setMessages([]);
    setCurrentStep('START');
    setTimeout(() => {
      setCurrentStep('ASK_PATIENT_TYPE');
      addBotMessages(
        [
          {
            text: "Hi! 👋\nI am your PVC Virtual Assistant at Prime Vascular Care.",
          },
          {
            text: "Are you a New or Existing Patient?",
            buttons: [
              { label: 'New Patient', actionValue: 'NEW' },
              { label: 'Existing Patient', actionValue: 'EXISTING' },
              { label: 'Ask a Question', actionValue: 'ASK_QUESTION' },
            ],
          },
        ],
        300
      );
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-gray-800 antialiased selection:bg-rose-200 relative">
      {/* Top Navigation Header */}
      <Header
        onOpenSummary={() => setIsSummaryOpen(true)}
        onOpenInfo={() => setIsInfoOpen(true)}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        onOpenEmbedCode={() => setIsEmbedCodeOpen(true)}
        isWidgetMode={isWidgetMode}
        onToggleWidgetMode={() => setIsWidgetMode(!isWidgetMode)}
        requestCount={requests.length}
      />

      {isWidgetMode ? (
        /* Practice Website Mockup Backdrop with Floating Chatbot Widget on bottom right */
        <div className="flex-1 bg-slate-100 flex flex-col items-center justify-center p-6 text-center space-y-6 relative overflow-hidden">
          {/* Mock Hero Section */}
          <div className="max-w-3xl mx-auto space-y-4 py-8">
            <div className="inline-flex items-center gap-2 bg-rose-50 text-[#E13845] border border-rose-200 px-4 py-1.5 rounded-full text-xs font-bold shadow-xs">
              <span>PRIME VASCULAR CARE • CLINICAL EXCELLENCE</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Advanced Vascular & Endovascular Surgery
            </h1>

            <p className="text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
              Specialized care for varicose veins, peripheral artery disease (PAD), venous insufficiency, and dialysis access. Use the floating <strong>PVC Assistant</strong> chatbot widget at the bottom right!
            </p>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setIsEmbedCodeOpen(true)}
                className="px-5 py-2.5 bg-[#E13845] hover:bg-[#c92d39] text-white font-bold text-xs rounded-xl transition shadow-md flex items-center gap-2"
              >
                <span>Get Website Embed Code & WordPress Plugin</span>
              </button>

              <button
                onClick={() => setIsWidgetMode(false)}
                className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition shadow-xs"
              >
                <span>Center Standalone Chatbot View</span>
              </button>
            </div>
          </div>

          {/* Single Floating Widget Launcher Window on bottom right */}
          <FloatingWidgetLauncher
            messages={messages}
            isTyping={isTyping}
            soundEnabled={soundEnabled}
            onSendMessage={(txt) => handleUserAction(txt, false)}
            onReset={handleReset}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            onAskQuestionClick={() => handleUserAction('Ask a Question', true)}
            onButtonClick={(val) => handleUserAction(val, true)}
            onOpenEmbedModal={() => setIsEmbedCodeOpen(true)}
            chatEndRef={chatEndRef}
          />
        </div>
      ) : (
        /* Full Page Standalone Chat Interface (No duplicate widget on side) */
        <>
          <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-between">
            {/* Chat History */}
            <div className="flex-1 space-y-4 pb-6">
              {messages.map((msg, idx) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  onButtonClick={(val) => handleUserAction(val, true)}
                  isLastBotMessage={idx === messages.length - 1}
                  disabledButtons={idx !== messages.length - 1}
                />
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex items-center gap-2 text-[#E13845] text-xs font-medium bg-white border border-rose-100 px-3.5 py-2.5 rounded-2xl w-fit shadow-xs animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-[#E13845] animate-bounce"></div>
                  <div className="w-2 h-2 rounded-full bg-[#E13845] animate-bounce delay-100"></div>
                  <div className="w-2 h-2 rounded-full bg-[#E13845] animate-bounce delay-200"></div>
                  <span className="ml-1 text-gray-500">PVC Assistant is typing...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </main>

          {/* Bottom Sticky Input Bar */}
          <ChatInput
            onSendMessage={(txt) => handleUserAction(txt, false)}
            onReset={handleReset}
            isTyping={isTyping}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled(!soundEnabled)}
            onAskQuestionClick={() => {
              handleUserAction('Ask a Question', true);
            }}
          />
        </>
      )}

      {/* Slide-over Patient Intake Summary */}
      <PatientSummaryDrawer
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        patient={patient}
      />

      {/* Practice Hours & Info Modal */}
      <PracticeInfoModal
        isOpen={isInfoOpen}
        onClose={() => setIsInfoOpen(false)}
      />

      {/* Patient Coordinator Dashboard */}
      <CoordinatorDashboard
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
        requests={requests}
        onClearRequests={() => setRequests([])}
      />

      {/* Website Integration & Embed Code Modal */}
      <EmbedCodeModal
        isOpen={isEmbedCodeOpen}
        onClose={() => setIsEmbedCodeOpen(false)}
        appUrl={window.location.origin}
      />
    </div>
  );
}
