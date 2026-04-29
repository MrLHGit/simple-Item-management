const express = require('express');
const cors = require('cors');
const { authMiddleware } = require('./infrastructure/auth/jwt');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 公开路由
app.use('/api/auth', require('./adapter/routes/authRoutes'));

// 需认证路由
app.use('/api/items', authMiddleware, require('./adapter/routes/itemRoutes'));
app.use('/api/wishes', authMiddleware, require('./adapter/routes/wishRoutes'));
app.use('/api/stats', authMiddleware, require('./adapter/routes/statsRoutes'));
app.use('/api/data', authMiddleware, require('./adapter/routes/dataRoutes'));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

module.exports = app;
