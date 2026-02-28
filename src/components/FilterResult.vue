<template>
  <div class="filter-result">
    <div class="page-header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回看板
      </button>
      <h1>筛选结果</h1>
    </div>

    <!-- 筛选条件说明 -->
    <div class="filter-info">
      <div class="filter-condition">
        <span class="condition-label">筛选条件：</span>
        <span class="condition-value">{{ filterDescription }}</span>
      </div>
      <div class="filter-count">
        共找到 <strong>{{ filteredSnacks.length }}</strong> 条符合条件的商品
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <div class="stat-item">
        <span class="stat-label">筛选商品数</span>
        <span class="stat-value">{{ filteredSnacks.length }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">累计销量</span>
        <span class="stat-value">{{ totalSales }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">平均售价</span>
        <span class="stat-value">¥{{ averagePrice }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">平均利润率</span>
        <span class="stat-value">{{ averageMargin }}%</span>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner" />
      <p>正在加载数据...</p>
    </div>

    <!-- 空结果 -->
    <div v-else-if="filteredSnacks.length === 0" class="empty-state">
      <div class="empty-icon">
        📭
      </div>
      <h3>没有找到符合条件的商品</h3>
      <p>请尝试调整筛选条件</p>
      <button class="retry-btn" type="button" @click="goBack">
        返回看板重新筛选
      </button>
    </div>

    <!-- 结果列表 -->
    <div v-else class="result-list">
      <div class="list-header">
        <span class="col-id">ID</span>
        <span class="col-title">商品名称</span>
        <span class="col-price">零售价</span>
        <span class="col-cost">成本价 <span class="ref-tag">参考</span></span>
        <span class="col-margin">利润率 <span class="ref-tag">参考</span></span>
        <span class="col-sales">销量</span>
        <span class="col-revenue">销售额</span>
        <span class="col-action">操作</span>
      </div>
      <div class="list-body">
        <div 
          v-for="snack in filteredSnacks" 
          :key="snack.id"
          class="list-row"
          @click="goToDetail(snack.id)"
        >
          <span class="col-id">{{ snack.id }}</span>
          <span class="col-title">{{ snack.title }}</span>
          <span class="col-price">¥{{ snack.price_cny }}</span>
          <span class="col-cost">¥{{ snack.cost_price }}</span>
          <span class="col-margin">{{ snack.profit_margin }}%</span>
          <span class="col-sales">{{ snack.sales }}</span>
          <span class="col-revenue">¥{{ (snack.price_cny * snack.sales).toFixed(2) }}</span>
          <span class="col-action">
            <button type="button" class="detail-btn" @click.stop="goToDetail(snack.id)">查看详情</button>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'FilterResult',
  data() {
    return {
      snacks: [],
      loading: true,
      error: null
    };
  },
  computed: {
    filterDescription() {
      const q = this.$route?.query || {};
      const parts = [];
      
      if (q.minPrice !== undefined || q.maxPrice !== undefined) {
        const min = q.minPrice ?? '';
        const max = q.maxPrice ?? '';
        if (min && max) {
          parts.push(`价格 ¥${min} - ¥${max}`);
        } else if (min && !max) {
          parts.push(`价格 ≥ ¥${min}`);
        } else if (!min && max) {
          parts.push(`价格 < ¥${max}`);
        }
      }
      
      if (q.minMargin !== undefined || q.maxMargin !== undefined) {
        const min = q.minMargin ?? '';
        const max = q.maxMargin ?? '';
        if (min && max) {
          parts.push(`利润率 ${min}% - ${max}%`);
        } else if (min && !max) {
          parts.push(`利润率 ≥ ${min}%`);
        } else if (!min && max) {
          parts.push(`利润率 < ${max}%`);
        }
      }
      
      return parts.length ? parts.join('，') : '无筛选条件';
    },
    filteredSnacks() {
      const q = this.$route?.query || {};
      const minPrice = q.minPrice !== undefined ? parseFloat(q.minPrice) : null;
      const maxPrice = q.maxPrice !== undefined ? parseFloat(q.maxPrice) : null;
      const minMargin = q.minMargin !== undefined ? parseFloat(q.minMargin) : null;
      const maxMargin = q.maxMargin !== undefined ? parseFloat(q.maxMargin) : null;

      return this.snacks.filter(snack => {
        const price = parseFloat(snack.price_cny);
        const margin = parseFloat(snack.profit_margin);

        if (minPrice !== null && price < minPrice) return false;
        if (maxPrice !== null && price >= maxPrice) return false;
        if (minMargin !== null && margin < minMargin) return false;
        if (maxMargin !== null && margin >= maxMargin) return false;
        
        return true;
      });
    },
    totalSales() {
      return this.filteredSnacks.reduce((sum, s) => sum + parseInt(s.sales || 0, 10), 0);
    },
    averagePrice() {
      if (this.filteredSnacks.length === 0) return '0.00';
      const total = this.filteredSnacks.reduce((sum, s) => sum + parseFloat(s.price_cny || 0), 0);
      return (total / this.filteredSnacks.length).toFixed(2);
    },
    averageMargin() {
      if (this.filteredSnacks.length === 0) return '0.0';
      const total = this.filteredSnacks.reduce((sum, s) => sum + parseFloat(s.profit_margin || 0), 0);
      return (total / this.filteredSnacks.length).toFixed(1);
    }
  },
  mounted() {
    this.fetchSnacks();
  },
  methods: {
    goBack() {
      this.$router.push({ name: 'DataVisualization' });
    },
    goToDetail(id) {
      this.$router.push({ name: 'AnalysisDetail', params: { id } });
    },
    async fetchSnacks() {
      try {
        this.loading = true;
        const { data } = await axios.get('/api/snacks');
        
        if (!data || data.length === 0) {
          this.snacks = [];
          return;
        }

        this.snacks = data.map(snack => {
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
          return processed;
        });
      } catch (error) {
        console.error('获取数据失败:', error);
        this.error = '数据加载失败';
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.filter-result {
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
  border: 1px solid #2563eb;
  color: #2563eb;
  padding: 10px 24px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: #2563eb;
  color: #ffffff;
}

.page-header h1 {
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

/* 筛选条件说明 */
.filter-info {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.filter-condition {
  display: flex;
  align-items: center;
  gap: 8px;
}

.condition-label {
  font-size: 14px;
  color: #6b7280;
}

.condition-value {
  font-size: 16px;
  font-weight: 600;
  color: #1e40af;
}

.filter-count {
  font-size: 14px;
  color: #374151;
}

.filter-count strong {
  font-size: 20px;
  color: #1e40af;
  margin: 0 4px;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-item {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px 20px;
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

/* 加载状态 */
.loading-state {
  text-align: center;
  padding: 80px 20px;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: #6b7280;
  font-size: 14px;
}

/* 空结果 */
.empty-state {
  text-align: center;
  padding: 80px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 20px;
  color: #111827;
  margin: 0 0 8px;
}

.empty-state p {
  color: #6b7280;
  margin: 0 0 24px;
}

.retry-btn {
  background: #2563eb;
  color: #ffffff;
  border: none;
  padding: 12px 32px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: #1d4ed8;
}

/* 结果列表 */
.result-list {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
}

.list-header {
  display: grid;
  grid-template-columns: 60px 1fr 90px 90px 90px 80px 100px 100px;
  gap: 12px;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 12px;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.list-body {
  max-height: 600px;
  overflow-y: auto;
}

.list-row {
  display: grid;
  grid-template-columns: 60px 1fr 90px 90px 90px 80px 100px 100px;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  font-size: 13px;
  color: #374151;
  cursor: pointer;
  transition: background 0.15s ease;
}

.list-row:hover {
  background: #f9fafb;
}

.list-row:last-child {
  border-bottom: none;
}

.col-id {
  color: #6b7280;
}

.col-title {
  font-weight: 500;
  color: #111827;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.col-price, .col-cost, .col-revenue {
  color: #059669;
  font-weight: 500;
}

.col-margin {
  color: #f59e0b;
  font-weight: 500;
}

.col-sales {
  color: #3b82f6;
}

.detail-btn {
  background: #eff6ff;
  color: #2563eb;
  border: 1px solid #bfdbfe;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.detail-btn:hover {
  background: #2563eb;
  color: #ffffff;
  border-color: #2563eb;
}

/* 参考值标签 */
.ref-tag {
  display: inline-block;
  font-size: 9px;
  font-weight: 500;
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.15);
  padding: 1px 4px;
  border-radius: 3px;
  margin-left: 2px;
  vertical-align: middle;
}

/* 响应式 */
@media (max-width: 1024px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .list-header, .list-row {
    grid-template-columns: 60px 1fr 80px 80px;
  }
  
  .col-cost, .col-margin, .col-sales, .col-revenue {
    display: none;
  }
}

@media (max-width: 640px) {
  .filter-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .stats-row {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
