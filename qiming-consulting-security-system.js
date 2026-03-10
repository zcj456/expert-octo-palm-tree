/**
 * 祈洺咨询 - 合规与安全功能系统
 * 实现用户协议、隐私政策、防刷机制等安全功能
 */

// 安全系统配置
const SECURITY_CONFIG = {
  // 防刷策略
  antiFraud: {
    // IP限制
    ip: {
      maxRequestsPerHour: 100, // 每小时最大请求数
      blacklistDuration: 24 * 60 * 60 * 1000, // 黑名单持续时间(24小时)
      suspiciousThreshold: 50 // 可疑阈值
    },
    
    // 用户行为限制
    userBehavior: {
      maxLoginAttempts: 5, // 最大登录尝试次数
      loginCooldown: 30 * 60 * 1000, // 登录冷却时间(30分钟)
      maxPasswordResetAttempts: 3 // 最大密码重置尝试次数
    },
    
    // 支付安全
    payment: {
      maxFailedPayments: 3, // 最大失败支付次数
      paymentCooldown: 10 * 60 * 1000, // 支付冷却时间(10分钟)
      suspiciousAmount: 10000 // 可疑金额阈值
    }
  },
  
  // 内容安全
  contentSecurity: {
    // 敏感词过滤
    sensitiveWords: [
      '赌博', '诈骗', '色情', '暴力', '毒品', '武器',
      '政治敏感', '反动', '邪教', '恐怖主义', '违禁品'
    ],
    
    // 链接安全
    urlSafety: {
      allowedDomains: [
        'qiming-consulting.com',
        'weixin.qq.com',
        'alipay.com',
        'baidu.com',
        'github.com'
      ],
      blockShorteners: true // 屏蔽短链接
    }
  },
  
  // 隐私保护
  privacyProtection: {
    dataRetention: {
      userData: 365 * 24 * 60 * 60 * 1000, // 用户数据保留1年
      logs: 90 * 24 * 60 * 60 * 1000, // 日志保留90天
      analytics: 30 * 24 * 60 * 60 * 1000 // 分析数据保留30天
    },
    
    // 数据加密
    encryption: {
      algorithm: 'AES-GCM',
      keyLength: 256
    },
    
    // 匿名化
    anonymization: {
      enabled: true,
      fields: ['ipAddress', 'userAgent', 'locationData']
    }
  },
  
  // 合规要求
  compliance: {
    // GDPR相关
    gdpr: {
      enabled: true,
      cookieConsent: true,
      dataPortability: true,
      rightToErasure: true
    },
    
    // 中国法律法规
    chinaRegulations: {
      realNameVerification: true,
      contentReview: true,
      dataLocalization: true
    }
  }
};

// 合规与安全系统核心类
class SecurityComplianceSystem {
  constructor() {
    this.securityLogs = JSON.parse(localStorage.getItem('security_logs')) || [];
    this.blacklist = JSON.parse(localStorage.getItem('security_blacklist')) || {};
    this.securitySettings = JSON.parse(localStorage.getItem('security_settings')) || SECURITY_CONFIG;
    
    this.initializeSecurityMeasures();
  }

  // 初始化安全措施
  initializeSecurityMeasures() {
    this.cleanupOldLogs();
    this.updateBlacklistStatus();
  }

  // 清理过期日志
  cleanupOldLogs() {
    const now = Date.now();
    const retentionPeriod = this.securitySettings.privacyProtection.dataRetention.logs;
    
    this.securityLogs = this.securityLogs.filter(log => 
      now - log.timestamp < retentionPeriod
    );
    
    this.saveLogs();
  }

  // 更新黑名单状态
  updateBlacklistStatus() {
    const now = Date.now();
    const blacklistDuration = this.securitySettings.antiFraud.ip.blacklistDuration;
    
    Object.keys(this.blacklist).forEach(key => {
      const entry = this.blacklist[key];
      if (now - entry.blacklistedAt > blacklistDuration) {
        delete this.blacklist[key];
      }
    });
    
    this.saveBlacklist();
  }

  // 保存日志
  saveLogs() {
    localStorage.setItem('security_logs', JSON.stringify(this.securityLogs));
  }

  // 保存黑名单
  saveBlacklist() {
    localStorage.setItem('security_blacklist', JSON.stringify(this.blacklist));
  }

  // 保存设置
  saveSettings() {
    localStorage.setItem('security_settings', JSON.stringify(this.securitySettings));
  }

  // 记录安全日志
  logSecurityEvent(event) {
    const logEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: event.type,
      severity: event.severity || 'info',
      userId: event.userId,
      ipAddress: event.ipAddress,
      userAgent: event.userAgent,
      action: event.action,
      details: event.details || {},
      timestamp: Date.now(),
      location: event.location,
      resolved: false
    };

    this.securityLogs.push(logEntry);
    
    // 保持日志大小可控
    if (this.securityLogs.length > 10000) {
      this.securityLogs = this.securityLogs.slice(-5000);
    }
    
    this.saveLogs();
    
    // 根据事件严重性采取相应措施
    this.handleSecurityEvent(logEntry);
    
