import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { loadData as loadFromFile, saveData as saveToFile } from './dataStore.js';
import { loadData as loadFromCloudBase, db, COLLECTIONS, addDocument, updateDocument, deleteDocument, saveSettings } from './cloudbaseStore.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

// 管理员密码配置（可通过环境变量修改）
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'qiudi060226';

// JWT密钥
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 数据存储模式：file=本地文件, cloudbase=CloudBase 数据库
const STORAGE_MODE = process.env.STORAGE_MODE || process.env.DATA_STORAGE_MODE || 'cloudbase';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// 根据配置选择数据存储方式
let memoryDB;
if (STORAGE_MODE === 'cloudbase') {
    // 从 CloudBase 加载数据（异步）
    console.log('📊 正在从 CloudBase 加载数据...');
    loadFromCloudBase().then(data => {
        memoryDB = data;
        console.log('✓ CloudBase 数据加载完成');
    }).catch(err => {
        console.error('⚠ CloudBase 数据加载失败，使用本地文件:', err.message);
        memoryDB = loadFromFile();
    });
} else {
    // 从本地文件加载数据
    memoryDB = loadFromFile();
}

// 生成 ID
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// 保存数据（支持双模式）
function saveData(data) {
    if (STORAGE_MODE === 'file') {
        saveToFile(data);
    }
    // CloudBase 模式下，数据会直接保存到数据库，不需要调用此函数
}

// 中间件
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static('public'));

// JWT认证中间件
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: '需要登录' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'token无效或已过期' });
        }
        req.user = user;
        next();
    });
}

// 检查是否为管理员
function isAdmin(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: '需要登录' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
        return res.status(403).json({ error: '权限不足' });
    }

    req.user = decoded;
    next();
}

// ==================== 用户认证 API ====================

// 用户注册
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // 验证输入
        if (!username || !email || !password) {
            return res.status(400).json({ error: '请填写所有必填项' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: '密码至少6位' });
        }

        // 检查邮箱是否已注册
        const existingUser = memoryDB.users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({ error: '该邮箱已被注册' });
        }

        // 检查用户名是否已存在
        const existingUsername = memoryDB.users.find(u => u.username === username);
        if (existingUsername) {
            return res.status(400).json({ error: '该用户名已被使用' });
        }

        // 加密密码
        const hashedPassword = await bcrypt.hash(password, 10);

        // 创建用户
        const user = {
            username,
            email,
            password: hashedPassword,
            avatar: '',
            role: 'user',
            createdAt: new Date(),
            lastLogin: null
        };

        if (STORAGE_MODE === 'cloudbase') {
            const result = await addDocument(COLLECTIONS.users, user);
            user._id = result.id;
        } else {
            user._id = generateId();
        }
        memoryDB.users.push(user);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }

        // 生成token
        const token = jwt.sign(
            { userId: user._id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                role: user.role
            }
        });
    } catch (error) {
        console.error('注册失败:', error);
        res.status(500).json({ error: '注册失败,请稍后重试' });
    }
});

// 用户登录
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 验证输入
        if (!email || !password) {
            return res.status(400).json({ error: '请填写邮箱和密码' });
        }

        // 查找用户
        const user = memoryDB.users.find(u => u.email === email);
        if (!user) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 验证密码
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: '邮箱或密码错误' });
        }

        // 更新最后登录时间
        user.lastLogin = new Date();
        try {
            if (STORAGE_MODE === 'cloudbase') {
                await updateDocument(COLLECTIONS.users, user._id, {
                    lastLogin: new Date()
                });
            } else {
                saveData(memoryDB);
            }
        } catch (error) {
            console.error('更新登录时间失败:', error);
        }

        // 生成token
        const token = jwt.sign(
            { userId: user._id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                role: user.role
            }
        });
    } catch (error) {
        console.error('登录失败:', error);
        res.status(500).json({ error: '登录失败,请稍后重试' });
    }
});

// 获取当前用户信息
app.get('/api/auth/me', authenticateToken, (req, res) => {
    const user = memoryDB.users.find(u => u._id === req.user.userId);
    if (!user) {
        return res.status(404).json({ error: '用户不存在' });
    }

    res.json({
        success: true,
        user: {
            _id: user._id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            role: user.role,
            createdAt: user.createdAt
        }
    });
});

