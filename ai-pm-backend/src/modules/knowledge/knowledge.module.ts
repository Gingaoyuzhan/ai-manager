import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { KnowledgeDocument } from '../../entities/knowledge-document.entity';
import { KnowledgeService } from './knowledge.service';
import { KnowledgeController } from './knowledge.controller';
import { EmbeddingService } from './embedding.service';

/**
 * 知识库模块
 * 提供 RAG 检索增强功能
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([KnowledgeDocument]),
    ConfigModule,
  ],
  controllers: [KnowledgeController],
  providers: [KnowledgeService, EmbeddingService],
  exports: [KnowledgeService, EmbeddingService],
})
export class KnowledgeModule {}
