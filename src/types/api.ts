/**
 * API 타입 정의 모듈.
 *
 * 백엔드 API 명세에 대응하는 TypeScript 인터페이스를 정의한다.
 * 요청(Request)과 응답(Response) 타입을 분리하여
 * 프론트엔드 코드에서 타입 안전성을 보장한다.
 */

// ==============================
// Enums (열거형)
// ==============================

/** 사용자 역할: 수강생(STUDENT) 또는 강사(INSTRUCTOR) */
export type UserRole = "STUDENT" | "INSTRUCTOR";

/** 강의 목록 정렬 기준: 최신순 / 인기순(신청자 많은순) / 신청률순 */
export type CourseSortType = "recent" | "popular" | "rate";

// ==============================
// User (사용자)
// ==============================

/** 회원가입 요청 본문 */
export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: UserRole;
}

/** 회원가입 성공 응답 */
export interface SignupResponse {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  message: string;
}

/** 로그인 요청 본문 */
export interface LoginRequest {
  email: string;
  password: string;
}

/** 사용자 정보 (로그인 응답 내 user 필드, 스토어에서 관리) */
export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
}

/** 로그인 성공 응답 (JWT 토큰 + 사용자 정보) */
export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

// ==============================
// Course (강의)
// ==============================

/** 강의 개설 요청 본문 */
export interface CreateCourseRequest {
  title: string;
  /** 강의 설명 (선택 필드 — UI에서는 생략) */
  description?: string;
  instructorName: string;
  maxStudents: number;
  price: number;
}

/** 강의 정보 (목록 조회 시 각 항목) */
export interface Course {
  id: number;
  title: string;
  description?: string;
  instructorName: string;
  /** 최대 수강 인원 */
  maxStudents: number;
  /** 현재 수강 인원 */
  currentStudents: number;
  /** 남은 수강 가능 인원 */
  availableSeats: number;
  /** 수강 정원 마감 여부 */
  isFull: boolean;
  price: number;
  createdAt: string;
}

/** 강의 목록 API 쿼리 파라미터 */
export interface CourseListParams {
  page?: number;
  size?: number;
  sort?: CourseSortType;
}

/** Spring Pageable 페이지 정보 */
export interface Pageable {
  pageNumber: number;
  pageSize: number;
}

/** 강의 목록 API 응답 (Spring Page 구조) */
export interface CourseListResponse {
  content: Course[];
  pageable: Pageable;
  totalElements: number;
  totalPages: number;
  /** 첫 페이지 여부 */
  first: boolean;
  /** 마지막 페이지 여부 (무한 스크롤 종료 판단에 사용) */
  last: boolean;
}

// ==============================
// Enrollment (수강 신청)
// ==============================

/** 단건 수강 신청 성공 응답 */
export interface EnrollResponse {
  enrollmentId: number;
  courseId: number;
  courseTitle: string;
  instructorName: string;
  userId: number;
  userName: string;
  enrolledAt: string;
  message: string;
}

/** 배치(복수) 수강 신청 요청 본문 */
export interface BatchEnrollRequest {
  courseIds: number[];
}

/** 배치 수강 신청 성공 항목 */
export interface BatchEnrollSuccess {
  enrollmentId: number;
  courseId: number;
  courseTitle: string;
}

/** 배치 수강 신청 실패 항목 */
export interface BatchEnrollFailure {
  courseId: number;
  /** 실패 사유 (정원 초과, 중복 신청 등) */
  reason: string;
}

/** 배치 수강 신청 응답 (성공/실패 항목을 분리하여 반환) */
export interface BatchEnrollResponse {
  success: BatchEnrollSuccess[];
  failed: BatchEnrollFailure[];
}

// ==============================
// Error (에러)
// ==============================

/** API 에러 응답 본문 구조 */
export interface ApiError {
  status: number;
  code: string;
  message: string;
}
