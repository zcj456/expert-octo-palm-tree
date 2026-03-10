/**
 * 祈洺咨询 - 完整用户中心系统
 * 包含已购课程、订单管理、学习记录、个人资料等完整功能
 */

const express = require('express');
const crypto = require('crypto');

// 用户中心系统
class UserCenterSystem {
  constructor() {
    this.users = new Map();
    this.userProfiles = new Map();
    this.userPurchases = new Map();
    this.userOrders = new Map();
    this.userLearningRecords = new Map();
    this.userSettings = new Map();
    this.userNotifications = new Map();
    this.userWallets = new Map();
    this.userMessages = new Map();
    
    this.initSampleData();
  }
  
  initSampleData() {
    // 创建示例用户
    const userId = 'user_123456';
    this.users.set(userId, {
      id: userId,
      username: '心理咨询爱好者',
      email: 'user@example.com',
      phone: '13800138000',
      avatar: '/avatars/default.jpg',
      role: 'user',
      status: 'active',
      createdAt: new Date('2024-01-01'),
      lastLogin: new Date()
    });
    
    // 用户个人资料
    this.userProfiles.set(userId, {
      userId: userId,
      realName: '张三',
      gender: 'male',
      birthday: '1990-01-01',
      location: '北京市',
      occupation: '心理咨询师',
      education: '硕士',
      bio: '热爱心理学，希望通过学习提升自己的咨询能力',
      interests: ['心理学', '心理咨询', '个人成长', '情绪管理'],
      socialLinks: {
        wechat: 'zhangsan_wechat',
        linkedin: 'zhangsan_linkedin'
      },
      updatedAt: new Date()
    });
    
    // 用户购买记录
    this.userPurchases.set(userId, [
      {
        id: 'purchase_001',
        userId: userId,
        resourceType: 'course',
        resourceId: 'course_psychology_basic',
        resourceTitle: '心理学基础入门',
        amount: 29900,
        paymentMethod: 'wechat',
        purchasedAt: new Date('2024-02-01'),
        expiresAt: null,
        status: 'completed',
        orderId: 'order_20240201001'
      },
      {
        id: 'purchase_002',
        userId: userId,
        resourceType: 'course',
        resourceId: 'course_consulting_skills',
        resourceTitle: '心理咨询实操技巧',
        amount: 49900,
        paymentMethod: 'alipay',
        purchasedAt: new Date('2024-02-15'),
        expiresAt: new Date('2025-02-15'),
        status: 'completed',
        orderId: 'order_20240215001'
      }
    ]);
    
    // 用户订单
    this.userOrders.set(userId, [
      {
        id: 'order_20240201001',
        userId: userId,
        orderNumber: 'QM202402010001',
        items: [
          {
            resourceType: 'course',
            resourceId: 'course_psychology_basic',
            title: '心理学基础入门',
            price: 29900,
            quantity: 1
          }
        ],
        totalAmount: 29900,
        paymentMethod: 'wechat',
        status: 'completed',
        paidAt: new Date('2024-02-01 10:30:00'),
        createdAt: new Date('2024-02-01 10:15:00')
      },
      {
        id: 'order_20240215001',
        userId: userId,
        orderNumber: 'QM202402150001',
        items: [
          {
            resourceType: 'course',
            resourceId: 'course_consulting_skills',
            title: '心理咨询实操技巧',
            price: 49900,
            quantity: 1
          }
        ],
        totalAmount: 49900,
        paymentMethod: 'alipay',
        status: 'completed',
        paidAt: new Date('2024-02-15 14:45:00'),
        createdAt: new Date('2024-02-15 14:30:00')
      }
    ]);
    
    // 用户学习记录
    this.userLearningRecords.set(userId, [
      {
        id: 'record_001',
        userId: userId,
        courseId: 'course_psychology_basic',
        courseTitle: '心理学基础入门',
        lessonId: 'lesson_intro',
        lessonTitle: '心理学入门第一课',
        videoId: 'video_intro_psychology',
        videoTitle: '心理学是什么？',
        duration: 1200,
        currentTime: 900,
        progress: 75,
        completed: false,
        lastAccessed: new Date('2024-02-02 09:30:00'),
        totalTimeSpent: 1800
      },
      {
        id: 'record_002',
        userId: userId,
        courseId: 'course_psychology_basic',
        courseTitle: '心理学基础入门',
        lessonId: 'lesson_basics',
        lessonTitle: '心理学基础知识',
        videoId: 'video_basics_psychology',
        videoTitle: '心理学基础知识讲解',
        duration: 1800,
        currentTime: 1800,
        progress: 100,
        completed: true,
        lastAccessed: new Date('2024-02-03 11:15:00'),
        totalTimeSpent: 2100
      },
      {
        id: 'record_003',
        userId: userId,
        courseId: 'course_consulting_skills',
        courseTitle: '心理咨询实操技巧',
        lessonId: 'lesson_consulting_basics',
        lessonTitle: '心理咨询基础',
        videoId: 'video_consulting_basics',
        videoTitle: '心理咨询基础概念',
        duration: 1500,
        currentTime: 450,
        progress: 30,
        completed: false,
        lastAccessed: new Date('2024-02-16 15:20:00'),
        totalTimeSpent: 600
      }
    ]);
    
    // 用户设置
    this.userSettings.set(userId, {
      userId: userId,
      notificationSettings: {
        emailNotifications: true,
        pushNotifications: true,
        courseUpdates: true,
        promotionalOffers: false,
        privateMessages: true
      },
      privacySettings: {
        showProfile: true,
        showLearningProgress: true,
        showPurchases: false,
        allowMessages: true
      },
      learningSettings: {
        autoPlayNext: true,
        defaultPlaybackSpeed: 1.0,
        defaultVideoQuality: '1080p',
        enableSubtitles: false,
        enableDarkMode: false
      },
      paymentSettings: {
        defaultPaymentMethod: 'wechat',
        savePaymentInfo: true,
        autoRenewSubscriptions: true
      },
      updatedAt: new Date()
    });
    
    // 用户通知
    this.userNotifications.set(userId, [
      {
        id: 'notification_001',
        userId: userId,
        type: 'course_update',
        title: '课程更新通知',
        content: '您购买的课程"心理学基础入门"已更新第3章内容',
        data: {
          courseId: 'course_psychology_basic',
          courseTitle: '心理学基础入门',
          updateType: 'new_content'
        },
        read: false,
        createdAt: new Date('2024-02-10 09:00:00')
      },
      {
        id: 'notification_002',
        userId: userId,
        type: 'learning_reminder',
        title: '学习提醒',
        content: '您有2天没有学习"心理咨询实操技巧"课程了',
        data: {
          courseId: 'course_consulting_skills',
          courseTitle: '心理咨询实操技巧',
          daysSinceLastStudy: 2
        },
        read: true,
        createdAt: new Date('2024-02-18 10:30:00')
      }
    ]);
    
    // 用户钱包
    this.userWallets.set(userId, {
      userId: userId,
      balance: 5000, // 单位：分
      currency: 'CNY',
      transactions: [
        {
          id: 'transaction_001',
          type: 'recharge',
          amount: 10000,
          description: '微信充值',
          status: 'completed',
          createdAt: new Date('2024-01-15 14:30:00')
        },
        {
          id: 'transaction_002',
          type: 'purchase',
          amount: -29900,
          description: '购买课程"心理学基础入门"',
          status: 'completed',
          createdAt: new Date('2024-02-01 10:30:00')
        },
        {
          id: 'transaction_003',
          type: 'refund',
          amount: 9900,
          description: '课程退款',
          status: 'completed',
          createdAt: new Date('2024-02-05 16:45:00')
        }
      ],
      updatedAt: new Date()
    });
  }
  
