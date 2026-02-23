# Changelog

All notable changes to the Commission Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned Features
- [ ] 委托修改/删除功能
- [ ] 文件上传支持
- [ ] 实时消息通知
- [ ] 委托分类系统
- [ ] 高级搜索功能
- [ ] 用户消息中心
- [ ] 多语言支持

## [1.0.0] - 2025-02-23

### Added
- 🎉 首次发布
- ✅ 用户注册/登录功能
- ✅ 委托发布功能
- ✅ 委托状态管理（待处理/已接受/已完成）
- ✅ 评论系统（支持回复）
- ✅ 评分系统（1-5星）
- ✅ 公告管理
- ✅ 自定义主题（导航栏颜色、字体大小）
- ✅ Banner 系统管理
- ✅ 邮件通知功能
- ✅ CloudBase NoSQL 数据库集成
- ✅ JWT 用户认证
- ✅ 响应式设计
- ✅ 管理员后台

### Technical Details
- Frontend: Vanilla JavaScript + HTML5 + CSS3
- Backend: Node.js + Express
- Database: CloudBase NoSQL
- Authentication: JWT + bcrypt
- Email: Nodemailer (SMTP)

### Documentation
- ✅ README.md
- ✅ QUICK_START.md
- ✅ docs/USER_GUIDE.md
- ✅ docs/DEPLOYMENT.md
- ✅ .env.example
- ✅ LICENSE (MIT)

### Deployment Support
- ✅ CloudBase
- ✅ Vercel
- ✅ Railway
- ✅ Render
- ✅ Docker

## [0.9.0-beta] - 2025-02-20

### Added
- Beta 版本发布
- 基础委托功能
- 本地文件存储
- 简单的评论功能

### Known Issues
- 数据持久性未解决
- 部署文档不完善

---

## 版本说明

### 版本号规则

遵循语义化版本 (Semantic Versioning)：

- **主版本号 (MAJOR)**: 不兼容的 API 修改
- **次版本号 (MINOR)**: 向下兼容的功能新增
- **修订号 (PATCH)**: 向下兼容的问题修正

示例：`1.2.3`
- 1: 主版本
- 2: 次版本
- 3: 修订号

### 更新类型

- **Added**: 新增功能
- **Changed**: 功能变更
- **Deprecated**: 即将废弃的功能
- **Removed**: 已移除的功能
- **Fixed**: 问题修复
- **Security**: 安全相关的修复
