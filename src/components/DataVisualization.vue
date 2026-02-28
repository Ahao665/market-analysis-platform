<template>
  <div class="data-visualization">
    <div class="page-header">
      <button class="back-btn" type="button" @click="goBack">
        <i class="fas fa-arrow-left" /> 返回
      </button>
      <h1>全域数据看板</h1>
    </div>

    <!-- 核心指标概览 -->
    <div class="stats-overview">
      <div class="stat-item">
        <span class="label">商品总数</span>
        <span class="value">{{ snacks.length }}</span>
      </div>
      <div class="stat-item">
        <span class="label">平均售价</span>
        <span class="value">¥{{ avgPrice }}</span>
      </div>
      <div class="stat-item">
        <span class="label">累计销量</span>
        <span class="value">{{ totalSales }}</span>
      </div>
      <div class="stat-item">
        <span class="label">平均利润率 <span class="ref-tag">参考</span></span>
        <span class="value">{{ avgProfitMargin }}%</span>
      </div>
    </div>

    <!-- 控制面板 -->
    <div class="controls-section">
      <div class="control-group">
        <span class="control-label">关键词检索</span>
        <input 
          v-model="keyword" 
          type="text" 
          placeholder="输入商品名称..." 
          @keyup.enter="searchByKeyword"
        >
      </div>
      <button class="refresh-btn" @click="fetchSnacks">
        刷新数据
      </button>
    </div>

    <!-- 图表网格 -->
    <div v-if="snacks.length" class="visualization-grid">
      <!-- 商品四象限图 -->
      <div class="chart-card quadrant-card">
        <h3>商品四象限分析 <span class="ref-tag">参考值</span></h3>
        <div ref="quadrantChart" class="chart-container" />
        <div class="quadrant-legend">
          <span class="legend-item star">⭐ 明星商品</span>
          <span class="legend-item volume">📦 薄利多销</span>
          <span class="legend-item profit">💰 厚利滞销</span>
          <span class="legend-item clear">🗑️ 清仓淘汰</span>
        </div>
      </div>

      <!-- 帕累托图（利润累计占比） -->
      <div class="chart-card pareto-card">
        <h3>利润帕累托图（二八法则分析） <span class="ref-tag">参考值</span></h3>
        <div ref="paretoChart" class="chart-container" />
      </div>

      <!-- 利润贡献TOP10 -->
      <div class="chart-card">
        <h3>利润贡献 TOP10 <span class="ref-tag">参考值</span></h3>
        <div ref="profitTop10Chart" class="chart-container" />
      </div>

      <!-- 价格-销量散点图（含趋势线） -->
      <div class="chart-card">
        <h3>价格-销量关联分析（含趋势线）</h3>
        <div ref="priceSalesChart" class="chart-container" />
      </div>

      <!-- 利润率直方图 -->
      <div class="chart-card">
        <h3>利润率分布直方图 <span class="ref-tag">参考值</span></h3>
        <div ref="profitMarginChart" class="chart-container" />
      </div>

      <!-- 价格分布 -->
      <div class="chart-card">
        <h3>价格区间分布</h3>
        <div ref="priceChart" class="chart-container" />
      </div>
    </div>

    <div v-else class="empty-visualization">
      <p class="empty-title">
        当前看板没有可以展示的数据
      </p>
      <p class="empty-desc">
        请先运行后端的数据采集脚本，或确认接口 <code>/api/snacks</code> 已返回零食数据，
        然后点击上方「刷新数据」按钮重新加载看板。
      </p>
    </div>

    <!-- 搜索结果弹窗 -->
    <div v-if="keywordDialogVisible" class="modal-mask" @click.self="keywordDialogVisible = false">
      <div class="modal-content">
        <div class="modal-header">
          <h3>检索结果分析: {{ keyword }}</h3>
          <button class="close-icon" @click="keywordDialogVisible = false">
            &times;
          </button>
        </div>
        <div ref="keywordProfitChart" class="chart-container" style="height: 500px;" />
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import * as echarts from 'echarts';