    return logEntry;
  }

  // 处理安全事件
  handleSecurityEvent(logEntry) {
    switch (logEntry.type) {
      case 'failed_login':
        this.handleFailedLogin(logEntry);
        break;
        
      case 'suspicious_payment':
        this.handleSuspiciousPayment(logEntry);
        break;
        
      case 'ip_abuse':
        this.handleIpAbuse(logEntry);
        break;
        
      case 'data_breach_attempt':
        this.handleDataBreachAttempt(logEntry);
        break;
    }
    
    // 触发安全事件通知
    this.dispatchSecurityEvent(logEntry);
  }

  // 处理登录失败
  handleFailedLogin(logEntry) {
    const { ipAddress } = logEntry;
    
    // 检查IP的失败登录次数
    const recentFailedLogins = this.securityLogs.filter(log => 
      log.type === 'failed_login' && 
      log.ipAddress === ipAddress &&
      Date.now() - log.timestamp < 60 * 60 * 1000 // 1小时内
    ).length;
    
    if (recentFailedLogins >= this.securitySettings.antiFraud.userBehavior.maxLoginAttempts) {
      // 将IP加入黑名单
      this.addToBlacklist(ipAddress, 'excessive_failed_logins');
      
      // 记录安全事件
      this.logSecurityEvent({
        type: 'ip_blocked',
        severity: 'high',
        ipAddress,
        action: 'block_ip',
        details: {
          reason: 'excessive_failed_logins',
          failedAttempts: recentFailedLogins
        }
      });
    }
  }

  // 处理可疑支付
  handleSuspiciousPayment(logEntry) {
    const { ipAddress, userId, details } = logEntry;
    
    // 检查IP的可疑支付次数
    const recentSuspiciousPayments = this.securityLogs.filter(log => 
      log.type === 'suspicious_payment' && 
      log.ipAddress === ipAddress &&
      Date.now() - log.timestamp < 24 * 60 * 60 * 1000 // 24小时内
    ).length;
    
    if (recentSuspiciousPayments >= this.securitySettings.antiFraud.payment.maxFailedPayments) {
      // 将IP加入黑名单
      this.addToBlacklist(ipAddress, 'suspicious_payment_pattern');
      
      // 暂停用户支付功能
      this.suspendUserPayment(userId);
      
      // 通知管理员
      this.notifyAdmin('suspicious_payment_detected', {
        userId,
        ipAddress,
        paymentCount: recentSuspiciousPayments
      });
    }
  }

  // 处理IP滥用
  handleIpAbuse(logEntry) {
    const { ipAddress, details } = logEntry;
    
    // 检查IP请求频率
    const recentRequests = this.securityLogs.filter(log => 
      log.ipAddress === ipAddress &&
      Date.now() - log.timestamp < 60 * 60 * 1000 // 1小时内
    ).length;
    
    if (recentRequests >= this.securitySettings.antiFraud.ip.maxRequestsPerHour) {
      // 将IP加入黑名单
      this.addToBlacklist(ipAddress, 'request_rate_limit_exceeded');
      
      // 记录安全事件
      this.logSecurityEvent({
        type: 'ddos_protection_triggered',
        severity: 'high',
        ipAddress,
        action: 'rate_limit_ip',
        details: {
          requestCount: recentRequests,
          timeFrame: '1小时'
        }
      });
    }
  }

  // 处理数据泄露尝试
  handleDataBreachAttempt(logEntry) {
    const { ipAddress, userId, details } = logEntry;
    
    // 立即将IP加入黑名单
    this.addToBlacklist(ipAddress, 'data_breach_attempt');
    
    // 暂停用户账户
    if (userId) {
      this.suspendUserAccount(userId);
    }
    
    // 通知管理员
    this.notifyAdmin('data_breach_attempt_detected', {
      userId,
      ipAddress,
      attemptDetails: details
    });
  }

  // 添加IP到黑名单
  addToBlacklist(ipAddress, reason) {
    const now = Date.now();
    
    this.blacklist[ipAddress] = {
      ipAddress,
      reason,
      blacklistedAt: now,
      expirationTime: now + this.securitySettings.antiFraud.ip.blacklistDuration
    };
    
    this.saveBlacklist();
    
    // 触发黑名单更新事件
    this.dispatchBlacklistUpdate();
  }

  // 暂停用户支付功能
  suspendUserPayment(userId) {
    const user = this.getUserById(userId);
    if (user) {
      user.paymentSuspended = true;
      user.paymentSuspensionReason = 'suspicious_activity';
      user.paymentSuspendedAt = Date.now();
      
      // 在实际应用中，这里会更新数据库
      this.updateUserData(user);
    }
  }

  // 暂停用户账户
  suspendUserAccount(userId) {
    const user = this.getUserById(userId);
    if (user) {
      user.accountSuspended = true;
      user.suspensionReason = 'security_concerns';
      user.suspendedAt = Date.now();
      
      // 在实际应用中，这里会更新数据库
      this.updateUserData(user);
    }
  }

  // 通知管理员
  notifyAdmin(eventType, data) {
    // 在实际应用中，这里会发送邮件、短信或推送通知
    console.log(`管理员通知 - ${eventType}:`, data);
    
    // 记录通知事件
    this.logSecurityEvent({
      type: 'admin_notification_sent',
      severity: 'medium',
      action: 'notify_admin',
      details: {
        eventType,
        data,
        timestamp: new Date().toISOString()
      }
    });
  }

  // 派发安全事件
  dispatchSecurityEvent(logEntry) {
    const event = new CustomEvent('securityEvent', { detail: logEntry });
    document.dispatchEvent(event);
  }

  // 派发黑名单更新事件
  dispatchBlacklistUpdate() {
    const event = new CustomEvent('blacklistUpdated', { detail: this.blacklist });
    document.dispatchEvent(event);
  }

  // 获取用户信息（模拟）
  getUserById(userId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    return users.find(u => u.id === userId);
  }

  // 更新用户数据（模拟）
  updateUserData(user) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const index = users.findIndex(u => u.id === user.id);
    
    if (index !== -1) {
      users[index] = user;
      localStorage.setItem('users', JSON.stringify(users));
    }
  }

  // 检查IP是否在黑名单中
  isIpBlacklisted(ipAddress) {
    const entry = this.blacklist[ipAddress];
    if (!entry) return false;
    
    // 检查是否过期
    if (Date.now() > entry.expirationTime) {
      delete this.blacklist[ipAddress];
      this.saveBlacklist();
      return false;
    }
    
    return true;
  }

  // 获取IP请求统计
  getIpRequestStats(ipAddress, timeFrame = '1h') {
    const now = Date.now();
    let timeWindow;
    
    switch (timeFrame) {
      case '1h':
        timeWindow = 60 * 60 * 1000;
        break;
      case '24h':
        timeWindow = 24 * 60 * 60 * 1000;
        break;
      case '7d':
        timeWindow = 7 * 24 * 60 * 60 * 1000;
        break;
      default:
        timeWindow = 60 * 60 * 1000;
    }
    
    const logsInWindow = this.securityLogs.filter(log => 
      log.ipAddress === ipAddress &&
      now - log.timestamp < timeWindow
    );
    
    return {
      ipAddress,
      timeFrame,
      totalRequests: logsInWindow.length,
      failedLogins: logsInWindow.filter(log => log.type === 'failed_login').length,
      suspiciousPayments: logsInWindow.filter(log => log.type === 'suspicious_payment').length,
      uniqueUserAgents: [...new Set(logsInWindow.map(log => log.userAgent))].length,
      lastRequestTime: logsInWindow.length > 0 ? 
        new Date(logsInWindow[logsInWindow.length - 1].timestamp).toISOString() : null
    };
  }

  // 敏感词过滤
  filterSensitiveWords(text) {
    const sensitiveWords = this.securitySettings.contentSecurity.sensitiveWords;
    let filteredText = text;
    let foundWords = [];
    
    sensitiveWords.forEach(word => {
      const regex = new RegExp(word, 'gi');
      if (regex.test(filteredText)) {
        foundWords.push(word);
        filteredText = filteredText.replace(regex, '***');
      }
    });
    
    return {
      original: text,
      filtered: filteredText,
      foundWords,
      hasSensitiveContent: foundWords.length > 0
    };
  }

  // 验证URL安全性
  validateUrlSafety(url) {
    try {
      const urlObj = new URL(url);
      const allowedDomains = this.securitySettings.contentSecurity.urlSafety.allowedDomains;
      const domain = urlObj.hostname;
      
      // 检查是否短链接
      const isShortener = this.securitySettings.contentSecurity.urlSafety.blockShorteners && 
        this.isUrlShortener(url);
      
      // 检查是否允许的域名
      const isAllowed = allowedDomains.some(allowed => 
        domain === allowed || domain.endsWith(`.${allowed}`)
      );
      
      return {
        url,
        domain,
        isShortener,
        isAllowed,
        isSafe: !isShortener && (allowedDomains.length === 0 || isAllowed),
        protocol: urlObj.protocol,
        port: urlObj.port,
        path: urlObj.pathname,
        query: urlObj.search,
        hash: urlObj.hash
      };
      
    } catch (error) {
      return {
        url,
        error: 'Invalid URL',
        isSafe: false
      };
    }
  }

  // 检查是否为短链接
  isUrlShortener(url) {
    const shortenerDomains = [
      'bit.ly', 't.co', 'tinyurl.com', 'ow.ly', 'buff.ly',
      'goo.gl', 'is.gd', 'v.gd', 'shorte.st', 'adf.ly'
    ];
    
    const domain = url.toLowerCase();
    return shortenerDomains.some(shortener => domain.includes(shortener));
  }

  // 获取安全报告
  getSecurityReport(timePeriod = '7d') {
    const now = Date.now();
    let timeWindow;
    
    switch (timePeriod) {
      case '24h':
        timeWindow = 24 * 60 * 60 * 1000;
        break;
      case '7d':
        timeWindow = 7 * 24 * 60 * 60 * 1000;
        break;
      case '30d':
        timeWindow = 30 * 24 * 60 * 60 * 1000;
        break;
      default:
        timeWindow = 7 * 24 * 60 * 60 * 1000;
    }
    
    const recentLogs = this.securityLogs.filter(log => 
      now - log.timestamp < timeWindow
    );
    
    // 统计不同类型的事件
    const eventStats = {};
    recentLogs.forEach(log => {
      if (!eventStats[log.type]) {
        eventStats[log.type] = {
          count: 0,
          highSeverity: 0,
          mediumSeverity: 0,
          lowSeverity: 0
        };
      }
      
      eventStats[log.type].count++;
      
      switch (log.severity) {
        case 'high':
          eventStats[log.type].highSeverity++;
          break;
        case 'medium':
          eventStats[log.type].mediumSeverity++;
          break;
        case 'low':
          eventStats[log.type].lowSeverity++;
          break;
      }
    });
    
    // 统计IP活动
    const ipActivity = {};
    recentLogs.forEach(log => {
      const ip = log.ipAddress;
      if (!ipActivity[ip]) {
        ipActivity[ip] = {
          ipAddress: ip,
          totalRequests: 0,
          eventTypes: new Set(),
          lastActivity: log.timestamp,
          userIds: new Set()
        };
      }
      
      ipActivity[ip].totalRequests++;
      ipActivity[ip].eventTypes.add(log.type);
      ipActivity[ip].lastActivity = Math.max(ipActivity[ip].lastActivity, log.timestamp);
      
      if (log.userId && log.userId !== 'anonymous') {
        ipActivity[ip].userIds.add(log.userId);
      }
    });
    
    // 转换Set为Array
    Object.values(ipActivity).forEach(activity => {
      activity.eventTypes = Array.from(activity.eventTypes);
      activity.userIds = Array.from(activity.userIds);
    });
    
    return {
      period: {
        start: new Date(now - timeWindow).toISOString(),
        end: new Date(now).toISOString(),
        duration: timePeriod
      },
      summary: {
        totalEvents: recentLogs.length,
        highSeverityEvents: recentLogs.filter(log => log.severity === 'high').length,
        uniqueIps: Object.keys(ipActivity).length,
        activeUsers: new Set(recentLogs.map(log => log.userId).filter(id => id && id !== 'anonymous')).size
      },
      eventStats,
      ipActivity: Object.values(ipActivity).sort((a, b) => b.totalRequests - a.totalRequests),
      blacklistCount: Object.keys(this.blacklist).length,
      topSensitiveWords: this.getTopSensitiveWords(recentLogs)
    };
  }

  // 获取热门敏感词
  getTopSensitiveWords(logs) {
    const contentWords = {};
    
    logs.forEach(log => {
      if (log.details && log.details.text) {
        const words = this.securitySettings.contentSecurity.sensitiveWords;
        const text = log.details.text.toLowerCase();
        
        words.forEach(word => {
          if (text.includes(word)) {
            contentWords[word] = (contentWords[word] || 0) + 1;
          }
        });
      }
    });
    
    return Object.entries(contentWords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([word, count]) => ({ word, count }));
  }

  // 更新安全设置
  updateSecuritySettings(updates) {
    this.securitySettings = {
      ...this.securitySettings,
      ...updates
    };
    
    this.saveSettings();
  }

  // 获取安全设置
  getSecuritySettings() {
    return this.securitySettings;
  }
}

