'use server';

/**
 * @fileOverview Generates a Dyslexia Risk Report for a student, including riskScore, confidence, indicators, and recommendations.
 *
 * - generateStudentProfileRiskReport - A function that generates the risk report.
 * - GenerateStudentProfileRiskReportInput - The input type for the generateStudentProfileRiskReport function.
 * - GenerateStudentProfileRiskReportOutput - The return type for the generateStudentProfileRiskReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStudentProfileRiskReportInputSchema = z.object({
  uid: z.string().describe('The unique identifier of the student.'),
  errors: z.number().describe('The number of errors made by the student during a session.'),
  avgLatency: z.number().describe('The average response time of the student during a session in seconds.'),
  phonemeScore: z.number().describe('The phoneme score of the student (0-1).'),
});
export type GenerateStudentProfileRiskReportInput = z.infer<typeof GenerateStudentProfileRiskReportInputSchema>;

const GenerateStudentProfileRiskReportOutputSchema = z.object({
  riskScore: z.number().describe('The overall risk score for dyslexia (0-100).'),
  confidence: z.number().describe('The confidence percentage in the risk assessment (0-100).'),
  indicators: z.array(z.string()).describe('A list of indicators contributing to the risk assessment.'),
  recommendation: z.string().describe('A personalized recommendation for the student.'),
});
export type GenerateStudentProfileRiskReportOutput = z.infer<typeof GenerateStudentProfileRiskReportOutputSchema>;

export async function generateStudentProfileRiskReport(
  input: GenerateStudentProfileRiskReportInput
): Promise<GenerateStudentProfileRiskReportOutput> {
  return generateStudentProfileRiskReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudentProfileRiskReportPrompt',
  input: {schema: GenerateStudentProfileRiskReportInputSchema},
  output: {schema: GenerateStudentProfileRiskReportOutputSchema},
  prompt: `You are an expert in identifying dyslexia risks in students.

  Based on the student's performance data, generate a dyslexia risk report with the following information:

  - riskScore: An overall risk score for dyslexia, ranging from 0 to 100.
  - confidence: The confidence percentage in your risk assessment, ranging from 0 to 100.
  - indicators: A list of indicators contributing to the risk assessment.
  - recommendation: A personalized recommendation for the student.

  Here is the student's performance data:

  Student ID: {{{uid}}}
  Errors: {{{errors}}}
  Average Latency: {{{avgLatency}}} seconds
  Phoneme Score: {{{phonemeScore}}}

  Please provide the report in the following format:
  {
    "riskScore": <number>,
    "confidence": <number>,
    "indicators": [<string>, <string>, ...],
    "recommendation": <string>
  }`,
});

const generateStudentProfileRiskReportFlow = ai.defineFlow(
  {
    name: 'generateStudentProfileRiskReportFlow',
    inputSchema: GenerateStudentProfileRiskReportInputSchema,
    outputSchema: GenerateStudentProfileRiskReportOutputSchema,
  },
  async input => {
    const {
      errors,
      avgLatency,
      phonemeScore
    } = input;

    const {output} = await prompt(input);

    return output!;
  }
);
