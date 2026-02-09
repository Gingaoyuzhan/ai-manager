import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, ILike } from 'typeorm';
import { KnowledgeDocument, KnowledgeCategory } from '../../entities/knowledge-document.entity';
import { EmbeddingService } from './embedding.service';

/**
 * 知识库检索结果
 */
export interface SearchResult {
  id: string;
  title: string;
  content: string;
  category: KnowledgeCategory;
  source: string;
  similarity: number;
  metadata?: Record<string, unknown>;
}

/**
 * 添加文档的输入
 */
export interface AddDocumentInput {
  title: string;
  content: string;
  category?: KnowledgeCategory;
  source?: string;
  metadata?: Record<string, unknown>;
}

/**
 * 知识库服务
 * 管理知识文档的增删改查和向量检索
 * 支持向量搜索和全文搜索两种模式
 */
@Injectable()
export class KnowledgeService {
  private readonly logger = new Logger(KnowledgeService.name);

  constructor(
    @InjectRepository(KnowledgeDocument)
    private documentRepository: Repository<KnowledgeDocument>,
    private embeddingService: EmbeddingService,
    private dataSource: DataSource,
  ) {}

  /**
   * 添加单个文档到知识库
   * 自动分块，如果 embedding 可用则生成向量
   */
  async addDocument(input: AddDocumentInput): Promise<KnowledgeDocument[]> {
    const { title, content, category = KnowledgeCategory.OTHER, source, metadata } = input;

    // 分块处理
    const chunks = this.embeddingService.splitTextIntoChunks(content);
    this.logger.log(`文档 "${title}" 分成 ${chunks.length} 个块`);

    const documents: KnowledgeDocument[] = [];

    // 为每个块生成嵌入并保存
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];

