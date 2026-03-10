/**
 * 祈洺咨询 - 付费内容权限控制系统
 * 实现购买后才能看的完整权限控制
 */

const express = require('express');
const crypto = require('crypto');

// 权限控制系统
class PaidContentAccessControl {
  constructor() {
    this.accessRules = new Map();
    this.userPurchases = new Map();
    this.courseAccess = new Map();
    this.licenses = new Map();
    this.auditLogs = [];
    
    this.initDefaultRules();
  }
  
  initDefaultRules() {
    // 默认权限规则
    this.accessRules.set('course', {
      type: 'course',
      accessLevels: {
        free: 0,      // 免费访问
        preview: 1,   // 试看
        purchased: 2, // 已购买
        admin: 3      // 管理员
      },
      checkFunction: this.checkCourseAccess.bind(this)
    });
    
    this.accessRules.set('video', {
      type: 'video',
      accessLevels: {
        free: 0,
        preview: 1,
        purchased: 2,
        admin: 3
      },
      checkFunction: this.checkVideoAccess.bind(this)
    });
    
    this.accessRules.set('article', {
      type: 'article',
      accessLevels: {
        free: 0,
        premium: 1,
        purchased: 2,
        admin: 3
      },
      checkFunction: this.checkArticleAccess.bind(this)
    });
  }
  
  // 核心权限检查方法
  async checkAccess(userId, resourceType, resourceId, requiredLevel = 'purchased') {
    try {
      // 获取权限规则
      const rule = this.accessRules.get(resourceType);
      if (!rule) {
        return {
          allowed: false,
          reason: '无效的资源类型',
          code: 'INVALID_RESOURCE_TYPE'
        };
      }
      
      // 检查用户是否存在
      if (!userId) {
        return {
          allowed: false,
          reason: '用户未登录',
          code: 'USER_NOT_LOGGED_IN',
          requiredAction: 'login'
        };
      }
      
      // 获取用户信息
      const user = await this.getUserInfo(userId);
      if (!user) {
        return {
          allowed: false,
          reason: '用户不存在',
          code: 'USER_NOT_FOUND'
        };
      }
      
      // 检查管理员权限
      if (user.role === 'admin') {
        this.logAccess(userId, resourceType, resourceId, 'admin', true);
        return {
          allowed: true,
          reason: '管理员权限',
          accessLevel: 'admin',
          userRole: 'admin'
        };
      }
      
      // 根据资源类型调用相应的检查函数
      const checkResult = await rule.checkFunction(userId, resourceId, requiredLevel, user);
      
      // 记录访问日志
      this.logAccess(userId, resourceType, resourceId, requiredLevel, checkResult.allowed);
      
      return checkResult;
      
    } catch (error) {
      console.error('权限检查失败:', error);
      return {
        allowed: false,
        reason: '权限检查失败',
        code: 'CHECK_FAILED',
        error: error.message
      };
    }
  }
  
  // 课程访问检查
  async checkCourseAccess(userId, courseId, requiredLevel, user) {
    // 获取课程信息
    const course = await this.getCourseInfo(courseId);
    if (!course) {
      return {
        allowed: false,
        reason: '课程不存在',
        code: 'COURSE_NOT_FOUND'
      };
    }
    
    // 检查是否是免费课程
    if (course.isFree) {
      return {
        allowed: true,
        reason: '免费课程',
        accessLevel: 'free',
        course: course
      };
    }
    
    // 检查是否已购买
    const hasPurchased = await this.hasUserPurchasedCourse(userId, courseId);
    if (hasPurchased) {
      return {
        allowed: true,
        reason: '已购买课程',
        accessLevel: 'purchased',
        purchaseDate: hasPurchased.purchasedAt,
        course: course
      };
    }
    
    // 检查试看权限
    if (requiredLevel === 'preview' && course.freePreview) {
      return {
        allowed: true,
        reason: '试看权限',
        accessLevel: 'preview',
        previewLimit: course.previewLimit || 3, // 默认3节试看
        course: course
      };
    }
    
    // 检查访问时间限制
    const accessDuringPromotion = await this.checkPromotionalAccess(userId, courseId);
    if (accessDuringPromotion) {
      return {
        allowed: true,
        reason: '促销期间访问',
        accessLevel: 'promotion',
        promotionEnd: accessDuringPromotion.endTime,
        course: course
      };
    }
    
    // 需要购买
    return {
      allowed: false,
      reason: '需要购买课程',
      code: 'COURSE_PURCHASE_REQUIRED',
      requiredAction: 'purchase',
      course: course,
      price: course.price,
      previewAvailable: !!course.freePreview
    };
  }
  
