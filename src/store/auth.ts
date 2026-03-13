/**
 * 인증 상태 관리 스토어 (Zustand).
 *
 * accessToken과 user 정보를 관리하며, localStorage와 수동 동기화한다.
 * SSR 호환을 위해 zustand의 persist 미들웨어 대신 hydrate() 패턴을 사용한다.
 * - login(): 로그인 성공 시 토큰과 사용자 정보를 저장
 * - logout(): 토큰과 사용자 정보를 제거
 * - hydrate(): 앱 시작 시 localStorage에서 스토어로 복원 (AuthHydration 컴포넌트에서 호출)
 */

import { create } from "zustand";
import type { User } from "@/types/api";

interface AuthState {
  accessToken: string | null;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,

  login: (token, user) => {
    localStorage.setItem("accessToken", token);
    localStorage.setItem("user", JSON.stringify(user));
    set({ accessToken: token, user });
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    set({ accessToken: null, user: null });
  },

  hydrate: () => {
    const token = localStorage.getItem("accessToken");
    const stored = localStorage.getItem("user");
    if (token && stored) {
      set({ accessToken: token, user: JSON.parse(stored) });
    }
  },
}));
