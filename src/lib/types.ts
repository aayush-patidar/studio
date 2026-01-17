import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'Teacher' | 'Child';

export type UserProfile = {
  uid: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  age?: number;
  language?: string;
};

export type Student = UserProfile & {
  role: 'Child';
  report?: DyslexiaRiskReport;
};

export type Session = {
  id?: string;
  uid: string;
  attempts: number;
  errors: number;
  avgLatency: number;
  phonemeScore: number;
  eyeFocusScore: number;
  createdAt: Timestamp;
};

export type DyslexiaRiskReport = {
  id?: string;
  uid: string;
  sessionId: string;
  riskScore: number;
  riskLevel: 'High' | 'Medium' | 'Low';
  confidence: string;
  indicators: string[];
  recommendation: string;
  createdAt: Timestamp;
};
