// 用户中心系统
const UserCenter = {
    // 初始化
    init: function() {
        // 检查登录状态
        if (!Auth.isLoggedIn()) {
            window.location.href = 'login.html';
            return;
        }
        
        this.loadUserProfile();
        this.setupEventListeners();
        this.loadPurchasedCourses();
        this.loadOrders();
        this.loadLearningRecords();
        this.loadProfileForm();
    },
    
    // 加载用户信息
    loadUserProfile: function() {
        const user = Auth.getCurrentUser();
        const profileDiv = document.getElementById('userProfile');
        
        if (!user || !profileDiv) return;
        
        const joinDate = new Date(user.createdAt || new Date().toISOString());
        const joinYear = joinDate.getFullYear();
        const joinMonth = joinDate.getMonth() + 1;
        
        profileDiv.innerHTML = `
            <div class="profile-header">
                <div class="avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div class="profile-info">
                    <h2>${user.fullName || user.username}</h2>
                    <p class="username">@${user.username}</p>
                    <div class="profile-stats">
                        <span><i class="fas fa-calendar"></i> ${joinYear}年${joinMonth}月加入</span>
                        <span><i class="fas fa-crown"></i> ${user.role === 'admin' ? '管理员' : '普通用户'}</span>
                    </div>
                </div>
            </div>
        `;
    },
    
    // 加载已购课程
    loadPurchasedCourses: function() {
        const user = Auth.getCurrentUser();
        const purchasedDiv = document.getElementById('purchasedCourses');
        
        if (!purchasedDiv) return;
        
        const purchases = Auth.getUserPurchases(user.id);
        
        if (purchases.length === 0) {
            Utils.showEmptyState(purchasedDiv, '您还没有购买任何课程');
            return;
        }
        
        purchasedDiv.innerHTML = '';
        const courses = Auth.getCourses();
        
        purchases.forEach(purchase => {
            const course = courses.find(c => c.id === purchase.courseId);
            if (!course) return;
            
            const card = document.createElement('div');
            card.className = 'course-card';
            
            const progress = purchase.progress || 0;
            const progressColor = progress >= 100 ? 'var(--success-color)' : 
                                 progress >= 50 ? 'var(--warning-color)' : 
                                 'var(--primary-color)';
            
            card.innerHTML = `
                <div class="course-image" style="background-color: ${course.coverColor || '#ff6b35'}">
                    <i class="fas fa-brain"></i>
                </div>
                <div class="course-content">
                    <h3>${course.title}</h3>
                    <div class="progress-section">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%; background-color: ${progressColor};"></div>
                        </div>
                        <span class="progress-text">${progress}% 完成</span>
                    </div>
                    <div class="course-actions">
                        <button class="btn btn-success" onclick="UserCenter.startLearning('${course.id}')">
                            ${progress === 0 ? '开始学习' : '继续学习'}
                        </button>
                        <button class="btn btn-secondary" onclick="UserCenter.viewCourseDetails('${course.id}')">查看详情</button>
                    </div>
                    ${purchase.lastWatched ? `
                        <p class="last-watched">
                            <i class="fas fa-clock"></i> 上次学习: ${Utils.formatDate(purchase.lastWatched, 'MM-DD HH:mm')}
                        </p>
                    ` : ''}
                </div>
            `;
            
            purchasedDiv.appendChild(card);
        });
    },
    
    // 加载订单
    loadOrders: function() {
        const user = Auth.getCurrentUser();
        const ordersTable = document.getElementById('ordersTable');
        
        if (!ordersTable) return;
        
        const tbody = ordersTable.querySelector('tbody');
        const orders = Auth.getUserOrders(user.id);
        
        if (orders.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>暂无订单记录</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = '';
        
        orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        orders.forEach(order => {
            const row = document.createElement('tr');
            
            const statusMap = {
                'pending': { text: '待支付', class: 'warning' },
                'paid': { text: '已支付', class: 'success' },
                'completed': { text: '已完成', class: 'info' },
                'cancelled': { text: '已取消', class: 'danger' }
            };
            
            const status = statusMap[order.status] || { text: order.status, class: 'secondary' };
            
            row.innerHTML = `
                <td><code>${order.orderNumber}</code></td>
                <td>${order.courseTitle}</td>
                <td>${Utils.formatPrice(order.amount)}</td>
                <td><span class="status-badge ${status.class}">${status.text}</span></td>
                <td>${Utils.formatDate(order.createdAt, 'YYYY-MM-DD HH:mm')}</td>
                <td>
                    ${order.status === 'paid' || order.status === 'completed' ? 
                        `<button class="btn btn-sm btn-success" onclick="UserCenter.viewCourse('${order.courseId}')">学习</button>` : 
                        order.status === 'pending' ?
                        `<button class="btn btn-sm btn-primary" onclick="UserCenter.continuePayment('${order.id}')">继续支付</button>
                         <button class="btn btn-sm btn-secondary" onclick="UserCenter.cancelOrder('${order.id}')">取消</button>` :
                        ''
                    }
                    <button class="btn btn-sm btn-secondary" onclick="UserCenter.viewOrderDetails('${order.id}')">详情</button>
                </td>
            `;
            
            tbody.appendChild(row);
        });
    },
    
    // 加载学习记录
    loadLearningRecords: function() {
        this.updateLearningStats();
        this.loadRecentLearning();
    },
    
    // 更新学习统计
    updateLearningStats: function() {
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        
        // 计算总学习时长
        let totalMinutes = 0;
        purchases.forEach(p => {
            totalMinutes += (p.progress || 0) * 2; // 假设每1%进度需要2分钟
        });
        const totalHours = Math.round(totalMinutes / 60);
        
        // 计算已学课程
        const completedCourses = purchases.filter(p => (p.progress || 0) >= 100).length;
        
        // 计算平均进度
        const averageProgress = purchases.length > 0 ? 
            Math.round(purchases.reduce((sum, p) => sum + (p.progress || 0), 0) / purchases.length) : 0;
        
        // 更新UI
        const totalTimeEl = document.getElementById('totalLearningTime');
        const completedEl = document.getElementById('completedCourses');
        const progressEl = document.getElementById('averageProgress');
        
        if (totalTimeEl) totalTimeEl.textContent = totalHours + ' 小时';
        if (completedEl) completedEl.textContent = completedCourses + ' 门';
        if (progressEl) progressEl.textContent = averageProgress + '%';
    },
    
    // 加载最近学习
    loadRecentLearning: function() {
        const recentDiv = document.getElementById('recentLearning');
        if (!recentDiv) return;
        
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        const courses = Auth.getCourses();
        
        // 按最后观看时间排序
        const recentPurchases = purchases
            .filter(p => p.lastWatched)
            .sort((a, b) => new Date(b.lastWatched) - new Date(a.lastWatched))
            .slice(0, 5);
        
        if (recentPurchases.length === 0) {
            Utils.showEmptyState(recentDiv, '暂无学习记录');
            return;
        }
        
        recentDiv.innerHTML = '';
        
        recentPurchases.forEach(purchase => {
            const course = courses.find(c => c.id === purchase.courseId);
            if (!course) return;
            
            const item = document.createElement('div');
            item.className = 'learning-item';
            
            item.innerHTML = `
                <div class="learning-course">
                    <div class="course-icon" style="background-color: ${course.coverColor || '#ff6b35'}">
                        <i class="fas fa-brain"></i>
                    </div>
                    <div class="learning-info">
                        <h4>${course.title}</h4>
                        <div class="learning-progress">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${purchase.progress || 0}%;"></div>
                            </div>
                            <span>${purchase.progress || 0}%</span>
                        </div>
                        <p class="learning-time">
                            <i class="fas fa-clock"></i> 
                            最后学习: ${Utils.formatDate(purchase.lastWatched, 'MM-DD HH:mm')}
                        </p>
                    </div>
                </div>
                <button class="btn btn-sm btn-primary" onclick="UserCenter.continueLearning('${course.id}')">
                    继续学习
                </button>
            `;
            
            recentDiv.appendChild(item);
        });
    },
    
    // 加载个人资料表单
    loadProfileForm: function() {
        const user = Auth.getCurrentUser();
        
        const fullName = document.getElementById('fullName');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const bio = document.getElementById('bio');
        
        if (fullName) fullName.value = user.fullName || '';
        if (email) email.value = user.email || '';
        if (phone) phone.value = user.phone || '';
        if (bio) bio.value = user.bio || '';
        
        // 设置表单提交事件
        const form = document.getElementById('profileForm');
        if (form) {
            form.onsubmit = (e) => {
                e.preventDefault();
                this.updateProfile();
            };
        }
    },
    
    // 更新个人资料
    updateProfile: function() {
        const user = Auth.getCurrentUser();
        const users = Auth.getUsers();
        
        const userIndex = users.findIndex(u => u.id === user.id);
        if (userIndex === -1) return;
        
        const updatedUser = {
            ...users[userIndex],
            fullName: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            bio: document.getElementById('bio').value.trim()
        };
        
        users[userIndex] = updatedUser;
        localStorage.setItem(Auth.STORAGE_KEYS.USERS, JSON.stringify(users));
        
        // 更新当前用户session
        const sessionUser = { ...updatedUser };
        delete sessionUser.password;
        localStorage.setItem(Auth.STORAGE_KEYS.CURRENT_USER, JSON.stringify(sessionUser));
        
        Utils.showMessage('个人资料已更新');
        this.loadUserProfile();
    },
    
    // 开始学习
    startLearning: function(courseId) {
        window.location.href = `course-learning.html?id=${courseId}`;
    },
    
    // 继续学习
    continueLearning: function(courseId) {
        this.startLearning(courseId);
    },
    
    // 查看课程详情
    viewCourseDetails: function(courseId) {
        window.location.href = `course-detail.html?id=${courseId}`;
    },
    
    // 查看课程
    viewCourse: function(courseId) {
        const currentUser = Auth.getCurrentUser();
        
        if (!Auth.hasPurchased(currentUser.id, courseId)) {
            Utils.showMessage('请先购买此课程', 'warning');
            window.location.href = `courses.html#course-${courseId}`;
            return;
        }
        
        this.startLearning(courseId);
    },
    
    // 继续支付
    continuePayment: function(orderId) {
        Utils.confirm('继续支付此订单？', (confirmed) => {
            if (confirmed) {
                const paymentResult = Auth.simulatePayment(orderId);
                if (paymentResult.success) {
                    Utils.showMessage('支付成功！课程已解锁');
                    this.loadOrders();
                    this.loadPurchasedCourses();
                }
            }
        });
    },
    
    // 取消订单
    cancelOrder: function(orderId) {
        Utils.confirm('确定要取消此订单吗？', (confirmed) => {
            if (confirmed) {
                const orders = Auth.getOrders();
                const orderIndex = orders.findIndex(o => o.id === orderId);
                
                if (orderIndex !== -1) {
                    orders[orderIndex].status = 'cancelled';
                    localStorage.setItem(Auth.STORAGE_KEYS.ORDERS, JSON.stringify(orders));
                    Utils.showMessage('订单已取消');
                    this.loadOrders();
                }
            }
        });
    },
    
    // 查看订单详情
    viewOrderDetails: function(orderId) {
        const orders = Auth.getOrders();
        const order = orders.find(o => o.id === orderId);
        
        if (!order) return;
        
        const statusMap = {
            'pending': '待支付',
            'paid': '已支付',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        
        Utils.confirm(`
            <h3>订单详情</h3>
            <p><strong>订单号：</strong>${order.orderNumber}</p>
            <p><strong>课程名称：</strong>${order.courseTitle}</p>
            <p><strong>订单金额：</strong>${Utils.formatPrice(order.amount)}</p>
            <p><strong>支付方式：</strong>${order.paymentMethod}</p>
            <p><strong>订单状态：</strong>${statusMap[order.status] || order.status}</p>
            <p><strong>下单时间：</strong>${Utils.formatDate(order.createdAt)}</p>
            ${order.paidAt ? `<p><strong>支付时间：</strong>${Utils.formatDate(order.paidAt)}</p>` : ''}
        `, () => {});
    },
    
    // 显示修改密码弹窗
    showChangePassword: function() {
        Utils.confirm(`
            <h3>修改密码</h3>
            <div class="form-group">
                <label for="currentPassword">当前密码</label>
                <input type="password" id="currentPassword" class="form-control">
            </div>
            <div class="form-group">
                <label for="newPassword">新密码</label>
                <input type="password" id="newPassword" class="form-control">
            </div>
            <div class="form-group">
                <label for="confirmPassword">确认新密码</label>
                <input type="password" id="confirmPassword" class="form-control">
            </div>
        `, (confirmed) => {
            if (confirmed) {
                const currentPassword = document.getElementById('currentPassword').value;
                const newPassword = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmPassword').value;
                
                if (!currentPassword || !newPassword || !confirmPassword) {
                    Utils.showMessage('请填写所有字段', 'danger');
                    return;
                }
                
                if (newPassword !== confirmPassword) {
                    Utils.showMessage('两次输入的新密码不一致', 'danger');
                    return;
                }
                
                if (newPassword.length < 6) {
                    Utils.showMessage('新密码至少需要6个字符', 'danger');
                    return;
                }
                
                // 这里应该验证当前密码，然后更新密码
                Utils.showMessage('密码修改功能需要后端支持', 'warning');
            }
        });
    },
    
    // 显示退出所有设备弹窗
    showLogoutAll: function() {
        Utils.confirm('确定要退出所有设备吗？您需要重新登录所有设备。', (confirmed) => {
            if (confirmed) {
                Auth.logout();
                window.location.href = '../index.html';
            }
        });
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 标签页切换
        const navButtons = document.querySelectorAll('.nav-btn');
        const tabContents = document.querySelectorAll('.tab-content');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除所有active
                navButtons.forEach(b => b.classList.remove('active'));
                tabContents.forEach(t => t.classList.remove('active'));
                
                // 添加active到当前
                btn.classList.add('active');
                const tabId = btn.dataset.tab + 'Tab';
                const tab = document.getElementById(tabId);
                if (tab) tab.classList.add('active');
            });
        });
        
        // 移动端导航切换
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    UserCenter.init();
});

// 导出全局变量
window.UserCenter = UserCenter;