// 全局状态
const state = {
    currentPage: 'announcements',
    announcements: [],
    commissions: [],
    stats: { total: 0, pending: 0, accepted: 0, completed: 0 },
    adminLoggedIn: false,
    adminPassword: '',
    user: null,
    token: null,
    loading: false,
    message: '',
    commissionFilter: 'all',
    announcementForm: { title: '', content: '', image: '' },
    commissionForm: { title: '', description: '', cn: '', socialId: '' },
    userEditForm: { username: '', avatar: '' },
    commentForm: { content: '', parentId: null },
    myCommissions: [],
    ratingForm: { commissionId: null, score: 5, comment: '' },
    imagePreview: '',
    bannerImage: '',
    bannerTitle: '',
    bannerImagePreview: '',
    navbarColor: '#6366f1',
    navbarFontSize: '1rem',
    selectedCompletionCommissionId: null,
    completionLink: '',
    expandedCommissions: {} // 记录哪些委托的评论/评分区域被展开
};

const API_BASE = 'https://www.akiiscooking.top/api';

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedToken && savedUser) {
        try {
            state.token = savedToken;
            state.user = JSON.parse(savedUser);
            if (state.user && state.user._id) {
                await fetchMyCommissions();
            }
        } catch (err) {
            console.error('加载用户信息失败:', err);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    }

    await fetchAnnouncements();
    await fetchCommissions();
    await fetchStats();
    await fetchSettings();
    render();
});

async function fetchAnnouncements() {
    try {
        const res = await fetch(`${API_BASE}/announcements`);
        const data = await res.json();
        state.announcements = data;
    } catch (err) {
        console.error('获取公告失败:', err);
    }
}

async function fetchCommissions() {
    try {
        const res = await fetch(`${API_BASE}/commissions`);
        const data = await res.json();
        state.commissions = data;
    } catch (err) {
        console.error('获取委托失败:', err);
    }
}

async function fetchStats() {
    try {
        const res = await fetch(`${API_BASE}/stats`);
        const data = await res.json();
        state.stats = data;
    } catch (err) {
        console.error('获取统计失败:', err);
    }
}

async function fetchSettings() {
    try {
        const res = await fetch(`${API_BASE}/settings`);
        const data = await res.json();
        state.bannerImage = data.bannerImage;
        state.bannerTitle = data.bannerTitle;
        state.navbarColor = data.navbarColor;
        state.navbarFontSize = data.navbarFontSize;
    } catch (err) {
        console.error('获取设置失败:', err);
    }
}

async function fetchMyCommissions() {
    try {
        const res = await fetch(`${API_BASE}/users/${state.user._id}/commissions`, {
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });
        const data = await res.json();
        if (data.success) {
            state.myCommissions = data.commissions;
        }
    } catch (err) {
        console.error('获取我的委托失败:', err);
    }
}

async function handleAddAnnouncement(e) {
    e.preventDefault();
    if (!state.announcementForm.title || !state.announcementForm.content) {
        showMessage('请填写所有必填项', false);
        return;
    }

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/announcements`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...state.announcementForm,
                adminToken: 'admin123'
            })
        });

        if (res.ok) {
            showMessage('公告创建成功！', true);
            state.announcementForm = { title: '', content: '', image: '' };
            state.imagePreview = '';
            await fetchAnnouncements();
        } else {
            showMessage('创建失败', false);
        }
    } catch (err) {
        showMessage('创建失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

async function handleDeleteAnnouncement(id) {
    if (!confirm('确定删除此公告？')) return;

    try {
        const res = await fetch(`${API_BASE}/announcements/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminToken: 'admin123' })
        });

        if (res.ok) {
            await fetchAnnouncements();
            showMessage('公告已删除', true);
            render();
        }
    } catch (err) {
        showMessage('删除失败: ' + err.message, false);
    }
}

async function handleSetBanner() {
    if (!state.bannerImagePreview) {
        showMessage('请选择 Banner 图片', false);
        return;
    }

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/settings/banner`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                bannerImage: state.bannerImagePreview,
                adminToken: 'admin123'
            })
        });

        if (res.ok) {
            await fetchSettings();
            showMessage('Banner 图片设置成功！', true);
            state.bannerImagePreview = '';
            render();
        } else {
            showMessage('设置失败', false);
        }
    } catch (err) {
        showMessage('设置失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

async function handleSetBannerTitle() {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/settings/banner-title`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                bannerTitle: state.bannerTitle,
                adminToken: 'admin123'
            })
        });

        if (res.ok) {
            await fetchSettings();
            showMessage('Banner 标题设置成功！', true);
            render();
        } else {
            showMessage('设置失败', false);
        }
    } catch (err) {
        showMessage('设置失败: ' + err.message, false);
    }

    state.loading = false;
}

