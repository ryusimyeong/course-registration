/**
 * 수강 이력 상태 관리 스토어 (Zustand).
 *
 * 백엔드에 수강 이력 조회 API가 없어 클라이언트 localStorage로 관리한다.
 * userId를 키로 사용하여 사용자별 수강 강의 ID를 Set으로 보관한다.
 * localStorage 키 형식: "enrollments_{userId}"
 *
 * - addEnrollments(): 수강 신청 성공 시 강의 ID를 추가하고 localStorage에 저장
 * - isEnrolled(): 특정 사용자의 특정 강의 수강 여부 확인
 * - getEnrolledIds(): 특정 사용자의 전체 수강 강의 ID Set 반환
 * - hydrate(): localStorage에서 수강 이력을 복원 (로그인 시 호출)
 */

import { create } from "zustand";

/** localStorage 키 접두사 */
const STORAGE_KEY_PREFIX = "enrollments_";

interface EnrollmentState {
  /** userId → 수강 완료 courseId Set 매핑 */
  enrolledMap: Record<number, Set<number>>;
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

      // Set은 JSON 직렬화가 안 되므로 배열로 변환하여 저장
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
