import { Idea } from '../../../entities/idea.entity';
import { AnalysisReport } from '../../../entities/analysis-report.entity';

// 5W2H分析Prompt
export function get5W2HPrompt(idea: Idea): string {
  return `基于用户提供的产品想法，请从5W2H维度进行深度分析：

【用户输入】
产品名称：${idea.name}
产品描述：${idea.description}
目标用户：${idea.targetUsers}
想解决的问题：${idea.problem}
初步解决方案：${idea.solution || '未提供'}
行业领域：${idea.industry || '未指定'}
商业模式：${idea.businessModel || '未提供'}

请按以下JSON格式输出分析结果：
{
  "what": {
    "productDefinition": "产品是什么，核心功能定义",
    "problemScope": "解决问题的范围界定",
    "valueProposition": "核心价值主张"
  },
  "why": {
    "userPainPoints": ["痛点1", "痛点2"],
    "marketDemand": "市场需求背景",
    "necessity": "为什么现在需要这个产品"
  },
  "who": {
    "primaryUsers": "核心目标用户画像",
    "secondaryUsers": "次要用户群体",
    "stakeholders": ["利益相关者列表"]
  },
  "when": {
    "usageScenarios": ["使用场景1", "使用场景2"],
    "frequency": "使用频率预估",
    "timing": "市场时机分析"
  },
  "where": {
    "platforms": ["平台1", "平台2"],
    "geographicScope": "地域范围",
    "usageContext": "使用环境"
  },
  "how": {
    "solutionApproach": "解决方案路径",
    "keyFeatures": ["核心功能1", "核心功能2"],
    "userJourney": "用户使用流程"
  },
  "howMuch": {
    "developmentCost": "开发成本预估",
    "operationCost": "运营成本预估",
    "resourceRequirements": "资源需求"
  },
  "completenessScore": 85,
  "suggestions": ["建议补充的信息1", "建议补充的信息2"]
}`;
}

// 需求真实性验证Prompt
export function getDemandValidationPrompt(idea: Idea, fiveWTwoH: any): string {
  return `请作为资深产品经理，验证以下产品需求的真实性：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}
目标用户：${idea.targetUsers}
想解决的问题：${idea.problem}

【5W2H分析结果】
${JSON.stringify(fiveWTwoH, null, 2)}

请从以下三个维度判断需求真实性：
1. 用户是否真的有这个需求？（识别伪需求）
2. 需求能否被有效解决？（识别隐形假设）
3. 企业是否有动力解决这个需求？（商业价值）

请按以下JSON格式输出：
{
  "isRealDemand": true,
  "demandAnalysis": {
    "painPointValidity": {
      "score": 80,
      "analysis": "分析说明",
      "evidence": ["支撑证据"]
    },
    "solutionFeasibility": {
      "score": 75,
      "hiddenAssumptions": ["隐形假设1"],
      "risks": ["风险点"]
    },
    "businessValue": {
      "score": 70,
      "valuePoints": ["价值点"],
      "concerns": ["顾虑点"]
    }
  },
  "overallValidityScore": 75,
  "verdict": "真实需求/伪需求/需要进一步验证",
  "recommendations": ["建议1", "建议2"]
}`;
}

// 市场可行性分析Prompt
export function getMarketAnalysisPrompt(idea: Idea, fiveWTwoH: any): string {
  return `请分析以下产品的市场可行性：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}
目标用户：${idea.targetUsers}
行业领域：${idea.industry || '未指定'}

【5W2H分析结果】
${JSON.stringify(fiveWTwoH, null, 2)}

分析维度：
1. 市场规模（TAM/SAM/SOM）
2. 市场增长趋势
3. 用户需求强度
4. 市场成熟度
5. 进入壁垒

请按以下JSON格式输出：
{
  "marketSize": {
    "tam": "总可触达市场规模估算",
    "sam": "可服务市场规模估算",
    "som": "可获得市场规模估算",
    "dataSource": "数据来源说明"
  },
  "marketTrend": {
    "growthRate": "增长率预估",
    "trendDirection": "上升/稳定/下降",
    "drivingFactors": ["驱动因素"],
    "riskFactors": ["风险因素"]
  },
  "demandIntensity": {
    "score": 80,
    "frequency": "高频/中频/低频",
    "willingnessToPay": "付费意愿评估"
  },
  "marketMaturity": {
    "stage": "萌芽期/成长期/成熟期/衰退期",
    "competitionLevel": "竞争激烈程度",
    "opportunityWindow": "机会窗口分析"
  },
  "entryBarriers": {
    "technical": "技术壁垒",
    "capital": "资金壁垒",
    "regulatory": "政策壁垒",
    "brand": "品牌壁垒"
  },
  "marketScore": 75,
  "marketVerdict": "市场可行性结论",
  "keyInsights": ["关键洞察1", "关键洞察2"]
}`;
}

