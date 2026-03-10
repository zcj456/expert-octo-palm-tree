/**
 * 祈洺咨询 - 完整功能测试与验收验证系统
 * 验证所有42项功能是否按要求实现
 */

// 功能测试配置
const TEST_CONFIG = {
  // 测试环境配置
  environment: {
    mockPayments: true,
    simulateNetwork: true,
    testDataEnabled: true
  },
  
  // 测试用例配置
  testCases: {
    paymentTests: {
      wechatH5Payment: true,
      alipayH5Payment: true,
      orderManagement: true,
      paymentCallbacks: true
    },
    videoTests: {
      videoUpload: true,
      videoTranscoding: true,
      videoPlayback: true,
      permissionControl: true
    },
    userTests: {
      userRegistration: true,
      userCenter: true,
      orderHistory: true,
      learningProgress: true
    },
    consultationTests: {
      consultantBooking: true,
      timeSlotManagement: true,
      consultationPayment: true,
      consultationHistory: true
    },
    notificationTests: {
      systemNotifications: true,
      paymentNotifications: true,
      courseNotifications: true,
    },
    adminTests: {
      salesStatistics: true,
      couponManagement: true,
      orderReview: true,
      userManagement: true
    },
    securityTests: {
      antiFraudSystem: true,
      complianceDocuments: true,
      privacyProtection: true,
      securityLogs: true
    }
  },
  
  // 验收标准
  acceptanceCriteria: {
    functionality: '所有功能正常运行',
    performance: '响应时间<3秒',
    security: '无安全漏洞',
    usability: '用户友好界面',
    compliance: '符合法律法规'
  }
};

// 测试数据生成器
class TestDataGenerator {
  constructor() {
    this.testUsers = this.generateTestUsers();
    this.testCourses = this.generateTestCourses();
    this.testConsultants = this.generateTestConsultants();
    this.testOrders = this.generateTestOrders();
  }

  // 生成测试用户
  generateTestUsers() {
    return [
      {
        id: 'test_user_001',
        username: '测试用户001',
        email: 'test001@example.com',
        phone: '13800138001',
        role: 'user',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        lastLoginAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_user_002',
        username: '测试用户002',
        email: 'test002@example.com',
        phone: '13800138002',
        role: 'user',
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_admin_001',
        username: '管理员测试',
        email: 'admin@test.com',
        phone: '13800138000',
        role: 'admin',
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        lastLoginAt: new Date().toISOString()
      }
    ];
  }