export default {
  name: 'DataVisualization',
  data() {
    return {
      snacks: [],
      keyword: '',
      keywordDialogVisible: false,
      charts: {
        price: null,
        priceSales: null,
        keywordProfit: null,
        quadrant: null,
        profitTop10: null,
        pareto: null,
        profitMargin: null
      }
    };
  },
  computed: {
    avgPrice() {
      if (!this.snacks.length) return '0.00';
      const sum = this.snacks.reduce((acc, curr) => acc + Number(curr.price_cny), 0);
      return (sum / this.snacks.length).toFixed(2);
    },
    totalSales() {
      return this.snacks.reduce((acc, curr) => acc + Number(curr.sales), 0);
    },
    avgProfitMargin() {
      if (!this.snacks.length) return '0.0';
      const sum = this.snacks.reduce((acc, curr) => acc + Number(curr.profit_margin), 0);
      return (sum / this.snacks.length).toFixed(1);
    }
  },
  mounted() {
    this.fetchSnacks();
    window.addEventListener('resize', this.handleResize);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize);
    Object.values(this.charts).forEach(chart => {
      if (chart) chart.dispose();
    });
  },
  methods: {
    toNumber(value, fallback = 0) {
      const num = Number(value);
      return Number.isFinite(num) ? num : fallback;
    },
    toInt(value, fallback = 0) {
      const num = parseInt(value, 10);
      return Number.isFinite(num) ? num : fallback;
    },
    normalizeTitle(title) {
      if (!title) return '';
      // 去掉末尾类似 [xxx] 的说明，便于识别同款
      return String(title).replace(/\s*\[[^\]]*\]\s*$/, '').trim();
    },
    goToSnackDetail(snackId) {
      if (!snackId) return;
      // 兼容不同路由配置：优先 name，其次 path
      try {
        this.$router.push({ name: 'AnalysisDetail', params: { id: snackId } });
      } catch (e) {
        this.$router.push(`/analysis/${snackId}`);
      }
    },
    goToSnackList(query) {
      // 跳转到独立的筛选结果页
      try {
        this.$router.push({ name: 'FilterResult', query });
      } catch (e) {
        this.$router.push({ path: '/filter-result', query });
      }
    },
    goBack() {
      this.$router.go(-1);
    },
    async fetchSnacks() {
      try {
        const { data } = await axios.get('/api/snacks');
        if (!data || data.length === 0) {
          console.warn('未获取到商品数据');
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
          const price = this.toNumber(processed.price_cny, 0);
          const cost = this.toNumber(processed.cost_price, 0);
          processed.sales = this.toInt(processed.sales, 0);
          if (price > 0 && cost >= 0) {
            processed.profit_margin = (((price - cost) / price) * 100).toFixed(2);
          } else {
            processed.profit_margin = '0.00';
          }
          return processed;
        });
        console.log('Processed snacks for charts:', this.snacks.length);
        this.$nextTick(() => {
          this.initCharts();
        });
      } catch (error) {
        console.error('Failed to fetch snacks:', error);
      }
    },
    handleResize() {
      Object.values(this.charts).forEach(chart => {
        if (chart) chart.resize();
      });
    },
    initCharts() {
      console.log('Initializing charts with snacks:', this.snacks.length);
      if (this.snacks.length === 0) return;
      
      // 检查 DOM 元素是否存在
      if (!this.$refs.priceChart || !this.$refs.priceSalesChart 
          || !this.$refs.quadrantChart 
          || !this.$refs.profitTop10Chart || !this.$refs.paretoChart 
          || !this.$refs.profitMarginChart) {
        console.error('Chart DOM elements not found');
        return;
      }

      this.initQuadrantChart();
      this.initParetoChart();
      this.initProfitTop10Chart();
      this.initPriceSalesChart();
      this.initProfitMarginChart();
      this.initPriceChart();
    },
    getDarkTheme() {
      return {
        backgroundColor: 'transparent',
        textStyle: { color: '#4b5563' },
        title: { textStyle: { color: '#111827', fontSize: 14, fontWeight: 700 } },
        tooltip: {
          backgroundColor: '#ffffff',
          borderColor: '#e5e7eb',
          textStyle: { color: '#111827' }
        }
      };
    },
    initPriceChart() {
      const chart = echarts.init(this.$refs.priceChart);
      this.charts.price = chart;
      
      const ranges = [
        { label: '0-20', min: 0, max: 20 },
        { label: '20-50', min: 20, max: 50 },
        { label: '50-100', min: 50, max: 100 },
        { label: '100+', min: 100, max: Infinity }
      ];
      
      const data = ranges.map(r => ({
        name: r.label,
        value: this.snacks.filter(s => s.price_cny >= r.min && s.price_cny < r.max).length
      }));

      chart.setOption({
        ...this.getDarkTheme(),
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 2, borderColor: '#ffffff', borderWidth: 2 },
          label: { show: false },
          data
        }]
      });

      // 点击价格区间，跳转到列表页筛选
      const self = this;
      chart.off('click');
      chart.on('click', (params) => {
        const range = ranges.find(r => r.label === params.name);
        if (!range) return;
        self.goToSnackList({
          minPrice: String(range.min),
          maxPrice: String(Number.isFinite(range.max) ? range.max : ''),
          priceLabel: range.label
        });
      });
    },
    initPriceSalesChart() {
      const chart = echarts.init(this.$refs.priceSalesChart);
      this.charts.priceSales = chart;
      
      // 准备散点数据
      const scatterData = this.snacks
        .map(s => [this.toNumber(s.price_cny, 0), this.toInt(s.sales, 0)])
        .filter(d => Number.isFinite(d[0]) && Number.isFinite(d[1]));
      
      // 简单线性回归计算趋势线
      const n = scatterData.length;
      let sumX = 0; let sumY = 0; let sumXY = 0; let 
sumX2 = 0;
      scatterData.forEach(([x, y]) => {
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumX2 += x * x;
      });
      const denom = (n * sumX2 - sumX * sumX);
      const slope = denom === 0 ? 0 : (n * sumXY - sumX * sumY) / denom;
      const intercept = n === 0 ? 0 : (sumY - slope * sumX) / n;
      
      // 趋势线数据
      const minX = scatterData.length ? Math.min(...scatterData.map(d => d[0])) : 0;
      const maxX = scatterData.length ? Math.max(...scatterData.map(d => d[0])) : 0;
      const trendLine = [
        [minX, slope * minX + intercept],
        [maxX, slope * maxX + intercept]
      ];
      
      // 判断趋势方向
      const trendText = slope < 0 ? '价格越高，销量越低（符合常理）' 
                        : slope > 0 ? '价格越高，销量越高（可能存在特殊因素）' 
                        : '价格与销量无明显关联';
      
      chart.setOption({
        ...this.getDarkTheme(),
        title: {
          text: `趋势: ${trendText}`,
          left: 'center',
          top: 5,
          textStyle: { fontSize: 11, color: slope < 0 ? '#10b981' : '#f59e0b', fontWeight: 'normal' }
        },
        xAxis: {
          type: 'value',
          name: '售价(¥)',
          nameLocation: 'middle',
          nameGap: 30,
          splitLine: { lineStyle: { color: '#e5e7eb' } }
        },
        yAxis: {
          type: 'value',
          name: '销量',
          nameLocation: 'middle',
          nameGap: 40,
          splitLine: { lineStyle: { color: '#e5e7eb' } }
        },
        series: [
          {
            name: '商品',
            type: 'scatter',
            symbolSize: 8,
            data: scatterData,
            itemStyle: { color: '#3b82f6', opacity: 0.5 }
          },
          {
            name: '趋势线',
            type: 'line',
            data: trendLine,
            lineStyle: { color: '#ef4444', width: 2, type: 'dashed' },
            symbol: 'none',
            tooltip: { show: false }
          }
        ],
        tooltip: {
          trigger: 'item',
          formatter(params) {
            if (params.seriesName === '商品') {
              const x = Number(params.data?.[0]);
              const y = Number(params.data?.[1]);
              return `售价: ¥${Number.isFinite(x) ? x.toFixed(2) : '-'}<br/>销量: ${Number.isFinite(y) ? y : '-'}`;
            }
            return '';
          }
        },
        legend: {
          data: ['商品', '趋势线'],
          bottom: 5
        }
      });
    },
    initQuadrantChart() {
      const chart = echarts.init(this.$refs.quadrantChart);
      this.charts.quadrant = chart;
      const self = this;
      
      // 计算中位数作为分界线
      const salesValues = this.snacks.map(s => s.sales).sort((a, b) => a - b);
      const profitValues = this.snacks.map(s => parseFloat(s.profit_margin)).sort((a, b) => a - b);
      const medianSales = salesValues[Math.floor(salesValues.length / 2)] || 100;
      const medianProfit = profitValues[Math.floor(profitValues.length / 2)] || 25;
      
      // 分类商品
      const starProducts = []; // 高销高利
      const volumeProducts = []; // 高销低利
      const profitProducts = []; // 低销高利
      const clearProducts = []; // 低销低利
      
      this.snacks.forEach(s => {
        const sales = self.toInt(s.sales, 0);
        const profit = self.toNumber(s.profit_margin, 0);
        const price = self.toNumber(s.price_cny, 0);
        const point = [sales, profit, s.title.substring(0, 10), price, s.id, s.title];
        
        if (sales >= medianSales && profit >= medianProfit) {
          starProducts.push({ value: point, itemStyle: { color: '#10b981' } });
        } else if (sales >= medianSales && profit < medianProfit) {
          volumeProducts.push({ value: point, itemStyle: { color: '#3b82f6' } });
        } else if (sales < medianSales && profit >= medianProfit) {
          profitProducts.push({ value: point, itemStyle: { color: '#f59e0b' } });
        } else {
          clearProducts.push({ value: point, itemStyle: { color: '#ef4444' } });
        }
      });
      
      chart.setOption({
        ...this.getDarkTheme(),
        title: {
          text: `销量中位数: ${medianSales} | 利润率中位数: ${medianProfit.toFixed(1)}%`,
          left: 'center',
          top: 10,
          textStyle: { fontSize: 12, color: '#6b7280', fontWeight: 'normal' }
        },
        xAxis: {
          type: 'value',
          name: '销量',
          nameLocation: 'middle',
          nameGap: 30,
          splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } },
          axisLine: { lineStyle: { color: '#9ca3af' } }
        },
        yAxis: {
          type: 'value',
          name: '利润率(%)',
          nameLocation: 'middle',
          nameGap: 40,
          splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } },
          axisLine: { lineStyle: { color: '#9ca3af' } }
        },
        series: [
          { name: '明星商品', type: 'scatter', symbolSize: 12, data: starProducts },
          { name: '薄利多销', type: 'scatter', symbolSize: 12, data: volumeProducts },
          { name: '厚利滞销', type: 'scatter', symbolSize: 12, data: profitProducts },
          { name: '清仓淘汰', type: 'scatter', symbolSize: 12, data: clearProducts }
        ],
        legend: {
          data: ['明星商品', '薄利多销', '厚利滞销', '清仓淘汰'],
          bottom: 10,
          textStyle: { color: '#4b5563' }
        },
        tooltip: {
          trigger: 'item',
          formatter(params) {
            const name = params.data?.value?.[5] ?? '';
            const sales = Number(params.data?.value?.[0]);
            const margin = Number(params.data?.value?.[1]);
            const price = Number(params.data?.value?.[3]);
            return `<strong>${name}</strong><br/>销量: ${Number.isFinite(sales) ? sales : '-'}<br/>利润率: ${Number.isFinite(margin) ? margin.toFixed(1) : '-'}%<br/>售价: ¥${Number.isFinite(price) ? price.toFixed(2) : '-'}<br/><span style="color:#3b82f6">点击查看详情</span>`;
          }
        },
        // 添加分界线标记
        graphic: [
          { type: 'line', z: 1, left: '15%', right: '15%', top: '50%', shape: { x1: 0, y1: 0, x2: 1, y2: 0 }, style: { stroke: '#d1d5db', lineDash: [4, 4] } },
          { type: 'line', z: 1, left: '50%', top: '15%', bottom: '15%', shape: { x1: 0, y1: 0, x2: 0, y2: 1 }, style: { stroke: '#d1d5db', lineDash: [4, 4] } }
        ]
      });
      
      // 添加点击事件跳转到详情页
      chart.on('click', (params) => {
        const id = params.data.value[4];
        if (id) {
          self.goToSnackDetail(id);
        }
      });
    },
    initProfitTop10Chart() {
      const chart = echarts.init(this.$refs.profitTop10Chart);
      this.charts.profitTop10 = chart;
      const self = this;
      
      // 计算每个商品的总利润贡献
      const profitData = this.snacks
        .map(s => ({
          id: s.id,
          fullTitle: s.title,
          title: s.title.substring(0, 12) + (s.title.length > 12 ? '...' : ''),
          profit: ((s.price_cny - s.cost_price) * s.sales).toFixed(2),
          sales: s.sales,
          margin: parseFloat(s.profit_margin)
        }))
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 10);
      
      chart.setOption({
        ...this.getDarkTheme(),
        xAxis: {
          type: 'category',
          data: profitData.map(d => d.title),
          axisLabel: {
            rotate: 30,
            fontSize: 10,
            color: '#4b5563'
          }
        },
        yAxis: {
          type: 'value',
          name: '利润贡献(¥)',
          nameLocation: 'middle',
          nameGap: 50
        },
        series: [{
          type: 'bar',
          data: profitData.map(d => ({
            value: d.profit,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#10b981' },
                { offset: 1, color: '#059669' }
              ])
            }
          })),
          barWidth: '60%',
          label: {
            show: true,
            position: 'top',
            formatter: '¥{c}',
            fontSize: 10,
            color: '#10b981'
          }
        }],
        tooltip: {
          trigger: 'axis',
          formatter(params) {
            const data = profitData[params[0].dataIndex];
            return `<strong>${data.fullTitle}</strong><br/>利润贡献: ¥${data.profit}<br/>销量: ${data.sales}<br/>利润率: ${data.margin.toFixed(1)}%<br/><span style="color:#3b82f6">点击查看详情</span>`;
          }
        }
      });
      
      // 添加点击事件跳转到详情页
      chart.on('click', (params) => {
        const data = profitData[params.dataIndex];
        if (data && data.id) {
          self.goToSnackDetail(data.id);
        }
      });
    },
    initParetoChart() {
      const chart = echarts.init(this.$refs.paretoChart);
      this.charts.pareto = chart;
      const self = this;
      
      // 计算每个商品的利润贡献并排序
      const profitData = this.snacks
        .map(s => ({
          id: s.id,
          fullTitle: s.title,
          title: `${s.title.substring(0, 8)}..`,
          profit: (self.toNumber(s.price_cny, 0) - self.toNumber(s.cost_price, 0)) * self.toInt(s.sales, 0)
        }))
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 20); // 取前20个
      
      const totalProfit = profitData.reduce((sum, d) => sum + d.profit, 0);
      let cumulative = 0;
      const cumulativeData = profitData.map(d => {
        cumulative += d.profit;
        return ((cumulative / totalProfit) * 100).toFixed(1);
      });
      
      // 找到80%线的位置
      const eightyIndex = cumulativeData.findIndex(v => v >= 80);
      
      chart.setOption({
        ...this.getDarkTheme(),
        title: {
          text: eightyIndex >= 0 ? `前${eightyIndex + 1}个商品贡献了80%利润` : '',
          left: 'center',
          top: 5,
          textStyle: { fontSize: 11, color: '#10b981', fontWeight: 'normal' }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
          formatter(params) {
            const barData = params.find(p => p.seriesName === '利润额');
            if (barData) {
              const data = profitData[barData.dataIndex];
              return `<strong>${data.fullTitle}</strong><br/>利润额: ¥${data.profit.toFixed(2)}<br/><span style="color:#3b82f6">点击查看详情</span>`;
            }
            return '';
          }
        },
        xAxis: {
          type: 'category',
          data: profitData.map(d => d.title),
          axisLabel: { rotate: 45, fontSize: 9, color: '#6b7280' }
        },
        yAxis: [
          {
            type: 'value',
            name: '利润额(¥)',
            position: 'left',
            axisLine: { lineStyle: { color: '#3b82f6' } }
          },
          {
            type: 'value',
            name: '累计占比(%)',
            position: 'right',
            max: 100,
            axisLine: { lineStyle: { color: '#10b981' } }
          }
        ],
        series: [
          {
            name: '利润额',
            type: 'bar',
            yAxisIndex: 0,
            data: profitData.map(d => d.profit.toFixed(2)),
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#60a5fa' }
              ])
            }
          },
          {
            name: '累计占比',
            type: 'line',
            yAxisIndex: 1,
            data: cumulativeData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 4,
            lineStyle: { color: '#10b981', width: 2 },
            itemStyle: { color: '#10b981' },
            markLine: {
              silent: true,
              data: [{ yAxis: 80, lineStyle: { color: '#ef4444', type: 'dashed' }, label: { formatter: '80%线' } }]
            }
          }
        ],
        legend: {
          data: ['利润额', '累计占比'],
          bottom: 5
        }
      });
      
      // 添加点击事件跳转到详情页
      chart.on('click', (params) => {
        const data = profitData[params.dataIndex];
        if (data && data.id) {
          self.goToSnackDetail(data.id);
        }
      });
    },
    initProfitMarginChart() {
      const chart = echarts.init(this.$refs.profitMarginChart);
      this.charts.profitMargin = chart;
      const self = this;
      
      // 定义利润率区间
      const ranges = [
        { label: '0-15%', min: 0, max: 15 },
        { label: '15-20%', min: 15, max: 20 },
        { label: '20-25%', min: 20, max: 25 },
        { label: '25-30%', min: 25, max: 30 },
        { label: '30-35%', min: 30, max: 35 },
        { label: '35-40%', min: 35, max: 40 },
        { label: '40%+', min: 40, max: 100 }
      ];
      
      const data = ranges.map(r => ({
        name: r.label,
        value: this.snacks.filter(s => {
          const margin = parseFloat(s.profit_margin);
          return margin >= r.min && margin < r.max;
        }).length
      }));
      
      // 找出众数区间
      const maxRange = data.reduce((max, d) => (d.value > max.value ? d : max), data[0]);
      
      chart.setOption({
        ...this.getDarkTheme(),
        title: {
          text: `大多数商品利润率集中在 ${maxRange.name} 区间`,
          left: 'center',
          top: 5,
          textStyle: { fontSize: 11, color: '#6b7280', fontWeight: 'normal' }
        },
        xAxis: {
          type: 'category',
          data: data.map(d => d.name),
          axisLabel: { color: '#4b5563' }
        },
        yAxis: {
          type: 'value',
          name: '商品数量',
          nameLocation: 'middle',
          nameGap: 40
        },
        series: [{
          type: 'bar',
          data: data.map((d, i) => ({
            value: d.value,
            itemStyle: {
              color: d === maxRange ? '#10b981' : '#94a3b8',
              borderRadius: [4, 4, 0, 0]
            }
          })),
          label: {
            show: true,
            position: 'top',
            formatter: '{c}',
            fontSize: 10,
            color: '#4b5563'
          }
        }],
        tooltip: {
          trigger: 'axis',
          formatter(params) {
            const d = data[params[0].dataIndex];
            return `${d.name}: ${d.value} 个商品`;
          }
        }
      });

      // 点击利润率区间，跳转到列表页筛选
      chart.off('click');
      chart.on('click', (params) => {
        const idx = params.dataIndex;
        const range = ranges[idx];
        if (!range) return;
        self.goToSnackList({
          minMargin: String(range.min),
          maxMargin: String(range.max),
          marginLabel: range.label
        });
      });
    },
    searchByKeyword() {
      const matched = this.snacks.filter(s => s.title.toLowerCase().includes(this.keyword.toLowerCase()));
      if (!matched.length) return alert('未找到匹配商品。');
      this.keywordDialogVisible = true;
      this.$nextTick(() => {
        const chart = echarts.init(this.$refs.keywordProfitChart);
        this.charts.keywordProfit = chart;
        chart.setOption({
          ...this.getDarkTheme(),
          xAxis: { type: 'category', data: matched.slice(0, 10).map(s => s.title.substring(0, 10)) },
          yAxis: { type: 'value', name: '毛利' },
          series: [{
            data: matched.slice(0, 10).map(s => s.price_cny - s.cost_price),
            type: 'bar',
            itemStyle: { color: '#f59e0b' }
          }]
        });
      });
    }
  }
};
</script>

