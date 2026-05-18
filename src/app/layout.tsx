import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DailyHub - 日历 · 待办 · 日程 · 笔记",
  description: "集日历、待办事项、日程安排、笔记于一体的个人时间管理应用",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
