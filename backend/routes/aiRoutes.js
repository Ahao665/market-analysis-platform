const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const authService = require('../services/authService');
const mysql = require('mysql2/promise');
const config = require('../config');

const pool = mysql.createPool({
  host: config.host,
  user: config.username,
  password: config.password,
  database: config.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

function ensureAiEnabled(req, res) {
  if (process.env.ENABLE_AI !== 'true') {
    res.status(403).json({
      success: false,
      message: 'AI 功能默认关闭（避免产生费用）。如需启用，请在后端设置环境变量 ENABLE_AI=true 并重启后端服务。'
    });
    return false;
  }
  return true;
}

/**
 * 查询AI服务余额/可用状态
 * GET /api/ai/balance
 */
router.get('/balance', authService.verifyToken, async (req, res) => {
  try {
    if (!ensureAiEnabled(req, res)) return;
    
    const balanceInfo = await aiService.getBalance();
    
    res.json({
      success: true,
      data: balanceInfo
    });
    
  } catch (error) {
    console.error('余额查询失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || '余额查询服务暂时不可用'
    });
  }
});

/**
 * 分析单个商品
 * POST /api/ai/analyze/:productId
 */
router.post('/analyze/:productId', authService.verifyToken, async (req, res) => {
  try {
    if (!ensureAiEnabled(req, res)) return;
    const productId = req.params.productId;
    
    // 获取商品详情
    const [productRows] = await pool.execute(
      'SELECT * FROM snacks WHERE id = ?',
      [productId]
    );
    
    if (productRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '商品不存在'
      });
    }
    
    const product = productRows[0];
    
    // 获取同类竞品（相似价格区间）
    const priceRange = product.price_cny * 0.3; // ±30%价格区间
    const [competitors] = await pool.execute(
      `SELECT * FROM snacks 
       WHERE id != ? 
       AND price_cny BETWEEN ? AND ?
       ORDER BY sales DESC
       LIMIT 10`,
      [productId, product.price_cny - priceRange, product.price_cny + priceRange]
    );
    
    // 调用AI分析
    const analysis = await aiService.analyzeProduct(product, competitors);
    
    res.json({
      success: true,
      data: {
        product: {
          id: product.id,
          title: product.title,
          price_cny: product.price_cny,
          cost_price: product.cost_price,
          profit_margin: product.profit_margin,
          sales: product.sales
        },
        competitors: competitors.map(c => ({
          id: c.id,
          title: c.title,
          price_cny: c.price_cny,
          profit_margin: c.profit_margin,
          sales: c.sales
        })),
        analysis: analysis
      }
    });
    
  } catch (error) {
    console.error('AI分析失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'AI分析服务暂时不可用'
    });
  }
});

/**
 * 获取市场趋势分析
 * GET /api/ai/trends
 */
router.get('/trends', authService.verifyToken, async (req, res) => {
  try {
    if (!ensureAiEnabled(req, res)) return;
    // 获取各品类统计数据
    const [categoryStats] = await pool.execute(`
      SELECT 
        CASE 
          WHEN price_cny < 10 THEN '低价区(0-10元)'
          WHEN price_cny < 20 THEN '中低价区(10-20元)'
          WHEN price_cny < 50 THEN '中高价区(20-50元)'
          ELSE '高价区(50元以上)'
        END as price_range,
        COUNT(*) as count,
        AVG(profit_margin) as avg_profit,
        AVG(sales) as avg_sales
      FROM snacks
      GROUP BY price_range
      ORDER BY count DESC
    `);
    
    const [topProducts] = await pool.execute(`
      SELECT title, price_cny, profit_margin, sales
      FROM snacks
      ORDER BY sales DESC
      LIMIT 10
    `);
    
    const categoryData = {
      priceDistribution: categoryStats,
      topSellers: topProducts
    };
    
    const trends = await aiService.getMarketTrends(categoryData);
    
    res.json({
      success: true,
      data: trends
    });
    
  } catch (error) {
    console.error('市场趋势分析失败:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'AI分析服务暂时不可用'
    });
  }
});

module.exports = router;
