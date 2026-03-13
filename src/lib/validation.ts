/**
 * 폼 입력값 검증 유틸리티 모듈.
 * 회원가입 페이지 등에서 사용되는 검증 로직을 재사용 가능한 함수로 분리한다.
 * 각 함수는 에러 메시지(string)를 반환하거나, 유효하면 null을 반환한다.
 */

import {
  EMAIL_REGEX,
  PHONE_REGEX,
  LOWERCASE_REGEX,
  UPPERCASE_REGEX,
  DIGIT_REGEX,
  SPECIAL_CHAR_REGEX,
} from "@/lib/regex";
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_CHAR_TYPES,
} from "@/lib/constants";

/** 이메일 검증: 빈 값 체크 → 형식 체크 */
export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return "이메일을 입력해주세요.";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "올바른 이메일 형식이 아닙니다.";
  }
  return null;
}

/** 전화번호 검증: 빈 값 체크 → 010-XXXX-XXXX 형식 체크 */
export function validatePhone(phone: string): string | null {
  if (!phone.trim()) {
    return "휴대폰 번호를 입력해주세요.";
  }
  if (!PHONE_REGEX.test(phone)) {
    return "올바른 휴대폰 번호 형식이 아닙니다. (예: 010-1234-5678)";
  }
  return null;
}

/**
 * 비밀번호 검증.
 * 1) 빈 값 체크
 * 2) 길이 체크 (PASSWORD_MIN_LENGTH ~ PASSWORD_MAX_LENGTH)
 * 3) 문자 유형 조합 체크 (소문자/대문자/숫자/특수문자 중 최소 2종)
 *
 * 기획서 원본은 "영문 소문자, 대문자, 숫자 중 최소 두 가지"이나,
 * 사용자 요청에 따라 특수문자도 유형에 포함하여 검증한다.
 */
export function validatePassword(password: string): string | null {
  if (!password) {
    return "비밀번호를 입력해주세요.";
  }
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    return `비밀번호는 ${PASSWORD_MIN_LENGTH}~${PASSWORD_MAX_LENGTH}자여야 합니다.`;
  }
  const charTypes = [
    LOWERCASE_REGEX.test(password),
    UPPERCASE_REGEX.test(password),
    DIGIT_REGEX.test(password),
    SPECIAL_CHAR_REGEX.test(password),
  ].filter(Boolean).length;

  if (charTypes < PASSWORD_MIN_CHAR_TYPES) {
    return "영문 소문자, 대문자, 숫자, 특수문자 중 최소 두 가지 이상 조합이 필요합니다.";
  }
  return null;
}

/** 이름 검증: 빈 값(공백만 입력) 체크 */
export function validateName(name: string): string | null {
  if (!name.trim()) {
    return "이름을 입력해주세요.";
  }
  return null;
}
