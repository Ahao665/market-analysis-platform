<template>
  <div class="favorites-section">
    <div class="page-header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回
      </button>
      <h1>收藏清单</h1>
    </div>
    <div v-if="favorites.length === 0" class="empty-favorites">
      <i class="fas fa-heart" />
      <p>您的收藏清单中暂无商品。</p>
      <router-link to="/snack-summary" class="browse-link">
        浏览商品库
      </router-link>
    </div>
    <div v-else class="favorites-grid">
      <div v-for="item in favorites" :key="item.id" class="favorite-item">
        <div class="favorite-item-header">
          <h3>{{ item.title }}</h3>
        </div>
        <div class="favorite-item-content">
          <div class="favorite-item-info">
            <div class="product-info">
              <p>零售价: ¥{{ usdToCny(item.price) }}</p>
              <p>销量: {{ item.sales }}</p>
              <p>利润率: {{ item.profit_margin }}% | 获取时间: {{ formatDate(item) }}</p>
              <div class="action-buttons">
                <button 
                  class="action-btn analyze-btn" 
                  type="button" 
                  @click="viewAnalysis(item)"
                >
                  深度分析
                </button>
                <button 
                  class="action-btn remove-btn" 
                  type="button" 
                  @click="removeFromFavorites(item)"
                >
                  移除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <custom-dialog
      v-if="showDialog"
      :visible="showDialog"
      title="确认移除"
      :message="dialogMessage"
      confirm-text="移除"
      cancel-text="保留"
      @confirm="handleRemoveConfirm"
      @cancel="handleRemoveCancel"
    />
  </div>
</template>

<script>
import axios from 'axios';
import CustomDialog from './CustomDialog.vue';

export default {
  name: 'Favorites',
  components: {
    CustomDialog
  },
  data() {
    return {
      favorites: [],
      showDialog: false,
      dialogMessage: '',
      itemToRemove: null
    };
  },
  mounted() {
    this.loadFavorites();
  },
  methods: {
    goBack() {
      this.$router.go(-1);
    },
    usdToCny(usd) {
      const rate = 7.2;
      return (parseFloat(usd) * rate).toFixed(2);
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
        console.error('获取收藏失败:', error);
        this.favorites = [];
      }
    },
    viewAnalysis(item) {
      const id = item && item.id;
      if (!id) {
        console.error('收藏项缺少 id，无法进入分析页面', item);
        return;
      }
      this.$router.push(`/analysis/${id}`);
    },
    removeFromFavorites(item) {
      this.itemToRemove = item;
      this.dialogMessage = `确定要取消收藏"${item.title}"吗？`;
      this.showDialog = true;
    },
    async handleRemoveConfirm() {
      if (this.itemToRemove) {
        const token = localStorage.getItem('token');
        await axios.delete(`/api/favorites/${this.itemToRemove.id}`, {
          headers: { Authorization: token }
        });
        this.loadFavorites();
        this.showDialog = false;
        this.itemToRemove = null;
      }
    },
    handleRemoveCancel() {
      this.showDialog = false;
      this.itemToRemove = null;
    }
  },
};
</script>

<style scoped>
.favorites-section {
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

.empty-favorites {
  text-align: center;
  padding: 120px 40px;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
}

.empty-favorites i {
  font-size: 32px;
  color: var(--primary-blue);
  margin-bottom: 24px;
}

.browse-link {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-top: 32px;
  padding: 12px 24px;
  background: linear-gradient(135deg, var(--primary-green), var(--primary-blue));
  color: #ffffff;
  text-decoration: none;
  border-radius: 4px;
  font-weight: 700;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.2s ease;
}

.browse-link:hover {
  filter: brightness(1.04);
  transform: translateY(-2px);
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 32px;
  margin-top: 0;
}

.favorite-item {
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  padding: 22px 20px;
  border-radius: 14px;
  box-shadow: var(--card-shadow);
  transition: all 0.3s ease;
}

.favorite-item:hover {
  transform: translateY(-2px);
}

.favorite-item-header h3 {
  margin: 0 0 24px;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-main);
  letter-spacing: -0.02em;
}

.product-info p {
  color: var(--text-muted);
  font-size: 14px;
  margin-bottom: 8px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  margin-top: 32px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  transition: all 0.2s ease;
}

.analyze-btn {
  background: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
}

.analyze-btn:hover {
  background: rgba(122, 165, 185, 0.08);
  color: var(--text-main);
  border-color: var(--primary-blue);
}

.remove-btn {
  background: transparent;
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f97373;
}

.remove-btn:hover {
  background: rgba(239, 68, 68, 0.08);
  border-color: #f87171;
}
</style>
