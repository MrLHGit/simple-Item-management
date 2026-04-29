# 简单记物 H5

简约优雅的个人物品管理工具 Web 版。 纯AI开发,验证测试AI自动化开发的新手玩具

## 快速启动

### 开发模式

```bash
# 启动后端
cd backend
npm install
npm run dev    # http://localhost:3000

# 新开终端，启动前端
cd frontend
npm install
npm run dev    # http://localhost:5173 (Vite 默认端口)
```

### Docker 部署

```bash
docker-compose up -d
```

- 前端：http://localhost:8080
- 后端 API：http://localhost:3000

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vant 4 + Pinia + Vue Router |
| 后端 | Node.js + Express + SQLite |
| 认证 | JWT + bcryptjs |
| 部署 | Docker Compose |

## 功能

- ✅ 用户注册/登录（JWT 认证）
- ✅ 物品 CRUD（增删改查）
- ✅ 物品列表（列表/网格视图切换）
- ✅ 物品搜索与筛选（分类、状态、关键词）
- ✅ 物品状态流转（在用↔闲置→已售/已丢弃）
- ✅ 日均价自动计算
- ✅ 心愿清单 + 心愿转物品
- ✅ 数据统计（概览、分类分布）
- ✅ 数据导入/导出（JSON）
- ✅ iOS 风格 UI + 暗色模式
- ✅ Docker 一键部署