// 技术可行性评估Prompt
export function getTechAnalysisPrompt(idea: Idea, fiveWTwoH: any): string {
  return `请评估以下产品的技术可行性：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}
初步解决方案：${idea.solution || '未提供'}

【5W2H分析中的功能需求】
${JSON.stringify(fiveWTwoH?.how || {}, null, 2)}

评估维度：
1. 技术难度评估
2. 技术栈建议
3. 开发周期预估
4. 技术风险识别

请按以下JSON格式输出：
{
  "technicalDifficulty": {
    "overallLevel": "简单/中等/困难/极难",
    "score": 70,
    "keyChallenges": ["技术挑战1", "技术挑战2"],
    "breakthroughNeeded": false
  },
  "techStackRecommendation": {
    "frontend": ["推荐技术"],
    "backend": ["推荐技术"],
    "database": ["推荐技术"],
    "infrastructure": ["推荐技术"],
    "thirdPartyServices": ["第三方服务"]
  },
  "developmentEstimate": {
    "mvpTimeline": "MVP开发周期",
    "fullVersionTimeline": "完整版开发周期",
    "teamSize": "建议团队规模",
    "keyMilestones": ["里程碑1", "里程碑2"]
  },
  "technicalRisks": [
    {
      "risk": "风险描述",
      "probability": "高/中/低",
      "impact": "高/中/低",
      "mitigation": "缓解措施"
    }
  ],
  "techScore": 75,
  "techVerdict": "技术可行性结论",
  "recommendations": ["技术建议1", "技术建议2"]
}`;
}

// 商业可行性分析Prompt
export function getBusinessAnalysisPrompt(idea: Idea, fiveWTwoH: any, marketAnalysis: any): string {
  return `请分析以下产品的商业可行性：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}
商业模式：${idea.businessModel || '未提供'}

【市场分析结果】
${JSON.stringify(marketAnalysis, null, 2)}

分析维度：
1. 商业模式设计
2. 盈利模式分析
3. 成本结构分析
4. 投资回报预估

请按以下JSON格式输出：
{
  "businessModel": {
    "type": "商业模式类型（B2C/B2B/平台等）",
    "valueChain": "价值链分析",
    "keyPartners": ["关键合作伙伴"],
    "keyResources": ["关键资源"],
    "keyActivities": ["关键活动"]
  },
  "revenueModel": {
    "primaryRevenue": "主要收入来源",
    "secondaryRevenue": ["次要收入来源"],
    "pricingStrategy": "定价策略建议",
    "revenueProjection": "收入预测"
  },
  "costStructure": {
    "fixedCosts": ["固定成本项"],
    "variableCosts": ["可变成本项"],
    "customerAcquisitionCost": "获客成本预估",
    "breakEvenAnalysis": "盈亏平衡分析"
  },
  "roiAnalysis": {
    "investmentRequired": "所需投资",
    "paybackPeriod": "回本周期",
    "expectedRoi": "预期投资回报率",
    "riskAdjustedRoi": "风险调整后ROI"
  },
  "businessScore": 70,
  "businessVerdict": "商业可行性结论",
  "keySuccessFactors": ["关键成功因素"]
}`;
}