// 合规文档系统
class ComplianceDocumentSystem {
  constructor() {
    this.documents = {
      // 用户协议
      userAgreement: this.getDefaultUserAgreement(),
      
      // 隐私政策
      privacyPolicy: this.getDefaultPrivacyPolicy(),
      
      // 退款政策
      refundPolicy: this.getDefaultRefundPolicy(),
      
      // 使用条款
      termsOfService: this.getDefaultTermsOfService(),
      
      // Cookie政策
      cookiePolicy: this.getDefaultCookiePolicy()
    };
  }

  // 获取默认用户协议
  getDefaultUserAgreement() {
    return {
      id: 'user_agreement_v1_0',
      version: '1.0',
      effectiveDate: '2024-01-01',
      title: '祈洺咨询用户协议',
      content: `
# 祈洺咨询用户协议

## 一、协议确认和接受
1. 欢迎您使用祈洺咨询平台（以下简称"本平台"）提供的心理咨询服务及相关课程。
2. 本协议是您与本平台之间关于使用本平台服务的法律协议。
3. 请您仔细阅读本协议的全部内容，如您对本协议的任何条款有异议，您可以选择不使用本平台。

## 二、服务说明
1. 本平台为您提供专业的心理咨询服务、心理健康课程及相关学习资料。
2. 本平台服务包括但不限于线上心理咨询、课程购买、学习社区等功能。
3. 本平台有权根据实际情况调整服务内容，调整后的协议将在平台上公布。

## 三、用户注册和账户安全
1. 您注册账户时应提供真实、准确、完整的信息。
2. 您需妥善保管账户密码，对账户下的一切行为承担责任。
3. 如发现账户被盗用，应立即通知本平台。

## 四、用户行为规范
1. 您在使用本平台时应遵守中国法律法规。
2. 不得发布违法、侵权、虚假、欺诈等信息。
3. 不得干扰本平台的正常运行。

## 五、知识产权
1. 本平台的所有内容均受知识产权法律保护。
2. 未经许可，不得复制、修改、传播本平台的任何内容。
3. 您上传的内容，您应确保拥有相应的权利。

## 六、责任限制
1. 本平台提供的心理咨询服务仅为辅助作用。
2. 如遇紧急心理状况，请及时寻求专业医疗帮助。
3. 本平台不对心理咨询效果作出任何保证。

## 七、协议修改
1. 本平台有权根据需要修改本协议。
2. 修改后的协议将在平台上公布。
3. 如您继续使用本平台，视为接受修改后的协议。

## 八、法律适用和争议解决
1. 本协议适用中华人民共和国法律。
2. 如发生争议，应首先通过友好协商解决。
3. 协商不成的，可向本平台所在地人民法院提起诉讼。

## 九、联系方式
如有任何问题，请联系客服：
- 邮箱：support@qiming-consulting.com
- 电话：400-xxx-xxxx
`
    };
  }

