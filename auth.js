// 认证系统
const Auth = {
    // 存储键
    STORAGE_KEYS: {
        USERS: 'qiming_users',
        CURRENT_USER: 'qiming_current_user',
        ORDERS: 'qiming_orders',
        COURSES: 'qiming_courses',
        PURCHASES: 'qiming_purchases',
        CONSULTATIONS: 'qiming_consultations'
    },
    
    // 初始化数据
    init: function() {
        // 初始化默认数据
        if (!this.getUsers().length) {
            const defaultUsers = [
                {
                    id: 'admin_001',
                    username: 'admin',
                    email: 'admin@qiming.com',
                    password: this.hashPassword('qiming123'),
                    role: 'admin',
                    createdAt: new Date().toISOString(),
                    fullName: '系统管理员'
                }
            ];
            localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
        }
        
        if (!this.getCourses().length) {
            const defaultCourses = [
                {
                    id: 'course_001',
                    title: '焦虑情绪管理课程',
                    description: '系统学习如何管理焦虑情绪，提升心理韧性',
                    price: 299.00,
                    coverColor: '#ff6b35',
                    chapters: [
                        { id: 'ch_001', title: '焦虑情绪识别', duration: '15:30' },
                        { id: 'ch_002', title: '呼吸放松训练', duration: '20:15' },
                        { id: 'ch_003', title: '认知重构技巧', duration: '25:40' }
                    ],
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'course_002',
                    title: '职场压力应对策略',
                    description: '掌握职场压力管理技巧，提升工作效率',
                    price: 399.00,
                    coverColor: '#1a5276',
                    chapters: [
                        { id: 'ch_004', title: '压力源识别', duration: '18:20' },
                        { id: 'ch_005', title: '时间管理方法', duration: '22:10' },
                        { id: 'ch_006', title: '沟通技巧提升', duration: '30:45' }
                    ],
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'course_003',
                    title: '亲密关系沟通指南',
                    description: '学习健康亲密关系的建立与维护',
                    price: 499.00,
                    coverColor: '#f39c12',
                    chapters: [
                        { id: 'ch_007', title: '有效沟通技巧', duration: '28:15' },
                        { id: 'ch_008', title: '冲突解决策略', duration: '32:30' },
                        { id: 'ch_009', title: '情感连接建立', duration: '35:20' }
                    ],
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.STORAGE_KEYS.COURSES, JSON.stringify(defaultCourses));
        }
        
        // 更新导航栏状态
        this.updateNavbar();
    },
    
    // 密码哈希（简单实现）
    hashPassword: function(password) {
        // 实际应用中应该使用更安全的哈希算法
        return btoa(password); // 仅用于演示
    },
    
    // 注册用户
    register: function(userData) {
        const users = this.getUsers();
        
        // 检查用户名是否已存在
        if (users.find(u => u.username === userData.username)) {
            return { success: false, message: '用户名已存在' };
        }
        
        // 检查邮箱是否已存在
        if (users.find(u => u.email === userData.email)) {
            return { success: false, message: '邮箱已存在' };
        }
        
        const newUser = {
            id: 'user_' + Date.now(),
            username: userData.username,
            email: userData.email,
            password: this.hashPassword(userData.password),
            role: 'user',
            fullName: userData.fullName || '',
            phone: userData.phone || '',
            createdAt: new Date().toISOString(),
            lastLogin: null
        };
        
        users.push(newUser);
        localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users));
        
        return { success: true, user: newUser };
    },
    
    // 登录
    login: function(username, password) {
        const users = this.getUsers();
        const hashedPassword = this.hashPassword(password);
        
        const user = users.find(u => 
            (u.username === username || u.email === username) && 
            u.password === hashedPassword
        );
        
        if (user) {
            // 更新最后登录时间
            user.lastLogin = new Date().toISOString();
            localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users));
            
            // 保存当前用户
            const sessionUser = { ...user };
            delete sessionUser.password; // 不保存密码
            localStorage.setItem(this.STORAGE_KEYS.CURRENT_USER, JSON.stringify(sessionUser));
            
            // 更新导航栏
            this.updateNavbar();
            
            return { success: true, user: sessionUser };
        }
        
        return { success: false, message: '用户名或密码错误' };
    },
    
    // 退出登录
    logout: function() {
        localStorage.removeItem(this.STORAGE_KEYS.CURRENT_USER);
        this.updateNavbar();
        return { success: true };
    },
    
    // 获取当前用户
    getCurrentUser: function() {
        const userStr = localStorage.getItem(this.STORAGE_KEYS.CURRENT_USER);
        return userStr ? JSON.parse(userStr) : null;
    },
    
    // 检查是否已登录
    isLoggedIn: function() {
        return this.getCurrentUser() !== null;
    },
    
    // 检查是否是管理员
    isAdmin: function() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    },
    
    // 获取所有用户
    getUsers: function() {
        const usersStr = localStorage.getItem(this.STORAGE_KEYS.USERS);
        return usersStr ? JSON.parse(usersStr) : [];
    },
    
    // 获取所有课程
    getCourses: function() {
        const coursesStr = localStorage.getItem(this.STORAGE_KEYS.COURSES);
        return coursesStr ? JSON.parse(coursesStr) : [];
    },
    
    // 获取课程详情
    getCourse: function(courseId) {
        const courses = this.getCourses();
        return courses.find(c => c.id === courseId);
    },
    
    // 创建订单
    createOrder: function(courseId, userId, paymentMethod = '模拟支付') {
        const course = this.getCourse(courseId);
        if (!course) {
            return { success: false, message: '课程不存在' };
        }
        
        const orders = this.getOrders();
        const orderId = 'order_' + Date.now();
        
        const order = {
            id: orderId,
            courseId: courseId,
            courseTitle: course.title,
            userId: userId,
            amount: course.price,
            status: 'pending', // pending, paid, completed, cancelled
            paymentMethod: paymentMethod,
            orderNumber: 'QM' + Date.now().toString().slice(-8),
            createdAt: new Date().toISOString(),
            paidAt: null,
            paymentStatus: 'unpaid' // unpaid, paid, failed
        };
        
        orders.push(order);
        localStorage.setItem(this.STORAGE_KEYS.ORDERS, JSON.stringify(orders));
        
        return { success: true, order: order };
    },
    
    // 获取订单
    getOrders: function() {
        const ordersStr = localStorage.getItem(this.STORAGE_KEYS.ORDERS);
        return ordersStr ? JSON.parse(ordersStr) : [];
    },
    
    // 获取用户订单
    getUserOrders: function(userId) {
        const orders = this.getOrders();
        return orders.filter(o => o.userId === userId);
    },
    
    // 模拟支付
    simulatePayment: function(orderId) {
        const orders = this.getOrders();
        const orderIndex = orders.findIndex(o => o.id === orderId);
        
        if (orderIndex === -1) {
            return { success: false, message: '订单不存在' };
        }
        
        const order = orders[orderIndex];
        order.status = 'paid';
        order.paymentStatus = 'paid';
        order.paidAt = new Date().toISOString();
        
        // 解锁课程
        this.unlockCourse(order.userId, order.courseId);
        
        orders[orderIndex] = order;
        localStorage.setItem(this.STORAGE_KEYS.ORDERS, JSON.stringify(orders));
        
        return { success: true, order: order };
    },
    
    // 解锁课程
    unlockCourse: function(userId, courseId) {
        const purchases = this.getPurchases();
        
        // 检查是否已购买
        if (!purchases.find(p => p.userId === userId && p.courseId === courseId)) {
            purchases.push({
                id: 'purchase_' + Date.now(),
                userId: userId,
                courseId: courseId,
                unlockedAt: new Date().toISOString(),
                progress: 0,
                lastWatched: null
            });
            
            localStorage.setItem(this.STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
        }
        
        return { success: true };
    },
    
    // 获取用户已购课程
    getUserPurchases: function(userId) {
        const purchases = this.getPurchases();
        return purchases.filter(p => p.userId === userId);
    },
    
    // 获取购买记录
    getPurchases: function() {
        const purchasesStr = localStorage.getItem(this.STORAGE_KEYS.PURCHASES);
        return purchasesStr ? JSON.parse(purchasesStr) : [];
    },
    
    // 检查用户是否已购买课程
    hasPurchased: function(userId, courseId) {
        const purchases = this.getPurchases();
        return purchases.some(p => p.userId === userId && p.courseId === courseId);
    },
    
    // 更新导航栏
    updateNavbar: function() {
        const user = this.getCurrentUser();
        const loginLink = document.getElementById('loginLink');
        const userCenterLink = document.getElementById('userCenterLink');
        const adminLink = document.getElementById('adminLink');
        
        if (loginLink && userCenterLink) {
            if (user) {
                loginLink.innerHTML = '<i class="fas fa-sign-out-alt"></i> 退出';
                loginLink.href = '#logout';
                loginLink.onclick = (e) => {
                    e.preventDefault();
                    this.logout();
                    window.location.href = 'index.html';
                };
                
                userCenterLink.innerHTML = `<i class="fas fa-user"></i> ${user.username}`;
                userCenterLink.href = 'user-center.html';
                
                if (adminLink && user.role === 'admin') {
                    adminLink.style.display = 'block';
                }
            } else {
                loginLink.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录';
                loginLink.href = 'login.html';
                loginLink.onclick = null;
                
                userCenterLink.innerHTML = '<i class="fas fa-user"></i> 用户中心';
                userCenterLink.href = 'login.html';
                
                if (adminLink) {
                    adminLink.style.display = 'none';
                }
            }
        }
    },
    
    // 更新系统统计
    updateStats: function() {
        const users = this.getUsers();
        const courses = this.getCourses();
        const orders = this.getOrders();
        const purchases = this.getPurchases();
        
        const userCount = document.getElementById('userCount');
        const courseCount = document.getElementById('courseCount');
        const learningCount = document.getElementById('learningCount');
        const orderCount = document.getElementById('orderCount');
        
        if (userCount) userCount.textContent = users.length;
        if (courseCount) courseCount.textContent = courses.length;
        if (learningCount) learningCount.textContent = purchases.length;
        if (orderCount) orderCount.textContent = orders.filter(o => o.status === 'paid').length;
    }
};

// 初始化认证系统
document.addEventListener('DOMContentLoaded', function() {
    Auth.init();
});

// 导出全局变量
window.Auth = Auth;