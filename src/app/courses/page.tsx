import { API_BASE_URL } from "@/lib/api";
import { COURSES_PAGE_SIZE } from "@/lib/constants";
import type { CourseListResponse } from "@/types/api";
import CourseListClient from "./CourseListClient";

/**
 * 강의 목록 서버 컴포넌트.
 *
 * SEO를 위해 첫 페이지 데이터를 서버에서 미리 조회하여
 * 클라이언트 컴포넌트에 초기값으로 전달한다.
 * 검색엔진 크롤러가 강의 목록을 인덱싱할 수 있도록 하기 위함이다.
 *
 * 서버 fetch가 실패하면 빈 배열로 클라이언트에 전달하며,
 * 클라이언트 컴포넌트가 자체적으로 재시도할 수 있다.
 */
export default async function CoursesPage() {
  let initialCourses: CourseListResponse["content"] = [];
  let initialHasMore = true;

  try {
    const res = await fetch(
      `${API_BASE_URL}/api/courses?page=0&size=${COURSES_PAGE_SIZE}&sort=recent`,
      { cache: "no-store" },
    );

    if (res.ok) {
      const data: CourseListResponse = await res.json();
      initialCourses = data.content;
      initialHasMore = !data.last;
    }
  } catch {
    // 서버 fetch 실패 시 클라이언트에서 재조회
  }

  return (
    <CourseListClient
      initialCourses={initialCourses}
      initialHasMore={initialHasMore}
    />
  );
}
