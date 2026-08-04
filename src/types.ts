export type PatientType = 'new' | 'existing' | null;

export type FlowStep =
  | 'START'
  | 'ASK_PATIENT_TYPE'
  // New Patient Flow Steps
  | 'NP_FULL_NAME'
  | 'NP_QUERY'
  | 'NP_PHONE'
  | 'NP_LOCATION'
  | 'NP_CONSENT'
  | 'NP_EMAIL'
  | 'NP_REASON'
  | 'NP_REFERRAL'
  | 'NP_TIMING'
  | 'NP_CONFIRMATION'
  | 'NP_ANYTHING_ELSE'
  | 'NP_FEEDBACK'
  | 'NP_END'
  // Existing Patient Flow Steps
  | 'EP_FULL_NAME'
  | 'EP_DOB'
  | 'EP_QUERY'
  | 'EP_PHONE'
  | 'EP_LOCATION'
  | 'EP_CONSENT'
  | 'EP_EMAIL'
  | 'EP_REASON'
  | 'EP_REFERRAL'
  | 'EP_TIMING_PROMPT'
  | 'EP_DATE_TIME'
  | 'EP_CONFIRMATION'
  | 'EP_ANYTHING_ELSE'
  | 'EP_UPDATE_INFO'
  | 'EP_END'
  // Free QA state
  | 'UNLIMITED_QUESTIONS';

export interface ChatMessageItem {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: Date;
  buttons?: { label: string; actionValue: string }[];
  isEmergencyAlert?: boolean;
}

export interface PatientData {
  type: PatientType;
  fullName: string;
  phone: string;
  dob?: string;
  location?: string;
  smsConsent: boolean;
  email: string;
  reason: string;
  symptoms?: string;
  patientType?: string;
  referralSource: string;
  requestedTiming: string;
  requestedDateTime: string;
  feedback: string;
  updatedInfo: string;
  submittedAt?: Date;
}

export interface AppointmentRequest {
  id: string;
  patient: PatientData;
  status: 'Pending Coordinator Review' | 'Confirmed' | 'Contacted';
  createdAt: Date;
}
