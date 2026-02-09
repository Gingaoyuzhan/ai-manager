// API 基础配置
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// 获取认证 token
function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

// 通用请求方法
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string }> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API 请求失败:", error);
    return { success: false, message: "网络错误，请稍后重试" };
  }
}

// API 服务
export const api = {
  // 认证相关
  auth: {
    login: (email: string, password: string) =>
      request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    register: (email: string, password: string, nickname: string) =>
      request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password, nickname }),
      }),
  },

  // 创意相关
  ideas: {
    list: () => request("/ideas"),
    get: (id: string) => request(`/ideas/${id}`),
    create: (data: Record<string, unknown>) =>
      request("/ideas", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Record<string, unknown>) =>
      request(`/ideas/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      request(`/ideas/${id}`, {
        method: "DELETE",
      }),
  },

  // 分析相关
  analysis: {
    get: (ideaId: string) => request(`/analysis/${ideaId}`),
    start: (ideaId: string) =>
      request(`/analysis/${ideaId}/start`, {
        method: "POST",
      }),
  },

  // 用户相关
  user: {
    profile: () => request("/user/profile"),
    update: (data: Record<string, unknown>) =>
      request("/user/profile", {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  // 知识库相关
  knowledge: {
    // 初始化知识库
    init: () =>
      request("/knowledge/init", {
        method: "POST",
      }),
    // 获取所有文档
    list: (category?: string) =>
      request(`/knowledge/documents${category ? `?category=${category}` : ""}`),
    // 获取单个文档
    get: (id: string) => request(`/knowledge/documents/${id}`),
    // 添加文档
    add: (data: { title: string; content: string; category: string; source?: string }) =>
      request("/knowledge/documents", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    // 批量添加文档
    addBatch: (data: Array<{ title: string; content: string; category: string; source?: string }>) =>
      request("/knowledge/documents/batch", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    // 删除文档
    delete: (id: string) =>
      request(`/knowledge/documents/${id}`, {
        method: "DELETE",
      }),
    // 搜索知识库
    search: (query: string, topK?: number, category?: string, threshold?: number) =>
      request("/knowledge/search", {
        method: "POST",
        body: JSON.stringify({ query, topK, category, threshold }),
      }),
    // 获取统计信息
    stats: () => request("/knowledge/stats"),
    // 清空知识库
    clear: () =>
      request("/knowledge/clear", {
        method: "DELETE",
      }),
  },
};

export default api;
