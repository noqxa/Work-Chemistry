import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Answer, AssessmentResult, Colleague, PersonalityScores, StakeholderMap } from "@shared/schema";
import { calculateScores } from "./scoring";

interface AppState {
  userAssessment: AssessmentResult | null;
  colleagues: Colleague[];
  stakeholderMaps: StakeholderMap[];

  setUserAssessment: (answers: Answer[], name?: string) => void;
  clearUserAssessment: () => void;

  addColleague: (name: string, role: string, answers: Answer[]) => Colleague;
  removeColleague: (id: string) => void;
  updateColleague: (id: string, data: Partial<Colleague>) => void;

  addStakeholderMap: (name: string) => StakeholderMap;
  updateStakeholderMap: (id: string, data: Partial<StakeholderMap>) => void;
  removeStakeholderMap: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      userAssessment: null,
      colleagues: [],
      stakeholderMaps: [],

      setUserAssessment: (answers: Answer[], name = "You") => {
        const scores = calculateScores(answers);
        set({
          userAssessment: {
            id: crypto.randomUUID(),
            name,
            answers,
            scores,
            createdAt: new Date().toISOString(),
          },
        });
      },

      clearUserAssessment: () => set({ userAssessment: null }),

      addColleague: (name: string, role: string, answers: Answer[]) => {
        const scores = calculateScores(answers);
        const colleague: Colleague = {
          id: crypto.randomUUID(),
          name,
          role: role || undefined,
          answers,
          scores,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ colleagues: [...state.colleagues, colleague] }));
        return colleague;
      },

      removeColleague: (id: string) => {
        set((state) => ({
          colleagues: state.colleagues.filter((c) => c.id !== id),
          stakeholderMaps: state.stakeholderMaps.map((map) => ({
            ...map,
            nodes: map.nodes.map((node) =>
              node.colleagueId === id ? { ...node, colleagueId: undefined } : node
            ),
          })),
        }));
      },

      updateColleague: (id: string, data: Partial<Colleague>) => {
        set((state) => ({
          colleagues: state.colleagues.map((c) =>
            c.id === id ? { ...c, ...data } : c
          ),
        }));
      },

      addStakeholderMap: (name: string) => {
        const map: StakeholderMap = {
          id: crypto.randomUUID(),
          name,
          nodes: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ stakeholderMaps: [...state.stakeholderMaps, map] }));
        return map;
      },

      updateStakeholderMap: (id: string, data: Partial<StakeholderMap>) => {
        set((state) => ({
          stakeholderMaps: state.stakeholderMaps.map((m) =>
            m.id === id ? { ...m, ...data, updatedAt: new Date().toISOString() } : m
          ),
        }));
      },

      removeStakeholderMap: (id: string) => {
        set((state) => ({
          stakeholderMaps: state.stakeholderMaps.filter((m) => m.id !== id),
        }));
      },
    }),
    {
      name: "business-chemistry-store",
    }
  )
);