  // 获取默认隐私政策
  getDefaultPrivacyPolicy() {
    return {
      id: 'privacy_policy_v1_0',
      version: '1.0',
      effectiveDate: '2024-01-01',
      title: '祈洺咨询隐私政策',
      content: `
# 祈洺咨询隐私政策

## 一、信息收集
我们收集的信息包括：
1. 注册信息：用户名、邮箱、手机号等
2. 身份信息：真实姓名、身份证号（如需要实名认证）
3. 健康信息：心理咨询记录、心理测评结果
4. 行为信息：浏览记录、购买记录、学习进度
5. 设备信息：IP地址、设备型号、操作系统

## 二、信息使用
您的信息将用于：
1. 提供心理咨询和学习服务
2. 改进服务质量
3. 发送重要通知
4. 安全验证和防欺诈
5. 遵守法律法规要求

## 三、信息安全
我们采取的技术措施：
1. 数据加密传输和存储
2. 访问控制和认证机制
3. 定期安全审计
4. 备份和恢复机制

## 四、信息共享和披露
我们不会出售您的个人信息。
仅在以下情况共享：
1. 获得您的明确同意
2. 为提供您要求的服务
3. 遵守法律要求或政府指令
4. 保护本平台和用户的合法权益

## 五、您的权利
您拥有以下权利：
1. 访问您的个人信息
2. 更正错误信息
3. 删除个人信息
4. 撤回同意
5. 数据可携权

## 六、Cookie使用
我们使用Cookie：
1. 记住您的登录状态
2. 个性化服务
3. 分析用户行为
4. 广告投放（如适用）

## 七、政策更新
我们将及时更新隐私政策，
更新后将在平台上公布。

## 八、联系方式
如有问题，请联系：
privacy@qiming-consulting.com
`
    };
  }