// 更新用户信息
app.put('/api/users/:id', authenticateToken, async (req, res) => {
    const { username, avatar } = req.body;
    const userId = req.params.id;

    // 检查权限
    if (req.user.userId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: '权限不足' });
    }

    const user = memoryDB.users.find(u => u._id === userId);
    if (!user) {
        return res.status(404).json({ error: '用户不存在' });
    }

    // 更新用户信息
    const updates = {};
    if (username && username !== user.username) {
        // 检查用户名是否被使用
        const existing = memoryDB.users.find(u => u.username === username && u._id !== userId);
        if (existing) {
            return res.status(400).json({ error: '该用户名已被使用' });
        }
        user.username = username;
        updates.username = username;
    }

    if (avatar !== undefined) {
        user.avatar = avatar;
        updates.avatar = avatar;
    }

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await updateDocument(COLLECTIONS.users, userId, updates);
        } else {
            saveData(memoryDB);
        }
        res.json({
            success: true,
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                avatar: user.avatar,
                role: user.role
            }
        });
    } catch (error) {
        console.error('更新用户信息失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// 获取我的委托列表
app.get('/api/users/:userId/commissions', authenticateToken, (req, res) => {
    const { userId } = req.params;

    // 检查权限
    if (req.user.userId !== userId) {
        return res.status(403).json({ error: '权限不足' });
    }

    const myCommissions = memoryDB.commissions.filter(c => c.userId === userId);
    const sorted = myCommissions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
        success: true,
        commissions: sorted
    });
});

// ==================== 公告管理 API ====================

// 获取所有公告
app.get('/api/announcements', (req, res) => {
    const sorted = [...memoryDB.announcements].sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
    );
    res.json(sorted);
});

// 创建公告（管理员）
app.post('/api/announcements', async (req, res) => {
    const { title, content, image, adminToken } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    if (!title || !content) {
        return res.status(400).json({ error: '缺少必填项' });
    }

    const announcement = {
        title,
        content,
        image: image || '',
        createdAt: new Date(),
        updatedAt: new Date()
    };

    try {
        if (STORAGE_MODE === 'cloudbase') {
            const result = await addDocument(COLLECTIONS.announcements, announcement);
            announcement._id = result.id;
        } else {
            announcement._id = generateId();
        }
        memoryDB.announcements.push(announcement);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }
        res.json({ success: true, id: announcement._id });
    } catch (error) {
        console.error('创建公告失败:', error);
        res.status(500).json({ error: '保存失败' });
    }
});

// 删除公告
app.delete('/api/announcements/:id', async (req, res) => {
    const { adminToken } = req.body;
    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await deleteDocument(COLLECTIONS.announcements, req.params.id);
        }
        memoryDB.announcements = memoryDB.announcements.filter(a => a._id !== req.params.id);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('删除公告失败:', error);
        res.status(500).json({ error: '删除失败' });
    }
});

// ==================== Banner & 导航栏设置 API ====================

// 获取所有设置
app.get('/api/settings', (req, res) => {
    res.json(memoryDB.settings);
});

