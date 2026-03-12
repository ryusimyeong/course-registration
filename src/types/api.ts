// ==============================
// Enums
// ==============================

export type UserRole = 'STUDENT' | 'INSTRUCTOR';

export type CourseSortType = 'recent' | 'popular' | 'rate';

// ==============================
// User
// ==============================

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: UserRole;
}

export interface SignupResponse {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  message: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

// ==============================
// Course
// ==============================

export interface CreateCourseRequest {
  title: string;
  description?: string;
  instructorName: string;
  maxStudents: number;
  price: number;
}

export interface Course {
  id: number;
  title: string;
  description?: string;
  instructorName: string;
  maxStudents: number;
  currentStudents: number;
  availableSeats: number;
  isFull: boolean;
  price: number;
  createdAt: string;
}

export interface CourseListParams {
  page?: number;
  size?: number;
  sort?: CourseSortType;
}

export interface Pageable {
  pageNumber: number;
  pageSize: number;
}

export interface CourseListResponse {
  content: Course[];
  pageable: Pageable;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

// ==============================
// Enrollment
// ==============================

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

export interface BatchEnrollRequest {
  courseIds: number[];
}

export interface BatchEnrollSuccess {
  enrollmentId: number;
  courseId: number;
  courseTitle: string;
}

export interface BatchEnrollFailure {
  courseId: number;
  reason: string;
}

export interface BatchEnrollResponse {
  success: BatchEnrollSuccess[];
  failed: BatchEnrollFailure[];
}

// ==============================
// Error
// ==============================

export interface ApiError {
  status: number;
  code: string;
  message: string;
}
