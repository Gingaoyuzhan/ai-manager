import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  Request,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { AnalysisService, AnalysisEvent } from './analysis.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/dto/api-response.dto';

@Controller('analysis')
@UseGuards(JwtAuthGuard)
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  // 开始分析（SSE流式输出）
  @Post(':ideaId/start')
  @Sse()
  startAnalysis(
    @Request() req,
    @Param('ideaId') ideaId: string,
  ): Observable<MessageEvent> {
    return new Observable((subscriber) => {
      this.analysisService.analyzeIdea(ideaId, req.user.sub, (event: AnalysisEvent) => {
        subscriber.next({
          data: JSON.stringify(event),
        } as MessageEvent);

        if (event.type === 'complete' || event.type === 'error') {
          subscriber.complete();
        }
      });
    });
  }

  // 获取分析报告
  @Get(':ideaId/report')
  async getReport(@Request() req, @Param('ideaId') ideaId: string) {
    const report = await this.analysisService.getReport(ideaId, req.user.sub);
    return ApiResponse.success(report);
  }
}