async function handleSetNavbarStyle() {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/settings/navbar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                navbarColor: state.navbarColor,
                navbarFontSize: state.navbarFontSize,
                adminToken: 'admin123'
            })
        });

        if (res.ok) {
            await fetchSettings();
            showMessage('导航栏样式设置成功！', true);
            render();
        } else {
            showMessage('设置失败', false);
        }
    } catch (err) {
        showMessage('设置失败: ' + err.message, false);
    }

    state.loading = false;
}

function clearBanner() {
    state.bannerImage = '';
    state.bannerImagePreview = '';
    render();
}

async function handlePublishCommission(e) {
    e.preventDefault();
    if (!state.commissionForm.title || !state.commissionForm.description || !state.commissionForm.cn || !state.commissionForm.socialId) {
        showMessage('请填写所有必填项', false);
        return;
    }

    state.loading = true;
    render();

    try {
        const headers = { 'Content-Type': 'application/json' };
        if (state.token) {
            headers['Authorization'] = `Bearer ${state.token}`;
        }

        const res = await fetch(`${API_BASE}/commissions`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(state.commissionForm)
        });

        if (res.ok) {
            showMessage('委托发布成功！', true);
            state.commissionForm = { title: '', description: '', cn: '', socialId: '' };
            await fetchCommissions();
            await fetchStats();
        } else {
            showMessage('发布失败', false);
        }
    } catch (err) {
        showMessage('发布失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

async function handleAcceptCommission(id) {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/commissions/${id}/accept`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminToken: 'admin123', adminName: '管理员' })
        });

        if (res.ok) {
            await fetchCommissions();
            await fetchStats();
            showMessage('委托已接受', true);
            render();
        }
    } catch (err) {
        showMessage('操作失败: ' + err.message, false);
    }

    state.loading = false;
}

async function handleCompleteCommission(id) {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/commissions/${id}/complete`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                adminToken: 'admin123',
                completionLink: state.completionLink
            })
        });

        if (res.ok) {
            await fetchCommissions();
            await fetchStats();
            showMessage('委托已标记为完成', true);
            state.selectedCompletionCommissionId = null;
            state.completionLink = '';
            render();
        }
    } catch (err) {
        showMessage('操作失败: ' + err.message, false);
    }

    state.loading = false;
}

async function handleDeleteCommission(id) {
    if (!confirm('确定删除此委托？')) return;

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/commissions/${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ adminToken: 'admin123' })
        });

        if (res.ok) {
            await fetchCommissions();
            await fetchStats();
            showMessage('委托已删除', true);
            render();
        }
    } catch (err) {
        showMessage('删除失败: ' + err.message, false);
    }

    state.loading = false;
}

function handleImageChange(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            state.imagePreview = event.target.result;
            state.announcementForm.image = event.target.result;
            render();
        };
        reader.readAsDataURL(file);
    }
}

function handleBackgroundImageChange(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            state.bannerImagePreview = event.target.result;
            render();
        };
        reader.readAsDataURL(file);
    }
}

function handleAdminLogin() {
    if (state.adminPassword === 'qiudi060226') {
        state.adminLoggedIn = true;
        state.adminPassword = '';
        showMessage('管理员登录成功', true);
    } else {
        showMessage('密码错误', false);
    }
    render();
}

function handleAdminLogout() {
    state.adminLoggedIn = false;
    state.currentPage = 'announcements';
    render();
}

function handleUserLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    state.token = null;
    state.user = null;
    showMessage('已登出', true);
    render();
}

async function handleUpdateUserProfile(e) {
    e.preventDefault();

    if (!state.userEditForm.username) {
        showMessage('请填写用户名', false);
        return;
    }

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/users/${state.user._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify(state.userEditForm)
        });

        const data = await res.json();

        if (data.success) {
            state.user = data.user;
            localStorage.setItem('user', JSON.stringify(data.user));
            showMessage('个人信息更新成功!', true);
            state.userEditForm = { username: '', avatar: '' };
            render();
        } else {
            showMessage(data.error || '更新失败', false);
        }
    } catch (err) {
        showMessage('更新失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

async function handlePostComment(e, commissionId) {
    e.preventDefault();

    if (!state.commentForm.content) {
        showMessage('请填写评论内容', false);
        return;
    }

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                commissionId,
                content: state.commentForm.content,
                parentId: state.commentForm.parentId
            })
        });

        const data = await res.json();

        if (data.success) {
            showMessage('评论发布成功!', true);
            state.commentForm = { content: '', parentId: null };
            await fetchCommissions();
        } else {
            showMessage(data.error || '评论失败', false);
        }
    } catch (err) {
        showMessage('评论失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

async function handleLikeComment(commentId) {
    try {
        const res = await fetch(`${API_BASE}/comments/${commentId}/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${state.token}`
            }
        });

        const data = await res.json();
        if (data.success) {
            await fetchCommissions();
        }
    } catch (err) {
        console.error('点赞失败:', err);
    }
}

