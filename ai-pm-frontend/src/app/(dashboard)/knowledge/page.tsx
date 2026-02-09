"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Plus,
  Search,
  BookOpen,
  Trash2,
  Database,
  RefreshCw,
  FileText,
  MoreVertical,
  Eye,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api";

// 知识分类配置
const categoryConfig: Record<string, { label: string; color: string }> = {
  pm_methodology: { label: "产品方法论", color: "bg-blue-500/20 text-blue-500" },
  requirement_analysis: { label: "需求分析", color: "bg-green-500/20 text-green-500" },
  market_analysis: { label: "市场分析", color: "bg-purple-500/20 text-purple-500" },
  competitor_analysis: { label: "竞品分析", color: "bg-orange-500/20 text-orange-500" },
  business_model: { label: "商业模式", color: "bg-pink-500/20 text-pink-500" },
  tech_assessment: { label: "技术评估", color: "bg-cyan-500/20 text-cyan-500" },
  risk_management: { label: "风险管理", color: "bg-red-500/20 text-red-500" },
  industry_report: { label: "行业报告", color: "bg-yellow-500/20 text-yellow-500" },
  other: { label: "其他", color: "bg-gray-500/20 text-gray-500" },
};

interface KnowledgeDocument {
  id: string;
  title: string;
  content: string;
  category: string;
  source?: string;
  chunkIndex: number;
  parentId?: string;
  createdAt: string;
}

interface KnowledgeStats {
  total: number;
  byCategory: Record<string, number>;
  withEmbedding: number;
}

