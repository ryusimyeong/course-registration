/**
 * 로그인 페이지.
 *
 * 이메일과 비밀번호로 로그인하여 JWT 토큰을 발급받는다.
 * 성공 시 zustand 인증 스토어에 토큰과 사용자 정보를 저장하고
 * 강의 목록 페이지(/courses)로 이동한다.
 * 이미 로그인된 사용자는 useGuardRedirect로 강의 목록으로 리다이렉트된다.
 */
"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { apiFetch, handleApiError } from "@/lib/api";
import { useGuardRedirect } from "@/hooks/useGuardRedirect";
import { useForm } from "@/hooks/useForm";
import { FormField } from "@/components/FormField";
import type { LoginResponse } from "@/types/api";

export default function LoginPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const skipGuard = useGuardRedirect(!!user, "이미 로그인된 상태입니다.", "/courses");

  const { form, errors, setErrors, submitting, setSubmitting, handleChange } =
    useForm({ email: "", password: "" });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.email.trim()) {
      newErrors.email = "이메일을 입력해주세요.";
    }
    if (!form.password) {
      newErrors.password = "비밀번호를 입력해주세요.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch<LoginResponse>("/api/users/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      skipGuard.current = true;
      useAuthStore.getState().login(data.accessToken, data.user);
      useToastStore.getState().show("로그인되었습니다.");
      router.push("/courses");
    } catch (e) {
      handleApiError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">로그인</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <FormField
          fieldId="email"
          label="이메일"
          name="email"
          type="email"
          placeholder="hong@weolbu.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />

        <FormField
          fieldId="password"
          label="비밀번호"
          name="password"
          type="password"
          placeholder="비밀번호를 입력해주세요"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <div className="mt-auto flex flex-col gap-3 pt-6">
          <button
            type="submit"
            disabled={submitting}
            className="h-14 w-full rounded-lg bg-gray-800 text-lg font-semibold text-white transition-colors hover:bg-gray-700 disabled:bg-gray-400"
          >
            {submitting ? "로그인 중..." : "로그인"}
          </button>
          <Link
            href="/signup"
            className="flex h-12 items-center justify-center text-sm text-gray-500 hover:text-gray-700"
          >
            계정이 없으신가요? <span className="ml-1 font-medium underline">회원가입</span>
          </Link>
        </div>
      </form>
    </main>
  );
}
