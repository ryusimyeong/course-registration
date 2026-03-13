"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { API_BASE_URL } from "@/lib/api";

export default function CreateCoursePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    maxStudents: "",
    price: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!user) {
      useToastStore.getState().show("로그인해주세요.", "error");
      router.replace("/courses");
      return;
    }
    if (user.role !== "INSTRUCTOR") {
      useToastStore.getState().show("강사만 접근할 수 있습니다.", "error");
      router.replace("/courses");
    }
  }, [user, router]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) {
      newErrors.title = "강의명을 입력해주세요.";
    } else if (form.title.length > 100) {
      newErrors.title = "강의명은 100자 이하로 입력해주세요.";
    }
    const rawMaxStudents = form.maxStudents.replace(/,/g, "");
    if (!rawMaxStudents) {
      newErrors.maxStudents = "수강 인원을 입력해주세요.";
    } else if (Number(rawMaxStudents) < 1) {
      newErrors.maxStudents = "최대 수강 인원은 1명 이상이어야 합니다.";
    }
    const rawPrice = form.price.replace(/,/g, "");
    if (!rawPrice && rawPrice !== "0") {
      newErrors.price = "가격을 입력해주세요.";
    } else if (Number(rawPrice) < 0) {
      newErrors.price = "가격은 0원 이상이어야 합니다.";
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

  const handleNumberChange = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    const formatted = digits ? Number(digits).toLocaleString("ko-KR") : "";
    setForm((prev) => ({ ...prev, [name]: formatted }));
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

    if (!accessToken) {
      useToastStore.getState().show("로그인이 만료되었습니다.", "error");
      router.push("/login");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          title: form.title,
          instructorName: user?.name ?? "",
          maxStudents: Number(form.maxStudents.replace(/,/g, "")),
          price: Number(form.price.replace(/,/g, "")),
        }),
      });

      if (res.status === 401) {
        useToastStore.getState().show("로그인이 만료되었습니다. 다시 로그인해주세요.", "error");
        useAuthStore.getState().logout();
        router.push("/login");
        return;
      }

      if (!res.ok) {
        const err = await res.json();
        useToastStore.getState().show(err.message || "강의 등록에 실패했습니다.", "error");
        return;
      }

      useToastStore.getState().show("강의가 등록되었습니다.");
      router.push("/courses");
    } catch {
      useToastStore.getState().show("서버 연결에 실패했습니다.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">강의 등록</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <fieldset className="flex flex-col gap-1.5">
          <label htmlFor="title" className="text-sm font-medium text-gray-600">
            강의명
          </label>
          <input
            id="title"
            name="title"
            type="text"
            maxLength={100}
            placeholder="너나위의 내집마련 기초반"
            value={form.title}
            onChange={handleChange}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.title && (
            <p className="text-xs text-red-500">{errors.title}</p>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-1.5">
          <label
            htmlFor="maxStudents"
            className="text-sm font-medium text-gray-600"
          >
            수강 인원
          </label>
          <input
            id="maxStudents"
            name="maxStudents"
            type="text"
            inputMode="numeric"
            placeholder="10"
            value={form.maxStudents}
            onChange={handleNumberChange("maxStudents")}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.maxStudents && (
            <p className="text-xs text-red-500">{errors.maxStudents}</p>
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-1.5">
          <label htmlFor="price" className="text-sm font-medium text-gray-600">
            가격
          </label>
          <input
            id="price"
            name="price"
            type="text"
            inputMode="numeric"
            placeholder="200,000"
            value={form.price}
            onChange={handleNumberChange("price")}
            className="h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
          />
          {errors.price && (
            <p className="text-xs text-red-500">{errors.price}</p>
          )}
        </fieldset>

        <div className="mt-auto pt-6">
          <button
            type="submit"
            disabled={submitting}
            className="h-14 w-full rounded-lg bg-gray-800 text-lg font-semibold text-white transition-colors hover:bg-gray-700 disabled:bg-gray-400"
          >
            {submitting ? "등록 중..." : "등록하기"}
          </button>
        </div>
      </form>
    </main>
  );
}
