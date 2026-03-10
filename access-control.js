// 权限控制系统
const AccessControl = {
    // 初始化
    init: function() {
        // 获取课程ID
        const courseId = Utils.getUrlParam('id');
        if (!courseId) {
            window.location.href = 'courses.html';
            return;
        }
        
        // 检查课程是否存在
        const course = Auth.getCourse(courseId);
        if (!course) {
            Utils.showMessage('课程不存在', 'danger');
            window.location.href = 'courses.html';
            return;
        }
        
        // 检查用户权限
        this.checkAccess(courseId);
        
        // 设置事件监听器
        this.setupEventListeners();
    },
    
    // 检查访问权限
    checkAccess: function(courseId) {
        const currentUser = Auth.getCurrentUser();
        const course = Auth.getCourse(courseId);
        
        if (!course) return;
        
        let hasAccess = false;
        let accessType = 'none';
        
        if (currentUser) {
            hasAccess = Auth.hasPurchased(currentUser.id, courseId);
            accessType = hasAccess ? 'full' : 'trial';
        } else {
            accessType = 'guest';
        }
        
        // 显示相应内容
        this.displayContent(course, accessType, currentUser);
    },
    
    // 显示内容
    displayContent: function(course, accessType, user) {
        const accessControl = document.getElementById('accessControl');
        const courseContainer = document.getElementById('courseDetailContainer');
        const trialSection = document.getElementById('trialSection');
        const fullAccessSection = document.getElementById('fullAccessSection');
        
        // 显示课程基本信息（所有用户可见）
        if (courseContainer) {
            courseContainer.innerHTML = this.createCourseInfo(course);
            courseContainer.style.display = 'block';
        }
        
        switch (accessType) {
            case 'guest':
                // 未登录用户
                this.showGuestAccess(accessControl, course);
                break;
                
            case 'trial':
                // 已登录但未购买，显示试看
                this.showTrialAccess(accessControl, trialSection, course, user);
                break;
                
            case 'full':
                // 已购买，显示完整内容
                this.showFullAccess(accessControl, fullAccessSection, course, user);
                break;
        }
    },
    
    // 创建课程信息
    createCourseInfo: function(course) {
        return `
            <div class="course-header">
                <h1>${course.title}</h1>
                <div class="course-price">
                    <span class="price">${Utils.formatPrice(course.price)}</span>
                </div>
            </div>
            
            <div class="course-description">
                <h3>课程简介</h3>
                <p>${course.description}</p>
                
                <div class="course-features">
                    <h3>课程特色</h3>
                    <div class="features-grid">
                        <div class="feature-item">
                            <i class="fas fa-play-circle"></i>
                            <h4>视频课程</h4>
                            <p>高清视频讲解，随时回看</p>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-file-pdf"></i>
                            <h4>学习资料</h4>
                            <p>配套讲义、练习题</p>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-comments"></i>
                            <h4>在线答疑</h4>
                            <p>专业老师在线解答</p>
                        </div>
                        <div class="feature-item">
                            <i class="fas fa-certificate"></i>
                            <h4>完成证书</h4>
                            <p>学习完成可获得证书</p>
                        </div>
                    </div>
                </div>
                
                ${course.chapters && course.chapters.length > 0 ? `
                    <div class="course-outline">
                        <h3>课程大纲</h3>
                        <div class="outline-list">
                            ${course.chapters.map((chapter, index) => `
                                <div class="outline-item ${index > 0 ? 'locked' : ''}" data-chapter-index="${index}">
                                    <div class="outline-header">
                                        <span class="chapter-number">第${index + 1}章</span>
                                        <span class="chapter-title">${chapter.title}</span>
                                        <span class="chapter-duration">${chapter.duration || '15:00'}</span>
                                        ${index > 0 ? '<span class="lock-icon"><i class="fas fa-lock"></i></span>' : ''}
                                    </div>
                                    <div class="outline-description">
                                        本章将介绍${chapter.title}的核心内容和实践方法
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    },
    
    // 显示游客访问
    showGuestAccess: function(accessControl, course) {
        if (!accessControl) return;
        
        accessControl.innerHTML = `
            <div class="access-icon">
                <i class="fas fa-lock"></i>
            </div>
            <h2 class="access-title">课程已锁定</h2>
            <p class="access-message">
                您需要登录并购买才能访问完整课程内容。<br>
                登录后可以免费试看第一章内容。
            </p>
            <div class="access-actions">
                <a href="login.html?redirect=${encodeURIComponent(window.location.pathname + '?id=' + course.id)}" class="btn btn-primary">
                    <i class="fas fa-sign-in-alt"></i> 登录/注册
                </a>
                <a href="courses.html" class="btn btn-secondary">
                    <i class="fas fa-arrow-left"></i> 返回课程列表
                </a>
            </div>
        `;
        accessControl.style.display = 'block';
    },
    
    // 显示试看访问
    showTrialAccess: function(accessControl, trialSection, course, user) {
        // 更新权限控制区域
        if (accessControl) {
            accessControl.innerHTML = `
                <div class="permission-status">
                    <span class="permission-dot partial"></span>
                    <strong>试看权限</strong>
                </div>
                <h2 class="access-title">您可以试看第一章内容</h2>
                <p class="access-message">
                    您已登录，但尚未购买本课程。<br>
                    购买后可以解锁全部 ${course.chapters ? course.chapters.length : 0} 个章节。
                </p>
                <div class="access-actions">
                    <button class="btn btn-primary" onclick="AccessControl.preparePurchase('${course.id}')">
                        <i class="fas fa-shopping-cart"></i> 购买课程 (${Utils.formatPrice(course.price)})
                    </button>
                    <button class="btn btn-secondary" onclick="AccessControl.startTrial('${course.id}')">
                        <i class="fas fa-play"></i> 开始试看
                    </button>
                </div>
            `;
            accessControl.style.display = 'block';
        }
        
        // 显示试看区域
        if (trialSection) {
            trialSection.innerHTML = `
                <h3><i class="fas fa-eye"></i> 免费试看</h3>
                <p>您可以免费观看第一章内容，体验课程质量</p>
                
                <div class="trial-content">
                    <h4>第一章试看内容</h4>
                    <div class="preview-content">
                        <p>${course.chapters && course.chapters.length > 0 ? 
                            `第一章「${course.chapters[0].title}」的完整内容将在这里展示。` : 
                            '课程介绍和基础概念'}
                        </p>
                        <div class="video-placeholder" style="background: linear-gradient(135deg, #1a5276, #3498db); color: white; padding: 2rem; border-radius: 5px; margin: 1rem 0;">
                            <i class="fas fa-play-circle" style="font-size: 3rem;"></i>
                            <p>第一章试看视频</p>
                            <p>时长: ${course.chapters && course.chapters[0] ? course.chapters[0].duration || '15:00' : '15:00'}</p>
                        </div>
                    </div>
                    
                    <div class="trial-limitations">
                        <h5>试看限制：</h5>
                        <ul>
                            <li>只能观看第一章内容</li>
                            <li>无法下载学习资料</li>
                            <li>无法参与课后练习</li>
                            <li>无法获得完成证书</li>
                        </ul>
                    </div>
                </div>
            `;
            trialSection.style.display = 'block';
        }
    },
    
    // 显示完整访问
    showFullAccess: function(accessControl, fullAccessSection, course, user) {
        // 更新权限控制区域
        if (accessControl) {
            const purchases = Auth.getUserPurchases(user.id);
            const purchase = purchases.find(p => p.courseId === course.id);
            const progress = purchase ? (purchase.progress || 0) : 0;
            
            accessControl.innerHTML = `
                <div class="permission-status">
                    <span class="permission-dot granted"></span>
                    <strong>已购买 · 进度 ${progress}%</strong>
                </div>
                <h2 class="access-title">您已购买此课程</h2>
                <p class="access-message">
                    您可以访问所有章节内容和学习资料。<br>
                    继续学习或从上次停止的地方开始。
                </p>
                <div class="access-actions">
                    <button class="btn btn-success" onclick="AccessControl.startLearning('${course.id}')">
                        <i class="fas fa-play"></i> ${progress === 0 ? '开始学习' : '继续学习'}
                    </button>
                    <a href="user-center.html" class="btn btn-secondary">
                        <i class="fas fa-user"></i> 用户中心
                    </a>
                </div>
            `;
            accessControl.style.display = 'block';
        }
        
        // 显示完整内容区域
        if (fullAccessSection) {
            fullAccessSection.innerHTML = `
                <div class="full-access-content">
                    <h3><i class="fas fa-unlock"></i> 完整访问权限</h3>
                    
                    <div class="access-features">
                        <div class="feature-card">
                            <i class="fas fa-video"></i>
                            <h4>全部视频</h4>
                            <p>${course.chapters ? course.chapters.length : 0} 个章节完整视频</p>
                        </div>
                        <div class="feature-card">
                            <i class="fas fa-download"></i>
                            <h4>资料下载</h4>
                            <p>配套讲义、练习题等学习资料</p>
                        </div>
                        <div class="feature-card">
                            <i class="fas fa-question-circle"></i>
                            <h4>在线答疑</h4>
                            <p>专业老师在线解答疑问</p>
                        </div>
                        <div class="feature-card">
                            <i class="fas fa-certificate"></i>
                            <h4>学习证书</h4>
                            <p>完成学习后获得电子证书</p>
                        </div>
                    </div>
                    
                    <div class="learning-actions">
                        <h4>开始学习</h4>
                        <div class="chapter-buttons">
                            ${course.chapters && course.chapters.map((chapter, index) => `
                                <button class="btn chapter-btn" onclick="AccessControl.goToChapter('${course.id}', ${index})">
                                    第${index + 1}章: ${chapter.title}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;
            fullAccessSection.style.display = 'block';
        }
    },
    
    // 准备购买
    preparePurchase: function(courseId) {
        const currentUser = Auth.getCurrentUser();
        
        if (!currentUser) {
            window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname + '?id=' + courseId)}`;
            return;
        }
        
        // 检查是否已购买
        if (Auth.hasPurchased(currentUser.id, courseId)) {
            Utils.showMessage('您已购买此课程', 'info');
            this.checkAccess(courseId);
            return;
        }
        
        // 创建订单
        const orderResult = Auth.createOrder(courseId, currentUser.id);
        if (!orderResult.success) {
            Utils.showMessage(orderResult.message, 'danger');
            return;
        }
        
        // 显示订单确认
        this.showOrderConfirm(orderResult.order);
    },
    
    // 显示订单确认
    showOrderConfirm: function(order) {
        const course = Auth.getCourse(order.courseId);
        
        Utils.confirm(`
            <div class="order-confirm-modal">
                <h3>确认购买</h3>
                <div class="order-details">
                    <p><strong>课程：</strong>${order.courseTitle}</p>
                    <p><strong>价格：</strong>${Utils.formatPrice(order.amount)}</p>
                    <p><strong>订单号：</strong>${order.orderNumber}</p>
                </div>
                <div class="payment-options">
                    <h4>选择支付方式</h4>
                    <div class="payment-methods">
                        <label>
                            <input type="radio" name="payment" value="simulate" checked>
                            模拟支付（测试用）
                        </label>
                    </div>
                </div>
            </div>
        `, (confirmed) => {
            if (confirmed) {
                this.processPayment(order.id);
            }
        });
    },
    
    // 处理支付
    processPayment: function(orderId) {
        const paymentResult = Auth.simulatePayment(orderId);
        
        if (paymentResult.success) {
            Utils.showMessage('支付成功！课程已解锁', 'success');
            
            // 重新检查访问权限
            setTimeout(() => {
                this.checkAccess(paymentResult.order.courseId);
            }, 1000);
        } else {
            Utils.showMessage(paymentResult.message, 'danger');
        }
    },
    
    // 开始试看
    startTrial: function(courseId) {
        const course = Auth.getCourse(courseId);
        
        if (!course || !course.chapters || course.chapters.length === 0) {
            Utils.showMessage('课程内容准备中', 'info');
            return;
        }
        
        // 显示试看内容
        const trialSection = document.getElementById('trialSection');
        if (trialSection) {
            trialSection.scrollIntoView({ behavior: 'smooth' });
        }
        
        // 模拟播放第一章试看
        this.simulateTrialPlayback(courseId);
    },
    
    // 模拟试看播放
    simulateTrialPlayback: function(courseId) {
        const course = Auth.getCourse(courseId);
        if (!course.chapters || course.chapters.length === 0) return;
        
        const chapter = course.chapters[0];
        
        Utils.confirm(`
            <div class="trial-playback">
                <h3>开始试看：${chapter.title}</h3>
                <div class="video-preview">
                    <div style="background: #000; color: white; padding: 2rem; text-align: center; border-radius: 5px;">
                        <i class="fas fa-play-circle" style="font-size: 3rem;"></i>
                        <p>第一章试看视频播放中</p>
                        <p>时长: ${chapter.duration || '15:00'}</p>
                    </div>
                </div>
                <p style="margin-top: 1rem; color: #666;">
                    试看结束后，购买完整课程可以继续学习剩余章节
                </p>
            </div>
        `, (confirmed) => {
            if (confirmed) {
                // 试看结束，提示购买
                this.preparePurchase(courseId);
            }
        });
    },
    
    // 开始学习
    startLearning: function(courseId) {
        window.location.href = `course-learning.html?id=${courseId}`;
    },
    
    // 跳转到章节
    goToChapter: function(courseId, chapterIndex) {
        // 在课程学习页面中处理章节跳转
        window.location.href = `course-learning.html?id=${courseId}&chapter=${chapterIndex + 1}`;
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 移动端导航
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
        
        // 大纲项点击事件
        document.addEventListener('click', (e) => {
            const outlineItem = e.target.closest('.outline-item');
            if (outlineItem && outlineItem.classList.contains('locked')) {
                const chapterIndex = outlineItem.dataset.chapterIndex;
                if (chapterIndex > 0) {
                    Utils.showMessage('请先购买课程以解锁此章节', 'warning');
                }
            }
        });
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    AccessControl.init();
});

// 导出全局变量
window.AccessControl = AccessControl;