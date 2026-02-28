<template>
  <div class="home">
    <section class="hero-section">
      <div class="hero-left card-glass">
        <p class="eyebrow">
          门店经营 · 数据小帮手
        </p>
        <h1 class="main-title">
          像翻看一份精致报表<br>慢慢看清自己的零食生意
        </h1>
        <p class="subtitle">
          从价格、销量与利润率三个维度整理出一份「零食经营小报表」，
          帮你安静地看清货架上的表现，少拍脑袋、多看数据。
        </p>
        <div class="cta-buttons">
          <button type="button" class="primary-btn" @click="checkAuthAndNavigate('/snack-summary')">
            浏览全部零食
          </button>
          <button type="button" class="secondary-btn" @click="handleLoginClick">
            登录 / 注册账号
          </button>
        </div>
      </div>
      <div class="hero-right card-glass">
        <h3 class="hero-right-title">
          今天可以在这里看到
        </h3>
        <ul class="hero-list">
          <li>单件利润更合适、性价比更高的零食</li>
          <li>不同价位段里，哪些是真正的畅销款</li>
          <li>比如「巧克力」「可乐」这一类商品的横向对比</li>
          <li>一键导出的分析小结，方便和同伴一起讨论</li>
        </ul>
      </div>
    </section>

    <section class="features-section">
      <h2 class="section-title">
        功能一览
      </h2>
      <div class="features-grid">
        <div class="feature-card card-glass">
          <h3>库存总览</h3>
          <p>一屏看到所有零食的售价、成本、利润率和销量，像翻一份整齐的进货清单。</p>
        </div>
        <div class="feature-card card-glass">
          <h3>数据看板</h3>
          <p>价格区间、销量分布、利润表现，一目了然，适合边喝咖啡边和同伴商量。</p>
        </div>
        <div class="feature-card card-glass">
          <h3>智能分析</h3>
          <p>为单个商品生成小报告，包含竞品、区间定位和简单经营建议。</p>
        </div>
        <div class="feature-card card-glass">
          <h3>收藏清单</h3>
          <p>把关心的商品加入收藏清单，定期回来看它们的表现，像做一个小小的货架复盘。</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'Home',
  methods: {
    checkAuthAndNavigate(path) {
      const isLoggedIn = localStorage.getItem('token');
      if (!isLoggedIn) {
        this.$router.push({
          path: '/login',
          query: { redirect: path }
        });
      } else {
        this.$router.push(path);
      }
    },
    handleLoginClick() {
      const isLoggedIn = localStorage.getItem('token');
      if (isLoggedIn) {
        alert('您已登录，请先退出再进行登录操作');
      } else {
        this.$router.push('/login');
      }
    }
  }
};
</script>

<style>
.home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 20px 40px;
  min-height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
}

.hero-section {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr);
  gap: 24px;
  align-items: stretch;
  margin-bottom: 28px;
  flex: 1;
}

.card-glass {
  background: var(--bg-card);
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--card-shadow);
  backdrop-filter: var(--card-blur);
}

.hero-left {
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.hero-right {
  padding: 28px 24px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.eyebrow {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.main-title {
  font-size: 2rem;
  color: var(--text-main);
  margin: 12px 0 16px;
  line-height: 1.45;
}

.subtitle {
  font-size: 1rem;
  color: var(--text-muted);
  margin-bottom: 24px;
  line-height: 1.9;
}

.cta-buttons {
  display: flex;
  justify-content: flex-start;
  gap: 20px;
}

.primary-btn, .secondary-btn {
  padding: 12px 24px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.primary-btn {
  background: linear-gradient(135deg, var(--primary-green), var(--primary-blue));
  color: #ffffff;
  border: none;
}

.primary-btn:hover {
  filter: brightness(1.03);
}

.secondary-btn {
  background-color: transparent;
  color: var(--primary-blue);
  border: 1px solid var(--primary-blue);
}

.secondary-btn:hover {
  background-color: rgba(122, 165, 185, 0.08);
}

.section-title {
  text-align: center;
  font-size: 1.5rem;
  color: var(--text-main);
  margin-bottom: 20px;
}

.features-section {
  margin-top: auto;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.feature-card {
  padding: 20px 18px;
  text-align: center;
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 2.5em;
  color: #409eff;
  margin-bottom: 20px;
}

.feature-card h3 {
  font-size: 1.05rem;
  color: var(--text-main);
  margin-bottom: 8px;
}

.feature-card p {
  color: var(--text-muted);
  line-height: 1.6;
  font-size: 0.9rem;
}

.hero-right-title {
  font-size: 1rem;
  color: var(--text-main);
  margin-bottom: 14px;
}

.hero-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.hero-list li {
  font-size: 0.92rem;
  color: var(--text-muted);
  line-height: 1.9;
  padding-left: 14px;
  position: relative;
  margin-bottom: 6px;
}

.hero-list li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--accent-orange);
}

@media (max-width: 1024px) {
  .features-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .hero-section {
    grid-template-columns: 1fr;
  }

  .cta-buttons {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
}
</style> 
