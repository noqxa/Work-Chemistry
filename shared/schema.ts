import { z } from "zod";

export const personalityTypes = ["Pioneer", "Driver", "Integrator", "Guardian"] as const;
export type PersonalityType = typeof personalityTypes[number];

export const answerSchema = z.object({
  questionId: z.number(),
  answer: z.enum(["a", "b", "c"]),
});

export type Answer = z.infer<typeof answerSchema>;

export const assessmentResultSchema = z.object({
  id: z.string(),
  name: z.string(),
  answers: z.array(answerSchema),
  scores: z.object({
    Pioneer: z.number(),
    Driver: z.number(),
    Integrator: z.number(),
    Guardian: z.number(),
  }),
  createdAt: z.string(),
});

export type AssessmentResult = z.infer<typeof assessmentResultSchema>;

export const colleagueSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string().optional(),
  answers: z.array(answerSchema),
  scores: z.object({
    Pioneer: z.number(),
    Driver: z.number(),
    Integrator: z.number(),
    Guardian: z.number(),
  }),
  createdAt: z.string(),
});

export type Colleague = z.infer<typeof colleagueSchema>;

export const stakeholderNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  x: z.number(),
  y: z.number(),
  colleagueId: z.string().optional(),
  influence: z.number().min(1).max(5).default(3),
  alignment: z.number().min(1).max(5).default(3),
  engagement: z.number().min(1).max(3).default(1),
  notes: z.string().optional(),
});

export type StakeholderNode = z.infer<typeof stakeholderNodeSchema>;

export const stakeholderMapSchema = z.object({
  id: z.string(),
  name: z.string(),
  nodes: z.array(stakeholderNodeSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type StakeholderMap = z.infer<typeof stakeholderMapSchema>;

export type PersonalityScores = {
  Pioneer: number;
  Driver: number;
  Integrator: number;
  Guardian: number;
};
