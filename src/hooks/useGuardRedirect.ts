/**
 * 조건부 라우트 가드 훅.
 *
 * condition이 true이면 토스트 메시지를 보여주고 지정된 경로로 리다이렉트한다.
 * 예: 이미 로그인된 사용자가 로그인 페이지에 접근하면 강의 목록으로 보낸다.
 *
 * 반환되는 skip ref를 true로 설정하면 가드를 일시적으로 우회할 수 있다.
 * (예: 로그인 직후 상태가 변경되어 가드가 작동하는 것을 방지)
 *
 * @param condition - 리다이렉트 조건 (true면 리다이렉트 실행)
 * @param message - 토스트로 보여줄 안내 메시지
 * @param redirectTo - 리다이렉트 대상 경로
 * @returns skip - 가드 우회 플래그 (MutableRefObject<boolean>)
 */

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useToastStore } from "@/store/toast";

export function useGuardRedirect(
  condition: boolean,
  message: string,
  redirectTo: string,
) {
  const router = useRouter();
  const skip = useRef(false);

  useEffect(() => {
    if (condition && !skip.current) {
      useToastStore.getState().show(message, "error");
      router.replace(redirectTo);
    }
  }, [condition, message, redirectTo, router]);

  return skip;
}
