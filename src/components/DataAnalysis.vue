<template>
  <div class="analysis-section">
    <h1>市场洞察</h1>
    
    <!-- 商品分析卡片 -->
    <div v-if="selectedItem" class="selected-item-analysis">
      <div class="analysis-header">
        <h2>{{ selectedItem.title }} 分析报告</h2>
        <button class="back-btn" type="button" @click="clearSelection">
          <i class="fas fa-arrow-left" />
          返回
        </button>
      </div>
      
      <div class="analysis-grid">
        <!-- 基础数据 -->
        <div class="analysis-card">
          <h3>基础指标</h3>
          <div class="data-grid">
            <div class="data-item">
              <span class="label">单价</span>
              <span class="value">¥{{ usdToCny(selectedItem.price) }}</span>
            </div>
            <div class="data-item">
              <span class="label">销量</span>
              <span class="value">{{ selectedItem.sales }}</span>
            </div>
            <div class="data-item">
              <span class="label">销售额</span>
              <span class="value">¥{{ (usdToCny(selectedItem.price) * selectedItem.sales).toFixed(2) }}</span>
            </div>
            <div class="data-item">
              <span class="label">利润率</span>
              <span class="value">{{ selectedItem.profit_margin }}%</span>
            </div>
          </div>
        </div>

        <!-- 市场定位 -->
        <div class="analysis-card">
          <h3>市场定位</h3>
          <div class="market-position">
            <div class="position-item">
              <span class="label">价格区间</span>
              <span class="value">{{ getPriceRange(selectedItem.priceCny) }}</span>
            </div>
            <div class="position-item">
              <span class="label">销量排名</span>
              <span class="value">前 {{ getSalesRank(selectedItem.sales) }}%</span>
            </div>
            <div class="position-item">
              <span class="label">利润排名</span>
              <span class="value">前 {{ getProfitRank(selectedItem.profit_margin) }}%</span>
            </div>
          </div>
        </div>

        <!-- 竞品格局 -->
        <div class="analysis-card">
          <h3>竞品格局</h3>
          <div class="competitor-list">
            <div v-for="competitor in getCompetitors(selectedItem)" :key="competitor.id" class="competitor-item">
              <div class="competitor-info">
                <h4>{{ competitor.title }}</h4>
                <p>售价: ¥{{ usdToCny(competitor.price) }}</p>
                <p>销量: {{ competitor.sales }}</p>
              </div>
              <div class="competitor-comparison">
                <div class="comparison-item" :class="getComparisonClass(competitor.price, selectedItem.price)">
                  价格 {{ getComparisonText(competitor.price, selectedItem.price) }}
                </div>
                <div class="comparison-item" :class="getComparisonClass(competitor.sales, selectedItem.sales)">
                  销量 {{ getComparisonText(competitor.sales, selectedItem.sales) }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 经营建议 -->
        <div class="analysis-card">
          <h3>经营策略</h3>
          <div class="suggestions">
            <div v-for="(suggestion, index) in getSuggestions(selectedItem)" :key="index" class="suggestion-item">
              <i class="fas fa-lightbulb" />
              <p>{{ suggestion }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 趋势分析 -->
    <div v-else class="market-analysis">
      <div class="analysis-grid">
        <!-- 分类分析 -->
        <div class="analysis-card category-analysis">
          <h3>行业分析</h3>
          <div class="category-grid">
            <div 
              v-for="(category, key) in categories" 
              :key="key" 
              class="category-card"
            >
              <div class="category-header">
                <h4>{{ category.name }}</h4>
                <button class="detail-btn" type="button" @click="goToCategoryDetail(key)">
                  查看分析
                </button>
              </div>
              <div v-if="categoryAnalysis[key]" class="category-stats">
                <div class="stat-item">
                  <span class="label">商品数</span>
                  <span class="value">{{ categoryAnalysis[key].totalItems }}</span>
                </div>
                <div class="stat-item">
                  <span class="label">平均单价</span>
                  <span class="value">¥{{ categoryAnalysis[key].avgPrice.toFixed(2) }}</span>
                </div>
                <div class="stat-item">
                  <span class="label">平均销量</span>
                  <span class="value">{{ Math.round(categoryAnalysis[key].avgSales) }}</span>
                </div>
                <div class="stat-item">
                  <span class="label">平均利润</span>
                  <span class="value">{{ categoryAnalysis[key].avgProfit.toFixed(1) }}%</span>
                </div>
              </div>
              <div v-if="categoryAnalysis[key]" class="category-keywords">
                <span class="label">热门标签:</span>
                <div class="keyword-tags">
                  <span
                    v-for="keyword in categoryAnalysis[key].keywords" 
                    :key="keyword" 
                    class="keyword-tag"
                  >
                    {{ keyword }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 市场分布 -->
        <div class="analysis-card">
          <h3>市场分布</h3>
          <div class="trend-analysis">
            <div class="trend-item">
              <h4>价格区间</h4>
              <div class="trend-data">
                <div class="trend-bar">
                  <div class="bar-label">入门级 (¥0-20)</div>
                  <div class="bar-value">{{ priceDistribution.low }}%</div>
                </div>
                <div class="trend-bar">
                  <div class="bar-label">中端市场 (¥20-50)</div>
                  <div class="bar-value">{{ priceDistribution.medium }}%</div>
                </div>
                <div class="trend-bar">
                  <div class="bar-label">高端精品 (¥50+)</div>
                  <div class="bar-value">{{ priceDistribution.high }}%</div>
                </div>
              </div>
            </div>
            <div class="trend-item">
              <h4>销量等级</h4>
              <div class="trend-data">
                <div class="trend-bar">
                  <div class="bar-label">高频周转</div>
                  <div class="bar-value">{{ salesDistribution.hot }}%</div>
                </div>
                <div class="trend-bar">
                  <div class="bar-label">标准水平</div>
                  <div class="bar-value">{{ salesDistribution.normal }}%</div>
                </div>
                <div class="trend-bar">
                  <div class="bar-label">低频周转</div>
                  <div class="bar-value">{{ salesDistribution.cold }}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 战略推荐 -->
        <div class="analysis-card">
          <h3>战略推荐</h3>
          <div class="recommendation-list">
            <div v-for="item in recommendedItems" :key="item.id" class="recommendation-item">
              <div class="recommendation-info">
                <h4>{{ item.title }}</h4>
                <p>售价: ¥{{ usdToCny(item.price) }}</p>
                <p>销量: {{ item.sales }}</p>
                <p>利润: {{ item.profit_margin }}%</p>
                <p class="category-tag">
                  {{ categories[determineCategory(item)].name }}
                </p>
              </div>
              <div class="recommendation-actions">
                <button class="action-btn" type="button" @click="selectItem(item)">
                  深度分析
                </button>
                <button class="action-btn" type="button" @click="addToFavorites(item)">
                  加入收藏
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'DataAnalysis',
  data() {
    return {
      snacks: [],
      selectedItem: null,
      categories: {
        local: { name: '地方特产', icon: 'fa-map-marker-alt', keywords: ['特产', '地方特色', '传统', '老字号'] },
        breakfast: { name: '元气早餐', icon: 'fa-coffee', keywords: ['早餐', '面包', '蛋糕', '吐司'] },
        daily: { name: '休闲零食', icon: 'fa-cookie', keywords: ['饼干', '薯片', '瓜子', '花生'] },
        trending: { name: '潮流风向', icon: 'fa-fire', keywords: ['网红', '爆款', '小红书', 'TikTok'] },
        imported: { name: '全球精选', icon: 'fa-globe', keywords: ['进口', '韩国', '日本', '泰国'] }
      },
      priceDistribution: {
        low: 75,
        medium: 20,
        high: 5
      },
      salesDistribution: {
        hot: 15,
        normal: 70,
        cold: 15
      },
      recommendedItems: [],
      categoryAnalysis: {}
    };
  },
  created() {
    this.fetchSnacks();
    const itemId = this.$route.query.itemId;
    if (itemId) {
      this.selectItemById(itemId);
    }
  },
  methods: {
    usdToCny(usd) {
      const rate = 7.2;
      return (parseFloat(usd) * rate).toFixed(2);
    },
    async fetchSnacks() {
      try {
        const { data } = await axios.get('/api/snacks');
        this.snacks = data.map((snack) => {
          const processed = { ...snack };

          if (!processed.price_cny) {
            processed.price_cny = (parseFloat(processed.price || 0) * 7.2).toFixed(2);
          }
          if (!processed.cost_price) {
            processed.cost_price = (parseFloat(processed.price_cny) * 0.7).toFixed(2);
          }

          const price = parseFloat(processed.price_cny);
          const cost = parseFloat(processed.cost_price);
          if (price > 0) {
            processed.profit_margin = (((price - cost) / price) * 100).toFixed(2);
          } else {
            processed.profit_margin = '0.00';
          }

          return {
            ...processed,
            priceCny: Number(processed.price_cny),
            costPrice: Number(processed.cost_price),
            profitMargin: Number(processed.profit_margin),
            sales: Number(processed.sales)
          };
        });
        this.updateRecommendations();
      } catch (error) {
        console.error('获取数据失败:', error);
      }
    },
    selectItem(item) {
      this.selectedItem = item;
    },
    selectItemById(id) {
      const item = this.snacks.find(snack => snack.id === parseInt(id, 10));
      if (item) {
        this.selectedItem = item;
      }
    },
    clearSelection() {
      this.selectedItem = null;
    },
    getPriceRange(price) {
      if (price < 20) return '入门级';
      if (price < 50) return '中端市场';
      return '高端精品';
    },
    getSalesRank(sales) {
      const sortedSnacks = [...this.snacks].sort((a, b) => b.sales - a.sales);
      const { length } = this.snacks;
      if (length === 0) return 0;
      const rank = sortedSnacks.findIndex(snack => snack.sales === sales) + 1;
      return Math.round((rank / length) * 100);
    },
    getProfitRank(profit) {
      const sortedSnacks = [...this.snacks].sort((a, b) => b.profit_margin - a.profit_margin);
      const { length } = this.snacks;
      if (length === 0) return 0;
      const rank = sortedSnacks.findIndex(snack => snack.profit_margin === profit) + 1;
      return Math.round((rank / length) * 100);
    },
    getCompetitors(item) {
      const itemPrice = item.priceCny;
      const priceRange = itemPrice * 0.2;
      const isCompetitor = (snack) => {
        const snackId = snack.id;
        const snackPrice = snack.priceCny;
        const isNotSameItem = snackId !== item.id;
        const isInPriceRange = Math.abs(snackPrice - itemPrice) <= priceRange;
        return isNotSameItem && isInPriceRange;
      };
      return this.snacks.filter(isCompetitor).slice(0, 3);
    },
    getComparisonClass(value1, value2) {
      const diff = ((value1 - value2) / value2) * 100;
      if (diff > 10) return 'higher';
      if (diff < -10) return 'lower';
      return 'similar';
    },
    getComparisonText(value1, value2) {
      const diff = ((value1 - value2) / value2) * 100;
      if (diff > 10) return `高出 ${diff.toFixed(1)}%`;
      if (diff < -10) return `低于 ${Math.abs(diff).toFixed(1)}%`;
      return '持平';
    },
    getSuggestions(item) {
      const suggestions = [];
      const { priceCny, sales, profit_margin } = item;
      if (priceCny < 20) {
        suggestions.push('当前定价处于入门级。考虑通过小幅提价来优化利润空间。');
      } else if (priceCny > 50) {
        suggestions.push('高端定价区间。需密切关注销量；可能需要配合季节性促销。');
      }
      if (sales < 100) {
        suggestions.push('检测到动销较慢。建议通过精准营销或跨平台推广进行提振。');
      } else if (sales > 500) {
        suggestions.push('销售表现强劲。请确保库存充足，以满足持续增长的需求。');
      }
      if (profit_margin < 15) {
        suggestions.push('利润率偏薄。建议审查成本结构或调整零售定位。');
      } else if (profit_margin > 25) {
        suggestions.push('利润表现稳健。可以通过战术性折扣来进一步获取市场份额。');
      }
      return suggestions;
    },
    determineCategory(item) {
      const { title, description } = item;
      const text = `${title} ${description || ''}`.toLowerCase();
      const entries = Object.entries(this.categories);
      const categoryMatch = entries.find(([, category]) => {
        return category.keywords.some(keyword => text.includes(keyword.toLowerCase()));
      });
      if (categoryMatch) return categoryMatch[0];
      if (item.priceCny > 20) return 'imported';
      if (item.sales > 1000) return 'trending';
      if (item.priceCny < 10) return 'daily';
      return 'daily';
    },
    analyzeCategories() {
      const analysis = {};
      Object.keys(this.categories).forEach(key => {
        analysis[key] = { totalItems: 0, avgPrice: 0, avgSales: 0, avgProfit: 0, keywords: [], items: [] };
      });
      this.snacks.forEach(item => {
        const category = this.determineCategory(item);
        const categoryData = analysis[category];
        categoryData.totalItems += 1;
        categoryData.avgPrice += item.priceCny;
        categoryData.avgSales += item.sales;
        categoryData.avgProfit += item.profit_margin;
        categoryData.items.push(item);
      });
      Object.keys(analysis).forEach(key => {
        const data = analysis[key];
        if (data.totalItems > 0) {
          data.avgPrice /= data.totalItems;
          data.avgSales /= data.totalItems;
          data.avgProfit /= data.totalItems;
          data.keywords = this.extractKeywords(data.items);
        }
      });
      this.categoryAnalysis = analysis;
    },
    extractKeywords(items) {
      const wordCount = {};
      const stopWords = ['的', '了', '和', '是', '在', '有', '与', '等', '装', '入', '包'];
      items.forEach(item => {
        const text = `${item.title} ${item.description || ''}`;
        const words = text.split(/[\s,，.。!！?？]/);
        words.forEach(word => {
          if (word.length > 1 && !stopWords.includes(word)) {
            wordCount[word] = (wordCount[word] || 0) + 1;
          }
        });
      });
      return Object.entries(wordCount).sort(([, a], [, b]) => b - a).slice(0, 5).map(([word]) => word);
    },
    updateRecommendations() {
      this.recommendedItems = [...this.snacks]
        .map(snack => {
          const salesScore = (snack.sales / 5000) * 0.5;
          const priceScore = (1 - snack.priceCny / 50) * 0.3;
          const profitScore = (snack.profit_margin / 100) * 0.2;
          return { ...snack, score: salesScore + priceScore + profitScore };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      this.analyzeCategories();
    },
    addToFavorites(item) {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      if (!favorites.some(fav => fav.id === item.id)) {
        favorites.push(item);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('已添加到收藏夹');
      } else {
        alert('该商品已在收藏夹中');
      }
    },
    goToCategoryDetail(key) {
      this.$router.push(`/category/${key}`);
    }
  }
};
</script>

<style scoped>
.analysis-section {
  padding: 32px 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

h1 {
  font-size: 1.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0 0 8px;
  text-align: left;
}

.analysis-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.market-analysis {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.analysis-card {
  background: var(--bg-card);
  border-radius: 14px;
  padding: 24px 20px;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.analysis-card h3 {
  margin: 0;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 16px;
  font-size: 0.9rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.category-analysis {
  grid-column: span 2;
}

.category-card {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 20px 18px;
  transition: all 0.2s ease;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--card-shadow);
}

.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  gap: 12px;
}

.category-header h4 {
  margin: 0;
  color: var(--text-main);
  font-size: 1rem;
  font-weight: 600;
}

.detail-btn {
  background-color: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
  padding: 6px 14px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.2s ease;
  cursor: pointer;
}

.detail-btn:hover {
  background-color: rgba(122, 165, 185, 0.08);
  color: var(--text-main);
  border-color: var(--primary-blue);
}

.stat-item .label {
  color: var(--text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.stat-item .value {
  color: var(--text-main);
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.keyword-tag {
  background: rgba(122, 165, 185, 0.08);
  color: var(--text-main);
  border: 1px solid var(--border-subtle);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
}

.trend-bar {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  padding: 14px 16px;
}

.bar-label {
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 500;
}

.bar-value {
  color: var(--text-main);
  font-weight: 700;
  font-family: 'Mono', monospace;
  margin-top: 4px;
}

.recommendation-item {
  background: #ffffff;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 20px 18px;
}

.recommendation-info h4 {
  margin: 0 0 6px;
  color: var(--text-main);
  font-size: 1rem;
}

.recommendation-info p {
  margin: 0 0 4px;
  color: var(--text-muted);
  font-size: 13px;
}

.action-btn {
  background-color: transparent;
  border: 1px solid var(--primary-green);
  color: var(--text-main);
  padding: 10px 14px;
  border-radius: 4px;
  font-weight: 700;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  transition: all 0.2s ease;
  cursor: pointer;
}

.action-btn:hover {
  background-color: var(--primary-green);
  color: #ffffff;
}

.data-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.data-item .label {
  color: var(--text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.data-item .value {
  color: var(--text-main);
  font-size: 1.4rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.market-position {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.position-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.position-item:last-child {
  border-bottom: none;
}

.competitor-item {
  padding: 18px 0;
  border-bottom: 1px solid var(--border-subtle);
  margin-bottom: 0;
}

.competitor-item:last-child {
  border-bottom: none;
}

.suggestion-item {
  background: #ffffff;
  padding: 18px 16px;
  border: 1px solid var(--border-subtle);
  display: flex;
  gap: 14px;
  margin-bottom: 12px;
  border-radius: 10px;
}

.suggestion-item i {
  color: var(--accent-orange);
  font-size: 14px;
  margin-top: 4px;
}

.suggestion-item p {
  color: var(--text-main);
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.selected-item-analysis {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.analysis-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 16px;
}

.analysis-header h2 {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0;
}

.back-btn {
  background: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(122, 165, 185, 0.08);
  border-color: var(--primary-blue);
}

.comparison-item {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.comparison-item.higher {
  background: rgba(239, 68, 68, 0.06);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.25);
}

.comparison-item.lower {
  background: rgba(34, 197, 94, 0.06);
  color: #22c55e;
  border: 1px solid rgba(34, 197, 94, 0.25);
}

.comparison-item.similar {
  background: rgba(148, 163, 184, 0.06);
  color: #475569;
  border: 1px solid rgba(148, 163, 184, 0.25);
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.category-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 8px;
}

.category-keywords {
  margin-top: 10px;
}

.category-keywords .label {
  font-size: 12px;
  color: var(--text-muted);
  margin-right: 8px;
}

.keyword-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.trend-analysis {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.trend-item h4 {
  margin: 0 0 10px;
  color: var(--text-main);
  font-size: 1rem;
}

.trend-data {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.recommendation-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.category-tag {
  display: inline-block;
  background: rgba(122, 165, 185, 0.08);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--primary-blue);
  margin-top: 4px;
}

@media (max-width: 1024px) {
  .analysis-grid {
    grid-template-columns: 1fr;
  }

  .category-analysis {
    grid-column: span 1;
  }

  .category-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .analysis-section {
    padding: 24px 16px 32px;
  }

  .analysis-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .data-grid {
    grid-template-columns: 1fr;
  }

  .category-grid {
    grid-template-columns: 1fr;
  }

  .trend-analysis {
    grid-template-columns: 1fr;
  }
}
</style>
