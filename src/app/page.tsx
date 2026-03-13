"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      router.replace("/courses");
    }
  }, [user, router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6">
      <h1 className="mb-8 text-2xl font-bold">수강 신청</h1>
      <nav className="flex w-full flex-col gap-3">
        <Link
          href="/login"
          className="flex h-12 items-center justify-center rounded-lg bg-gray-800 text-white transition-colors hover:bg-gray-700"
        >
          로그인
        </Link>
        <Link
          href="/signup"
          className="flex h-12 items-center justify-center rounded-lg border border-gray-300 transition-colors hover:bg-gray-50"
        >
          회원가입
        </Link>
        <Link
          href="/courses"
          className="flex h-12 items-center justify-center rounded-lg border border-gray-300 text-gray-500 transition-colors hover:bg-gray-50"
        >
          강의 목록 보기
        </Link>
      </nav>
    </main>
  );
}