  // 获取用户完整信息
  async getUserFullInfo(userId) {
    const user = this.users.get(userId);
    if (!user) return null;
    
    const profile = this.userProfiles.get(userId);
    const purchases = this.userPurchases.get(userId) || [];
    const orders = this.userOrders.get(userId) || [];
    const learningRecords = this.userLearningRecords.get(userId) || [];
    const settings = this.userSettings.get(userId);
    const notifications = this.userNotifications.get(userId) || [];
    const wallet = this.userWallets.get(userId);
    
    // 计算统计数据
    const stats = this.calculateUserStats(userId, purchases, learningRecords);
    
    return {
      user: {
        ...user,
        profile: profile || {}
      },
      stats: stats,
      purchases: purchases,
      orders: orders,
      learningRecords: learningRecords,
      settings: settings,
      notifications: notifications,
      wallet: wallet
    };
  }
  
  // 计算用户统计数据
  calculateUserStats(userId, purchases, learningRecords) {
    // 已购课程统计
    const purchasedCourses = purchases.filter(p => p.resourceType === 'course');
    const totalSpent = purchasedCourses.reduce((sum, p) => sum + p.amount, 0);
    
    // 学习记录统计
    const completedLessons = learningRecords.filter(r => r.completed);
    const totalLearningTime = learningRecords.reduce((sum, r) => sum + (r.totalTimeSpent || 0), 0);
    
    // 最近学习统计
    const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentLearning = learningRecords.filter(r => new Date(r.lastAccessed) > last7Days);
    const recentLearningTime = recentLearning.reduce((sum, r) => sum + (r.totalTimeSpent || 0), 0);
    
    return {
      purchasedCourses: {
        count: purchasedCourses.length,
        totalSpent: totalSpent
      },
      learning: {
        totalLessons: learningRecords.length,
        completedLessons: completedLessons.length,
        completionRate: learningRecords.length > 0 ? Math.round((completedLessons.length / learningRecords.length) * 100) : 0,
        totalLearningTime: totalLearningTime,
        recentLearningTime: recentLearningTime,
        dailyAverage: Math.round(totalLearningTime / (learningRecords.length > 0 ? learningRecords.length : 1))
      },
      engagement: {
        lastActive: learningRecords.length > 0 ? 
          new Date(Math.max(...learningRecords.map(r => new Date(r.lastAccessed).getTime()))) : 
          null,
        activeDays: new Set(learningRecords.map(r => new Date(r.lastAccessed).toDateString())).size
      }
    };
  }
  
