/**
 * 토스트 컨테이너 클라이언트 컴포넌트.
 *
 * zustand 토스트 스토어의 toasts 배열을 구독하여
 * 화면 하단에 알림 메시지를 렌더링한다.
 * - 성공(success): 회색 배경
 * - 에러(error): 빨간 배경
 * - 클릭하면 즉시 제거된다
 * - TOAST_DURATION_MS 후 자동으로 사라진다
 *
 * layout.tsx에서 렌더링되어 앱 전체에서 사용 가능하다.
 */
"use client";

import { useToastStore } from "@/store/toast";

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const remove = useToastStore((s) => s.remove);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-1/2 z-50 flex w-full max-w-screen-sm -translate-x-1/2 flex-col items-center gap-2 px-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => remove(toast.id)}
          className={`w-full animate-[slideUp_0.3s_ease-out] cursor-pointer rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === "success" ? "bg-gray-800" : "bg-red-500"
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
