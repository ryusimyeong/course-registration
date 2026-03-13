"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { useEnrollmentStore } from "@/store/enrollment";
import { apiFetch, handleApiError } from "@/lib/api";
import { COURSES_PAGE_SIZE } from "@/lib/constants";
import type {
  Course,
  CourseSortType,
  CourseListResponse,
  BatchEnrollResponse,
} from "@/types/api";

/** 수강 상태 필터 타입 */
type FilterType = "all" | "enrolled" | "not_enrolled";

/**
 * 강의 목록 클라이언트 컴포넌트.
 * 서버 컴포넌트(page.tsx)에서 전달받은 초기 데이터를 기반으로
 * 정렬, 필터링, 무한 스크롤, 수강 신청 등 인터랙티브 기능을 처리한다.
 *
 * @param initialCourses - 서버에서 미리 조회한 첫 페이지 강의 데이터
 * @param initialHasMore - 다음 페이지 존재 여부
 */
interface CourseListClientProps {
  initialCourses: Course[];
  initialHasMore: boolean;
}

export default function CourseListClient({
  initialCourses,
  initialHasMore,
}: CourseListClientProps) {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [sort, setSort] = useState<CourseSortType>("recent");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [enrolling, setEnrolling] = useState(false);
  const [filter, setFilter] = useState<FilterType>("all");
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const enrolledMap = useEnrollmentStore((s) => s.enrolledMap);
  const observerRef = useRef<HTMLDivElement>(null);

  /** 로그인된 사용자의 수강 이력을 localStorage에서 복원한다 */
  useEffect(() => {
    if (user) {
      useEnrollmentStore.getState().hydrate(user.id);
    }
  }, [user]);

  /** 현재 사용자의 수강 완료 강의 ID 집합 */
  const enrolledIds = useMemo(() => {
    if (!user) {
      return new Set<number>();
    }
    return enrolledMap[user.id] ?? new Set<number>();
  }, [user, enrolledMap]);

  /** 필터 조건에 따라 강의 목록을 걸러낸다 */
  const filteredCourses = useMemo(() => {
    if (filter === "all") {
      return courses;
    }
    if (filter === "enrolled") {
      return courses.filter((c) => enrolledIds.has(c.id));
    }
    return courses.filter((c) => !enrolledIds.has(c.id));
  }, [courses, filter, enrolledIds]);

  /** 강의 목록 API 호출. reset=true면 기존 목록을 대체하고, false면 뒤에 추가한다 */
  const fetchCourses = useCallback(
    async (pageNum: number, sortType: CourseSortType, reset = false) => {
      if (loading) {
        return;
      }
      setLoading(true);
      try {
        const data = await apiFetch<CourseListResponse>(
          `/api/courses?page=${pageNum}&size=${COURSES_PAGE_SIZE}&sort=${sortType}`,
        );
        setCourses((prev) =>
          reset ? data.content : [...prev, ...data.content],
        );
        setHasMore(!data.last);
        setPage(pageNum);
      } catch {
        useToastStore.getState().show("강의 목록을 불러오는데 실패했습니다.", "error");
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  /** 정렬 기준이 변경되면 첫 페이지부터 다시 불러온다 */
  useEffect(() => {
    // 초기 로딩은 서버 데이터를 사용하므로 "recent"일 때는 스킵
    if (sort === "recent") {
      return;
    }
    fetchCourses(0, sort, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

  /** IntersectionObserver를 이용한 무한 스크롤 구현 */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchCourses(page + 1, sort);
        }
      },
      { threshold: 0.1 },
    );

    const el = observerRef.current;
    if (el) {
      observer.observe(el);
    }

    return () => {
      if (el) {
        observer.unobserve(el);
      }
    };
  }, [hasMore, loading, page, sort, fetchCourses]);

  /** 정렬 변경 핸들러. 동일 정렬 선택 시 무시한다 */
  const handleSortChange = (newSort: CourseSortType) => {
    if (newSort === sort) {
      return;
    }
    setSort(newSort);
    setSelectedIds(new Set());
  };

  /** 체크박스 토글 핸들러 */
  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  /** 선택된 강의들을 일괄 수강 신청한다 (배치 API 사용) */
  const handleEnroll = async () => {
    if (!accessToken) {
      useToastStore.getState().show("회원가입이 필요합니다.", "error");
      router.push("/");
      return;
    }

    if (selectedIds.size === 0) {
      useToastStore.getState().show("수강 신청할 강의를 선택해주세요.", "error");
      return;
    }

    setEnrolling(true);
    try {
      const data = await apiFetch<BatchEnrollResponse>(
        "/api/enrollments/batch",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ courseIds: Array.from(selectedIds) }),
        },
      );

      if (data.success?.length > 0) {
        const successIds = data.success.map((s) => s.courseId);
        if (user) {
          useEnrollmentStore.getState().addEnrollments(user.id, successIds);
        }
        useToastStore.getState().show(
          `수강 신청 완료: ${data.success.map((s) => s.courseTitle).join(", ")}`,
        );
      }
      if (data.failed?.length > 0) {
        useToastStore.getState().show(
          `신청 실패: ${data.failed.map((f) => f.reason).join(", ")}`,
          "error",
        );
      }
      if (!data.success?.length && !data.failed?.length) {
        useToastStore.getState().show("수강 신청이 완료되었습니다.");
      }

      setSelectedIds(new Set());
      fetchCourses(0, sort, true);
    } catch (e) {
      handleApiError(e, "수강 신청에 실패했습니다.");
    } finally {
      setEnrolling(false);
    }
  };

  /** 로그아웃 후 메인 페이지로 이동한다 */
  const handleLogout = () => {
    useAuthStore.getState().logout();
    router.push("/");
  };

  const filterOptions: { value: FilterType; label: string }[] = [
    { value: "all", label: "전체" },
    { value: "enrolled", label: "수강 중" },
    { value: "not_enrolled", label: "미수강" },
  ];

  const sortOptions: { value: CourseSortType; label: string }[] = [
    { value: "recent", label: "최근 등록순" },
    { value: "popular", label: "신청자 많은순" },
    { value: "rate", label: "신청률 높은순" },
  ];

  /** 가격을 한국 원화 형식으로 포매팅한다 */
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("ko-KR").format(price) + "원";

  return (
    <main className="flex min-h-dvh flex-col pb-24">
      {/* 헤더: 타이틀, 강의 개설/로그인·로그아웃 버튼 */}
      <header className="sticky top-0 z-10 border-b border-gray-100 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">강의 목록</h1>
          <div className="flex items-center gap-2">
            {user?.role === "INSTRUCTOR" && (
              <Link
                href="/courses/create"
                className="rounded-lg bg-gray-800 px-3 py-1.5 text-xs font-medium text-white"
              >
                강의 개설
              </Link>
            )}
            {user ? (
              <button
                onClick={handleLogout}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-600"
              >
                로그아웃
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs text-gray-600"
              >
                로그인
              </Link>
            )}
          </div>
        </div>

        {/* 정렬 옵션 (최근 등록순 / 신청자 많은순 / 신청률 높은순) */}
        <nav className="mt-3 flex gap-4" aria-label="정렬">
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleSortChange(opt.value)}
              className={`text-sm ${
                sort === opt.value
                  ? "font-semibold text-gray-900"
                  : "text-gray-400"
              }`}
            >
              <span className="mr-1">{sort === opt.value ? "●" : "○"}</span>
              {opt.label}
            </button>
          ))}
        </nav>

        {/* 수강 상태 필터 (로그인 사용자에게만 표시) */}
        {user && (
          <div className="mt-2 flex gap-2">
            {filterOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`rounded-full px-3 py-1 text-xs transition-colors ${
                  filter === opt.value
                    ? "bg-gray-800 text-white"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* 강의 카드 리스트 */}
      <ul className="flex flex-col gap-3 px-6 pt-4">
        {filteredCourses.map((course) => {
          const enrolled = user ? enrolledIds.has(course.id) : false;
          const disabled = course.isFull || enrolled;

          return (
            <li key={course.id}>
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                  selectedIds.has(course.id)
                    ? "border-gray-800 bg-gray-50"
                    : enrolled
                      ? "border-blue-200 bg-blue-50"
                      : "border-gray-200"
                } ${disabled ? "opacity-60" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(course.id)}
                  onChange={() => toggleSelect(course.id)}
                  disabled={disabled}
                  className="mt-1 h-5 w-5 shrink-0 accent-gray-800"
                />
                <div className="flex flex-1 flex-col gap-1">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold leading-tight">
                        {course.title}
                      </h2>
                      {enrolled && (
                        <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                          수강 중
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 text-sm font-bold">
                      {formatPrice(course.price)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>강사명: {course.instructorName}</span>
                    <span>
                      수강인원 {course.currentStudents.toLocaleString()}/{course.maxStudents.toLocaleString()}
                      {course.isFull && (
                        <span className="ml-1 text-xs text-red-500">
                          (마감)
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </label>
            </li>
          );
        })}
      </ul>

      {/* 무한 스크롤 감지 영역 */}
      <div ref={observerRef} className="flex justify-center py-4">
        {loading && (
          <span className="text-sm text-gray-400">불러오는 중...</span>
        )}
      </div>

      {/* 하단 고정 수강 신청 버튼 */}
      <div className="fixed bottom-0 left-1/2 w-full max-w-screen-sm -translate-x-1/2 border-t border-gray-100 bg-white px-6 py-3">
        <button
          onClick={handleEnroll}
          disabled={selectedIds.size === 0 || enrolling}
          className="h-14 w-full rounded-lg bg-gray-800 text-lg font-semibold text-white transition-colors hover:bg-gray-700 disabled:bg-gray-300"
        >
          {enrolling
            ? "신청 중..."
            : selectedIds.size > 0
              ? `수강 신청하기 (${selectedIds.size})`
              : "수강 신청하기"}
        </button>
      </div>
    </main>
  );
}
