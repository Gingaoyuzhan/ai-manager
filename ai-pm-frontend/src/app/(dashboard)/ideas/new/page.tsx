"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, Save } from "lucide-react";
import Link from "next/link";

const industries = [
  "互联网/科技",
  "电子商务",
  "金融/支付",
  "教育/培训",
  "医疗/健康",
  "文化/娱乐",
  "社交/通讯",
  "企业服务",
  "物流/供应链",
  "其他",
];

const businessModels = [
  "SaaS 订阅",
  "交易佣金",
  "广告收入",
  "增值服务",
  "硬件销售",
  "授权许可",
  "混合模式",
  "其他",
];

export default function NewIdeaPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    targetUsers: "",
    problem: "",
    solution: "",
    industry: "",
    businessModel: "",
  });

  const handleSubmit = async (e: React.FormEvent, startAnalysis = false) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/ideas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        if (startAnalysis) {
          // 开始 AI 分析
          await fetch(`http://localhost:3001/analysis/${data.data.id}/start`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          });
          toast.success("创意已创建，AI 分析已启动！");
        } else {
          toast.success("创意已保存为草稿");
        }
        router.push(`/ideas/${data.data.id}`);
      } else {
        toast.error(data.message || "创建失败");
      }
    } catch {
      toast.error("创建失败，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* 返回按钮 */}
      <Link
        href="/ideas"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回创意列表
      </Link>

      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
          新建创意
        </h1>
        <p className="text-muted-foreground mt-1">
          描述您的产品创意，AI 将为您进行全方位分析
        </p>
      </div>

      <form onSubmit={(e) => handleSubmit(e, false)}>
        <Card className="glass border-border/50">
          <CardHeader>
            <CardTitle className="font-[family-name:var(--font-display)]">
              基本信息
            </CardTitle>
            <CardDescription>
              填写创意的基本信息，帮助 AI 更好地理解您的想法
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 创意名称 */}
            <div className="space-y-2">
              <Label htmlFor="name">创意名称 *</Label>
              <Input
                id="name"
                placeholder="例如：智能健身助手 App"
                className="bg-muted/50"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>

            {/* 创意描述 */}
            <div className="space-y-2">
              <Label htmlFor="description">创意描述 *</Label>
              <Textarea
                id="description"
                placeholder="简要描述您的产品创意，包括核心功能和价值主张..."
                className="bg-muted/50 min-h-24"
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                required
              />
            </div>

            {/* 目标用户 */}
            <div className="space-y-2">
              <Label htmlFor="targetUsers">目标用户</Label>
              <Input
                id="targetUsers"
                placeholder="例如：25-35岁的健身爱好者"
                className="bg-muted/50"
                value={formData.targetUsers}
                onChange={(e) => updateField("targetUsers", e.target.value)}
              />
            </div>

            {/* 解决的问题 */}
            <div className="space-y-2">
              <Label htmlFor="problem">解决的问题</Label>
              <Textarea
                id="problem"
                placeholder="描述您的产品要解决的核心问题或痛点..."
                className="bg-muted/50 min-h-20"
                value={formData.problem}
                onChange={(e) => updateField("problem", e.target.value)}
              />
            </div>

            {/* 解决方案 */}
            <div className="space-y-2">
              <Label htmlFor="solution">解决方案</Label>
              <Textarea
                id="solution"
                placeholder="描述您的产品如何解决上述问题..."
                className="bg-muted/50 min-h-20"
                value={formData.solution}
                onChange={(e) => updateField("solution", e.target.value)}
              />
            </div>

            {/* 行业和商业模式 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>所属行业</Label>
                <Select
                  value={formData.industry}
                  onValueChange={(value) => updateField("industry", value)}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="选择行业" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>商业模式</Label>
                <Select
                  value={formData.businessModel}
                  onValueChange={(value) => updateField("businessModel", value)}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="选择商业模式" />
                  </SelectTrigger>
                  <SelectContent>
                    {businessModels.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <Button
            type="submit"
            variant="outline"
            className="flex-1"
            disabled={isLoading}
          >
            <Save className="w-4 h-4 mr-2" />
            保存草稿
          </Button>
          <Button
            type="button"
            className="flex-1 bg-primary hover:bg-primary/90 glow-primary"
            disabled={isLoading}
            onClick={(e) => handleSubmit(e, true)}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                处理中...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                保存并开始 AI 分析
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
