# 코딩 컨벤션

## 중괄호 필수

모든 `if`, `else if`, `else` 문에 반드시 중괄호 `{}`를 사용한다. 한 줄짜리 구문이라도 중괄호를 생략하지 않는다.

```ts
// 잘못된 예
if (!value) return;
if (a) doA();
else doB();

// 올바른 예
if (!value) {
  return;
}
if (a) {
  doA();
} else {
  doB();
}
```
