<template>
  <div class="home">
    <div class="hero-section">
      <div class="hero-content">
        <span class="hero-tag">下一代市场智能</span>
        <h1 class="main-title">
          洞察商业本质<br>
          <span class="highlight">驱动数据决策</span>
        </h1>
        <p class="subtitle">
          MarketInsight 为中小企业和创业者提供专业、直观、深度的数据分析解决方案。通过核心数据流，助您在复杂市场中做出明智决策。
        </p>
        <div class="cta-buttons">
          <button type="button" class="primary-btn" @click="checkAuthAndNavigate('/snack-summary')">
            立即开始
          </button>
          <button type="button" class="secondary-btn" @click="$router.push('/data-insight')">
            了解详情
          </button>
        </div>
      </div>
      <div class="hero-visual">
        <div class="abstract-shape" />
      </div>
    </div>

    <div class="features-section">
      <div class="section-header">
        <h2 class="section-title">
          核心能力
        </h2>
        <p class="section-subtitle">
          专注于商业洞察的数据分析解决方案。
        </p>
      </div>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-number">
            01
          </div>
          <h3>高保真情报</h3>
          <p>直接对接核心数据流，去除市场噪音，提供纯净的商业洞察。</p>
        </div>
        <div class="feature-card">
          <div class="feature-number">
            02
          </div>
          <h3>极简数据流</h3>
          <p>直观的可视化界面，让复杂的数据关系一目了然。</p>
        </div>
        <div class="feature-card">
          <div class="feature-number">
            03
          </div>
          <h3>智能策略</h3>
          <p>基于数据模型的深度分析，为您提供可落地的经营战略建议。</p>
        </div>
        <div class="feature-card">
          <div class="feature-number">
            04
          </div>
          <h3>报告导出</h3>
          <p>专业的文档生成功能，方便与利益相关者进行深度沟通。</p>
        </div>
      </div>
    </div>
    <custom-dialog
      v-if="showDialog"
      :message="dialogMessage"
      @confirm="handleDialogConfirm"
      @cancel="handleDialogCancel"
    />
  </div>
</template>

<script>
import CustomDialog from './CustomDialog.vue';

export default {
  name: 'HomeView',
  components: {
    CustomDialog,
  },
  data() {
    return {
      showDialog: false,
      dialogMessage: '',
      targetPath: '',
    };
  },
  methods: {
    checkAuthAndNavigate(targetPath) {
      const token = localStorage.getItem('token');
      if (!token) {
        this.targetPath = targetPath;
        this.dialogMessage = '请您先登录/注册后查看完整页面';
        this.showDialog = true;
      } else {
        this.$router.push(targetPath);
      }
    },
    handleDialogConfirm() {
      this.$router.push(`/login?redirect=${encodeURIComponent(this.targetPath)}`);
      this.showDialog = false;
    },
    handleDialogCancel() {
      this.showDialog = false;
    }
  }
};
</script>

<style scoped>
.home {
  padding: 40px 24px;
  max-width: 1400px;
  margin: 0 auto;
}

.hero-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 120px 0;
  margin-bottom: 120px;
  gap: 60px;
}

.hero-content {
  flex: 1;
  max-width: 600px;
}

.hero-tag {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #3b82f6;
  margin-bottom: 24px;
}

.main-title {
  font-size: 4.5rem;
  line-height: 1.1;
  color: #ffffff;
  margin-bottom: 32px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.subtitle {
  font-size: 1.25rem;
  color: #a1a1aa;
  margin-bottom: 48px;
  line-height: 1.6;
}

.hero-visual {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.abstract-shape {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, #18181b 0%, #09090b 100%);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 40px;
  transform: rotate(-10deg);
  position: relative;
}

.abstract-shape::after {
  content: '';
  position: absolute;
  top: 40px;
  left: 40px;
  right: 40px;
  bottom: 40px;
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: 20px;
}

.cta-buttons {
  display: flex;
  gap: 20px;
}

.primary-btn {
  background-color: #ffffff;
  color: #000000;
  border: none;
  padding: 16px 40px;
  font-weight: 600;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.primary-btn:hover {
  transform: translateY(-2px);
  background-color: #f4f4f5;
}

.secondary-btn {
  background-color: transparent;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 16px 40px;
  font-weight: 600;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.secondary-btn:hover {
  background-color: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.2);
}

.section-header {
  margin-bottom: 64px;
}

.section-title {
  color: #ffffff;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 16px;
  letter-spacing: -0.02em;
}

.section-subtitle {
  color: #71717a;
  font-size: 1.125rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
}

.feature-card {
  background: #09090b;
  padding: 48px 32px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.03);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.feature-card:hover {
  border-color: rgba(255, 255, 255, 0.1);
}

.feature-number {
  font-family: 'Mono', monospace;
  font-size: 12px;
  color: #3f3f46;
  margin-bottom: 32px;
}

.feature-card h3 {
  color: #ffffff;
  margin-bottom: 16px;
  font-size: 1.25rem;
  font-weight: 600;
}

.feature-card p {
  color: #71717a;
  line-height: 1.6;
  font-size: 0.9375rem;
}

@media (max-width: 1024px) {
  .hero-section {
    flex-direction: column;
    text-align: center;
    padding: 80px 0;
  }

  .hero-content {
    max-width: 100%;
  }

  .hero-visual {
    display: none;
  }

  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .main-title {
    font-size: 3rem;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .cta-buttons {
    flex-direction: column;
  }
}
</style>
