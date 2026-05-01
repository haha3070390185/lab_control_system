# 实验室器材登记管理系统

一个前后端分离的实验室器材登记管理系统，包含数据看板、器材借出登记和管理员管理功能。

## 功能特性

### 数据看板
- 实时展示器材状态统计（器材种类、可用数量、借出记录、逾期记录）
- 器材状态饼图统计
- 当前借出记录列表
- 逾期记录提醒
- 数据自动刷新（每分钟）

### 器材借出登记
- 无需登录即可登记借出信息
- 选择器材、填写借用人信息、预计归还时间
- 支持继续登记或返回看板

### 管理员管理
- 管理员登录认证
- 器材管理（增删改查）
- 借出记录管理（查看、编辑、标记归还）
- 用户管理（添加管理员、修改密码）

## 技术栈

### 后端
- Node.js + Express
- SQLite 数据库
- Sequelize ORM
- JWT 身份认证
- bcryptjs 密码加密

### 前端
- Vue 3 + Vite
- Vue Router 路由管理
- Pinia 状态管理
- Element Plus UI组件库
- ECharts 图表库
- Axios HTTP客户端
- Day.js 日期处理

## 项目结构

```
lab_control_system/
├── backend/                    # 后端项目
│   ├── config/                # 配置文件
│   │   └── database.js        # 数据库配置
│   ├── middleware/            # 中间件
│   │   └── auth.js            # JWT认证中间件
│   ├── models/                # 数据库模型
│   │   ├── index.js           # 模型入口
│   │   ├── equipment.js       # 器材模型
│   │   ├── borrowRecord.js    # 借出记录模型
│   │   └── admin.js           # 管理员模型
│   ├── routes/                # API路由
│   │   ├── authRoutes.js      # 认证路由
│   │   ├── equipmentRoutes.js # 器材路由
│   │   ├── borrowRoutes.js    # 借出记录路由
│   │   └── statsRoutes.js     # 统计路由
│   ├── scripts/               # 脚本文件
│   │   └── initAdmin.js       # 初始化管理员脚本
│   ├── .env                   # 环境变量
│   ├── package.json           # 后端依赖
│   └── server.js              # 服务器入口
├── frontend/                   # 前端项目
│   ├── src/
│   │   ├── api/               # API封装
│   │   │   └── index.js
│   │   ├── layouts/           # 布局组件
│   │   │   └── AdminLayout.vue
│   │   ├── router/            # 路由配置
│   │   │   └── index.js
│   │   ├── stores/            # 状态管理
│   │   │   └── user.js
│   │   ├── styles/            # 样式文件
│   │   │   └── index.scss
│   │   ├── views/             # 页面组件
│   │   │   ├── Dashboard.vue      # 数据看板
│   │   │   ├── BorrowForm.vue     # 借出登记
│   │   │   ├── Login.vue          # 登录页
│   │   │   └── admin/             # 管理员页面
│   │   │       ├── EquipmentManage.vue    # 器材管理
│   │   │       ├── BorrowRecordsManage.vue # 借出记录管理
│   │   │       └── UserManage.vue         # 用户管理
│   │   ├── App.vue
│   │   └── main.js
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- npm 或 yarn

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 初始化数据库

```bash
cd backend
# 第一次运行时会自动创建数据库
# 创建默认管理员账户
node scripts/initAdmin.js
```

### 启动项目

```bash
# 启动后端服务 (端口 3000)
cd backend
npm run dev

# 启动前端服务 (端口 5173)
cd frontend
npm run dev
```

### 访问系统

- 数据看板：http://localhost:5173/dashboard
- 借出登记：http://localhost:5173/borrow
- 管理员登录：http://localhost:5173/login

### 默认管理员账户
- 用户名：admin
- 密码：admin123

## API接口

### 认证接口
- `POST /api/auth/login` - 管理员登录
- `GET /api/auth/profile` - 获取当前用户信息
- `POST /api/auth/register` - 注册新管理员（需超级管理员）
- `PUT /api/auth/password` - 修改密码

### 器材接口
- `GET /api/equipment` - 获取器材列表
- `GET /api/equipment/:id` - 获取器材详情
- `POST /api/equipment` - 添加器材（需登录）
- `PUT /api/equipment/:id` - 更新器材（需登录）
- `DELETE /api/equipment/:id` - 删除器材（需登录）

### 借出记录接口
- `GET /api/borrow` - 获取借出记录列表
- `GET /api/borrow/:id` - 获取借出记录详情
- `POST /api/borrow` - 创建借出记录（无需登录）
- `PUT /api/borrow/:id` - 更新借出记录（需登录）
- `PUT /api/borrow/:id/return` - 标记归还（需登录）

### 统计接口
- `GET /api/stats/overview` - 获取概览统计
- `GET /api/stats/equipment-status` - 获取器材状态统计
- `GET /api/stats/borrow-trend` - 获取借出趋势
- `GET /api/stats/overdue` - 获取逾期记录
- `GET /api/stats/dashboard` - 获取看板数据

## 数据库模型

### Equipment (器材表)
- id: 主键
- name: 器材名称
- category: 分类
- totalQuantity: 总数量
- availableQuantity: 可用数量
- description: 描述
- status: 状态 (available/maintenance/unavailable)

### BorrowRecord (借出记录表)
- id: 主键
- equipmentId: 器材ID
- borrowerName: 借用人姓名
- borrowerId: 借用人学号/工号
- quantity: 借出数量
- borrowTime: 借出时间
- expectedReturnTime: 预计归还时间
- actualReturnTime: 实际归还时间
- status: 状态 (borrowed/returned/overdue)
- remarks: 备注

### Admin (管理员表)
- id: 主键
- username: 用户名
- password: 密码（加密）
- realName: 真实姓名
- role: 角色 (admin/super_admin)

## 开发说明

### 后端开发
```bash
cd backend
npm run dev  # 使用 nodemon 热重载
```

### 前端开发
```bash
cd frontend
npm run dev  # Vite 开发服务器
npm run build # 构建生产版本
```

### 代理配置
前端开发服务器已配置代理，将 `/api` 请求代理到 `http://localhost:3000`

## 注意事项

1. 首次运行时会自动创建 SQLite 数据库文件
2. 默认管理员密码请及时修改
3. 生产环境请修改 `.env` 中的 `JWT_SECRET`
4. 前端构建后可部署到静态文件服务器

## License

MIT
