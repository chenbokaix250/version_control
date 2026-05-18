import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "版本管理 Chat",
  description: "跨平台版本管理查询系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}