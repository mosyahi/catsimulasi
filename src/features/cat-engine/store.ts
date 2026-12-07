"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ExamTrack } from "@/config/exam-rules";
import type { OptionKey, SubmitExamResponse } from "@/types/exam";
import type { PreparedQuestion } from "./shuffle";

const emptySubscribe = () => () => {};

export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface ActiveExamSession {
  packageSlug: string;
  packageTitle: string;
  track: ExamTrack;
  startedAtMs: number;
  durationMinutes: number;
  shuffleEnabled: boolean;
  questions: PreparedQuestion[];
  answers: Record<string, OptionKey>;
  flaggedIds: string[];
  currentIndex: number;
}

interface CatExamState {
  activeSession: ActiveExamSession | null;
  completedAttempts: SubmitExamResponse[];
  masteredRemedialIds: string[];
  tiuBestStreak: number;
  startSession: (session: Omit<ActiveExamSession, "answers" | "flaggedIds" | "currentIndex">) => void;
  selectAnswer: (questionId: string, originalKey: OptionKey) => void;
  clearAnswer: (questionId: string) => void;
  toggleFlag: (questionId: string) => void;
  setCurrentIndex: (index: number) => void;
  clearActiveSession: () => void;
  saveCompletedAttempt: (attempt: SubmitExamResponse) => void;
  markRemedialMastered: (questionId: string) => void;
  resetRemedialMastered: () => void;
  updateTiuBestStreak: (streak: number) => void;
  clearHistory: () => void;
}

export const useCatExamStore = create<CatExamState>()(
  persist(
    (set) => ({
      activeSession: null,
      completedAttempts: [],
      masteredRemedialIds: [],
      tiuBestStreak: 0,

      startSession: (session) =>
        set({
          activeSession: {
            ...session,
            answers: {},
            flaggedIds: [],
            currentIndex: 0,
          },
        }),

      selectAnswer: (questionId, originalKey) =>
        set((state) => {
          if (!state.activeSession) return state;
          return {
            activeSession: {
              ...state.activeSession,
              answers: {
                ...state.activeSession.answers,
                [questionId]: originalKey,
              },
            },
          };
        }),

      clearAnswer: (questionId) =>
        set((state) => {
          if (!state.activeSession) return state;
          const nextAnswers = { ...state.activeSession.answers };
          delete nextAnswers[questionId];
          return {
            activeSession: {
              ...state.activeSession,
              answers: nextAnswers,
            },
          };
        }),

      toggleFlag: (questionId) =>
        set((state) => {
          if (!state.activeSession) return state;
          const exists = state.activeSession.flaggedIds.includes(questionId);
          return {
            activeSession: {
              ...state.activeSession,
              flaggedIds: exists
                ? state.activeSession.flaggedIds.filter((id) => id !== questionId)
                : [...state.activeSession.flaggedIds, questionId],
            },
          };
        }),

      setCurrentIndex: (index) =>
        set((state) => {
          if (!state.activeSession) return state;
          const maxIndex = Math.max(0, state.activeSession.questions.length - 1);
          const bounded = Math.min(Math.max(0, index), maxIndex);
          return {
            activeSession: {
              ...state.activeSession,
              currentIndex: bounded,
            },
          };
        }),

      clearActiveSession: () => set({ activeSession: null }),

      saveCompletedAttempt: (attempt) =>
        set((state) => {
          // Soal yang kembali salah pada percobaan baru dikeluarkan dari daftar mastered
          const newWrongSet = new Set(attempt.report.wrongQuestionIds);
          return {
            activeSession: null,
            completedAttempts: [attempt, ...state.completedAttempts].slice(0, 25),
            masteredRemedialIds: state.masteredRemedialIds.filter(
              (id) => !newWrongSet.has(id)
            ),
          };
        }),

      markRemedialMastered: (questionId) =>
        set((state) => ({
          masteredRemedialIds: state.masteredRemedialIds.includes(questionId)
            ? state.masteredRemedialIds
            : [...state.masteredRemedialIds, questionId],
        })),

      resetRemedialMastered: () => set({ masteredRemedialIds: [] }),

      updateTiuBestStreak: (streak) =>
        set((state) => ({
          tiuBestStreak: Math.max(state.tiuBestStreak, streak),
        })),

      clearHistory: () =>
        set({ completedAttempts: [], masteredRemedialIds: [] }),
    }),
    {
      name: "catsimulasi-exam-store-v1",
    }
  )
);
