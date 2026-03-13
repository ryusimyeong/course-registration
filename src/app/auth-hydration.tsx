/**
 * 인증 상태 복원(Hydration) 클라이언트 컴포넌트.
 *
 * 앱 최초 마운트 시 localStorage에 저장된 accessToken과 user 정보를
 * zustand 인증 스토어로 복원한다.
 * layout.tsx에서 렌더링되어 모든 페이지에서 인증 상태를 사용할 수 있게 한다.
 *
 * SSR 환경에서는 localStorage에 접근할 수 없으므로,
 * useEffect 내에서 클라이언트 사이드에서만 hydrate를 실행한다.
 */
"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth";

export function AuthHydration() {
  useEffect(() => {
    useAuthStore.getState().hydrate();
  }, []);

  return null;
}
