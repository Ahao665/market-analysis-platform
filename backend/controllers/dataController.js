const Data = require('../models/Data');

exports.getData = async (req, res) => {
  try {
    const data = await Data.findAll();
    res.json(data);
  } catch (error) {
    console.error('获取数据失败:', error);
    res.status(500).json({ message: '获取数据失败' });
  }
};

exports.addData = async (req, res) => {
  try {
    const { category, value } = req.body;
    const data = await Data.create({ category, value });
    res.json(data);
  } catch (error) {
    console.error('添加数据失败:', error);
    res.status(500).json({ message: '添加数据失败' });
  }
};