# 零食市场分析平台 (Snack Market Analysis Platform)

一个基于 Vue 3 + Express + MySQL 的零食市场数据分析与可视化平台，帮助用户洞察市场趋势、发现高利润商品、制定经营策略。

## 项目截图

![首页](screenshots/homepage.png)
![数据分析](screenshots/analysis.png)
![商品详情](screenshots/detail.png)
![数据可视化](screenshots/visualization.png)

## 功能特性

- **数据可视化** - ECharts 图表展示价格分布、销量趋势、利润分析
- **市场分析** - 行业分析、市场分布、战略推荐
- **商品洞察** - 单品深度分析、季节性分析、竞品对比
- **AI 分析** - 智能经营建议与市场预测
- **报告导出** - PDF 分析报告一键导出
- **用户系统** - 登录注册、收藏夹管理

## 技术栈

### 前端
- Vue 3 + Vue Router
- ECharts + vue-echarts
- Axios
- jsPDF + html2canvas (PDF 导出)

### 后端
- Express.js
- MySQL + Sequelize
- JWT 认证

## 项目结构

```
market-analysis-platform/
├── src/                    # 前端源码
│   ├── components/         # Vue 组件
│   ├── views/             # 页面视图
│   ├── router/            # 路由配置
│   ├── services/          # API 服务
│   └── assets/            # 静态资源
├── backend/               # 后端源码
│   ├── routes/            # API 路由
│   ├── models/            # 数据模型
│   ├── services/          # 业务逻辑
│   ├── controllers/       # 控制器
│   └── data-collection/   # 数据采集脚本
└── public/                # 公共资源
```

## 快速开始

### 环境要求
- Node.js >= 16.x
- MySQL >= 5.7
- npm >= 8.x

### 安装步骤

1. **克隆项目**
```bash
git clone https://github.com/your-username/market-analysis-platform.git
cd market-analysis-platform
```

2. **安装前端依赖**
```bash
npm install
```

3. **安装后端依赖**
```bash
cd backend
npm install
```

4. **配置数据库**

创建 MySQL 数据库：
```sql
CREATE DATABASE snack_market_analysis;
```

配置环境变量（在 `backend/` 目录创建 `.env` 文件）：
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=snack_market_analysis
JWT_SECRET=your_jwt_secret
```

5. **初始化数据库**
```bash
cd backend
# 运行数据库初始化脚本
node scripts/initDatabase.js
```

6. **启动后端服务**
```bash
cd backend
npm start
# 后端运行在 http://localhost:3000
```

7. **启动前端服务**
```bash
# 在项目根目录
npm run serve
# 前端运行在 http://localhost:8080
```

8. **访问应用**

打开浏览器访问 `http://localhost:8080`

## 生产部署

### 前端构建
```bash
npm run build
```
将 `dist/` 目录部署到静态服务器或 CDN。

### 后端部署
推荐使用 PM2 管理进程：
```bash
npm install -g pm2
cd backend
pm2 start app.js --name market-api
```

### 部署到云服务
- **前端**: Vercel / Netlify / 阿里云 OSS
- **后端**: Railway / Render / 阿里云 ECS
- **数据库**: 云数据库 MySQL

## API 文档

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/users/login` | POST | 用户登录 |
| `/api/users/register` | POST | 用户注册 |
| `/api/data/snacks` | GET | 获取零食列表 |
| `/api/data/analysis` | GET | 获取分析数据 |
| `/api/ai/analyze` | POST | AI 智能分析 |

## 数据采集

项目包含数据采集脚本，可从电商平台获取商品数据：

```bash
cd backend/data-collection
python snack.py
```

## 开发指南

### 代码规范
```bash
npm run lint
```

### 目录规范
- 组件放在 `src/components/`
- 页面放在 `src/views/`
- API 调用放在 `src/services/`
- 后端路由放在 `backend/routes/`

## 常见问题

**Q: 数据初始化失败？**
A: 检查 MySQL 服务是否启动，`.env` 配置是否正确。

**Q: PDF 导出中文乱码？**
A: 已使用 html2canvas 截图方式解决，确保浏览器支持 Canvas。

**Q: 登录后无数据？**
A: 检查后端服务是否正常运行，数据库是否有数据。

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 联系方式

如有问题或建议，欢迎提交 Issue 或 Pull Request。

---

**注意**: 本项目仅供学习交流，请勿用于商业用途。数据来源于公开电商平台，仅供研究分析使用。
