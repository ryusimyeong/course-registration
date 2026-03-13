/**
 * 강의 등록 페이지.
 *
 * 강사(INSTRUCTOR) 역할의 사용자만 접근할 수 있다.
 * 강의명, 수강 인원, 가격을 입력받아 강의 개설 API를 호출한다.
 * 수강 인원과 가격은 숫자만 입력 가능하며 천 단위 콤마 포매팅이 적용된다.
 *
 * 비로그인 사용자와 수강생은 useGuardRedirect로 강의 목록으로 리다이렉트된다.
 */
"use client";

import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { apiFetch, handleApiError } from "@/lib/api";
import { useGuardRedirect } from "@/hooks/useGuardRedirect";
import { useForm } from "@/hooks/useForm";
import { FormField } from "@/components/FormField";
import { COURSE_TITLE_MAX_LENGTH } from "@/lib/constants";

export default function CreateCoursePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  useGuardRedirect(!user, "로그인해주세요.", "/courses");
  useGuardRedirect(!!user && user.role !== "INSTRUCTOR", "강사만 접근할 수 있습니다.", "/courses");

  const {
    form,
    errors,
    setErrors,
    submitting,
    setSubmitting,
    handleChange,
    setField,
  } = useForm({
    title: "",
    maxStudents: "",
    price: "",
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.title.trim()) {
      newErrors.title = "강의명을 입력해주세요.";
    } else if (form.title.length > COURSE_TITLE_MAX_LENGTH) {
      newErrors.title = `강의명은 ${COURSE_TITLE_MAX_LENGTH}자 이하로 입력해주세요.`;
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

  const handleNumberChange = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    const formatted = digits ? Number(digits).toLocaleString("ko-KR") : "";
    setField(name, formatted);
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
      await apiFetch("/api/courses", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          title: form.title,
          instructorName: user?.name ?? "",
          maxStudents: Number(form.maxStudents.replace(/,/g, "")),
          price: Number(form.price.replace(/,/g, "")),
        }),
      });

      useToastStore.getState().show("강의가 등록되었습니다.");
      router.push("/courses");
    } catch (e) {
      handleApiError(e, "강의 등록에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      <h1 className="mb-8 text-center text-xl font-bold">강의 등록</h1>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
        <FormField
          fieldId="title"
          label="강의명"
          name="title"
          type="text"
          maxLength={COURSE_TITLE_MAX_LENGTH}
          placeholder="너나위의 내집마련 기초반"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />

        <FormField
          fieldId="maxStudents"
          label="수강 인원"
          name="maxStudents"
          type="text"
          inputMode="numeric"
          placeholder="10"
          value={form.maxStudents}
          onChange={handleNumberChange("maxStudents")}
          error={errors.maxStudents}
        />

        <FormField
          fieldId="price"
          label="가격"
          name="price"
          type="text"
          inputMode="numeric"
          placeholder="200,000"
          value={form.price}
          onChange={handleNumberChange("price")}
          error={errors.price}
        />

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
