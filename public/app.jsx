const { useState, useEffect } = React;

function App() {
    const [currentPage, setCurrentPage] = useState('announcements');
    const [announcements, setAnnouncements] = useState([]);
    const [commissions, setCommissions] = useState([]);
    const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, completed: 0 });
    const [adminLoggedIn, setAdminLoggedIn] = useState(false);
    const [adminPassword, setAdminPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [commissionFilter, setCommissionFilter] = useState('all');

    // 表单状态
    const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '', image: '' });
    const [commissionForm, setCommissionForm] = useState({ title: '', description: '', category: '', userName: '', email: '' });

    // 图片预览
    const [imagePreview, setImagePreview] = useState('');

    // 初始化
    useEffect(() => {
        fetchAnnouncements();
        fetchCommissions();
        fetchStats();
    }, []);

    // API 调用
    const API_BASE = 'http://localhost:3000/api';

    const fetchAnnouncements = async () => {
        try {
            const res = await fetch(`${API_BASE}/announcements`);
            const data = await res.json();
            setAnnouncements(data);
        } catch (err) {
            console.error('获取公告失败:', err);
        }
    };

    const fetchCommissions = async () => {
        try {
            const res = await fetch(`${API_BASE}/commissions`);
            const data = await res.json();
            setCommissions(data);
        } catch (err) {
            console.error('获取委托失败:', err);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await fetch(`${API_BASE}/stats`);
            const data = await res.json();
            setStats(data);
        } catch (err) {
            console.error('获取统计失败:', err);
        }
    };

    // 公告功能
    const handleAddAnnouncement = async (e) => {
        e.preventDefault();
        if (!announcementForm.title || !announcementForm.content) {
            setMessage('请填写所有必填项');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/announcements`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...announcementForm,
                    adminToken: 'admin123'
                })
            });

            if (res.ok) {
                setMessage('公告创建成功！');
                setAnnouncementForm({ title: '', content: '', image: '' });
                setImagePreview('');
                fetchAnnouncements();
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('创建失败: ' + err.message);
        }
        setLoading(false);
    };

    const handleDeleteAnnouncement = async (id) => {
        if (!window.confirm('确定删除此公告？')) return;

        try {
            const res = await fetch(`${API_BASE}/announcements/${id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminToken: 'admin123' })
            });

            if (res.ok) {
                fetchAnnouncements();
                setMessage('公告已删除');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('删除失败: ' + err.message);
        }
    };

    // 委托功能
    const handlePublishCommission = async (e) => {
        e.preventDefault();
        if (!commissionForm.title || !commissionForm.description || !commissionForm.userName || !commissionForm.email) {
            setMessage('请填写所有必填项');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/commissions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(commissionForm)
            });

            if (res.ok) {
                setMessage('委托发布成功！');
                setCommissionForm({ title: '', description: '', category: '', userName: '', email: '' });
                fetchCommissions();
                fetchStats();
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('发布失败: ' + err.message);
        }
        setLoading(false);
    };

    const handleAcceptCommission = async (id) => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/commissions/${id}/accept`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminToken: 'admin123', adminName: '管理员' })
            });

            if (res.ok) {
                fetchCommissions();
                fetchStats();
                setMessage('委托已接受');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('操作失败: ' + err.message);
        }
        setLoading(false);
    };

    const handleCompleteCommission = async (id) => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/commissions/${id}/complete`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminToken: 'admin123' })
            });

            if (res.ok) {
                fetchCommissions();
                fetchStats();
                setMessage('委托已标记为完成');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('操作失败: ' + err.message);
        }
        setLoading(false);
    };

    const handleDeleteCommission = async (id) => {
        if (!window.confirm('确定删除此委托？')) return;

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE}/commissions/${id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adminToken: 'admin123' })
            });

            if (res.ok) {
                fetchCommissions();
                fetchStats();
                setMessage('委托已删除');
                setTimeout(() => setMessage(''), 3000);
            }
        } catch (err) {
            setMessage('删除失败: ' + err.message);
        }
        setLoading(false);
    };

    // 图片处理
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setImagePreview(event.target.result);
                setAnnouncementForm({ ...announcementForm, image: event.target.result });
            };
            reader.readAsDataURL(file);
        }
    };

    // 登录/登出
    const handleAdminLogin = () => {
        if (adminPassword === 'admin123') {
            setAdminLoggedIn(true);
            setAdminPassword('');
            setMessage('管理员登录成功');
            setTimeout(() => setMessage(''), 3000);
        } else {
            setMessage('密码错误');
        }
    };

    // 过滤委托
    const getFilteredCommissions = () => {
        if (commissionFilter === 'all') return commissions;
        return commissions.filter(c => c.status === commissionFilter);
    };

    // 页面导航
    const navigateTo = (page) => {
        setCurrentPage(page);
        setMessage('');
    };

    return (
        <div>
            {/* Header */}
            <header className="header">
                <div className="header-container">
                    <div className="logo">📋 委托平台</div>
                    <ul className="nav">
                        <li className={`nav-item ${currentPage === 'announcements' ? 'active' : ''}`} onClick={() => navigateTo('announcements')}>
                            公告
                        </li>
                        <li className={`nav-item ${currentPage === 'publish' ? 'active' : ''}`} onClick={() => navigateTo('publish')}>
                            发布委托
                        </li>
                        <li className={`nav-item ${currentPage === 'manage' ? 'active' : ''}`} onClick={() => navigateTo('manage')}>
                            委托管理
                        </li>
                        {!adminLoggedIn && (
                            <li>
                                <button className="admin-button" onClick={() => navigateTo('admin')}>
                                    管理员
                                </button>
                            </li>
                        )}
                        {adminLoggedIn && (
                            <>
                                <li className={`nav-item ${currentPage === 'admin' ? 'active' : ''}`} onClick={() => navigateTo('admin')}>
                                    管理处
                                </li>
                                <li>
                                    <button className="admin-button" onClick={() => { setAdminLoggedIn(false); setCurrentPage('announcements'); }}>
                                        登出
                                    </button>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </header>

            {/* Main Content */}
            <div className="container">
                {message && (
                    <div className={message.includes('失败') || message.includes('错误') ? 'error-message' : 'success-message'}>
                        {message}
                    </div>
                )}

                {/* 公告页面 */}
                {currentPage === 'announcements' && (
                    <section className="announcements-section">
                        <h1>📢 公告中心</h1>
                        <div className="announcements-grid">
                            {announcements.length === 0 ? (
                                <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#999' }}>暂无公告</p>
                            ) : (
                                announcements.map(ann => (
                                    <div key={ann._id} className="announcement-card">
                                        {ann.image && <img src={ann.image} alt={ann.title} className="announcement-image" />}
                                        <div className="announcement-content">
                                            <h2 className="announcement-title">{ann.title}</h2>
                                            <p className="announcement-text">{ann.content}</p>
                                            <p className="announcement-date">
                                                {new Date(ann.createdAt).toLocaleDateString('zh-CN')}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                )}

                {/* 发布委托页面 */}
                {currentPage === 'publish' && (
                    <section className="commission-form-section">
                        <h1>📝 发布委托</h1>
                        <form onSubmit={handlePublishCommission}>
                            <div className="form-group">
                                <label>委托标题 *</label>
                                <input
                                    type="text"
                                    placeholder="请输入委托标题"
                                    value={commissionForm.title}
                                    onChange={(e) => setCommissionForm({ ...commissionForm, title: e.target.value })}
                                    maxLength="100"
                                />
                            </div>

                            <div className="form-group">
                                <label>委托类别</label>
                                <select
                                    value={commissionForm.category}
                                    onChange={(e) => setCommissionForm({ ...commissionForm, category: e.target.value })}
                                >
                                    <option value="">选择类别...</option>
                                    <option value="设计">设计</option>
                                    <option value="编程">编程</option>
                                    <option value="文案">文案</option>
                                    <option value="翻译">翻译</option>
                                    <option value="其他">其他</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>委托描述 *</label>
                                <textarea
                                    placeholder="请详细描述你的需求..."
                                    value={commissionForm.description}
                                    onChange={(e) => setCommissionForm({ ...commissionForm, description: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>你的名字 *</label>
                                <input
                                    type="text"
                                    placeholder="请输入你的名字"
                                    value={commissionForm.userName}
                                    onChange={(e) => setCommissionForm({ ...commissionForm, userName: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>邮箱 *</label>
                                <input
                                    type="email"
                                    placeholder="请输入你的邮箱"
                                    value={commissionForm.email}
                                    onChange={(e) => setCommissionForm({ ...commissionForm, email: e.target.value })}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? '发布中...' : '发布委托'}
                            </button>
                        </form>
                    </section>
                )}

                {/* 委托管理页面 */}
                {currentPage === 'manage' && (
                    <section className="commissions-section">
                        <h1>🎯 委托管理</h1>

                        <div className="commission-tabs">
                            <button
                                className={`tab-button ${commissionFilter === 'all' ? 'active' : ''}`}
                                onClick={() => setCommissionFilter('all')}
                            >
                                全部 ({commissions.length})
                            </button>
                            <button
                                className={`tab-button ${commissionFilter === 'pending' ? 'active' : ''}`}
                                onClick={() => setCommissionFilter('pending')}
                            >
                                待处理 ({stats.pending})
                            </button>
                            <button
                                className={`tab-button ${commissionFilter === 'accepted' ? 'active' : ''}`}
                                onClick={() => setCommissionFilter('accepted')}
                            >
                                已接受 ({stats.accepted})
                            </button>
                            <button
                                className={`tab-button ${commissionFilter === 'completed' ? 'active' : ''}`}
                                onClick={() => setCommissionFilter('completed')}
                            >
                                已完成 ({stats.completed})
                            </button>
                        </div>

                        <div className="commissions-grid">
                            {getFilteredCommissions().length === 0 ? (
                                <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#999' }}>暂无委托</p>
                            ) : (
                                getFilteredCommissions().map(commission => (
                                    <div key={commission._id} className={`commission-card ${commission.status}`}>
                                        <div className="commission-header">
                                            <h3 className="commission-title">{commission.title}</h3>
                                            <span className={`commission-status ${commission.status}`}>
                                                {commission.status === 'pending' && '待处理'}
                                                {commission.status === 'accepted' && '已接受'}
                                                {commission.status === 'completed' && '已完成'}
                                            </span>
                                        </div>

                                        <p className="commission-description">{commission.description}</p>

                                        <div className="commission-meta">
                                            <div className="commission-meta-item">
                                                👤 {commission.userName}
                                            </div>
                                            <div className="commission-meta-item">
                                                📧 {commission.email}
                                            </div>
                                            {commission.category && (
                                                <div className="commission-meta-item">
                                                    🏷️ {commission.category}
                                                </div>
                                            )}
                                        </div>

                                        <p style={{ fontSize: '0.875rem', color: '#999' }}>
                                            📅 {new Date(commission.createdAt).toLocaleDateString('zh-CN')}
                                            {commission.acceptedBy && ` · 由 ${commission.acceptedBy} 接受`}
                                        </p>

                                        {adminLoggedIn && commission.status === 'pending' && (
                                            <div className="commission-actions">
                                                <button
                                                    className="btn btn-success btn-small"
                                                    onClick={() => handleAcceptCommission(commission._id)}
                                                    disabled={loading}
                                                >
                                                    接受委托
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-small"
                                                    onClick={() => handleDeleteCommission(commission._id)}
                                                    disabled={loading}
                                                >
                                                    删除
                                                </button>
                                            </div>
                                        )}

                                        {adminLoggedIn && commission.status === 'accepted' && (
                                            <div className="commission-actions">
                                                <button
                                                    className="btn btn-success btn-small"
                                                    onClick={() => handleCompleteCommission(commission._id)}
                                                    disabled={loading}
                                                >
                                                    标记完成
                                                </button>
                                                <button
                                                    className="btn btn-danger btn-small"
                                                    onClick={() => handleDeleteCommission(commission._id)}
                                                    disabled={loading}
                                                >
                                                    删除
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                )}

                {/* 管理员登录/管理处 */}
                {currentPage === 'admin' && (
                    <section className="admin-section">
                        {!adminLoggedIn ? (
                            <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                                <div style={{ background: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                                    <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>🔐 管理员登录</h2>
                                    <div className="form-group">
                                        <label>管理员密码</label>
                                        <input
                                            type="password"
                                            placeholder="输入管理员密码"
                                            value={adminPassword}
                                            onChange={(e) => setAdminPassword(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                                        />
                                    </div>
                                    <button className="btn btn-primary" onClick={handleAdminLogin} style={{ width: '100%' }}>
                                        登录
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h1>🛠️ 管理处</h1>

                                {/* 统计卡片 */}
                                <div className="admin-grid">
                                    <div className="stat-card">
                                        <div className="stat-number">{stats.total}</div>
                                        <div className="stat-label">总委托数</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-number" style={{ color: '#f59e0b' }}>{stats.pending}</div>
                                        <div className="stat-label">待处理</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-number" style={{ color: '#10b981' }}>{stats.accepted}</div>
                                        <div className="stat-label">已接受</div>
                                    </div>
                                    <div className="stat-card">
                                        <div className="stat-number" style={{ color: '#6b7280' }}>{stats.completed}</div>
                                        <div className="stat-label">已完成</div>
                                    </div>
                                </div>

                                {/* 发布公告 */}
                                <div className="admin-form">
                                    <h3>📢 发布公告</h3>
                                    <form onSubmit={handleAddAnnouncement}>
                                        <div className="form-group">
                                            <label>公告标题 *</label>
                                            <input
                                                type="text"
                                                placeholder="输入公告标题"
                                                value={announcementForm.title}
                                                onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                                                maxLength="100"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>公告内容 *</label>
                                            <textarea
                                                placeholder="输入公告内容"
                                                value={announcementForm.content}
                                                onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                                                rows="5"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>配图</label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                            />
                                            {imagePreview && <img src={imagePreview} alt="预览" className="image-preview" />}
                                        </div>

                                        <button type="submit" className="btn btn-primary" disabled={loading}>
                                            {loading ? '发布中...' : '发布公告'}
                                        </button>
                                    </form>
                                </div>

                                {/* 公告列表 */}
                                <div className="admin-form">
                                    <h3>📋 公告列表</h3>
                                    {announcements.length === 0 ? (
                                        <p style={{ color: '#999' }}>暂无公告</p>
                                    ) : (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    <th>标题</th>
                                                    <th>发布时间</th>
                                                    <th>操作</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {announcements.map(ann => (
                                                    <tr key={ann._id}>
                                                        <td>{ann.title}</td>
                                                        <td>{new Date(ann.createdAt).toLocaleDateString('zh-CN')}</td>
                                                        <td className="actions">
                                                            <button
                                                                className="btn btn-danger btn-small"
                                                                onClick={() => handleDeleteAnnouncement(ann._id)}
                                                                disabled={loading}
                                                            >
                                                                删除
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>

                                {/* 委托管理 */}
                                <div className="admin-form">
                                    <h3>🎯 委托管理</h3>
                                    {commissions.length === 0 ? (
                                        <p style={{ color: '#999' }}>暂无委托</p>
                                    ) : (
                                        <table className="admin-table">
                                            <thead>
                                                <tr>
                                                    <th>标题</th>
                                                    <th>状态</th>
                                                    <th>提交人</th>
                                                    <th>提交时间</th>
                                                    <th>操作</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {commissions.map(comm => (
                                                    <tr key={comm._id}>
                                                        <td>{comm.title}</td>
                                                        <td>
                                                            <span className={`commission-status ${comm.status}`}>
                                                                {comm.status === 'pending' && '待处理'}
                                                                {comm.status === 'accepted' && '已接受'}
                                                                {comm.status === 'completed' && '已完成'}
                                                            </span>
                                                        </td>
                                                        <td>{comm.userName}</td>
                                                        <td>{new Date(comm.createdAt).toLocaleDateString('zh-CN')}</td>
                                                        <td className="actions">
                                                            {comm.status === 'pending' && (
                                                                <button
                                                                    className="btn btn-success btn-small"
                                                                    onClick={() => handleAcceptCommission(comm._id)}
                                                                    disabled={loading}
                                                                    style={{ marginRight: '0.5rem' }}
                                                                >
                                                                    接受
                                                                </button>
                                                            )}
                                                            {comm.status === 'accepted' && (
                                                                <button
                                                                    className="btn btn-warning btn-small"
                                                                    onClick={() => handleCompleteCommission(comm._id)}
                                                                    disabled={loading}
                                                                    style={{ marginRight: '0.5rem' }}
                                                                >
                                                                    完成
                                                                </button>
                                                            )}
                                                            <button
                                                                className="btn btn-danger btn-small"
                                                                onClick={() => handleDeleteCommission(comm._id)}
                                                                disabled={loading}
                                                            >
                                                                删除
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            </>
                        )}
                    </section>
                )}
            </div>
        </div>
    );
}

ReactDOM.render(<App />, document.getElementById('root'));
