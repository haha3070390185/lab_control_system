const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const db = require('./models');
db.sequelize.sync({ force: false }).then(() => {
  console.log('数据库连接成功');
}).catch(err => {
  console.error('数据库连接失败:', err.message);
});

app.use('/api/equipment', require('./routes/equipmentRoutes'));
app.use('/api/borrow', require('./routes/borrowRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

app.get('/', (req, res) => {
  res.json({ message: '实验室器材登记管理系统API' });
});

app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});