  // 视频访问检查
  async checkVideoAccess(userId, videoId, requiredLevel, user) {
    // 获取视频信息
    const video = await this.getVideoInfo(videoId);
    if (!video) {
      return {
        allowed: false,
        reason: '视频不存在',
        code: 'VIDEO_NOT_FOUND'
      };
    }
    
    // 获取所属课程
    const course = await this.getCourseByVideo(videoId);
    if (!course) {
      return {
        allowed: false,
        reason: '视频所属课程不存在',
        code: 'PARENT_COURSE_NOT_FOUND'
      };
    }
    
    // 检查课程访问权限
    const courseAccess = await this.checkCourseAccess(userId, course.id, requiredLevel, user);
    
    if (!courseAccess.allowed) {
      return {
        ...courseAccess,
        video: video,
        course: course
      };
    }
    
    // 检查视频特定权限
    if (video.isFree) {
      return {
        allowed: true,
        reason: '免费视频',
        accessLevel: 'free',
        video: video,
        course: course
      };
    }
    
    // 检查试看视频
    if (requiredLevel === 'preview' && video.isFreePreview) {
      // 检查试看次数限制
      const previewCount = await this.getUserPreviewCount(userId, video.courseId);
      const maxPreviews = course.previewLimit || 3;
      
      if (previewCount >= maxPreviews) {
        return {
          allowed: false,
          reason: '试看次数已用完',
          code: 'PREVIEW_LIMIT_EXCEEDED',
          requiredAction: 'purchase',
          previewsUsed: previewCount,
          maxPreviews: maxPreviews,
          video: video,
          course: course
        };
      }
      
      // 记录试看
      await this.recordPreview(userId, videoId);
      
      return {
        allowed: true,
        reason: '试看视频',
        accessLevel: 'preview',
        previewsUsed: previewCount + 1,
        maxPreviews: maxPreviews,
        video: video,
        course: course
      };
    }
    
    // 已购买课程的所有视频
    return {
      allowed: true,
      reason: '已购买课程视频',
      accessLevel: 'purchased',
      video: video,
      course: course
    };
  }
  
  // 文章访问检查
  async checkArticleAccess(userId, articleId, requiredLevel, user) {
    // 获取文章信息
    const article = await this.getArticleInfo(articleId);
    if (!article) {
      return {
        allowed: false,
        reason: '文章不存在',
        code: 'ARTICLE_NOT_FOUND'
      };
    }
    
    // 检查是否是免费文章
    if (!article.isPremium) {
      return {
        allowed: true,
        reason: '免费文章',
        accessLevel: 'free',
        article: article
      };
    }
    
    // 检查用户订阅状态
    const subscription = await this.getUserSubscription(userId);
    
    if (subscription && subscription.isActive) {
      return {
        allowed: true,
        reason: '订阅用户',
        accessLevel: 'premium',
        subscription: subscription,
        article: article
      };
    }
    
    // 检查是否单独购买
    const hasPurchased = await this.hasUserPurchasedArticle(userId, articleId);
    if (hasPurchased) {
      return {
        allowed: true,
        reason: '已购买文章',
        accessLevel: 'purchased',
        purchaseDate: hasPurchased.purchasedAt,
        article: article
      };
    }
    
    // 需要购买或订阅
    return {
      allowed: false,
      reason: '需要购买或订阅',
      code: 'ARTICLE_ACCESS_DENIED',
      requiredAction: article.purchaseType === 'subscription' ? 'subscribe' : 'purchase',
      article: article,
      price: article.price,
      subscriptionPrice: article.subscriptionPrice
    };
  }
  