<style scoped>
.data-visualization {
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
}

.stats-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.stat-item {
  background: #ffffff;
  padding: 20px 18px;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-item .label {
  color: #6b7280;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-item .value {
  color: #111827;
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.controls-section {
  background: #ffffff;
  padding: 24px 40px;
  border: 1px solid #e5e7eb;
  margin-bottom: 32px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.control-label {
  color: #6b7280;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

input {
  background: #ffffff;
  border: 1px solid #d1d5db;
  color: #111827;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 13px;
  outline: none;
  transition: all 0.2s ease;
  width: 240px;
}

input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.2);
}

.refresh-btn {
  background: #111827;
  border: 1px solid #111827;
  color: #ffffff;
  padding: 10px 24px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: auto;
}

.refresh-btn:hover {
  background: #ffffff;
  color: #111827;
  border-color: #111827;
}

.visualization-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;
}

.chart-card {
  background: #ffffff;
  padding: 24px 20px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.chart-card h3 {
  margin: 0 0 32px;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 20px;
}

.chart-container {
  width: 100%;
  height: 450px;
}

.empty-visualization {
  margin-top: 32px;
  padding: 32px 24px;
  border-radius: 8px;
  border: 1px dashed #d1d5db;
  background: #f9fafb;
}

.empty-title {
  margin: 0 0 8px;
  font-size: 1rem;
  color: #111827;
}

.empty-desc {
  margin: 0;
  font-size: 0.9rem;
  color: #4b5563;
  line-height: 1.7;
}

.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.modal-content {
  background: #ffffff;
  width: 90%;
  max-width: 1000px;
  padding: 40px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.modal-header h3 {
  margin: 0;
  color: #111827;
  font-size: 1.5rem;
}

.close-icon {
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 2rem;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .visualization-grid {
    grid-template-columns: 1fr;
  }
  .stats-overview {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .controls-section {
    flex-direction: column;
    align-items: stretch;
  }
  .stats-overview {
    grid-template-columns: 1fr;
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

/* 四象限图例样式 */
.quadrant-card {
  grid-column: span 2;
}

/* 帕累托图样式 */
.pareto-card {
  grid-column: span 2;
}

.quadrant-legend {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.legend-item {
  font-size: 12px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 4px;
}

.legend-item.star {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.legend-item.volume {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
}

.legend-item.profit {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
}

.legend-item.clear {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

@media (max-width: 1024px) {
  .quadrant-card {
    grid-column: span 1;
  }
  .quadrant-legend {
    flex-wrap: wrap;
    gap: 12px;
  }
}
</style>
