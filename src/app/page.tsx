/**
 * 홈 페이지 (메인 랜딩).
 *
 * 비로그인 사용자에게 로그인, 회원가입, 강의 목록 보기 링크를 제공한다.
 * 이미 로그인된 사용자는 자동으로 강의 목록 페이지(/courses)로 리다이렉트된다.
 */
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  /** 로그인 상태면 강의 목록으로 자동 이동 */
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
