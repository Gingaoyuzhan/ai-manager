import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { IdeaService } from './idea.service';
import { CreateIdeaDto, UpdateIdeaDto } from './dto/idea.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ApiResponse } from '../../common/dto/api-response.dto';

@Controller('ideas')
@UseGuards(JwtAuthGuard)
export class IdeaController {
  constructor(private readonly ideaService: IdeaService) {}

  @Post()
  async create(@Request() req, @Body() createIdeaDto: CreateIdeaDto) {
    const idea = await this.ideaService.create(req.user.sub, createIdeaDto);
    return ApiResponse.success(idea, '创建成功');
  }

  @Get()
  async findAll(@Request() req) {
    const ideas = await this.ideaService.findAllByUser(req.user.sub);
    return ApiResponse.success(ideas);
  }

  @Get(':id')
  async findOne(@Request() req, @Param('id') id: string) {
    const idea = await this.ideaService.findOne(id, req.user.sub);
    return ApiResponse.success(idea);
  }

  @Put(':id')
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateIdeaDto: UpdateIdeaDto,
  ) {
    const idea = await this.ideaService.update(id, req.user.sub, updateIdeaDto);
    return ApiResponse.success(idea, '更新成功');
  }

  @Delete(':id')
  async remove(@Request() req, @Param('id') id: string) {
    await this.ideaService.remove(id, req.user.sub);
    return ApiResponse.success(null, '删除成功');
  }
}
