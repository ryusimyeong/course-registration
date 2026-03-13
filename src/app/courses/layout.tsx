import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "강의 목록",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
