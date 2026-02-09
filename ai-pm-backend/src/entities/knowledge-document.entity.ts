import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

/**
 * 知识文档分类
 */
export enum KnowledgeCategory {
  // 产品经理方法论
  PM_METHODOLOGY = 'pm_methodology',
  // 需求分析
  REQUIREMENT_ANALYSIS = 'requirement_analysis',
  // 市场分析
  MARKET_ANALYSIS = 'market_analysis',
  // 竞品分析
  COMPETITOR_ANALYSIS = 'competitor_analysis',
  // 商业模式
  BUSINESS_MODEL = 'business_model',
  // 技术评估
  TECH_ASSESSMENT = 'tech_assessment',
  // 风险管理
  RISK_MANAGEMENT = 'risk_management',
  // 行业报告
  INDUSTRY_REPORT = 'industry_report',
  // 其他
  OTHER = 'other',
}

/**
 * 知识文档实体
 * 存储知识库中的文档及其向量嵌入
 */
@Entity('knowledge_documents')
export class KnowledgeDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 文档标题
  @Column({ length: 500 })
  title: string;

  // 文档内容（原始文本）
  @Column('text')
  content: string;

  // 文档分类
  @Column({
    type: 'enum',
    enum: KnowledgeCategory,
    default: KnowledgeCategory.OTHER,
  })
  @Index()
  category: KnowledgeCategory;

  // 来源（如：飞书链接、文件路径等）
  @Column({ length: 1000, nullable: true })
  source: string;

  // 向量嵌入（1536维，兼容OpenAI/DeepSeek embedding）
  @Column({ type: 'text', nullable: true })
  embedding?: string;

  // 文档块索引（如果是分块的话）
  @Column({ default: 0 })
  chunkIndex: number;

  // 父文档ID（如果是分块的话）
  @Column({ type: 'text', nullable: true })
  parentId?: string;

  // 元数据（JSON格式，存储额外信息）
  @Column('jsonb', { nullable: true })
  metadata: Record<string, unknown>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
