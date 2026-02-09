"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    // 检查登录状态
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-background">
      {/* 桌面端侧边栏 */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      {/* 主内容区 */}
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 p-4 lg:p-6 bg-grid bg-glow">
          {children}
        </main>
      </div>
    </div>
  );
}
