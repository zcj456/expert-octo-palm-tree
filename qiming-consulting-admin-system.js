/**
 * 祈洺咨询 - 后台运营管理系统
 * 实现销量统计、优惠券管理、订单审核等后台管理功能
 */

// 后台管理系统核心类
class AdminManagementSystem {
  constructor() {
    this.stats = JSON.parse(localStorage.getItem('admin_stats')) || this.initializeStats();
    this.coupons = JSON.parse(localStorage.getItem('admin_coupons')) || this.initializeCoupons();
    this.orders = JSON.parse(localStorage.getItem('admin_orders')) || [];
    this.users = JSON.parse(localStorage.getItem('admin_users')) || [];
    this.courses = JSON.parse(localStorage.getItem('admin_courses')) || [];
    this.consultations = JSON.parse(localStorage.getItem('admin_consultations')) || [];
    
    this.initializeData();
  }

  // 初始化统计数据
  initializeStats() {
    return {
      revenue: {
        total: 0,
        today: 0,
        yesterday: 0,
        thisMonth: 0,
        lastMonth: 0,
        byChannel: {
          wechat: 0,
          alipay: 0,
          other: 0
        }
      },
      orders: {
        total: 0,
        today: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
        conversionRate: 0
      },
      users: {
        total: 0,
        todayNew: 0,
        activeToday: 0,
        active7Days: 0,
        active30Days: 0,
        retentionRate: 0
      },
      courses: {
        total: 0,
        published: 0,
        draft: 0,
        totalSales: 0,
        avgRating: 0
      },
      consultations: {
        total: 0,
        today: 0,
        pending: 0,
        completed: 0,
        cancelled: 0,
        avgRating: 0
      }
    };
  }

  // 初始化优惠券数据
  initializeCoupons() {
    return [
      {
        id: 'welcome10',
        code: 'WELCOME10',
        name: '新用户专享',
        description: '新用户注册即可获得10元优惠券',
        type: 'fixed', // fixed: 固定金额, percentage: 百分比
        value: 10,
        minAmount: 50,
        applicableTo: 'all', // all, courses, consultation
        usageLimit: 1,
        usedCount: 0,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        status: 'active', // active, inactive, expired
        createdAt: new Date().toISOString()
      },
      {
        id: 'spring20',
        code: 'SPRING20',
        name: '春季特惠',
        description: '春季特惠20元优惠券',
        type: 'fixed',
        value: 20,
        minAmount: 100,
        applicableTo: 'all',
        usageLimit: 100,
        usedCount: 0,
        startDate: '2024-03-01',
        endDate: '2024-03-31',
        status: 'active',
        createdAt: new Date().toISOString()
      },
      {
        id: 'discount15',
        code: 'DISCOUNT15',
        name: '85折优惠',
        description: '全场85折优惠券',
        type: 'percentage',
        value: 15, // 15% off
        minAmount: 0,
        applicableTo: 'all',
        usageLimit: 1000,
        usedCount: 0,
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        status: 'active',
        createdAt: new Date().toISOString()
      }
    ];
  }

  // 初始化数据
  initializeData() {
    // 从其他模块同步数据
    this.syncData();
    
    // 计算统计数据
    this.calculateStats();
    
    // 保存数据
    this.saveData();
  }

  // 同步数据
  syncData() {
    // 同步用户数据
    const allUsers = JSON.parse(localStorage.getItem('users')) || [];
    this.users = allUsers;
    
    // 同步课程数据
    const allCourses = JSON.parse(localStorage.getItem('courses')) || [];
    this.courses = allCourses;
    
    // 同步订单数据
    const allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    this.orders = allOrders;
    
    // 同步咨询数据
    const allConsultations = JSON.parse(localStorage.getItem('consultation_reservations')) || [];
    this.consultations = allConsultations;
  }

  // 计算统计数据
  calculateStats() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    // 计算用户统计
    this.stats.users.total = this.users.length;
    this.stats.users.todayNew = this.users.filter(u => 
      u.createdAt && u.createdAt.startsWith(today)
    ).length;
    
    // 计算订单统计
    this.stats.orders.total = this.orders.length;
    this.stats.orders.today = this.orders.filter(o => 
      o.createdAt && o.createdAt.startsWith(today)
    ).length;
    this.stats.orders.pending = this.orders.filter(o => o.status === 'pending').length;
    this.stats.orders.completed = this.orders.filter(o => o.status === 'completed').length;
    this.stats.orders.cancelled = this.orders.filter(o => o.status === 'cancelled').length;
    
    // 计算收入统计
    const completedOrders = this.orders.filter(o => o.status === 'completed');
    this.stats.revenue.total = completedOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    this.stats.revenue.today = completedOrders.filter(o => 
      o.paidAt && o.paidAt.startsWith(today)
    ).reduce((sum, o) => sum + (o.amount || 0), 0);
    
