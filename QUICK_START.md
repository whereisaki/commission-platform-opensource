# 快速开始指南

5 分钟上手委托平台！

## 🎯 适用场景

- 个人委托发布
- 小团队任务管理
- 接单平台演示
- 学习 Express + CloudBase

## 📋 前置要求

- Node.js 16+ 
- CloudBase 账号（免费注册：https://tcb.cloud.tencent.com/）

## 🚀 3 步快速部署

### 步骤 1: 克隆并安装

```bash
git clone https://github.com/yourusername/commission-platform.git
cd commission-platform
npm install
```

### 步骤 2: 配置 CloudBase

1. 登录 [CloudBase 控制台](https://tcb.cloud.tencent.com/)
2. 创建新环境（免费）
3. 进入「环境设置」→「环境变量」
4. 复制以下配置到 `.env` 文件：

```env
TENCENT_CLOUD_SECRET_ID=你的SecretId
TENCENT_CLOUD_SECRET_KEY=你的SecretKey
TENCENT_CLOUD_ENV_ID=你的环境ID
```

### 步骤 3: 启动项目

```bash
npm start
```

访问 http://localhost:3000 即可！

## 🎨 自定义配置

### 修改管理员密码

在 `.env` 中设置：

```env
ADMIN_PASSWORD=your-new-password
```

### 配置邮件通知

在 `.env` 中添加：

```env
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=your-email@qq.com
SMTP_PASS=your-authorization-code
```

## 📱 首次使用

1. **发布委托**: 点击「发布委托」填写信息
2. **查看状态**: 在「委托管理」查看处理进度
3. **管理后台**: 使用管理员密码登录管理

## ❓ 常见问题

**Q: CloudBase 环境在哪里创建？**

A: https://tcb.cloud.tencent.com/ 点击「新建环境」

**Q: 本地运行需要数据库吗？**

A: 是的，需要配置 CloudBase，项目使用 CloudBase NoSQL 数据库

**Q: 如何修改导航栏样式？**

A: 管理后台 → 导航栏设置

## 📚 更多文档

- [完整使用手册](./docs/USER_GUIDE.md)
- [部署教程](./docs/DEPLOYMENT.md)
- [API 文档](./docs/API.md)

---

需要帮助？提交 Issue: https://github.com/yourusername/commission-platform/issues
