import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ThemeTrack · 股票主题追踪助手",
  description: "私有化部署的个人向投资主题监控与资产盘点助手",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
