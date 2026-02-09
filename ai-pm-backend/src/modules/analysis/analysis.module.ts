import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalysisReport } from '../../entities/analysis-report.entity';
import { Idea } from '../../entities/idea.entity';
import { AnalysisService } from './analysis.service';
import { AnalysisController } from './analysis.controller';
import { AiModule } from '../ai/ai.module';
import { IdeaModule } from '../idea/idea.module';
import { KnowledgeModule } from '../knowledge/knowledge.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AnalysisReport, Idea]),
    AiModule,
    IdeaModule,
    KnowledgeModule,
  ],
  controllers: [AnalysisController],
  providers: [AnalysisService],
  exports: [AnalysisService],
})
export class AnalysisModule {}
