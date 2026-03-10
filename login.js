// 登录系统
const Login = {
    // 初始化
    init: function() {
        this.setupEventListeners();
        this.checkAutoRedirect();
        
        // 检查URL参数
        const redirect = Utils.getUrlParam('redirect');
        if (redirect) {
            localStorage.setItem('redirectAfterLogin', redirect);
        }
    },
    
    // 检查自动重定向
    checkAutoRedirect: function() {
        // 如果已登录，重定向到首页或目标页面
        if (Auth.isLoggedIn()) {
            const redirectUrl = localStorage.getItem('redirectAfterLogin');
            if (redirectUrl) {
                localStorage.removeItem('redirectAfterLogin');
                window.location.href = redirectUrl;
            } else {
                window.location.href = '../index.html';
            }
            return;
        }
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 标签页切换
        const tabs = document.querySelectorAll('.auth-tab');
        const contents = document.querySelectorAll('.auth-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                
                // 切换标签
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // 切换内容
                contents.forEach(c => c.classList.remove('active'));
                document.getElementById(tabName + 'Content').classList.add('active');
            });
        });
        
        // 登录表单
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
        
        // 注册表单
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
        
        // 忘记密码
        const forgotPassword = document.querySelector('.forgot-password');
        if (forgotPassword) {
            forgotPassword.addEventListener('click', (e) => {
                e.preventDefault();
                this.showForgotPassword();
            });
        }
        
        // 移动端导航
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
    },
    
    // 处理登录
    handleLogin: function() {
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        if (!username || !password) {
            Utils.showMessage('请填写用户名和密码', 'danger');
            return;
        }
        
        const result = Auth.login(username, password);
        
        if (result.success) {
            Utils.showMessage('登录成功！');
            
            // 如果需要记住登录状态
            if (rememberMe) {
                // 这里可以实现更持久的登录状态
            }
            
            // 重定向
            setTimeout(() => {
                this.checkAutoRedirect();
            }, 1000);
        } else {
            Utils.showMessage(result.message || '登录失败', 'danger');
        }
    },
    
    // 处理注册
    handleRegister: function() {
        const username = document.getElementById('registerUsername').value.trim();
        const email = document.getElementById('registerEmail').value.trim();
        const fullName = document.getElementById('registerFullName').value.trim();
        const phone = document.getElementById('registerPhone').value.trim();
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const agreeTerms = document.getElementById('agreeTerms').checked;
        
        // 验证输入
        if (!username || !email || !password || !confirmPassword) {
            Utils.showMessage('请填写所有必填字段', 'danger');
            return;
        }
        
        if (!agreeTerms) {
            Utils.showMessage('请同意用户协议和隐私政策', 'danger');
            return;
        }
        
        // 验证用户名格式
        if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
            Utils.showMessage('用户名格式不正确（4-20位字母、数字、下划线）', 'danger');
            return;
        }
        
        // 验证邮箱格式
        if (!Utils.isValidEmail(email)) {
            Utils.showMessage('邮箱格式不正确', 'danger');
            return;
        }
        
        // 验证手机号格式（如果填写了）
        if (phone && !Utils.isValidPhone(phone)) {
            Utils.showMessage('手机号格式不正确', 'danger');
            return;
        }
        
        // 验证密码
        if (password.length < 6) {
            Utils.showMessage('密码至少需要6个字符', 'danger');
            return;
        }
        
        if (password !== confirmPassword) {
            Utils.showMessage('两次输入的密码不一致', 'danger');
            return;
        }
        
        // 注册用户
        const result = Auth.register({
            username: username,
            email: email,
            password: password,
            fullName: fullName,
            phone: phone
        });
        
        if (result.success) {
            Utils.showMessage('注册成功！即将自动登录');
            
            // 自动登录
            setTimeout(() => {
                const loginResult = Auth.login(username, password);
                if (loginResult.success) {
                    this.checkAutoRedirect();
                }
            }, 1500);
        } else {
            Utils.showMessage(result.message || '注册失败', 'danger');
        }
    },
    
    // 显示忘记密码
    showForgotPassword: function() {
        Utils.confirm(`
            <h3>忘记密码</h3>
            <p>请输入您的注册邮箱，我们将发送重置密码的链接到您的邮箱。</p>
            <div class="form-group">
                <label for="resetEmail">注册邮箱</label>
                <input type="email" id="resetEmail" class="form-control" placeholder="请输入注册邮箱">
            </div>
        `, (confirmed) => {
            if (confirmed) {
                const email = document.getElementById('resetEmail').value.trim();
                
                if (!email) {
                    Utils.showMessage('请输入邮箱地址', 'danger');
                    return;
                }
                
                if (!Utils.isValidEmail(email)) {
                    Utils.showMessage('邮箱格式不正确', 'danger');
                    return;
                }
                
                // 检查邮箱是否存在
                const users = Auth.getUsers();
                const user = users.find(u => u.email === email);
                
                if (!user) {
                    Utils.showMessage('该邮箱未注册', 'danger');
                    return;
                }
                
                Utils.showMessage('重置密码链接已发送到您的邮箱（模拟）', 'success');
            }
        });
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    Login.init();
});

// 导出全局变量
window.Login = Login;