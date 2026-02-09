"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Lightbulb,
  FileText,
  TrendingUp,
  Plus,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface Idea {
  id: string;
  name: string;
  description: string;
  status: string;
  createdAt: string;
}

interface Stats {
  totalIdeas: number;
  analyzedIdeas: number;
  pendingIdeas: number;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  draft: { label: "草稿", variant: "secondary", icon: <Clock className="w-3 h-3" /> },
  analyzing: { label: "分析中", variant: "default", icon: <Sparkles className="w-3 h-3" /> },
  completed: { label: "已完成", variant: "outline", icon: <CheckCircle2 className="w-3 h-3" /> },
  failed: { label: "失败", variant: "destructive", icon: <AlertCircle className="w-3 h-3" /> },
};

export default function DashboardPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [stats, setStats] = useState<Stats>({ totalIdeas: 0, analyzedIdeas: 0, pendingIdeas: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/ideas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        const ideaList = data.data || [];
        setIdeas(ideaList.slice(0, 5));
        setStats({
          totalIdeas: ideaList.length,
          analyzedIdeas: ideaList.filter((i: Idea) => i.status === "completed").length,
          pendingIdeas: ideaList.filter((i: Idea) => i.status === "draft" || i.status === "analyzing").length,
        });
      }
    } catch (error) {
      console.error("获取数据失败:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const completionRate = stats.totalIdeas > 0
    ? Math.round((stats.analyzedIdeas / stats.totalIdeas) * 100)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
            仪表盘
          </h1>
          <p className="text-muted-foreground mt-1">
            欢迎回来，查看您的创意分析概览
          </p>
        </div>
        <Link href="/ideas/new">
          <Button className="bg-primary hover:bg-primary/90 glow-primary">
            <Plus className="w-4 h-4 mr-2" />
            新建创意
          </Button>
        </Link>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              总创意数
            </CardTitle>
            <Lightbulb className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-[family-name:var(--font-display)]">
              {isLoading ? "-" : stats.totalIdeas}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              您提交的所有创意
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              已分析
            </CardTitle>
            <FileText className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-[family-name:var(--font-display)]">
              {isLoading ? "-" : stats.analyzedIdeas}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              已完成 AI 分析的创意
            </p>
          </CardContent>
        </Card>

        <Card className="glass border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              完成率
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-[family-name:var(--font-display)]">
              {isLoading ? "-" : `${completionRate}%`}
            </div>
            <Progress value={completionRate} className="mt-2 h-1.5" />
          </CardContent>
        </Card>
      </div>

      {/* 最近创意 */}
      <Card className="glass border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-[family-name:var(--font-display)]">
              最近创意
            </CardTitle>
            <CardDescription>
              您最近提交的产品创意
            </CardDescription>
          </div>
          <Link href="/ideas">
            <Button variant="ghost" size="sm" className="text-primary">
              查看全部
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-muted/50 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : ideas.length === 0 ? (
            <div className="text-center py-12">
              <Lightbulb className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">还没有创意，开始您的第一个吧！</p>
              <Link href="/ideas/new">
                <Button variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  创建第一个创意
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {ideas.map((idea) => {
                const status = statusConfig[idea.status] || statusConfig.draft;
                return (
                  <Link
                    key={idea.id}
                    href={`/ideas/${idea.id}`}
                    className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate group-hover:text-primary transition-colors">
                        {idea.name}
                      </h3>
                      <p className="text-sm text-muted-foreground truncate mt-0.5">
                        {idea.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 ml-4">
                      <Badge variant={status.variant} className="flex items-center gap-1">
                        {status.icon}
                        {status.label}
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 快速操作 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="glass border-border/50 hover:border-primary/50 transition-colors cursor-pointer group">
          <Link href="/ideas/new">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center group-hover:glow-primary transition-all">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold font-[family-name:var(--font-display)]">
                  AI 创意分析
                </h3>
                <p className="text-sm text-muted-foreground">
                  提交新创意，获取全方位 AI 分析报告
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="glass border-border/50 hover:border-accent/50 transition-colors cursor-pointer group">
          <Link href="/reports">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center group-hover:glow-accent transition-all">
                <FileText className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold font-[family-name:var(--font-display)]">
                  查看报告
                </h3>
                <p className="text-sm text-muted-foreground">
                  浏览所有分析报告，导出 PRD 和 BP
                </p>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  );
}
