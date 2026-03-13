"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { useToastStore } from "@/store/toast";
import { useEnrollmentStore } from "@/store/enrollment";
import { API_BASE_URL } from "@/lib/api";
import type { Course, CourseSortType, CourseListResponse } from "@/types/api";

type FilterType = "all" | "enrolled" | "not_enrolled";

export default function CoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [sort, setSort] = useState<CourseSortType>("recent");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [enrolling, setEnrolling] = useState(false);
  const [filter, setFilter] = useState<FilterType>("all");
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const enrolledMap = useEnrollmentStore((s) => s.enrolledMap);
  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      useEnrollmentStore.getState().hydrate(user.id);
    }
  }, [user]);

  const enrolledIds = useMemo(() => {
    if (!user) {
      return new Set<number>();
    }
    return enrolledMap[user.id] ?? new Set<number>();
  }, [user, enrolledMap]);

  const filteredCourses = useMemo(() => {
    if (filter === "all") {
      return courses;
    }
    if (filter === "enrolled") {
      return courses.filter((c) => enrolledIds.has(c.id));
    }
    return courses.filter((c) => !enrolledIds.has(c.id));
  }, [courses, filter, enrolledIds]);

  const fetchCourses = useCallback(
    async (pageNum: number, sortType: CourseSortType, reset = false) => {
      if (loading) {
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/courses?page=${pageNum}&size=10&sort=${sortType}`,
        );
        const data: CourseListResponse = await res.json();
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

  useEffect(() => {
    fetchCourses(0, sort, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sort]);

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

  const handleSortChange = (newSort: CourseSortType) => {
    if (newSort === sort) {
      return;
    }
    setSort(newSort);
    setSelectedIds(new Set());
  };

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
      const res = await fetch(`${API_BASE_URL}/api/enrollments/batch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ courseIds: Array.from(selectedIds) }),
      });

      if (res.status === 401) {
        useToastStore.getState().show("로그인이 만료되었습니다. 다시 로그인해주세요.", "error");
        useAuthStore.getState().logout();
        router.push("/login");
        return;
      }

      const data = await res.json();

      if (data.success?.length > 0) {
        const successIds = data.success.map(
          (s: { courseId: number }) => s.courseId,
        );
        if (user) {
          useEnrollmentStore.getState().addEnrollments(user.id, successIds);
        }
        useToastStore.getState().show(
          `수강 신청 완료: ${data.success.map((s: { courseTitle: string }) => s.courseTitle).join(", ")}`,
        );
      }
      if (data.failed?.length > 0) {
        useToastStore.getState().show(
          `신청 실패: ${data.failed.map((f: { reason: string }) => f.reason).join(", ")}`,
          "error",
        );
      }
      if (!data.success?.length && !data.failed?.length) {
        useToastStore.getState().show("수강 신청이 완료되었습니다.");
      }

      setSelectedIds(new Set());
      fetchCourses(0, sort, true);
    } catch {
      useToastStore.getState().show("수강 신청에 실패했습니다.", "error");
    } finally {
      setEnrolling(false);
    }
  };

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

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("ko-KR").format(price) + "원";

  return (
    <main className="flex min-h-dvh flex-col pb-24">
      {/* Header */}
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

        {/* Sort */}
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

        {/* Filter */}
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

      {/* Course List */}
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

      {/* Infinite scroll sentinel */}
      <div ref={observerRef} className="flex justify-center py-4">
        {loading && (
          <span className="text-sm text-gray-400">불러오는 중...</span>
        )}
      </div>

      {/* Enroll Button */}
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
