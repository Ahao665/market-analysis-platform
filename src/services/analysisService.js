import { getCurrentSeason, isPeakSeason } from '../utils/seasonalUtils';

const analysisService = {
  // 直接生成分析，不查数据库
  async generateAnalysis(product) {
    const analysis = {
      productId: product.id,
      riskLevel: analysisService.calculateRiskLevel(product),
      marketPosition: analysisService.analyzeMarketPosition(product),
      seasonalAnalysis: analysisService.analyzeSeasonal(product),
      financialAnalysis: analysisService.analyzeFinancial(product),
      recommendations: analysisService.generateRecommendations(product)
    };
    return analysis;
  },

  // 这里直接返回 null，表示没有历史分析
  async getAnalysis() {
    return null;
  },

  calculateRiskLevel(product) {
    const { sales, profit_margin, price } = product;
    let salesScore;
    if (sales < 100) {
      salesScore = 3;
    } else if (sales < 500) {
      salesScore = 2;
    } else {
      salesScore = 1;
    }
    let profitScore;
    if (profit_margin < 15) {
      profitScore = 3;
    } else if (profit_margin < 25) {
      profitScore = 2;
    } else {
      profitScore = 1;
    }
    let priceScore;
    if (price < 20) {
      priceScore = 1;
    } else if (price < 50) {
      priceScore = 2;
    } else {
      priceScore = 3;
    }
    const totalScore = salesScore + profitScore + priceScore;
    if (totalScore <= 4) {
      return '低';
    }
    if (totalScore <= 7) {
      return '中';
    }
    return '高';
  },

  analyzeMarketPosition(product) {
    const { price, sales, title, description } = product;
    const text = `${title} ${description || ''}`.toLowerCase();
    let priceLevel;
    if (price < 20) {
      priceLevel = '低价位';
    } else if (price < 50) {
      priceLevel = '中价位';
    } else {
      priceLevel = '高价位';
    }
    const targetAudience = [];
    if (text.includes('儿童') || text.includes('卡通')) {
      targetAudience.push('儿童');
    }
    if (text.includes('办公室') || text.includes('工作')) {
      targetAudience.push('上班族');
    }
    if (text.includes('健身') || text.includes('健康')) {
      targetAudience.push('健身人群');
    }
    if (targetAudience.length === 0) {
      targetAudience.push('大众消费者');
    }
    let competitionLevel;
    if (sales < 100) {
      competitionLevel = '高';
    } else if (sales < 500) {
      competitionLevel = '中';
    } else {
      competitionLevel = '低';
    }
    return {
      priceLevel,
      targetAudience,
      competitionLevel
    };
  },

  analyzeSeasonal(product) {
    const currentSeason = getCurrentSeason();
    const isPeak = isPeakSeason(product, currentSeason);
    let seasonalTrend;
    if (isPeak) {
      seasonalTrend = '当前处于销售旺季，建议适当增加库存';
    } else {
      seasonalTrend = '当前处于销售淡季，建议控制库存，适当促销';
    }
    return {
      currentSeason,
      isPeakSeason: isPeak,
      seasonalTrend
    };
  },

  analyzeFinancial(product) {
    const { price, sales, profit_margin } = product;
    const minInvestment = price * sales * 0.3;
    const expectedROI = (profit_margin / 100) * 100;
    const monthlyProfit = (price * sales * profit_margin) / 100;
    const breakEvenMonths = Math.ceil(minInvestment / monthlyProfit);
    const breakEvenTime = `${breakEvenMonths}个月`;
    return {
      minInvestment,
      expectedROI,
      breakEvenTime
    };
  },

  generateRecommendations(product) {
    const { sales, price, title, description } = product;
    const recommendations = {
      shortTerm: [],
      longTerm: [],
      riskControl: []
    };

    // 根据商品标题和描述生成个性化建议
    const text = `${title} ${description || ''}`.toLowerCase();
    const isSnack = text.includes('零食') || text.includes('小吃');
    const isCandy = text.includes('糖果') || text.includes('巧克力');
    const isDrink = text.includes('饮料') || text.includes('饮品');
    const isInstant = text.includes('方便') || text.includes('速食');

    // 短期建议
    if (sales < 100) {
      if (isSnack) {
        recommendations.shortTerm.push('建议小批量试销，观察市场反应');
        recommendations.shortTerm.push('可以搭配热销零食进行促销');
      } else if (isCandy) {
        recommendations.shortTerm.push('建议在节假日期间重点推广');
        recommendations.shortTerm.push('可以搭配礼盒装进行销售');
      } else if (isDrink) {
        recommendations.shortTerm.push('建议在夏季重点推广');
        recommendations.shortTerm.push('可以搭配零食进行组合销售');
      } else if (isInstant) {
        recommendations.shortTerm.push('建议在办公区域重点推广');
        recommendations.shortTerm.push('可以搭配饮料进行促销');
      } else {
        recommendations.shortTerm.push('建议小批量进货，控制库存风险');
        recommendations.shortTerm.push('可以搭配热销商品进行促销');
      }
    } else if (sales < 500) {
      if (isSnack) {
        recommendations.shortTerm.push('可以适当增加进货量，建立稳定供应');
        recommendations.shortTerm.push('建议开发不同规格包装，满足不同需求');
      } else if (isCandy) {
        recommendations.shortTerm.push('可以建立会员制度，提高客户粘性');
        recommendations.shortTerm.push('建议开发礼盒装，提升产品档次');
      } else if (isDrink) {
        recommendations.shortTerm.push('可以建立配送体系，提高服务效率');
        recommendations.shortTerm.push('建议开发不同口味，满足多样化需求');
      } else if (isInstant) {
        recommendations.shortTerm.push('可以建立团购渠道，扩大销售规模');
        recommendations.shortTerm.push('建议开发不同规格，满足不同场景需求');
      } else {
        recommendations.shortTerm.push('可以适当增加库存，应对需求增长');
        recommendations.shortTerm.push('建议开发组合装，提升销售效率');
      }
    } else if (isSnack) {
      recommendations.shortTerm.push('建议建立品牌专区，提升品牌形象');
      recommendations.shortTerm.push('可以开发高端系列，满足高端市场需求');
    } else if (isCandy) {
      recommendations.shortTerm.push('建议建立礼盒专区，提升产品档次');
      recommendations.shortTerm.push('可以开发节日限定款，提升品牌价值');
    } else if (isDrink) {
      recommendations.shortTerm.push('建议建立饮品专区，提升品牌形象');
      recommendations.shortTerm.push('可以开发健康饮品系列，满足健康需求');
    } else if (isInstant) {
      recommendations.shortTerm.push('建议建立速食专区，提升品牌形象');
      recommendations.shortTerm.push('可以开发健康速食系列，满足健康需求');
    } else {
      recommendations.shortTerm.push('建议建立品牌专区，提升品牌形象');
      recommendations.shortTerm.push('可以开发高端系列，满足高端市场需求');
    }

    // 长期建议
    if (price < 20) {
      if (isSnack) {
        recommendations.longTerm.push('建议建立自有品牌，提升产品价值');
        recommendations.longTerm.push('可以开发健康零食系列，满足健康需求');
      } else if (isCandy) {
        recommendations.longTerm.push('建议建立糖果品牌，提升品牌价值');
        recommendations.longTerm.push('可以开发无糖系列，满足健康需求');
      } else if (isDrink) {
        recommendations.longTerm.push('建议建立饮品品牌，提升品牌价值');
        recommendations.longTerm.push('可以开发低糖系列，满足健康需求');
      } else if (isInstant) {
        recommendations.longTerm.push('建议建立速食品牌，提升品牌价值');
        recommendations.longTerm.push('可以开发健康速食系列，满足健康需求');
      } else {
        recommendations.longTerm.push('建议建立自有品牌，提升产品价值');
        recommendations.longTerm.push('可以开发健康系列，满足健康需求');
      }
    } else if (price < 50) {
      if (isSnack) {
        recommendations.longTerm.push('建议建立品牌连锁店，扩大销售渠道');
        recommendations.longTerm.push('可以开发有机零食系列，提升产品档次');
      } else if (isCandy) {
        recommendations.longTerm.push('建议建立品牌专卖店，提升品牌形象');
        recommendations.longTerm.push('可以开发进口糖果系列，提升产品档次');
      } else if (isDrink) {
        recommendations.longTerm.push('建议建立品牌体验店，提升品牌形象');
        recommendations.longTerm.push('可以开发进口饮品系列，提升产品档次');
      } else if (isInstant) {
        recommendations.longTerm.push('建议建立品牌体验店，提升品牌形象');
        recommendations.longTerm.push('可以开发进口速食系列，提升产品档次');
      } else {
        recommendations.longTerm.push('建议建立品牌连锁店，扩大销售渠道');
        recommendations.longTerm.push('可以开发进口系列，提升产品档次');
      }
    } else if (isSnack) {
      recommendations.longTerm.push('建议建立高端零食品牌，提升品牌价值');
      recommendations.longTerm.push('可以开发定制化零食服务，满足高端需求');
    } else if (isCandy) {
      recommendations.longTerm.push('建议建立高端糖果品牌，提升品牌价值');
      recommendations.longTerm.push('可以开发定制化糖果服务，满足高端需求');
    } else if (isDrink) {
      recommendations.longTerm.push('建议建立高端饮品品牌，提升品牌价值');
      recommendations.longTerm.push('可以开发定制化饮品服务，满足高端需求');
    } else if (isInstant) {
      recommendations.longTerm.push('建议建立高端速食品牌，提升品牌价值');
      recommendations.longTerm.push('可以开发定制化速食服务，满足高端需求');
    } else {
      recommendations.longTerm.push('建议建立高端品牌，提升品牌价值');
      recommendations.longTerm.push('可以开发定制化服务，满足高端需求');
    }

    // 风险控制
    if (sales < 100) {
      if (isSnack) {
        recommendations.riskControl.push('建立食品安全追溯系统，降低食品安全风险');
        recommendations.riskControl.push('建立库存预警机制，避免食品过期');
      } else if (isCandy) {
        recommendations.riskControl.push('建立食品安全追溯系统，降低食品安全风险');
        recommendations.riskControl.push('建立库存预警机制，避免糖果过期');
      } else if (isDrink) {
        recommendations.riskControl.push('建立食品安全追溯系统，降低食品安全风险');
        recommendations.riskControl.push('建立库存预警机制，避免饮料过期');
      } else if (isInstant) {
        recommendations.riskControl.push('建立食品安全追溯系统，降低食品安全风险');
        recommendations.riskControl.push('建立库存预警机制，避免速食过期');
      } else {
        recommendations.riskControl.push('建立食品安全追溯系统，降低食品安全风险');
        recommendations.riskControl.push('建立库存预警机制，避免商品过期');
      }
    } else if (sales < 500) {
      if (isSnack) {
        recommendations.riskControl.push('建立供应商评估体系，降低供应链风险');
        recommendations.riskControl.push('建立食品安全管理体系，降低安全风险');
      } else if (isCandy) {
        recommendations.riskControl.push('建立供应商评估体系，降低供应链风险');
        recommendations.riskControl.push('建立食品安全管理体系，降低安全风险');
      } else if (isDrink) {
        recommendations.riskControl.push('建立供应商评估体系，降低供应链风险');
        recommendations.riskControl.push('建立食品安全管理体系，降低安全风险');
      } else if (isInstant) {
        recommendations.riskControl.push('建立供应商评估体系，降低供应链风险');
        recommendations.riskControl.push('建立食品安全管理体系，降低安全风险');
      } else {
        recommendations.riskControl.push('建立供应商评估体系，降低供应链风险');
        recommendations.riskControl.push('建立食品安全管理体系，降低安全风险');
      }
    } else if (isSnack) {
      recommendations.riskControl.push('建立食品安全追溯系统，降低安全风险');
      recommendations.riskControl.push('建立品牌保护机制，防范仿冒风险');
    } else if (isCandy) {
      recommendations.riskControl.push('建立食品安全追溯系统，降低安全风险');
      recommendations.riskControl.push('建立品牌保护机制，防范仿冒风险');
    } else if (isDrink) {
      recommendations.riskControl.push('建立食品安全追溯系统，降低安全风险');
      recommendations.riskControl.push('建立品牌保护机制，防范仿冒风险');
    } else if (isInstant) {
      recommendations.riskControl.push('建立食品安全追溯系统，降低安全风险');
      recommendations.riskControl.push('建立品牌保护机制，防范仿冒风险');
    } else {
      recommendations.riskControl.push('建立食品安全追溯系统，降低安全风险');
      recommendations.riskControl.push('建立品牌保护机制，防范仿冒风险');
    }

    return recommendations;
  }
};

export default analysisService; 
