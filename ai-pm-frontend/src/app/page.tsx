"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // 检查登录状态并重定向
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  // 加载状态
  return (
    <div className="min-h-screen bg-background bg-grid bg-glow flex items-center justify-center">
      <div className="text-center animate-fade-in">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center glow-primary animate-pulse">
            <Sparkles className="w-8 h-8 text-primary" />
          </div>
        </div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-gradient mb-2">
          AI PM
        </h1>
        <p className="text-muted-foreground">智能产品分析平台</p>
        <div className="mt-8">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
        </div>
      </div>
    </div>
  );
}
