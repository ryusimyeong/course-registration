import type { InputHTMLAttributes } from "react";

/**
 * FormField 프롭스.
 * label + input + error 메시지를 하나의 fieldset으로 묶어 렌더링한다.
 */
interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** input 요소의 id이자 label의 htmlFor에 연결되는 값 */
  fieldId: string;
  /** 라벨에 표시할 텍스트 */
  label: string;
  /** 검증 실패 시 표시할 에러 메시지 (없으면 미표시) */
  error?: string;
}

/**
 * 공통 폼 필드 컴포넌트.
 * 반복되는 fieldset > label + input + error 패턴을 캡슐화한다.
 * login, signup, courses/create 페이지에서 공통으로 사용된다.
 */
export function FormField({
  fieldId,
  label,
  error,
  className,
  ...inputProps
}: FormFieldProps) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-gray-600">
        {label}
      </label>
      <input
        id={fieldId}
        className={
          className ??
          "h-12 rounded-lg border border-gray-300 px-4 text-base outline-none focus:border-gray-500"
        }
        {...inputProps}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </fieldset>
  );
}
