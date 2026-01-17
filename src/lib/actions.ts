'use server';

import { auth, db } from '@/lib/firebase';
import { doc, setDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import { UserRole, UserProfile, Session } from './types';
import { generateStudentProfileRiskReport } from '@/ai/flows/generate-student-profile-risk-report';
import { generateAiTeachingPlan } from '@/ai/flows/generate-ai-teaching-plan';

export async function selectRole(role: UserRole) {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('You must be logged in to select a role.');
  }

  const userProfile: UserProfile = {
    uid: currentUser.uid,
    email: currentUser.email,
    name: currentUser.displayName,
    role,
  };

  try {
    await setDoc(doc(db, 'users', currentUser.uid), userProfile);
  } catch (error) {
    console.error('Error saving user role:', error);
    throw new Error('Could not save user role.');
  }

  revalidatePath('/');
}

export async function finishSessionAndGenerateReport(sessionData: Omit<Session, 'createdAt' | 'id'>) {
    const currentUser = auth.currentUser;
    if (!currentUser || currentUser.uid !== sessionData.uid) {
        throw new Error('Unauthorized');
    }

    try {
        const sessionWithTimestamp = {
            ...sessionData,
            createdAt: serverTimestamp(),
        };

        const sessionRef = await addDoc(collection(db, 'sessions'), sessionWithTimestamp);
        
        const reportInput = {
            uid: sessionData.uid,
            errors: sessionData.errors,
            avgLatency: sessionData.avgLatency,
            phonemeScore: sessionData.phonemeScore,
        };

        const report = await generateStudentProfileRiskReport(reportInput);

        const reportWithTimestamp = {
            ...report,
            studentId: sessionData.uid,
            createdAt: serverTimestamp(),
            sessionId: sessionRef.id,
        }

        await setDoc(doc(db, 'reports', sessionData.uid), reportWithTimestamp);
        
        revalidatePath(`/teacher/${sessionData.uid}`);
        revalidatePath('/teacher');

        return { success: true, message: 'Session saved and report generated.' };
    } catch (error) {
        console.error("Error finishing session and generating report:", error);
        return { success: false, message: 'An error occurred.' };
    }
}

export async function generateTeachingPlanAction(studentName: string, dyslexiaRiskReport: string, learningProgress: string) {
    try {
        const result = await generateAiTeachingPlan({
            studentName,
            dyslexiaRiskReport,
            learningProgress
        });
        return result.teachingPlan;
    } catch (error) {
        console.error("Error generating teaching plan:", error);
        return "Could not generate a teaching plan at this time. Please try again later.";
    }
}
