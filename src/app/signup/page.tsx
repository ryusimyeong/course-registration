"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { API_BASE_URL } from "@/lib/api";
import type { UserRole } from "@/types/api";
import {
  EMAIL_REGEX,
  PHONE_REGEX,
  DIGITS_ONLY_REGEX,
  LOWERCASE_REGEX,
  UPPERCASE_REGEX,
  DIGIT_REGEX,
  SPECIAL_CHAR_REGEX,
} from "@/lib/regex";

export default function SignupPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      useToastStore.getState().show("이미 로그인된 상태입니다.", "error");
      router.replace("/courses");
    }
  }, [user, router]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "STUDENT" as UserRole,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "이름을 입력해주세요.";
    }
    if (!form.email.trim()) {
      newErrors.email = "이메일을 입력해주세요.";
    } else if (!EMAIL_REGEX.test(form.email)) {
      newErrors.email = "올바른 이메일 형식이 아닙니다.";
    }
    if (!form.phone.trim()) {
      newErrors.phone = "휴대폰 번호를 입력해주세요.";
    } else if (!PHONE_REGEX.test(form.phone)) {
      newErrors.phone =
        "올바른 휴대폰 번호 형식이 아닙니다. (예: 010-1234-5678)";
    }
    if (!form.password) {
      newErrors.password = "비밀번호를 입력해주세요.";
    } else if (form.password.length < 6 || form.password.length > 10) {
      newErrors.password = "비밀번호는 6~10자여야 합니다.";
    } else {
      const hasLower = LOWERCASE_REGEX.test(form.password);
      const hasUpper = UPPERCASE_REGEX.test(form.password);
      const hasDigit = DIGIT_REGEX.test(form.password);
      const hasSpecial = SPECIAL_CHAR_REGEX.test(form.password);
      if (
        [hasLower, hasUpper, hasDigit, hasSpecial].filter(Boolean).length < 2
      ) {
        newErrors.password =
          "영문 소문자, 대문자, 숫자, 특수문자 중 최소 두 가지 이상 조합이 필요합니다.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(DIGITS_ONLY_REGEX, "").slice(0, 11);
    let formatted = digits;
    if (digits.length > 7) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 3) {
      formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
    setForm((prev) => ({ ...prev, phone: formatted }));
    if (errors.phone) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.phone;
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        useToastStore.getState().show(err.message || "회원가입에 실패했습니다.", "error");
        return;
      }

      // 자동 로그인
      const loginRes = await fetch(`${API_BASE_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      if (loginRes.ok) {
        const data = await loginRes.json();
        useAuthStore.getState().login(data.accessToken, data.user);
      }

      useToastStore.getState().show("회원가입이 완료되었습니다.");
      router.push("/courses");
    } catch {
      useToastStore.getState().show("서버 연결에 실패했습니다.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">회원 가입</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <fieldset className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium text-gray-600">
            이름
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="홍길동"
            value={form.name}
            onChange={handleChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.name && (
            <p className="text-xs text-red-500">{errors.name}</p>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-gray-600">
            이메일
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="hong@weolbu.com"
            value={form.email}
            onChange={handleChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.email && (
            <p className="text-xs text-red-500">{errors.email}</p>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-sm font-medium text-gray-600">
            휴대폰 번호
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder="010-1234-5678"
            value={form.phone}
            onChange={handlePhoneChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.phone && (
            <p className="text-xs text-red-500">{errors.phone}</p>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-gray-600"
          >
            비밀번호
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="6~10자, 영문+숫자 조합"
            value={form.password}
            onChange={handleChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.password && (
            <p className="text-xs text-red-500">{errors.password}</p>
          )}
        </fieldset>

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
