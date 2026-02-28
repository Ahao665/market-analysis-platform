const express = require('express');
require('dotenv').config();
const bodyParser = require('body-parser');
const sequelize = require('./database');
const userRoutes = require('./routes/userRoutes');
const dataRoutes = require('./routes/dataRoutes');
const aiRoutes = require('./routes/aiRoutes');
const authService = require('./services/authService');
const cors = require('cors');

const mysql = require('mysql2/promise'); // 使用 promise 版本
const bcrypt = require('bcryptjs');
const config = require('./config');
const { exec } = require('child_process');

const app = express();
const port = 3000;

// 中间件配置
app.use(bodyParser.json());
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 使用 Sequelize 的路由
app.use('/api/users', userRoutes);
app.use('/api/data', authService.verifyToken, dataRoutes);
app.use('/api/ai', aiRoutes); // AI分析路由

// 创建数据库连接池（如果需要直接使用 SQL 查询）
const pool = mysql.createPool({
  host: config.host,
  user: config.username,
  password: config.password,
  database: config.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 用户登录接口（使用 SQL 查询 + JWT）
app.post('/api/users/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(200).json({ 
        success: false,
        message: '用户不存在' 
      });
    }

    const user = rows[0];
    // 检查数据库密码是否为哈希
    if (!user.password.startsWith('$2')) {
      if (user.password !== password) {
        return res.status(200).json({ 
          success: false,
          message: '密码错误' 
        });
      }
    } else {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(200).json({ 
          success: false,
          message: '密码错误' 
        });
      }
    }

    // 登录成功，返回 success、token 和 user（token 改为 JWT）
    const token = authService.generateToken(user.id);
    res.json({
      success: true,
      token: token,
      user: {
        id: user.id,
        username: user.username,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({
      success: false,
      message: '数据库操作失败'
    });
  }
});

app.post('/api/users/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码不能为空'
      });
    }
    // 检查用户是否已存在
    const [existingUser] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    if (existingUser.length > 0) {
      return res.status(200).json({
        success: false,
        message: '用户已存在'
      });
    }
    // 哈希密码
    const hashedPassword = await bcrypt.hash(password, 10);
    // 插入新用户
    await pool.execute(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username, hashedPassword]
    );
    // 只返回 success 和 message，不要返回用户对象！
    return res.status(200).json({
      success: true,
      message: '注册成功'
    });
  } catch (error) {
    console.error('注册过程中发生错误:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

// 定义 /api/test 路由
app.get('/api/test', (req, res) => {
  res.json({ message: 'API 连接成功' });
});

// 获取零食数据的 API
app.get('/api/snacks', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM snacks');
    res.json(rows);
  } catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({
      success: false,
      message: '获取零食数据失败'
    });
  }
});

// 获取单个零食商品详情
app.get('/api/snacks/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM snacks WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: '未找到该商品' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({
      success: false,
      message: '获取商品详情失败'
    });
  }
});

// 收藏商品（需登录）
app.post('/api/favorites', authService.verifyToken, async (req, res) => {
  const userId = req.userId;
  const { product_id } = req.body;
  try {
    await pool.execute('INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)', [userId, product_id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: '收藏失败' });
  }
});

// 获取当前用户收藏（需登录）
app.get('/api/favorites', authService.verifyToken, async (req, res) => {
  const userId = req.userId;
  try {
    const [rows] = await pool.execute(
      'SELECT s.* FROM favorites f JOIN snacks s ON f.product_id = s.id WHERE f.user_id = ?', [userId]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ success: false, message: '获取收藏失败' });
  }
});

// 取消收藏（需登录）
app.delete('/api/favorites/:productId', authService.verifyToken, async (req, res) => {
  const userId = req.userId;
  const productId = req.params.productId;
  try {
    await pool.execute('DELETE FROM favorites WHERE user_id = ? AND product_id = ?', [userId, productId]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ success: false, message: '取消收藏失败' });
  }
});

// 启动后自动运行爬虫
exec('python data-collection/snack.py', (error, stdout, stderr) => {
  if (error) {
    console.error(`爬虫运行出错: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`爬虫错误输出: ${stderr}`);
    return;
  }
  console.log(`爬虫输出: ${stdout}`);
});

// 启动服务器
sequelize.sync().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
});