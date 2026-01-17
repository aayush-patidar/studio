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
  errors: number;
  avgLatency: number;
  phonemeScore: number;
  createdAt: Timestamp;
};

export type DyslexiaRiskReport = {
  id?: string;
  studentId: string;
  riskScore: number;
  confidence: number;
  indicators: string[];
  recommendation: string;
  createdAt: Timestamp;
  sessionId: string;
};
