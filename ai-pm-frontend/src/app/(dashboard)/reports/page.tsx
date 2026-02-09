"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  FileText,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

interface Report {
  id: string;
  ideaId: string;
  ideaName: string;
  status: string;
  progress: number;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  pending: { label: "待分析", variant: "secondary", icon: <Clock className="w-3 h-3" /> },
  analyzing: { label: "分析中", variant: "default", icon: <Sparkles className="w-3 h-3" /> },
  completed: { label: "已完成", variant: "outline", icon: <CheckCircle2 className="w-3 h-3" /> },
  failed: { label: "失败", variant: "destructive", icon: <AlertCircle className="w-3 h-3" /> },
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem("token");
      // 获取所有创意，然后获取其分析报告
      const res = await fetch("http://localhost:3001/ideas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        // 模拟报告数据（实际应该从后端获取）
        const reportList = data.data
          .filter((idea: { status: string }) => idea.status !== "draft")
          .map((idea: { id: string; name: string; status: string; createdAt: string }) => ({
            id: idea.id,
            ideaId: idea.id,
            ideaName: idea.name,
            status: idea.status,
            progress: idea.status === "completed" ? 100 : idea.status === "analyzing" ? 50 : 0,
            createdAt: idea.createdAt,
          }));
        setReports(reportList);
      }
    } catch (error) {
      console.error("获取报告列表失败:", error);
      toast.error("获取报告列表失败");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
          分析报告
        </h1>
        <p className="text-muted-foreground mt-1">
          查看所有 AI 生成的分析报告
        </p>
      </div>

      {/* 报告列表 */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">还没有分析报告</h3>
            <p className="text-muted-foreground mb-6 text-center">
              创建创意并开始 AI 分析后，报告将显示在这里
            </p>
            <Link href="/ideas/new">
              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                创建新创意
              </button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const status = statusConfig[report.status] || statusConfig.pending;
            return (
              <Link key={report.id} href={`/ideas/${report.ideaId}`}>
                <Card className="glass border-border/50 hover:border-primary/30 transition-all group">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
                          <FileText className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                          <h3 className="font-semibold font-[family-name:var(--font-display)] group-hover:text-primary transition-colors">
                            {report.ideaName}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            创建于 {formatDate(report.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={status.variant} className="flex items-center gap-1">
                          {status.icon}
                          {status.label}
                        </Badge>
                        <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