  // 用户购买管理
  async recordPurchase(userId, resourceType, resourceId, purchaseData) {
    const purchaseId = `purchase_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    
    const purchase = {
      id: purchaseId,
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      purchaseData: purchaseData,
      purchasedAt: new Date(),
      expiresAt: purchaseData.expiresAt || null,
      status: 'active',
      orderId: purchaseData.orderId
    };
    
    // 保存购买记录
    const key = `${userId}-${resourceType}-${resourceId}`;
    this.userPurchases.set(key, purchase);
    
    // 更新课程访问权限
    if (resourceType === 'course') {
      await this.grantCourseAccess(userId, resourceId, purchase);
    }
    
    // 记录审计日志
    this.logPurchase(purchase);
    
    return purchase;
  }
  
  // 授予课程访问权限
  async grantCourseAccess(userId, courseId, purchase) {
    const accessKey = `${userId}-${courseId}`;
    
    const access = {
      userId: userId,
      courseId: courseId,
      purchaseId: purchase.id,
      grantedAt: new Date(),
      expiresAt: purchase.expiresAt,
      accessLevel: 'purchased',
      status: 'active',
      lastAccessed: null
    };
    
    this.courseAccess.set(accessKey, access);
    
    // 通知其他系统
    await this.notifyAccessGranted(userId, courseId, purchase);
    
    return access;
  }
  
  // 检查用户是否购买课程
  async hasUserPurchasedCourse(userId, courseId) {
    const key = `${userId}-course-${courseId}`;
    const purchase = this.userPurchases.get(key);
    
    if (!purchase) return null;
    
    // 检查是否过期
    if (purchase.expiresAt && new Date(purchase.expiresAt) < new Date()) {
      purchase.status = 'expired';
      return null;
    }
    
    return purchase;
  }
  
  // 许可证管理
  async generateLicense(userId, resourceType, resourceId, licenseData) {
    const licenseId = `license_${Date.now()}_${crypto.randomBytes(12).toString('hex')}`;
    
    const license = {
      id: licenseId,
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      licenseData: licenseData,
      issuedAt: new Date(),
      expiresAt: licenseData.expiresAt || null,
      status: 'active',
      signature: this.generateLicenseSignature(licenseId, userId, resourceId)
    };
    
    this.licenses.set(licenseId, license);
    
    return license;
  }
  
  // 验证许可证
  async verifyLicense(licenseId, userId, resourceId) {
    const license = this.licenses.get(licenseId);
    
    if (!license) {
      return {
        valid: false,
        reason: '许可证不存在',
        code: 'LICENSE_NOT_FOUND'
      };
    }
    
    // 检查许可证状态
    if (license.status !== 'active') {
      return {
        valid: false,
        reason: '许可证已失效',
        code: 'LICENSE_INACTIVE',
        status: license.status
      };
    }
    
    // 检查是否过期
    if (license.expiresAt && new Date(license.expiresAt) < new Date()) {
      license.status = 'expired';
      return {
        valid: false,
        reason: '许可证已过期',
        code: 'LICENSE_EXPIRED',
        expiredAt: license.expiresAt
      };
    }
    
    // 验证签名
    const expectedSignature = this.generateLicenseSignature(license.id, license.userId, license.resourceId);
    if (license.signature !== expectedSignature) {
      return {
        valid: false,
        reason: '许可证签名无效',
        code: 'INVALID_SIGNATURE'
      };
    }
    
    // 检查用户和资源匹配
    if (license.userId !== userId || license.resourceId !== resourceId) {
      return {
        valid: false,
        reason: '许可证不匹配',
        code: 'LICENSE_MISMATCH'
      };
    }
    
    return {
      valid: true,
      license: license,
      accessLevel: 'licensed'
    };
  }
  
  // 时间限制访问
  async grantTemporaryAccess(userId, resourceType, resourceId, durationHours) {
    const accessId = `temp_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    const expiresAt = new Date(Date.now() + durationHours * 60 * 60 * 1000);
    
    const temporaryAccess = {
      id: accessId,
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      grantedAt: new Date(),
      expiresAt: expiresAt,
      durationHours: durationHours,
      status: 'active'
    };
    
    const key = `${userId}-${resourceType}-${resourceId}-temp`;
    this.courseAccess.set(key, temporaryAccess);
    
    return temporaryAccess;
  }
  
