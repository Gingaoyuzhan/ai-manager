import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Embedding 服务
 * 使用 DeepSeek API 生成文本向量嵌入
 * 如果 API 不可用，返回 null 以便回退到全文搜索
 */
@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly apiKey: string;
  private readonly apiUrl: string;
  private embeddingAvailable = true;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('DEEPSEEK_API_KEY') || '';
    this.apiUrl = this.configService.get<string>('DEEPSEEK_API_URL') || 'https://api.deepseek.com/v1';
  }

  /**
   * 生成单个文本的向量嵌入
   * @param text 输入文本
   * @returns 1536维向量数组，如果不可用返回 null
   */
  async generateEmbedding(text: string): Promise<number[] | null> {
    // 如果已知 embedding 不可用，直接返回 null
    if (!this.embeddingAvailable) {
      return null;
    }

    try {
      // 添加超时控制
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${this.apiUrl}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: text,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.text();
        this.logger.warn(`Embedding API 不可用: ${error}`);
        this.embeddingAvailable = false;
        return null;
      }

      const data = await response.json();
      return data.data[0].embedding;
    } catch (error) {
      this.logger.warn(`Embedding 生成失败，将使用全文搜索: ${error.message}`);
      this.embeddingAvailable = false;
      return null;
    }
  }

  /**
   * 批量生成向量嵌入
   * @param texts 文本数组
   * @returns 向量数组的数组，如果不可用返回 null 数组
   */
  async generateEmbeddings(texts: string[]): Promise<(number[] | null)[]> {
    if (!this.embeddingAvailable) {
      return texts.map(() => null);
    }

    try {
      const response = await fetch(`${this.apiUrl}/embeddings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: texts,
        }),
      });

      if (!response.ok) {
        this.embeddingAvailable = false;
        return texts.map(() => null);
      }

      const data = await response.json();
      return data.data.map((item: { embedding: number[] }) => item.embedding);
    } catch (error) {
      this.logger.warn(`批量 Embedding 生成失败: ${error.message}`);
      this.embeddingAvailable = false;
      return texts.map(() => null);
    }
  }

  /**
   * 检查 embedding 是否可用
   */
  isEmbeddingAvailable(): boolean {
    return this.embeddingAvailable;
  }

  /**
   * 将文本分块
   * @param text 原始文本
   * @param chunkSize 块大小（字符数）
   * @param overlap 重叠字符数
   * @returns 文本块数组
   */
  splitTextIntoChunks(text: string, chunkSize = 1000, overlap = 200): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      let chunk = text.slice(start, end);

      // 尝试在句子边界处分割
      if (end < text.length) {
        const lastPeriod = chunk.lastIndexOf('。');
        const lastNewline = chunk.lastIndexOf('\n');
        const breakPoint = Math.max(lastPeriod, lastNewline);

        if (breakPoint > chunkSize * 0.5) {
          chunk = chunk.slice(0, breakPoint + 1);
        }
      }

      chunks.push(chunk.trim());
      start = start + chunk.length - overlap;

      // 防止无限循环
      if (start <= 0 && chunks.length > 0) {
        start = end;
      }
    }

    return chunks.filter(chunk => chunk.length > 0);
  }
}
