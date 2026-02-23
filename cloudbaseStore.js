import cloudbase from '@cloudbase/node-sdk';
import dotenv from 'dotenv';

dotenv.config();

// CloudBase 配置
const envId = process.env.CLOUDBASE_ENV_ID || process.env.TCB_ENV_ID || '';

// CloudBase 初始化
// Lighthouse 等外部环境需要使用密钥认证
const app = cloudbase.init({
    env: envId,
    secretId: process.env.TCB_SECRET_ID || '',
    secretKey: process.env.TCB_SECRET_KEY || ''
});

const db = app.database();

// 数据集合名称
const COLLECTIONS = {
    commissions: 'commissions',
    users: 'users',
    comments: 'comments',
    ratings: 'ratings',
    announcements: 'announcements',
    settings: 'settings'
};

// 默认设置
const DEFAULT_SETTINGS = {
    bannerImage: '',
    bannerTitle: '',
    navbarColor: '#6366f1',
    navbarFontSize: '1rem'
};

/**
 * 从 CloudBase 加载数据
 */
export async function loadData() {
    try {
        console.log('📊 正在从 CloudBase 加载数据...');

        const [commissions, users, comments, ratings, announcements, settingsResult] = await Promise.all([
            db.collection(COLLECTIONS.commissions).get(),
            db.collection(COLLECTIONS.users).get(),
            db.collection(COLLECTIONS.comments).get(),
            db.collection(COLLECTIONS.ratings).get(),
            db.collection(COLLECTIONS.announcements).get(),
            db.collection(COLLECTIONS.settings).doc('settings').get()
        ]);

        const data = {
            commissions: commissions.data || [],
            users: users.data || [],
            comments: comments.data || [],
            ratings: ratings.data || [],
            announcements: announcements.data || [],
            settings: settingsResult.data[0] || DEFAULT_SETTINGS
        };

        console.log('✓ 数据已从 CloudBase 加载');
        console.log(`  - 委托: ${data.commissions.length} 条`);
        console.log(`  - 用户: ${data.users.length} 条`);
        console.log(`  - 评论: ${data.comments.length} 条`);
        console.log(`  - 评分: ${data.ratings.length} 条`);
        console.log(`  - 公告: ${data.announcements.length} 条`);

        return data;
    } catch (error) {
        console.error('⚠ 从 CloudBase 加载数据失败:', error.message);

        // 如果是环境未配置，提示用户
        if (error.message.includes('env') || error.message.includes('ENV')) {
            console.error('❌ 请配置环境变量 CLOUDBASE_ENV_ID');
        }

        // 返回空数据结构
        return {
            commissions: [],
            users: [],
            comments: [],
            ratings: [],
            announcements: [],
            settings: DEFAULT_SETTINGS
        };
    }
}

/**
 * 保存数据到 CloudBase（逐条保存，用于数据迁移）
 */
export async function saveDataToCloudBase(collectionName, data) {
    try {
        console.log(`📤 正在保存数据到 ${collectionName}...`);

        const collection = db.collection(collectionName);
        let successCount = 0;
        let errorCount = 0;

        for (const item of data) {
            try {
                // 创建不包含 _id 的数据对象
                const { _id, ...dataWithoutId } = item;

                if (item._id && collectionName === 'settings') {
                    // settings 集合使用 doc() 指定 _id，但不设置 _id 字段
                    await collection.doc(item._id).set(dataWithoutId);
                } else if (item._id) {
                    // 对于其他集合，先尝试新增（让 CloudBase 自动生成新ID）
                    await collection.add(dataWithoutId);
                } else {
                    // 没有 _id，直接新增
                    await collection.add(dataWithoutId);
                }
                successCount++;
            } catch (err) {
                console.error(`保存失败:`, err.message);
                errorCount++;
            }
        }

        console.log(`✓ ${collectionName} 保存完成: ${successCount} 条成功, ${errorCount} 条失败`);
        return errorCount === 0;
    } catch (error) {
        console.error(`⚠ 保存 ${collectionName} 失败:`, error.message);
        return false;
    }
}

/**
 * 保存设置
 */
export async function saveSettings(settings) {
    try {
        // 移除 _id 字段，使用 doc() 指定文档ID
        const { _id, ...settingsWithoutId } = settings;
        await db.collection(COLLECTIONS.settings).doc('settings').set(settingsWithoutId);
        console.log('✓ 设置已保存到 CloudBase');
        return true;
    } catch (error) {
        console.error('⚠ 保存设置失败:', error.message);
        return false;
    }
}

/**
 * 添加文档
 */
export async function addDocument(collectionName, document) {
    try {
        const result = await db.collection(collectionName).add(document);
        console.log(`✓ 文档已添加到 ${collectionName}, ID: ${result.id}`);
        return result;
    } catch (error) {
        console.error(`⚠ 添加文档到 ${collectionName} 失败:`, error.message);
        throw error;
    }
}

/**
 * 更新文档
 */
export async function updateDocument(collectionName, docId, updates) {
    try {
        await db.collection(collectionName).doc(docId).update(updates);
        console.log(`✓ 文档 ${docId} 已更新`);
        return true;
    } catch (error) {
        console.error(`⚠ 更新文档 ${docId} 失败:`, error.message);
        throw error;
    }
}

/**
 * 删除文档
 */
export async function deleteDocument(collectionName, docId) {
    try {
        await db.collection(collectionName).doc(docId).remove();
        console.log(`✓ 文档 ${docId} 已删除`);
        return true;
    } catch (error) {
        console.error(`⚠ 删除文档 ${docId} 失败:`, error.message);
        throw error;
    }
}

/**
 * 查询文档
 */
export async function queryDocuments(collectionName, query = {}) {
    try {
        let dbQuery = db.collection(collectionName);

        if (query.where) {
            dbQuery = dbQuery.where(query.where);
        }

        if (query.orderBy) {
            dbQuery = dbQuery.orderBy(query.orderBy.field, query.orderBy.direction);
        }

        if (query.limit) {
            dbQuery = dbQuery.limit(query.limit);
        }

        const result = await dbQuery.get();
        return result.data || [];
    } catch (error) {
        console.error(`⚠ 查询 ${collectionName} 失败:`, error.message);
        throw error;
    }
}

/**
 * 获取单个文档
 */
export async function getDocument(collectionName, docId) {
    try {
        const result = await db.collection(collectionName).doc(docId).get();
        return result.data[0] || null;
    } catch (error) {
        console.error(`⚠ 获取文档 ${docId} 失败:`, error.message);
        throw error;
    }
}

/**
 * 检查 CloudBase 连接
 */
export async function checkConnection() {
    try {
        const result = await db.collection('_test').limit(1).get();
        console.log('✓ CloudBase 连接成功');
        return true;
    } catch (error) {
        if (error.code === 'DATABASE_COLLECTION_NOT_EXIST') {
            console.log('✓ CloudBase 连接成功（集合不存在是正常的）');
            return true;
        }
        console.error('❌ CloudBase 连接失败:', error.message);
        return false;
    }
}

/**
 * 导出 CloudBase 实例和数据库引用（供直接使用）
 */
export { app, db, COLLECTIONS };
