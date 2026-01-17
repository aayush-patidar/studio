'use server';

import { generateAiTeachingPlan } from '@/ai/flows/generate-ai-teaching-plan';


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
