import Link from "next/link";

export default function Home() {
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
      </nav>
    </main>
  );
}
