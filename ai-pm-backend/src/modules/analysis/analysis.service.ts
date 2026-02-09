import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AnalysisReport,
  FiveWTwoHAnalysis,
  DemandValidation,
  MarketAnalysis,
  TechAnalysis,
  BusinessAnalysis,
  CompetitorAnalysis,
  KanoAnalysis,
  RiskAssessment,
} from '../../entities/analysis-report.entity';
import { Idea, IdeaStatus } from '../../entities/idea.entity';
import { AiService } from '../ai/ai.service';
import { IdeaService } from '../idea/idea.service';
import { KnowledgeService, SearchResult } from '../knowledge/knowledge.service';
import {
  get5W2HPrompt,
  getDemandValidationPrompt,
  getMarketAnalysisPrompt,
  getTechAnalysisPrompt,
  getBusinessAnalysisPrompt,
  getCompetitorAnalysisPrompt,
  getKanoAnalysisPrompt,
  getRiskAssessmentPrompt,
} from './prompts';

// 分析步骤类型
export type AnalysisStep =
  | '5w2h'
  | 'demand'
  | 'market'
  | 'tech'
  | 'business'
  | 'competitor'
  | 'kano'
  | 'risk'
  | 'complete';

// 分析事件类型
export interface AnalysisEvent {
  type: 'step_start' | 'step_progress' | 'step_complete' | 'complete' | 'error';
  step: AnalysisStep;
  progress: number;
  data?: unknown;
  message?: string;
}

// 评分权重配置
const SCORE_WEIGHTS = {
  demandValidity: 0.15,
  marketFeasibility: 0.2,
  technicalFeasibility: 0.15,
  businessFeasibility: 0.2,
  competition: 0.15,
  risk: 0.15,
};

@Injectable()
export class AnalysisService {
  private readonly logger = new Logger(AnalysisService.name);

  constructor(
    @InjectRepository(AnalysisReport)
    private reportRepository: Repository<AnalysisReport>,
    @InjectRepository(Idea)
    private ideaRepository: Repository<Idea>,
    private aiService: AiService,
    private ideaService: IdeaService,
    private knowledgeService: KnowledgeService,
  ) {}

  /**
   * 格式化知识库检索结果为上下文
   */
  private formatKnowledgeContext(results: SearchResult[]): string {
    if (!results || results.length === 0) {
      return '';
    }

    const context = results
      .map((r, i) => `【参考资料${i + 1}】${r.title}\n${r.content}`)
      .join('\n\n');

    return `\n\n【知识库参考资料】\n以下是从产品经理知识库中检索到的相关参考资料，请结合这些专业知识进行分析：\n\n${context}`;
  }

  // 开始分析（流式输出）
  async analyzeIdea(
    ideaId: string,
    userId: string,
    onEvent: (event: AnalysisEvent) => void,
  ): Promise<void> {
    // 获取Idea
    const idea = await this.ideaService.findOne(ideaId, userId);

    // 更新状态为分析中
    await this.ideaService.updateStatus(ideaId, IdeaStatus.ANALYZING);

    // 创建或获取分析报告
    let report = await this.reportRepository.findOne({ where: { ideaId } });
    if (!report) {
      report = this.reportRepository.create({ ideaId });
      await this.reportRepository.save(report);
    }

    try {
      // 1. 5W2H分析
      onEvent({ type: 'step_start', step: '5w2h', progress: 0, message: '开始5W2H需求分析...' });
      const fiveWTwoH = await this.analyze5W2H(idea);
      report.fiveWTwoH = fiveWTwoH;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: '5w2h', progress: 12, data: fiveWTwoH });

