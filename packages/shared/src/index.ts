import { z } from 'zod';

export const reviewModes = ['general', 'bug-finder', 'security', 'performance', 'refactor', 'explain', 'docs'] as const;
export type ReviewMode = (typeof reviewModes)[number];

export const reviewIssueSchema = z.object({
  severity: z.enum(['critical', 'warning', 'info']),
  line: z.number().int().positive(),
  title: z.string().min(1).max(140),
  explanation: z.string().min(1),
  suggestedFix: z.string().min(1)
});

export const reviewSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string().min(1),
  language: z.string().min(1),
  issues: z.array(reviewIssueSchema),
  improvedCode: z.string()
});

export type Review = z.infer<typeof reviewSchema>;
export type ReviewIssue = z.infer<typeof reviewIssueSchema>;

export interface UserSummary { id: string; name: string; email: string; role: 'user' | 'admin'; reviewsToday: number; dailyLimit: number }
export interface ChatSummary { id: string; title: string; updatedAt: string; archived: boolean; projectId?: string }
export interface ProjectSummary { id: string; name: string; color: string }
