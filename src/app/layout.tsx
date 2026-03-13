/**
 * 루트 레이아웃 (서버 컴포넌트).
 *
 * 모든 페이지에 공통으로 적용되는 HTML 구조와 전역 설정을 정의한다.
 * - Geist 웹 폰트 로드
 * - 뷰포트 메타 태그 (모바일 최적화, safe-area 대응)
 * - 인증 상태 복원 (AuthHydration)
 * - 토스트 컨테이너 (ToastContainer)
 * - 최대 너비 640px의 모바일 퍼스트 컨테이너
 */

import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AuthHydration } from "./auth-hydration";
import { ToastContainer } from "./toast";
import { SITE_TITLE } from "@/lib/constants";

/** Google Geist 폰트를 CSS 변수로 등록 */
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

/** 모바일 뷰포트 설정: 확대 비활성화, 노치 영역 커버 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

/** 페이지별 title 템플릿 지원 */
export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_TITLE}`,
  },
  description: "강의 등록 및 수강 신청 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geistSans.variable} font-sans antialiased`}>
        {/* 클라이언트에서 localStorage → zustand 인증 상태 복원 */}
        <AuthHydration />
        {/* 전역 토스트 알림 렌더링 */}
        <ToastContainer />
        {/* 모바일 중심 레이아웃: 최대 640px, safe-area 패딩 적용 */}
        <div className="mx-auto min-h-dvh max-w-screen-sm bg-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
          {children}
        </div>
      </body>
    </html>
  );
}
