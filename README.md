# 委托平台 Commission Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

一个完整的 **在线委托发布与管理平台**，支持委托发布、状态追踪、公告管理等功能。

## ✨ 主要功能

- 📢 **公告管理** - 发布带图片的公告卡片
- ✏️ **委托发布** - 用户发布委托任务
- 📋 **委托追踪** - 查看委托状态（待处理→已接受→已完成）
- ⚙️ **管理后台** - 接受/完成委托、管理公告
- 🎨 **自定义主题** - 修改导航栏颜色和字体大小
- 🖼️ **Banner 系统** - 上传头部大图和标题

## 🚀 快速开始

### 本地运行

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/commission-platform.git
cd commission-platform

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入你的 CloudBase 配置

# 4. 启动服务器
npm start

# 5. 打开浏览器访问
http://localhost:3000
```

## 📦 项目结构

```
commission-platform/
├── public/                 # 前端文件
│   ├── index.html         # 主页面
│   ├── app.js             # 前端逻辑
│   └── styles.css         # 样式文件
├── docs/                  # 文档目录
├── server.js              # 后端服务器
├── cloudbaseStore.js      # CloudBase 数据库封装
├── Dockerfile             # Docker 配置
├── vercel.json            # Vercel 部署配置
└── package.json           # 项目配置
```

## 🔧 技术栈

- **前端**: Vanilla JavaScript + HTML5 + CSS3
- **后端**: Node.js + Express
- **数据库**: CloudBase NoSQL
- **部署**: CloudBase / Vercel / Railway

## 📚 文档

- [快速开始指南](./QUICK_START.md)
- [用户使用手册](./docs/USER_GUIDE.md)
- [部署教程](./docs/DEPLOYMENT.md)
- [API 文档](./docs/API.md)

## 🔐 环境配置

### 必需配置

在 `.env` 文件中配置 CloudBase：

```env
TENCENT_CLOUD_SECRET_ID=your-secret-id
TENCENT_CLOUD_SECRET_KEY=your-secret-key
TENCENT_CLOUD_ENV_ID=your-env-id
```

### 可选配置

邮件通知功能（SMTP）：

```env
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your-email@qq.com
SMTP_PASS=your-authorization-code
```

## 🌐 部署

### CloudBase 部署（推荐）

1. 登录 [CloudBase 控制台](https://tcb.cloud.tencent.com/)
2. 创建云开发环境
3. 配置环境变量
4. 部署云函数和静态托管

详见 [CloudBase 部署教程](./docs/CLOUDBASE_DEPLOYMENT_GUIDE.md)

### 其他平台

- [Vercel 部署](./docs/VERCEL_DEPLOYMENT.md)
- [Railway 部署](./docs/RAILWAY_DEPLOYMENT.md)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License - 详见 [LICENSE](./LICENSE) 文件

## ⭐ Star History

如果这个项目对你有帮助，请给它一个 Star！

---

**有问题？** 查看 [文档](./docs/) 或提交 [Issue](https://github.com/yourusername/commission-platform/issues)