// 竞品分析Prompt
export function getCompetitorAnalysisPrompt(idea: Idea): string {
  return `请对以下产品进行竞品分析：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}
目标用户：${idea.targetUsers}
行业领域：${idea.industry || '未指定'}

分析内容：
1. 识别主要竞品（直接竞品、间接竞品、潜在竞品）
2. 竞品对比分析
3. 差异化机会
4. 竞争策略建议

请按以下JSON格式输出：
{
  "competitors": [
    {
      "name": "竞品名称",
      "type": "直接竞品/间接竞品/潜在竞品",
      "marketPosition": "市场定位",
      "strengths": ["优势"],
      "weaknesses": ["劣势"],
      "marketShare": "市场份额估算"
    }
  ],
  "competitiveLandscape": {
    "marketConcentration": "市场集中度",
    "competitionIntensity": "竞争激烈程度",
    "marketGaps": ["市场空白点"]
  },
  "differentiationOpportunities": [
    {
      "dimension": "差异化维度",
      "opportunity": "机会描述",
      "feasibility": "可行性评估"
    }
  ],
  "competitiveStrategy": {
    "recommendedPositioning": "建议定位",
    "keyDifferentiators": ["核心差异点"],
    "goToMarketStrategy": "市场进入策略"
  },
  "competitionScore": 65,
  "competitionVerdict": "竞争分析结论"
}`;
}

// KANO需求分析Prompt
export function getKanoAnalysisPrompt(idea: Idea, fiveWTwoH: any): string {
  return `基于产品功能需求，进行KANO模型分析：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}

【功能需求】
${JSON.stringify(fiveWTwoH?.how?.keyFeatures || [], null, 2)}

请将功能分类为：
- M (Must-be): 必备型需求 - 不满足会很不满意，满足了觉得理应如此
- O (One-dimensional): 期望型需求 - 满意度与满足程度成正比
- A (Attractive): 魅力型需求 - 意想不到的，提供后满意度大幅提升
- I (Indifferent): 无差异需求 - 用户不在意
- R (Reverse): 反向需求 - 提供后满意度反而下降

请按以下JSON格式输出：
{
  "kanoAnalysis": {
    "mustHave": [
      {"feature": "功能名", "reason": "分类原因", "priority": 1}
    ],
    "oneDimensional": [
      {"feature": "功能名", "reason": "分类原因", "priority": 2}
    ],
    "attractive": [
      {"feature": "功能名", "reason": "分类原因", "priority": 3}
    ],
    "indifferent": [
      {"feature": "功能名", "reason": "分类原因"}
    ],
    "reverse": [
      {"feature": "功能名", "reason": "分类原因"}
    ]
  },
  "mvpFeatures": ["MVP必须包含的功能"],
  "phase2Features": ["第二阶段功能"],
  "niceToHave": ["锦上添花功能"],
  "featureRoadmap": "功能路线图建议",
  "kanoScore": 80
}`;
}

// 风险评估Prompt
export function getRiskAssessmentPrompt(idea: Idea, report: AnalysisReport): string {
  return `请对以下产品进行全面风险评估：

【产品信息】
产品名称：${idea.name}
产品描述：${idea.description}

【前序分析结果摘要】
- 需求真实性评分：${report.demandValidation?.overallValidityScore || '未分析'}
- 市场可行性评分：${report.marketAnalysis?.marketScore || '未分析'}
- 技术可行性评分：${report.techAnalysis?.techScore || '未分析'}
- 商业可行性评分：${report.businessAnalysis?.businessScore || '未分析'}
- 竞争分析评分：${report.competitorAnalysis?.competitionScore || '未分析'}

风险维度：
1. 市场风险
2. 技术风险
3. 运营风险
4. 财务风险
5. 法律合规风险

请按以下JSON格式输出：
{
  "riskAssessment": {
    "marketRisks": [
      {
        "risk": "风险描述",
        "probability": "高/中/低",
        "impact": "高/中/低",
        "riskScore": 70,
        "mitigation": "缓解措施"
      }
    ],
    "technicalRisks": [],
    "operationalRisks": [],
    "financialRisks": [],
    "legalRisks": []
  },
  "riskMatrix": {
    "highPriority": ["需立即关注的风险"],
    "mediumPriority": ["需要监控的风险"],
    "lowPriority": ["可接受的风险"]
  },
  "overallRiskLevel": "高/中/低",
  "riskScore": 65,
  "riskMitigationPlan": "风险缓解总体方案"
}`;
}