      // 2. 需求真实性验证（RAG增强）
      onEvent({ type: 'step_start', step: 'demand', progress: 12, message: '验证需求真实性...' });
      const demandValidation = await this.analyzeDemandValidation(idea, fiveWTwoH);
      report.demandValidation = demandValidation;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'demand', progress: 25, data: demandValidation });

      // 3. 市场可行性分析（RAG增强）
      onEvent({ type: 'step_start', step: 'market', progress: 25, message: '分析市场可行性...' });
      const marketAnalysis = await this.analyzeMarket(idea, fiveWTwoH);
      report.marketAnalysis = marketAnalysis;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'market', progress: 37, data: marketAnalysis });

      // 4. 技术可行性评估（RAG增强）
      onEvent({ type: 'step_start', step: 'tech', progress: 37, message: '评估技术可行性...' });
      const techAnalysis = await this.analyzeTech(idea, fiveWTwoH);
      report.techAnalysis = techAnalysis;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'tech', progress: 50, data: techAnalysis });

      // 5. 商业可行性分析（RAG增强）
      onEvent({ type: 'step_start', step: 'business', progress: 50, message: '分析商业可行性...' });
      const businessAnalysis = await this.analyzeBusiness(idea, fiveWTwoH, marketAnalysis);
      report.businessAnalysis = businessAnalysis;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'business', progress: 62, data: businessAnalysis });

      // 6. 竞品分析（RAG增强）
      onEvent({ type: 'step_start', step: 'competitor', progress: 62, message: '进行竞品分析...' });
      const competitorAnalysis = await this.analyzeCompetitors(idea);
      report.competitorAnalysis = competitorAnalysis;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'competitor', progress: 75, data: competitorAnalysis });

      // 7. KANO需求分析（RAG增强）
      onEvent({ type: 'step_start', step: 'kano', progress: 75, message: '进行KANO需求分析...' });
      const kanoAnalysis = await this.analyzeKano(idea, fiveWTwoH);
      report.kanoAnalysis = kanoAnalysis;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'kano', progress: 87, data: kanoAnalysis });

      // 8. 风险评估（RAG增强）
      onEvent({ type: 'step_start', step: 'risk', progress: 87, message: '进行风险评估...' });
      const riskAssessment = await this.analyzeRisk(idea, report);
      report.riskAssessment = riskAssessment;
      await this.reportRepository.save(report);
      onEvent({ type: 'step_complete', step: 'risk', progress: 95, data: riskAssessment });

      // 计算综合评分
      const overallScore = this.calculateOverallScore(report);
      report.overallScore = overallScore;

      // 生成建议
      report.recommendations = {
        mvpSuggestions: kanoAnalysis.mvpFeatures,
        marketEntryStrategy: competitorAnalysis.competitiveStrategy?.goToMarketStrategy || '',
        riskMitigationMeasures: riskAssessment.riskMatrix?.highPriority || [],
        nextSteps: this.generateNextSteps(overallScore),
      };

      await this.reportRepository.save(report);

      // 更新Idea状态
      await this.ideaService.updateStatus(ideaId, IdeaStatus.COMPLETED);

      // 完成
      onEvent({
        type: 'complete',
        step: 'complete',
        progress: 100,
        data: { overallScore, report },
        message: '分析完成',
      });
    } catch (error) {
      this.logger.error(`Analysis failed: ${error.message}`);
      await this.ideaService.updateStatus(ideaId, IdeaStatus.FAILED);
      onEvent({
        type: 'error',
        step: 'complete',
        progress: 0,
        message: error.message || '分析失败',
      });
    }
  }

  // 获取分析报告
  async getReport(ideaId: string, userId: string): Promise<AnalysisReport> {
    // 验证用户权限
    await this.ideaService.findOne(ideaId, userId);

    const report = await this.reportRepository.findOne({ where: { ideaId } });
    if (!report) {
      throw new NotFoundException('分析报告不存在');
    }
    return report;
  }

  // 5W2H分析
  private async analyze5W2H(idea: Idea): Promise<FiveWTwoHAnalysis> {
    const prompt = get5W2HPrompt(idea);
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位资深产品经理，精通5W2H分析法。请严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<FiveWTwoHAnalysis>(response);
  }

  // 需求真实性验证（RAG增强）
  private async analyzeDemandValidation(idea: Idea, fiveWTwoH: FiveWTwoHAnalysis): Promise<DemandValidation> {
    // RAG检索相关知识
    const context = `${idea.name} ${idea.description} ${idea.problem} 需求分析 伪需求识别`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('demand', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`需求分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getDemandValidationPrompt(idea, fiveWTwoH) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位资深产品经理，擅长识别伪需求和验证需求真实性。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<DemandValidation>(response);
  }

  // 市场可行性分析（RAG增强）
  private async analyzeMarket(idea: Idea, fiveWTwoH: FiveWTwoHAnalysis): Promise<MarketAnalysis> {
    // RAG检索相关知识
    const context = `${idea.name} ${idea.industry} 市场分析 市场规模 TAM SAM SOM`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('market', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`市场分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getMarketAnalysisPrompt(idea, fiveWTwoH) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位市场分析专家，精通市场规模评估和趋势分析。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<MarketAnalysis>(response);
  }

  // 技术可行性评估（RAG增强）
  private async analyzeTech(idea: Idea, fiveWTwoH: FiveWTwoHAnalysis): Promise<TechAnalysis> {
    // RAG检索相关知识
    const context = `${idea.name} ${idea.solution} 技术可行性 技术栈 开发周期`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('tech', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`技术分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getTechAnalysisPrompt(idea, fiveWTwoH) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位技术架构师，精通技术可行性评估和技术栈选型。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<TechAnalysis>(response);
  }

  // 商业可行性分析（RAG增强）
  private async analyzeBusiness(idea: Idea, fiveWTwoH: FiveWTwoHAnalysis, marketAnalysis: MarketAnalysis): Promise<BusinessAnalysis> {
    // RAG检索相关知识
    const context = `${idea.name} ${idea.businessModel} 商业模式 盈利模式 成本结构`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('business', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`商业分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getBusinessAnalysisPrompt(idea, fiveWTwoH, marketAnalysis) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位商业分析专家，精通商业模式设计和财务分析。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<BusinessAnalysis>(response);
  }

  // 竞品分析（RAG增强）
  private async analyzeCompetitors(idea: Idea): Promise<CompetitorAnalysis> {
    // RAG检索相关知识
    const context = `${idea.name} ${idea.industry} 竞品分析 竞争格局 差异化`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('competitor', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`竞品分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getCompetitorAnalysisPrompt(idea) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位竞品分析专家，精通市场竞争格局分析。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<CompetitorAnalysis>(response);
  }

  // KANO需求分析（RAG增强）
  private async analyzeKano(idea: Idea, fiveWTwoH: FiveWTwoHAnalysis): Promise<KanoAnalysis> {
    // RAG检索相关知识
    const context = `${idea.name} KANO模型 需求分类 MVP 功能优先级`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('kano', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`KANO分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getKanoAnalysisPrompt(idea, fiveWTwoH) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位产品经理，精通KANO模型和需求优先级排序。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<KanoAnalysis>(response);
  }

  // 风险评估（RAG增强）
  private async analyzeRisk(idea: Idea, report: AnalysisReport): Promise<RiskAssessment> {
    // RAG检索相关知识
    const context = `${idea.name} 风险评估 风险管理 风险缓解`;
    let knowledgeContext = '';
    try {
      const results = await this.knowledgeService.searchByAnalysisType('risk', context);
      knowledgeContext = this.formatKnowledgeContext(results);
      this.logger.log(`风险分析检索到 ${results.length} 条相关知识`);
    } catch (error) {
      this.logger.warn(`知识库检索失败: ${error.message}`);
    }

    const prompt = getRiskAssessmentPrompt(idea, report) + knowledgeContext;
    const response = await this.aiService.chat([
      { role: 'system', content: '你是一位风险管理专家，精通产品风险评估。请结合提供的参考资料进行分析，严格按照JSON格式输出分析结果。' },
      { role: 'user', content: prompt },
    ]);
    return this.aiService.parseJsonResponse<RiskAssessment>(response);
  }

  // 计算综合评分
  private calculateOverallScore(report: AnalysisReport): number {
    const scores: Record<string, number> = {
      demandValidity: report.demandValidation?.overallValidityScore || 0,
      marketFeasibility: report.marketAnalysis?.marketScore || 0,
      technicalFeasibility: report.techAnalysis?.techScore || 0,
      businessFeasibility: report.businessAnalysis?.businessScore || 0,
      competition: report.competitorAnalysis?.competitionScore || 0,
      risk: 100 - (report.riskAssessment?.riskScore || 50), // 风险越低分越高
    };

    let overallScore = 0;
    for (const [key, weight] of Object.entries(SCORE_WEIGHTS)) {
      overallScore += (scores[key] || 0) * weight;
    }

    return Math.round(overallScore);
  }

  // 生成下一步建议
  private generateNextSteps(score: number): string[] {
    if (score >= 80) {
      return [
        '立即开始MVP开发',
        '组建核心团队',
        '准备融资材料',
        '启动用户调研',
      ];
    } else if (score >= 65) {
      return [
        '优化产品方案',
        '进行小规模用户验证',
        '完善商业模式',
        '评估资源需求',
      ];
    } else if (score >= 50) {
      return [
        '重新审视需求定义',
        '深入用户调研',
        '分析竞品差异化机会',
        '考虑调整产品方向',
      ];
    } else {
      return [
        '建议重新评估产品方向',
        '深入分析市场需求',
        '考虑pivot或放弃',
        '寻找新的机会点',
      ];
    }
  }
}