  // 促销活动访问
  async checkPromotionalAccess(userId, resourceId) {
    // 这里可以集成促销活动系统
    // 返回促销期间的访问权限信息
    return null; // 默认没有促销
  }
  
  // 免费试用
  async grantFreeTrial(userId, resourceType, resourceId, trialDays) {
    const trialId = `trial_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    const expiresAt = new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000);
    
    const trial = {
      id: trialId,
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      grantedAt: new Date(),
      expiresAt: expiresAt,
      trialDays: trialDays,
      status: 'active'
    };
    
    const key = `${userId}-${resourceType}-${resourceId}-trial`;
    this.courseAccess.set(key, trial);
    
    return trial;
  }
  
  // 访问统计
  async recordAccess(userId, resourceType, resourceId, action = 'view') {
    const accessId = `access_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    
    const accessRecord = {
      id: accessId,
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      action: action,
      accessedAt: new Date(),
      ipAddress: null, // 实际中应该从请求中获取
      userAgent: null,
      referrer: null
    };
    
    // 保存访问记录
    this.auditLogs.push(accessRecord);
    
    // 更新最后访问时间
    if (resourceType === 'course') {
      const accessKey = `${userId}-${resourceId}`;
      const courseAccess = this.courseAccess.get(accessKey);
      if (courseAccess) {
        courseAccess.lastAccessed = new Date();
      }
    }
    
    return accessRecord;
  }
  
