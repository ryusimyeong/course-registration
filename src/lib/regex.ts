/**
 * 정규표현식 상수 모듈.
 * 프로젝트 전역에서 사용되는 정규표현식을 한 곳에서 관리한다.
 * 검증 로직(validation.ts)과 입력 포매팅(signup/page.tsx)에서 참조한다.
 */

/** 이메일 형식 검증: 공백/@가 아닌 문자 + @ + 공백/@가 아닌 문자 + . + 공백/@가 아닌 문자 */
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 휴대폰 번호 형식 검증: 010-0000-0000 패턴 */
export const PHONE_REGEX = /^010-\d{4}-\d{4}$/;

/** 숫자가 아닌 문자를 찾는 정규식 (전화번호 입력 시 숫자만 추출하는 데 사용) */
export const DIGITS_ONLY_REGEX = /\D/g;

/** 영문 소문자 포함 여부 확인 */
export const LOWERCASE_REGEX = /[a-z]/;

/** 영문 대문자 포함 여부 확인 */
export const UPPERCASE_REGEX = /[A-Z]/;

/** 숫자(0-9) 포함 여부 확인 */
export const DIGIT_REGEX = /[0-9]/;

/** 특수문자 포함 여부 확인 (키보드에서 입력 가능한 일반 특수문자) */
export const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/;
