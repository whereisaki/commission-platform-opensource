# 部署教程

本教程指导你将委托平台部署到生产环境。

## 🎯 部署平台选择

| 平台 | 推荐度 | 免费额度 | 部署难度 | 特点 |
|------|--------|---------|---------|------|
| **CloudBase** | ⭐⭐⭐⭐⭐ | 按量付费 | 中等 | 腾讯云，国内访问快 |
| **Vercel** | ⭐⭐⭐⭐⭐ | 免费额度大 | 简单 | 部署最快，全球CDN |
| **Railway** | ⭐⭐⭐⭐ | $5/月起 | 简单 | 功能丰富，适合全栈 |
| **Render** | ⭐⭐⭐⭐ | 免费额度 | 简单 | 稳定可靠 |

---

## 📦 部署前准备

### 1. 准备源码

```bash
git clone https://github.com/yourusername/commission-platform.git
cd commission-platform
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.production`：

```bash
cp .env.example .env.production
```

编辑 `.env.production`，填写生产环境配置：

```env
NODE_ENV=production
PORT=3000

# CloudBase 配置
TENCENT_CLOUD_SECRET_ID=生产环境SecretId
TENCENT_CLOUD_SECRET_KEY=生产环境SecretKey
TENCENT_CLOUD_ENV_ID=生产环境环境ID

# 邮件配置（如果需要）
SMTP_HOST=smtp.qq.com
SMTP_PORT=587
SMTP_USER=生产邮箱
SMTP_PASS=生产邮箱授权码

# 安全配置
JWT_SECRET=生产环境随机密钥
ADMIN_PASSWORD=生产环境管理员密码
```

---

## 🚀 CloudBase 部署（推荐国内使用）

### 步骤 1: 创建 CloudBase 环境

1. 登录 [CloudBase 控制台](https://tcb.cloud.tencent.com/)
2. 点击「新建环境」
3. 选择「按量付费」或「免费套餐」
4. 填写环境名称，创建完成

### 步骤 2: 配置环境变量

在控制台进入：
「环境」→「环境变量」→「添加变量」

添加以下变量：
```
TENCENT_CLOUD_SECRET_ID = your-secret-id
TENCENT_CLOUD_SECRET_KEY = your-secret-key
TENCENT_CLOUD_ENV_ID = your-env-id
JWT_SECRET = your-jwt-secret
ADMIN_PASSWORD = your-admin-password
```

### 步骤 3: 部署云函数（后端）

#### 使用 CLI 部署

```bash
# 安装 CloudBase CLI
npm install -g @cloudbase/cli

# 登录
tcb login

# 部署
tcb functions:deploy
```

#### 手动部署

1. 进入「云函数」→「新建云函数」
2. 上传 `server.js` 及依赖
3. 配置运行时（Node.js 18+）

### 步骤 4: 部署静态托管（前端）

```bash
# 构建前端（如果需要）
# 本项目无需构建，直接上传

# 部署静态文件
tcb hosting:deploy ./public
```

### 步骤 5: 配置域名（可选）

1. 进入「静态网站托管」
2. 点击「添加域名」
3. 填写你的域名，按提示配置 DNS

### 步骤 6: 配置安全规则

进入「数据库」→「安全规则」，设置合适的权限：

```json
{
  "read": "auth != null",
  "write": "auth != null"
}
```

### 验证部署

- 前端访问：CloudBase 提供的默认域名
- 后端 API：云函数访问地址
- 查看日志：「云开发」→「云函数」→「日志」

---

## 🌐 Vercel 部署（推荐国际使用）

### 步骤 1: 准备代码

1. 将代码推送到 GitHub
2. 确保根目录包含 `package.json` 和 `.env.production`

### 步骤 2: 导入到 Vercel

1. 访问 [vercel.com](https://vercel.com)
2. 点击「Add New」→「Project」
3. 导入 GitHub 仓库
4. 配置环境变量（从 `.env.production` 复制）

### 步骤 3: 部署

点击「Deploy」，等待完成即可。

### 步骤 4: 配置自定义域名（可选）

在项目设置中添加自定义域名。

---

## 🚂 Railway 部署

### 步骤 1: 新建项目

1. 访问 [railway.app](https://railway.app)
2. 点击「New Project」→「Deploy from GitHub repo」
3. 导入你的仓库

### 步骤 2: 配置环境变量

在项目设置中添加环境变量。

### 步骤 3: 部署

Railway 会自动检测 Node.js 项目并部署。

---

## 🔒 生产环境安全配置

### 1. 修改默认密码

```env
ADMIN_PASSWORD=复杂的强密码
```

### 2. 使用强 JWT 密钥

```bash
# 生成随机密钥
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. 启用 HTTPS

- CloudBase: 默认支持 HTTPS
- Vercel: 自动提供 HTTPS 证书
- Railway: 自动提供 HTTPS 证书

### 4. 配置 CORS

如果需要跨域访问，在 `server.js` 中配置：

```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

---

## 📊 监控与日志

### CloudBase

- 日志：云开发 → 云函数 → 日志
- 监控：云开发 → 统计分析

### Vercel

- 日志：项目 → Logs
- 监控：项目 → Analytics

---

## 🔄 更新部署

### CloudBase

```bash
# 更新云函数
tcb functions:deploy

# 更新静态托管
tcb hosting:deploy ./public
```

### Vercel

推送代码到 GitHub，Vercel 自动触发部署。

---

## ❓ 常见问题

### 1. 部署后无法访问数据库

**解决**: 检查 CloudBase 安全规则，确保允许访问。

### 2. 邮件发送失败

**解决**: 检查 SMTP 配置和授权码是否正确。

### 3. 环境变量未生效

**解决**: 部署后重启服务，确保环境变量已加载。

### 4. 静态资源 404

**解决**: 检查静态托管路径配置，确保文件正确上传。

---

## 📞 获取帮助

- CloudBase 文档: https://docs.cloudbase.net/
- Vercel 文档: https://vercel.com/docs
- 提交 Issue: https://github.com/yourusername/commission-platform/issues
