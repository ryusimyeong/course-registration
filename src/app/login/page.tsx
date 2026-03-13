"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { API_BASE_URL } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      useToastStore.getState().show("이미 로그인된 상태입니다.", "error");
      router.replace("/courses");
    }
  }, [user, router]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const err = await res.json();
        useToastStore.getState().show(err.message || "로그인에 실패했습니다.", "error");
        return;
      }

      const data = await res.json();
      useAuthStore.getState().login(data.accessToken, data.user);
      useToastStore.getState().show("로그인되었습니다.");
      router.push("/courses");
    } catch {
      useToastStore.getState().show("서버 연결에 실패했습니다.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">로그인</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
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
            placeholder="비밀번호를 입력해주세요"
            value={form.password}
            onChange={handleChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.password && (
            <p className="text-xs text-red-500">{errors.password}</p>
          )}
        </fieldset>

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
