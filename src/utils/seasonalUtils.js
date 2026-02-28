// 获取当前季节
export function getCurrentSeason() {
  const month = new Date().getMonth() + 1;
  if (month >= 3 && month <= 5) return '春季';
  if (month >= 6 && month <= 8) return '夏季';
  if (month >= 9 && month <= 11) return '秋季';
  return '冬季';
}

// 判断是否为销售旺季
export function isPeakSeason(product, currentSeason) {
  const { title, description } = product;
  const text = `${title} ${description || ''}`.toLowerCase();

  // 根据商品特征和季节判断
  const seasonalKeywords = {
    春季: ['春', '花', '茶', '果干'],
    夏季: ['冰', '凉', '饮料', '水果'],
    秋季: ['坚果', '干果', '月饼'],
    冬季: ['热', '暖', '巧克力', '糖果']
  };

  // 检查商品是否包含当前季节的关键词
  return seasonalKeywords[currentSeason].some(keyword => text.includes(keyword.toLowerCase()));
}

// 获取季节性建议
export function getSeasonalAdvice(product, currentSeason) {
  const isPeak = isPeakSeason(product, currentSeason);
  
  if (isPeak) {
    return {
      advice: '当前处于销售旺季，建议：',
      actions: [
        '适当增加库存',
        '加强营销推广',
        '确保供应链稳定'
      ]
    };
  }
  
  return {
    advice: '当前处于销售淡季，建议：',
    actions: [
      '控制库存水平',
      '开展促销活动',
      '开发新产品'
    ]
  };
} 