  // 获取用户已购课程
  async getUserPurchasedCourses(userId) {
    const purchases = this.userPurchases.get(userId) || [];
    return purchases.filter(p => p.resourceType === 'course');
  }
  
  // 获取用户订单
  async getUserOrders(userId, filters = {}) {
    let orders = this.userOrders.get(userId) || [];
    
    // 应用筛选
    if (filters.status) {
      orders = orders.filter(order => order.status === filters.status);
    }
    
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      orders = orders.filter(order => new Date(order.createdAt) >= start);
    }
    
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      orders = orders.filter(order => new Date(order.createdAt) <= end);
    }
    
    // 排序
    const sortField = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'desc';
    
    orders.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    return orders;
  }
  
  // 获取订单详情
  async getOrderDetails(userId, orderId) {
    const orders = this.userOrders.get(userId) || [];
    const order = orders.find(o => o.id === orderId);
    
    if (!order) return null;
    
    // 获取支付详情
    const paymentDetails = await this.getPaymentDetails(orderId);
    
    // 获取物流信息（如果是实物商品）
    const shippingInfo = await this.getShippingInfo(orderId);
    
    return {
      ...order,
      paymentDetails,
      shippingInfo
    };
  }
  
  // 获取用户学习记录
  async getUserLearningRecords(userId, filters = {}) {
    let records = this.userLearningRecords.get(userId) || [];
    
    // 应用筛选
    if (filters.courseId) {
      records = records.filter(r => r.courseId === filters.courseId);
    }
    
    if (filters.completed !== undefined) {
      records = records.filter(r => r.completed === filters.completed);
    }
    
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      records = records.filter(r => new Date(r.lastAccessed) >= start);
    }
    
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      records = records.filter(r => new Date(r.lastAccessed) <= end);
    }
    
    // 分组和统计
    if (filters.groupBy === 'course') {
      return this.groupLearningRecordsByCourse(records);
    }
    
    if (filters.groupBy === 'date') {
      return this.groupLearningRecordsByDate(records);
    }
    
    // 排序
    const sortField = filters.sortBy || 'lastAccessed';
    const sortOrder = filters.sortOrder || 'desc';
    
    records.sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];
      
      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    return records;
  }
  
  // 按课程分组学习记录
  groupLearningRecordsByCourse(records) {
    const groups = {};
    
    records.forEach(record => {
      if (!groups[record.courseId]) {
        groups[record.courseId] = {
          courseId: record.courseId,
          courseTitle: record.courseTitle,
          totalLessons: 0,
          completedLessons: 0,
          totalTimeSpent: 0,
          lastAccessed: record.lastAccessed,
          lessons: []
        };
      }
      
      groups[record.courseId].totalLessons++;
      groups[record.courseId].totalTimeSpent += (record.totalTimeSpent || 0);
      
      if (record.completed) {
        groups[record.courseId].completedLessons++;
      }
      
      if (new Date(record.lastAccessed) > new Date(groups[record.courseId].lastAccessed)) {
        groups[record.courseId].lastAccessed = record.lastAccessed;
      }
      
      groups[record.courseId].lessons.push(record);
    });
    
    // 计算完成率
    Object.values(groups).forEach(group => {
      group.completionRate = Math.round((group.completedLessons / group.totalLessons) * 100);
    });
    
    return Object.values(groups);
  }
  
  // 按日期分组学习记录
  groupLearningRecordsByDate(records) {
    const groups = {};
    
    records.forEach(record => {
      const date = new Date(record.lastAccessed).toDateString();
      
      if (!groups[date]) {
        groups[date] = {
          date: date,
          totalLessons: 0,
          totalTimeSpent: 0,
          courses: new Set(),
          lessons: []
        };
      }
      
      groups[date].totalLessons++;
      groups[date].totalTimeSpent += (record.totalTimeSpent || 0);
      groups[date].courses.add(record.courseTitle);
      groups[date].lessons.push(record);
    });
    
    // 转换Set为数组
    Object.values(groups).forEach(group => {
      group.courses = Array.from(group.courses);
    });
    
    return Object.values(groups);
  }
  
  // 更新学习记录
  async updateLearningRecord(userId, recordData) {
    const records = this.userLearningRecords.get(userId) || [];
    
    // 查找现有记录
    const existingIndex = records.findIndex(r => 
      r.courseId === recordData.courseId && 
      r.lessonId === recordData.lessonId
    );
    
    if (existingIndex >= 0) {
      // 更新现有记录
      records[existingIndex] = {
        ...records[existingIndex],
        ...recordData,
        lastAccessed: new Date(),
        updatedAt: new Date()
      };
    } else {
      // 创建新记录
      const newRecord = {
        id: `record_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
        userId: userId,
        ...recordData,
        lastAccessed: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      records.push(newRecord);
    }
    
    this.userLearningRecords.set(userId, records);
    
    // 更新用户统计数据
    await this.updateUserLearningStats(userId);
    
    return records;
  }
  
  // 更新用户学习统计
  async updateUserLearningStats(userId) {
    const records = this.userLearningRecords.get(userId) || [];
    const stats = this.calculateUserStats(userId, [], records);
    
    // 这里可以保存到用户统计表中
    return stats;
  }
  
  // 获取用户个人资料
  async getUserProfile(userId) {
    return this.userProfiles.get(userId) || {};
  }
  
  // 更新用户个人资料
  async updateUserProfile(userId, profileData) {
    const existingProfile = this.userProfiles.get(userId) || {};
    
    const updatedProfile = {
      ...existingProfile,
      ...profileData,
      userId: userId,
      updatedAt: new Date()
    };
    
    this.userProfiles.set(userId, updatedProfile);
    
    // 同步更新用户基本信息
    const user = this.users.get(userId);
    if (user && profileData.realName) {
      user.username = profileData.realName;
    }
    
    return updatedProfile;
  }
  
  // 获取用户设置
  async getUserSettings(userId) {
    return this.userSettings.get(userId) || {};
  }
  
  // 更新用户设置
  async updateUserSettings(userId, settingsData) {
    const existingSettings = this.userSettings.get(userId) || {};
    
    const updatedSettings = {
      ...existingSettings,
      ...settingsData,
      userId: userId,
      updatedAt: new Date()
    };
    
    this.userSettings.set(userId, updatedSettings);
    return updatedSettings;
  }
  
  // 获取用户通知
  async getUserNotifications(userId, filters = {}) {
    let notifications = this.userNotifications.get(userId) || [];
    
    if (filters.unreadOnly) {
      notifications = notifications.filter(n => !n.read);
    }
    
    if (filters.type) {
      notifications = notifications.filter(n => n.type === filters.type);
    }
    
    // 排序（最新优先）
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return notifications;
  }
  
  // 标记通知为已读
  async markNotificationAsRead(userId, notificationId) {
    const notifications = this.userNotifications.get(userId) || [];
    const notificationIndex = notifications.findIndex(n => n.id === notificationId);
    
    if (notificationIndex >= 0) {
      notifications[notificationIndex].read = true;
      notifications[notificationIndex].readAt = new Date();
      return notifications[notificationIndex];
    }
    
    return null;
  }
  
  // 标记所有通知为已读
  async markAllNotificationsAsRead(userId) {
    const notifications = this.userNotifications.get(userId) || [];
    
    notifications.forEach(notification => {
      notification.read = true;
      notification.readAt = new Date();
    });
    
    return notifications;
  }
  
  // 获取用户钱包信息
  async getUserWallet(userId) {
    return this.userWallets.get(userId) || {
      userId: userId,
      balance: 0,
      currency: 'CNY',
      transactions: [],
      updatedAt: new Date()
    };
  }
  
  // 钱包充值
  async rechargeWallet(userId, amount, paymentMethod, description) {
    const wallet = await this.getUserWallet(userId);
    
    const transaction = {
      id: `transaction_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      type: 'recharge',
      amount: amount,
      description: description || `${paymentMethod}充值`,
      paymentMethod: paymentMethod,
      status: 'completed',
      createdAt: new Date()
    };
    
    wallet.balance += amount;
    wallet.transactions.push(transaction);
    wallet.updatedAt = new Date();
    
    this.userWallets.set(userId, wallet);
    
    return {
      wallet: wallet,
      transaction: transaction
    };
  }
  
  // 钱包消费
  async consumeWallet(userId, amount, description) {
    const wallet = await this.getUserWallet(userId);
    
    if (wallet.balance < amount) {
      throw new Error('余额不足');
    }
    
    const transaction = {
      id: `transaction_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      type: 'consumption',
      amount: -amount,
      description: description,
      status: 'completed',
      createdAt: new Date()
    };
    
    wallet.balance -= amount;
    wallet.transactions.push(transaction);
    wallet.updatedAt = new Date();
    
    this.userWallets.set(userId, wallet);
    
    return {
      wallet: wallet,
      transaction: transaction
    };
  }
  
  // 获取用户消息
  async getUserMessages(userId, filters = {}) {
    let messages = this.userMessages.get(userId) || [];
    
    if (filters.unreadOnly) {
      messages = messages.filter(m => !m.read);
    }
    
    if (filters.senderId) {
      messages = messages.filter(m => m.senderId === filters.senderId);
    }
    
    // 排序（最新优先）
    messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    return messages;
  }
  
  // 发送消息
  async sendMessage(senderId, receiverId, content, type = 'text') {
    const message = {
      id: `message_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      senderId: senderId,
      receiverId: receiverId,
      content: content,
      type: type,
      read: false,
      createdAt: new Date()
    };
    
    // 添加到接收者的消息列表
    const receiverMessages = this.userMessages.get(receiverId) || [];
    receiverMessages.push(message);
    this.userMessages.set(receiverId, receiverMessages);
    
    // 如果是私聊，也添加到发送者的消息列表
    if (type === 'private') {
      const senderMessages = this.userMessages.get(senderId) || [];
      senderMessages.push({
        ...message,
        isSent: true
      });
      this.userMessages.set(senderId, senderMessages);
    }
    
    return message;
  }
  
  // 获取用户学习报告
  async getUserLearningReport(userId, period = 'month') {
    const records = this.userLearningRecords.get(userId) || [];
    
    let startDate;
    const endDate = new Date();
    
    switch (period) {
      case 'week':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }
    
    // 过滤指定时间段内的记录
    const periodRecords = records.filter(r => new Date(r.lastAccessed) >= startDate);
    
    // 按日期分组
    const dailyStats = {};
    const courseStats = {};
    
    periodRecords.forEach(record => {
      // 按日期统计
      const date = new Date(record.lastAccessed).toDateString();
      if (!dailyStats[date]) {
        dailyStats[date] = {
          date: date,
          lessonsCount: 0,
          learningTime: 0,
          completedLessons: 0
        };
      }
      
      dailyStats[date].lessonsCount++;
      dailyStats[date].learningTime += (record.totalTimeSpent || 0);
      if (record.completed) {
        dailyStats[date].completedLessons++;
      }
      
      // 按课程统计
      if (!courseStats[record.courseId]) {
        courseStats[record.courseId] = {
          courseId: record.courseId,
          courseTitle: record.courseTitle,
          lessonsCount: 0,
          learningTime: 0,
          completedLessons: 0
        };
      }
      
      courseStats[record.courseId].lessonsCount++;
      courseStats[record.courseId].learningTime += (record.totalTimeSpent || 0);
      if (record.completed) {
        courseStats[record.courseId].completedLessons++;
      }
    });
    
    // 计算总统计
    const totalLessons = periodRecords.length;
    const totalLearningTime = periodRecords.reduce((sum, r) => sum + (r.totalTimeSpent || 0), 0);
    const completedLessons = periodRecords.filter(r => r.completed).length;
    
    // 计算学习趋势
    const dailyStatsArray = Object.values(dailyStats);
    dailyStatsArray.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // 计算学习习惯
    const learningTimesByHour = new Array(24).fill(0);
    periodRecords.forEach(record => {
      const hour = new Date(record.lastAccessed).getHours();
      learningTimesByHour[hour] += (record.totalTimeSpent || 0);
    });
    
    return {
      period: {
        start: startDate,
        end: endDate,
        days: Math.ceil((endDate - startDate) / (24 * 60 * 60 * 1000))
      },
      summary: {
        totalLessons: totalLessons,
        completedLessons: completedLessons,
        completionRate: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
        totalLearningTime: totalLearningTime,
        averageDailyTime: Math.round(totalLearningTime / (dailyStatsArray.length || 1)),
        activeDays: dailyStatsArray.length
      },
      dailyStats: dailyStatsArray,
      courseStats: Object.values(courseStats),
      learningPatterns: {
        preferredHours: learningTimesByHour,
        mostActiveDays: dailyStatsArray
          .sort((a, b) => b.learningTime - a.learningTime)
          .slice(0, 3),
        fastestCompletion: periodRecords
          .filter(r => r.completed)
          .sort((a, b) => (a.totalTimeSpent || 0) - (b.totalTimeSpent || 0))
          .slice(0, 3)
      },
      recommendations: this.generateLearningRecommendations(periodRecords, courseStats)
    };
  }
  
  // 生成学习建议
  generateLearningRecommendations(records, courseStats) {
    const recommendations = [];
    
    // 检查是否有长时间未学习的课程
    const now = new Date();
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const inactiveCourses = Object.values(courseStats).filter(course => {
      const courseRecords = records.filter(r => r.courseId === course.courseId);
      if (courseRecords.length === 0) return false;
      
      const lastAccess = new Date(Math.max(...courseRecords.map(r => new Date(r.lastAccessed).getTime())));
      return lastAccess < twoWeeksAgo && course.completedLessons < course.lessonsCount;
    });
    
    if (inactiveCourses.length > 0) {
      recommendations.push({
        type: 'inactive_course',
        title: '继续学习未完成的课程',
        description: `您有 ${inactiveCourses.length} 门课程超过2周未学习`,
        courses: inactiveCourses.map(course => ({
          id: course.courseId,
          title: course.courseTitle,
          progress: Math.round((course.completedLessons / course.lessonsCount) * 100)
        }))
      });
    }
    
    // 检查是否有即将完成的课程
    const nearlyCompletedCourses = Object.values(courseStats).filter(course => {
      const progress = (course.completedLessons / course.lessonsCount) * 100;
      return progress >= 70 && progress < 100;
    });
    
    if (nearlyCompletedCourses.length > 0) {
      recommendations.push({
        type: 'nearly_completed',
        title: '即将完成的学习目标',
        description: `您有 ${nearlyCompletedCourses.length} 门课程即将完成`,
        courses: nearlyCompletedCourses.map(course => ({
          id: course.courseId,
          title: course.courseTitle,
          progress: Math.round((course.completedLessons / course.lessonsCount) * 100),
          remainingLessons: course.lessonsCount - course.completedLessons
        }))
      });
    }
    
    // 检查学习时间分布
    const totalTime = records.reduce((sum, r) => sum + (r.totalTimeSpent || 0), 0);
    if (totalTime < 3600) { // 少于1小时
      recommendations.push({
        type: 'increase_time',
        title: '增加学习时间',
        description: '建议每天至少学习30分钟，持续学习效果更好',
        target: '每日30分钟'
      });
    }
    
    // 检查学习习惯
    const morningRecords = records.filter(r => {
      const hour = new Date(r.lastAccessed).getHours();
      return hour >= 6 && hour < 12;
    });
    
    if (morningRecords.length / records.length < 0.3) {
      recommendations.push({
        type: 'morning_learning',
        title: '尝试早晨学习',
        description: '研究表明早晨学习效果更好，记忆更牢固',
        benefit: '提高学习效率30%'
      });
    }
    
    return recommendations;
  }
  
  // 获取用户成就
  async getUserAchievements(userId) {
    const records = this.userLearningRecords.get(userId) || [];
    const purchases = this.userPurchases.get(userId) || [];
    
    const achievements = [];
    
    // 学习时长成就
    const totalLearningTime = records.reduce((sum, r) => sum + (r.totalTimeSpent || 0), 0);
    
    if (totalLearningTime >= 3600) { // 1小时
      achievements.push({
        id: 'learner_1h',
        title: '学习新星',
        description: '累计学习1小时',
        icon: '⭐',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    if (totalLearningTime >= 18000) { // 5小时
      achievements.push({
        id: 'learner_5h',
        title: '学习达人',
        description: '累计学习5小时',
        icon: '🏆',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    if (totalLearningTime >= 36000) { // 10小时
      achievements.push({
        id: 'learner_10h',
        title: '学习大师',
        description: '累计学习10小时',
        icon: '👑',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    // 课程完成成就
    const completedCourses = new Set(
      records
        .filter(r => r.completed)
        .map(r => r.courseId)
    );
    
    if (completedCourses.size >= 1) {
      achievements.push({
        id: 'course_complete_1',
        title: '课程完成者',
        description: '完成1门课程',
        icon: '📚',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    if (completedCourses.size >= 3) {
      achievements.push({
        id: 'course_complete_3',
        title: '课程专家',
        description: '完成3门课程',
        icon: '🎓',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    // 连续学习成就
    const dates = new Set(records.map(r => new Date(r.lastAccessed).toDateString()));
    const dateArray = Array.from(dates).sort();
    
    let consecutiveDays = 0;
    let maxConsecutive = 0;
    let currentStreak = 0;
    
    for (let i = 0; i < dateArray.length; i++) {
      if (i === 0) {
        consecutiveDays = 1;
        currentStreak = 1;
      } else {
        const prevDate = new Date(dateArray[i - 1]);
        const currDate = new Date(dateArray[i]);
        const diffDays = Math.floor((currDate - prevDate) / (24 * 60 * 60 * 1000));
        
        if (diffDays === 1) {
          consecutiveDays++;
          currentStreak++;
        } else {
          maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
          consecutiveDays = 1;
          currentStreak = diffDays === 1 ? currentStreak + 1 : 1;
        }
      }
    }
    
    maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
    
    if (maxConsecutive >= 7) {
      achievements.push({
        id: 'streak_7',
        title: '坚持一周',
        description: '连续学习7天',
        icon: '🔥',
        unlockedAt: new Date(),
        progress: 100
      });
    }
    
    // 购买成就
    if (purchases.length >= 1) {
      achievements.push({
        id: 'first_purchase',
        title: '首次购买',
        description: '第一次购买课程',
        icon: '💳',
        unlockedAt: purchases[0].purchasedAt,
        progress: 100
      });
    }
    
    // 计算总成就进度
    const totalAchievements = achievements.length;
    const unlockedAchievements = achievements.filter(a => a.unlockedAt).length;
    const progress = totalAchievements > 0 ? Math.round((unlockedAchievements / totalAchievements) * 100) : 0;
    
    return {
      achievements: achievements,
      stats: {
        total: totalAchievements,
        unlocked: unlockedAchievements,
        progress: progress,
        currentStreak: currentStreak,
        maxStreak: maxConsecutive
      }
    };
  }
  
  // 工具方法（模拟数据）
  async getPaymentDetails(orderId) {
    // 模拟支付详情
    return {
      orderId: orderId,
      paymentMethod: 'wechat',
      transactionId: `tx_${orderId}`,
      paidAmount: 29900,
      paidAt: new Date(),
      status: 'completed'
    };
  }
  
  async getShippingInfo(orderId) {
    // 模拟物流信息（如果是实物商品）
    return null;
  }
}

// 创建Express应用
const app = express();
const port = process.env.PORT || 3004;

// 初始化用户中心系统
const userCenter = new UserCenterSystem();

// 中间件
app.use(express.json());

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
    // 简化认证，实际中应该验证JWT
    const userId = token.replace('user_', '');
    const user = userCenter.users.get(`user_${userId}`);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: '用户不存在'
      });
    }
    
    req.userId = `user_${userId}`;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: '认证失败'
    });
  }
};

// API路由

// 1. 获取用户完整信息
app.get('/api/user-center/full-info', authenticate, async (req, res) => {
  try {
    const fullInfo = await userCenter.getUserFullInfo(req.userId);
    
    if (!fullInfo) {
      return res.status(404).json({
        success: false,
        error: '用户不存在'
      });
    }
    
    res.json({
      success: true,
      data: fullInfo
    });
    
  } catch (error) {
    console.error('获取用户完整信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 2. 获取用户已购课程
app.get('/api/user-center/purchased-courses', authenticate, async (req, res) => {
  try {
    const courses = await userCenter.getUserPurchasedCourses(req.userId);
    
    res.json({
      success: true,
      data: courses
    });
    
  } catch (error) {
    console.error('获取已购课程失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 3. 获取用户订单
app.get('/api/user-center/orders', authenticate, async (req, res) => {
  try {
    const filters = req.query;
    const orders = await userCenter.getUserOrders(req.userId, filters);
    
    res.json({
      success: true,
      data: orders
    });
    
  } catch (error) {
    console.error('获取用户订单失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 4. 获取订单详情
app.get('/api/user-center/orders/:orderId', authenticate, async (req, res) => {
  try {
    const { orderId } = req.params;
    const orderDetails = await userCenter.getOrderDetails(req.userId, orderId);
    
    if (!orderDetails) {
      return res.status(404).json({
        success: false,
        error: '订单不存在'
      });
    }
    
    res.json({
      success: true,
      data: orderDetails
    });
    
  } catch (error) {
    console.error('获取订单详情失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 5. 获取用户学习记录
app.get('/api/user-center/learning-records', authenticate, async (req, res) => {
  try {
    const filters = req.query;
    const records = await userCenter.getUserLearningRecords(req.userId, filters);
    
    res.json({
      success: true,
      data: records
    });
    
  } catch (error) {
    console.error('获取学习记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 6. 更新学习记录
app.post('/api/user-center/learning-records', authenticate, async (req, res) => {
  try {
    const recordData = req.body;
    
    if (!recordData.courseId || !recordData.lessonId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数: courseId, lessonId'
      });
    }
    
    const updatedRecords = await userCenter.updateLearningRecord(req.userId, recordData);
    
    res.json({
      success: true,
      data: updatedRecords
    });
    
  } catch (error) {
    console.error('更新学习记录失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 7. 获取用户个人资料
app.get('/api/user-center/profile', authenticate, async (req, res) => {
  try {
    const profile = await userCenter.getUserProfile(req.userId);
    
    res.json({
      success: true,
      data: profile
    });
    
  } catch (error) {
    console.error('获取个人资料失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 8. 更新用户个人资料
app.put('/api/user-center/profile', authenticate, async (req, res) => {
  try {
    const profileData = req.body;
    const updatedProfile = await userCenter.updateUserProfile(req.userId, profileData);
    
    res.json({
      success: true,
      data: updatedProfile
    });
    
  } catch (error) {
    console.error('更新个人资料失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 9. 获取用户设置
app.get('/api/user-center/settings', authenticate, async (req, res) => {
  try {
    const settings = await userCenter.getUserSettings(req.userId);
    
    res.json({
      success: true,
      data: settings
    });
    
  } catch (error) {
    console.error('获取用户设置失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 10. 更新用户设置
app.put('/api/user-center/settings', authenticate, async (req, res) => {
  try {
    const settingsData = req.body;
    const updatedSettings = await userCenter.updateUserSettings(req.userId, settingsData);
    
    res.json({
      success: true,
      data: updatedSettings
    });
    
  } catch (error) {
    console.error('更新用户设置失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 11. 获取用户通知
app.get('/api/user-center/notifications', authenticate, async (req, res) => {
  try {
    const filters = req.query;
    const notifications = await userCenter.getUserNotifications(req.userId, filters);
    
    res.json({
      success: true,
      data: notifications
    });
    
  } catch (error) {
    console.error('获取用户通知失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 12. 标记通知为已读
app.put('/api/user-center/notifications/:notificationId/read', authenticate, async (req, res) => {
  try {
    const { notificationId } = req.params;
    const notification = await userCenter.markNotificationAsRead(req.userId, notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        error: '通知不存在'
      });
    }
    
    res.json({
      success: true,
      data: notification
    });
    
  } catch (error) {
    console.error('标记通知为已读失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 13. 标记所有通知为已读
app.put('/api/user-center/notifications/read-all', authenticate, async (req, res) => {
  try {
    const notifications = await userCenter.markAllNotificationsAsRead(req.userId);
    
    res.json({
      success: true,
      data: notifications
    });
    
  } catch (error) {
    console.error('标记所有通知为已读失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 14. 获取用户钱包信息
app.get('/api/user-center/wallet', authenticate, async (req, res) => {
  try {
    const wallet = await userCenter.getUserWallet(req.userId);
    
    res.json({
      success: true,
      data: wallet
    });
    
  } catch (error) {
    console.error('获取钱包信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 15. 钱包充值
app.post('/api/user-center/wallet/recharge', authenticate, async (req, res) => {
  try {
    const { amount, paymentMethod, description } = req.body;
    
    if (!amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数: amount, paymentMethod'
      });
    }
    
    const result = await userCenter.rechargeWallet(req.userId, amount, paymentMethod, description);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('钱包充值失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 16. 获取用户学习报告
app.get('/api/user-center/learning-report', authenticate, async (req, res) => {
  try {
    const { period } = req.query;
    const report = await userCenter.getUserLearningReport(req.userId, period || 'month');
    
    res.json({
      success: true,
      data: report
    });
    
  } catch (error) {
    console.error('获取学习报告失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 17. 获取用户成就
app.get('/api/user-center/achievements', authenticate, async (req, res) => {
  try {
    const achievements = await userCenter.getUserAchievements(req.userId);
    
    res.json({
      success: true,
      data: achievements
    });
    
  } catch (error) {
    console.error('获取用户成就失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 18. 获取用户消息
app.get('/api/user-center/messages', authenticate, async (req, res) => {
  try {
    const filters = req.query;
    const messages = await userCenter.getUserMessages(req.userId, filters);
    
    res.json({
      success: true,
      data: messages
    });
    
  } catch (error) {
    console.error('获取用户消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 19. 发送消息
app.post('/api/user-center/messages', authenticate, async (req, res) => {
  try {
    const { receiverId, content, type } = req.body;
    
    if (!receiverId || !content) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数: receiverId, content'
      });
    }
    
    const message = await userCenter.sendMessage(req.userId, receiverId, content, type || 'text');
    
    res.json({
      success: true,
      data: message
    });
    
  } catch (error) {
    console.error('发送消息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 20. 获取用户统计数据
app.get('/api/user-center/stats', authenticate, async (req, res) => {
  try {
    const purchases = await userCenter.getUserPurchasedCourses(req.userId);
    const records = await userCenter.getUserLearningRecords(req.userId);
    const stats = userCenter.calculateUserStats(req.userId, purchases, records);
    
    res.json({
      success: true,
      data: stats
    });
    
  } catch (error) {
    console.error('获取用户统计数据失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 21. 健康检查
app.get('/api/user-center/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      system: 'user-center-system',
      version: '1.0.0',
      stats: {
        users: userCenter.users.size,
        profiles: userCenter.userProfiles.size,
        purchases: Array.from(userCenter.userPurchases.values()).flat().length,
        orders: Array.from(userCenter.userOrders.values()).flat().length,
        learningRecords: Array.from(userCenter.userLearningRecords.values()).flat().length
      }
    }
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('用户中心系统错误:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 启动服务器
if (require.main === module) {
  app.listen(port, () => {
    console.log(`用户中心系统运行在 http://localhost:${port}`);
    console.log('可用接口:');
    console.log('  GET  /api/user-center/full-info - 获取用户完整信息');
    console.log('  GET  /api/user-center/purchased-courses - 获取已购课程');
    console.log('  GET  /api/user-center/orders - 获取用户订单');
    console.log('  GET  /api/user-center/orders/:orderId - 获取订单详情');
    console.log('  GET  /api/user-center/learning-records - 获取学习记录');
    console.log('  POST /api/user-center/learning-records - 更新学习记录');
    console.log('  GET  /api/user-center/profile - 获取个人资料');
    console.log('  PUT  /api/user-center/profile - 更新个人资料');
    console.log('  GET  /api/user-center/settings - 获取用户设置');
    console.log('  PUT  /api/user-center/settings - 更新用户设置');
    console.log('  GET  /api/user-center/notifications - 获取用户通知');
    console.log('  PUT  /api/user-center/notifications/:id/read - 标记通知为已读');
    console.log('  PUT  /api/user-center/notifications/read-all - 标记所有通知为已读');
    console.log('  GET  /api/user-center/wallet - 获取钱包信息');
    console.log('  POST /api/user-center/wallet/recharge - 钱包充值');
    console.log('  GET  /api/user-center/learning-report - 获取学习报告');
    console.log('  GET  /api/user-center/achievements - 获取用户成就');
    console.log('  GET  /api/user-center/messages - 获取用户消息');
    console.log('  POST /api/user-center/messages - 发送消息');
    console.log('  GET  /api/user-center/stats - 获取用户统计数据');
  });
}

module.exports = {
  app,
  userCenter
};