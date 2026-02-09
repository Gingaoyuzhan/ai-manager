"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreGauge } from "./score-gauge";
import {
  Target,
  TrendingUp,
  Cpu,
  DollarSign,
  Users,
  Layers,
  Shield,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

// 类型定义
interface AnalysisReport {
  overallScore: number;
  fiveWTwoH?: FiveWTwoHAnalysis;
  demandValidation?: DemandValidation;
  marketAnalysis?: MarketAnalysis;
  techAnalysis?: TechAnalysis;
  businessAnalysis?: BusinessAnalysis;
  competitorAnalysis?: CompetitorAnalysis;
  kanoAnalysis?: KanoAnalysis;
  riskAssessment?: RiskAssessment;
  recommendations?: Recommendations;
}

interface FiveWTwoHAnalysis {
  what: { productDefinition: string; problemScope: string; valueProposition: string };
  why: { userPainPoints: string[]; marketDemand: string; necessity: string };
  who: { primaryUsers: string; secondaryUsers: string; stakeholders: string[] };
  when: { usageScenarios: string[]; frequency: string; timing: string };
  where: { platforms: string[]; geographicScope: string; usageContext: string };
  how: { solutionApproach: string; keyFeatures: string[]; userJourney: string };
  howMuch: { developmentCost: string; operationCost: string; resourceRequirements: string };
  completenessScore: number;
  suggestions: string[];
}

interface DemandValidation {
  isRealDemand: boolean;
  demandAnalysis: {
    painPointValidity: { score: number; analysis: string; evidence: string[] };
    solutionFeasibility: { score: number; hiddenAssumptions: string[]; risks: string[] };
    businessValue: { score: number; valuePoints: string[]; concerns: string[] };
  };
  overallValidityScore: number;
  verdict: string;
  recommendations: string[];
}

interface MarketAnalysis {
  marketSize: { tam: string; sam: string; som: string; dataSource: string };
  marketTrend: { growthRate: string; trendDirection: string; drivingFactors: string[]; riskFactors: string[] };
  demandIntensity: { score: number; frequency: string; willingnessToPay: string };
  marketMaturity: { stage: string; competitionLevel: string; opportunityWindow: string };
  entryBarriers: { technical: string; capital: string; regulatory: string; brand: string };
  marketScore: number;
  marketVerdict: string;
  keyInsights: string[];
}

interface TechAnalysis {
  technicalDifficulty: { overallLevel: string; score: number; keyChallenges: string[]; breakthroughNeeded: boolean };
  techStackRecommendation: { frontend: string[]; backend: string[]; database: string[]; infrastructure: string[]; thirdPartyServices: string[] };
  developmentEstimate: { mvpTimeline: string; fullVersionTimeline: string; teamSize: string; keyMilestones: string[] };
  technicalRisks: Array<{ risk: string; probability: string; impact: string; mitigation: string }>;
  techScore: number;
  techVerdict: string;
  recommendations: string[];
}

interface BusinessAnalysis {
  businessModel: { type: string; valueChain: string; keyPartners: string[]; keyResources: string[]; keyActivities: string[] };
  revenueModel: { primaryRevenue: string; secondaryRevenue: string[]; pricingStrategy: string; revenueProjection: string };
  costStructure: { fixedCosts: string[]; variableCosts: string[]; customerAcquisitionCost: string; breakEvenAnalysis: string };
  roiAnalysis: { investmentRequired: string; paybackPeriod: string; expectedRoi: string; riskAdjustedRoi: string };
  businessScore: number;
  businessVerdict: string;
  keySuccessFactors: string[];
}

interface CompetitorAnalysis {
  competitors: Array<{ name: string; type: string; marketPosition: string; strengths: string[]; weaknesses: string[]; marketShare: string }>;
  competitiveLandscape: { marketConcentration: string; competitionIntensity: string; marketGaps: string[] };
  differentiationOpportunities: Array<{ dimension: string; opportunity: string; feasibility: string }>;
  competitiveStrategy: { recommendedPositioning: string; keyDifferentiators: string[]; goToMarketStrategy: string };
  competitionScore: number;
  competitionVerdict: string;
}

interface KanoAnalysis {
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

interface RiskAssessment {
  riskAssessment: {
    marketRisks: Array<{ risk: string; probability: string; impact: string; riskScore: number; mitigation: string }>;
    technicalRisks: Array<{ risk: string; probability: string; impact: string; riskScore: number; mitigation: string }>;
    operationalRisks: Array<{ risk: string; probability: string; impact: string; riskScore: number; mitigation: string }>;
    financialRisks: Array<{ risk: string; probability: string; impact: string; riskScore: number; mitigation: string }>;
    legalRisks: Array<{ risk: string; probability: string; impact: string; riskScore: number; mitigation: string }>;
  };
  riskMatrix: { highPriority: string[]; mediumPriority: string[]; lowPriority: string[] };
  overallRiskLevel: string;
  riskScore: number;
  riskMitigationPlan: string;
}

interface Recommendations {
  mvpSuggestions: string[];
  marketEntryStrategy: string;
  riskMitigationMeasures: string[];
  nextSteps: string[];
}

// 综合评分概览组件
export function OverallScoreCard({ report }: { report: AnalysisReport }) {
  const scores = [
    { label: "需求有效性", score: report.demandValidation?.overallValidityScore || 0, icon: Target },
    { label: "市场可行性", score: report.marketAnalysis?.marketScore || 0, icon: TrendingUp },
    { label: "技术可行性", score: report.techAnalysis?.techScore || 0, icon: Cpu },
    { label: "商业可行性", score: report.businessAnalysis?.businessScore || 0, icon: DollarSign },
    { label: "竞争优势", score: report.competitorAnalysis?.competitionScore || 0, icon: Users },
    { label: "风险控制", score: 100 - (report.riskAssessment?.riskScore || 50), icon: Shield },
  ];

  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          综合评估
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row items-center gap-8">
          {/* 总分 */}
          <div className="flex-shrink-0">
            <ScoreGauge score={report.overallScore} label="综合评分" size="lg" />
          </div>
          {/* 各项分数 */}
          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-6">
            {scores.map(({ label, score, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="text-lg font-semibold">{score}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 需求验证卡片
export function DemandValidationCard({ data }: { data: DemandValidation }) {
  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            需求真实性验证
          </span>
          <Badge variant={data.isRealDemand ? "default" : "destructive"}>
            {data.isRealDemand ? "真实需求" : "伪需求风险"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 评分概览 */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <p className="text-2xl font-bold">{data.demandAnalysis.painPointValidity.score}</p>
            <p className="text-xs text-muted-foreground">痛点有效性</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <p className="text-2xl font-bold">{data.demandAnalysis.solutionFeasibility.score}</p>
            <p className="text-xs text-muted-foreground">方案可行性</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg text-center">
            <p className="text-2xl font-bold">{data.demandAnalysis.businessValue.score}</p>
            <p className="text-xs text-muted-foreground">商业价值</p>
          </div>
        </div>
        {/* 结论 */}
        <div className="p-4 bg-muted/20 rounded-lg">
          <p className="text-sm">{data.verdict}</p>
        </div>
        {/* 建议 */}
        {data.recommendations.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">改进建议</p>
            <ul className="space-y-1">
              {data.recommendations.map((rec, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// 市场分析卡片
export function MarketAnalysisCard({ data }: { data: MarketAnalysis }) {
  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-chart-3" />
          市场可行性分析
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 市场规模 */}
        <div>
          <p className="text-sm font-medium mb-2">市场规模 (TAM/SAM/SOM)</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="p-3 bg-blue-500/10 rounded-lg">
              <p className="text-xs text-muted-foreground">TAM</p>
              <p className="text-sm font-medium">{data.marketSize.tam}</p>
            </div>
            <div className="p-3 bg-green-500/10 rounded-lg">
              <p className="text-xs text-muted-foreground">SAM</p>
              <p className="text-sm font-medium">{data.marketSize.sam}</p>
            </div>
            <div className="p-3 bg-purple-500/10 rounded-lg">
              <p className="text-xs text-muted-foreground">SOM</p>
              <p className="text-sm font-medium">{data.marketSize.som}</p>
            </div>
          </div>
        </div>
        {/* 市场趋势 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium mb-2">增长率</p>
            <p className="text-lg font-bold text-green-500">{data.marketTrend.growthRate}</p>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">趋势方向</p>
            <p className="text-lg font-bold">{data.marketTrend.trendDirection}</p>
          </div>
        </div>
        {/* 关键洞察 */}
        {data.keyInsights.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">关键洞察</p>
            <ul className="space-y-1">
              {data.keyInsights.map((insight, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0 text-yellow-500" />
                  {insight}
                </li>
              ))}
            </ul>
          </div>
        )}
        {/* 结论 */}
        <div className="p-4 bg-muted/20 rounded-lg">
          <p className="text-sm">{data.marketVerdict}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// 技术分析卡片
export function TechAnalysisCard({ data }: { data: TechAnalysis }) {
  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-500" />
          技术可行性评估
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 技术难度 */}
        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
          <span className="text-sm">技术难度</span>
          <Badge variant="outline">{data.technicalDifficulty.overallLevel}</Badge>
        </div>
        {/* 开发周期 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground">MVP 周期</p>
            <p className="text-sm font-medium">{data.developmentEstimate.mvpTimeline}</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground">团队规模</p>
            <p className="text-sm font-medium">{data.developmentEstimate.teamSize}</p>
          </div>
        </div>
        {/* 技术栈推荐 */}
        <div>
          <p className="text-sm font-medium mb-2">推荐技术栈</p>
          <div className="flex flex-wrap gap-2">
            {data.techStackRecommendation.frontend.map((tech, i) => (
              <Badge key={`fe-${i}`} variant="secondary">{tech}</Badge>
            ))}
            {data.techStackRecommendation.backend.map((tech, i) => (
              <Badge key={`be-${i}`} variant="secondary">{tech}</Badge>
            ))}
            {data.techStackRecommendation.database.map((tech, i) => (
              <Badge key={`db-${i}`} variant="secondary">{tech}</Badge>
            ))}
          </div>
        </div>
        {/* 结论 */}
        <div className="p-4 bg-muted/20 rounded-lg">
          <p className="text-sm">{data.techVerdict}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// 风险评估卡片
export function RiskAssessmentCard({ data }: { data: RiskAssessment }) {
  const getRiskIcon = (level: string) => {
    if (level === "高") return <XCircle className="w-4 h-4 text-red-500" />;
    if (level === "中") return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    return <CheckCircle2 className="w-4 h-4 text-green-500" />;
  };

  const allRisks = [
    ...data.riskAssessment.marketRisks.map(r => ({ ...r, type: "市场" })),
    ...data.riskAssessment.technicalRisks.map(r => ({ ...r, type: "技术" })),
    ...data.riskAssessment.operationalRisks.map(r => ({ ...r, type: "运营" })),
    ...data.riskAssessment.financialRisks.map(r => ({ ...r, type: "财务" })),
  ].sort((a, b) => b.riskScore - a.riskScore).slice(0, 5);

  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-500" />
            风险评估
          </span>
          <Badge variant={data.overallRiskLevel === "高" ? "destructive" : data.overallRiskLevel === "中" ? "default" : "secondary"}>
            {data.overallRiskLevel}风险
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 风险矩阵 */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 bg-red-500/10 rounded-lg">
            <p className="text-xs text-muted-foreground">高优先级</p>
            <p className="text-lg font-bold text-red-500">{data.riskMatrix.highPriority.length}</p>
          </div>
          <div className="p-3 bg-yellow-500/10 rounded-lg">
            <p className="text-xs text-muted-foreground">中优先级</p>
            <p className="text-lg font-bold text-yellow-500">{data.riskMatrix.mediumPriority.length}</p>
          </div>
          <div className="p-3 bg-green-500/10 rounded-lg">
            <p className="text-xs text-muted-foreground">低优先级</p>
            <p className="text-lg font-bold text-green-500">{data.riskMatrix.lowPriority.length}</p>
          </div>
        </div>
        {/* 主要风险 */}
        <div>
          <p className="text-sm font-medium mb-2">主要风险</p>
          <div className="space-y-2">
            {allRisks.map((risk, i) => (
              <div key={i} className="p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium flex items-center gap-2">
                    {getRiskIcon(risk.impact)}
                    {risk.risk}
                  </span>
                  <Badge variant="outline" className="text-xs">{risk.type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{risk.mitigation}</p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// KANO 分析卡片
export function KanoAnalysisCard({ data }: { data: KanoAnalysis }) {
  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-500" />
          KANO 需求分析
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* MVP 功能 */}
        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            MVP 核心功能
          </p>
          <div className="flex flex-wrap gap-2">
            {data.mvpFeatures.map((feature, i) => (
              <Badge key={i} className="bg-green-500/20 text-green-500">{feature}</Badge>
            ))}
          </div>
        </div>
        {/* 二期功能 */}
        {data.phase2Features.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">二期功能</p>
            <div className="flex flex-wrap gap-2">
              {data.phase2Features.map((feature, i) => (
                <Badge key={i} variant="secondary">{feature}</Badge>
              ))}
            </div>
          </div>
        )}
        {/* 功能路线图 */}
        <div className="p-4 bg-muted/20 rounded-lg">
          <p className="text-sm">{data.featureRoadmap}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// 建议卡片
export function RecommendationsCard({ data }: { data: Recommendations }) {
  return (
    <Card className="glass border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
          行动建议
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 下一步行动 */}
        <div>
          <p className="text-sm font-medium mb-2">下一步行动</p>
          <div className="space-y-2">
            {data.nextSteps.map((step, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-muted/20 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </div>
                <span className="text-sm">{step}</span>
              </div>
            ))}
          </div>
        </div>
        {/* 市场进入策略 */}
        {data.marketEntryStrategy && (
          <div className="p-4 bg-muted/20 rounded-lg">
            <p className="text-sm font-medium mb-1">市场进入策略</p>
            <p className="text-sm text-muted-foreground">{data.marketEntryStrategy}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// 导出类型
export type { AnalysisReport };
