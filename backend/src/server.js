require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`简单记物后端服务启动: http://localhost:${PORT}`);
});