export default function KnowledgePage() {
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [filteredDocs, setFilteredDocs] = useState<KnowledgeDocument[]>([]);
  const [stats, setStats] = useState<KnowledgeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<KnowledgeDocument | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);

  // 新文档表单
  const [newDoc, setNewDoc] = useState({
    title: "",
    content: "",
    category: "pm_methodology",
    source: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = documents;
    if (searchQuery) {
      filtered = filtered.filter(
        (doc) =>
          doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.content.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (categoryFilter !== "all") {
      filtered = filtered.filter((doc) => doc.category === categoryFilter);
    }
    setFilteredDocs(filtered);
  }, [documents, searchQuery, categoryFilter]);

  const fetchData = async () => {
    try {
      const [docsRes, statsRes] = await Promise.all([
        api.knowledge.list(),
        api.knowledge.stats(),
      ]);
      if (docsRes.success) {
        setDocuments((docsRes.data as KnowledgeDocument[]) || []);
      }
      if (statsRes.success) {
        setStats(statsRes.data as KnowledgeStats);
      }
    } catch (error) {
      console.error("获取知识库数据失败:", error);
      toast.error("获取知识库数据失败");
    } finally {
      setIsLoading(false);
    }
  };

  // 初始化知识库
  const handleInit = async () => {
    setIsInitializing(true);
    try {
      const res = await api.knowledge.init();
      if (res.success) {
        toast.success(res.message || "知识库初始化成功");
        fetchData();
      } else {
        toast.error(res.message || "初始化失败");
      }
    } catch {
      toast.error("初始化失败");
    } finally {
      setIsInitializing(false);
    }
  };

  // 添加文档
  const handleAddDocument = async () => {
    if (!newDoc.title || !newDoc.content) {
      toast.error("请填写标题和内容");
      return;
    }
    try {
      const res = await api.knowledge.add(newDoc);
      if (res.success) {
        toast.success("文档添加成功");
        setIsAddDialogOpen(false);
        setNewDoc({ title: "", content: "", category: "pm_methodology", source: "" });
        fetchData();
      } else {
        toast.error(res.message || "添加失败");
      }
    } catch {
      toast.error("添加失败");
    }
  };

  // 删除文档
  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这个文档吗？")) return;
    try {
      const res = await api.knowledge.delete(id);
      if (res.success) {
        toast.success("删除成功");
        setDocuments(documents.filter((doc) => doc.id !== id));
      } else {
        toast.error(res.message || "删除失败");
      }
    } catch {
      toast.error("删除失败");
    }
    setActiveMenu(null);
  };

  // 查看文档详情
  const handleView = (doc: KnowledgeDocument) => {
    setSelectedDoc(doc);
    setIsViewDialogOpen(true);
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
            知识库
          </h1>
          <p className="text-muted-foreground mt-1">
            管理 RAG 知识库，为 AI 分析提供专业知识支持
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleInit}
            disabled={isInitializing}
          >
            {isInitializing ? (
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Database className="w-4 h-4 mr-2" />
            )}
            初始化知识库
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 glow-primary">
                <Plus className="w-4 h-4 mr-2" />
                添加文档
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>添加知识文档</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <label className="text-sm font-medium">标题</label>
                  <Input
                    placeholder="文档标题"
                    value={newDoc.title}
                    onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">分类</label>
                  <Select
                    value={newDoc.category}
                    onValueChange={(v) => setNewDoc({ ...newDoc, category: v })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryConfig).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">来源（可选）</label>
                  <Input
                    placeholder="知识来源，如书籍、网站等"
                    value={newDoc.source}
                    onChange={(e) => setNewDoc({ ...newDoc, source: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">内容</label>
                  <Textarea
                    placeholder="知识内容..."
                    value={newDoc.content}
                    onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })}
                    className="mt-1 min-h-[200px]"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    取消
                  </Button>
                  <Button onClick={handleAddDocument}>添加</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="glass border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">总文档数</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.withEmbedding}</p>
                  <p className="text-xs text-muted-foreground">已向量化</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {Object.keys(stats.byCategory).length}
                  </p>
                  <p className="text-xs text-muted-foreground">分类数</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <Database className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {stats.total > 0 ? Math.round((stats.withEmbedding / stats.total) * 100) : 0}%
                  </p>
                  <p className="text-xs text-muted-foreground">向量化率</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 筛选栏 */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索文档..."
            className="pl-10 bg-muted/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-muted/50">
            <SelectValue placeholder="分类筛选" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部分类</SelectItem>
            {Object.entries(categoryConfig).map(([key, { label }]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 文档列表 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-muted/50 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredDocs.length === 0 ? (
        <Card className="glass border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BookOpen className="w-16 h-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {searchQuery || categoryFilter !== "all" ? "没有找到匹配的文档" : "知识库为空"}
            </h3>
            <p className="text-muted-foreground mb-6 text-center">
              {searchQuery || categoryFilter !== "all"
                ? "尝试调整搜索条件或筛选器"
                : "点击「初始化知识库」导入预设知识，或手动添加文档"}
            </p>
            {!searchQuery && categoryFilter === "all" && (
              <Button onClick={handleInit} disabled={isInitializing}>
                <Database className="w-4 h-4 mr-2" />
                初始化知识库
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => {
            const category = categoryConfig[doc.category] || categoryConfig.other;
            return (
              <Card
                key={doc.id}
                className="glass border-border/50 hover:border-primary/30 transition-all group relative"
              >
                <CardContent className="p-5">
                  {/* 操作菜单 */}
                  <div className="absolute top-3 right-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setActiveMenu(activeMenu === doc.id ? null : doc.id)}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                    {activeMenu === doc.id && (
                      <div className="absolute right-0 top-10 w-32 bg-popover border border-border rounded-lg shadow-lg py-1 z-10">
                        <button
                          onClick={() => handleView(doc)}
                          className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors w-full"
                        >
                          <Eye className="w-4 h-4" />
                          查看详情
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted transition-colors w-full"
                        >
                          <Trash2 className="w-4 h-4" />
                          删除
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3" onClick={() => handleView(doc)}>
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <Badge className={category.color}>{category.label}</Badge>
                    </div>

                    <div>
                      <h3 className="font-semibold font-[family-name:var(--font-display)] group-hover:text-primary transition-colors line-clamp-1 cursor-pointer">
                        {doc.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {doc.content}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border/50">
                      <span>{doc.source || "未知来源"}</span>
                      <span>{formatDate(doc.createdAt)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* 查看文档详情对话框 */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedDoc?.title}</DialogTitle>
          </DialogHeader>
          {selectedDoc && (
            <div className="space-y-4 mt-4">
              <div className="flex gap-2">
                <Badge className={categoryConfig[selectedDoc.category]?.color || categoryConfig.other.color}>
                  {categoryConfig[selectedDoc.category]?.label || "其他"}
                </Badge>
                {selectedDoc.source && (
                  <Badge variant="outline">来源: {selectedDoc.source}</Badge>
                )}
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap text-sm bg-muted/50 p-4 rounded-lg">
                  {selectedDoc.content}
                </pre>
              </div>
              <div className="text-xs text-muted-foreground">
                创建时间: {formatDate(selectedDoc.createdAt)}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
