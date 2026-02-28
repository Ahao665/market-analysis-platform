<template>
  <div class="category-detail">
    <div class="header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回
      </button>
      <h2>{{ categoryName }} 洞察</h2>
    </div>

    <div v-if="categoryProducts.length > 0">
      <!-- 统计概览 -->
      <div class="stats-grid">
        <div class="stat-card">
          <span class="label">商品总数</span>
          <span class="value">{{ categoryData.totalItems }}</span>
        </div>
        <div class="stat-card">
          <span class="label">平均售价</span>
          <span class="value">¥{{ categoryData.avgPrice.toFixed(2) }}</span>
        </div>
        <div class="stat-card">
          <span class="label">平均销量</span>
          <span class="value">{{ Math.round(categoryData.avgSales) }}</span>
        </div>
        <div class="stat-card">
          <span class="label">平均利润</span>
          <span class="value">{{ categoryData.avgProfit.toFixed(1) }}%</span>
        </div>
      </div>

      <!-- 表现分布 -->
      <div class="charts-container">
        <div class="chart-card">
          <h3>销量排行榜 (前10)</h3>
          <div ref="salesChart" class="chart" />
        </div>
        <div class="chart-card">
          <h3>利润排行榜 (前10)</h3>
          <div ref="profitChart" class="chart" />
        </div>
      </div>

      <!-- 库存清单 -->
      <div class="section">
        <h3>商品清单</h3>
        <div class="product-list">
          <div v-for="item in categoryProducts" :key="item.id" class="product-item">
            <div class="product-info">
              <h4>{{ item.title }}</h4>
              <p>售价: ¥{{ item.price_cny }} | 销量: {{ item.sales }} | 利润率: {{ item.profit_margin }}% | 获取时间: {{ formatDate(item) }}</p>
            </div>
            <div class="item-actions">
              <button class="view-btn" @click="$router.push(`/analysis/${item.id}`)">
                深度分析
              </button>
              <button 
                class="favorite-btn" 
                :class="{ 'is-favorite': isFavorite(item.id) }"
                @click="addToFavorites(item)"
              >
                {{ isFavorite(item.id) ? '已收藏' : '加入收藏' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="loading">
      正在初始化行业数据...
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import * as echarts from 'echarts';

export default {
  name: 'CategoryDetail',
  data() {
    return {
      categoryKey: '',
      categoryData: {
        totalItems: 0,
        avgPrice: 0,
        avgSales: 0,
        avgProfit: 0
      },
      categoryProducts: [],
      salesChart: null,
      profitChart: null,
      favorites: []
    };
  },
  computed: {
    categoryName() {
      const categories = {
        local: '地方特产',
        breakfast: '元气早餐',
        daily: '休闲零食',
        trending: '潮流风向',
        imported: '全球精选'
      };
      return categories[this.categoryKey] || '未知板块';
    }
  },
  created() {
    this.categoryKey = this.$route.params.category;
    this.loadFavorites();
    this.fetchCategoryData();
  },
  mounted() {
    this.initCharts();
    window.addEventListener('resize', this.handleResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize);
    if (this.salesChart) this.salesChart.dispose();
    if (this.profitChart) this.profitChart.dispose();
  },
  methods: {
    goBack() {
      this.$router.push('/analysis');
    },
    handleResize() {
      if (this.salesChart) this.salesChart.resize();
      if (this.profitChart) this.profitChart.resize();
    },
    formatDate(item) {
      const raw = item.created_at || item.createdAt || item.createdTime;
      if (!raw) return '-';
      if (typeof raw === 'number') {
        const d = new Date(raw);
        if (Number.isNaN(d.getTime())) return String(raw);
        return d.toISOString().slice(0, 10);
      }
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return raw;
      return d.toISOString().slice(0, 10);
    },
    usdToCny(usd) {
      const rate = 7.2;
      return (parseFloat(usd) * rate).toFixed(2);
    },
    async loadFavorites() {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          this.favorites = [];
          return;
        }
        const res = await axios.get('/api/favorites', {
          headers: { Authorization: token }
        });
        this.favorites = res.data || [];
      } catch (error) {
        console.error('加载收藏失败:', error);
        this.favorites = [];
      }
    },
    isFavorite(id) {
      return this.favorites.some(item => item.id === id);
    },
    async addToFavorites(item) {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          this.$router.push({ path: '/login', query: { redirect: `/category/${this.categoryKey}` } });
          return;
        }

        if (this.isFavorite(item.id)) {
          await axios.delete(`/api/favorites/${item.id}`, {
            headers: { Authorization: token }
          });
        } else {
          await axios.post('/api/favorites', { product_id: item.id }, {
            headers: { Authorization: token }
          });
        }
        await this.loadFavorites();
      } catch (error) {
        console.error('更新收藏失败:', error);
      }
    },
    async fetchCategoryData() {
      try {
        const { data } = await axios.get('/api/snacks');
        this.categoryProducts = data.filter(item => {
          const text = `${item.title} ${item.description || ''}`.toLowerCase();
          const categoryKeywords = this.getCategoryKeywords(this.categoryKey);
          return categoryKeywords.some(keyword => text.includes(keyword.toLowerCase()));
        });
        
        if (this.categoryProducts.length > 0) {
          this.categoryData.totalItems = this.categoryProducts.length;
          this.categoryData.avgPrice = this.categoryProducts.reduce((sum, item) => sum + Number(item.price_cny), 0) / this.categoryData.totalItems;
          this.categoryData.avgSales = this.categoryProducts.reduce((sum, item) => sum + Number(item.sales), 0) / this.categoryData.totalItems;
          this.categoryData.avgProfit = this.categoryProducts.reduce((sum, item) => sum + Number(item.profit_margin), 0) / this.categoryData.totalItems;
          this.$nextTick(() => {
            // 等 DOM 与容器尺寸稳定后再渲染图表
            setTimeout(() => {
              this.updateCharts();
            }, 0);
          });
        }
      } catch (error) {
        console.error('获取行业数据失败:', error);
      }
    },
    getCategoryKeywords(category) {
      const keywords = {
        local: ['特产', '地方特色', '传统', '老字号'],
        breakfast: ['早餐', '面包', '蛋糕', '吐司'],
        daily: ['饼干', '薯片', '瓜子', '花生'],
        trending: ['网红', '爆款', '小红书', 'TikTok'],
        imported: ['进口', '韩国', '日本', '泰国']
      };
      return keywords[category] || [];
    },
    initCharts() {
      // v-if 导致初始 mounted 时可能还没有图表容器
      if (!this.$refs.salesChart || !this.$refs.profitChart) return;

      // 容器宽高为 0 会触发 invalid dom
      const salesEl = this.$refs.salesChart;
      const profitEl = this.$refs.profitChart;
      if (!salesEl.clientWidth || !salesEl.clientHeight) return;
      if (!profitEl.clientWidth || !profitEl.clientHeight) return;

      this.salesChart = echarts.init(salesEl);
      this.profitChart = echarts.init(profitEl);
    },
    getDarkTheme() {
      return {
        backgroundColor: 'transparent',
        textStyle: { color: '#71717a' },
        title: { textStyle: { color: '#ffffff', fontSize: 14, fontWeight: 700 } },
        tooltip: {
          backgroundColor: '#18181b',
          borderColor: '#27272a',
          textStyle: { color: '#f4f4f5' }
        }
      };
    },
    updateCharts() {
      // 若尚未初始化（或容器未就绪），尝试初始化
      if (!this.salesChart || !this.profitChart) {
        this.initCharts();
      }
      if (!this.salesChart || !this.profitChart) return;

      const salesData = [...this.categoryProducts]
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 10);

      this.salesChart.setOption({
        ...this.getDarkTheme(),
        xAxis: { 
          type: 'category', 
          data: salesData.map(item => `${item.title.substring(0, 8)}...`),
          axisLabel: { rotate: 30, color: '#71717a' }
        },
        yAxis: { 
          type: 'value',
          splitLine: { lineStyle: { color: '#18181b' } }
        },
        series: [{
          data: salesData.map(item => item.sales),
          type: 'bar',
          itemStyle: { color: '#3b82f6' }
        }]
      });

      const profitData = [...this.categoryProducts]
        .sort((a, b) => b.profit_margin - a.profit_margin)
        .slice(0, 10);

      this.profitChart.setOption({
        ...this.getDarkTheme(),
        xAxis: { 
          type: 'category', 
          data: profitData.map(item => `${item.title.substring(0, 8)}...`),
          axisLabel: { rotate: 30, color: '#71717a' }
        },
        yAxis: { 
          type: 'value',
          splitLine: { lineStyle: { color: '#18181b' } }
        },
        series: [{
          data: profitData.map(item => item.profit_margin),
          type: 'bar',
          itemStyle: { color: '#10b981' }
        }]
      });
    },
    async loadFavorites() {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/favorites', {
        headers: { Authorization: token }
      });
      this.favorites = res.data;
    },
    isFavorite(itemId) {
      return this.favorites.some(fav => fav.id === itemId);
    },
    async addToFavorites(item) {
      const token = localStorage.getItem('token');
      if (this.isFavorite(item.id)) {
        await axios.delete(`/api/favorites/${item.id}`, {
          headers: { Authorization: token }
        });
      } else {
        await axios.post('/api/favorites', { product_id: item.id }, {
          headers: { Authorization: token }
        });
      }
      this.loadFavorites();
    }
  }
};
</script>