  // 获取默认退款政策
  getDefaultRefundPolicy() {
    return {
      id: 'refund_policy_v1_0',
      version: '1.0',
      effectiveDate: '2024-01-01',
      title: '祈洺咨询退款政策',
      content: `
# 祈洺咨询退款政策

## 一、退款条件
### 课程购买退款
1. 购买后24小时内：全额退款
2. 购买后24小时到7天：50%退款
3. 购买超过7天：不予退款

### 咨询服务退款
1. 预约后24小时内取消：全额退款
2. 预约前1小时取消：50%退款
3. 开始前1小时内取消：不予退款
4. 未准时参加：视为自动放弃，不予退款

## 二、退款流程
1. 提交退款申请
2. 客服审核（1-3个工作日）
3. 退款处理（7-14个工作日）
4. 退款到账通知

## 三、特殊情况
以下情况可申请特殊退款：
1. 服务存在严重质量问题
2. 平台技术故障导致无法使用
3. 其他不可抗力因素

## 四、联系方式
退款申请请联系：
refund@qiming-consulting.com
`
    };
  }

  // 获取默认使用条款
  getDefaultTermsOfService() {
    return {
      id: 'terms_of_service_v1_0',
      version: '1.0',
      effectiveDate: '2024-01-01',
      title: '祈洺咨询使用条款',
      content: `
# 祈洺咨询使用条款

## 一、服务接受
1. 使用本平台即表示接受本条款
2. 如不同意条款，请勿使用本平台

## 二、服务变更
1. 本平台有权随时变更服务内容
2. 变更后的条款将在平台上公布
3. 继续使用视为接受变更

## 三、用户义务
1. 遵守中国法律法规
2. 提供真实信息
3. 不得干扰服务运行
4. 不得侵犯他人权利

## 四、平台权利
1. 审核用户发布的内容
2. 制止违法行为
3. 追究侵权责任
4. 暂停或终止服务

## 五、责任声明
1. 心理咨询仅为辅助服务
2. 不构成医疗建议
3. 紧急情况请及时就医
4. 本平台不承担相应责任

## 六、其他
1. 本条款最终解释权归本平台
2. 更新日期：2024年1月1日
`
    };
  }

  // 获取默认Cookie政策
  getDefaultCookiePolicy() {
    return {
      id: 'cookie_policy_v1_0',
      version: '1.0',
      effectiveDate: '2024-01-01',
      title: '祈洺咨询Cookie政策',
      content: `
# 祈洺咨询Cookie政策

## 一、Cookie类型
### 必要Cookie
1. 登录状态Cookie
2. 安全验证Cookie
3. 购物车Cookie

### 功能Cookie
1. 语言偏好Cookie
2. 主题设置Cookie
3. 记住我Cookie

### 分析Cookie
1. 访问统计Cookie
2. 用户行为分析Cookie

## 二、Cookie管理
您可以通过以下方式管理Cookie：
1. 浏览器设置
2. Cookie偏好设置
3. 选择不使用分析Cookie

## 三、Cookie用途
我们使用Cookie：
1. 提供基本功能
2. 改进用户体验
3. 分析服务使用情况
4. 投放相关广告（如适用）

## 四、更新政策
我们将根据需要更新Cookie政策。

## 五、联系方式
如有问题，请联系：
privacy@qiming-consulting.com
`
    };
  }

  // 获取文档
  getDocument(id) {
    return this.documents[id];
  }

  // 获取所有文档
  getAllDocuments() {
    return this.documents;
  }

