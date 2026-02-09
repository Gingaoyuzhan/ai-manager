import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Idea, IdeaStatus } from '../../entities/idea.entity';
import { CreateIdeaDto, UpdateIdeaDto } from './dto/idea.dto';

@Injectable()
export class IdeaService {
  constructor(
    @InjectRepository(Idea)
    private ideaRepository: Repository<Idea>,
  ) {}

  // 创建Idea
  async create(userId: string, createIdeaDto: CreateIdeaDto): Promise<Idea> {
    const idea = this.ideaRepository.create({
      ...createIdeaDto,
      userId,
      status: IdeaStatus.PENDING,
    });
    return this.ideaRepository.save(idea);
  }

  // 获取用户的所有Idea
  async findAllByUser(userId: string): Promise<Idea[]> {
    return this.ideaRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      relations: ['analysisReport'],
    });
  }

  // 获取单个Idea
  async findOne(id: string, userId: string): Promise<Idea> {
    const idea = await this.ideaRepository.findOne({
      where: { id },
      relations: ['analysisReport'],
    });

    if (!idea) {
      throw new NotFoundException('Idea不存在');
    }

    if (idea.userId !== userId) {
      throw new ForbiddenException('无权访问此Idea');
    }

    return idea;
  }

  // 更新Idea
  async update(id: string, userId: string, updateIdeaDto: UpdateIdeaDto): Promise<Idea> {
    const idea = await this.findOne(id, userId);

    // 如果正在分析中，不允许修改
    if (idea.status === IdeaStatus.ANALYZING) {
      throw new ForbiddenException('分析进行中，无法修改');
    }

    Object.assign(idea, updateIdeaDto);
    return this.ideaRepository.save(idea);
  }

  // 删除Idea
  async remove(id: string, userId: string): Promise<void> {
    const idea = await this.findOne(id, userId);

    // 如果正在分析中，不允许删除
    if (idea.status === IdeaStatus.ANALYZING) {
      throw new ForbiddenException('分析进行中，无法删除');
    }

    await this.ideaRepository.remove(idea);
  }

  // 更新Idea状态
  async updateStatus(id: string, status: IdeaStatus): Promise<Idea> {
    const idea = await this.ideaRepository.findOne({ where: { id } });
    if (!idea) {
      throw new NotFoundException('Idea不存在');
    }
    idea.status = status;
    return this.ideaRepository.save(idea);
  }
}