async function handleSubmitRating(e, commissionId) {
    e.preventDefault();

    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/ratings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({
                commissionId,
                score: state.ratingForm.score,
                comment: state.ratingForm.comment
            })
        });

        const data = await res.json();

        if (data.success) {
            showMessage('评分成功!', true);
            state.ratingForm = { commissionId: null, score: 5, comment: '' };
        } else {
            showMessage(data.error || '评分失败', false);
        }
    } catch (err) {
        showMessage('评分失败: ' + err.message, false);
    }

    state.loading = false;
    render();
}

function showMessage(msg, isSuccess) {
    state.message = msg;
    setTimeout(() => {
        state.message = '';
        render();
    }, 3000);
}

function getFilteredCommissions() {
    if (state.commissionFilter === 'all') return state.commissions;
    return state.commissions.filter(c => c.status === state.commissionFilter);
}

function navigateTo(page) {
    state.currentPage = page;
    state.message = '';
    render();
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('zh-CN');
}

function openCompletionModal(commissionId) {
    state.selectedCompletionCommissionId = commissionId;
    state.completionLink = '';
    render();
}

function closeCompletionModal() {
    state.selectedCompletionCommissionId = null;
    state.completionLink = '';
    render();
}

function toggleCommissionExpand(commissionId) {
    if (!state.expandedCommissions) {
        state.expandedCommissions = {};
    }
    state.expandedCommissions[commissionId] = !state.expandedCommissions[commissionId];
    render();
}

function renderStarRating(score, interactive = false) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (interactive) {
            stars += `<span onclick="state.ratingForm.score = ${i}; render()" style="cursor: pointer; color: ${i <= state.ratingForm.score ? '#f59e0b' : '#d1d5db'};">★</span>`;
        } else {
            stars += `<span style="color: ${i <= score ? '#f59e0b' : '#d1d5db'};">★</span>`;
        }
    }
    return stars;
}

function render() {
    document.getElementById('root').innerHTML = `
        <header class="header" style="background: linear-gradient(135deg, ${state.navbarColor} 0%, #8b5cf6 100%); font-size: ${state.navbarFontSize};">
            <div class="header-container">
                <div class="logo">📋 委托平台</div>
                <ul class="nav">
                    <li class="nav-item ${state.currentPage === 'announcements' ? 'active' : ''}" onclick="navigateTo('announcements')">
                        公告
                    </li>
                    <li class="nav-item ${state.currentPage === 'publish' ? 'active' : ''}" onclick="navigateTo('publish')">
                        发布委托
                    </li>
                    <li class="nav-item ${state.currentPage === 'manage' ? 'active' : ''}" onclick="navigateTo('manage')">
                        委托管理
                    </li>

                    ${state.user ? `
                        <li class="nav-item ${state.currentPage === 'profile' ? 'active' : ''}" onclick="navigateTo('profile')">
                            👤 ${state.user.username}
                        </li>
                        <li>
                            <button class="admin-button" onclick="handleUserLogout()">
                                登出
                            </button>
                        </li>
                    ` : `
                        <li>
                            <button class="admin-button" onclick="window.location.href='auth.html'">
                                登录/注册
                            </button>
                        </li>
                    `}

                    ${!state.adminLoggedIn ? `
                        <li>
                            <button class="admin-button" onclick="navigateTo('admin')">
                                管理员
                            </button>
                        </li>
                    ` : `
                        <li class="nav-item ${state.currentPage === 'admin' ? 'active' : ''}" onclick="navigateTo('admin')">
                            管理处
                        </li>
                        <li>
                            <button class="admin-button" onclick="handleAdminLogout()">
                                管理员登出
                            </button>
                        </li>
                    `}
                </ul>
            </div>
        </header>

        ${state.bannerImage ? `
            <div class="banner">
                <img src="${state.bannerImage}" alt="Banner" class="banner-image" />
                ${state.bannerTitle ? `<div class="banner-title">${state.bannerTitle}</div>` : ''}
            </div>
        ` : ''}

        <div class="container">
            ${state.message ? `
                <div class="${state.message.includes('失败') || state.message.includes('错误') ? 'error-message' : 'success-message'}">
                    ${state.message}
                </div>
            ` : ''}

            ${state.currentPage === 'announcements' ? renderAnnouncements() : ''}
            ${state.currentPage === 'publish' ? renderPublishPage() : ''}
            ${state.currentPage === 'manage' ? renderManagePage() : ''}
            ${state.currentPage === 'admin' ? renderAdminPage() : ''}
            ${state.currentPage === 'profile' ? renderProfilePage() : ''}
        </div>

        ${state.selectedCompletionCommissionId ? `
            <div class="modal show">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3 class="modal-title">📤 上传完成链接</h3>
                        <button class="modal-close" onclick="closeCompletionModal()">✕</button>
                    </div>
                    <div class="form-group">
                        <label>委托完成链接 *</label>
                        <input
                            type="text"
                            placeholder="请输入委托完成内容的链接（如：https://example.com/result）"
                            value="${state.completionLink}"
                            onchange="state.completionLink = this.value"
                        />
                    </div>
                    <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                        <button class="btn btn-secondary" onclick="closeCompletionModal()">取消</button>
                        <button class="btn btn-success" onclick="handleCompleteCommission('${state.selectedCompletionCommissionId}')" ${state.loading ? 'disabled' : ''}>
                            ${state.loading ? '上传中...' : '确认完成'}
                        </button>
                    </div>
                </div>
            </div>
        ` : ''}
    `;

    if (state.currentPage === 'publish') {
        document.getElementById('commissionForm').addEventListener('submit', handlePublishCommission);
    }
    if (state.currentPage === 'admin' && state.adminLoggedIn) {
        const announcementForm = document.getElementById('announcementForm');
        const setBannerBtn = document.getElementById('setBannerBtn');
        const setBannerTitleBtn = document.getElementById('setBannerTitleBtn');
        const setNavbarBtn = document.getElementById('setNavbarBtn');
        if (announcementForm) announcementForm.addEventListener('submit', handleAddAnnouncement);
        if (setBannerBtn) setBannerBtn.addEventListener('click', handleSetBanner);
        if (setBannerTitleBtn) setBannerTitleBtn.addEventListener('click', handleSetBannerTitle);
        if (setNavbarBtn) setNavbarBtn.addEventListener('click', handleSetNavbarStyle);
    }
    if (state.currentPage === 'admin' && !state.adminLoggedIn) {
        const loginBtn = document.querySelector('.admin-login-btn');
        if (loginBtn) loginBtn.addEventListener('click', handleAdminLogin);
        const passwordInput = document.querySelector('input[type="password"]');
        if (passwordInput) {
            passwordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') handleAdminLogin();
            });
        }
    }
}