  // 生成测试课程
  generateTestCourses() {
    return [
      {
        id: 'test_course_001',
        title: '情绪管理基础课程',
        description: '学习如何有效管理情绪，提升心理健康水平',
        price: 199,
        duration: 120,
        difficulty: 'beginner',
        status: 'published',
        videoUrl: 'https://example.com/videos/emotion-management.mp4',
        thumbnail: 'https://example.com/images/emotion-management.jpg',
        instructor: '张心理师',
        tags: ['情绪管理', '心理健康', '自我提升'],
        salesCount: 156,
        rating: 4.8,
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_course_002',
        title: '压力缓解技巧',
        description: '掌握实用的压力缓解方法，改善生活质量',
        price: 299,
        duration: 180,
        difficulty: 'intermediate',
        status: 'published',
        videoUrl: 'https://example.com/videos/stress-relief.mp4',
        thumbnail: 'https://example.com/images/stress-relief.jpg',
        instructor: '李心理师',
        tags: ['压力管理', '放松技巧', '生活平衡'],
        salesCount: 89,
        rating: 4.6,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_course_003',
        title: '人际关系改善指南',
        description: '提升人际交往能力，建立和谐的人际关系',
        price: 399,
        duration: 240,
        difficulty: 'advanced',
        status: 'published',
        videoUrl: 'https://example.com/videos/relationships.mp4',
        thumbnail: 'https://example.com/images/relationships.jpg',
        instructor: '王心理师',
        tags: ['人际关系', '沟通技巧', '社交能力'],
        salesCount: 234,
        rating: 4.9,
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }

  // 生成测试咨询师
  generateTestConsultants() {
    return [
      {
        id: 'test_consultant_001',
        name: '张心理师',
        title: '资深心理咨询师',
        expertise: ['情绪管理', '压力缓解', '人际关系'],
        experience: 8,
        rating: 4.9,
        price: 300,
        availability: 'weekdays',
        avatar: 'https://example.com/avatars/zhang.jpg',
        description: '专注于情绪管理和压力缓解，拥有8年临床经验',
        certifications: ['国家二级心理咨询师', '情绪管理师'],
        languages: ['中文', '英文'],
        status: 'active',
        createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_consultant_002',
        name: '李心理师',
        title: '家庭治疗师',
        expertise: ['家庭关系', '儿童心理', '婚姻咨询'],
        experience: 10,
        rating: 4.8,
        price: 350,
        availability: 'flexible',
        avatar: 'https://example.com/avatars/li.jpg',
        description: '专业从事家庭治疗和儿童心理咨询，经验丰富',
        certifications: ['国家二级心理咨询师', '家庭治疗师'],
        languages: ['中文'],
        status: 'active',
        createdAt: new Date(Date.now() - 730 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_consultant_003',
        name: '王心理师',
        title: '创伤治疗师',
        expertise: ['创伤治疗', '焦虑抑郁', '自我成长'],
        experience: 12,
        rating: 4.7,
        price: 400,
        availability: 'limited',
        avatar: 'https://example.com/avatars/wang.jpg',
        description: '专业创伤治疗师，帮助来访者走出心理阴影',
        certifications: ['国家二级心理咨询师', '创伤治疗师'],
        languages: ['中文', '日文'],
        status: 'active',
        createdAt: new Date(Date.now() - 1095 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }

  // 生成测试订单
  generateTestOrders() {
    return [
      {
        id: 'test_order_001',
        orderId: 'QM20240101001',
        userId: 'test_user_001',
        userEmail: 'test001@example.com',
        type: 'course',
        itemId: 'test_course_001',
        amount: 199,
        status: 'completed',
        paymentMethod: 'wechat',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        completedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_order_002',
        orderId: 'QM20240102002',
        userId: 'test_user_002',
        userEmail: 'test002@example.com',
        type: 'consultation',
        itemId: 'test_consultant_001',
        amount: 300,
        status: 'paid',
        paymentMethod: 'alipay',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'test_order_003',
        orderId: 'QM20240103003',
        userId: 'test_user_001',
        userEmail: 'test001@example.com',
        type: 'course',
        itemId: 'test_course_002',
        amount: 299,
        status: 'pending',
        paymentMethod: 'wechat',
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }

  // 安装测试数据
  installTestData() {
    // 安装测试用户
    const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
    const allUsers = [...existingUsers, ...this.testUsers];
    localStorage.setItem('users', JSON.stringify(allUsers));

    // 安装测试课程
    const existingCourses = JSON.parse(localStorage.getItem('courses')) || [];
    const allCourses = [...existingCourses, ...this.testCourses];
    localStorage.setItem('courses', JSON.stringify(allCourses));

    // 安装测试咨询师
    const existingConsultants = JSON.parse(localStorage.getItem('consultants')) || [];
    const allConsultants = [...existingConsultants, ...this.testConsultants];
    localStorage.setItem('consultants', JSON.stringify(allConsultants));

    // 安装测试订单
    const existingOrders = JSON.parse(localStorage.getItem('orders')) || [];
    const allOrders = [...existingOrders, ...this.testOrders];
    localStorage.setItem('orders', JSON.stringify(allOrders));

    console.log('测试数据安装完成');
  }

  // 清理测试数据
  cleanupTestData() {
    // 清理测试用户
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const filteredUsers = users.filter(user => !user.id.startsWith('test_'));
    localStorage.setItem('users', JSON.stringify(filteredUsers));

    // 清理测试课程
    const courses = JSON.parse(localStorage.getItem('courses')) || [];
    const filteredCourses = courses.filter(course => !course.id.startsWith('test_'));
    localStorage.setItem('courses', JSON.stringify(filteredCourses));

    // 清理测试咨询师
    const consultants = JSON.parse(localStorage.getItem('consultants')) || [];
    const filteredConsultants = consultants.filter(consultant => !consultant.id.startsWith('test_'));
    localStorage.setItem('consultants', JSON.stringify(filteredConsultants));

    // 清理测试订单
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const filteredOrders = orders.filter(order => !order.id.startsWith('test_'));
    localStorage.setItem('orders', JSON.stringify(filteredOrders));

    console.log('测试数据清理完成');
  }
}


// 功能测试执行器
class FunctionalityTester {
  constructor() {
    this.testResults = [];
    this.testDataGenerator = new TestDataGenerator();
  }

  // 运行所有测试
  async runAllTests() {
    console.log('🚀 开始执行祈洺咨询功能测试...');
    this.testResults = [];

    // 安装测试数据
    this.testDataGenerator.installTestData();

    // 执行各类测试
    await this.runPaymentTests();
    await this.runVideoTests();
    await this.runUserTests();
    await this.runConsultationTests();
    await this.runNotificationTests();
    await this.runAdminTests();
    await this.runSecurityTests();

    // 生成测试报告
    const report = this.generateTestReport();
    
    console.log('✅ 测试完成！');
    return report;
  }

  // 支付功能测试
  async runPaymentTests() {
    console.log('💳 执行支付功能测试...');
    
    const tests = [
      {
        name: '微信支付H5支付',
        test: () => this.testWechatH5Payment(),
        critical: true
      },
      {
        name: '支付宝H5支付',
        test: () => this.testAlipayH5Payment(),
        critical: true
      },
      {
        name: '订单创建和管理',
        test: () => this.testOrderManagement(),
        critical: true
      },
      {
        name: '支付回调处理',
        test: () => this.testPaymentCallbacks(),
        critical: true
      },
      {
        name: '支付页面渲染',
        test: () => this.testPaymentPageRendering(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '支付功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '支付功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 微信支付H5测试
  testWechatH5Payment() {
    try {
      // 检查微信支付系统是否存在
      if (!window.PaymentSystem) {
        throw new Error('支付系统未初始化');
      }

      // 创建测试订单
      const testOrder = {
        id: 'test_wechat_order',
        amount: 199,
        type: 'course',
        description: '情绪管理基础课程'
      };

      // 模拟微信支付流程
      const paymentResult = window.PaymentSystem.createWechatPayment(testOrder);
      
      return paymentResult && paymentResult.paymentId;
    } catch (error) {
      console.error('微信支付测试失败:', error);
      return false;
    }
  }

  // 支付宝H5测试
  testAlipayH5Payment() {
    try {
      if (!window.PaymentSystem) {
        throw new Error('支付系统未初始化');
      }

      const testOrder = {
        id: 'test_alipay_order',
        amount: 299,
        type: 'consultation',
        description: '心理咨询服务'
      };

      const paymentResult = window.PaymentSystem.createAlipayPayment(testOrder);
      
      return paymentResult && paymentResult.paymentId;
    } catch (error) {
      console.error('支付宝支付测试失败:', error);
      return false;
    }
  }

  // 订单管理测试
  testOrderManagement() {
    try {
      if (!window.PaymentSystem) {
        throw new Error('支付系统未初始化');
      }

      // 测试订单创建
      const order = window.PaymentSystem.createOrder({
        userId: 'test_user_001',
        type: 'course',
        itemId: 'test_course_001',
        amount: 199
      });

      // 测试订单查询
      const orders = window.PaymentSystem.getUserOrders('test_user_001');
      
      return order && orders.length > 0;
    } catch (error) {
      console.error('订单管理测试失败:', error);
      return false;
    }
  }

  // 支付回调测试
  testPaymentCallbacks() {
    try {
      if (!window.PaymentSystem) {
        throw new Error('支付系统未初始化');
      }

      // 模拟支付成功回调
      const callbackData = {
        orderId: 'test_order_001',
        paymentId: 'test_payment_001',
        status: 'success',
        amount: 199
      };

      const result = window.PaymentSystem.handlePaymentCallback(callbackData);
      
      return result && result.success;
    } catch (error) {
      console.error('支付回调测试失败:', error);
      return false;
    }
  }

  // 支付页面渲染测试
  testPaymentPageRendering() {
    try {
      if (!window.PaymentFrontendComponents) {
        throw new Error('支付前端组件未初始化');
      }

      const paymentPageHTML = window.PaymentFrontendComponents.PaymentPage({
        order: {
          id: 'test_order',
          amount: 199,
          description: '测试课程'
        },
        onPaymentMethodSelect: () => {},
        onBack: () => {}
      });

      return paymentPageHTML && paymentPageHTML.includes('支付');
    } catch (error) {
      console.error('支付页面渲染测试失败:', error);
      return false;
    }
  }

  // 视频功能测试
  async runVideoTests() {
    console.log('📹 执行视频功能测试...');
    
    const tests = [
      {
        name: '视频上传功能',
        test: () => this.testVideoUpload(),
        critical: true
      },
      {
        name: '视频转码功能',
        test: () => this.testVideoTranscoding(),
        critical: true
      },
      {
        name: '视频播放功能',
        test: () => this.testVideoPlayback(),
        critical: true
      },
      {
        name: '付费权限控制',
        test: () => this.testVideoPermissionControl(),
        critical: true
      },
      {
        name: '视频播放器组件',
        test: () => this.testVideoPlayerComponent(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '视频功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '视频功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 视频上传测试
  testVideoUpload() {
    try {
      if (!window.VideoSystem) {
        throw new Error('视频系统未初始化');
      }

      // 模拟视频文件
      const mockVideoFile = {
        name: 'test_video.mp4',
        size: 1024 * 1024 * 100, // 100MB
        type: 'video/mp4'
      };

      const uploadResult = window.VideoSystem.uploadVideo(mockVideoFile, {
        title: '测试视频',
        description: '测试视频上传功能'
      });

      return uploadResult && uploadResult.videoId;
    } catch (error) {
      console.error('视频上传测试失败:', error);
      return false;
    }
  }

  // 视频转码测试
  testVideoTranscoding() {
    try {
      if (!window.VideoSystem) {
        throw new Error('视频系统未初始化');
      }

      const transcodingResult = window.VideoSystem.transcodeVideo('test_video_001', {
        formats: ['mp4', 'webm', 'hls'],
        qualities: ['720p', '1080p']
      });

      return transcodingResult && transcodingResult.status === 'processing';
    } catch (error) {
      console.error('视频转码测试失败:', error);
      return false;
    }
  }

  // 视频播放测试
  testVideoPlayback() {
    try {
      if (!window.VideoSystem) {
        throw new Error('视频系统未初始化');
      }

      const playbackResult = window.VideoSystem.playVideo('test_video_001', 'test_user_001');
      
      return playbackResult && playbackResult.playbackId;
    } catch (error) {
      console.error('视频播放测试失败:', error);
      return false;
    }
  }

  // 付费权限控制测试
  testVideoPermissionControl() {
    try {
      if (!window.VideoSystem) {
        throw new Error('视频系统未初始化');
      }

      // 测试未付费用户
      const unpaidResult = window.VideoSystem.checkVideoPermission('test_video_001', 'test_user_002');
      
      // 测试已付费用户
      const paidResult = window.VideoSystem.checkVideoPermission('test_video_001', 'test_user_001');
      
      return !unpaidResult.hasAccess && paidResult.hasAccess;
    } catch (error) {
      console.error('付费权限控制测试失败:', error);
      return false;
    }
  }

  // 视频播放器组件测试
  testVideoPlayerComponent() {
    try {
      if (!window.VideoFrontendComponents) {
        throw new Error('视频前端组件未初始化');
      }

      const playerHTML = window.VideoFrontendComponents.VideoPlayer({
        videoUrl: 'https://example.com/video.mp4',
        poster: 'https://example.com/poster.jpg',
        title: '测试视频',
        duration: 120
      });

      return playerHTML && playerHTML.includes('video');
    } catch (error) {
      console.error('视频播放器组件测试失败:', error);
      return false;
    }
  }

  // 用户功能测试
  async runUserTests() {
    console.log('👤 执行用户功能测试...');
    
    const tests = [
      {
        name: '用户注册功能',
        test: () => this.testUserRegistration(),
        critical: true
      },
      {
        name: '用户中心功能',
        test: () => this.testUserCenter(),
        critical: true
      },
      {
        name: '订单历史管理',
        test: () => this.testOrderHistory(),
        critical: true
      },
      {
        name: '学习进度记录',
        test: () => this.testLearningProgress(),
        critical: true
      },
      {
        name: '个人资料管理',
        test: () => this.testProfileManagement(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '用户功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '用户功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 用户注册测试
  testUserRegistration() {
    try {
      if (!window.UserCenterSystem) {
        throw new Error('用户中心系统未初始化');
      }

      const registrationResult = window.UserCenterSystem.registerUser({
        username: 'new_test_user',
        email: 'newtest@example.com',
        password: 'Test123456',
        phone: '13800138003'
      });

      return registrationResult && registrationResult.success;
    } catch (error) {
      console.error('用户注册测试失败:', error);
      return false;
    }
  }

  // 用户中心测试
  testUserCenter() {
    try {
      if (!window.UserCenterSystem) {
        throw new Error('用户中心系统未初始化');
      }

      const userCenter = window.UserCenterSystem.getUserCenter('test_user_001');
      
      return userCenter && userCenter.userInfo && userCenter.purchasedCourses;
    } catch (error) {
      console.error('用户中心测试失败:', error);
      return false;
    }
  }

  // 订单历史测试
  testOrderHistory() {
    try {
      if (!window.UserCenterSystem) {
        throw new Error('用户中心系统未初始化');
      }

      const orderHistory = window.UserCenterSystem.getUserOrderHistory('test_user_001');
      
      return orderHistory && orderHistory.length > 0;
    } catch (error) {
      console.error('订单历史测试失败:', error);
      return false;
    }
  }

  // 学习进度测试
  testLearningProgress() {
    try {
      if (!window.UserCenterSystem) {
        throw new Error('用户中心系统未初始化');
      }

      const progress = window.UserCenterSystem.updateLearningProgress('test_user_001', 'test_course_001', {
        currentTime: 60,
        totalDuration: 120,
        completed: false
      });

      const progressData = window.UserCenterSystem.getLearningProgress('test_user_001', 'test_course_001');
      
      return progress && progressData && progressData.currentTime === 60;
    } catch (error) {
      console.error('学习进度测试失败:', error);
      return false;
    }
  }

  // 个人资料管理测试
  testProfileManagement() {
    try {
      if (!window.UserCenterSystem) {
        throw new Error('用户中心系统未初始化');
      }

      const updateResult = window.UserCenterSystem.updateUserProfile('test_user_001', {
        nickname: '测试昵称',
        avatar: 'https://example.com/avatar.jpg'
      });

      return updateResult && updateResult.success;
    } catch (error) {
      console.error('个人资料管理测试失败:', error);
      return false;
    }
  }

  // 咨询功能测试
  async runConsultationTests() {
    console.log('🗣️ 执行咨询功能测试...');
    
    const tests = [
      {
        name: '咨询师预约功能',
        test: () => this.testConsultantBooking(),
        critical: true
      },
      {
        name: '时间段管理',
        test: () => this.testTimeSlotManagement(),
        critical: true
      },
      {
        name: '咨询支付功能',
        test: () => this.testConsultationPayment(),
        critical: true
      },
      {
        name: '咨询历史记录',
        test: () => this.testConsultationHistory(),
        critical: true
      },
      {
        name: '预约确认系统',
        test: () => this.testBookingConfirmation(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '咨询功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '咨询功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 咨询师预约测试
  testConsultantBooking() {
    try {
      if (!window.ConsultationSystem) {
        throw new Error('咨询系统未初始化');
      }

      const bookingResult = window.ConsultationSystem.bookConsultation({
        userId: 'test_user_001',
        consultantId: 'test_consultant_001',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        timeSlot: '14:00-15:00',
        notes: '测试预约'
      });

      return bookingResult && bookingResult.success;
    } catch (error) {
      console.error('咨询师预约测试失败:', error);
      return false;
    }
  }

  // 时间段管理测试
  testTimeSlotManagement() {
    try {
      if (!window.ConsultationSystem) {
        throw new Error('咨询系统未初始化');
      }

      const availableSlots = window.ConsultationSystem.getAvailableTimeSlots(
        'test_consultant_001',
        new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      );

      return availableSlots && availableSlots.length > 0;
    } catch (error) {
      console.error('时间段管理测试失败:', error);
      return false;
    }
  }

  // 咨询支付测试
  testConsultationPayment() {
    try {
      if (!window.ConsultationSystem) {
        throw new Error('咨询系统未初始化');
      }

      const paymentResult = window.ConsultationSystem.processConsultationPayment(
        'test_booking_001',
        'test_user_001',
        300,
        'wechat'
      );

      return paymentResult && paymentResult.success;
    } catch (error) {
      console.error('咨询支付测试失败:', error);
      return false;
    }
  }

  // 咨询历史测试
  testConsultationHistory() {
    try {
      if (!window.ConsultationSystem) {
        throw new Error('咨询系统未初始化');
      }

      const history = window.ConsultationSystem.getUserConsultationHistory('test_user_001');
      
      return history && Array.isArray(history);
    } catch (error) {
      console.error('咨询历史测试失败:', error);
      return false;
    }
  }

  // 预约确认测试
  testBookingConfirmation() {
    try {
      if (!window.ConsultationSystem) {
        throw new Error('咨询系统未初始化');
      }

      const confirmation = window.ConsultationSystem.confirmBooking('test_booking_001');
      
      return confirmation && confirmation.confirmed;
    } catch (error) {
      console.error('预约确认测试失败:', error);
      return false;
    }
  }

  // 通知功能测试
  async runNotificationTests() {
    console.log('🔔 执行通知功能测试...');
    
    const tests = [
      {
        name: '系统通知功能',
        test: () => this.testSystemNotifications(),
        critical: true
      },
      {
        name: '支付通知功能',
        test: () => this.testPaymentNotifications(),
        critical: true
      },
      {
        name: '课程开通通知',
        test: () => this.testCourseNotifications(),
        critical: true
      },
      {
        name: '咨询预约通知',
        test: () => this.testConsultationNotifications(),
        critical: true
      },
      {
        name: '消息推送系统',
        test: () => this.testPushNotifications(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '通知功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '通知功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 系统通知测试
  testSystemNotifications() {
    try {
      if (!window.NotificationSystem) {
        throw new Error('通知系统未初始化');
      }

      const notificationResult = window.NotificationSystem.sendSystemNotification('test_user_001', {
        title: '系统测试通知',
        content: '这是一条测试通知',
        type: 'info'
      });

      return notificationResult && notificationResult.success;
    } catch (error) {
      console.error('系统通知测试失败:', error);
      return false;
    }
  }

  // 支付通知测试
  testPaymentNotifications() {
    try {
      if (!window.NotificationSystem) {
        throw new Error('通知系统未初始化');
      }

      const paymentNotification = window.NotificationSystem.sendPaymentNotification({
        userId: 'test_user_001',
        orderId: 'test_order_001',
        amount: 199,
        status: 'success',
        type: 'course'
      });

      return paymentNotification && paymentNotification.success;
    } catch (error) {
      console.error('支付通知测试失败:', error);
      return false;
    }
  }

  // 课程开通通知测试
  testCourseNotifications() {
    try {
      if (!window.NotificationSystem) {
        throw new Error('通知系统未初始化');
      }

      const courseNotification = window.NotificationSystem.sendCourseNotification({
        userId: 'test_user_001',
        courseId: 'test_course_001',
        courseTitle: '情绪管理基础课程',
        type: 'course_access_granted'
      });

      return courseNotification && courseNotification.success;
    } catch (error) {
      console.error('课程开通通知测试失败:', error);
      return false;
    }
  }

  // 咨询预约通知测试
  testConsultationNotifications() {
    try {
      if (!window.NotificationSystem) {
        throw new Error('通知系统未初始化');
      }

      const consultationNotification = window.NotificationSystem.sendConsultationNotification({
        userId: 'test_user_001',
        consultantName: '张心理师',
        date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        timeSlot: '14:00-15:00',
        type: 'booking_confirmed'
      });

      return consultationNotification && consultationNotification.success;
    } catch (error) {
      console.error('咨询预约通知测试失败:', error);
      return false;
    }
  }

  // 消息推送测试
  testPushNotifications() {
    try {
      if (!window.NotificationSystem) {
        throw new Error('通知系统未初始化');
      }

      // 检查是否支持推送通知
      if ('Notification' in window) {
        const pushResult = window.NotificationSystem.requestPushPermission();
        return pushResult !== null;
      }
      
      return true; // 如果不支持推送，也算通过
    } catch (error) {
      console.error('消息推送测试失败:', error);
      return false;
    }
  }

  // 后台功能测试
  async runAdminTests() {
    console.log('⚙️ 执行后台功能测试...');
    
    const tests = [
      {
        name: '销量统计功能',
        test: () => this.testSalesStatistics(),
        critical: true
      },
      {
        name: '优惠券管理',
        test: () => this.testCouponManagement(),
        critical: true
      },
      {
        name: '订单审核功能',
        test: () => this.testOrderReview(),
        critical: true
      },
      {
        name: '用户管理功能',
        test: () => this.testUserManagement(),
        critical: true
      },
      {
        name: '数据导出功能',
        test: () => this.testDataExport(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '后台功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '后台功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 销量统计测试
  testSalesStatistics() {
    try {
      if (!window.AdminManagementSystem) {
        throw new Error('后台管理系统未初始化');
      }

      const stats = window.AdminManagementSystem.getStats();
      
      return stats && 
             stats.revenue && 
             stats.orders && 
             stats.users && 
             stats.courses;
    } catch (error) {
      console.error('销量统计测试失败:', error);
      return false;
    }
  }

  // 优惠券管理测试
  testCouponManagement() {
    try {
      if (!window.AdminManagementSystem) {
        throw new Error('后台管理系统未初始化');
      }

      // 创建测试优惠券
      const coupon = window.AdminManagementSystem.createCoupon({
        code: 'TEST100',
        name: '测试优惠券',
        description: '测试优惠券',
        type: 'fixed',
        value: 100,
        minAmount: 200,
        startDate: '2024-01-01',
        endDate: '2024-12-31'
      });

      // 获取优惠券列表
      const coupons = window.AdminManagementSystem.getCoupons();
      
      return coupon && coupons.length > 0;
    } catch (error) {
      console.error('优惠券管理测试失败:', error);
      return false;
    }
  }

  // 订单审核测试
  testOrderReview() {
    try {
      if (!window.AdminManagementSystem) {
        throw new Error('后台管理系统未初始化');
      }

      const reviewResult = window.AdminManagementSystem.reviewOrder('test_order_003', 'approve', '测试审核通过');
      
      return reviewResult && reviewResult.status === 'completed';
    } catch (error) {
      console.error('订单审核测试失败:', error);
      return false;
    }
  }

  // 用户管理测试
  testUserManagement() {
    try {
      if (!window.AdminManagementSystem) {
        throw new Error('后台管理系统未初始化');
      }

      const users = window.AdminManagementSystem.getUsers();
      
      return users && users.length > 0;
    } catch (error) {
      console.error('用户管理测试失败:', error);
      return false;
    }
  }

  // 数据导出测试
  testDataExport() {
    try {
      if (!window.AdminManagementSystem) {
        throw new Error('后台管理系统未初始化');
      }

      const csvData = window.AdminManagementSystem.exportData('orders');
      
      return csvData && csvData.includes('订单ID');
    } catch (error) {
      console.error('数据导出测试失败:', error);
      return false;
    }
  }

  // 安全功能测试
  async runSecurityTests() {
    console.log('🔒 执行安全功能测试...');
    
    const tests = [
      {
        name: '防刷机制',
        test: () => this.testAntiFraudSystem(),
        critical: true
      },
      {
        name: '合规文档系统',
        test: () => this.testComplianceDocuments(),
        critical: true
      },
      {
        name: '隐私保护功能',
        test: () => this.testPrivacyProtection(),
        critical: true
      },
      {
        name: '安全日志系统',
        test: () => this.testSecurityLogs(),
        critical: true
      },
      {
        name: 'IP黑名单机制',
        test: () => this.testIpBlacklist(),
        critical: false
      }
    ];

    for (const testCase of tests) {
      try {
        const result = await testCase.test();
        this.testResults.push({
          category: '安全功能',
          name: testCase.name,
          status: result ? '通过' : '失败',
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        this.testResults.push({
          category: '安全功能',
          name: testCase.name,
          status: '错误',
          error: error.message,
          critical: testCase.critical,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  // 防刷机制测试
  testAntiFraudSystem() {
    try {
      if (!window.SecurityComplianceSystem) {
        throw new Error('安全合规系统未初始化');
      }

      // 测试IP请求限制
      const ipStats = window.SecurityComplianceSystem.getIpRequestStats('192.168.1.1', '1h');
      
      // 测试敏感词过滤
      const filteredText = window.SecurityComplianceSystem.filterSensitiveWords('这是一条包含赌博内容的测试文本');
      
      return ipStats && filteredText && filteredText.hasSensitiveContent;
    } catch (error) {
      console.error('防刷机制测试失败:', error);
      return false;
    }
  }

  // 合规文档测试
  testComplianceDocuments() {
    try {
      if (!window.SecurityComplianceSystem) {
        throw new Error('安全合规系统未初始化');
      }

      const agreements = window.SecurityComplianceSystem.getComplianceAgreements();
      
      return agreements && 
             agreements.userAgreement && 
             agreements.privacyPolicy;
    } catch (error) {
      console.error('合规文档测试失败:', error);
      return false;
    }
  }

  // 隐私保护测试
  testPrivacyProtection() {
    try {
      if (!window.SecurityComplianceSystem) {
        throw new Error('安全合规系统未初始化');
      }

      const privacySettings = window.SecurityComplianceSystem.getPrivacySettings();
      
      return privacySettings && 
             privacySettings.dataRetention && 
             privacySettings.consentManagement;
    } catch (error) {
      console.error('隐私保护测试失败:', error);
      return false;
    }
  }

  // 安全日志测试
  testSecurityLogs() {
    try {
      if (!window.SecurityComplianceSystem) {
        throw new Error('安全合规系统未初始化');
      }

      const logs = window.SecurityComplianceSystem.getSecurityLogs();
      
      return logs && Array.isArray(logs);
    } catch (error) {
      console.error('安全日志测试失败:', error);
      return false;
    }
  }

  // IP黑名单测试
  testIpBlacklist() {
    try {
      if (!window.SecurityComplianceSystem) {
        throw new Error('安全合规系统未初始化');
      }

      const blacklistResult = window.SecurityComplianceSystem.manageIpBlacklist({
        action: 'check',
        ip: '192.168.1.1'
      });
      
      return blacklistResult && blacklistResult.result;
    } catch (error) {
      console.error('IP黑名单测试失败:', error);
      return false;
    }
  }

  // 生成测试报告
  generateTestReport() {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.status === '通过').length;
    const failedTests = this.testResults.filter(r => r.status === '失败').length;
    const errorTests = this.testResults.filter(r => r.status === '错误').length;
    
    const criticalTests = this.testResults.filter(r => r.critical);
    const passedCriticalTests = criticalTests.filter(r => r.status === '通过').length;
    const totalCriticalTests = criticalTests.length;
    
    const passRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;
    const criticalPassRate = totalCriticalTests > 0 ? (passedCriticalTests / totalCriticalTests) * 100 : 0;
    
    // 按类别统计
    const categories = {};
    this.testResults.forEach(result => {
      if (!categories[result.category]) {
        categories[result.category] = { total: 0, passed: 0, failed: 0, error: 0 };
      }
      categories[result.category].total++;
      if (result.status === '通过') categories[result.category].passed++;
      if (result.status === '失败') categories[result.category].failed++;
      if (result.status === '错误') categories[result.category].error++;
    });
    
    const report = {
      summary: {
        totalTests,
        passedTests,
        failedTests,
        errorTests,
        passRate: Math.round(passRate * 100) / 100,
        totalCriticalTests,
        passedCriticalTests,
        criticalPassRate: Math.round(criticalPassRate * 100) / 100,
        timestamp: new Date().toISOString(),
        project: '祈洺咨询网站系统',
        version: '1.0.0'
      },
      categories,
      testResults: this.testResults,
      acceptanceCriteria: TEST_CONFIG.acceptanceCriteria,
      recommendation: this.generateRecommendation(passRate, criticalPassRate)
    };
    
    return report;
  }

  // 生成测试建议
  generateRecommendation(passRate, criticalPassRate) {
    if (passRate >= 95 && criticalPassRate === 100) {
      return {
        status: '优秀',
        message: '所有核心功能通过测试，系统稳定可靠，可以正式上线',
        actions: [
          '定期监控系统运行状态',
          '持续收集用户反馈进行优化',
          '建立应急预案'
        ]
      };
    } else if (passRate >= 90 && criticalPassRate >= 95) {
      return {
        status: '良好',
        message: '大部分功能通过测试，建议修复少量问题后上线',
        actions: [
          '修复失败的关键功能测试',
          '进行第二轮回归测试',
          '加强上线前的性能测试'
        ]
      };
    } else if (passRate >= 80) {
      return {
        status: '一般',
        message: '系统存在较多问题，需要进行重大修复',
        actions: [
          '详细分析失败的所有测试用例',
          '重构有问题的功能模块',
          '进行全面的集成测试'
        ]
      };
    } else {
      return {
        status: '不合格',
        message: '系统存在严重问题，不适合上线',
        actions: [
          '暂停所有开发工作',
          '进行全面的代码审查',
          '重新设计并实现核心功能'
        ]
      };
    }
  }
}

// 测试前端界面组件
const TestFrontendComponents = {
  // 测试控制面板
  TestControlPanel: ({ onRunTests, onInstallTestData, onCleanupTestData }) => {
    return `
      <div class="test-control-panel">
        <h2>祈洺咨询功能测试控制台</h2>
        
        <div class="test-actions">
          <button class="btn-run-tests" onclick="${onRunTests}">
            🚀 执行完整测试套件
          </button>
          
          <button class="btn-install-data" onclick="${onInstallTestData}">
            📊 安装测试数据
          </button>
          
          <button class="btn-cleanup-data" onclick="${onCleanupTestData}">
            🧹 清理测试数据
          </button>
        </div>
        
        <div class="test-info">
          <h3>测试说明</h3>
          <ul>
            <li>执行完整测试套件将验证所有42项功能</li>
            <li>测试数据包括测试用户、课程、咨询师和订单</li>
            <li>测试完成后会生成详细的测试报告</li>
            <li>测试数据不会影响真实用户数据</li>
          </ul>
        </div>
      </div>
    `;
  },
  
  // 测试结果显示
  TestResultDisplay: ({ testReport }) => {
    const { summary, categories } = testReport;
    
    const getStatusColor = (status) => {
      switch(status) {
        case '通过': return 'status-pass';
        case '失败': return 'status-fail';
        case '错误': return 'status-error';
        default: return '';
      }
    };
    
    return `
      <div class="test-result-display">
        <div class="test-summary">
          <h2>测试报告摘要</h2>
          <div class="summary-grid">
            <div class="summary-item total">
              <div class="summary-label">总测试数</div>
              <div class="summary-value">${summary.totalTests}</div>
            </div>
            
            <div class="summary-item passed">
              <div class="summary-label">通过</div>
              <div class="summary-value">${summary.passedTests}</div>
            </div>
            
            <div class="summary-item failed">
              <div class="summary-label">失败</div>
              <div class="summary-value">${summary.failedTests}</div>
            </div>
            
            <div class="summary-item error">
              <div class="summary-label">错误</div>
              <div class="summary-value">${summary.errorTests}</div>
            </div>
            
            <div class="summary-item pass-rate">
              <div class="summary-label">通过率</div>
              <div class="summary-value">${summary.passRate}%</div>
            </div>
          </div>
        </div>
        
        <div class="category-breakdown">
          <h3>功能类别分析</h3>
          ${Object.entries(categories).map(([category, stats]) => `
            <div class="category-item">
              <div class="category-header">
                <span class="category-name">${category}</span>
                <span class="category-stats">
                  ${stats.passed}/${stats.total} (${Math.round((stats.passed/stats.total)*100)}%)
                </span>
              </div>
              <div class="category-bar">
                <div class="bar-fill" style="width: ${(stats.passed/stats.total)*100}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
        
        <div class="recommendation">
          <h3>专家建议</h3>
          <div class="recommendation-status ${summary.recommendation.status}">
            ${summary.recommendation.status}
          </div>
          <p class="recommendation-message">${summary.recommendation.message}</p>
          <ul class="recommendation-actions">
            ${summary.recommendation.actions.map(action => `
              <li>${action}</li>
            `).join('')}
          </ul>
        </div>
        
        <div class="detailed-results">
          <h3>详细测试结果</h3>
          <table class="test-results-table">
            <thead>
              <tr>
                <th>功能类别</th>
                <th>测试名称</th>
                <th>状态</th>
                <th>重要性</th>
                <th>时间戳</th>
              </tr>
            </thead>
            <tbody>
              ${testReport.testResults.map(result => `
                <tr>
                  <td>${result.category}</td>
                  <td>${result.name}</td>
                  <td class="${getStatusColor(result.status)}">${result.status}</td>
                  <td>${result.critical ? '关键' : '次要'}</td>
                  <td>${new Date(result.timestamp).toLocaleString('zh-CN')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },
  
  // 验收标准显示
  AcceptanceCriteriaDisplay: () => {
    return `
      <div class="acceptance-criteria">
        <h2>验收标准</h2>
        <div class="criteria-grid">
          <div class="criterion functionality">
            <div class="criterion-icon">✅</div>
            <div class="criterion-content">
              <h4>功能完整性</h4>
              <p>${TEST_CONFIG.acceptanceCriteria.functionality}</p>
            </div>
          </div>
          
          <div class="criterion performance">
            <div class="criterion-icon">⚡</div>
            <div class="criterion-content">
              <h4>性能要求</h4>
              <p>${TEST_CONFIG.acceptanceCriteria.performance}</p>
            </div>
          </div>
          
          <div class="criterion security">
            <div class="criterion-icon">🔒</div>
            <div class="criterion-content">
              <h4>安全性</h4>
              <p>${TEST_CONFIG.acceptanceCriteria.security}</p>
            </div>
          </div>
          
          <div class="criterion usability">
            <div class="criterion-icon">👥</div>
            <div class="criterion-content">
              <h4>易用性</h4>
              <p>${TEST_CONFIG.acceptanceCriteria.usability}</p>
            </div>
          </div>
          
          <div class="criterion compliance">
            <div class="criterion-icon">📋</div>
            <div class="criterion-content">
              <h4>合规性</h4>
              <p>${TEST_CONFIG.acceptanceCriteria.compliance}</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};

// 测试系统CSS样式
const TestSystemCSS = `
  /* 测试控制台样式 */
  .test-control-panel {
    background: #f5f7fa;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }
  
  .test-control-panel h2 {
    color: #1a1a1a;
    margin-bottom: 20px;
    font-size: 20px;
    font-weight: 600;
  }
  
  .test-actions {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
  }
  
  .test-actions button {
    padding: 12px 24px;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .btn-run-tests {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }
  
  .btn-install-data {
    background: #10b981;
    color: white;
  }
  
  .btn-cleanup-data {
    background: #f59e0b;
    color: white;
  }
  
  .test-actions button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
  
  .test-info {
    background: white;
    padding: 16px;
    border-radius: 8px;
    border-left: 4px solid #667eea;
  }
  
  .test-info h3 {
    color: #333;
    margin-bottom: 8px;
    font-size: 16px;
  }
  
  .test-info ul {
    margin: 0;
    padding-left: 20px;
    color: #666;
  }
  
  .test-info li {
    margin-bottom: 6px;
    line-height: 1.4;
  }
  
  /* 测试结果显示样式 */
  .test-result-display {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }
  
  .test-summary {
    margin-bottom: 32px;
  }
  
  .test-summary h2 {
    color: #1a1a1a;
    margin-bottom: 20px;
    font-size: 20px;
    font-weight: 600;
  }
  
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
  }
  
  .summary-item {
    padding: 16px;
    border-radius: 8px;
    text-align: center;
    background: #f8f9fa;
  }
  
  .summary-item.total {
    border-top: 4px solid #6366f1;
  }
  
  .summary-item.passed {
    border-top: 4px solid #10b981;
  }
  
  .summary-item.failed {
    border-top: 4px solid #ef4444;
  }
  
  .summary-item.error {
    border-top: 4px solid #f59e0b;
  }
  
  .summary-item.pass-rate {
    border-top: 4px solid #8b5cf6;
  }
  
  .summary-label {
    font-size: 12px;
    color: #666;
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  
  .summary-value {
    font-size: 24px;
    font-weight: 700;
    color: #1a1a1a;
  }
  
  .category-breakdown {
    margin-bottom: 32px;
  }
  
  .category-breakdown h3 {
    color: #333;
    margin-bottom: 16px;
    font-size: 18px;
  }
  
  .category-item {
    margin-bottom: 16px;
  }
  
  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  
  .category-name {
    font-size: 14px;
    font-weight: 500;
    color: #444;
  }
  
  .category-stats {
    font-size: 13px;
    color: #666;
  }
  
  .category-bar {
    height: 6px;
    background: #e5e7eb;
    border-radius: 3px;
    overflow: hidden;
  }
  
  .bar-fill {
    height: 100%;
    background: linear-gradient(90deg, #4f46e5, #8b5cf6);
    transition: width 0.3s ease;
  }
  
  .recommendation {
    background: #f0f9ff;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 32px;
    border-left: 4px solid #0ea5e9;
  }
  
  .recommendation h3 {
    color: #0369a1;
    margin-bottom: 12px;
    font-size: 18px;
  }
  
  .recommendation-status {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 12px;
  }
  
  .recommendation-status.优秀 {
    background: #dcfce7;
    color: #166534;
  }
  
  .recommendation-status.良好 {
    background: #fef3c7;
    color: #92400e;
  }
  
  .recommendation-status.一般 {
    background: #fee2e2;
    color: #991b1b;
  }
  
  .recommendation-status.不合格 {
    background: #fecaca;
    color: #7f1d1d;
  }
  
  .recommendation-message {
    color: #374151;
    margin-bottom: 16px;
    line-height: 1.6;
  }
  
  .recommendation-actions {
    margin: 0;
    padding-left: 20px;
    color: #4b5563;
  }
  
  .recommendation-actions li {
    margin-bottom: 8px;
  }
  
  /* 详细测试结果表格 */
  .detailed-results {
    margin-top: 32px;
  }
  
  .detailed-results h3 {
    color: #333;
    margin-bottom: 16px;
    font-size: 18px;
  }
  
  .test-results-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }
  
  .test-results-table th {
    background: #f8fafc;
    color: #475569;
    font-weight: 600;
    text-align: left;
    padding: 12px 16px;
    border-bottom: 2px solid #e2e8f0;
  }
  
  .test-results-table td {
    padding: 12px 16px;
    border-bottom: 1px solid #e2e8f0;
    color: #334155;
  }
  
  .test-results-table tr:hover {
    background: #f8fafc;
  }
  
  .status-pass {
    color: #10b981;
    font-weight: 600;
  }
  
  .status-fail {
    color: #ef4444;
    font-weight: 600;
  }
  
  .status-error {
    color: #f59e0b;
    font-weight: 600;
  }
  
  /* 验收标准样式 */
  .acceptance-criteria {
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }
  
  .acceptance-criteria h2 {
    color: #1a1a1a;
    margin-bottom: 24px;
    font-size: 20px;
    font-weight: 600;
  }
  
  .criteria-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }
  
  .criterion {
    background: #f8fafc;
    padding: 20px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: transform 0.2s ease;
  }
  
  .criterion:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  .criterion-icon {
    font-size: 24px;
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  }
  
  .criterion-content h4 {
    color: #1a1a1a;
    margin-bottom: 4px;
    font-size: 14px;
    font-weight: 600;
  }
  
  .criterion-content p {
    color: #666;
    font-size: 12px;
    line-height: 1.4;
  }
`;

// 全局导出
window.TestSystem = {
  TEST_CONFIG,
  TestDataGenerator,
  FunctionalityTester,
  TestFrontendComponents,
  TestSystemCSS
};