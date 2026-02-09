import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { KnowledgeService } from './knowledge.service';
import type { AddDocumentInput } from './knowledge.service';
import { KnowledgeCategory } from '../../entities/knowledge-document.entity';
import { ApiResponse } from '../../common/dto/api-response.dto';
import { PM_KNOWLEDGE_DATA } from './knowledge-data';

/**
 * 知识库控制器
 * 提供知识库管理和检索的 API
 */
@Controller('knowledge')
export class KnowledgeController {
  private readonly logger = new Logger(KnowledgeController.name);

  constructor(private readonly knowledgeService: KnowledgeService) {}

  /**
   * 初始化知识库（导入预定义的PM知识）
   * 不需要认证，因为是一次性初始化操作
   */
  @Post('init')
  async initKnowledge() {
    // 检查是否已有数据
    const stats = await this.knowledgeService.getStats();
    if (stats.total > 0) {
      return ApiResponse.success(stats, '知识库已有数据，跳过初始化');
    }

    this.logger.log('开始初始化知识库...');

    // 转换数据格式
    const inputs: AddDocumentInput[] = PM_KNOWLEDGE_DATA.map(item => ({
      title: item.title,
      content: item.content,
      category: item.category as KnowledgeCategory,
      source: item.source,
    }));

    // 批量导入
    const documents = await this.knowledgeService.addDocuments(inputs);

    this.logger.log(`知识库初始化完成，共导入 ${documents.length} 个文档块`);

    return ApiResponse.success(
      { documentCount: documents.length },
      `知识库初始化成功，共导入 ${documents.length} 个文档块`,
    );
  }

  /**
   * 添加文档到知识库
   */
  @Post('documents')
  @UseGuards(JwtAuthGuard)
  async addDocument(@Body() input: AddDocumentInput) {
    const documents = await this.knowledgeService.addDocument(input);
    return ApiResponse.success(documents, '文档添加成功');
  }

  /**
   * 批量添加文档
   */
  @Post('documents/batch')
  @UseGuards(JwtAuthGuard)
  async addDocuments(@Body() inputs: AddDocumentInput[]) {
    const documents = await this.knowledgeService.addDocuments(inputs);
    return ApiResponse.success(documents, `成功添加 ${documents.length} 个文档块`);
  }

  /**
   * 检索知识库
   */
  @Post('search')
  @UseGuards(JwtAuthGuard)
  async search(
    @Body('query') query: string,
    @Body('topK') topK?: number,
    @Body('category') category?: KnowledgeCategory,
    @Body('threshold') threshold?: number,
  ) {
    const results = await this.knowledgeService.search(query, topK, category, threshold);
    return ApiResponse.success(results);
  }

  /**
   * 获取所有文档
   */
  @Get('documents')
  @UseGuards(JwtAuthGuard)
  async findAll(@Query('category') category?: KnowledgeCategory) {
    const documents = await this.knowledgeService.findAll(category);
    return ApiResponse.success(documents);
  }

  /**
   * 获取单个文档
   */
  @Get('documents/:id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    const document = await this.knowledgeService.findOne(id);
    return ApiResponse.success(document);
  }

  /**
   * 删除文档
   */
  @Delete('documents/:id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    await this.knowledgeService.remove(id);
    return ApiResponse.success(null, '文档删除成功');
  }

  /**
   * 获取知识库统计信息
   */
  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats() {
    const stats = await this.knowledgeService.getStats();
    return ApiResponse.success(stats);
  }

  /**
   * 清空知识库（危险操作）
   */
  @Delete('clear')
  @UseGuards(JwtAuthGuard)
  async clearAll() {
    await this.knowledgeService.clearAll();
    return ApiResponse.success(null, '知识库已清空');
  }
}
