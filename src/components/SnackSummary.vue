<template>
  <div class="snack-summary">
    <div class="page-header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回
      </button>
      <h1>库存概览</h1>
    </div>

    <div v-if="hasActiveFilters" class="filter-banner">
      <div class="filter-banner__left">
        <div class="filter-title">
          筛选结果
        </div>
        <div class="filter-desc">
          {{ activeFilterText }}
        </div>
      </div>
      <div class="filter-banner__right">
        <div class="filter-count">
          共 {{ filteredSnacks.length }} 条
        </div>
        <button type="button" class="clear-filter-btn" @click="clearFilters">
          清除筛选
        </button>
      </div>
    </div>
    
    <div class="summary-stats">
      <div class="stat-card">
        <h3>商品总数</h3>
        <p>{{ filteredSnacks.length }}</p>
      </div>
      <div class="stat-card">
        <h3>累计销量</h3>
        <p>{{ totalSales }}</p>
      </div>
      <div class="stat-card">
        <h3>平均售价</h3>
        <p>¥{{ averagePrice.toFixed(2) }}</p>
      </div>
    </div>
    
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>商品 ID</th>
            <th>品名</th>
            <th>录入时间</th>
            <th>零售价 (¥)</th>
            <th>成本价 <span class="ref-tag">参考</span></th>
            <th>利润率 <span class="ref-tag">参考</span></th>
            <th>销量</th>
            <th>销售额 (¥)</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="snack in filteredSnacks" 
            :key="snack.id"
            class="snack-row"
          >
            <td>{{ snack.id }}</td>
            <td>
              {{ snack.title }}
              <button 
                class="favorite-btn" 
                :class="{ 'is-favorite': isFavorite(snack.id) }"
                type="button"
                @click="toggleFavorite(snack)"
              >
                <span class="star-icon">♥</span>
                <span>收藏</span>
              </button>
            </td>
            <td>{{ formatDate(snack) }}</td>
            <td>¥{{ snack.price_cny }}</td>
            <td>¥{{ snack.cost_price }}</td>
            <td>{{ snack.profit_margin }}%</td>
            <td>{{ snack.sales }}</td>
            <td>
              ¥{{
                (snack.price_cny * snack.sales).toFixed(2)
              }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div v-if="loading" class="loading">
      正在加载数据...
    </div>
    <div v-if="error" class="error">
      {{ error }}
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      snacks: [],
      loading: true,
      error: null,
      favorites: [],
    };
  },
  computed: {
    hasActiveFilters() {
      const q = this.$route?.query || {};
      return Boolean(q.minPrice || q.maxPrice || q.minMargin || q.maxMargin);
    },
    activeFilterText() {
      const q = this.$route?.query || {};
      const parts = [];
      if (q.minPrice || q.maxPrice) {
        const minP = q.minPrice ?? '';
        const maxP = q.maxPrice ?? '';
        if (minP && maxP) parts.push(`价格：¥${minP} - ¥${maxP}`);
        else if (minP && !maxP) parts.push(`价格：¥${minP}+`);
        else if (!minP && maxP) parts.push(`价格：< ¥${maxP}`);
      }
      if (q.minMargin || q.maxMargin) {
        const minM = q.minMargin ?? '';
        const maxM = q.maxMargin ?? '';
        if (minM && maxM) parts.push(`利润率：${minM}% - ${maxM}%`);
        else if (minM && !maxM) parts.push(`利润率：${minM}%+`);
        else if (!minM && maxM) parts.push(`利润率：< ${maxM}%`);
      }
      return parts.length ? parts.join('；') : '';
    },
    filteredSnacks() {
      const minPrice = this.$route?.query?.minPrice ? parseFloat(this.$route.query.minPrice) : null;
      const maxPrice = this.$route?.query?.maxPrice ? parseFloat(this.$route.query.maxPrice) : null;
      const minMargin = this.$route?.query?.minMargin ? parseFloat(this.$route.query.minMargin) : null;
      const maxMargin = this.$route?.query?.maxMargin ? parseFloat(this.$route.query.maxMargin) : null;

      return this.snacks.filter(snack => {
        const price = parseFloat(snack.price_cny);
        const margin = parseFloat(snack.profit_margin);

        if (minPrice !== null && !(price >= minPrice)) return false;
        if (maxPrice !== null && !(price < maxPrice)) return false;
        if (minMargin !== null && !(margin >= minMargin)) return false;
        if (maxMargin !== null && !(margin < maxMargin)) return false;
        return true;
      });
    },
    totalSales() {
      return this.filteredSnacks.reduce((total, snack) => total + snack.sales, 0);
    },
    averagePrice() {
      if (this.filteredSnacks.length === 0) return 0;
      
      const totalPrice = this.filteredSnacks.reduce(
        (total, snack) => total + parseFloat(snack.price_cny),
        0,
      );
      
      return totalPrice / this.filteredSnacks.length;
    }
  },
  mounted() {
    this.fetchSnacks();
    // 延迟加载收藏，避免初始渲染竞争
    setTimeout(() => {
      this.loadFavorites();
    }, 100);
  },
  methods: {
    goBack() {
      this.$router.go(-1);
    },
    clearFilters() {
      this.$router.push({ name: 'SnackSummary', query: {} });
    },
    formatDate(snack) {
      // 尝试多种常见命名：created_at / createdAt / createdTime
      const raw = snack.created_at || snack.createdAt || snack.createdTime;
      if (!raw) return '-';

      // 如果是时间戳数字
      if (typeof raw === 'number') {
        const d = new Date(raw);
        if (Number.isNaN(d.getTime())) return String(raw);
        return d.toISOString().slice(0, 10);
      }

      // 字符串时间
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return raw;
      return d.toISOString().slice(0, 10);
    },
    fetchSnacks() {
      this.loading = true;
      this.error = null; // 每次请求前清除错误
      axios.get('/api/snacks')
        .then(response => {
          const uniqueSnacks = new Map();
          
          response.data.forEach(snack => {
            const processedSnack = { ...snack };
            
            // 修复计算逻辑，确保价格、成本和利润率一致
            if (!processedSnack.price_cny) {
              processedSnack.price_cny = (parseFloat(processedSnack.price || 0) * 7.2).toFixed(2);
            }
            if (!processedSnack.cost_price) {
              processedSnack.cost_price = (parseFloat(processedSnack.price_cny) * 0.7).toFixed(2);
            }
            // 利润率 = (零售价 - 成本) / 零售价 * 100
            const price = parseFloat(processedSnack.price_cny);
            const cost = parseFloat(processedSnack.cost_price);
            if (price > 0) {
              processedSnack.profit_margin = (((price - cost) / price) * 100).toFixed(2);
            } else {
              processedSnack.profit_margin = '0.00';
            }
            
            const key = `${processedSnack.title}_${processedSnack.price}_${processedSnack.sales}`;
            if (!uniqueSnacks.has(key)) {
              uniqueSnacks.set(key, processedSnack);
            }
          });
          
          this.snacks = Array.from(uniqueSnacks.values());
          this.loading = false;
          this.error = null; // 确保成功加载后清除错误
        })
        .catch(error => {
          console.error('获取零食数据失败:', error);
          this.error = '数据初始化失败，请重试';
          this.loading = false;
        });
    },
    async toggleFavorite(snack) {
      const token = localStorage.getItem('token');
      if (!this.isFavorite(snack.id)) {
        // 添加收藏
        await axios.post('/api/favorites', { product_id: snack.id }, {
          headers: { Authorization: token }
        });
      } else {
        // 取消收藏
        await axios.delete(`/api/favorites/${snack.id}`, {
          headers: { Authorization: token }
        });
      }
      // 重新加载收藏
      this.loadFavorites();
    },
    async loadFavorites() {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await axios.get('/api/favorites', {
          headers: { Authorization: token }
        });
        this.favorites = res.data || [];
      } catch (error) {
        console.error('加载收藏失败:', error);
      }
    },
    isFavorite(id) {
      return this.favorites.some(item => item.id === id);
    },
  }
};
</script>

