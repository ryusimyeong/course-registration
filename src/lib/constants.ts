/**
 * 프로젝트 전역 상수 모듈.
 * 매직 넘버를 제거하고 한 곳에서 관리하여 유지보수성을 높인다.
 */

/** 강의 목록 API 호출 시 한 페이지당 조회 개수 */
export const COURSES_PAGE_SIZE = 10;

/** 강의명 입력 최대 글자수 (HTML maxLength + 검증에서 사용) */
export const COURSE_TITLE_MAX_LENGTH = 100;

/** 비밀번호 최소 길이 */
export const PASSWORD_MIN_LENGTH = 6;

/** 비밀번호 최대 길이 */
export const PASSWORD_MAX_LENGTH = 10;

/**
 * 비밀번호에서 요구하는 최소 문자 유형 수.
 * 영문 소문자, 대문자, 숫자, 특수문자 4가지 중 최소 이 수 이상 조합해야 한다.
 */
export const PASSWORD_MIN_CHAR_TYPES = 2;

/** 토스트 알림 자동 소멸 시간 (밀리초) */
export const TOAST_DURATION_MS = 3000;

/** 사이트 기본 타이틀 */
export const SITE_TITLE = "월부 프론트 과제 - 류시명";
