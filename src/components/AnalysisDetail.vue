<template>
  <div class="analysis-detail">
    <div class="header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回
      </button>
      <div v-if="product && analysis" class="title-block">
        <h2>{{ product.title }} 分析报告</h2>
        <p class="created-time">
          录入时间：{{ formatDate(product) }}
        </p>
      </div>
      <div v-if="product && analysis" class="header-actions">
        <button class="ai-btn" type="button" :disabled="aiLoading" @click="checkBalanceAndAnalyze">
          {{ aiLoading ? 'AI 分析中...' : 'AI 分析' }}
        </button>
        <button class="export-btn" type="button" @click="exportReport">
          导出 PDF
        </button>
      </div>
    </div>

    <!-- AI确认弹窗 -->
    <div v-if="showConfirmModal" class="modal-overlay" @click.self="cancelAiAnalysis">
      <div class="modal-content">
        <h3>AI 分析确认</h3>
        <div class="balance-info">
          <p class="balance-status" :class="{ available: balanceInfo.available, unavailable: !balanceInfo.available }">
            {{ balanceInfo.message }}
          </p>
          <p v-if="balanceInfo.available" class="balance-tip">
            点击确认后将调用通义千问 API 进行分析，可能会消耗免费额度或产生费用。
          </p>
        </div>
        <div class="modal-actions">
          <button class="modal-btn cancel" type="button" @click="cancelAiAnalysis">
            取消
          </button>
          <button 
            class="modal-btn confirm" 
            type="button" 
            :disabled="!balanceInfo.available"
            @click="confirmAiAnalysis"
          >
            确认分析
          </button>
        </div>
      </div>
    </div>

    <div v-if="product && analysis" class="content">
      <div v-if="aiError" class="ai-error">
        {{ aiError }}
      </div>
      <div v-if="aiResult" class="section ai-section">
        <h3>AI 分析建议</h3>
        <pre class="ai-result">{{ aiResult }}</pre>
      </div>
      <!-- 核心数据概览 -->
      <div class="section overview-section">
        <h3>核心数据概览</h3>
        <div class="overview-grid">
          <div class="overview-card primary">
            <div class="card-header">
              <span class="card-icon">💰</span>
              <span class="card-title">价格与销量</span>
            </div>
            <div class="card-metrics">
              <div class="metric">
                <span class="metric-value">¥{{ usdToCny(product.price) }}</span>
                <span class="metric-label">零售单价</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ product.sales }}</span>
                <span class="metric-label">累计销量</span>
              </div>
              <div class="metric highlight">
                <span class="metric-value">{{ product.profit_margin }}%</span>
                <span class="metric-label">利润率 <span class="ref-tag">参考</span></span>
              </div>
            </div>
          </div>
          
          <div class="overview-card">
            <div class="card-header">
              <span class="card-icon">📊</span>
              <span class="card-title">市场定位</span>
            </div>
            <div class="card-content">
              <div class="position-row">
                <span class="pos-label">价格档位</span>
                <span class="pos-value">{{ translatePriceLevel(analysis.marketPosition.priceLevel) }}</span>
              </div>
              <div class="position-row">
                <span class="pos-label">竞争强度</span>
                <span class="pos-value">{{ translateLevel(analysis.marketPosition.competitionLevel) }}</span>
              </div>
              <div class="position-row">
                <span class="pos-label">目标受众</span>
                <div class="audience-tags">
                  <span v-for="audience in analysis.marketPosition.targetAudience" :key="audience" class="audience-tag">
                    {{ translateAudience(audience) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="overview-card">
            <div class="card-header">
              <span class="card-icon">📈</span>
              <span class="card-title">财务预期</span>
            </div>
            <div class="card-metrics">
              <div class="metric">
                <span class="metric-value">¥{{ analysis.financialAnalysis.minInvestment.toFixed(0) }}</span>
                <span class="metric-label">预估投入</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ analysis.financialAnalysis.expectedROI.toFixed(1) }}%</span>
                <span class="metric-label">预期回报</span>
              </div>
              <div class="metric">
                <span class="metric-value">{{ translateBreakEven(analysis.financialAnalysis.breakEvenTime) }}</span>
                <span class="metric-label">回本周期</span>
              </div>
            </div>
          </div>
          
          <div class="overview-card">
            <div class="card-header">
              <span class="card-icon">🎯</span>
              <span class="card-title">风险与周期</span>
            </div>
            <div class="card-content">
              <div class="position-row">
                <span class="pos-label">风险评估</span>
                <span class="pos-value" :class="`risk-${analysis.riskLevel}`">{{ translateRisk(analysis.riskLevel) }}</span>
              </div>
              <div class="position-row">
                <span class="pos-label">当前季节</span>
                <span class="pos-value">{{ translateSeason(analysis.seasonalAnalysis.currentSeason) }}</span>
              </div>
              <div class="position-row">
                <span class="pos-label">周期阶段</span>
                <span class="pos-value" :class="{ peak: analysis.seasonalAnalysis.isPeakSeason }">
                  {{ analysis.seasonalAnalysis.isPeakSeason ? '旺季' : '平季' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 策略建议 -->
      <div class="section">
        <h3>经营策略</h3>
        <div class="recommendations">
          <div class="recommendation-group">
            <h4>短期战术</h4>
            <ul>
              <li v-for="(item, index) in analysis.recommendations.shortTerm" :key="index">
                {{ translateRecommendation(item) }}
              </li>
            </ul>
          </div>
          <div class="recommendation-group">
            <h4>长期目标</h4>
            <ul>
              <li v-for="(item, index) in analysis.recommendations.longTerm" :key="index">
                {{ translateRecommendation(item) }}
              </li>
            </ul>
          </div>
          <div class="recommendation-group">
            <h4>风险防控</h4>
            <ul>
              <li v-for="(item, index) in analysis.recommendations.riskControl" :key="index">
                {{ translateRecommendation(item) }}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="loading">
      正在初始化报告数据...
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import analysisService from '../services/analysisService';

export default {
  name: 'AnalysisDetail',
  data() {
    return {
      product: null,
      analysis: null,
      fontLoaded: false,
      aiLoading: false,
      aiError: null,
      aiResult: null,
      showConfirmModal: false,
      balanceInfo: { available: false, message: '' }
    };
  },
  async created() {
    const productId = this.$route.params.id;
    await this.loadData(productId);
  },
  methods: {
    async loadData(productId) {
      try {
        // 获取商品信息
        const { data: product } = await axios.get(`/api/snacks/${productId}`);
        console.log('商品信息', product);
        this.product = product;

        // 获取或生成分析
        let analysis = await analysisService.getAnalysis(productId);
        console.log('分析数据', analysis);
        if (!analysis) {
          analysis = await analysisService.generateAnalysis(product);
          console.log('新生成分析', analysis);
        }
        this.analysis = analysis;
      } catch (error) {
        console.error('加载数据失败', error);
        this.$emit('error', '加载数据失败');
      }
    },
    async checkBalanceAndAnalyze() {
      if (!this.product || !this.product.id) return;
      this.aiError = null;
      
      const token = localStorage.getItem('token');
      if (!token) {
        this.$router.push({ path: '/login', query: { redirect: `/analysis/${this.product.id}` } });
        return;
      }
      
      // 先查询余额
      try {
        const res = await axios.get('/api/ai/balance', {
          headers: { Authorization: token }
        });
        this.balanceInfo = res.data.data || { available: true, message: 'API 可用' };
      } catch (error) {
        const status = error && error.response && error.response.status;
        const msg = error && error.response && error.response.data && error.response.data.message;
        if (status === 403) {
          this.aiError = msg || 'AI 功能默认关闭。请在后端设置 ENABLE_AI=true 并重启后端服务。';
          return;
        }
        this.balanceInfo = { available: false, message: msg || '余额查询失败' };
      }
      
      // 显示确认弹窗
      this.showConfirmModal = true;
    },
    cancelAiAnalysis() {
      this.showConfirmModal = false;
    },
    async confirmAiAnalysis() {
      if (!this.balanceInfo.available) {
        this.showConfirmModal = false;
        return;
      }
      
      this.showConfirmModal = false;
      this.aiLoading = true;
      this.aiError = null;
      
      try {
        const token = localStorage.getItem('token');
        const res = await axios.post(`/api/ai/analyze/${this.product.id}`, {}, {
          headers: { Authorization: token }
        });
        this.aiResult = (res && res.data && res.data.data && res.data.data.analysis && res.data.data.analysis.raw) ? res.data.data.analysis.raw : 'AI 返回内容为空';
      } catch (error) {
        const status = error && error.response && error.response.status;
        const msg = error && error.response && error.response.data && error.response.data.message;
        if (status === 403) {
          this.aiError = msg || 'AI 功能默认关闭（避免产生费用）。请在后端设置 ENABLE_AI=true 并重启后端服务。';
        } else {
          this.aiError = msg || 'AI 分析失败，请稍后重试';
        }
      } finally {
        this.aiLoading = false;
      }
    },
    goBack() {
      this.$router.go(-1);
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
    translateRisk(risk) {
      const map = { Low: '低风险', Medium: '中风险', High: '高风险' };
      return map[risk] || risk;
    },
    translatePriceLevel(level) {
      const map = { Low: '入门级', Medium: '中端', High: '高端' };
      return map[level] || level;
    },
    translateAudience(audience) {
      const map = { 'Young adults': '职场青年', 'Office workers': '白领阶层', Students: '在校学生', Families: '家庭用户' };
      return map[audience] || audience;
    },
    translateLevel(level) {
      const map = { Low: '竞争较小', Medium: '竞争温和', High: '高度竞争' };
      return map[level] || level;
    },
    translateSeason(season) {
      const map = { Spring: '春季', Summer: '夏季', Autumn: '秋季', Winter: '冬季' };
      return map[season] || season;
    },
    translateTrend(trend) {
      if (trend.includes('stable')) return '市场需求稳定，建议保持常规备货。';
      if (trend.includes('rising')) return '需求呈上升趋势，建议加大营销投入。';
      if (trend.includes('peak')) return '即将进入旺季，需确保供应链冗余。';
      return trend;
    },
    translateBreakEven(time) {
      return time.replace('months', '个月').replace('years', '年');
    },
    translateRecommendation(text) {
      // 简单映射一些常见的建议
      if (text.includes('inventory')) return '优化库存周转率，减少资金占用。';
      if (text.includes('marketing')) return '加强社交媒体曝光，提升品牌认知度。';
      if (text.includes('cost')) return '优化采购渠道，降低原材料成本。';
      return text;
    },
    usdToCny(usd) {
      const rate = 7.2;
      return (parseFloat(usd) * rate).toFixed(2);
    },
    async exportReport() {
      try {
        const [{ jsPDF }, html2canvas] = await Promise.all([
          import('jspdf'),
          import('html2canvas'),
        ]);

        // 创建临时容器用于渲染报告内容
        const container = document.createElement('div');
        container.style.cssText = 'position:absolute;left:-9999px;top:0;width:800px;background:#fff;padding:40px;font-family:Arial,sans-serif;';
        
        // 构建报告HTML内容
        container.innerHTML = `
          <h1 style="text-align:center;font-size:24px;margin-bottom:30px;">商品分析报告</h1>
          <h2 style="font-size:16px;margin:20px 0 10px;border-bottom:1px solid #ccc;padding-bottom:5px;">基础信息</h2>
          <p style="margin:5px 0;font-size:14px;">商品名称：${this.product.title}</p>
          <p style="margin:5px 0;font-size:14px;">当前价格：¥${this.usdToCny(this.product.price)}</p>
          <p style="margin:5px 0;font-size:14px;">销量：${this.product.sales}</p>
          <p style="margin:5px 0;font-size:14px;">利润率：${this.product.profit_margin}%</p>
          <p style="margin:5px 0;font-size:14px;">风险等级：${this.analysis.riskLevel}</p>
          
          <h2 style="font-size:16px;margin:20px 0 10px;border-bottom:1px solid #ccc;padding-bottom:5px;">市场定位分析</h2>
          <p style="margin:5px 0;font-size:14px;">价格水平：${this.analysis.marketPosition.priceLevel}</p>
          <p style="margin:5px 0;font-size:14px;">目标人群：${this.analysis.marketPosition.targetAudience.join('、')}</p>
          <p style="margin:5px 0;font-size:14px;">竞争强度：${this.analysis.marketPosition.competitionLevel}</p>
          
          <h2 style="font-size:16px;margin:20px 0 10px;border-bottom:1px solid #ccc;padding-bottom:5px;">季节性分析</h2>
          <p style="margin:5px 0;font-size:14px;">当前季节：${this.analysis.seasonalAnalysis.currentSeason}</p>
          <p style="margin:5px 0;font-size:14px;">销售状态：${this.analysis.seasonalAnalysis.isPeakSeason ? '旺季' : '淡季'}</p>
          <p style="margin:5px 0;font-size:14px;">趋势建议：${this.analysis.seasonalAnalysis.seasonalTrend}</p>
          
          <h2 style="font-size:16px;margin:20px 0 10px;border-bottom:1px solid #ccc;padding-bottom:5px;">财务分析</h2>
          <p style="margin:5px 0;font-size:14px;">最小投资额：¥${this.analysis.financialAnalysis.minInvestment.toFixed(2)}</p>
          <p style="margin:5px 0;font-size:14px;">预期投资回报率：${this.analysis.financialAnalysis.expectedROI.toFixed(1)}%</p>
          <p style="margin:5px 0;font-size:14px;">预计回本时间：${this.analysis.financialAnalysis.breakEvenTime}</p>
          
          <h2 style="font-size:16px;margin:20px 0 10px;border-bottom:1px solid #ccc;padding-bottom:5px;">经营建议</h2>
          ${this.analysis.recommendations.shortTerm.slice(0, 3).map(item => `<p style="margin:5px 0;font-size:14px;">• ${item}</p>`).join('')}
        `;
        
        document.body.appendChild(container);
        
        // 使用html2canvas截图
        const canvas = await html2canvas.default(container, {
          scale: 2,
          useCORS: true,
          logging: false,
        });
        
        document.body.removeChild(container);
        
        // 创建PDF并添加图片
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4宽度(mm)
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 10, imgWidth, Math.min(imgHeight, 287));
        
        // 如果内容超过一页，添加更多页
        if (imgHeight > 287) {
          let remainingHeight = imgHeight - 287;
          let page = 1;
          while (remainingHeight > 0) {
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, -(287 * page), imgWidth, imgHeight);
            remainingHeight -= 287;
            page += 1;
          }
        }
        
        pdf.save(`${this.product.title}-分析报告.pdf`);
      } catch (error) {
        console.error('导出报告失败:', error);
        this.$emit('error', '导出报告失败');
      }
    },
  }
};
</script>

<style scoped>
.analysis-detail {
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.title-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.created-time {
  margin: 0;
  font-size: 13px;
  color: var(--text-muted);
  letter-spacing: 0.02em;
}

.header h2 {
  font-size: 1.9rem;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text-main);
  margin: 0;
}

.back-btn, .export-btn {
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

.ai-btn {
  background: linear-gradient(135deg, var(--primary-green), var(--primary-blue));
  border: none;
  color: #ffffff;
  padding: 10px 18px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
  transition: all 0.2s ease;
  min-width: 110px;
}

.ai-btn:hover {
  filter: brightness(1.03);
}

.ai-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.back-btn:hover, .export-btn:hover {
  background: rgba(122, 165, 185, 0.08);
  border-color: var(--primary-blue);
}

.export-btn {
  border-color: rgba(52, 211, 153, 0.5);
  color: #10b981;
}

.export-btn:hover {
  background: rgba(52, 211, 153, 0.08);
  border-color: #10b981;
}

.ai-error {
  background: rgba(245, 158, 11, 0.08);
  border: 1px solid rgba(245, 158, 11, 0.35);
  color: var(--text-main);
  padding: 12px 16px;
  border-radius: 12px;
  margin-bottom: 16px;
  font-size: 13px;
  line-height: 1.6;
}

.ai-result {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: inherit;
  color: var(--text-main);
  font-size: 14px;
  line-height: 1.8;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-card);
  border-radius: 16px;
  padding: 24px 28px;
  max-width: 420px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-content h3 {
  margin: 0 0 16px;
  color: var(--text-main);
  font-size: 1.2rem;
  font-weight: 700;
}

.balance-info {
  margin-bottom: 20px;
}

.balance-status {
  font-size: 14px;
  padding: 10px 14px;
  border-radius: 8px;
  margin: 0 0 12px;
}

.balance-status.available {
  background: rgba(52, 211, 153, 0.12);
  color: #10b981;
  border: 1px solid rgba(52, 211, 153, 0.3);
}

.balance-status.unavailable {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.balance-tip {
  font-size: 13px;
  color: var(--text-muted);
  margin: 0;
  line-height: 1.6;
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.modal-btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.modal-btn.cancel {
  background: transparent;
  border: 1px solid var(--border-subtle);
  color: var(--text-muted);
}

.modal-btn.cancel:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-main);
}

.modal-btn.confirm {
  background: linear-gradient(135deg, var(--primary-green), var(--primary-blue));
  color: #ffffff;
}

.modal-btn.confirm:hover:not(:disabled) {
  filter: brightness(1.05);
}

.modal-btn.confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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

.info-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  color: var(--text-muted);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.value {
  color: var(--text-main);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.risk-低 {
  color: #10b981;
}

.risk-中 {
  color: #f59e0b;
}

.risk-高 {
  color: #ef4444;
}

.market-position, .seasonal-analysis, .financial-analysis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.position-item, .seasonal-item, .financial-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-start;
}

.tag {
  background: rgba(122, 165, 185, 0.1);
  color: var(--text-main);
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 13px;
  border: 1px solid var(--border-subtle);
}

.full-width {
  grid-column: span 3;
}

.peak {
  color: #10b981;
  font-weight: 700;
}

.recommendations {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.recommendation-group h4 {
  margin: 0 0 16px;
  color: var(--text-main);
  font-size: 0.95rem;
  letter-spacing: 0.02em;
  font-weight: 700;
}

.recommendation-group ul {
  margin: 0;
  padding-left: 0;
  list-style: none;
}

.recommendation-group li {
  margin-bottom: 12px;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1.7;
  position: relative;
  padding-left: 20px;
}

.recommendation-group li::before {
  content: '→';
  position: absolute;
  left: 0;
  color: var(--primary-blue);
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
  .info-grid, .market-position, .seasonal-analysis, .financial-analysis, .recommendations {
    grid-template-columns: repeat(2, 1fr);
  }
  .full-width {
    grid-column: span 2;
  }
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .header h2 {
    font-size: 1.5rem;
  }

  .info-grid, .market-position, .seasonal-analysis, .financial-analysis, .recommendations {
    grid-template-columns: 1fr;
  }
  .full-width {
    grid-column: span 1;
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

/* 核心数据概览卡片样式 */
.overview-section {
  padding: 28px 24px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.overview-card {
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.2s ease;
}

.overview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.overview-card.primary {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-color: #bfdbfe;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.card-icon {
  font-size: 20px;
}

.card-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-main);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.card-metrics {
  display: flex;
  gap: 24px;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.metric-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-main);
}

.metric-label {
  font-size: 11px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric.highlight .metric-value {
  color: #10b981;
}

.card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.position-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.2);
}

.position-row:last-child {
  border-bottom: none;
}

.pos-label {
  font-size: 12px;
  color: var(--text-muted);
}

.pos-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
}

.audience-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.audience-tag {
  background: rgba(59, 130, 246, 0.1);
  color: #3b82f6;
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}
</style>
