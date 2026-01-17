import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  Timestamp,
} from 'firebase/firestore';
import type { Student, UserProfile, DyslexiaRiskReport } from '@/lib/types';

const MOCK_STUDENTS: Student[] = [
  {
    uid: 'mock-student-1',
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    role: 'Child',
    age: 8,
    language: 'Hindi',
    report: {
      studentId: 'mock-student-1',
      riskScore: 85,
      confidence: 92,
      indicators: ['Difficulty with phonological awareness', 'Slow reading speed'],
      recommendation: 'Intensive phonics-based intervention is recommended.',
      createdAt: Timestamp.now(),
      sessionId: 'mock-session-1'
    },
  },
  {
    uid: 'mock-student-2',
    name: 'Priya Patel',
    email: 'priya@example.com',
    role: 'Child',
    age: 7,
    language: 'Gujarati',
    report: {
      studentId: 'mock-student-2',
      riskScore: 45,
      confidence: 88,
      indicators: ['Occasional letter reversals'],
      recommendation: 'Monitor progress and provide targeted support for letter recognition.',
      createdAt: Timestamp.now(),
      sessionId: 'mock-session-2'
    },
  },
   {
    uid: 'mock-student-3',
    name: 'Rohan Mehta',
    email: 'rohan@example.com',
    role: 'Child',
    age: 9,
    language: 'Marathi',
    report: {
      studentId: 'mock-student-3',
      riskScore: 20,
      confidence: 95,
      indicators: ['Age-appropriate reading skills'],
      recommendation: 'Continue with standard curriculum. No immediate concerns.',
      createdAt: Timestamp.now(),
      sessionId: 'mock-session-3'
    },
  },
];

export async function getStudentsWithReports(): Promise<Student[]> {
  try {
    const q = query(collection(db, 'users'), where('role', '==', 'Child'));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return MOCK_STUDENTS;
    }

    const students = await Promise.all(
      querySnapshot.docs.map(async (userDoc) => {
        const studentData = userDoc.data() as UserProfile;
        const reportDocRef = doc(db, 'reports', studentData.uid);
        const reportDoc = await getDoc(reportDocRef);

        const student: Student = {
          ...studentData,
          role: 'Child',
          age: studentData.age || 7, // mock age
          language: studentData.language || 'Hindi', // mock language
        };

        if (reportDoc.exists()) {
          student.report = reportDoc.data() as DyslexiaRiskReport;
        }

        return student;
      })
    );
    return students;
  } catch (error) {
    console.error("Error fetching students with reports: ", error);
    // Return mock data on error for demo purposes
    return MOCK_STUDENTS;
  }
}

export async function getStudentWithReport(uid: string): Promise<Student | null> {
    try {
        const userDocRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
            const mockStudent = MOCK_STUDENTS.find(s => s.uid === uid);
            return mockStudent || null;
        }

        const studentData = userDoc.data() as UserProfile;
        if(studentData.role !== 'Child') return null;

        const reportDocRef = doc(db, 'reports', uid);
        const reportDoc = await getDoc(reportDocRef);
        
        const student: Student = {
          ...studentData,
          role: 'Child',
          age: studentData.age || 7,
          language: studentData.language || 'Hindi',
        };

        if (reportDoc.exists()) {
          student.report = reportDoc.data() as DyslexiaRiskReport;
        } else {
            const mockStudent = MOCK_STUDENTS.find(s => s.uid === uid);
            if (mockStudent?.report) {
                student.report = mockStudent.report;
            }
        }
        
        return student;

    } catch (error) {
        console.error("Error fetching student with report: ", error);
        return null;
    }
}
