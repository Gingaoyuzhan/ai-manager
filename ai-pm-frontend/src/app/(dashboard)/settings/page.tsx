"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Mail, Save } from "lucide-react";

interface UserProfile {
  id: string;
  email: string;
  nickname: string;
  avatar?: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nickname: "",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsed = JSON.parse(userData);
      setUser(parsed);
      setFormData({ nickname: parsed.nickname || "" });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/user/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        const updatedUser = { ...user, ...formData };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser as UserProfile);
        toast.success("设置已保存");
      } else {
        toast.error(data.message || "保存失败");
      }
    } catch {
      toast.error("保存失败，请稍后重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
          设置
        </h1>
        <p className="text-muted-foreground mt-1">
          管理您的账户设置和偏好
        </p>
      </div>

      {/* 个人信息 */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            个人信息
          </CardTitle>
          <CardDescription>
            更新您的个人资料信息
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 头像 */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl font-bold">
                {user?.nickname?.charAt(0) || "U"}
              </div>
              <div>
                <p className="font-medium">{user?.nickname || "用户"}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            {/* 邮箱（只读） */}
            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                邮箱地址
              </Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ""}
                className="bg-muted/50"
                disabled
              />
              <p className="text-xs text-muted-foreground">邮箱地址不可修改</p>
            </div>

            {/* 昵称 */}
            <div className="space-y-2">
              <Label htmlFor="nickname" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                昵称
              </Label>
              <Input
                id="nickname"
                type="text"
                placeholder="您的昵称"
                className="bg-muted/50"
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  保存中...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  保存更改
                </span>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* 关于 */}
      <Card className="glass border-border/50">
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            关于
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p><strong>AI PM</strong> - 智能产品分析平台</p>
          <p>版本: 1.0.0</p>
          <p>AI 驱动的产品创意分析与管理平台，帮助您验证想法、分析市场、生成专业文档。</p>
        </CardContent>
      </Card>
    </div>
  );
}