  // 获取用户访问统计
  async getUserAccessStats(userId, resourceType = null, startDate = null, endDate = null) {
    let logs = this.auditLogs.filter(log => log.userId === userId);
    
    if (resourceType) {
      logs = logs.filter(log => log.resourceType === resourceType);
    }
    
    if (startDate) {
      const start = new Date(startDate);
      logs = logs.filter(log => new Date(log.accessedAt) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      logs = logs.filter(log => new Date(log.accessedAt) <= end);
    }
    
    // 统计访问次数
    const accessCount = logs.length;
    
    // 按资源类型分组
    const byResourceType = {};
    logs.forEach(log => {
      if (!byResourceType[log.resourceType]) {
        byResourceType[log.resourceType] = 0;
      }
      byResourceType[log.resourceType]++;
    });
    
    // 按资源分组
    const byResource = {};
    logs.forEach(log => {
      const key = `${log.resourceType}:${log.resourceId}`;
      if (!byResource[key]) {
        byResource[key] = {
          resourceType: log.resourceType,
          resourceId: log.resourceId,
          count: 0,
          lastAccess: log.accessedAt
        };
      }
      byResource[key].count++;
      if (new Date(log.accessedAt) > new Date(byResource[key].lastAccess)) {
        byResource[key].lastAccess = log.accessedAt;
      }
    });
    
    return {
      userId: userId,
      totalAccesses: accessCount,
      period: {
        start: startDate,
        end: endDate
      },
      byResourceType: byResourceType,
      byResource: Object.values(byResource),
      recentAccesses: logs.slice(-10).reverse() // 最近10次访问
    };
  }
  
  // 权限吊销
  async revokeAccess(userId, resourceType, resourceId, reason) {
    const key = `${userId}-${resourceType}-${resourceId}`;
    const access = this.courseAccess.get(key);
    
    if (access) {
      access.status = 'revoked';
      access.revokedAt = new Date();
      access.revocationReason = reason;
      
      // 记录吊销日志
      this.logRevocation(userId, resourceType, resourceId, reason);
      
      return {
        success: true,
        access: access
      };
    }
    
    return {
      success: false,
      reason: '访问权限不存在'
    };
  }
  
  // 批量权限检查
  async batchCheckAccess(userId, resources) {
    const results = [];
    
    for (const resource of resources) {
      const result = await this.checkAccess(
        userId, 
        resource.type, 
        resource.id, 
        resource.requiredLevel || 'purchased'
      );
      
      results.push({
        resource: resource,
        access: result
      });
    }
    
    return results;
  }
  
  // 模拟数据方法（实际中应该连接数据库）
  async getUserInfo(userId) {
    // 模拟用户数据
    return {
      id: userId,
      username: `user_${userId}`,
      email: `user${userId}@example.com`,
      role: 'user',
      createdAt: new Date('2024-01-01'),
      subscription: null
    };
  }
  
  async getCourseInfo(courseId) {
    // 模拟课程数据
    const courses = {
      'course_psychology_basic': {
        id: 'course_psychology_basic',
        title: '心理学基础入门',
        description: '从零开始学习心理学基础知识',
        price: 29900,
        isFree: false,
        freePreview: true,
        previewLimit: 3,
        duration: '10小时',
        level: '初级',
        category: '心理学',
        tags: ['基础', '入门', '心理学']
      },
      'course_free_intro': {
        id: 'course_free_intro',
        title: '心理学免费导论',
        description: '心理学基础知识免费课程',
        price: 0,
        isFree: true,
        freePreview: false,
        duration: '2小时',
        level: '初级',
        category: '心理学',
        tags: ['免费', '导论', '心理学']
      }
    };
    
    return courses[courseId] || null;
  }
  
  async getVideoInfo(videoId) {
    // 模拟视频数据
    return {
      id: videoId,
      title: '心理学基础视频',
      courseId: 'course_psychology_basic',
      isFree: false,
      isFreePreview: true,
      duration: 1200,
      size: 150 * 1024 * 1024
    };
  }
  
  async getCourseByVideo(videoId) {
    // 模拟通过视频找课程
    return {
      id: 'course_psychology_basic',
      title: '心理学基础入门',
      price: 29900,
      isFree: false,
      freePreview: true
    };
  }
  
  async getArticleInfo(articleId) {
    // 模拟文章数据
    return {
      id: articleId,
      title: '心理学研究文章',
      isPremium: true,
      purchaseType: 'subscription',
      price: 9900,
      subscriptionPrice: 19900
    };
  }
  
  async getUserSubscription(userId) {
    // 模拟用户订阅数据
    return null; // 默认没有订阅
  }
  
  async hasUserPurchasedArticle(userId, articleId) {
    // 模拟文章购买数据
    return null; // 默认没有购买
  }
  
  async getUserPreviewCount(userId, courseId) {
    // 模拟试看次数
    return 0; // 默认0次
  }
  
  async recordPreview(userId, videoId) {
    // 记录试看
    return true;
  }
  
  // 工具方法
  generateLicenseSignature(licenseId, userId, resourceId) {
    const data = `${licenseId}:${userId}:${resourceId}:${process.env.LICENSE_SECRET || 'default_secret'}`;
    return crypto.createHash('sha256').update(data).digest('hex');
  }
  
  logAccess(userId, resourceType, resourceId, requiredLevel, allowed) {
    const log = {
      timestamp: new Date(),
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      requiredLevel: requiredLevel,
      allowed: allowed,
      decision: allowed ? 'GRANTED' : 'DENIED'
    };
    
    this.auditLogs.push(log);
  }
  
  logPurchase(purchase) {
    const log = {
      timestamp: new Date(),
      type: 'PURCHASE',
      userId: purchase.userId,
      resourceType: purchase.resourceType,
      resourceId: purchase.resourceId,
      purchaseId: purchase.id,
      amount: purchase.purchaseData.amount || 0
    };
    
    this.auditLogs.push(log);
  }
  
  logRevocation(userId, resourceType, resourceId, reason) {
    const log = {
      timestamp: new Date(),
      type: 'REVOCATION',
      userId: userId,
      resourceType: resourceType,
      resourceId: resourceId,
      reason: reason
    };
    
    this.auditLogs.push(log);
  }
  
  async notifyAccessGranted(userId, resourceId, purchase) {
    // 通知其他系统权限已授予
    // 实际中可能发送邮件、站内信等
    console.log(`Access granted: ${userId} to ${resourceId}`);
  }
}

// 创建Express应用
const app = express();
const port = process.env.PORT || 3003;

// 初始化权限控制系统
const accessControl = new PaidContentAccessControl();

// 中间件
app.use(express.json());

// API路由

// 1. 检查访问权限
app.post('/api/access/check', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, requiredLevel } = req.body;
    
