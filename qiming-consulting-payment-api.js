/**
 * 祈洺咨询 - 支付API接口服务器
 * 完整的支付系统后端实现
 */

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { PaymentManager, ORDER_STATUS } = require('./qiming-consulting-payment-system');

// 创建Express应用
const app = express();
const port = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 数据库模拟（实际使用中应连接真实数据库）
class Database {
  constructor() {
    this.orders = new Map();
    this.users = new Map();
    this.courses = new Map();
    this.purchases = new Map();
    
    // 初始化测试数据
    this.initTestData();
  }
  
  initTestData() {
    // 测试用户
    this.users.set('user123', {
      id: 'user123',
      username: '测试用户',
      email: 'test@example.com',
      role: 'user',
      createdAt: new Date()
    });
    
    // 测试课程
    this.courses.set('course456', {
      id: 'course456',
      title: '心理学基础入门课程',
      description: '从零开始学习心理学基础知识',
      price: 29900, // 299元
      originalPrice: 39900,
      discount: 0.75,
      coverImage: '/images/course-psychology.jpg',
      author: '祈洺咨询',
      duration: '10小时',
      sections: 8,
      lessons: 30,
      isPublished: true,
      createdAt: new Date()
    });
    
    this.courses.set('course789', {
      id: 'course789',
      title: '心理咨询实操技巧',
      description: '实战心理咨询技巧和方法',
      price: 49900, // 499元
      originalPrice: 59900,
      discount: 0.83,
      coverImage: '/images/course-consulting.jpg',
      author: '祈洺咨询',
      duration: '15小时',
      sections: 12,
      lessons: 45,
      isPublished: true,
      createdAt: new Date()
    });
  }
  
  // 订单操作
  saveOrder(order) {
    this.orders.set(order.id, order);
    return order;
  }
  
  getOrder(orderId) {
    return this.orders.get(orderId);
  }
  
  updateOrder(order) {
    order.updatedAt = new Date();
    this.orders.set(order.id, order);
    return order;
  }
  
  getUserOrders(userId) {
    const userOrders = [];
    for (const order of this.orders.values()) {
      if (order.userId === userId) {
        userOrders.push(order);
      }
    }
    return userOrders.sort((a, b) => b.createdAt - a.createdAt);
  }
  
  // 用户操作
  getUser(userId) {
    return this.users.get(userId);
  }
  
  // 课程操作
  getCourse(courseId) {
    return this.courses.get(courseId);
  }
  
  // 购买记录
  addPurchase(userId, courseId, orderId) {
    const key = `${userId}-${courseId}`;
    this.purchases.set(key, {
      userId,
      courseId,
      orderId,
      purchasedAt: new Date(),
      unlockAt: new Date()
    });
  }
  
  hasPurchased(userId, courseId) {
    const key = `${userId}-${courseId}`;
    return this.purchases.has(key);
  }
  
  getUserPurchases(userId) {
    const purchases = [];
    for (const purchase of this.purchases.values()) {
      if (purchase.userId === userId) {
        purchases.push(purchase);
      }
    }
    return purchases;
  }
}

// 初始化数据库和支付管理器
const db = new Database();
const paymentManager = new PaymentManager();

// 认证中间件
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      error: '未提供认证令牌'
    });
  }
  
  const token = authHeader.replace('Bearer ', '');
  
  try {
    // 这里应该验证JWT令牌
    // 简化实现，直接检查格式
    if (!token.startsWith('user')) {
      throw new Error('无效令牌');
    }
    
    // 从令牌中提取用户ID（简化实现）
    const userId = token.replace('Bearer user', '');
    const user = db.getUser(userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: '用户不存在'
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: '认证失败'
    });
  }
};

// API路由

