import { useState, useCallback } from "react";

/**
 * 폼 상태 관리 커스텀 훅.
 * form 값, errors, submitting 상태를 한 곳에서 관리하며,
 * 입력값 변경 시 해당 필드의 에러를 자동으로 지워준다.
 *
 * @template T - 폼 필드들의 타입 (Record<string, string> 등)
 * @param initialValues - 폼 초기값 객체
 */
export function useForm<T extends Record<string, string>>(initialValues: T) {
  const [form, setForm] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  /** 일반 텍스트 input의 onChange 핸들러. name 속성 기반으로 폼 값을 업데이트한다. */
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => {
        if (!prev[name]) {
          return prev;
        }
        const next = { ...prev };
        delete next[name];
        return next;
      });
    },
    [],
  );

  /**
   * 특정 필드의 값을 직접 설정한다.
   * handleChange로 처리할 수 없는 커스텀 포매팅(전화번호, 숫자 등)에 사용한다.
   */
  const setField = useCallback((name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  /** 폼 전체를 초기값으로 리셋한다. */
  const reset = useCallback(() => {
    setForm(initialValues);
    setErrors({});
  }, [initialValues]);

  return {
    form,
    errors,
    setErrors,
    submitting,
    setSubmitting,
    handleChange,
    setField,
    reset,
  };
}
