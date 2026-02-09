import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Idea } from './idea.entity';

// 5W2H分析结果类型
export interface FiveWTwoHAnalysis {
  what: {
    productDefinition: string;
    problemScope: string;
    valueProposition: string;
  };
  why: {
    userPainPoints: string[];
    marketDemand: string;
    necessity: string;
  };
  who: {
    primaryUsers: string;
    secondaryUsers: string;
    stakeholders: string[];
  };
  when: {
    usageScenarios: string[];
    frequency: string;
    timing: string;
  };
  where: {
    platforms: string[];
    geographicScope: string;
    usageContext: string;
  };
  how: {
    solutionApproach: string;
    keyFeatures: string[];
    userJourney: string;
  };
  howMuch: {
    developmentCost: string;
    operationCost: string;
    resourceRequirements: string;
  };
  completenessScore: number;
  suggestions: string[];
}

// 需求验证结果类型
export interface DemandValidation {
  isRealDemand: boolean;
  demandAnalysis: {
    painPointValidity: {
      score: number;
      analysis: string;
      evidence: string[];
    };
    solutionFeasibility: {
      score: number;
      hiddenAssumptions: string[];
      risks: string[];
    };
    businessValue: {
      score: number;
      valuePoints: string[];
      concerns: string[];
    };
  };
  overallValidityScore: number;
  verdict: string;
  recommendations: string[];
}

// 市场分析结果类型
export interface MarketAnalysis {
  marketSize: {
    tam: string;
    sam: string;
    som: string;
    dataSource: string;
  };
  marketTrend: {
    growthRate: string;
    trendDirection: string;
    drivingFactors: string[];
    riskFactors: string[];
  };
  demandIntensity: {
    score: number;
    frequency: string;
    willingnessToPay: string;
  };
  marketMaturity: {
    stage: string;
    competitionLevel: string;
    opportunityWindow: string;
  };
  entryBarriers: {
    technical: string;
    capital: string;
    regulatory: string;
    brand: string;
  };
  marketScore: number;
  marketVerdict: string;
  keyInsights: string[];
}

// 技术分析结果类型
export interface TechAnalysis {
  technicalDifficulty: {
    overallLevel: string;
    score: number;
    keyChallenges: string[];
    breakthroughNeeded: boolean;
  };
  techStackRecommendation: {
    frontend: string[];
    backend: string[];
    database: string[];
    infrastructure: string[];
    thirdPartyServices: string[];
  };
  developmentEstimate: {
    mvpTimeline: string;
    fullVersionTimeline: string;
    teamSize: string;
    keyMilestones: string[];
  };
  technicalRisks: Array<{
    risk: string;
    probability: string;
    impact: string;
    mitigation: string;
  }>;
  techScore: number;
  techVerdict: string;
  recommendations: string[];
}

// 商业分析结果类型
export interface BusinessAnalysis {
  businessModel: {
    type: string;
    valueChain: string;
    keyPartners: string[];
    keyResources: string[];
    keyActivities: string[];
  };
  revenueModel: {
    primaryRevenue: string;
    secondaryRevenue: string[];
    pricingStrategy: string;
    revenueProjection: string;
  };
  costStructure: {
    fixedCosts: string[];
    variableCosts: string[];
    customerAcquisitionCost: string;
    breakEvenAnalysis: string;
  };
  roiAnalysis: {
    investmentRequired: string;
    paybackPeriod: string;
    expectedRoi: string;
    riskAdjustedRoi: string;
  };
  businessScore: number;
  businessVerdict: string;
  keySuccessFactors: string[];
}

// 竞品分析结果类型
export interface CompetitorAnalysis {
  competitors: Array<{
    name: string;
    type: string;
    marketPosition: string;
    strengths: string[];
    weaknesses: string[];
    marketShare: string;
  }>;
  competitiveLandscape: {
    marketConcentration: string;
    competitionIntensity: string;
    marketGaps: string[];
  };
  differentiationOpportunities: Array<{
    dimension: string;
    opportunity: string;
    feasibility: string;
  }>;
  competitiveStrategy: {
    recommendedPositioning: string;
    keyDifferentiators: string[];
    goToMarketStrategy: string;
  };
  competitionScore: number;
  competitionVerdict: string;
}

// KANO分析结果类型
export interface KanoAnalysis {
  kanoAnalysis: {
    mustHave: Array<{ feature: string; reason: string; priority: number }>;
    oneDimensional: Array<{ feature: string; reason: string; priority: number }>;
    attractive: Array<{ feature: string; reason: string; priority: number }>;
    indifferent: Array<{ feature: string; reason: string }>;
    reverse: Array<{ feature: string; reason: string }>;
  };
  mvpFeatures: string[];
  phase2Features: string[];
  niceToHave: string[];
  featureRoadmap: string;
  kanoScore: number;
}

// 风险评估结果类型
export interface RiskAssessment {
  riskAssessment: {
    marketRisks: Array<{
      risk: string;
      probability: string;
      impact: string;
      riskScore: number;
      mitigation: string;
    }>;
    technicalRisks: Array<{
      risk: string;
      probability: string;
      impact: string;
      riskScore: number;
      mitigation: string;
    }>;
    operationalRisks: Array<{
      risk: string;
      probability: string;
      impact: string;
      riskScore: number;
      mitigation: string;
    }>;
    financialRisks: Array<{
      risk: string;
      probability: string;
      impact: string;
      riskScore: number;
      mitigation: string;
    }>;
    legalRisks: Array<{
      risk: string;
      probability: string;
      impact: string;
      riskScore: number;
      mitigation: string;
    }>;
  };
  riskMatrix: {
    highPriority: string[];
    mediumPriority: string[];
    lowPriority: string[];
  };
  overallRiskLevel: string;
  riskScore: number;
  riskMitigationPlan: string;
}

// 建议结果类型
export interface Recommendations {
  mvpSuggestions: string[];
  marketEntryStrategy: string;
  riskMitigationMeasures: string[];
  nextSteps: string[];
}

@Entity('analysis_reports')
export class AnalysisReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'idea_id' })
  ideaId: string;

  @OneToOne(() => Idea, (idea) => idea.analysisReport)
  @JoinColumn({ name: 'idea_id' })
  idea: Idea;

  @Column({ name: 'overall_score', default: 0 })
  overallScore: number;

  @Column('jsonb', { name: 'five_w_two_h', nullable: true })
  fiveWTwoH: FiveWTwoHAnalysis;

  @Column('jsonb', { name: 'demand_validation', nullable: true })
  demandValidation: DemandValidation;

  @Column('jsonb', { name: 'market_analysis', nullable: true })
  marketAnalysis: MarketAnalysis;

  @Column('jsonb', { name: 'tech_analysis', nullable: true })
  techAnalysis: TechAnalysis;

  @Column('jsonb', { name: 'business_analysis', nullable: true })
  businessAnalysis: BusinessAnalysis;

  @Column('jsonb', { name: 'competitor_analysis', nullable: true })
  competitorAnalysis: CompetitorAnalysis;

  @Column('jsonb', { name: 'kano_analysis', nullable: true })
  kanoAnalysis: KanoAnalysis;

  @Column('jsonb', { name: 'risk_assessment', nullable: true })
  riskAssessment: RiskAssessment;

  @Column('jsonb', { nullable: true })
  recommendations: Recommendations;

  @Column('text', { name: 'prd_content', nullable: true })
  prdContent: string;

  @Column('text', { name: 'bp_content', nullable: true })
  bpContent: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
