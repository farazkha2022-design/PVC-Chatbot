import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatMessage } from './components/ChatMessage';
import { ChatInput } from './components/ChatInput';
import { PatientSummaryDrawer } from './components/PatientSummaryDrawer';
import { PracticeInfoModal } from './components/PracticeInfoModal';
import { CoordinatorDashboard } from './components/CoordinatorDashboard';
import { EmbedCodeModal } from './components/EmbedCodeModal';
import { EmailSetupModal } from './components/EmailSetupModal';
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
  const [widgetPosition, setWidgetPosition] = useState<'bottom-left' | 'bottom-right'>('bottom-right');

  // Modals & Drawers
  const [isSummaryOpen, setIsSummaryOpen] = useState<boolean>(false);
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  const [isEmbedCodeOpen, setIsEmbedCodeOpen] = useState<boolean>(false);
  const [isEmailSetupOpen, setIsEmailSetupOpen] = useState<boolean>(false);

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
            text: "Hi! 👋\nWelcome to Prime Vascular Care.\nI'm here to help answer your questions and assist with appointments.",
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

    // Send appointment email via backend Express API endpoint directly to Gmail
    try {
      const res = await fetch('/api/send-appointment-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appointment: newReq,
          recipientEmail: 'primevascularsupport@gmail.com, seobee.pk@gmail.com, info@pvcdoc.com',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        console.log('Appointment notification email dispatched via Gmail SMTP:', data);
      } else {
        console.error('Failed to dispatch email via Gmail API:', await res.text());
      }
    } catch (err) {
      console.error('Backend email dispatch fetch error:', err);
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

    // Process State Machine: Patient Type -> Name -> Query / DOB -> Phone -> Confirmation
    switch (currentStep) {
      case 'ASK_PATIENT_TYPE': {
        if (actionValue === 'NEW') {
          setPatient((p) => ({ ...p, type: 'new' }));
          setCurrentStep('NP_FULL_NAME');
          await addBotMessages([
            {
              text: 'Thank you for choosing Prime Vascular Care. May I please have your full name?',
            },
          ]);
        } else if (actionValue === 'EXISTING') {
          setPatient((p) => ({ ...p, type: 'existing' }));
          setCurrentStep('EP_FULL_NAME');
          await addBotMessages([
            {
              text: 'Welcome back to Prime Vascular Care! May I please have your full name?',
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

      // --- NEW PATIENT FLOW ---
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
        setCurrentStep('NP_QUERY');
        await addBotMessages([
          {
            text: 'How can I help you today?',
          },
        ]);
        break;
      }

      case 'NP_QUERY': {
        const queryText = actionValue.trim();
        setPatient((p) => ({ ...p, reason: queryText, symptoms: queryText }));
        setCurrentStep('NP_PHONE');
        await addBotMessages([
          {
            text: 'Could you please share your best contact phone number starting with +1 (e.g., +15551234567) so our clinical specialist can get in touch with you?',
          },
        ]);
        break;
      }

      case 'NP_PHONE': {
        const rawPhone = actionValue.trim();
        const digits = rawPhone.replace(/\D/g, '');
        if (!rawPhone.startsWith('+1') || digits.length !== 11 || !digits.startsWith('1')) {
          await addBotMessages([
            {
              text: 'Please enter a valid phone number starting with +1 followed by exactly 10 digits (e.g., +15551234567 or +1 (555) 123-4567). Total length must be exactly 11 digits including +1.',
            },
          ]);
          break;
        }

        const areaCode = digits.slice(1, 4);
        const prefix = digits.slice(4, 7);
        const line = digits.slice(7, 11);
        const formattedPhone = `+1 (${areaCode}) ${prefix}-${line}`;

        setPatient((p) => ({ ...p, phone: formattedPhone }));
        setCurrentStep('NP_LOCATION');

        await addBotMessages([
          {
            text: 'Where are you located in the U.S.?',
          },
        ]);
        break;
      }

      case 'NP_LOCATION': {
        const location = actionValue.trim();
        if (location.length < 2) {
          await addBotMessages([
            {
              text: 'Please enter your location in the U.S. (e.g., City, State or Zip Code). This field is required.',
            },
          ]);
          break;
        }

        const updated = { ...patient, location };
        setPatient(updated);
        setCurrentStep('NP_CONFIRMATION');

        // Send email notification to all 3 coordinator emails & save request
        finalizeAppointmentRequest(updated);

        await addBotMessages([
          {
            text: `Thank you, ${updated.fullName || 'there'}. Your request has been sent directly to our patient coordinator or clinical specialist. A member of our team will get in touch with you as soon as possible.`,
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

      // --- EXISTING PATIENT FLOW ---
      case 'EP_FULL_NAME': {
        const name = actionValue.trim();
        const digits = name.replace(/\D/g, '');
        if (name.length < 2 || digits.length > 3) {
          await addBotMessages([
            {
              text: 'Please enter a valid full name using letters (e.g., Jane Smith).',
            },
          ]);
          break;
        }

        setPatient((p) => ({ ...p, fullName: name }));
        setCurrentStep('EP_DOB');
        await addBotMessages([
          {
            text: `Thank you, ${name}. To verify your patient record, could you please provide your Date of Birth (MM/DD/YYYY)?`,
          },
        ]);
        break;
      }

      case 'EP_DOB': {
        const dob = actionValue.trim();
        if (dob.length < 3) {
          await addBotMessages([
            {
              text: 'Please enter your Date of Birth (e.g., 05/12/1985 or MM/DD/YYYY).',
            },
          ]);
          break;
        }

        setPatient((p) => ({ ...p, dob }));
        setCurrentStep('EP_QUERY');
        await addBotMessages([
          {
            text: 'Thank you! How can our clinical team assist you today? Please describe your query, medical requirement, or symptom update.',
          },
        ]);
        break;
      }

      case 'EP_QUERY': {
        const queryText = actionValue.trim();
        setPatient((p) => ({ ...p, reason: queryText, symptoms: queryText }));
        setCurrentStep('EP_PHONE');
        await addBotMessages([
          {
            text: 'Thank you for providing those details. Could you please share your best contact phone number starting with +1 (e.g., +15551234567) so our clinical specialist team can reach out to you directly?',
          },
        ]);
        break;
      }

      case 'EP_PHONE': {
        const rawPhone = actionValue.trim();
        const digits = rawPhone.replace(/\D/g, '');
        if (!rawPhone.startsWith('+1') || digits.length !== 11 || !digits.startsWith('1')) {
          await addBotMessages([
            {
              text: 'Please enter a valid phone number starting with +1 followed by exactly 10 digits (e.g., +15551234567 or +1 (555) 123-4567). Total length must be exactly 11 digits including +1.',
            },
          ]);
          break;
        }

        const areaCode = digits.slice(1, 4);
        const prefix = digits.slice(4, 7);
        const line = digits.slice(7, 11);
        const formattedPhone = `+1 (${areaCode}) ${prefix}-${line}`;

        setPatient((p) => ({ ...p, phone: formattedPhone }));
        setCurrentStep('EP_LOCATION');

        await addBotMessages([
          {
            text: 'Where are you located in the U.S.?',
          },
        ]);
        break;
      }

      case 'EP_LOCATION': {
        const location = actionValue.trim();
        if (location.length < 2) {
          await addBotMessages([
            {
              text: 'Please enter your location in the U.S. (e.g., City, State or Zip Code). This field is required.',
            },
          ]);
          break;
        }

        const updated = { ...patient, location };
        setPatient(updated);
        setCurrentStep('EP_CONFIRMATION');

        // Send email notification to all 3 coordinator emails & save request
        finalizeAppointmentRequest(updated);

        await addBotMessages([
          {
            text: `Thank you, ${updated.fullName || 'there'}. Your request has been sent directly to our patient coordinator or clinical specialist. A member of our team will get in touch with you as soon as possible.`,
          },
          {
            text: '⚠️ Emergency Disclaimer: If you are experiencing a life-threatening medical emergency or severe symptoms, please dial 911 or visit the nearest emergency room immediately.',
            isEmergency: true,
          },
        ]);
        break;
      }

      case 'EP_CONFIRMATION': {
        if (actionValue === 'NO_THATS_ALL') {
          setCurrentStep('EP_END');
          await addBotMessages([
            {
              text: 'Thank you for reaching out to Prime Vascular Care. Have a wonderful day!',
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
          text: 'Prime Vascular Care is dedicated to providing specialized vascular surgical care. Is there anything else I can help you with today?',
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
      location: '',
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
            text: "Hi! 👋\nWelcome to Prime Vascular Care.\nI'm here to help answer your questions and assist with appointments.",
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
    <div className="h-full w-full bg-transparent flex flex-col font-sans text-gray-800 antialiased selection:bg-rose-200 relative overflow-hidden">
      {/* Floating Chatbot Launcher & Popup Window at Bottom Right */}
      <div className="flex-1 relative flex flex-col items-end justify-end p-0 bg-transparent">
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
          position={widgetPosition}
        />
      </div>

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

      {/* Web3Forms / Email Access Key Modal */}
      <EmailSetupModal
        isOpen={isEmailSetupOpen}
        onClose={() => setIsEmailSetupOpen(false)}
      />
    </div>
  );
}
