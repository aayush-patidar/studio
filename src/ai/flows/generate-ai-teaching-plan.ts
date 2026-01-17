'use server';

/**
 * @fileOverview Generates a personalized AI teaching plan (daily checklist) for a student based on their dyslexia risk report and learning progress.
 *
 * - generateAiTeachingPlan - A function that generates the AI teaching plan.
 * - GenerateAiTeachingPlanInput - The input type for the generateAiTeachingPlan function.
 * - GenerateAiTeachingPlanOutput - The return type for the generateAiTeachingPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAiTeachingPlanInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  dyslexiaRiskReport: z
    .string()
    .describe('The dyslexia risk report of the student.'),
  learningProgress: z.string().describe('The learning progress of the student.'),
});
export type GenerateAiTeachingPlanInput = z.infer<
  typeof GenerateAiTeachingPlanInputSchema
>;

const GenerateAiTeachingPlanOutputSchema = z.object({
  teachingPlan: z.string().describe('The generated AI teaching plan (daily checklist).'),
});
export type GenerateAiTeachingPlanOutput = z.infer<
  typeof GenerateAiTeachingPlanOutputSchema
>;

export async function generateAiTeachingPlan(
  input: GenerateAiTeachingPlanInput
): Promise<GenerateAiTeachingPlanOutput> {
  return generateAiTeachingPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAiTeachingPlanPrompt',
  input: {schema: GenerateAiTeachingPlanInputSchema},
  output: {schema: GenerateAiTeachingPlanOutputSchema},
  prompt: `You are an AI assistant designed to generate personalized teaching plans for students with dyslexia.

  Based on the student's dyslexia risk report and learning progress, create a daily checklist of activities and exercises to support their reading development.

  Student Name: {{{studentName}}}
  Dyslexia Risk Report: {{{dyslexiaRiskReport}}}
  Learning Progress: {{{learningProgress}}}

  Teaching Plan:
  `,
});

const generateAiTeachingPlanFlow = ai.defineFlow(
  {
    name: 'generateAiTeachingPlanFlow',
    inputSchema: GenerateAiTeachingPlanInputSchema,
    outputSchema: GenerateAiTeachingPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
