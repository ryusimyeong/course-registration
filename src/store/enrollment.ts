import { create } from "zustand";

const STORAGE_KEY_PREFIX = "enrollments_";

interface EnrollmentState {
  enrolledMap: Record<number, Set<number>>; // userId -> Set<courseId>
  addEnrollments: (userId: number, courseIds: number[]) => void;
  isEnrolled: (userId: number, courseId: number) => boolean;
  getEnrolledIds: (userId: number) => Set<number>;
  hydrate: (userId: number) => void;
}

export const useEnrollmentStore = create<EnrollmentState>((set, get) => ({
  enrolledMap: {},

  addEnrollments: (userId, courseIds) => {
    set((state) => {
      const prev = state.enrolledMap[userId] ?? new Set<number>();
      const next = new Set(prev);
      for (const id of courseIds) {
        next.add(id);
      }
      const newMap = { ...state.enrolledMap, [userId]: next };

      localStorage.setItem(
        STORAGE_KEY_PREFIX + userId,
        JSON.stringify([...next]),
      );

      return { enrolledMap: newMap };
    });
  },

  isEnrolled: (userId, courseId) => {
    return get().enrolledMap[userId]?.has(courseId) ?? false;
  },

  getEnrolledIds: (userId) => {
    return get().enrolledMap[userId] ?? new Set<number>();
  },

  hydrate: (userId) => {
    const stored = localStorage.getItem(STORAGE_KEY_PREFIX + userId);
    if (stored) {
      const ids: number[] = JSON.parse(stored);
      set((state) => ({
        enrolledMap: {
          ...state.enrolledMap,
          [userId]: new Set(ids),
        },
      }));
    }
  },
}));
