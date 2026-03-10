/**
 * 祈洺咨询 - 支付系统路由配置
 */

// 支付系统路由配置
const paymentRoutes = [
  {
    path: '/payment/course/:courseId',
    component: 'PaymentPage',
    title: '确认支付 - 祈洺咨询',
    description: '确认支付页面',
    requiresAuth: true
  },
  {
    path: '/payment/success',
    component: 'PaymentSuccessPage',
    title: '支付成功 - 祈洺咨询',
    description: '支付成功页面',
    requiresAuth: true
  },
  {
    path: '/user/orders',
    component: 'OrderManagement',
    title: '我的订单 - 祈洺咨询',
    description: '订单管理页面',
    requiresAuth: true
  },
  {
    path: '/order/:orderId',
    component: 'OrderDetailPage',
    title: '订单详情 - 祈洺咨询',
    description: '订单详情页面',
    requiresAuth: true
  }
];

// 管理员支付路由
const adminPaymentRoutes = [
  {
    path: '/admin/orders',
    component: 'AdminOrdersPage',
    title: '订单管理 - 祈洺咨询后台',
    description: '管理员订单管理',
    requiresAdmin: true
  },
  {
    path: '/admin/orders/:orderId',
    component: 'AdminOrderDetailPage',
    title: '订单详情 - 祈洺咨询后台',
    description: '管理员订单详情',
    requiresAdmin: true
  },
  {
    path: '/admin/payment/analytics',
    component: 'PaymentAnalyticsPage',
    title: '支付分析 - 祈洺咨询后台',
    description: '支付数据分析',
    requiresAdmin: true
  }
];

// 支付系统API端点
const paymentApiEndpoints = {
  // 订单相关
  createOrder: '/api/payment/create-order',
  getOrder: '/api/payment/order/:orderId',
  getUserOrders: '/api/payment/user/:userId/orders',
  checkPaymentStatus: '/api/payment/status/:orderId',
  
  // 退款相关
  applyRefund: '/api/payment/order/:orderId/refund',
  
  // 支付回调
  wechatNotify: '/api/payment/wechat/notify',
  alipayNotify: '/api/payment/alipay/notify',
  
  // 课程相关
  getCourses: '/api/courses',
  getCourseDetail: '/api/courses/:courseId',
  getUserPurchases: '/api/user/purchases',
  
  // 配置相关
  getPaymentConfig: '/api/payment/config',
  getUserInfo: '/api/user/me',
  
  // 管理员接口
  adminGetAllOrders: '/api/admin/orders',
  adminUpdateOrderStatus: '/api/admin/orders/:orderId/status'
};

// 支付系统配置
const paymentConfig = {
  // 支付方式配置
  paymentMethods: [
    {
      id: 'wechat',
      name: '微信支付',
      icon: '/icons/wechat-pay.svg',
      description: '推荐微信用户使用',
      enabled: true
    },
    {
      id: 'alipay',
      name: '支付宝',
      icon: '/icons/alipay.svg',
      description: '推荐支付宝用户使用',
      enabled: true
    }
  ],
  
  // 货币配置
  currency: {
    code: 'CNY',
    symbol: '¥',
    decimalPlaces: 2
  },
  
  // 退款政策
  refundPolicy: {
    enabled: true,
    period: 7 * 24 * 60 * 60 * 1000, // 7天
    minAmount: 100, // 1元
    maxAmount: 5000000 // 5万元
  },
  
  // 支付超时设置
  paymentTimeout: 30 * 60 * 1000, // 30分钟
  
  // 安全设置
  security: {
    requireVerification: true,
    maxRetries: 3,
    lockoutTime: 15 * 60 * 1000 // 15分钟
  },
  
  // 通知设置
  notifications: {
    paymentSuccess: true,
    paymentFailed: true,
    refundProcessed: true,
    orderExpiring: true
  }
};

// 支付系统状态枚举
const paymentStatus = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  EXPIRED: 'expired'
};

// 支付错误代码
const paymentErrorCodes = {
  INVALID_PARAMS: 'INVALID_PARAMS',
  COURSE_NOT_FOUND: 'COURSE_NOT_FOUND',
  ALREADY_PURCHASED: 'ALREADY_PURCHASED',
  INSUFFICIENT_BALANCE: 'INSUFFICIENT_BALANCE',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  ORDER_EXPIRED: 'ORDER_EXPIRED',
  REFUND_NOT_ALLOWED: 'REFUND_NOT_ALLOWED',
  UNAUTHORIZED: 'UNAUTHORIZED'
};

// 导出配置
module.exports = {
  paymentRoutes,
  adminPaymentRoutes,
  paymentApiEndpoints,
  paymentConfig,
  paymentStatus,
  paymentErrorCodes
};