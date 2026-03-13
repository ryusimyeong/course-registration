/**
 * 토스트 알림 상태 관리 스토어 (Zustand).
 *
 * 앱 전역에서 사용되는 토스트 메시지를 관리한다.
 * - show(): 토스트를 표시하고 TOAST_DURATION_MS 후 자동 제거
 * - remove(): 특정 토스트를 즉시 제거 (사용자 클릭 시)
 *
 * 성공(success)과 에러(error) 두 가지 타입을 지원한다.
 */

import { create } from "zustand";
import { TOAST_DURATION_MS } from "@/lib/constants";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

interface ToastState {
  toasts: Toast[];
  show: (message: string, type?: "success" | "error") => void;
  remove: (id: number) => void;
}

/** 토스트 ID 자동 증가 카운터 */
let nextId = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  show: (message, type = "success") => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    // 일정 시간 후 자동으로 토스트를 제거한다
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, TOAST_DURATION_MS);
  },

  remove: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));
