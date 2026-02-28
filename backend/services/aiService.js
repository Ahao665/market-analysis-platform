const axios = require('axios');

// 通义千问API配置
const QWEN_API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const QWEN_API_KEY = process.env.QWEN_API_KEY || ''; // 从环境变量读取

/**
 * 调用通义千问API进行商品分析
 * @param {Object} product - 商品数据
 * @param {Array} competitors - 竞品数据
 * @returns {Promise<Object>} - 分析结果
 */
async function analyzeProduct(product, competitors = []) {
  if (!QWEN_API_KEY) {
    throw new Error('QWEN_API_KEY 未配置，请设置环境变量');
  }

  const prompt = buildAnalysisPrompt(product, competitors);

  try {
    const response = await axios.post(
      QWEN_API_URL,
      {
        model: 'qwen-turbo',
        messages: [
          {
            role: 'system',
            content: '你是一位专业的零食零售分析师，擅长分析商品数据并给出经营建议。请用简洁、实用的语言回答，避免过于学术化。'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0].message.content;
    return parseAnalysisResult(content);
  } catch (error) {
    console.error('通义千问API调用失败:', error.response?.data || error.message);
    throw new Error('AI分析服务暂时不可用');
  }
}

/**
 * 构建分析提示词
 */
function buildAnalysisPrompt(product, competitors) {
  // 计算一些基础指标用于分析
  const price = parseFloat(product.price_cny || product.price) || 0;
  const cost = parseFloat(product.cost_price) || 0;
  const profitMargin = parseFloat(product.profit_margin) || 0;
  const sales = parseInt(product.sales) || 0;
  const profit = (price - cost) * sales; // 总利润

  let prompt = `
你是一位专业的零食零售店经营顾问，请对以下商品进行深度分析并给出可执行的策略建议。

【商品信息】
- 名称：${product.title}
- 零售价：¥${price.toFixed(2)}
- 成本价：¥${cost.toFixed(2)}（参考值）
- 利润率：${profitMargin.toFixed(1)}%（参考值）
- 销量：${sales}
- 单品利润：¥${(price - cost).toFixed(2)}
- 总利润贡献：¥${profit.toFixed(2)}

`;

  // 添加竞品信息用于相关性分析
  if (competitors && competitors.length > 0) {
    prompt += `【竞品对比数据】（用于分析价格-销量相关性）\n`;
    prompt += `| 序号 | 商品名 | 售价 | 销量 | 利润率 |\n`;
    prompt += `|------|--------|------|------|--------|\n`;
    competitors.slice(0, 8).forEach((c, i) => {
      const cPrice = parseFloat(c.price_cny || c.price) || 0;
      const cSales = parseInt(c.sales) || 0;
      const cMargin = parseFloat(c.profit_margin) || 0;
      prompt += `| ${i + 1} | ${c.title.substring(0, 15)}... | ¥${cPrice.toFixed(0)} | ${cSales} | ${cMargin.toFixed(0)}% |\n`;
    });
    prompt += '\n';
  }

  prompt += `
请按以下结构进行分析，给出具体、可执行的结论：

---

## 一、价格-销量相关性分析

分析售价与销量的关系：
- 该商品是"越便宜卖得越多"，还是"存在最佳价格带"？
- 与竞品相比，价格处于什么位置？销量表现如何？
- 结论：当前定价是否合理？

---

## 二、商品四象限分类

根据利润率和销量两个维度，判断该商品属于哪一类：

| 象限 | 特征 | 判断标准 |
|------|------|----------|
| ⭐ 明星商品 | 高销+高利 | 销量高于中位数 且 利润率>25% |
| 📦 薄利多销 | 高销+低利 | 销量高于中位数 且 利润率≤25% |
| 💰 厚利滞销 | 低销+高利 | 销量低于中位数 且 利润率>25% |
| 🗑️ 清仓淘汰 | 低销+低利 | 销量低于中位数 且 利润率≤25% |

**该商品属于：** [请给出判断结果]

---

## 三、针对性策略建议

根据分类结果，给出具体建议：

### 如果是"厚利滞销"商品：
- 计算建议降价幅度（确保降价后仍有利润）
- 建议促销价格：¥___（降价___%）
- 预期效果：销量提升___%

### 如果是"清仓淘汰"商品：
- 建议：直接清仓/下架/淘汰
- 清仓建议价格：¥___（接近成本价）

### 如果是"明星商品"：
- 建议：保持现有策略，可适当增加库存

### 如果是"薄利多销"商品：
- 建议：控制成本，可考虑小幅提价测试

---

## 四、可执行动作清单

请列出3-5条具体的、明天就能执行的动作：

1. [具体动作]
2. [具体动作]
3. [具体动作]

---

注意：
- 所有价格建议请给出具体数字
- 利润率和成本价为行业参考值，分析时请考虑误差
- 回答要简洁实用，避免空泛建议
`;

  return prompt;
}

/**
 * 解析AI返回结果
 */
function parseAnalysisResult(content) {
  return {
    raw: content,
    timestamp: new Date().toISOString()
  };
}

/**
 * 获取市场趋势分析
 */
async function getMarketTrends(categoryData) {
  if (!QWEN_API_KEY) {
    throw new Error('QWEN_API_KEY 未配置');
  }

  const prompt = `
基于以下零食市场数据，分析当前市场趋势：

${JSON.stringify(categoryData, null, 2)}

请分析：
1. 当前热门品类趋势
2. 价格带分布特点
3. 给零食店主的经营建议

保持简洁，每点2-3句话。
`;

  try {
    const response = await axios.post(
      QWEN_API_URL,
      {
        model: 'qwen-turbo',
        messages: [
          {
            role: 'system',
            content: '你是零食零售市场分析师，擅长从数据中发现趋势。'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      },
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      analysis: response.data.choices[0].message.content,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('市场趋势分析失败:', error.response?.data || error.message);
    throw new Error('AI分析服务暂时不可用');
  }
}

/**
 * 查询账户余额/免费额度
 * @returns {Promise<Object>} - 余额信息
 */
async function getBalance() {
  if (!QWEN_API_KEY) {
    throw new Error('QWEN_API_KEY 未配置');
  }

  try {
    // 阿里云百炼余额查询接口
    const response = await axios.get(
      'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
      {
        headers: {
          'Authorization': `Bearer ${QWEN_API_KEY}`
        },
        params: {
          action: 'query'
        }
      }
    );

    // 解析余额信息
    const data = response.data;
    return {
      available: true,
      message: '余额查询成功',
      data: data
    };
  } catch (error) {
    // 如果余额查询接口不可用，尝试通过发送最小请求来验证Key是否有效
    try {
      const testResponse = await axios.post(
        QWEN_API_URL,
        {
          model: 'qwen-turbo',
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 1
        },
        {
          headers: {
            'Authorization': `Bearer ${QWEN_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return {
        available: true,
        message: 'API Key 有效，可以正常使用',
        data: null
      };
    } catch (testError) {
      const status = testError.response?.status;
      const errorMsg = testError.response?.data?.message || testError.message;
      
      if (status === 401) {
        return {
          available: false,
          message: 'API Key 无效或已过期',
          data: null
        };
      } else if (status === 429 || errorMsg.includes('rate') || errorMsg.includes('limit')) {
        return {
          available: false,
          message: '请求频率超限，请稍后再试',
          data: null
        };
      } else if (errorMsg.includes('balance') || errorMsg.includes('余额') || errorMsg.includes('insufficient')) {
        return {
          available: false,
          message: '余额不足，请充值后再使用',
          data: null
        };
      }
      
      return {
        available: false,
        message: `API 暂时不可用: ${errorMsg}`,
        data: null
      };
    }
  }
}

module.exports = {
  analyzeProduct,
  getMarketTrends,
  getBalance
};