    // 计算课程统计
    this.stats.courses.total = this.courses.length;
    this.stats.courses.published = this.courses.filter(c => c.status === 'published').length;
    this.stats.courses.draft = this.courses.filter(c => c.status === 'draft').length;
    
    // 计算咨询统计
    this.stats.consultations.total = this.consultations.length;
    this.stats.consultations.today = this.consultations.filter(c => 
      c.createdAt && c.createdAt.startsWith(today)
    ).length;
    this.stats.consultations.pending = this.consultations.filter(c => 
      c.status === 'pending_payment' || c.status === 'paid'
    ).length;
    this.stats.consultations.completed = this.consultations.filter(c => 
      c.status === 'completed'
    ).length;
  }

  // 保存数据
  saveData() {
    localStorage.setItem('admin_stats', JSON.stringify(this.stats));
    localStorage.setItem('admin_coupons', JSON.stringify(this.coupons));
    localStorage.setItem('admin_orders', JSON.stringify(this.orders));
    localStorage.setItem('admin_users', JSON.stringify(this.users));
    localStorage.setItem('admin_courses', JSON.stringify(this.courses));
    localStorage.setItem('admin_consultations', JSON.stringify(this.consultations));
  }

  // 获取统计数据
  getStats() {
    return this.stats;
  }

  // 获取优惠券列表
  getCoupons(filter = {}) {
    let coupons = [...this.coupons];
    
    if (filter.status) {
      coupons = coupons.filter(c => c.status === filter.status);
    }
    
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      coupons = coupons.filter(c => 
        c.code.toLowerCase().includes(searchTerm) || 
        c.name.toLowerCase().includes(searchTerm)
      );
    }
    
    return coupons;
  }

  // 创建优惠券
  createCoupon(couponData) {
    const coupon = {
      id: `coupon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      code: couponData.code.toUpperCase(),
      name: couponData.name,
      description: couponData.description,
      type: couponData.type,
      value: couponData.value,
      minAmount: couponData.minAmount || 0,
      applicableTo: couponData.applicableTo || 'all',
      usageLimit: couponData.usageLimit || 1000,
      usedCount: 0,
      startDate: couponData.startDate,
      endDate: couponData.endDate,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    
    this.coupons.push(coupon);
    this.saveData();
    
    return coupon;
  }

  // 更新优惠券
  updateCoupon(couponId, updates) {
    const index = this.coupons.findIndex(c => c.id === couponId);
    if (index === -1) return null;
    
    this.coupons[index] = {
      ...this.coupons[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    this.saveData();
    return this.coupons[index];
  }

  // 删除优惠券
  deleteCoupon(couponId) {
    this.coupons = this.coupons.filter(c => c.id !== couponId);
    this.saveData();
    return true;
  }

  // 获取订单列表
  getOrders(filter = {}) {
    let orders = [...this.orders];
    
    if (filter.status) {
      orders = orders.filter(o => o.status === filter.status);
    }
    
    if (filter.type) {
      orders = orders.filter(o => o.type === filter.type);
    }
    
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      orders = orders.filter(o => 
        o.orderId.toLowerCase().includes(searchTerm) ||
        (o.userEmail && o.userEmail.toLowerCase().includes(searchTerm))
      );
    }
    
    // 排序：最新的在前
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return orders;
  }

  // 获取用户列表
  getUsers(filter = {}) {
    let users = [...this.users];
    
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      users = users.filter(u => 
        u.username.toLowerCase().includes(searchTerm) ||
        u.email.toLowerCase().includes(searchTerm)
      );
    }
    
    if (filter.role) {
      users = users.filter(u => u.role === filter.role);
    }
    
    // 排序：最新的在前
    users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return users;
  }

  // 获取课程列表
  getCourses(filter = {}) {
    let courses = [...this.courses];
    
    if (filter.status) {
      courses = courses.filter(c => c.status === filter.status);
    }
    
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      courses = courses.filter(c => 
        c.title.toLowerCase().includes(searchTerm) ||
        c.description.toLowerCase().includes(searchTerm)
      );
    }
    
    return courses;
  }

  // 获取咨询列表
  getConsultations(filter = {}) {
    let consultations = [...this.consultations];
    
    if (filter.status) {
      consultations = consultations.filter(c => c.status === filter.status);
    }
    
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      consultations = consultations.filter(c => 
        c.consultantName.toLowerCase().includes(searchTerm) ||
        (c.userEmail && c.userEmail.toLowerCase().includes(searchTerm))
      );
    }
    
    return consultations;
  }

  // 审核订单
  reviewOrder(orderId, action, notes = '') {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return null;
    
    if (action === 'approve') {
      order.status = 'completed';
      order.reviewedAt = new Date().toISOString();
      order.reviewedBy = 'admin';
      order.reviewNotes = notes;
    } else if (action === 'reject') {
      order.status = 'cancelled';
      order.reviewedAt = new Date().toISOString();
      order.reviewedBy = 'admin';
      order.reviewNotes = notes;
    }
    
    this.saveData();
    return order;
  }

  // 获取销售报表
  getSalesReport(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const ordersInRange = this.orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= start && orderDate <= end;
    });
    
    const completedOrders = ordersInRange.filter(o => o.status === 'completed');
    
    // 按日期分组
    const dailySales = {};
    completedOrders.forEach(order => {
      const date = order.createdAt.split('T')[0];
      if (!dailySales[date]) {
        dailySales[date] = {
          date,
          orders: 0,
          revenue: 0,
          averageOrderValue: 0
        };
      }
      
      dailySales[date].orders += 1;
      dailySales[date].revenue += order.amount || 0;
    });
    
    // 计算平均值
    Object.values(dailySales).forEach(day => {
      day.averageOrderValue = day.orders > 0 ? day.revenue / day.orders : 0;
    });
    
    // 按产品类型统计
    const productStats = {};
    completedOrders.forEach(order => {
      const productType = order.type || 'unknown';
      if (!productStats[productType]) {
        productStats[productType] = {
          type: productType,
          orders: 0,
          revenue: 0
        };
      }
      
      productStats[productType].orders += 1;
      productStats[productType].revenue += order.amount || 0;
    });
    
    // 按支付渠道统计
    const paymentStats = {};
    completedOrders.forEach(order => {
      const paymentMethod = order.paymentMethod || 'unknown';
      if (!paymentStats[paymentMethod]) {
        paymentStats[paymentMethod] = {
          method: paymentMethod,
          orders: 0,
          revenue: 0
        };
      }
      
      paymentStats[paymentMethod].orders += 1;
      paymentStats[paymentMethod].revenue += order.amount || 0;
    });
    
    return {
      period: { startDate, endDate },
      summary: {
        totalOrders: completedOrders.length,
        totalRevenue: completedOrders.reduce((sum, o) => sum + (o.amount || 0), 0),
        averageOrderValue: completedOrders.length > 0 ? 
          completedOrders.reduce((sum, o) => sum + (o.amount || 0), 0) / completedOrders.length : 0
      },
      dailySales: Object.values(dailySales).sort((a, b) => a.date.localeCompare(b.date)),
      productStats: Object.values(productStats),
      paymentStats: Object.values(paymentStats)
    };
  }

  // 获取用户增长报表
  getUserGrowthReport(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const usersInRange = this.users.filter(u => {
      const userDate = new Date(u.createdAt);
      return userDate >= start && userDate <= end;
    });
    
    // 按日期分组
    const dailyGrowth = {};
    usersInRange.forEach(user => {
      const date = user.createdAt.split('T')[0];
      if (!dailyGrowth[date]) {
        dailyGrowth[date] = {
          date,
          newUsers: 0,
          totalUsers: 0
        };
      }
      
      dailyGrowth[date].newUsers += 1;
    });
    
    // 计算累计用户数
    let cumulative = 0;
    const sortedDates = Object.keys(dailyGrowth).sort();
    sortedDates.forEach(date => {
      cumulative += dailyGrowth[date].newUsers;
      dailyGrowth[date].totalUsers = cumulative;
    });
    
    return {
      period: { startDate, endDate },
      dailyGrowth: Object.values(dailyGrowth).sort((a, b) => a.date.localeCompare(b.date)),
      summary: {
        totalNewUsers: usersInRange.length,
        averageDailyGrowth: usersInRange.length / (sortedDates.length || 1)
      }
    };
  }

  // 导出数据为CSV
  exportData(type, filter = {}) {
    let data = [];
    let headers = [];
    
    switch (type) {
      case 'orders':
        data = this.getOrders(filter);
        headers = ['订单ID', '用户邮箱', '订单类型', '金额', '状态', '创建时间', '支付时间'];
        data = data.map(order => [
          order.orderId || order.id,
          order.userEmail || '未知',
          order.type || '未知',
          order.amount || 0,
          order.status,
          order.createdAt,
          order.paidAt || ''
        ]);
        break;
        
      case 'users':
        data = this.getUsers(filter);
        headers = ['用户名', '邮箱', '注册时间', '最后登录', '角色'];
        data = data.map(user => [
          user.username,
          user.email,
          user.createdAt,
          user.lastLoginAt || '',
          user.role || 'user'
        ]);
        break;
        
      case 'coupons':
        data = this.getCoupons(filter);
        headers = ['优惠券码', '名称', '类型', '面值', '最低消费', '已使用', '状态', '有效期'];
        data = data.map(coupon => [
          coupon.code,
          coupon.name,
          coupon.type === 'fixed' ? '固定金额' : '百分比',
          coupon.type === 'fixed' ? `¥${coupon.value}` : `${coupon.value}%`,
          coupon.minAmount,
          `${coupon.usedCount}/${coupon.usageLimit}`,
          coupon.status,
          `${coupon.startDate} 至 ${coupon.endDate}`
        ]);
        break;
    }
    
    // 生成CSV内容
    const csvContent = [
      headers.join(','),
      ...data.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    return csvContent;
  }
}

// 后台管理前端组件
const AdminFrontendComponents = {
  // 管理仪表板组件
  AdminDashboard: ({ stats, recentOrders, recentUsers }) => {
    const formatCurrency = (amount) => {
      return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };
    
    const formatDate = (dateString) => {
      if (!dateString) return '-';
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN');
    };
    
    return `
      <div class="admin-dashboard">
        <div class="dashboard-header">
          <h1>运营管理仪表板</h1>
          <div class="dashboard-time">${new Date().toLocaleString('zh-CN')}</div>
        </div>
        
        <div class="stats-grid">
          <!-- 收入统计 -->
          <div class="stat-card revenue">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <div class="stat-value">${formatCurrency(stats.revenue.total)}</div>
              <div class="stat-label">总收入</div>
              <div class="stat-trend">
                <span class="trend-up">今日: ${formatCurrency(stats.revenue.today)}</span>
              </div>
            </div>
          </div>
          
          <!-- 订单统计 -->
          <div class="stat-card orders">
            <div class="stat-icon">📦</div>
            <div class="stat-content">
              <div class="stat-value">${stats.orders.total}</div>
              <div class="stat-label">总订单</div>
              <div class="stat-trend">
                <span>今日: ${stats.orders.today}</span>
                <span class="pending">待处理: ${stats.orders.pending}</span>
              </div>
            </div>
          </div>
          
          <!-- 用户统计 -->
          <div class="stat-card users">
            <div class="stat-icon">👥</div>
            <div class="stat-content">
              <div class="stat-value">${stats.users.total}</div>
              <div class="stat-label">总用户</div>
              <div class="stat-trend">
                <span>今日新增: ${stats.users.todayNew}</span>
              </div>
            </div>
          </div>
          
          <!-- 课程统计 -->
          <div class="stat-card courses">
            <div class="stat-icon">📚</div>
            <div class="stat-content">
              <div class="stat-value">${stats.courses.total}</div>
              <div class="stat-label">总课程</div>
              <div class="stat-trend">
                <span>已发布: ${stats.courses.published}</span>
                <span class="draft">草稿: ${stats.courses.draft}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="dashboard-content">
          <!-- 最近订单 -->
          <div class="dashboard-section">
            <div class="section-header">
              <h3>最近订单</h3>
              <a href="/admin/orders" class="view-all">查看全部</a>
            </div>
            <div class="section-content">
              ${recentOrders.length > 0 ? `
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>订单号</th>
                      <th>用户</th>
                      <th>金额</th>
                      <th>状态</th>
                      <th>时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentOrders.slice(0, 5).map(order => `
                      <tr>
                        <td class="order-id">${order.orderId || order.id.slice(-8)}</td>
                        <td>${order.userEmail || '未知用户'}</td>
                        <td>¥${order.amount || 0}</td>
                        <td>
                          <span class="status-badge ${order.status}">
                            ${order.status === 'pending' ? '待支付' : 
                              order.status === 'paid' ? '已支付' : 
                              order.status === 'completed' ? '已完成' : 
                              order.status === 'cancelled' ? '已取消' : order.status}
                          </span>
                        </td>
                        <td>${formatDate(order.createdAt)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `
                <div class="empty-state">
                  <p>暂无订单数据</p>
                </div>
              `}
            </div>
          </div>
          
          <!-- 最近用户 -->
          <div class="dashboard-section">
            <div class="section-header">
              <h3>最近注册用户</h3>
              <a href="/admin/users" class="view-all">查看全部</a>
            </div>
            <div class="section-content">
              ${recentUsers.length > 0 ? `
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>用户名</th>
                      <th>邮箱</th>
                      <th>注册时间</th>
                      <th>角色</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentUsers.slice(0, 5).map(user => `
                      <tr>
                        <td>${user.username}</td>
                        <td>${user.email}</td>
                        <td>${formatDate(user.createdAt)}</td>
                        <td>
                          <span class="role-badge ${user.role}">
                            ${user.role === 'admin' ? '管理员' : '用户'}
                          </span>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              ` : `
                <div class="empty-state">
                  <p>暂无用户数据</p>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // 优惠券管理组件
  CouponManagement: ({ coupons, onCreate, onEdit, onDelete, onToggleStatus }) => {
    const formatDate = (dateString) => {
      if (!dateString) return '-';
      const date = new Date(dateString);
      return date.toLocaleDateString('zh-CN');
    };
    
    const getStatusBadge = (status) => {
      const statusMap = {
        active: { label: '生效中', class: 'active' },
        inactive: { label: '已停用', class: 'inactive' },
        expired: { label: '已过期', class: 'expired' }
      };
      const info = statusMap[status] || { label: status, class: 'unknown' };
      return `<span class="status-badge ${info.class}">${info.label}</span>`;
    };
    
    const getTypeLabel = (type) => {
      return type === 'fixed' ? '固定金额' : '百分比';
    };
    
    return `
      <div class="coupon-management">
        <div class="management-header">
          <h2>优惠券管理</h2>
          <button class="btn-create" onclick="${onCreate}()">
            <span>+</span> 创建优惠券
          </button>
        </div>
        
        <div class="management-tools">
          <div class="search-box">
            <input type="text" placeholder="搜索优惠券码或名称..." oninput="searchCoupons(this.value)">
            <span class="search-icon">🔍</span>
          </div>
          <div class="filter-buttons">
            <button class="filter-btn active" onclick="filterCoupons('all')">全部</button>
            <button class="filter-btn" onclick="filterCoupons('active')">生效中</button>
            <button class="filter-btn" onclick="filterCoupons('inactive')">已停用</button>
            <button class="filter-btn" onclick="filterCoupons('expired')">已过期</button>
          </div>
        </div>
        
        <div class="coupons-list">
          ${coupons.length > 0 ? `
            <table class="data-table">
              <thead>
                <tr>
                  <th>优惠券码</th>
                  <th>名称</th>
                  <th>类型</th>
                  <th>面值</th>
                  <th>最低消费</th>
                  <th>已使用</th>
                  <th>状态</th>
                  <th>有效期</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                ${coupons.map(coupon => `
                  <tr>
                    <td><strong class="coupon-code">${coupon.code}</strong></td>
                    <td>${coupon.name}</td>
                    <td>${getTypeLabel(coupon.type)}</td>
                    <td>
                      ${coupon.type === 'fixed' ? '¥' : ''}${coupon.value}${coupon.type === 'percentage' ? '%' : ''}
                    </td>
                    <td>¥${coupon.minAmount}</td>
                    <td>${coupon.usedCount}/${coupon.usageLimit}</td>
                    <td>${getStatusBadge(coupon.status)}</td>
                    <td>${formatDate(coupon.startDate)} - ${formatDate(coupon.endDate)}</td>
                    <td class="actions-cell">
                      <div class="action-buttons">
                        <button class="btn-edit" onclick="${onEdit}('${coupon.id}')" title="编辑">
                          ✏️
                        </button>
                        <button class="btn-toggle" onclick="${onToggleStatus}('${coupon.id}')" title="${coupon.status === 'active' ? '停用' : '启用'}">
                          ${coupon.status === 'active' ? '⏸️' : '▶️'}
                        </button>
                        <button class="btn-delete" onclick="${onDelete}('${coupon.id}')" title="删除">
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : `
            <div class="empty-state">
              <div class="empty-icon">🎫</div>
              <h3>暂无优惠券</h3>
              <p>还没有创建任何优惠券，点击上方按钮创建第一个优惠券。</p>
            </div>
          `}
        </div>
      </div>
    `;
  },

  // 创建/编辑优惠券表单
  CouponForm: ({ coupon, onSubmit, onCancel }) => {
    const isEditing = !!coupon;
    
    return `
      <div class="coupon-form-modal">
        <div class="modal-header">
          <h3>${isEditing ? '编辑优惠券' : '创建优惠券'}</h3>
          <button class="modal-close" onclick="${onCancel}()">&times;</button>
        </div>
        
        <form class="coupon-form" onsubmit="return false;">
          <div class="form-group">
            <label for="coupon-code">优惠券码 *</label>
            <input type="text" id="coupon-code" 
                   value="${coupon?.code || ''}" 
                   placeholder="例如：WELCOME10" 
                   ${isEditing ? 'readonly' : ''}
                   required>
            <div class="form-hint">优惠券码应为大写字母和数字组合</div>
          </div>
          
          <div class="form-group">
            <label for="coupon-name">优惠券名称 *</label>
            <input type="text" id="coupon-name" 
                   value="${coupon?.name || ''}" 
                   placeholder="例如：新用户专享优惠券" 
                   required>
          </div>
          
          <div class="form-group">
            <label for="coupon-description">优惠券描述</label>
            <textarea id="coupon-description" 
                     placeholder="描述此优惠券的用途和规则...">${coupon?.description || ''}</textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="coupon-type">优惠券类型 *</label>
              <select id="coupon-type" required>
                <option value="fixed" ${coupon?.type === 'fixed' ? 'selected' : ''}>固定金额</option>
                <option value="percentage" ${coupon?.type === 'percentage' ? 'selected' : ''}>百分比</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="coupon-value">优惠券面值 *</label>
              <input type="number" id="coupon-value" 
                     value="${coupon?.value || ''}" 
                     placeholder="例如：10" 
                     min="0" 
                     step="${coupon?.type === 'percentage' ? '1' : '0.01'}"
                     required>
              <div class="form-hint" id="value-hint">
                ${coupon?.type === 'percentage' ? '输入百分比，例如：15 表示 15% 折扣' : '输入金额，例如：10 表示 ¥10'}
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label for="coupon-min-amount">最低消费金额</label>
            <input type="number" id="coupon-min-amount" 
                   value="${coupon?.minAmount || '0'}" 
                   placeholder="例如：50" 
                   min="0" step="0.01">
            <div class="form-hint">用户需达到此金额才能使用优惠券，0表示无限制</div>
          </div>
          
          <div class="form-group">
            <label for="coupon-applicable-to">适用范围</label>
            <select id="coupon-applicable-to">
              <option value="all" ${coupon?.applicableTo === 'all' ? 'selected' : ''}>全部商品</option>
              <option value="courses" ${coupon?.applicableTo === 'courses' ? 'selected' : ''}>仅课程</option>
              <option value="consultation" ${coupon?.applicableTo === 'consultation' ? 'selected' : ''}>仅咨询</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="coupon-usage-limit">使用次数限制</label>
            <input type="number" id="coupon-usage-limit" 
                   value="${coupon?.usageLimit || '1000'}" 
                   placeholder="例如：1000" 
                   min="1" step="1">
            <div class="form-hint">此优惠券最多可被使用的次数</div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="coupon-start-date">开始日期 *</label>
              <input type="date" id="coupon-start-date" 
                     value="${coupon?.startDate || new Date().toISOString().split('T')[0]}" 
                     required>
            </div>
            
            <div class="form-group">
              <label for="coupon-end-date">结束日期 *</label>
              <input type="date" id="coupon-end-date" 
                     value="${coupon?.endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}" 
                     required>
            </div>
          </div>
          
          <div class="form-actions">
            <button type="button" class="btn-cancel" onclick="${onCancel}()">取消</button>
            <button type="submit" class="btn-submit" onclick="submitCouponForm('${coupon?.id || ''}')">
              ${isEditing ? '更新优惠券' : '创建优惠券'}
            </button>
          </div>
        </form>
      </div>
    `;
  }
};

// 后台管理系统CSS样式
const AdminSystemCSS = `
/* 后台运营管理系统CSS样式 */

/* 管理仪表板样式 */
.admin-dashboard {
  padding: 2rem;
  background: #f8f9fa;
  min-height: 100vh;
}

.dashboard-header {
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 2rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.dashboard-time {
  color: #666;
  font-size: 0.95rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.stat-icon {
  font-size: 2.5rem;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f0f7ff;
  border-radius: 10px;
  flex-shrink: 0;
}

.stat-card.revenue .stat-icon {
  background: #e8f7f0;
  color: #27ae60;
}

.stat-card.orders .stat-icon {
  background: #f0f7ff;
  color: #3498db;
}

.stat-card.users .stat-icon {
  background: #fff8e6;
  color: #f39c12;
}

.stat-card.courses .stat-icon {
  background: #f9f0ff;
  color: #9b59b6;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 0.3rem;
}

.stat-label {
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 0.5rem;
}

.stat-trend {
  font-size: 0.85rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
}

.trend-up {
  color: #27ae60;
  font-weight: 500;
}

.trend-down {
  color: #e74c3c;
  font-weight: 500;
}

.pending {
  color: #f39c12;
  font-weight: 500;
}

.draft {
  color: #95a5a6;
  font-weight: 500;
}

.dashboard-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

@media (max-width: 1200px) {
  .dashboard-content {
    grid-template-columns: 1fr;
  }
}

.dashboard-section {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
}

.section-header h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #333;
}

.view-all {
  color: #3498db;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.3s ease;
}

.view-all:hover {
  color: #2980b9;
  text-decoration: underline;
}

.section-content {
  padding: 1.5rem;
}

/* 数据表格样式 */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

.data-table thead {
  background: #f8f9fa;
}

.data-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: #555;
  border-bottom: 2px solid #dee2e6;
}

.data-table td {
  padding: 1rem;
  border-bottom: 1px solid #eee;
  color: #333;
}

.data-table tr:hover {
  background: #f8f9fa;
}

/* 状态标签样式 */
.status-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.pending {
  background: #fff3cd;
  color: #856404;
}

.status-badge.paid {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.completed {
  background: #d4edda;
  color: #155724;
}

.status-badge.cancelled {
  background: #f8d7da;
  color: #721c24;
}

.role-badge {
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.role-badge.user {
  background: #e8f4fc;
  color: #3498db;
}

.role-badge.admin {
  background: #f8f0fc;
  color: #9b59b6;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 3rem 2rem;
  color: #666;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

.empty-state h3 {
  margin: 0 0 0.5rem 0;
  color: #444;
  font-size: 1.2rem;
}

.empty-state p {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
}

/* 订单ID特殊样式 */
.order-id {
  font-family: monospace;
  color: #3498db;
  font-weight: 500;
  font-size: 0.9rem;
}

/* 优惠券管理样式 */
.coupon-management {
  padding: 2rem;
  background: #f8f9fa;
  min-height: 100vh;
}

.management-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.management-header h2 {
  font-size: 1.8rem;
  color: #333;
  margin: 0;
}

.btn-create {
  padding: 0.8rem 1.5rem;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.3s ease;
}

.btn-create:hover {
  background: #219653;
}

.btn-create span {
  font-size: 1.2rem;
  font-weight: bold;
}

.management-tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 300px;
}

.search-box input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 3rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.search-box input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.filter-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 0.6rem 1.2rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 20px;
  font-size: 0.9rem;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: #f8f9fa;
  border-color: #ccc;
}

.filter-btn.active {
  background: #3498db;
  color: white;
  border-color: #3498db;
}

.coupons-list {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  overflow-x: auto;
}

.coupon-code {
  font-family: monospace;
  background: #f8f9fa;
  padding: 0.3rem 0.6rem;
  border-radius: 4px;
  color: #3498db;
  font-size: 0.9rem;
}

.actions-cell {
  white-space: nowrap;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-edit, .btn-toggle, .btn-delete {
  padding: 0.4rem;
  background: none;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.1rem;
  transition: background 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.btn-edit {
  color: #3498db;
}

.btn-edit:hover {
  background: #e8f4fc;
}

.btn-toggle {
  color: #f39c12;
}

.btn-toggle:hover {
  background: #fff8e6;
}

.btn-delete {
  color: #e74c3c;
}

.btn-delete:hover {
  background: #f8d7da;
}

/* 优惠券表单样式 */
.coupon-form-modal {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 90%;
  max-width: 700px;
  max-height: 90vh;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  z-index: 10001;
  overflow-y: auto;
  animation: modalFadeIn 0.3s ease;
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translate(-50%, -60%);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  background: white;
  z-index: 1;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.4rem;
  color: #333;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.8rem;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: #f8f9fa;
  color: #333;
}

.coupon-form {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
}

.form-hint {
  font-size: 0.85rem;
  color: #666;
  margin-top: 0.3rem;
  line-height: 1.4;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.btn-cancel, .btn-submit {
  padding: 0.8rem 1.8rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: #f8f9fa;
  color: #666;
}

.btn-cancel:hover {
  background: #e9ecef;
}

.btn-submit {
  background: #27ae60;
  color: white;
}

.btn-submit:hover {
  background: #219653;
}

/* 模态框遮罩层 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10000;
  animation: overlayFadeIn 0.3s ease;
}

@keyframes overlayFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-dashboard, .coupon-management {
    padding: 1rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .dashboard-content {
    grid-template-columns: 1fr;
  }
  
  .management-tools {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box {
    min-width: 100%;
  }
  
  .data-table {
    font-size: 0.9rem;
  }
  
  .data-table th,
  .data-table td {
    padding: 0.8rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .btn-edit, .btn-toggle, .btn-delete {
    width: 28px;
    height: 28px;
  }
}
`;

// 主入口函数
const setupAdminSystem = () => {
  console.log('祈洺咨询 - 后台运营管理系统已初始化');
  
  // 将CSS样式添加到页面
  const styleTag = document.createElement('style');
  styleTag.textContent = AdminSystemCSS;
  document.head.appendChild(styleTag);
  
  // 存储到全局变量
  window.AdminManagementSystem = new AdminManagementSystem();
  window.AdminFrontendComponents = AdminFrontendComponents;
  
  // 全局函数
  window.showCouponForm = (couponId = null) => {
    const coupon = couponId ? 
      window.AdminManagementSystem.coupons.find(c => c.id === couponId) : null;
    
    const formHTML = AdminFrontendComponents.CouponForm({
      coupon,
      onSubmit: 'submitCouponForm',
      onCancel: 'closeCouponForm'
    });
    
    // 创建遮罩层
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.onclick = closeCouponForm;
    
    // 创建表单容器
    const formContainer = document.createElement('div');
    formContainer.innerHTML = formHTML;
    
    // 添加到页面
    document.body.appendChild(overlay);
    document.body.appendChild(formContainer.children[0]);
    
    // 监听类型变化更新提示
    const typeSelect = document.getElementById('coupon-type');
    const valueHint = document.getElementById('value-hint');
    if (typeSelect && valueHint) {
      typeSelect.addEventListener('change', function() {
        valueHint.textContent = this.value === 'percentage' ? 
          '输入百分比，例如：15 表示 15% 折扣' : 
          '输入金额，例如：10 表示 ¥10';
      });
    }
  };
  
  window.submitCouponForm = (couponId = null) => {
    const formData = {
      code: document.getElementById('coupon-code').value,
      name: document.getElementById('coupon-name').value,
      description: document.getElementById('coupon-description').value,
      type: document.getElementById('coupon-type').value,
      value: parseFloat(document.getElementById('coupon-value').value),
      minAmount: parseFloat(document.getElementById('coupon-min-amount').value) || 0,
      applicableTo: document.getElementById('coupon-applicable-to').value,
      usageLimit: parseInt(document.getElementById('coupon-usage-limit').value) || 1000,
      startDate: document.getElementById('coupon-start-date').value,
      endDate: document.getElementById('coupon-end-date').value
    };
    
    try {
      if (couponId) {
        // 更新优惠券
        const updates = {
          name: formData.name,
          description: formData.description,
          type: formData.type,
          value: formData.value,
          minAmount: formData.minAmount,
          applicableTo: formData.applicableTo,
          usageLimit: formData.usageLimit,
          startDate: formData.startDate,
          endDate: formData.endDate
        };
        
        window.AdminManagementSystem.updateCoupon(couponId, updates);
        alert('优惠券更新成功！');
      } else {
        // 创建优惠券
        const coupon = window.AdminManagementSystem.createCoupon(formData);
        alert(`优惠券创建成功！优惠券码：${coupon.code}`);
      }
      
      window.closeCouponForm();
      // 刷新页面或更新列表
      if (window.refreshCouponList) {
        window.refreshCouponList();
      }
      
    } catch (error) {
      console.error('提交失败:', error);
      alert(`提交失败: ${error.message}`);
    }
  };
  
  window.closeCouponForm = () => {
    const modal = document.querySelector('.coupon-form-modal');
    const overlay = document.querySelector('.modal-overlay');
    
    if (modal) modal.remove();
    if (overlay) overlay.remove();
  };
  
  window.toggleCouponStatus = (couponId) => {
    const coupon = window.AdminManagementSystem.coupons.find(c => c.id === couponId);
    if (!coupon) return;
    
    const newStatus = coupon.status === 'active' ? 'inactive' : 'active';
    const confirmMessage = coupon.status === 'active' ? 
      '确定要停用此优惠券吗？' : '确定要启用此优惠券吗？';
    
    if (confirm(confirmMessage)) {
      window.AdminManagementSystem.updateCoupon(couponId, { status: newStatus });
      alert(`优惠券已${coupon.status === 'active' ? '停用' : '启用'}`);
      
      if (window.refreshCouponList) {
        window.refreshCouponList();
      }
    }
  };
  
  window.deleteCoupon = (couponId) => {
    if (confirm('确定要删除此优惠券吗？此操作不可恢复。')) {
      window.AdminManagementSystem.deleteCoupon(couponId);
      alert('优惠券已删除');
      
      if (window.refreshCouponList) {
        window.refreshCouponList();
      }
    }
  };
  
  window.searchCoupons = (searchTerm) => {
    // 在实际应用中，这里会过滤优惠券列表
    console.log('搜索优惠券:', searchTerm);
    // 实现搜索逻辑
  };
  
  window.filterCoupons = (filter) => {
    // 在实际应用中，这里会根据筛选条件过滤列表
    console.log('筛选优惠券:', filter);
    // 实现筛选逻辑
  };
  
  // 定期同步数据
  setInterval(() => {
    window.AdminManagementSystem.syncData();
    window.AdminManagementSystem.calculateStats();
    window.AdminManagementSystem.saveData();
  }, 5 * 60 * 1000); // 每5分钟同步一次
};

// 导出模块
module.exports = {
  AdminManagementSystem,
  AdminFrontendComponents,
  AdminSystemCSS,
  setupAdminSystem
};

// 立即执行
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', setupAdminSystem);
}