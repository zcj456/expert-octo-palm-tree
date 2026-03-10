// 课程系统
const Courses = {
    // 初始化
    init: function() {
        this.loadCourses();
        this.setupEventListeners();
        this.updateStats();
    },
    
    // 加载课程
    loadCourses: function() {
        const courses = Auth.getCourses();
        const courseList = document.getElementById('courseList');
        
        if (!courseList) return;
        
        if (courses.length === 0) {
            Utils.showEmptyState(courseList, '暂无课程');
            return;
        }
        
        courseList.innerHTML = '';
        
        courses.forEach(course => {
            const courseCard = this.createCourseCard(course);
            courseList.appendChild(courseCard);
        });
    },
    
    // 创建课程卡片
    createCourseCard: function(course) {
        const card = document.createElement('div');
        card.className = 'course-card';
        card.dataset.courseId = course.id;
        card.dataset.category = this.getCourseCategory(course.title);
        
        const currentUser = Auth.getCurrentUser();
        const hasPurchased = currentUser ? Auth.hasPurchased(currentUser.id, course.id) : false;
        
        card.innerHTML = `
            <div class="course-image" style="background-color: ${course.coverColor || '#ff6b35'}">
                <i class="fas fa-brain"></i>
            </div>
            <div class="course-content">
                <h3>${course.title}</h3>
                <p class="course-description">${course.description || '暂无描述'}</p>
                <div class="course-meta">
                    <span class="chapters">
                        <i class="fas fa-play-circle"></i> ${course.chapters ? course.chapters.length : 0} 章节
                    </span>
                    <span class="price">${Utils.formatPrice(course.price)}</span>
                </div>
                ${hasPurchased ? 
                    '<button class="btn btn-success buy-btn" onclick="Courses.viewCourse(\'' + course.id + '\')">已购买，开始学习</button>' :
                    '<button class="btn btn-primary buy-btn" onclick="Courses.showCourseDetail(\'' + course.id + '\')">查看详情</button>'
                }
            </div>
        `;
        
        return card;
    },
    
    // 获取课程分类
    getCourseCategory: function(title) {
        if (title.includes('焦虑')) return 'anxiety';
        if (title.includes('压力')) return 'stress';
        if (title.includes('关系')) return 'relationship';
        return 'other';
    },
    
    // 显示课程详情
    showCourseDetail: function(courseId) {
        const course = Auth.getCourse(courseId);
        if (!course) return;
        
        const currentUser = Auth.getCurrentUser();
        const hasPurchased = currentUser ? Auth.hasPurchased(currentUser.id, courseId) : false;
        
        const modal = document.getElementById('courseModal');
        const detail = document.getElementById('courseDetail');
        
        detail.innerHTML = `
            <div class="course-detail">
                <div class="course-header">
                    <h2>${course.title}</h2>
                    <div class="course-price">${Utils.formatPrice(course.price)}</div>
                </div>
                
                <div class="course-info">
                    <p>${course.description}</p>
                    
                    <div class="course-stats">
                        <div class="stat-item">
                            <i class="fas fa-play-circle"></i>
                            <span>${course.chapters ? course.chapters.length : 0} 个章节</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-clock"></i>
                            <span>约 ${course.chapters ? course.chapters.length * 25 : 60} 分钟</span>
                        </div>
                        <div class="stat-item">
                            <i class="fas fa-users"></i>
                            <span>已有 ${Math.floor(Math.random() * 100) + 50} 人学习</span>
                        </div>
                    </div>
                    
                    ${course.chapters && course.chapters.length > 0 ? `
                        <div class="course-chapters">
                            <h3>课程大纲</h3>
                            <ul>
                                ${course.chapters.map((chapter, index) => `
                                    <li>
                                        <span class="chapter-number">第${index + 1}章</span>
                                        <span class="chapter-title">${chapter.title}</span>
                                        <span class="chapter-duration">${chapter.duration || '15:00'}</span>
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                    ` : ''}
                </div>
                
                <div class="course-actions">
                    ${hasPurchased ? 
                        `<button class="btn btn-success" onclick="Courses.viewCourse('${courseId}')">开始学习</button>
                         <p class="purchase-status">✅ 您已购买此课程</p>` :
                        `<button class="btn btn-primary" onclick="Courses.prepareOrder('${courseId}')">立即购买</button>
                         <button class="btn btn-secondary" onclick="Courses.showTrial('${courseId}')">免费试看</button>`
                    }
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
        this.setupModalClose(modal);
    },
    
    // 准备订单
    prepareOrder: function(courseId) {
        const currentUser = Auth.getCurrentUser();
        
        if (!currentUser) {
            Utils.confirm('请先登录才能购买课程', (confirmed) => {
                if (confirmed) {
                    window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname);
                }
            });
            return;
        }
        
        const course = Auth.getCourse(courseId);
        if (!course) return;
        
        // 创建订单
        const orderResult = Auth.createOrder(courseId, currentUser.id);
        if (!orderResult.success) {
            Utils.showMessage(orderResult.message, 'danger');
            return;
        }
        
        // 显示确认订单弹窗
        this.showOrderConfirm(orderResult.order);
    },
    
    // 显示确认订单
    showOrderConfirm: function(order) {
        const course = Auth.getCourse(order.courseId);
        const modal = document.getElementById('orderModal');
        const detail = document.getElementById('orderDetail');
        
        detail.innerHTML = `
            <div class="order-confirm">
                <h2>确认订单</h2>
                
                <div class="order-summary">
                    <div class="summary-item">
                        <span>课程名称：</span>
                        <strong>${order.courseTitle}</strong>
                    </div>
                    <div class="summary-item">
                        <span>订单编号：</span>
                        <code>${order.orderNumber}</code>
                    </div>
                    <div class="summary-item">
                        <span>订单金额：</span>
                        <strong class="price">${Utils.formatPrice(order.amount)}</strong>
                    </div>
                    <div class="summary-item">
                        <span>下单时间：</span>
                        <span>${Utils.formatDate(order.createdAt)}</span>
                    </div>
                </div>
                
                <div class="payment-methods">
                    <h3>选择支付方式</h3>
                    <div class="payment-options">
                        <label class="payment-option">
                            <input type="radio" name="paymentMethod" value="模拟支付" checked>
                            <div class="payment-icon">
                                <i class="fas fa-credit-card"></i>
                                <span>模拟支付</span>
                            </div>
                        </label>
                        <label class="payment-option">
                            <input type="radio" name="paymentMethod" value="微信支付">
                            <div class="payment-icon">
                                <i class="fab fa-weixin"></i>
                                <span>微信支付</span>
                            </div>
                        </label>
                        <label class="payment-option">
                            <input type="radio" name="paymentMethod" value="支付宝">
                            <div class="payment-icon">
                                <i class="fab fa-alipay"></i>
                                <span>支付宝</span>
                            </div>
                        </label>
                    </div>
                </div>
                
                <div class="order-actions">
                    <button class="btn btn-primary" onclick="Courses.processPayment('${order.id}')">确认支付</button>
                    <button class="btn btn-secondary close-modal">取消订单</button>
                </div>
                
                <p class="notice">注意：此支付为模拟支付，不会产生真实费用</p>
            </div>
        `;
        
        modal.style.display = 'block';
        this.setupModalClose(modal);
    },
    
    // 处理支付
    processPayment: function(orderId) {
        const paymentResult = Auth.simulatePayment(orderId);
        
        if (paymentResult.success) {
            // 显示支付成功弹窗
            this.showPaymentSuccess(paymentResult.order);
        } else {
            Utils.showMessage(paymentResult.message, 'danger');
        }
    },
    
    // 显示支付成功
    showPaymentSuccess: function(order) {
        const modal = document.getElementById('paymentModal');
        const detail = document.getElementById('paymentDetail');
        
        detail.innerHTML = `
            <div class="payment-success">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>支付成功！</h2>
                
                <div class="success-details">
                    <p><strong>课程已解锁</strong></p>
                    <p>订单号：${order.orderNumber}</p>
                    <p>支付金额：${Utils.formatPrice(order.amount)}</p>
                    <p>支付时间：${Utils.formatDate(order.paidAt)}</p>
                </div>
                
                <div class="success-actions">
                    <button class="btn btn-success" onclick="Courses.viewCourse('${order.courseId}')">立即学习</button>
                    <button class="btn btn-secondary" onclick="Courses.redirectToUserCenter()">查看订单</button>
                </div>
                
                <p class="success-message">课程已添加到您的已购课程列表，可以随时学习</p>
            </div>
        `;
        
        // 关闭其他弹窗
        document.getElementById('courseModal').style.display = 'none';
        document.getElementById('orderModal').style.display = 'none';
        modal.style.display = 'block';
        
        // 更新课程列表
        this.loadCourses();
        
        // 5秒后自动关闭
        setTimeout(() => {
            modal.style.display = 'none';
        }, 5000);
    },
    
    // 查看课程
    viewCourse: function(courseId) {
        const currentUser = Auth.getCurrentUser();
        
        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        if (!Auth.hasPurchased(currentUser.id, courseId)) {
            Utils.showMessage('请先购买此课程', 'warning');
            this.showCourseDetail(courseId);
            return;
        }
        
        // 跳转到课程学习页面
        window.location.href = `course-learning.html?id=${courseId}`;
    },
    
    // 显示试看
    showTrial: function(courseId) {
        const course = Auth.getCourse(courseId);
        
        const modal = document.getElementById('courseModal');
        const detail = document.getElementById('courseDetail');
        
        detail.innerHTML = `
            <div class="course-detail">
                <div class="course-header">
                    <h2>${course.title} - 免费试看</h2>
                </div>
                
                <div class="trial-content">
                    <div class="video-container">
                        <div class="video-placeholder">
                            <i class="fas fa-play-circle"></i>
                            <p>第一章试看内容</p>
                        </div>
                    </div>
                    
                    <div class="trial-info">
                        <h3>试看内容说明</h3>
                        <ul>
                            <li>可以观看课程的第一章内容</li>
                            <li>试看时长约5-10分钟</li>
                            <li>完整课程包含 ${course.chapters ? course.chapters.length : 0} 个章节</li>
                            <li>购买后解锁全部内容和学习资料</li>
                        </ul>
                        
                        <div class="trial-limitation">
                            <p><i class="fas fa-info-circle"></i> 试看限制：只能观看第一章内容</p>
                        </div>
                    </div>
                </div>
                
                <div class="trial-actions">
                    <button class="btn btn-primary" onclick="Courses.prepareOrder('${courseId}')">购买完整课程</button>
                    <button class="btn btn-secondary close-modal">关闭试看</button>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
        this.setupModalClose(modal);
    },
    
    // 重定向到用户中心
    redirectToUserCenter: function() {
        window.location.href = 'user-center.html';
    },
    
    // 设置弹窗关闭
    setupModalClose: function(modal) {
        const closeButtons = modal.querySelectorAll('.close-modal');
        closeButtons.forEach(btn => {
            btn.onclick = function() {
                modal.style.display = 'none';
            };
        });
        
        // 点击外部关闭
        window.onclick = function(event) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 筛选按钮
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                this.filterCourses(filter);
            });
        });
    },
    
    // 筛选课程
    filterCourses: function(filter) {
        const courseCards = document.querySelectorAll('.course-card');
        
        courseCards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    },
    
    // 更新统计
    updateStats: function() {
        Auth.updateStats();
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    Courses.init();
});

// 导出全局变量
window.Courses = Courses;