function renderAnnouncements() {
    return `
        <section class="announcements-section">
            <h1>📢 公告中心</h1>
            <div class="announcements-grid">
                ${state.announcements.length === 0 ? `
                    <p style="grid-column: 1 / -1; text-align: center; color: #999;">暂无公告</p>
                ` : state.announcements.map(ann => `
                    <div class="announcement-card">
                        ${ann.image ? `<img src="${ann.image}" alt="${ann.title}" class="announcement-image" />` : ''}
                        <div class="announcement-content">
                            <h2 class="announcement-title">${ann.title}</h2>
                            <p class="announcement-text">${ann.content}</p>
                            <p class="announcement-date">${formatDate(ann.createdAt)}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderPublishPage() {
    return `
        <section class="commission-form-section">
            <h1>📝 发布委托</h1>
            <form id="commissionForm">
                <div class="form-group">
                    <label>委托标题 *</label>
                    <input
                        type="text"
                        placeholder="请输入委托标题"
                        value="${state.commissionForm.title}"
                        onchange="state.commissionForm.title = this.value"
                        maxlength="100"
                    />
                </div>

                <div class="form-group">
                    <label>委托描述 *</label>
                    <textarea
                        placeholder="请详细描述你的需求..."
                        onchange="state.commissionForm.description = this.value"
                    >${state.commissionForm.description}</textarea>
                </div>

                <div class="form-group">
                    <label>CN *</label>
                    <input
                        type="text"
                        placeholder="请输入 CN 信息"
                        value="${state.commissionForm.cn}"
                        onchange="state.commissionForm.cn = this.value"
                    />
                </div>

                <div class="form-group">
                    <label>社交平台ID（微博/推特/小红书等） *</label>
                    <input
                        type="text"
                        placeholder="请输入你的社交平台ID"
                        value="${state.commissionForm.socialId}"
                        onchange="state.commissionForm.socialId = this.value"
                    />
                    <small style="color: #6b7280; margin-top: 4px; display: block;">
                        委托完成后会通过私信通知你
                    </small>
                </div>

                <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
                    ${state.loading ? '发布中...' : '发布委托'}
                </button>
            </form>
        </section>
    `;
}

function renderManagePage() {
    const filtered = getFilteredCommissions();
    return `
        <section class="commissions-section">
            <h1>🎯 委托管理</h1>

            <div class="commission-tabs">
                <button
                    class="tab-button ${state.commissionFilter === 'all' ? 'active' : ''}"
                    onclick="state.commissionFilter = 'all'; render()"
                >
                    全部 (${state.commissions.length})
                </button>
                <button
                    class="tab-button ${state.commissionFilter === 'pending' ? 'active' : ''}"
                    onclick="state.commissionFilter = 'pending'; render()"
                >
                    待处理 (${state.stats.pending})
                </button>
                <button
                    class="tab-button ${state.commissionFilter === 'accepted' ? 'active' : ''}"
                    onclick="state.commissionFilter = 'accepted'; render()"
                >
                    已接受 (${state.stats.accepted})
                </button>
                <button
                    class="tab-button ${state.commissionFilter === 'completed' ? 'active' : ''}"
                    onclick="state.commissionFilter = 'completed'; render()"
                >
                    已完成 (${state.stats.completed})
                </button>
            </div>

            <div class="commissions-grid">
                ${filtered.length === 0 ? `
                    <p style="grid-column: 1 / -1; text-align: center; color: #999;">暂无委托</p>
                ` : filtered.map(commission => `
                    <div class="commission-card ${commission.status}">
                        <div class="commission-header">
                            <h3 class="commission-title">${commission.title}</h3>
                            <span class="commission-status ${commission.status}">
                                ${commission.status === 'pending' ? '待处理' : ''}
                                ${commission.status === 'accepted' ? '已接受' : ''}
                                ${commission.status === 'completed' ? '已完成' : ''}
                            </span>
                        </div>

                        <p class="commission-description">${commission.description}</p>

                        <div class="commission-meta">
                            <div class="commission-meta-item">👤 ${commission.cn}</div>
                        </div>

                        <p style="font-size: 0.875rem; color: #999; margin-bottom: 1rem;">
                            📅 ${formatDate(commission.createdAt)}
                            ${commission.acceptedBy ? ` · 由 ${commission.acceptedBy} 接受` : ''}
                        </p>

                        ${commission.completionLink ? `
                            <div style="background-color: #d1fae5; padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem;">
                                <p style="font-size: 0.875rem; color: #065f46; margin-bottom: 0.5rem; font-weight: 600;">✓ 完成链接</p>
                                <a href="${commission.completionLink}" target="_blank" style="color: #0891b2; text-decoration: underline; word-break: break-all;">
                                    ${commission.completionLink}
                                </a>
                            </div>
                        ` : ''}

                        ${state.adminLoggedIn && commission.status === 'pending' ? `
                            <div class="commission-actions">
                                <button
                                    class="btn btn-success btn-small"
                                    onclick="handleAcceptCommission('${commission._id}')"
                                    ${state.loading ? 'disabled' : ''}
                                >
                                    接受委托
                                </button>
                                <button
                                    class="btn btn-danger btn-small"
                                    onclick="handleDeleteCommission('${commission._id}')"
                                    ${state.loading ? 'disabled' : ''}
                                >
                                    删除
                                </button>
                            </div>
                        ` : ''}

                        ${state.adminLoggedIn && commission.status === 'accepted' ? `
                            <div class="commission-actions">
                                <button
                                    class="btn btn-success btn-small"
                                    onclick="openCompletionModal('${commission._id}')"
                                    ${state.loading ? 'disabled' : ''}
                                >
                                    标记完成
                                </button>
                                <button
                                    class="btn btn-danger btn-small"
                                    onclick="handleDeleteCommission('${commission._id}')"
                                    ${state.loading ? 'disabled' : ''}
                                >
                                    删除
                                </button>
                            </div>
                        ` : ''}

                        <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e5e7eb;">
                            <button
                                class="btn btn-small"
                                onclick="toggleCommissionExpand('${commission._id}')"
                                style="width: 100%; background: #f3f4f6; color: #6b7280;"
                            >
                                ${state.expandedCommissions[commission._id] ? '▼' : '▶'}
                                评分与评论 (${(commission.ratings || []).length}/${(commission.comments || []).length})
                            </button>

                            ${state.expandedCommissions[commission._id] ? `
                                ${renderCommentsSection(commission._id)}
                                ${renderRatingSection(commission._id)}
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderCommentsSection(commissionId) {
    const commission = state.commissions.find(c => c._id === commissionId);
    const comments = (commission && commission.comments) ? commission.comments : [];

    return `
        <div style="margin-top: 1rem; padding: 0.75rem; background: #f9fafb; border-radius: 0.375rem;">
            <h4 style="margin-bottom: 0.5rem; font-size: 0.9rem;">💬 评论 (${comments.length})</h4>

            ${state.user ? `
                <form onsubmit="handlePostComment(event, '${commissionId}')" style="margin-bottom: 0.5rem;">
                    <div class="form-group" style="margin-bottom: 0.5rem;">
                        <textarea
                            placeholder="发表你的评论..."
                            onchange="state.commentForm.content = this.value"
                            rows="2"
                            style="font-size: 0.875rem; padding: 0.5rem;"
                        >${state.commentForm.content}</textarea>
                    </div>
                    <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''} style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">
                        ${state.loading ? '发布中...' : '发表'}
                    </button>
                </form>
            ` : `
                <p style="color: #6b7280; font-size: 0.875rem; margin-bottom: 0.5rem;">
                    请<a href="auth.html" style="color: #6366f1;">登录</a>后发表评论
                </p>
            `}

            <div style="max-height: 200px; overflow-y: auto; margin-top: 0.5rem;">
                ${comments.length === 0 ? `
                    <p style="color: #999; text-align: center; font-size: 0.875rem;">暂无评论</p>
                ` : comments.map(comment => `
                    <div style="background: white; padding: 0.5rem; border-radius: 0.375rem; margin-bottom: 0.25rem; font-size: 0.875rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem;">
                            <strong>${comment.username}</strong>
                            <span style="font-size: 0.75rem; color: #9ca3af;">${formatDate(comment.createdAt)}</span>
                        </div>
                        <p style="margin: 0 0 0.25rem 0;">${comment.content}</p>
                        <div style="display: flex; gap: 0.5rem; align-items: center;">
                            <button
                                style="background: none; border: none; cursor: pointer; color: #6b7280; display: flex; align-items: center; gap: 0.125rem; font-size: 0.75rem;"
                                onclick="handleLikeComment('${comment._id}')"
                            >
                                <span>👍</span>
                                <span>${comment.likes ? comment.likes.length : 0}</span>
                            </button>
                            ${state.user ? `
                                <button
                                    style="background: none; border: none; cursor: pointer; color: #6366f1; font-size: 0.75rem;"
                                    onclick="state.commentForm.parentId = '${comment._id}'; render();"
                                >
                                    回复
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderRatingSection(commissionId) {
    const commission = state.commissions.find(c => c._id === commissionId);
    const ratings = (commission && commission.ratings) ? commission.ratings : [];
    const avgRating = ratings.length > 0
        ? (ratings.reduce((sum, r) => sum + r.score, 0) / ratings.length).toFixed(1)
        : '暂无评分';

    return `
        <div style="margin-top: 1rem; padding: 1rem; background: #fef3c7; border-radius: 0.5rem;">
            <h4 style="margin-bottom: 0.5rem; font-size: 1rem;">⭐ 评分 (${ratings.length}条)</h4>

            <div style="background: white; padding: 0.75rem; border-radius: 0.375rem; margin-bottom: 0.75rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f59e0b;">${avgRating}</div>
                    <div style="flex: 1;">
                        <div style="font-size: 1rem;">${renderStarRating(avgRating !== '暂无评分' ? Math.round(avgRating) : 0)}</div>
                        <div style="font-size: 0.875rem; color: #6b7280;">${ratings.length} 条评分</div>
                    </div>
                </div>
            </div>

            ${ratings.length > 0 ? `
                <div style="margin-bottom: 0.75rem; max-height: 200px; overflow-y: auto;">
                    ${ratings.map(rating => `
                        <div style="background: white; padding: 0.5rem; border-radius: 0.375rem; margin-bottom: 0.25rem; font-size: 0.875rem;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
                                <strong>${rating.username}</strong>
                                <div>${renderStarRating(rating.score)}</div>
                            </div>
                            ${rating.comment ? `<p style="margin: 0; color: #4b5563;">${rating.comment}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            ${state.user ? `
                <form id="ratingForm" onsubmit="handleSubmitRating(event, '${commissionId}')" style="margin-top: 0.5rem;">
                    <div style="margin-bottom: 0.5rem;">
                        <label style="display: block; margin-bottom: 0.25rem; font-size: 0.875rem;">评分:</label>
                        <div style="font-size: 1.5rem;">
                            ${renderStarRating(5, true)}
                        </div>
                    </div>

                    <div class="form-group" style="margin-bottom: 0.5rem;">
                        <label style="font-size: 0.875rem;">评价 (可选)</label>
                        <textarea
                            placeholder="写下你的评价..."
                            onchange="state.ratingForm.comment = this.value"
                            rows="2"
                            style="font-size: 0.875rem; padding: 0.5rem;"
                        >${state.ratingForm.comment}</textarea>
                    </div>

                    <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''} style="padding: 0.25rem 0.75rem; font-size: 0.875rem;">
                        ${state.loading ? '提交中...' : '提交'}
                    </button>
                </form>
            ` : `
                <p style="color: #6b7280; font-size: 0.875rem;">请<a href="auth.html" style="color: #6366f1;">登录</a>后评分</p>
            `}
        </div>
    `;
}

function renderAdminPage() {
    if (!state.adminLoggedIn) {
        return `
            <section style="max-width: 400px; margin: 0 auto;">
                <div style="background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <h2 style="margin-bottom: 1.5rem; text-align: center;">🔐 管理员登录</h2>
                    <div class="form-group">
                        <label>管理员密码</label>
                        <input
                            type="password"
                            placeholder="输入管理员密码"
                            value="${state.adminPassword}"
                            onchange="state.adminPassword = this.value"
                        />
                    </div>
                    <button class="btn btn-primary admin-login-btn" style="width: 100%;">
                        登录
                    </button>
                </div>
            </section>
        `;
    }

    return `
        <section class="admin-section">
            <h1>🛠️ 管理处</h1>

            <div class="admin-grid">
                <div class="stat-card">
                    <div class="stat-number">${state.stats.total}</div>
                    <div class="stat-label">总委托数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" style="color: #f59e0b;">${state.stats.pending}</div>
                    <div class="stat-label">待处理</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" style="color: #10b981;">${state.stats.accepted}</div>
                    <div class="stat-label">已接受</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" style="color: #6b7280;">${state.stats.completed}</div>
                    <div class="stat-label">已完成</div>
                </div>
            </div>

            <div class="admin-form">
                <h3>🎨 设置 Banner 图片</h3>
                <div class="form-group">
                    <label>Banner 图片 *</label>
                    <input
                        type="file"
                        id="bannerImageInput"
                        accept="image/*"
                        onchange="handleBackgroundImageChange(event)"
                    />
                    ${state.bannerImagePreview ? `<img src="${state.bannerImagePreview}" alt="Banner预览" class="image-preview" />` : ''}
                    ${state.bannerImage ? `
                        <div style="margin-top: 1rem; padding: 1rem; background-color: #d1fae5; border-radius: 0.5rem;">
                            <p style="color: #065f46; margin-bottom: 0.5rem;">✓ 已设置 Banner</p>
                            <button type="button" class="btn btn-danger btn-small" onclick="clearBanner()">清除</button>
                        </div>
                    ` : ''}
                </div>
                <button type="button" class="btn btn-primary" id="setBannerBtn" ${state.loading ? 'disabled' : ''}>
                    ${state.loading ? '设置中...' : '设置 Banner 图片'}
                </button>
            </div>

            <div class="admin-form">
                <h3>📝 设置 Banner 小标题</h3>
                <div class="form-group">
                    <label>标题文本</label>
                    <input
                        type="text"
                        placeholder="输入要显示在 Banner 上的标题（可选）"
                        value="${state.bannerTitle}"
                        onchange="state.bannerTitle = this.value"
                        maxlength="50"
                    />
                </div>
                <button type="button" class="btn btn-primary" id="setBannerTitleBtn" ${state.loading ? 'disabled' : ''}>
                    ${state.loading ? '设置中...' : '设置标题'}
                </button>
            </div>

            <div class="admin-form">
                <h3>🎨 修改导航栏样式</h3>
                <div class="form-group">
                    <label>导航栏颜色</label>
                    <input
                        type="color"
                        value="${state.navbarColor}"
                        onchange="state.navbarColor = this.value"
                    />
                </div>
                <div class="form-group">
                    <label>导航栏字号</label>
                    <select onchange="state.navbarFontSize = this.value">
                        <option value="0.875rem" ${state.navbarFontSize === '0.875rem' ? 'selected' : ''}>小 (14px)</option>
                        <option value="1rem" ${state.navbarFontSize === '1rem' ? 'selected' : ''}>标准 (16px)</option>
                        <option value="1.125rem" ${state.navbarFontSize === '1.125rem' ? 'selected' : ''}>中 (18px)</option>
                        <option value="1.25rem" ${state.navbarFontSize === '1.25rem' ? 'selected' : ''}>大 (20px)</option>
                    </select>
                </div>
                <button type="button" class="btn btn-primary" id="setNavbarBtn" ${state.loading ? 'disabled' : ''}>
                    ${state.loading ? '设置中...' : '应用样式'}
                </button>
            </div>

            <div class="admin-form">
                <h3>📢 发布公告</h3>
                <form id="announcementForm">
                    <div class="form-group">
                        <label>公告标题 *</label>
                        <input
                            type="text"
                            placeholder="输入公告标题"
                            value="${state.announcementForm.title}"
                            onchange="state.announcementForm.title = this.value"
                            maxlength="100"
                        />
                    </div>

                    <div class="form-group">
                        <label>公告内容 *</label>
                        <textarea
                            placeholder="输入公告内容"
                            onchange="state.announcementForm.content = this.value"
                            rows="5"
                        >${state.announcementForm.content}</textarea>
                    </div>

                    <div class="form-group">
                        <label>配图</label>
                        <input
                            type="file"
                            accept="image/*"
                            onchange="handleImageChange(event)"
                        />
                        ${state.announcementForm.image ? `<img src="${state.announcementForm.image}" alt="预览" class="image-preview" />` : ''}
                    </div>

                    <button type="submit" class="btn btn-primary" ${state.loading ? 'disabled' : ''}>
                        ${state.loading ? '发布中...' : '发布公告'}
                    </button>
                </form>
            </div>

            <div class="admin-form">
                <h3>📋 公告列表</h3>
                ${state.announcements.length === 0 ? `
                    <p style="color: #999;">暂无公告</p>
                ` : `
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>标题</th>
                                <th>发布时间</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${state.announcements.map(ann => `
                                <tr>
                                    <td>${ann.title}</td>
                                    <td>${formatDate(ann.createdAt)}</td>
                                    <td class="actions">
                                        <button
                                            class="btn btn-danger btn-small"
                                            onclick="handleDeleteAnnouncement('${ann._id}')"
                                            ${state.loading ? 'disabled' : ''}
                                        >
                                            删除
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `}
            </div>

            <div class="admin-form">
                <h3>🎯 委托管理</h3>
                ${state.commissions.length === 0 ? `
                    <p style="color: #999;">暂无委托</p>
                ` : `
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>标题</th>
                                <th>状态</th>
                                <th>CN</th>
                                <th>提交时间</th>
                                <th>完成链接</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${state.commissions.map(comm => `
                                <tr>
                                    <td>${comm.title}</td>
                                    <td>
                                        <span class="commission-status ${comm.status}">
                                            ${comm.status === 'pending' ? '待处理' : ''}
                                            ${comm.status === 'accepted' ? '已接受' : ''}
                                            ${comm.status === 'completed' ? '已完成' : ''}
                                        </span>
                                    </td>
                                    <td>${comm.cn}</td>
                                    <td>${formatDate(comm.createdAt)}</td>
                                    <td>
                                        ${comm.completionLink ? `
                                            <a href="${comm.completionLink}" target="_blank" style="color: #0891b2; text-decoration: underline;">查看</a>
                                        ` : '-'}
                                    </td>
                                    <td class="actions">
                                        ${comm.status === 'pending' ? `
                                            <button
                                                class="btn btn-success btn-small"
                                                onclick="handleAcceptCommission('${comm._id}')"
                                                ${state.loading ? 'disabled' : ''}
                                                style="margin-right: 0.5rem;"
                                            >
                                                接受
                                            </button>
                                        ` : ''}
                                        ${comm.status === 'accepted' ? `
                                            <button
                                                class="btn btn-warning btn-small"
                                                onclick="openCompletionModal('${comm._id}')"
                                                ${state.loading ? 'disabled' : ''}
                                                style="margin-right: 0.5rem;"
                                            >
                                                完成
                                            </button>
                                        ` : ''}
                                        <button
                                            class="btn btn-danger btn-small"
                                            onclick="handleDeleteCommission('${comm._id}')"
                                            ${state.loading ? 'disabled' : ''}
                                        >
                                            删除
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `}
            </div>
        </section>
    `;
}

function renderProfilePage() {
    if (!state.user) {
        return `
            <section style="max-width: 400px; margin: 0 auto;">
                <div style="background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <h2 style="margin-bottom: 1.5rem; text-align: center;">请先登录</h2>
                    <button class="btn btn-primary" style="width: 100%;" onclick="window.location.href='auth.html'">
                        去登录
                    </button>
                </div>
            </section>
        `;
    }

    return `
        <section class="profile-section">
            <h1>👤 个人中心</h1>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-bottom: 2rem;">
                <div style="background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <h3 style="margin-bottom: 1.5rem;">个人信息</h3>
                    <div style="text-align: center; margin-bottom: 1.5rem;">
                        ${state.user.avatar
                            ? `<img src="${state.user.avatar}" alt="头像" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover;" />`
                            : `<div style="width: 100px; height: 100px; background: #6366f1; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 3rem;">${state.user.username.charAt(0).toUpperCase()}</div>`
                        }
                        <h4 style="margin-top: 1rem;">${state.user.username}</h4>
                        <p style="color: #6b7280;">${state.user.email}</p>
                    </div>

                    <form id="userEditForm" onsubmit="handleUpdateUserProfile(event)">
                        <div class="form-group">
                            <label>用户名</label>
                            <input
                                type="text"
                                placeholder="新的用户名"
                                value="${state.userEditForm.username}"
                                onchange="state.userEditForm.username = this.value"
                            />
                        </div>

                        <div class="form-group">
                            <label>头像URL</label>
                            <input
                                type="text"
                                placeholder="头像图片链接"
                                value="${state.userEditForm.avatar}"
                                onchange="state.userEditForm.avatar = this.value"
                            />
                        </div>

                        <button type="submit" class="btn btn-primary" style="width: 100%;" ${state.loading ? 'disabled' : ''}>
                            ${state.loading ? '更新中...' : '更新信息'}
                        </button>
                    </form>
                </div>

                <div style="background: white; padding: 2rem; border-radius: 1rem; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <h3 style="margin-bottom: 1.5rem;">我的委托</h3>
                    <div style="margin-bottom: 1rem;">
                        <p style="color: #6b7280;">
                            总计: <strong>${state.myCommissions.length}</strong> 个
                        </p>
                    </div>

                    ${state.myCommissions.length === 0 ? `
                        <p style="color: #999; text-align: center; padding: 2rem 0;">暂无委托</p>
                    ` : `
                        <div style="display: flex; flex-direction: column; gap: 1rem;">
                            ${state.myCommissions.slice(0, 5).map(commission => `
                                <div style="padding: 1rem; border: 1px solid #e5e7eb; border-radius: 0.5rem;">
                                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                        <h4 style="margin: 0;">${commission.title}</h4>
                                        <span class="commission-status ${commission.status}">
                                            ${commission.status === 'pending' ? '待处理' : ''}
                                            ${commission.status === 'accepted' ? '已接受' : ''}
                                            ${commission.status === 'completed' ? '已完成' : ''}
                                        </span>
                                    </div>
                                    <p style="color: #6b7280; font-size: 0.875rem; margin: 0;">
                                        📅 ${formatDate(commission.createdAt)}
                                    </p>
                                </div>
                            `).join('')}
                        </div>
                    `}
                </div>
            </div>
        </section>
    `;
}
