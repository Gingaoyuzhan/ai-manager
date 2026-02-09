import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { AnalysisReport } from './analysis-report.entity';

// Idea状态枚举
export enum IdeaStatus {
  PENDING = 'pending',
  ANALYZING = 'analyzing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('ideas')
export class Idea {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (user) => user.ideas)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ length: 200 })
  name: string;

  @Column('text')
  description: string;

  @Column('text', { name: 'target_users' })
  targetUsers: string;

  @Column('text')
  problem: string;

  @Column('text', { nullable: true })
  solution: string;

  @Column({ length: 100, nullable: true })
  industry: string;

  @Column('text', { name: 'business_model', nullable: true })
  businessModel: string;

  @Column({
    type: 'enum',
    enum: IdeaStatus,
    default: IdeaStatus.PENDING,
  })
  status: IdeaStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToOne(() => AnalysisReport, (report) => report.idea)
  analysisReport: AnalysisReport;
}
