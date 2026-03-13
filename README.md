This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 수강 내역 관리

현재 백엔드 API에 사용자별 수강 내역을 조회하는 엔드포인트가 없기 때문에, 수강 신청 성공 시 클라이언트(localStorage)에서 `userId`와 `courseId`를 매핑하여 저장합니다.

- 저장 키: `enrollments_{userId}` (예: `enrollments_1`)
- 저장 값: 수강 신청한 강의 ID 배열 (예: `[1, 3, 5]`)
- 회원별로 별도 저장되므로 같은 브라우저에서 다른 계정으로 로그인해도 구분됨
- 한계: localStorage 기반이므로 다른 기기/브라우저에서는 동기화되지 않음. 추후 서버 API가 추가되면 대체 필요

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