// 1. 创建支付订单
app.post('/api/payment/create-order', authenticate, async (req, res) => {
  try {
    const { courseId, courseName, amount, paymentMethod, clientIp } = req.body;
    const userId = req.user.id;
    
    // 验证参数
    if (!courseId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    // 检查课程是否存在
    const course = db.getCourse(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        error: '课程不存在'
      });
    }
    
    // 检查是否已购买
    if (db.hasPurchased(userId, courseId)) {
      return res.status(400).json({
        success: false,
        error: '您已购买此课程'
      });
    }
    
    // 创建支付订单
    const result = await paymentManager.createPaymentOrder(
      userId,
      courseId,
      courseName || course.title,
      amount,
      paymentMethod,
      clientIp || req.ip
    );
    
    if (result.success) {
      // 保存订单到数据库
      const order = paymentManager.getOrder(result.orderId);
      if (order) {
        db.saveOrder(order);
      }
      
      res.json({
        success: true,
        data: {
          orderId: result.orderId,
          paymentUrl: result.paymentUrl
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('创建订单失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 2. 微信支付回调
app.post('/api/payment/wechat/notify', async (req, res) => {
  try {
    const result = await paymentManager.handlePaymentCallback('wechat', req.body);
    
    if (result.success) {
      // 更新订单状态
      const order = db.getOrder(result.orderId);
      if (order) {
        order.status = ORDER_STATUS.PAID;
        order.paidAt = new Date();
        order.transactionId = result.transactionId;
        db.updateOrder(order);
        
        // 添加购买记录
        db.addPurchase(order.userId, order.courseId, order.id);
        
        // 返回微信要求的成功响应
        res.send('<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>');
      } else {
        res.status(404).json({
          success: false,
          error: '订单不存在'
        });
      }
    } else {
      res.status(400).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('微信支付回调处理失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 3. 支付宝支付回调
app.post('/api/payment/alipay/notify', async (req, res) => {
  try {
    const result = await paymentManager.handlePaymentCallback('alipay', req.body);
    
    if (result.success) {
      // 更新订单状态
      const order = db.getOrder(result.orderId);
      if (order) {
        order.status = ORDER_STATUS.PAID;
        order.paidAt = new Date();
        order.transactionId = result.transactionId;
        db.updateOrder(order);
        
        // 添加购买记录
        db.addPurchase(order.userId, order.courseId, order.id);
      }
      
      // 支付宝要求返回success
      res.send('success');
    } else {
      res.status(400).json({
        success: false,
        error: result.message
      });
    }
  } catch (error) {
    console.error('支付宝支付回调处理失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 4. 查询订单详情
app.get('/api/payment/order/:orderId', authenticate, (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = db.getOrder(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    // 检查订单是否属于当前用户
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权访问此订单'
      });
    }
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('查询订单失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 5. 获取用户订单列表
app.get('/api/payment/user/:userId/orders', authenticate, (req, res) => {
  try {
    const userId = req.params.userId;
    
    // 检查权限
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权访问'
      });
    }
    
    const orders = db.getUserOrders(userId);
    
    res.json({
      success: true,
      data: orders.map(order => ({
        id: order.id,
        courseId: order.courseId,
        courseName: order.courseName,
        amount: order.amount,
        status: order.status,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
        paidAt: order.paidAt,
        transactionId: order.transactionId
      }))
    });
  } catch (error) {
    console.error('获取订单列表失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 6. 申请退款
app.post('/api/payment/order/:orderId/refund', authenticate, async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const { refundAmount, reason } = req.body;
    
    const order = db.getOrder(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    // 检查权限
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权操作此订单'
      });
    }
    
    // 检查订单状态
    if (order.status !== ORDER_STATUS.PAID) {
      return res.status(400).json({
        success: false,
        error: '只有已支付的订单才能退款'
      });
    }
    
    // 申请退款
    const result = await paymentManager.applyRefund(
      orderId,
      refundAmount || order.amount,
      reason || '用户申请退款'
    );
    
    if (result.success) {
      // 更新订单状态
      order.status = ORDER_STATUS.REFUNDED;
      order.refundAmount = refundAmount || order.amount;
      db.updateOrder(order);
      
      res.json({
        success: true,
        data: {
          orderId: order.id,
          refundAmount: order.refundAmount,
          status: order.status
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('申请退款失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 7. 获取课程列表
app.get('/api/courses', (req, res) => {
  try {
    const courses = Array.from(db.courses.values())
      .filter(course => course.isPublished)
      .map(course => ({
        id: course.id,
        title: course.title,
        description: course.description,
        price: course.price,
        originalPrice: course.originalPrice,
        discount: course.discount,
        coverImage: course.coverImage,
        author: course.author,
        duration: course.duration,
        sections: course.sections,
        lessons: course.lessons
      }));
    
    res.json({
      success: true,
      data: courses
    });
  } catch (error) {
    console.error('获取课程列表失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 8. 获取课程详情
app.get('/api/courses/:courseId', authenticate, (req, res) => {
  try {
    const courseId = req.params.courseId;
    const course = db.getCourse(courseId);
    
    if (!course) {
      return res.status(404).json({
        success: false,
        error: '课程不存在'
      });
    }
    
    // 检查用户是否已购买
    const hasPurchased = db.hasPurchased(req.user.id, courseId);
    
    res.json({
      success: true,
      data: {
        ...course,
        hasPurchased,
        canPreview: !hasPurchased && course.canPreview // 未购买但有试看权限
      }
    });
  } catch (error) {
    console.error('获取课程详情失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 9. 获取用户购买记录
app.get('/api/user/purchases', authenticate, (req, res) => {
  try {
    const purchases = db.getUserPurchases(req.user.id);
    
    const purchaseDetails = purchases.map(purchase => {
      const course = db.getCourse(purchase.courseId);
      const order = db.getOrder(purchase.orderId);
      
      return {
        courseId: purchase.courseId,
        courseTitle: course ? course.title : '未知课程',
        orderId: purchase.orderId,
        purchasedAt: purchase.purchasedAt,
        amount: order ? order.amount : 0,
        status: order ? order.status : 'unknown'
      };
    });
    
    res.json({
      success: true,
      data: purchaseDetails
    });
  } catch (error) {
    console.error('获取购买记录失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 10. 检查支付状态
app.get('/api/payment/status/:orderId', authenticate, (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = db.getOrder(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    // 检查权限
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权访问此订单'
      });
    }
    
    res.json({
      success: true,
      data: {
        orderId: order.id,
        status: order.status,
        paidAt: order.paidAt,
        transactionId: order.transactionId,
        courseId: order.courseId
      }
    });
  } catch (error) {
    console.error('检查支付状态失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 11. 获取用户信息
app.get('/api/user/me', authenticate, (req, res) => {
  try {
    const user = req.user;
    
    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        purchaseCount: db.getUserPurchases(user.id).length
      }
    });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 12. 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      service: 'qiming-consulting-payment-api'
    }
  });
});

// 13. 获取支付配置
app.get('/api/payment/config', (req, res) => {
  res.json({
    success: true,
    data: {
      wechat: {
        enabled: true,
        h5: true,
        minAmount: 100, // 1元
        maxAmount: 5000000 // 5万元
      },
      alipay: {
        enabled: true,
        h5: true,
        minAmount: 100,
        maxAmount: 5000000
      },
      supportRefund: true,
      refundPeriod: 7 * 24 * 60 * 60 * 1000, // 7天
      currency: 'CNY',
      timezone: 'Asia/Shanghai'
    }
  });
});

// 14. 管理员接口 - 获取所有订单
app.get('/api/admin/orders', authenticate, (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '需要管理员权限'
      });
    }
    
    const orders = Array.from(db.orders.values());
    
    res.json({
      success: true,
      data: orders.map(order => ({
        ...order,
        userInfo: db.getUser(order.userId)
      }))
    });
  } catch (error) {
    console.error('获取所有订单失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 15. 管理员接口 - 更新订单状态
app.put('/api/admin/orders/:orderId/status', authenticate, (req, res) => {
  try {
    // 检查管理员权限
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '需要管理员权限'
      });
    }
    
    const orderId = req.params.orderId;
    const { status, reason } = req.body;
    
    const order = db.getOrder(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    // 验证状态
    if (!Object.values(ORDER_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        error: '无效的订单状态'
      });
    }
    
    // 更新订单状态
    order.status = status;
    order.updatedAt = new Date();
    
    if (status === ORDER_STATUS.REFUNDED && reason) {
      order.refundReason = reason;
    }
    
    db.updateOrder(order);
    
    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.status(500).json({
      success: false,
      error: '服务器内部错误'
    });
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('未处理的错误:', err);
  
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: '接口不存在'
  });
});

// 启动服务器
if (require.main === module) {
  app.listen(port, () => {
    console.log(`支付API服务器运行在 http://localhost:${port}`);
    console.log(`API文档: http://localhost:${port}/api/health`);
    console.log('可用接口:');
    console.log('  POST /api/payment/create-order - 创建支付订单');
    console.log('  POST /api/payment/wechat/notify - 微信支付回调');
    console.log('  POST /api/payment/alipay/notify - 支付宝支付回调');
    console.log('  GET  /api/payment/order/:orderId - 查询订单详情');
    console.log('  GET  /api/payment/user/:userId/orders - 获取用户订单列表');
    console.log('  POST /api/payment/order/:orderId/refund - 申请退款');
    console.log('  GET  /api/courses - 获取课程列表');
    console.log('  GET  /api/courses/:courseId - 获取课程详情');
    console.log('  GET  /api/user/purchases - 获取用户购买记录');
    console.log('  GET  /api/payment/status/:orderId - 检查支付状态');
    console.log('  GET  /api/user/me - 获取用户信息');
    console.log('  GET  /api/payment/config - 获取支付配置');
    console.log('  GET  /api/admin/orders - (管理员) 获取所有订单');
    console.log('  PUT  /api/admin/orders/:orderId/status - (管理员) 更新订单状态');
  });
}

module.exports = {
  app,
  db,
  paymentManager
};