// 更新 Banner 图片
app.post('/api/settings/banner', async (req, res) => {
    const { bannerImage, adminToken } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    memoryDB.settings.bannerImage = bannerImage || '';
    try {
        if (STORAGE_MODE === 'cloudbase') {
            await saveSettings(memoryDB.settings);
        } else {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('更新设置失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// 更新 Banner 标题
app.post('/api/settings/banner-title', async (req, res) => {
    const { bannerTitle, adminToken } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    memoryDB.settings.bannerTitle = bannerTitle || '';
    try {
        if (STORAGE_MODE === 'cloudbase') {
            await saveSettings(memoryDB.settings);
        } else {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('更新设置失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// 更新导航栏样式
app.post('/api/settings/navbar', async (req, res) => {
    const { navbarColor, navbarFontSize, adminToken } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    if (navbarColor) memoryDB.settings.navbarColor = navbarColor;
    if (navbarFontSize) memoryDB.settings.navbarFontSize = navbarFontSize;
    try {
        if (STORAGE_MODE === 'cloudbase') {
            await saveSettings(memoryDB.settings);
        } else {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('更新设置失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// ==================== 委托管理 API ====================

// 获取所有委托
app.get('/api/commissions', (req, res) => {
    const { status } = req.query;
    const query = status ? memoryDB.commissions.filter(c => c.status === status) : memoryDB.commissions;

    // 关联评论和评分数据
    const commissionsWithRelations = query.map(commission => {
        const commissionRatings = memoryDB.ratings.filter(r => r.commissionId === commission._id);
        const commissionComments = memoryDB.comments.filter(c => c.commissionId === commission._id);

        return {
            ...commission,
            ratings: commissionRatings,
            comments: commissionComments
        };
    });

    const sorted = commissionsWithRelations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sorted);
});

// 创建委托（用户发布）- 支持未登录和登录用户
app.post('/api/commissions', async (req, res) => {
    const { title, description, cn, socialId } = req.body;

    // 尝试获取用户token
    const authHeader = req.headers['authorization'];
    let userId = null;

    if (authHeader) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.userId;
        } catch (err) {
            // token无效,继续作为未登录用户处理
        }
    }

    if (!title || !description || !cn || !socialId) {
        return res.status(400).json({ error: '缺少必填项' });
    }

    const commission = {
        title,
        description,
        cn,
        socialId,
        userId,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
        acceptedBy: null,
        completedAt: null,
        completionLink: null
    };

    try {
        if (STORAGE_MODE === 'cloudbase') {
            // CloudBase 模式：直接保存到数据库
            const result = await addDocument(COLLECTIONS.commissions, commission);
            commission._id = result.id;
            // 同时更新内存缓存
            memoryDB.commissions.push(commission);
            res.json({ success: true, id: result.id });
        } else {
            // 文件模式：保存到内存和文件
            commission._id = generateId();
            memoryDB.commissions.push(commission);
            saveData(memoryDB);
            res.json({ success: true, id: commission._id });
        }
    } catch (error) {
        console.error('创建委托失败:', error);
        res.status(500).json({ error: '保存失败' });
    }
});

// 管理员接受委托
app.put('/api/commissions/:id/accept', async (req, res) => {
    const { adminToken, adminName } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    const commission = memoryDB.commissions.find(c => c._id === req.params.id);
    if (!commission) {
        return res.status(404).json({ error: '委托不存在' });
    }

    commission.status = 'accepted';
    commission.acceptedBy = adminName;
    commission.updatedAt = new Date();

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await updateDocument(COLLECTIONS.commissions, req.params.id, {
                status: 'accepted',
                acceptedBy: adminName,
                updatedAt: new Date()
            });
        } else {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('接受委托失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// 标记委托为完成
app.put('/api/commissions/:id/complete', async (req, res) => {
    const { adminToken, completionLink } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    const commission = memoryDB.commissions.find(c => c._id === req.params.id);
    if (!commission) {
        return res.status(404).json({ error: '委托不存在' });
    }

    commission.status = 'completed';
    commission.completedAt = new Date();
    commission.completionLink = completionLink || '';
    commission.updatedAt = new Date();

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await updateDocument(COLLECTIONS.commissions, req.params.id, {
                status: 'completed',
                completedAt: new Date(),
                completionLink: completionLink || '',
                updatedAt: new Date()
            });
        } else {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('完成委托失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// 删除委托
app.delete('/api/commissions/:id', async (req, res) => {
    const { adminToken } = req.body;

    if (adminToken !== 'admin123') {
        return res.status(401).json({ error: '权限不足' });
    }

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await deleteDocument(COLLECTIONS.commissions, req.params.id);
        }
        memoryDB.commissions = memoryDB.commissions.filter(c => c._id !== req.params.id);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }
        res.json({ success: true });
    } catch (error) {
        console.error('删除委托失败:', error);
        res.status(500).json({ error: '删除失败' });
    }
});

// ==================== 评论 API ====================

// 获取委托的评论列表
app.get('/api/commissions/:id/comments', (req, res) => {
    const commission = memoryDB.commissions.find(c => c._id === req.params.id);
    if (!commission) {
        return res.status(404).json({ error: '委托不存在' });
    }

    const comments = memoryDB.comments.filter(c => c.commissionId === req.params.id);
    const sorted = comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
        success: true,
        comments: sorted
    });
});

// 创建评论
app.post('/api/comments', async (req, res) => {
    const { commissionId, content, parentId } = req.body;

    // 尝试获取用户token
    const authHeader = req.headers['authorization'];
    let userId = null;
    let username = '匿名用户';

    if (authHeader) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.userId;
            const user = memoryDB.users.find(u => u._id === userId);
            if (user) username = user.username;
        } catch (err) {
            // token无效,作为匿名用户处理
        }
    }

    if (!commissionId || !content) {
        return res.status(400).json({ error: '缺少必填项' });
    }

    const commission = memoryDB.commissions.find(c => c._id === commissionId);
    if (!commission) {
        return res.status(404).json({ error: '委托不存在' });
    }

    const comment = {
        commissionId,
        userId,
        username,
        content,
        parentId: parentId || null,
        likes: [],
        createdAt: new Date()
    };

    try {
        if (STORAGE_MODE === 'cloudbase') {
            const result = await addDocument(COLLECTIONS.comments, comment);
            comment._id = result.id;
        } else {
            comment._id = generateId();
        }
        memoryDB.comments.push(comment);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }
        res.json({
            success: true,
            comment: comment
        });
    } catch (error) {
        console.error('创建评论失败:', error);
        res.status(500).json({ error: '保存失败' });
    }
});

// 点赞评论
app.post('/api/comments/:id/like', async (req, res) => {
    const authHeader = req.headers['authorization'];
    let userId = null;

    if (authHeader) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.userId;
        } catch (err) {
            // 未登录用户不能点赞
            return res.status(401).json({ error: '需要登录才能点赞' });
        }
    }

    const comment = memoryDB.comments.find(c => c._id === req.params.id);
    if (!comment) {
        return res.status(404).json({ error: '评论不存在' });
    }

    // 切换点赞状态
    const likeIndex = comment.likes.indexOf(userId);
    if (likeIndex > -1) {
        comment.likes.splice(likeIndex, 1); // 取消点赞
    } else {
        comment.likes.push(userId); // 点赞
    }

    try {
        if (STORAGE_MODE === 'cloudbase') {
            await updateDocument(COLLECTIONS.comments, req.params.id, {
                likes: comment.likes
            });
        } else {
            saveData(memoryDB);
        }
        res.json({
            success: true,
            likes: comment.likes.length,
            liked: likeIndex === -1
        });
    } catch (error) {
        console.error('点赞失败:', error);
        res.status(500).json({ error: '更新失败' });
    }
});

// ==================== 评分 API ====================

// 获取委托的评分统计
app.get('/api/commissions/:id/ratings', (req, res) => {
    const commissionId = req.params.id;
    const ratings = memoryDB.ratings.filter(r => r.commissionId === commissionId);

    if (ratings.length === 0) {
        return res.json({
            success: true,
            averageScore: 0,
            totalRatings: 0,
            distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
        });
    }

    const averageScore = ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length;
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratings.forEach(r => {
        distribution[r.score]++;
    });

    res.json({
        success: true,
        averageScore: Math.round(averageScore * 10) / 10,
        totalRatings: ratings.length,
        distribution
    });
});

// 提交评分
app.post('/api/ratings', async (req, res) => {
    const authHeader = req.headers['authorization'];
    let userId = null;
    let username = '匿名用户';

    if (authHeader) {
        try {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, JWT_SECRET);
            userId = decoded.userId;
            const user = memoryDB.users.find(u => u._id === userId);
            if (user) username = user.username;
        } catch (err) {
            return res.status(401).json({ error: '需要登录才能评分' });
        }
    }

    const { commissionId, score, comment } = req.body;

    if (!commissionId || !score) {
        return res.status(400).json({ error: '缺少必填项' });
    }

    if (score < 1 || score > 5) {
        return res.status(400).json({ error: '评分必须在1-5之间' });
    }

    const commission = memoryDB.commissions.find(c => c._id === commissionId);
    if (!commission) {
        return res.status(404).json({ error: '委托不存在' });
    }

    // 检查是否已经评分
    const existingRating = memoryDB.ratings.find(r =>
        r.commissionId === commissionId && r.userId === userId
    );
    if (existingRating) {
        return res.status(400).json({ error: '你已经评过分了' });
    }

    const rating = {
        commissionId,
        userId,
        username,
        score,
        comment: comment || '',
        createdAt: new Date()
    };

    try {
        if (STORAGE_MODE === 'cloudbase') {
            const result = await addDocument(COLLECTIONS.ratings, rating);
            rating._id = result.id;
        } else {
            rating._id = generateId();
        }
        memoryDB.ratings.push(rating);
        if (STORAGE_MODE === 'file') {
            saveData(memoryDB);
        }
        res.json({
            success: true,
            rating
        });
    } catch (error) {
        console.error('提交评分失败:', error);
        res.status(500).json({ error: '保存失败' });
    }
});

// ==================== 统计 API ====================

// 获取统计数据
app.get('/api/stats', (req, res) => {
    const total = memoryDB.commissions.length;
    const pending = memoryDB.commissions.filter(c => c.status === 'pending').length;
    const accepted = memoryDB.commissions.filter(c => c.status === 'accepted').length;
    const completed = memoryDB.commissions.filter(c => c.status === 'completed').length;
    
    res.json({ total, pending, accepted, completed });
});

// 托管静态文件
app.use(express.static('public'));

// SPA 路由支持 (所有非 API 请求返回 index.html)
app.get('*', (req, res, next) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'public', 'index.html'));
    } else {
        next();
    }
});

// 健康检查
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// 启动服务器
app.listen(PORT, () => {
    console.log(`✓ 服务器运行在 http://localhost:${PORT}`);
    console.log(`✓ 使用 CloudBase 数据库（生产环境）`);
    console.log(`✓ 环境模式: ${process.env.NODE_ENV || 'development'}`);
});
