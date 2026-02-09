"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Lightbulb,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  MoreVertical,
  Trash2,
  Edit,
  Eye,
} from "lucide-react";

interface Idea {
  id: string;
  name: string;
  description: string;
  status: string;
  industry: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
  draft: { label: "草稿", variant: "secondary", icon: <Clock className="w-3 h-3" /> },
  analyzing: { label: "分析中", variant: "default", icon: <Sparkles className="w-3 h-3" /> },
  completed: { label: "已完成", variant: "outline", icon: <CheckCircle2 className="w-3 h-3" /> },
  failed: { label: "失败", variant: "destructive", icon: <AlertCircle className="w-3 h-3" /> },
};

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    fetchIdeas();
  }, []);

  useEffect(() => {
    let filtered = ideas;
    if (searchQuery) {
      filtered = filtered.filter(
        (idea) =>
          idea.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          idea.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (statusFilter !== "all") {
      filtered = filtered.filter((idea) => idea.status === statusFilter);
    }
    setFilteredIdeas(filtered);
  }, [ideas, searchQuery, statusFilter]);

  const fetchIdeas = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3001/ideas", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setIdeas(data.data || []);
      }
    } catch (error) {
      console.error("获取创意列表失败:", error);
      toast.error("获取创意列表失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这个创意吗？")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3001/ideas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        toast.success("删除成功");
        setIdeas(ideas.filter((idea) => idea.id !== id));
      } else {
        toast.error(data.message || "删除失败");
      }
    } catch {
      toast.error("删除失败");
    }
    setActiveMenu(null);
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
            我的创意
          </h1>
          <p className="text-muted-foreground mt-1">
            管理和分析您的产品创意
          </p>
        </div>
        <Link href="/ideas/new">
          <Button className="bg-primary hover:bg-primary/90 glow-primary">
            <Plus className="w-4 h-4 mr-2" />
            新建创意
          </Button>
        </Link>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索创意..."
            className="pl-10 bg-muted/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-muted/50">
            <SelectValue placeholder="状态筛选" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="draft">草稿</SelectItem>
            <SelectItem value="analyzing">分析中</SelectItem>
            <SelectItem value="completed">已完成</SelectItem>
            <SelectItem value="failed">失败</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 创意列表 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-48 bg-muted/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Lightbulb className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {searchQuery || statusFilter !== "all" ? "没有找到匹配的创意" : "还没有创意"}
            </h3>
            <p className="text-muted-foreground mb-6 text-center">
              {searchQuery || statusFilter !== "all"
                ? "尝试调整搜索条件或筛选器"
                : "开始创建您的第一个产品创意吧！"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Link href="/ideas/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  创建第一个创意
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIdeas.map((idea) => {
            const status = statusConfig[idea.status] || statusConfig.draft;
            return (
              <Card
                key={idea.id}
                className="glass border-border/50 hover:border-primary/30 transition-all group relative"
              >
                <CardContent className="p-5">
                  {/* 操作菜单 */}
                  <div className="absolute top-3 right-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setActiveMenu(activeMenu === idea.id ? null : idea.id)}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                    {activeMenu === idea.id && (
                      <div className="absolute right-0 top-10 w-36 bg-popover border border-border rounded-lg shadow-lg py-1 z-10">
                        <Link
                          href={`/ideas/${idea.id}`}
                          className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          查看详情
                        </Link>
                        <Link
                          href={`/ideas/${idea.id}/edit`}
                          className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                          编辑
                        </Link>
                        <button
                          onClick={() => handleDelete(idea.id)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors w-full"
                        >
                          <Trash2 className="w-4 h-4" />
                          删除
                        </button>
                      </div>
                    )}
                  </div>

                  <Link href={`/ideas/${idea.id}`}>
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <Lightbulb className="w-5 h-5 text-primary" />
                        </div>
                        <Badge variant={status.variant} className="flex items-center gap-1">
                          {status.icon}
                          {status.label}
                        </Badge>
                      </div>

                      <div>
                        <h3 className="font-semibold font-[family-name:var(--font-display)] group-hover:text-primary transition-colors line-clamp-1">
                          {idea.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {idea.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
                        <span>{idea.industry || "未分类"}</span>
                        <span>{formatDate(idea.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
