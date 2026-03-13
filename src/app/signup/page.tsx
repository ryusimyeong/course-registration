/**
 * 회원가입 페이지.
 *
 * 이름, 이메일, 휴대폰 번호, 비밀번호, 회원 유형(수강생/강사)을 입력받아
 * 회원가입 API를 호출한다.
 * 가입 성공 후 자동으로 로그인 API를 호출하여 즉시 인증 상태로 전환하고
 * 강의 목록 페이지로 이동한다. (자동 로그인 실패 시에도 가입은 유효)
 *
 * 검증은 validation.ts의 유틸 함수를 사용하며,
 * 전화번호는 자동 하이픈 포매팅(010-XXXX-XXXX)을 적용한다.
 */
"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { apiFetch, handleApiError } from "@/lib/api";
import { useGuardRedirect } from "@/hooks/useGuardRedirect";
import { useForm } from "@/hooks/useForm";
import { FormField } from "@/components/FormField";
import {
  validateName,
  validateEmail,
  validatePhone,
  validatePassword,
} from "@/lib/validation";
import { DIGITS_ONLY_REGEX } from "@/lib/regex";
import type { UserRole, LoginResponse } from "@/types/api";

export default function SignupPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const skipGuard = useGuardRedirect(!!user, "이미 로그인된 상태입니다.", "/courses");

  const {
    form,
    errors,
    setErrors,
    submitting,
    setSubmitting,
    handleChange,
    setField,
  } = useForm({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "STUDENT" as string,
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};

    const nameErr = validateName(form.name);
    if (nameErr) {
      newErrors.name = nameErr;
    }
    const emailErr = validateEmail(form.email);
    if (emailErr) {
      newErrors.email = emailErr;
    }
    const phoneErr = validatePhone(form.phone);
    if (phoneErr) {
      newErrors.phone = phoneErr;
    }
    const passwordErr = validatePassword(form.password);
    if (passwordErr) {
      newErrors.password = passwordErr;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(DIGITS_ONLY_REGEX, "").slice(0, 11);
    let formatted = digits;
    if (digits.length > 7) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 3) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
    setField("phone", formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/users/signup", {
        method: "POST",
        body: JSON.stringify({ ...form, role: form.role as UserRole }),
      });

      // 자동 로그인
      try {
        const data = await apiFetch<LoginResponse>("/api/users/login", {
          method: "POST",
          body: JSON.stringify({ email: form.email, password: form.password }),
        });
        skipGuard.current = true;
        useAuthStore.getState().login(data.accessToken, data.user);
      } catch {
        // 자동 로그인 실패해도 회원가입은 성공
      }

      useToastStore.getState().show("회원가입이 완료되었습니다.");
      router.push("/courses");
    } catch (e) {
      handleApiError(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">회원 가입</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <FormField
          fieldId="name"
          label="이름"
          name="name"
          type="text"
          placeholder="홍길동"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />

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
          fieldId="phone"
          label="휴대폰 번호"
          name="phone"
          type="tel"
          placeholder="010-1234-5678"
          value={form.phone}
          onChange={handlePhoneChange}
          error={errors.phone}
        />

        <FormField
          fieldId="password"
          label="비밀번호"
          name="password"
          type="password"
          placeholder="6~10자, 영문+숫자 조합"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1 text-sm font-medium text-gray-600">
            회원 유형
          </legend>
          <div className="flex gap-6">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="role"
                value="STUDENT"
                checked={form.role === "STUDENT"}
                onChange={handleChange}
                className="h-4 w-4 accent-gray-800"
              />
              <span className="text-base">수강생</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="role"
                value="INSTRUCTOR"
                checked={form.role === "INSTRUCTOR"}
                onChange={handleChange}
                className="h-4 w-4 accent-gray-800"
              />
              <span className="text-base">강사</span>
            </label>
          </div>
        </fieldset>

        <div className="mt-auto pt-6">
          <button
            type="submit"
            disabled={submitting}
            className="h-14 w-full rounded-lg bg-gray-800 text-lg font-semibold text-white transition-colors hover:bg-gray-700 disabled:bg-gray-400"
          >
            {submitting ? "가입 중..." : "가입하기"}
          </button>
        </div>
      </form>
    </main>
  );
}
