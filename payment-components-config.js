/**
 * 祈洺咨询 - 支付系统前端组件配置
 */

// 支付相关组件配置
const paymentComponents = {
  // 支付页面组件
  PaymentPage: {
    name: 'PaymentPage',
    title: '确认支付',
    description: '用户支付确认页面',
    features: [
      '支付金额显示',
      '支付方式选择',
      '支付安全保障提示',
      '支付协议确认'
    ],
    styles: 'payment-page-styles.css',
    dependencies: ['React', 'ReactRouter', 'localStorage']
  },
  
  // 支付成功页面组件
  PaymentSuccessPage: {
    name: 'PaymentSuccessPage',
    title: '支付成功',
    description: '支付成功后的展示页面',
    features: [
      '订单信息展示',
      '课程解锁状态',
      '下一步操作建议',
      '客服联系方式'
    ],
    styles: 'payment-success-styles.css',
    dependencies: ['React', 'ReactRouter']
  },
  
  // 订单管理组件
  OrderManagement: {
    name: 'OrderManagement',
    title: '订单管理',
    description: '用户订单列表和管理页面',
    features: [
      '订单列表展示',
      '订单状态筛选',
      '退款申请功能',
      '订单详情查看'
    ],
    styles: 'order-management-styles.css',
    dependencies: ['React', 'ReactRouter', 'localStorage']
  },
  
  // 订单详情组件
  OrderDetailPage: {
    name: 'OrderDetailPage',
    title: '订单详情',
    description: '单个订单的详细信息页面',
    features: [
      '订单基本信息',
      '支付状态跟踪',
      '课程详情链接',
      '操作历史记录'
    ],
    styles: 'order-detail-styles.css',
    dependencies: ['React', 'ReactRouter']
  },
  
  // 课程购买按钮组件
  CoursePurchaseButton: {
    name: 'CoursePurchaseButton',
    title: '购买按钮',
    description: '课程页面购买按钮组件',
    features: [
      '价格显示',
      '购买状态检测',
      '折扣信息展示',
      '购买权益说明'
    ],
    styles: 'purchase-button-styles.css',
    dependencies: ['React', 'ReactRouter', 'localStorage']
  },
  
  // 管理员订单管理组件
  AdminOrdersPage: {
    name: 'AdminOrdersPage',
    title: '订单管理后台',
    description: '管理员查看和管理所有订单的页面',
    features: [
      '订单列表筛选',
      '批量操作功能',
      '支付状态统计',
      '退款审批流程'
    ],
    styles: 'admin-orders-styles.css',
    dependencies: ['React', 'ReactRouter', 'localStorage'],
    requiresAdmin: true
  },
  
  // 支付分析组件
  PaymentAnalyticsPage: {
    name: 'PaymentAnalyticsPage',
    title: '支付分析',
    description: '支付数据分析和可视化页面',
    features: [
      '收入统计图表',
      '支付方式分析',
      '退款率统计',
      '用户行为分析'
    ],
    styles: 'analytics-styles.css',
    dependencies: ['React', 'ChartJS', 'localStorage'],
    requiresAdmin: true
  }
};

// 支付状态显示配置
const paymentStatusDisplay = {
  pending: {
    text: '待支付',
    color: '#fa8c16',
    bgColor: '#fff7e6',
    icon: '⏳'
  },
  paid: {
    text: '已支付',
    color: '#52c41a',
    bgColor: '#f6ffed',
    icon: '✅'
  },
  failed: {
    text: '支付失败',
    color: '#f5222d',
    bgColor: '#fff2f0',
    icon: '❌'
  },
  cancelled: {
    text: '已取消',
    color: '#999',
    bgColor: '#f0f0f0',
    icon: '🚫'
  },
  refunded: {
    text: '已退款',
    color: '#1890ff',
    bgColor: '#e6f7ff',
    icon: '💸'
  },
  expired: {
    text: '已过期',
    color: '#666',
    bgColor: '#f5f5f5',
    icon: '⏰'
  }
};

// 支付方式图标配置
const paymentMethodIcons = {
  wechat: {
    src: '/icons/wechat-pay.svg',
    alt: '微信支付',
    bgColor: '#07c160'
  },
  alipay: {
    src: '/icons/alipay.svg',
    alt: '支付宝',
    bgColor: '#1677ff'
  }
};

// 支付安全保障配置
const paymentSecurityConfig = {
  features: [
    {
      title: '银行级加密',
      description: '所有交易数据使用256位SSL加密',
      icon: '🔒'
    },
    {
      title: '实时监控',
      description: '24/7交易监控和风险控制',
      icon: '👁️'
    },
    {
      title: '退款保障',
      description: '7天内支持无理由退款',
      icon: '💯'
    },
    {
      title: '客服支持',
      description: '专业客服团队在线支持',
      icon: '📞'
    }
  ],
  
  certifications: [
    {
      name: 'PCI DSS',
      description: '支付卡行业数据安全标准'
    },
    {
      name: 'ISO 27001',
      description: '信息安全管理体系认证'
    }
  ]
};

// 购买权益配置
const purchaseBenefits = [
  {
    icon: '🎯',
    title: '永久观看',
    description: '购买后永久有效，随时复习'
  },
  {
    icon: '📱',
    title: '多端学习',
    description: '支持手机、平板、电脑多端同步'
  },
  {
    icon: '📚',
    title: '资料配套',
    description: '提供完整学习资料和作业反馈'
  },
  {
    icon: '🛡️',
    title: '退款保障',
    description: '7天无理由退款，学习无风险'
  }
];

// 支付错误信息配置
const paymentErrorMessages = {
  INVALID_PARAMS: '参数错误，请检查输入信息',
  COURSE_NOT_FOUND: '课程不存在或已下架',
  ALREADY_PURCHASED: '您已购买此课程，无需重复购买',
  INSUFFICIENT_BALANCE: '余额不足，请充值或选择其他支付方式',
  PAYMENT_FAILED: '支付失败，请稍后重试',
  NETWORK_ERROR: '网络错误，请检查网络连接',
  ORDER_EXPIRED: '订单已过期，请重新下单',
  REFUND_NOT_ALLOWED: '退款申请不符合条件',
  UNAUTHORIZED: '未授权，请先登录'
};

// 支付流程步骤配置
const paymentSteps = [
  {
    step: 1,
    title: '选择课程',
    description: '浏览并选择感兴趣的心理学课程'
  },
  {
    step: 2,
    title: '确认订单',
    description: '确认课程信息和支付金额'
  },
  {
    step: 3,
    title: '选择支付方式',
    description: '支持微信支付、支付宝等多种方式'
  },
  {
    step: 4,
    title: '完成支付',
    description: '安全支付，自动解锁课程内容'
  },
  {
    step: 5,
    title: '开始学习',
    description: '立即开始学习，享受专业知识'
  }
];

// 导出所有配置
module.exports = {
  paymentComponents,
  paymentStatusDisplay,
  paymentMethodIcons,
  paymentSecurityConfig,
  purchaseBenefits,
  paymentErrorMessages,
  paymentSteps
};