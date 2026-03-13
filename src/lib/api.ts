import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";

/** 백엔드 API 서버 기본 URL */
export const API_BASE_URL = "http://localhost:8080";

/**
 * API 요청 실패 시 발생하는 커스텀 에러 클래스.
 * HTTP 상태 코드를 함께 보관하여 호출부에서 상태별 분기 처리가 가능하다.
 */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** apiFetch에 전달할 옵션. auth: true 시 Authorization 헤더를 자동 주입한다. */
interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  auth?: boolean;
}

/**
 * 공통 API 호출 래퍼.
 * - Content-Type: application/json 자동 설정
 * - auth: true 전달 시 zustand 스토어에서 토큰을 꺼내 Bearer 헤더 주입
 * - 401 응답 시 자동 로그아웃 + 토스트 + ApiError("인증 만료") throw
 * - 그 외 에러 시 서버 메시지를 파싱하여 ApiError throw
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { auth = false, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...customHeaders,
  };

  if (auth) {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
  });

  if (res.status === 401) {
    useAuthStore.getState().logout();
    useToastStore
      .getState()
      .show("로그인이 만료되었습니다. 다시 로그인해주세요.", "error");
    throw new ApiError(401, "인증 만료");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "요청에 실패했습니다." }));
    throw new ApiError(res.status, err.message || "요청에 실패했습니다.");
  }

  return res.json() as Promise<T>;
}

/**
 * API 호출 catch 블록에서 사용하는 공통 에러 처리 함수.
 * - 401("인증 만료")은 apiFetch 내부에서 이미 처리되므로 무시한다.
 * - 그 외 에러는 토스트로 사용자에게 알린다.
 * @param error - catch로 잡힌 에러 객체
 * @param fallbackMessage - 메시지가 없을 때 보여줄 기본 문구
 */
export function handleApiError(
  error: unknown,
  fallbackMessage = "서버 연결에 실패했습니다.",
): void {
  if (error instanceof ApiError && error.message === "인증 만료") {
    return;
  }
  const message =
    error instanceof Error ? error.message || fallbackMessage : fallbackMessage;
  useToastStore.getState().show(message, "error");
}