      try {
        // 尝试生成向量嵌入（可能返回 null）
        const embedding = await this.embeddingService.generateEmbedding(chunk);

        // 创建文档记录
        const doc = this.documentRepository.create({
          title: chunks.length > 1 ? `${title} (${i + 1}/${chunks.length})` : title,
          content: chunk,
          category,
          source,
          embedding: embedding ? `[${embedding.join(',')}]` : undefined,
          chunkIndex: i,
          parentId: i > 0 ? documents[0]?.id : undefined,
          metadata,
        });

        const saved = await this.documentRepository.save(doc);
        documents.push(saved);

        this.logger.log(`保存文档块 ${i + 1}/${chunks.length}${embedding ? ' (含向量)' : ' (无向量)'}`);
      } catch (error) {
        this.logger.error(`处理文档块 ${i + 1} 失败: ${error.message}`);
        throw error;
      }
    }

    return documents;
  }

  /**
   * 批量添加文档
   */
  async addDocuments(inputs: AddDocumentInput[]): Promise<KnowledgeDocument[]> {
    const allDocuments: KnowledgeDocument[] = [];

    for (const input of inputs) {
      const docs = await this.addDocument(input);
      allDocuments.push(...docs);
    }

    return allDocuments;
  }

  /**
   * 搜索知识库
   * 优先使用向量搜索，如果不可用则回退到全文搜索
   */
  async search(
    query: string,
    topK = 5,
    category?: KnowledgeCategory,
    threshold = 0.7,
  ): Promise<SearchResult[]> {
    // 尝试向量搜索
    if (this.embeddingService.isEmbeddingAvailable()) {
      const queryEmbedding = await this.embeddingService.generateEmbedding(query);
      if (queryEmbedding) {
        return this.vectorSearch(queryEmbedding, topK, category, threshold);
      }
    }

    // 回退到全文搜索
    this.logger.log('使用全文搜索模式');
    return this.fullTextSearch(query, topK, category);
  }

  /**
   * 向量相似度搜索
   */
  private async vectorSearch(
    queryEmbedding: number[],
    topK: number,
    category?: KnowledgeCategory,
    threshold = 0.7,
  ): Promise<SearchResult[]> {
    const vectorStr = `[${queryEmbedding.join(',')}]`;

    // 构建SQL查询（使用余弦相似度）
    let sql = `
      SELECT
        id,
        title,
        content,
        category,
        source,
        metadata,
        1 - (embedding <=> $1::vector) as similarity
      FROM knowledge_documents
      WHERE embedding IS NOT NULL
    `;

    const params: (string | number)[] = [vectorStr];

    // 添加分类过滤
    if (category) {
      sql += ` AND category = $2`;
      params.push(category);
    }

    // 添加相似度阈值过滤
    sql += ` AND 1 - (embedding <=> $1::vector) >= $${params.length + 1}`;
    params.push(threshold);

    // 排序和限制
    sql += ` ORDER BY similarity DESC LIMIT $${params.length + 1}`;
    params.push(topK);

    // 执行查询
    const results = await this.dataSource.query(sql, params);

    return results.map((row: Record<string, unknown>) => ({
      id: row.id as string,
      title: row.title as string,
      content: row.content as string,
      category: row.category as KnowledgeCategory,
      source: row.source as string,
      similarity: parseFloat(row.similarity as string),
      metadata: row.metadata as Record<string, unknown>,
    }));
  }

  /**
   * 全文搜索（关键词匹配）
   */
  private async fullTextSearch(
    query: string,
    topK: number,
    category?: KnowledgeCategory,
  ): Promise<SearchResult[]> {
    // 提取关键词
    const keywords = query.split(/\s+/).filter(k => k.length > 1);

    // 构建查询条件
    const whereConditions: Record<string, unknown> = {};
    if (category) {
      whereConditions.category = category;
    }

    // 查询所有文档
    const documents = await this.documentRepository.find({
      where: whereConditions,
      order: { createdAt: 'DESC' },
    });

    // 计算关键词匹配度
    const scoredDocs = documents.map(doc => {
      let score = 0;
      const searchText = `${doc.title} ${doc.content}`.toLowerCase();

      for (const keyword of keywords) {
        const keywordLower = keyword.toLowerCase();
        // 标题匹配权重更高
        if (doc.title.toLowerCase().includes(keywordLower)) {
          score += 2;
        }
        // 内容匹配
        const matches = (searchText.match(new RegExp(keywordLower, 'g')) || []).length;
        score += matches * 0.5;
      }

      return { doc, score };
    });

    // 按分数排序并返回
    return scoredDocs
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(item => ({
        id: item.doc.id,
        title: item.doc.title,
        content: item.doc.content,
        category: item.doc.category,
        source: item.doc.source,
        similarity: Math.min(item.score / 10, 1), // 归一化分数
        metadata: item.doc.metadata,
      }));
  }

  /**
   * 根据分析类型检索相关知识
   */
  async searchByAnalysisType(
    analysisType: 'demand' | 'market' | 'tech' | 'business' | 'competitor' | 'kano' | 'risk',
    context: string,
  ): Promise<SearchResult[]> {
    // 根据分析类型映射到知识分类
    const categoryMap: Record<string, KnowledgeCategory[]> = {
      demand: [KnowledgeCategory.REQUIREMENT_ANALYSIS, KnowledgeCategory.PM_METHODOLOGY],
      market: [KnowledgeCategory.MARKET_ANALYSIS, KnowledgeCategory.INDUSTRY_REPORT],
      tech: [KnowledgeCategory.TECH_ASSESSMENT],
      business: [KnowledgeCategory.BUSINESS_MODEL],
      competitor: [KnowledgeCategory.COMPETITOR_ANALYSIS],
      kano: [KnowledgeCategory.REQUIREMENT_ANALYSIS, KnowledgeCategory.PM_METHODOLOGY],
      risk: [KnowledgeCategory.RISK_MANAGEMENT],
    };

    const categories = categoryMap[analysisType] || [KnowledgeCategory.OTHER];

    // 对每个相关分类进行检索
    const allResults: SearchResult[] = [];
    for (const category of categories) {
      const results = await this.search(context, 3, category, 0.3);
      allResults.push(...results);
    }

    // 按相似度排序并去重
    const uniqueResults = allResults
      .sort((a, b) => b.similarity - a.similarity)
      .filter((item, index, self) => self.findIndex(t => t.id === item.id) === index)
      .slice(0, 5);

    return uniqueResults;
  }

  /**
   * 获取所有文档
   */
  async findAll(category?: KnowledgeCategory): Promise<KnowledgeDocument[]> {
    const where = category ? { category } : {};
    return this.documentRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * 获取单个文档
   */
  async findOne(id: string): Promise<KnowledgeDocument> {
    const doc = await this.documentRepository.findOne({ where: { id } });
    if (!doc) {
      throw new NotFoundException('文档不存在');
    }
    return doc;
  }

  /**
   * 删除文档
   */
  async remove(id: string): Promise<void> {
    const doc = await this.findOne(id);
    await this.documentRepository.remove(doc);
  }

  /**
   * 清空知识库
   */
  async clearAll(): Promise<void> {
    await this.documentRepository.clear();
    this.logger.log('知识库已清空');
  }

  /**
   * 获取知识库统计信息
   */
  async getStats(): Promise<{ total: number; byCategory: Record<string, number>; withEmbedding: number }> {
    const total = await this.documentRepository.count();

    // 统计有向量的文档数
    const withEmbedding = await this.documentRepository
      .createQueryBuilder('doc')
      .where('doc.embedding IS NOT NULL')
      .getCount();

    const categoryStats = await this.documentRepository
      .createQueryBuilder('doc')
      .select('doc.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .groupBy('doc.category')
      .getRawMany();

    const byCategory: Record<string, number> = {};
    for (const stat of categoryStats) {
      byCategory[stat.category] = parseInt(stat.count, 10);
    }

    return { total, byCategory, withEmbedding };
  }
}