<style scoped>
.category-detail {
  padding: 24px 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 180px);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 20px;
}

.header h2 {
  font-size: 1.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0;
}

.back-btn {
  background: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
  padding: 10px 24px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: rgba(122, 165, 185, 0.08);
  border-color: var(--primary-blue);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.stat-card {
  background: var(--bg-card);
  padding: 22px 18px;
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-card .label {
  color: var(--text-muted);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.stat-card .value {
  color: var(--text-main);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.section {
  background: var(--bg-card);
  padding: 28px 24px;
  border-radius: 16px;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border-subtle);
  margin-bottom: 24px;
}

.section h3 {
  margin: 0 0 24px;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 16px;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.product-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}

.product-item:last-child {
  border-bottom: none;
}

.product-info h4 {
  margin: 0 0 8px;
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 700;
}

.product-info p {
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.6;
}

.item-actions {
  display: flex;
  gap: 12px;
}

.view-btn, .favorite-btn {
  background: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
  padding: 8px 20px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s ease;
  cursor: pointer;
}

.view-btn:hover, .favorite-btn:hover {
  background: rgba(122, 165, 185, 0.08);
  border-color: var(--primary-blue);
}

.favorite-btn.is-favorite {
  background: rgba(248, 180, 124, 0.18);
  border-color: var(--accent-orange);
  color: var(--accent-orange);
}

.charts-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.chart-card {
  background: var(--bg-card);
  padding: 24px;
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  box-shadow: var(--card-shadow);
}

.chart-card h3 {
  margin: 0 0 24px;
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  border-bottom: 1px solid var(--border-subtle);
  padding-bottom: 16px;
}

.chart {
  width: 100%;
  height: 400px;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  gap: 20px;
  font-size: 14px;
  color: var(--text-muted);
  letter-spacing: 0.05em;
}

@media (max-width: 1024px) {
  .stats-grid, .charts-container {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid, .charts-container {
    grid-template-columns: 1fr;
  }
  .product-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
}
</style>