<style scoped>
.snack-summary {
  padding: 32px 20px 40px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 180px);
}

.page-header {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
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

h1 {
  font-size: 1.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0;
  text-align: left;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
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
  text-align: left;
}

.stat-card h3 {
  margin: 0;
  color: var(--text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 700;
}

.stat-card p {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-main);
  margin: 0;
  letter-spacing: -0.02em;
}

.table-container {
  background: #ffffff;
  padding: 0;
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  overflow: hidden;
}

table {
  width: 100%;
  border-collapse: collapse;
  color: var(--text-main);
}

th {
  background: #f3f4f6;
  padding: 20px 24px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

td {
  padding: 20px 24px;
  border-bottom: 1px solid rgba(209, 213, 219, 0.6);
  color: var(--text-main);
  font-size: 14px;
}

.snack-row:hover {
  background-color: #f9fafb;
}

.favorite-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: 1px solid var(--border-subtle);
  padding: 4px 12px;
  margin-left: 16px;
  border-radius: 2px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.favorite-btn:hover {
  border-color: var(--primary-blue);
  color: var(--primary-blue);
}

.favorite-btn.is-favorite {
  background: rgba(248, 180, 124, 0.18);
  border-color: var(--accent-orange);
  color: var(--accent-orange);
}

.star-icon {
  font-size: 12px;
}

.loading, .error {
  text-align: center;
  padding: 80px;
  color: var(--text-muted);
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.error {
  color: #f87171;
}

@media (max-width: 1024px) {
  .summary-stats {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .summary-stats {
    grid-template-columns: 1fr;
  }
  
  th, td {
    padding: 16px;
  }
}

/* 参考值标签样式 */
.ref-tag {
  display: inline-block;
  font-size: 10px;
  font-weight: 500;
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.15);
  padding: 1px 5px;
  border-radius: 4px;
  margin-left: 4px;
  vertical-align: middle;
}
</style>
