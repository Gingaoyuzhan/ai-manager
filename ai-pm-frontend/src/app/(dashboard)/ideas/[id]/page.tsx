"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  ArrowLeft,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  Edit,
  Target,
  Users,
  Lightbulb,
  BarChart3,
} from "lucide-react";
import {
  OverallScoreCard,
  DemandValidationCard,
  MarketAnalysisCard,
  TechAnalysisCard,
  RiskAssessmentCard,
  KanoAnalysisCard,
  RecommendationsCard,
  type AnalysisReport,
} from "@/components/analysis/report-visualization";

interface Idea {
  id: string;
  name: string;
  description: string;
  targetUsers: string;
  problem: string;
  solution: string;
  industry: string;
  businessModel: string;
  status: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  draft: { label: "草稿", variant: "secondary", icon: <Clock className="w-4 h-4" /> },
  analyzing: { label: "分析中", variant: "default", icon: <Sparkles className="w-4 h-4" /> },
  completed: { label: "已完成", variant: "outline", icon: <CheckCircle2 className="w-4 h-4" /> },
  failed: { label: "失败", variant: "destructive", icon: <AlertCircle className="w-4 h-4" /> },
};

export default function IdeaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [idea, setIdea] = useState<Idea | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      // 获取创意详情
      const ideaRes = await fetch(`http://localhost:3001/ideas/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const ideaData = await ideaRes.json();
      if (ideaData.success) {
        setIdea(ideaData.data);
      }

      // 获取分析报告
      const reportRes = await fetch(`http://localhost:3001/analysis/${id}/report`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const reportData = await reportRes.json();
      if (reportData.success) {
        setReport(reportData.data);
      }
    } catch (error) {
      console.error("获取数据失败:", error);
      toast.error("获取数据失败");
    } finally {
      setIsLoading(false);
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3001/analysis/${id}/start`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success("AI 分析已启动！");
        // 轮询获取进度
        const pollInterval = setInterval(async () => {
          const reportRes = await fetch(`http://localhost:3001/analysis/${id}/report`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const reportData = await reportRes.json();
          if (reportData.success && reportData.data) {
            setReport(reportData.data);
            // 检查是否完成
            const ideaRes = await fetch(`http://localhost:3001/ideas/${id}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const ideaData = await ideaRes.json();
            if (ideaData.success) {
              setIdea(ideaData.data);
              if (ideaData.data.status === "completed" || ideaData.data.status === "failed") {
                clearInterval(pollInterval);
                setIsAnalyzing(false);
                if (ideaData.data.status === "completed") {
                  toast.success("分析完成！");
                }
              }
            }
          }
        }, 3000);
      } else {
        toast.error(data.message || "启动分析失败");
        setIsAnalyzing(false);
      }
    } catch {
      toast.error("启动分析失败");
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-32 bg-muted/50 rounded animate-pulse" />
        <div className="h-48 bg-muted/50 rounded-xl animate-pulse" />
        <div className="h-96 bg-muted/50 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">创意不存在或已被删除</p>
        <Link href="/ideas">
          <Button variant="outline" className="mt-4">
            返回创意列表
          </Button>
        </Link>
      </div>
    );
  }

  const status = statusConfig[idea.status] || statusConfig.draft;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 返回按钮 */}
      <Link
        href="/ideas"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回创意列表
      </Link>

      {/* 创意头部信息 */}
      <Card className="glass border-border/50">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Lightbulb className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                    {idea.name}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={status.variant} className="flex items-center gap-1">
                      {status.icon}
                      {status.label}
                    </Badge>
                    {idea.industry && (
                      <Badge variant="outline">{idea.industry}</Badge>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-muted-foreground mt-4">{idea.description}</p>
            </div>

            <div className="flex gap-2">
              <Link href={`/ideas/${id}/edit`}>
                <Button variant="outline" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  编辑
                </Button>
              </Link>
              {idea.status === "draft" && (
                <Button
                  size="sm"
                  className="bg-primary hover:bg-primary/90"
                  onClick={startAnalysis}
                  disabled={isAnalyzing}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {isAnalyzing ? "分析中..." : "开始分析"}
                </Button>
              )}
            </div>
          </div>

          {/* 分析进度 */}
          {(idea.status === "analyzing" || isAnalyzing) && (
            <div className="mt-6 p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">AI 分析进度</span>
                <span className="text-sm text-muted-foreground">
                  {report?.overallScore ? "分析中..." : "准备中..."}
                </span>
              </div>
              <Progress value={report?.overallScore ? 50 : 10} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 创意详情和分析报告 */}
      <Tabs defaultValue={idea.status === "completed" ? "analysis" : "details"} className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="details">创意详情</TabsTrigger>
          <TabsTrigger value="analysis" disabled={!report || idea.status === "draft"}>
            分析报告
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 目标用户 */}
            <Card className="glass border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  目标用户
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {idea.targetUsers || "未填写"}
                </p>
              </CardContent>
            </Card>

            {/* 商业模式 */}
            <Card className="glass border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-accent" />
                  商业模式
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {idea.businessModel || "未填写"}
                </p>
              </CardContent>
            </Card>

            {/* 解决的问题 */}
            <Card className="glass border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Target className="w-4 h-4 text-destructive" />
                  解决的问题
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {idea.problem || "未填写"}
                </p>
              </CardContent>
            </Card>

            {/* 解决方案 */}
            <Card className="glass border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-chart-3" />
                  解决方案
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {idea.solution || "未填写"}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-4">
          {report && idea.status === "completed" ? (
            <div className="space-y-4">
              {/* 综合评分 */}
              <OverallScoreCard report={report} />

              {/* 详细分析 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {report.demandValidation && (
                  <DemandValidationCard data={report.demandValidation} />
                )}
                {report.marketAnalysis && (
                  <MarketAnalysisCard data={report.marketAnalysis} />
                )}
                {report.techAnalysis && (
                  <TechAnalysisCard data={report.techAnalysis} />
                )}
                {report.riskAssessment && (
                  <RiskAssessmentCard data={report.riskAssessment} />
                )}
                {report.kanoAnalysis && (
                  <KanoAnalysisCard data={report.kanoAnalysis} />
                )}
                {report.recommendations && (
                  <RecommendationsCard data={report.recommendations} />
                )}
              </div>
            </div>
          ) : (
            <Card className="glass border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <Sparkles className="w-16 h-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {idea.status === "analyzing" || isAnalyzing ? "AI 正在分析中..." : "尚未开始分析"}
                </h3>
                <p className="text-muted-foreground text-center mb-4">
                  {idea.status === "analyzing" || isAnalyzing
                    ? "请稍候，AI 正在为您的创意生成详细分析报告"
                    : "点击「开始分析」按钮，让 AI 为您的创意进行全方位分析"}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
