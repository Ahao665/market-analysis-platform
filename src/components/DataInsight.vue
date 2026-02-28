<template>
  <div class="data-insight">
    <div class="page-header">
      <button class="back-btn" type="button" @click="goHome">
        <i class="fas fa-arrow-left" /> 返回首页
      </button>
    </div>
    <section class="insight-header">
      <p class="eyebrow">
        数据洞察 · 总览
      </p>
      <h1>一页看清你的零食盘子</h1>
      <p class="subtitle">
        不做花哨的「智能故事」，这里只帮你把核心信息摆在桌面上：整体情况、一些趋势提示，
        以及几个一眼就能看懂、随时点开的操作入口。
      </p>
    </section>

    <section class="insight-grid">
      <!-- 市场概况 -->
      <div class="insight-card overview">
        <h3>市场全景</h3>
        <div class="overview-stats">
          <div class="stat-box">
            <span class="label">活跃板块</span>
            <span class="value">5</span>
          </div>
          <div class="stat-box">
            <span class="label">动销强度</span>
            <span class="value">偏强</span>
          </div>
          <div class="stat-box">
            <span class="label">价格波动</span>
            <span class="value">整体平稳</span>
          </div>
        </div>
        <p class="hint-text">
          这些只是一个简化的「温度计」，真正的细节，请在下方三个入口里慢慢看。
        </p>
      </div>

      <!-- 核心趋势 -->
      <div class="insight-card trends">
        <h3>近期观察</h3>
        <div class="trend-list">
          <div class="trend-item">
            <span class="dot trending" />
            <div class="trend-info">
              <h4>甜味零食更依赖场景</h4>
              <p>单靠「好吃」很难长期热销，通常搭配节日、送礼或社交场景更容易走量。</p>
            </div>
          </div>
          <div class="trend-item">
            <span class="dot stable" />
            <div class="trend-info">
              <h4>高客单商品更适合做「点缀」</h4>
              <p>少量摆在显眼位置，既能抬高整体调性，又不会占用太多货架空间。</p>
            </div>
          </div>
          <div class="trend-item">
            <span class="dot stable" />
            <div class="trend-info">
              <h4>极低价商品适合作为「引流」</h4>
              <p>可以少量保持，但更重要的是看看它是否带动了其他商品的连带销售。</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作入口 + 小清单 -->
      <div class="insight-card actions">
        <h3>从这里开始看看</h3>
        <div class="action-buttons">
          <button class="action-btn" type="button" @click="$router.push('/snack-summary')">
            查看「库存总览」
          </button>
          <button class="action-btn" type="button" @click="$router.push('/visualization')">
            打开「数据看板」
          </button>
          <button class="action-btn" type="button" @click="$router.push('/analysis')">
            进入「单品分析」
          </button>
        </div>
        <ul class="checklist">
          <li>先选出 3~5 个你最关心的商品，加到收藏页。</li>
          <li>再看数据看板里，它们大概落在什么价位和销量区间。</li>
          <li>最后在单品分析里，对着竞品差异想一想：要不要多进一点，或者换一个摆放方式。</li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'DataInsight',
  methods: {
    goHome() {
      this.$router.push('/');
    }
  }
};
</script>

<style scoped>
.data-insight {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 20px 40px;
  min-height: calc(100vh - 180px);
  display: flex;
  flex-direction: column;
}

.page-header {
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

.insight-header {
  margin-bottom: 32px;
}

.eyebrow {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.insight-header h1 {
  text-align: left;
  margin: 10px 0 12px;
  color: var(--text-main);
  font-size: 1.9rem;
  font-weight: 700;
}

.insight-header .subtitle {
  color: var(--text-muted);
  font-size: 0.98rem;
  max-width: 34rem;
  line-height: 1.8;
}

.insight-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
  flex: 1;
}

.insight-card {
  background: var(--bg-card);
  padding: 24px 20px;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.insight-card h3 {
  color: var(--text-main);
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0;
}

.overview-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}

.stat-box {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  border-bottom: 1px dashed var(--border-subtle);
  padding-bottom: 8px;
}

.stat-box .label {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.stat-box .value {
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 600;
}

.hint-text {
  color: var(--text-muted);
  font-size: 0.85rem;
  line-height: 1.6;
  margin: 0;
}

.trend-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.trend-item {
  display: flex;
  gap: 16px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 7px;
  flex-shrink: 0;
}

.dot.trending { background-color: var(--primary-blue); }
.dot.stable { background-color: var(--primary-green); }

.trend-info h4 {
  color: var(--text-main);
  margin: 0 0 8px;
  font-size: 1rem;
}

.trend-info p {
  color: var(--text-muted);
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.action-btn {
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--border-subtle);
  color: var(--text-main);
  padding: 12px;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.action-btn:hover {
  background: var(--primary-blue);
  color: #ffffff;
  border-color: var(--primary-blue);
}

.checklist {
  list-style: none;
  padding: 0;
  margin: 0;
}

.checklist li {
  color: var(--text-muted);
  font-size: 0.85rem;
  line-height: 1.6;
  padding-left: 14px;
  position: relative;
  margin-bottom: 8px;
}

.checklist li::before {
  content: '•';
  position: absolute;
  left: 0;
  color: var(--accent-orange);
}

@media (max-width: 1024px) {
  .insight-grid {
    grid-template-columns: 1fr;
  }
}
</style>