  // 更新文档
  updateDocument(id, updates) {
    if (!this.documents[id]) return null;
    
    this.documents[id] = {
      ...this.documents[id],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    return this.documents[id];
  }

  // 获取最新版本的用户协议
  getLatestUserAgreement() {
    return this.documents.userAgreement;
  }

  // 获取最新版本的隐私政策
  getLatestPrivacyPolicy() {
    return this.documents.privacyPolicy;
  }
}

// 安全与合规前端组件
const SecurityFrontendComponents = {
  // Cookie同意组件
  CookieConsent: ({ onAccept, onReject, onCustomize }) => {
    return `
      <div class="cookie-consent">
        <div class="consent-content">
          <h3>Cookie设置</h3>
          <p>
            我们使用Cookie来提供更好的用户体验。部分Cookie是网站运行所必需的，
            其他Cookie用于分析和个性化服务。您可以管理您的Cookie偏好。
          </p>
          
          <div class="cookie-types">
            <div class="cookie-type">
              <label>
                <input type="checkbox" checked disabled>
                <strong>必要Cookie</strong>
                <span>网站运行所必需，无法禁用</span>
              </label>
            </div>
            
            <div class="cookie-type">
              <label>
                <input type="checkbox" checked id="functional-cookies">
                <strong>功能Cookie</strong>
                <span>记住您的偏好设置</span>
              </label>
            </div>
            
            <div class="cookie-type">
              <label>
                <input type="checkbox" checked id="analytical-cookies">
                <strong>分析Cookie</strong>
                <span>帮助我们改进服务</span>
              </label>
            </div>
          </div>
          
          <div class="consent-actions">
            <button class="btn-accept-all" onclick="${onAccept}()">
              接受所有Cookie
            </button>
            <button class="btn-customize" onclick="${onCustomize}()">
              自定义设置
            </button>
            <button class="btn-reject" onclick="${onReject}()">
              拒绝非必要Cookie
            </button>
          </div>
          
          <div class="consent-links">
            <a href="/privacy-policy">隐私政策</a>
            <a href="/cookie-policy">Cookie政策</a>
            <a href="/terms">使用条款</a>
          </div>
        </div>
      </div>
    `;
  },

  // 合规文档显示组件
  ComplianceDocument: ({ document, onAccept }) => {
    const acceptButton = onAccept ? `
      <div class="document-acceptance">
        <button class="btn-accept-document" onclick="${onAccept}('${document.id}')">
          我同意上述条款
        </button>
        <p class="acceptance-note">
          继续使用本平台即表示您同意遵守以上条款和政策。
        </p>
      </div>
    ` : '';
    
    return `
      <div class="compliance-document">
        <div class="document-header">
          <h2>${document.title}</h2>
          <div class="document-meta">
            <span class="version">版本：${document.version}</span>
            <span class="effective-date">生效日期：${document.effectiveDate}</span>
          </div>
        </div>
        
        <div class="document-content">
          ${document.content}
        </div>
        
        ${acceptButton}
      </div>
    `;
  },

  // 安全警告组件
  SecurityWarning: ({ message, type = 'warning', onDismiss, onAction }) => {
    const iconMap = {
      warning: '⚠️',
      error: '❌',
      info: 'ℹ️',
      success: '✅'
    };
    
    const icon = iconMap[type] || iconMap.warning;
    
    return `
      <div class="security-warning type-${type}">
        <div class="warning-icon">${icon}</div>
        <div class="warning-content">
          <p class="warning-message">${message}</p>
          <div class="warning-actions">
            ${onAction ? `
              <button class="btn-warning-action" onclick="${onAction}()">
                立即处理
              </button>
            ` : ''}
            ${onDismiss ? `
              <button class="btn-warning-dismiss" onclick="${onDismiss}()">
                稍后处理
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  // 两步验证组件
  TwoFactorAuth: ({ onVerify, onResend, onCancel }) => {
    return `
      <div class="two-factor-auth">
        <div class="auth-header">
          <h3>两步验证</h3>
          <p>我们已向您的邮箱发送了验证码</p>
        </div>
        
        <div class="auth-code-input">
          <input type="text" id="auth-code" placeholder="请输入验证码" maxlength="6" autocomplete="off">
          <button class="btn-resend" onclick="${onResend}()">
            重新发送
          </button>
        </div>
        
        <div class="auth-actions">
          <button class="btn-cancel" onclick="${onCancel}()">
            取消
          </button>
          <button class="btn-verify" onclick="verifyTwoFactorCode()">
            验证
          </button>
        </div>
      </div>
    `;
  },

  // 访问日志组件
  AccessLogs: ({ logs, onClear, onExport }) => {
    const formatTime = (timestamp) => {
      const date = new Date(timestamp);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    };
    
    const getSeverityClass = (severity) => {
      const map = {
        high: 'severity-high',
        medium: 'severity-medium',
        low: 'severity-low',
        info: 'severity-info'
      };
      return map[severity] || 'severity-info';
    };
    
    return `
      <div class="access-logs">
        <div class="logs-header">
          <h3>安全访问日志</h3>
          <div class="logs-actions">
            <button class="btn-clear-logs" onclick="${onClear}()">
              清除日志
            </button>
            <button class="btn-export-logs" onclick="${onExport}()">
              导出日志
            </button>
          </div>
        </div>
        
        <div class="logs-list">
          ${logs.length > 0 ? logs.map(log => `
            <div class="log-entry ${getSeverityClass(log.severity)}">
              <div class="log-time">${formatTime(log.timestamp)}</div>
              <div class="log-details">
                <div class="log-action">${log.action}</div>
                <div class="log-meta">
                  ${log.ipAddress ? `<span>IP: ${log.ipAddress}</span>` : ''}
                  ${log.location ? `<span>位置: ${log.location}</span>` : ''}
                </div>
                ${log.details && Object.keys(log.details).length > 0 ? `
                  <div class="log-extra">
                    ${Object.entries(log.details).map(([key, value]) => `
                      <span>${key}: ${JSON.stringify(value)}</span>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('') : `
            <div class="no-logs">
              <p>暂无访问日志</p>
            </div>
          `}
        </div>
      </div>
    `;
  }
};

// 安全与合规系统CSS样式
const SecuritySystemCSS = `
/* 合规与安全系统CSS样式 */

/* Cookie同意组件样式 */
.cookie-consent {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #ddd;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.1);
  z-index: 10000;
  padding: 1.5rem;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.consent-content {
  max-width: 1200px;
  margin: 0 auto;
}

.consent-content h3 {
  margin: 0 0 1rem 0;
  font-size: 1.3rem;
  color: #333;
}

.consent-content p {
  margin: 0 0 1.5rem 0;
  color: #666;
  line-height: 1.5;
}

.cookie-types {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.cookie-type {
  background: #f8f9fa;
  padding: 1.2rem;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.cookie-type label {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  cursor: pointer;
}

.cookie-type input[type="checkbox"] {
  margin-right: 0.8rem;
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.cookie-type strong {
  color: #333;
  font-size: 1rem;
}

.cookie-type span {
  color: #666;
  font-size: 0.9rem;
  line-height: 1.4;
}

.consent-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-accept-all, .btn-customize, .btn-reject {
  padding: 0.8rem 1.8rem;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-accept-all {
  background: #27ae60;
  color: white;
}

.btn-accept-all:hover {
  background: #219653;
}

.btn-customize {
  background: #3498db;
  color: white;
}

.btn-customize:hover {
  background: #2980b9;
}

.btn-reject {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
}

.btn-reject:hover {
  background: #e9ecef;
}

.consent-links {
  margin-top: 1.5rem;
  display: flex;
  gap: 2rem;
}

.consent-links a {
  color: #3498db;
  text-decoration: none;
  font-size: 0.9rem;
  transition: color 0.3s ease;
}

.consent-links a:hover {
  color: #2980b9;
  text-decoration: underline;
}

/* 合规文档显示组件样式 */
.compliance-document {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.document-header {
  padding: 2rem 2rem 1.5rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.document-header h2 {
  margin: 0 0 0.8rem 0;
  font-size: 1.8rem;
  color: #333;
  line-height: 1.3;
}

.document-meta {
  display: flex;
  gap: 2rem;
  color: #666;
  font-size: 0.95rem;
}

.document-content {
  padding: 2rem;
  color: #333;
  line-height: 1.6;
}

.document-content h1 {
  font-size: 1.6rem;
  color: #222;
  margin: 1.5rem 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
}

.document-content h2 {
  font-size: 1.4rem;
  color: #333;
  margin: 1.2rem 0 0.8rem;
}

.document-content h3 {
  font-size: 1.2rem;
  color: #444;
  margin: 1rem 0 0.6rem;
}

.document-content p {
  margin: 0 0 1rem;
  color: #555;
}

.document-content ul, .document-content ol {
  margin: 1rem 0;
  padding-left: 2rem;
  color: #555;
}

.document-content li {
  margin-bottom: 0.5rem;
}

.document-acceptance {
  padding: 2rem;
  border-top: 1px solid #eee;
  background: #f8f9fa;
  text-align: center;
}

.btn-accept-document {
  padding: 1rem 3rem;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
  min-width: 200px;
}

.btn-accept-document:hover {
  background: #219653;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(39, 174, 96, 0.3);
}

.acceptance-note {
  color: #666;
  font-size: 0.9rem;
  margin: 0;
  line-height: 1.4;
}

/* 安全警告组件样式 */
.security-warning {
  position: fixed;
  top: 20px;
  right: 20px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 1.5rem;
  z-index: 10001;
  animation: slideInRight 0.5s ease;
  max-width: 400px;
  min-width: 300px;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.security-warning.type-warning {
  border-left: 5px solid #f39c12;
}

.security-warning.type-error {
  border-left: 5px solid #e74c3c;
}

.security-warning.type-info {
  border-left: 5px solid #3498db;
}

.security-warning.type-success {
  border-left: 5px solid #27ae60;
}

.warning-icon {
  font-size: 2rem;
  margin-bottom: 1rem;
  text-align: center;
}

.warning-content {
  text-align: center;
}

.warning-message {
  margin: 0 0 1.5rem;
  color: #333;
  font-size: 1rem;
  line-height: 1.4;
}

.warning-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-warning-action, .btn-warning-dismiss {
  padding: 0.7rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.btn-warning-action {
  background: #e74c3c;
  color: white;
}

.btn-warning-action:hover {
  background: #c0392b;
}

.btn-warning-dismiss {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
}

.btn-warning-dismiss:hover {
  background: #e9ecef;
}

/* 两步验证组件样式 */
.two-factor-auth {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  padding: 2rem;
  z-index: 10002;
  min-width: 350px;
  animation: modalFadeIn 0.3s ease;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-header h3 {
  margin: 0 0 0.5rem;
  font-size: 1.5rem;
  color: #333;
}

.auth-header p {
  margin: 0;
  color: #666;
  font-size: 0.95rem;
}

.auth-code-input {
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
}

.auth-code-input input {
  flex: 1;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1.1rem;
  text-align: center;
  letter-spacing: 1rem;
  font-family: monospace;
  font-size: 1.3rem;
  font-weight: bold;
  transition: border-color 0.3s ease;
}

.auth-code-input input:focus {
  outline: none;
  border-color: #3498db;
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.btn-resend {
  padding: 0 1.5rem;
  background: #f8f9fa;
  color: #3498db;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  font-size: 0.9rem;
}

.btn-resend:hover {
  background: #e9ecef;
}

.auth-actions {
  display: flex;
  gap: 1rem;
}

.btn-cancel, .btn-verify {
  flex: 1;
  padding: 1rem;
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

.btn-verify {
  background: #27ae60;
  color: white;
}

.btn-verify:hover {
  background: #219653;
}

/* 访问日志组件样式 */
.access-logs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.logs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.logs-header h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #333;
}

.logs-actions {
  display: flex;
  gap: 1rem;
}

.btn-clear-logs, .btn-export-logs {
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-clear-logs {
  background: #f8d7da;
  color: #721c24;
}

.btn-clear-logs:hover {
  background: #f1bcc0;
}

.btn-export-logs {
  background: #d1ecf1;
  color: #0c5460;
}

.btn-export-logs:hover {
  background: #bee5eb;
}

.logs-list {
  max-height: 600px;
  overflow-y: auto;
}

.log-entry {
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.3s ease;
}

.log-entry:hover {
  background: #f8f9fa;
}

.log-entry.severity-high {
  border-left: 4px solid #e74c3c;
}

.log-entry.severity-medium {
  border-left: 4px solid #f39c12;
}

.log-entry.severity-low {
  border-left: 4px solid #3498db;
}

.log-entry.severity-info {
  border-left: 4px solid #95a5a6;
}

.log-time {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.log-details {
  color: #333;
}

.log-action {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #444;
}

.log-meta {
  display: flex;
  gap: 1.5rem;
  font-size: 0.85rem;
  color: #555;
  margin-bottom: 0.5rem;
}

.log-extra {
  font-size: 0.8rem;
  color: #777;
  background: #f8f9fa;
  padding: 0.8rem;
  border-radius: 4px;
  margin-top: 0.5rem;
  word-break: break-all;
}

.log-extra span {
  display: block;
  margin-bottom: 0.3rem;
}

.log-extra span:last-child {
  margin-bottom: 0;
}

.no-logs {
  padding: 3rem 2rem;
  text-align: center;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .cookie-consent {
    padding: 1rem;
  }
  
  .cookie-types {
    grid-template-columns: 1fr;
  }
  
  .consent-actions {
    flex-direction: column;
  }
  
  .btn-accept-all, .btn-customize, .btn-reject {
    width: 100%;
  }
  
  .compliance-document {
    margin: 0 1rem;
  }
  
  .document-header, .document-content, .document-acceptance {
    padding: 1.5rem;
  }
  
  .security-warning {
    left: 20px;
    right: 20px;
    top: 10px;
    max-width: none;
  }
  
  .two-factor-auth {
    width: 90vw;
    min-width: auto;
    padding: 1.5rem;
  }
  
  .auth-code-input {
    flex-direction: column;
    gap: 1rem;
  }
  
  .auth-code-input input {
    font-size: 1.1rem;
  }
}
`;

// 主入口函数
const setupSecuritySystem = () => {
  console.log('祈洺咨询 - 合规与安全系统已初始化');
  
  // 将CSS样式添加到页面
  const styleTag = document.createElement('style');
  styleTag.textContent = SecuritySystemCSS;
  document.head.appendChild(styleTag);
  
  // 存储到全局变量
  window.SecurityComplianceSystem = new SecurityComplianceSystem();
  window.ComplianceDocumentSystem = new ComplianceDocumentSystem();
  window.SecurityFrontendComponents = SecurityFrontendComponents;
  
  // 全局函数
  window.showCookieConsent = () => {
    const consentHTML = SecurityFrontendComponents.CookieConsent({
      onAccept: 'acceptAllCookies',
      onReject: 'rejectNonEssentialCookies',
      onCustomize: 'showCookiePreferences'
    });
    
    const consentContainer = document.createElement('div');
    consentContainer.innerHTML = consentHTML;
    document.body.appendChild(consentContainer.children[0]);
  };
  
  window.acceptAllCookies = () => {
    // 在实际应用中，这里会保存用户偏好
    localStorage.setItem('cookies_accepted', 'all');
    hideCookieConsent();
    console.log('用户接受了所有Cookie');
  };
  
  window.rejectNonEssentialCookies = () => {
    // 在实际应用中，这里会只启用必要Cookie
    localStorage.setItem('cookies_accepted', 'essential');
    hideCookieConsent();
    console.log('用户只接受了必要Cookie');
  };
  
  window.showCookiePreferences = () => {
    // 在实际应用中，这里会显示更详细的Cookie设置
    alert('Cookie详细设置功能正在开发中...');
  };
  
  window.hideCookieConsent = () => {
    const consent = document.querySelector('.cookie-consent');
    if (consent) {
      consent.remove();
    }
  };
  
  window.showUserAgreement = (requireAcceptance = false) => {
    const document = window.ComplianceDocumentSystem.getLatestUserAgreement();
    
    const acceptFunc = requireAcceptance ? 'acceptUserAgreement' : null;
    
    const docHTML = SecurityFrontendComponents.ComplianceDocument({
      document,
      onAccept: acceptFunc
    });
    
    const docContainer = document.createElement('div');
    docContainer.innerHTML = docHTML;
    document.body.appendChild(docContainer.children[0]);
  };
  
  window.acceptUserAgreement = (docId) => {
    // 在实际应用中，这里会记录用户同意时间
    localStorage.setItem(`agreement_accepted_${docId}`, new Date().toISOString());
    
    const docContainer = document.querySelector('.compliance-document');
    if (docContainer) {
      docContainer.remove();
    }
    
    console.log(`用户同意了协议: ${docId}`);
  };
  
  window.showPrivacyPolicy = () => {
    const document = window.ComplianceDocumentSystem.getLatestPrivacyPolicy();
    
    const docHTML = SecurityFrontendComponents.ComplianceDocument({
      document,
      onAccept: null
    });
    
    const docContainer = document.createElement('div');
    docContainer.innerHTML = docHTML;
    document.body.appendChild(docContainer.children[0]);
  };
  
  window.logFailedLogin = (ipAddress, userId) => {
    window.SecurityComplianceSystem.logSecurityEvent({
      type: 'failed_login',
      severity: 'medium',
      userId: userId || 'anonymous',
      ipAddress,
      userAgent: navigator.userAgent,
      action: 'login_attempt',
      details: {
        attemptType: 'password',
        userAgent: navigator.userAgent,
        referrer: document.referrer
      }
    });
  };
  
  window.logSuspiciousPayment = (ipAddress, userId, amount) => {
    window.SecurityComplianceSystem.logSecurityEvent({
      type: 'suspicious_payment',
      severity: 'high',
      userId,
      ipAddress,
      userAgent: navigator.userAgent,
      action: 'payment_attempt',
      details: {
        amount,
        time: new Date().toISOString(),
        suspiciousReason: amount > window.SecurityComplianceSystem.securitySettings.antiFraud.payment.suspiciousAmount ? 'large_amount' : 'multiple_failures'
      }
    });
  };
  
  // 检查是否需要显示Cookie同意
  const cookiesAccepted = localStorage.getItem('cookies_accepted');
  if (!cookiesAccepted) {
    setTimeout(showCookieConsent, 2000); // 延迟2秒显示
  }
  
  // 检查是否需要显示用户协议
  const userAgreementAccepted = localStorage.getItem('agreement_accepted_user_agreement_v1_0');
  if (!userAgreementAccepted) {
    setTimeout(() => showUserAgreement(true), 3000); // 延迟3秒显示
  }
};

// 导出模块
module.exports = {
  SecurityComplianceSystem,
  ComplianceDocumentSystem,
  SecurityFrontendComponents,
  SecuritySystemCSS,
  setupSecuritySystem,
  SECURITY_CONFIG
};

// 立即执行
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', setupSecuritySystem);
}