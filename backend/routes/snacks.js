const express = require('express');
const router = express.Router();
const Snack = require('../models/Snack');

// 获取单个商品详情
router.get('/api/snacks/:id', async (req, res) => {
  try {
    const snack = await Snack.findOne({ id: Number(req.params.id) });
    if (!snack) {
      return res.status(404).json({ error: '未找到该商品' });
    }
    res.json(snack);
  } catch (err) {
    res.status(500).json({ error: '服务器错误' });
  }
});

module.exports = router; 