    if (!userId || !resourceType || !resourceId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数: userId, resourceType, resourceId'
      });
    }
    
    const result = await accessControl.checkAccess(userId, resourceType, resourceId, requiredLevel);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('权限检查API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 2. 批量检查权限
app.post('/api/access/batch-check', async (req, res) => {
  try {
    const { userId, resources } = req.body;
    
    if (!userId || !resources || !Array.isArray(resources)) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数: userId, resources (数组)'
      });
    }
    
    const results = await accessControl.batchCheckAccess(userId, resources);
    
    res.json({
      success: true,
      data: results
    });
    
  } catch (error) {
    console.error('批量权限检查API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 3. 记录购买
app.post('/api/access/record-purchase', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, purchaseData } = req.body;
    
    if (!userId || !resourceType || !resourceId || !purchaseData) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const purchase = await accessControl.recordPurchase(userId, resourceType, resourceId, purchaseData);
    
    res.json({
      success: true,
      data: purchase
    });
    
  } catch (error) {
    console.error('记录购买API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 4. 生成许可证
app.post('/api/access/generate-license', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, licenseData } = req.body;
    
    if (!userId || !resourceType || !resourceId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const license = await accessControl.generateLicense(userId, resourceType, resourceId, licenseData || {});
    
    res.json({
      success: true,
      data: license
    });
    
  } catch (error) {
    console.error('生成许可证API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 5. 验证许可证
app.post('/api/access/verify-license', async (req, res) => {
  try {
    const { licenseId, userId, resourceId } = req.body;
    
    if (!licenseId || !userId || !resourceId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const result = await accessControl.verifyLicense(licenseId, userId, resourceId);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('验证许可证API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 6. 授予临时访问权限
app.post('/api/access/grant-temporary', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, durationHours } = req.body;
    
    if (!userId || !resourceType || !resourceId || !durationHours) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const access = await accessControl.grantTemporaryAccess(userId, resourceType, resourceId, durationHours);
    
    res.json({
      success: true,
      data: access
    });
    
  } catch (error) {
    console.error('授予临时访问API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 7. 授予免费试用
app.post('/api/access/grant-trial', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, trialDays } = req.body;
    
    if (!userId || !resourceType || !resourceId || !trialDays) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const trial = await accessControl.grantFreeTrial(userId, resourceType, resourceId, trialDays);
    
    res.json({
      success: true,
      data: trial
    });
    
  } catch (error) {
    console.error('授予免费试用API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 8. 记录访问
app.post('/api/access/record', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, action } = req.body;
    
    if (!userId || !resourceType || !resourceId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const record = await accessControl.recordAccess(userId, resourceType, resourceId, action || 'view');
    
    res.json({
      success: true,
      data: record
    });
    
  } catch (error) {
    console.error('记录访问API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 9. 获取访问统计
app.get('/api/access/stats/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { resourceType, startDate, endDate } = req.query;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: '缺少userId参数'
      });
    }
    
    const stats = await accessControl.getUserAccessStats(userId, resourceType, startDate, endDate);
    
    res.json({
      success: true,
      data: stats
    });
    
  } catch (error) {
    console.error('获取访问统计API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 10. 吊销访问权限
app.post('/api/access/revoke', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, reason } = req.body;
    
    if (!userId || !resourceType || !resourceId || !reason) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const result = await accessControl.revokeAccess(userId, resourceType, resourceId, reason);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('吊销访问权限API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 11. 获取用户购买记录
app.get('/api/access/purchases/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        error: '缺少userId参数'
      });
    }
    
    // 获取所有购买记录
    const purchases = [];
    for (const [key, purchase] of accessControl.userPurchases) {
      if (purchase.userId === userId) {
        purchases.push(purchase);
      }
    }
    
    res.json({
      success: true,
      data: purchases
    });
    
  } catch (error) {
    console.error('获取购买记录API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 12. 检查课程访问状态
app.get('/api/access/course/:userId/:courseId', async (req, res) => {
  try {
    const { userId, courseId } = req.params;
    
    if (!userId || !courseId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const result = await accessControl.checkAccess(userId, 'course', courseId);
    
    res.json({
      success: true,
      data: result
    });
    
  } catch (error) {
    console.error('检查课程访问API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 13. 健康检查
app.get('/api/access/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      system: 'paid-content-access-control',
      version: '1.0.0',
      stats: {
        accessRules: accessControl.accessRules.size,
        userPurchases: accessControl.userPurchases.size,
        courseAccess: accessControl.courseAccess.size,
        licenses: accessControl.licenses.size,
        auditLogs: accessControl.auditLogs.length
      }
    }
  });
});

// 14. 模拟购买（测试用）
app.post('/api/access/simulate-purchase', async (req, res) => {
  try {
    const { userId, resourceType, resourceId, amount } = req.body;
    
    if (!userId || !resourceType || !resourceId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const purchaseData = {
      amount: amount || 0,
      orderId: `test_order_${Date.now()}`,
      paymentMethod: 'test',
      expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1年后
    };
    
    const purchase = await accessControl.recordPurchase(userId, resourceType, resourceId, purchaseData);
    
    res.json({
      success: true,
      data: purchase,
      message: '模拟购买成功'
    });
    
  } catch (error) {
    console.error('模拟购买API失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('权限系统错误:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 启动服务器
if (require.main === module) {
  app.listen(port, () => {
    console.log(`付费权限控制系统运行在 http://localhost:${port}`);
    console.log('可用接口:');
    console.log('  POST /api/access/check - 检查访问权限');
    console.log('  POST /api/access/batch-check - 批量检查权限');
    console.log('  POST /api/access/record-purchase - 记录购买');
    console.log('  POST /api/access/generate-license - 生成许可证');
    console.log('  POST /api/access/verify-license - 验证许可证');
    console.log('  POST /api/access/grant-temporary - 授予临时访问');
    console.log('  POST /api/access/grant-trial - 授予免费试用');
    console.log('  POST /api/access/record - 记录访问');
    console.log('  GET  /api/access/stats/:userId - 获取访问统计');
    console.log('  POST /api/access/revoke - 吊销访问权限');
    console.log('  GET  /api/access/purchases/:userId - 获取购买记录');
    console.log('  GET  /api/access/course/:userId/:courseId - 检查课程访问');
    console.log('  POST /api/access/simulate-purchase - 模拟购买（测试）');
  });
}

module.exports = {
  app,
  accessControl
};