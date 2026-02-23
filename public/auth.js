const API_BASE = 'https://www.akiiscooking.top/api';

const state = {
    mode: 'login', // login | register
    loading: false,
    message: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
};

function render() {
    document.getElementById('root').innerHTML = `
        <a href="index.html" class="back-link">← 返回首页</a>

        <div class="auth-container">
            <div class="auth-tabs">
                <div class="auth-tab ${state.mode === 'login' ? 'active' : ''}" onclick="setMode('login')">
                    登录
                </div>
                <div class="auth-tab ${state.mode === 'register' ? 'active' : ''}" onclick="setMode('register')">
                    注册
                </div>
            </div>

            ${state.message ? `
                <div class="${state.message.includes('失败') || state.message.includes('错误') ? 'error-message' : 'success-message'}">
                    ${state.message}
                </div>
            ` : ''}

            <h2 class="auth-title">${state.mode === 'login' ? '欢迎回来' : '创建账户'}</h2>

            <form id="authForm" onsubmit="handleSubmit(event)">
                ${state.mode === 'register' ? `
                    <div class="form-group">
                        <label>用户名 *</label>
                        <input
                            type="text"
                            placeholder="请输入用户名"
                            value="${state.username}"
                            onchange="state.username = this.value"
                            required
                        />
                    </div>
                ` : ''}

                <div class="form-group">
                    <label>邮箱 *</label>
                    <input
                        type="email"
                        placeholder="请输入邮箱"
                        value="${state.email}"
                        onchange="state.email = this.value"
                        required
                    />
                </div>

                <div class="form-group">
                    <label>密码 *</label>
                    <input
                        type="password"
                        placeholder="请输入密码 (至少6位)"
                        value="${state.password}"
                        onchange="state.password = this.value"
                        required
                        minlength="6"
                    />
                </div>

                ${state.mode === 'register' ? `
                    <div class="form-group">
                        <label>确认密码 *</label>
                        <input
                            type="password"
                            placeholder="请再次输入密码"
                            value="${state.confirmPassword}"
                            onchange="state.confirmPassword = this.value"
                            required
                            minlength="6"
                        />
                    </div>
                ` : ''}

                <button type="submit" class="btn btn-primary" style="width: 100%;" ${state.loading ? 'disabled' : ''}>
                    ${state.loading ? '处理中...' : (state.mode === 'login' ? '登录' : '注册')}
                </button>
            </form>
        </div>
    `;
}

function setMode(mode) {
    state.mode = mode;
    state.message = '';
    render();
}

function showMessage(msg, isSuccess) {
    state.message = msg;
    setTimeout(() => {
        state.message = '';
        render();
    }, 3000);
}

async function handleSubmit(e) {
    e.preventDefault();

    if (state.mode === 'register') {
        // 注册验证
        if (state.password !== state.confirmPassword) {
            showMessage('两次密码不一致', false);
            return;
        }
        if (state.password.length < 6) {
            showMessage('密码至少6位', false);
            return;
        }
        await handleRegister();
    } else {
        await handleLogin();
    }
}

async function handleRegister() {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: state.username,
                email: state.email,
                password: state.password
            })
        });

        const data = await res.json();

        if (data.success) {
            // 保存token和用户信息
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            showMessage('注册成功!', true);

            // 2秒后跳转到首页
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        } else {
            showMessage(data.error || '注册失败', false);
        }
    } catch (error) {
        showMessage('网络错误,请稍后重试', false);
    }

    state.loading = false;
    render();
}

async function handleLogin() {
    state.loading = true;
    render();

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: state.email,
                password: state.password
            })
        });

        const data = await res.json();

        if (data.success) {
            // 保存token和用户信息
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            showMessage('登录成功!', true);

            // 2秒后跳转到首页
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
        } else {
            showMessage(data.error || '登录失败', false);
        }
    } catch (error) {
        showMessage('网络错误,请稍后重试', false);
    }

    state.loading = false;
    render();
}

// 初始化
render();
