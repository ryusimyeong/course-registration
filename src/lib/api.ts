import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";

export const API_BASE_URL = "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "headers"> {
  headers?: Record<string, string>;
  auth?: boolean;
}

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
