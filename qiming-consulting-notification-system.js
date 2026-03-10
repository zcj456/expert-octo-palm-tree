/**
 * 祈洺咨询 - 消息通知系统
 * 实现完整的消息通知功能：站内信、支付通知、课程开通提醒等
 */

// 消息类型定义
const NOTIFICATION_TYPES = {
  // 系统通知
  SYSTEM: {
    WELCOME: 'system_welcome',
    SYSTEM_ANNOUNCEMENT: 'system_announcement',
    SYSTEM_UPDATE: 'system_update'
  },
  
  // 支付相关
  PAYMENT: {
    PAYMENT_SUCCESS: 'payment_success',
    PAYMENT_FAILED: 'payment_failed',
    PAYMENT_REFUND: 'payment_refund',
    PAYMENT_REFUND_SUCCESS: 'payment_refund_success'
  },
  
  // 课程相关
  COURSE: {
    COURSE_PURCHASED: 'course_purchased',
    COURSE_ACCESS_GRANTED: 'course_access_granted',
    COURSE_NEW_LESSON: 'course_new_lesson',
    COURSE_COMPLETED: 'course_completed',
    COURSE_CERTIFICATE_READY: 'course_certificate_ready'
  },
  
  // 咨询相关
  CONSULTATION: {
    RESERVATION_CREATED: 'reservation_created',
    RESERVATION_CONFIRMED: 'reservation_confirmed',
    RESERVATION_COMPLETED: 'reservation_completed',
    RESERVATION_CANCELLED: 'reservation_cancelled',
    CONSULTATION_REMINDER: 'consultation_reminder'
  },
  
  // 用户互动
  INTERACTION: {
    COMMENT_REPLY: 'comment_reply',
    POST_LIKED: 'post_liked',
    FOLLOWED: 'followed',
    MESSAGE_RECEIVED: 'message_received'
  },
  
  // 营销相关
  MARKETING: {
    NEW_COURSE_ANNOUNCEMENT: 'new_course_announcement',
    DISCOUNT_OFFER: 'discount_offer',
    COUPON_EXPIRING: 'coupon_expiring',
    ABANDONED_CART: 'abandoned_cart'
  }
};

// 消息优先级
const NOTIFICATION_PRIORITY = {
  HIGH: 'high',     // 支付成功、预约确认等
  MEDIUM: 'medium', // 课程更新、系统公告等
  LOW: 'low'       // 营销信息、点赞通知等
};

// 消息通道
const NOTIFICATION_CHANNELS = {
  IN_APP: 'in_app',     // 站内信
  EMAIL: 'email',       // 邮件
  SMS: 'sms',           // 短信
  WECHAT: 'wechat'      // 微信
};

class NotificationSystem {
  constructor() {
    this.notifications = JSON.parse(localStorage.getItem('notifications')) || [];
    this.userPreferences = JSON.parse(localStorage.getItem('notification_preferences')) || this.getDefaultPreferences();
    this.unreadCount = this.calculateUnreadCount();
    this.initializeDefaultNotifications();
  }

  // 获取默认的用户偏好设置
  getDefaultPreferences() {
    return {
      channels: {
        [NOTIFICATION_CHANNELS.IN_APP]: true,
        [NOTIFICATION_CHANNELS.EMAIL]: true,
        [NOTIFICATION_CHANNELS.SMS]: false,
        [NOTIFICATION_CHANNELS.WECHAT]: false
      },
      types: {
        // 系统通知
        [NOTIFICATION_TYPES.SYSTEM.WELCOME]: true,
        [NOTIFICATION_TYPES.SYSTEM.SYSTEM_ANNOUNCEMENT]: true,
        [NOTIFICATION_TYPES.SYSTEM.SYSTEM_UPDATE]: true,
        
        // 支付通知
        [NOTIFICATION_TYPES.PAYMENT.PAYMENT_SUCCESS]: true,
        [NOTIFICATION_TYPES.PAYMENT.PAYMENT_FAILED]: true,
        [NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND]: true,
        [NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND_SUCCESS]: true,
        
        // 课程通知
        [NOTIFICATION_TYPES.COURSE.COURSE_PURCHASED]: true,
        [NOTIFICATION_TYPES.COURSE.COURSE_ACCESS_GRANTED]: true,
        [NOTIFICATION_TYPES.COURSE.COURSE_NEW_LESSON]: true,
        [NOTIFICATION_TYPES.COURSE.COURSE_COMPLETED]: true,
        [NOTIFICATION_TYPES.COURSE.COURSE_CERTIFICATE_READY]: true,
        
        // 咨询通知
        [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CREATED]: true,
        [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CONFIRMED]: true,
        [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_COMPLETED]: true,
        [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CANCELLED]: true,
        [NOTIFICATION_TYPES.CONSULTATION.CONSULTATION_REMINDER]: true,
        
        // 互动通知
        [NOTIFICATION_TYPES.INTERACTION.COMMENT_REPLY]: true,
        [NOTIFICATION_TYPES.INTERACTION.POST_LIKED]: true,
        [NOTIFICATION_TYPES.INTERACTION.FOLLOWED]: true,
        [NOTIFICATION_TYPES.INTERACTION.MESSAGE_RECEIVED]: true,
        
        // 营销通知
        [NOTIFICATION_TYPES.MARKETING.NEW_COURSE_ANNOUNCEMENT]: true,
        [NOTIFICATION_TYPES.MARKETING.DISCOUNT_OFFER]: false,
        [NOTIFICATION_TYPES.MARKETING.COUPON_EXPIRING]: true,
        [NOTIFICATION_TYPES.MARKETING.ABANDONED_CART]: false
      },
      quietHours: {
        enabled: true,
        start: '22:00',
        end: '08:00'
      },
      digest: {
        enabled: true,
        frequency: 'daily', // daily, weekly
        time: '18:00'
      }
    };
  }

  // 初始化默认通知
  initializeDefaultNotifications() {
    if (this.notifications.length === 0) {
      const defaultNotifications = [
        {
          id: 'welcome_notification',
          userId: 'all',
          type: NOTIFICATION_TYPES.SYSTEM.WELCOME,
          priority: NOTIFICATION_PRIORITY.MEDIUM,
          title: '欢迎来到祈洺咨询',
          content: '感谢您选择祈洺咨询！我们致力于为您提供专业的心理咨询服务和学习成长平台。',
          data: {},
          channels: [NOTIFICATION_CHANNELS.IN_APP],
          read: false,
          createdAt: new Date().toISOString(),
          expiresAt: null
        },
        {
          id: 'first_course_notification',
          userId: 'all',
          type: NOTIFICATION_TYPES.MARKETING.NEW_COURSE_ANNOUNCEMENT,
          priority: NOTIFICATION_PRIORITY.MEDIUM,
          title: '新课程上线：心理健康入门',
          content: '我们的首个心理健康入门课程现已上线！立即了解课程详情，开始您的学习之旅。',
          data: { courseId: 'course_001' },
          channels: [NOTIFICATION_CHANNELS.IN_APP],
          read: false,
          createdAt: new Date().toISOString(),
          expiresAt: null
        }
      ];

      this.notifications = defaultNotifications;
      this.saveNotifications();
    }
  }

  // 计算未读消息数量
  calculateUnreadCount() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) return 0;

    return this.notifications.filter(notification => 
      (notification.userId === 'all' || notification.userId === currentUser.id) &&
      !notification.read
    ).length;
  }

  // 保存通知数据
  saveNotifications() {
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
    this.unreadCount = this.calculateUnreadCount();
    this.dispatchNotificationCountUpdate();
  }

  // 保存偏好设置
  savePreferences() {
    localStorage.setItem('notification_preferences', JSON.stringify(this.userPreferences));
  }

  // 发送通知更新事件
  dispatchNotificationCountUpdate() {
    const event = new CustomEvent('notificationCountUpdated', { 
      detail: { count: this.unreadCount } 
    });
    document.dispatchEvent(event);
  }

  // 检查是否在静音时段
  isQuietHours() {
    if (!this.userPreferences.quietHours.enabled) {
      return false;
    }

    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const { start, end } = this.userPreferences.quietHours;

    if (start < end) {
      return currentTime >= start && currentTime < end;
    } else {
      // 跨天的情况
      return currentTime >= start || currentTime < end;
    }
  }

  // 检查用户是否允许特定类型的通知
  isNotificationAllowed(type, channel) {
    // 检查静音时段
    if (this.isQuietHours() && channel === NOTIFICATION_CHANNELS.SMS) {
      return false;
    }

    // 检查用户偏好
    const typeAllowed = this.userPreferences.types[type] !== false;
    const channelAllowed = this.userPreferences.channels[channel] === true;

    return typeAllowed && channelAllowed;
  }

  // 创建通知
  createNotification(notificationData) {
    const {
      userId = 'all',
      type,
      title,
      content,
      data = {},
      priority = NOTIFICATION_PRIORITY.MEDIUM,
      channels = [NOTIFICATION_CHANNELS.IN_APP],
      expiresAt = null
    } = notificationData;

    const notification = {
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      type,
      priority,
      title,
      content,
      data,
      channels: channels.filter(channel => this.isNotificationAllowed(type, channel)),
      read: false,
      createdAt: new Date().toISOString(),
      expiresAt
    };

    // 如果没有可用的通道，则不创建通知
    if (notification.channels.length === 0) {
      return null;
    }

    this.notifications.push(notification);
    this.saveNotifications();

    // 如果包含应用内通知，显示实时提醒
    if (notification.channels.includes(NOTIFICATION_CHANNELS.IN_APP)) {
      this.showInAppNotification(notification);
    }

    return notification;
  }

  // 显示应用内实时通知
  showInAppNotification(notification) {
    // 创建通知元素
    const notificationElement = document.createElement('div');
    notificationElement.className = `in-app-notification ${notification.priority}`;
    notificationElement.innerHTML = `
      <div class="notification-icon">
        ${this.getNotificationIcon(notification.type)}
      </div>
      <div class="notification-content">
        <div class="notification-title">${notification.title}</div>
        <div class="notification-message">${notification.content}</div>
      </div>
      <button class="notification-close">&times;</button>
    `;

    // 添加到页面
    const container = document.getElementById('notification-container') || 
                     this.createNotificationContainer();
    container.appendChild(notificationElement);

    // 自动消失
    setTimeout(() => {
      if (notificationElement.parentNode) {
        notificationElement.classList.add('fade-out');
        setTimeout(() => {
          if (notificationElement.parentNode) {
            notificationElement.parentNode.removeChild(notificationElement);
          }
        }, 300);
      }
    }, 5000);

    // 关闭按钮事件
    const closeBtn = notificationElement.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
      notificationElement.classList.add('fade-out');
      setTimeout(() => {
        if (notificationElement.parentNode) {
          notificationElement.parentNode.removeChild(notificationElement);
        }
      }, 300);
    });

    // 点击通知标记为已读
    notificationElement.addEventListener('click', () => {
      this.markAsRead(notification.id);
      // 根据通知类型处理点击行为
      this.handleNotificationClick(notification);
    });
  }

  // 创建通知容器
  createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      max-width: 350px;
    `;
    document.body.appendChild(container);
    return container;
  }

  // 获取通知图标
  getNotificationIcon(type) {
    const iconMap = {
      // 系统通知
      [NOTIFICATION_TYPES.SYSTEM.WELCOME]: '👋',
      [NOTIFICATION_TYPES.SYSTEM.SYSTEM_ANNOUNCEMENT]: '📢',
      [NOTIFICATION_TYPES.SYSTEM.SYSTEM_UPDATE]: '🔄',
      
      // 支付通知
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_SUCCESS]: '✅',
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_FAILED]: '❌',
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND]: '↩️',
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND_SUCCESS]: '💰',
      
      // 课程通知
      [NOTIFICATION_TYPES.COURSE.COURSE_PURCHASED]: '🎯',
      [NOTIFICATION_TYPES.COURSE.COURSE_ACCESS_GRANTED]: '🔓',
      [NOTIFICATION_TYPES.COURSE.COURSE_NEW_LESSON]: '📚',
      [NOTIFICATION_TYPES.COURSE.COURSE_COMPLETED]: '🏆',
      [NOTIFICATION_TYPES.COURSE.COURSE_CERTIFICATE_READY]: '📜',
      
      // 咨询通知
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CREATED]: '📅',
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CONFIRMED]: '✔️',
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_COMPLETED]: '🎉',
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CANCELLED]: '🚫',
      [NOTIFICATION_TYPES.CONSULTATION.CONSULTATION_REMINDER]: '⏰',
      
      // 互动通知
      [NOTIFICATION_TYPES.INTERACTION.COMMENT_REPLY]: '💬',
      [NOTIFICATION_TYPES.INTERACTION.POST_LIKED]: '❤️',
      [NOTIFICATION_TYPES.INTERACTION.FOLLOWED]: '👥',
      [NOTIFICATION_TYPES.INTERACTION.MESSAGE_RECEIVED]: '📨'
    };

    return iconMap[type] || '📋';
  }

  // 处理通知点击
  handleNotificationClick(notification) {
    const { type, data } = notification;

    // 根据通知类型跳转到不同页面
    const routeMap = {
      // 课程相关
      [NOTIFICATION_TYPES.COURSE.COURSE_PURCHASED]: `/course/${data.courseId}`,
      [NOTIFICATION_TYPES.COURSE.COURSE_ACCESS_GRANTED]: `/course/${data.courseId}`,
      [NOTIFICATION_TYPES.COURSE.COURSE_NEW_LESSON]: `/course/${data.courseId}/lesson/${data.lessonId}`,
      [NOTIFICATION_TYPES.COURSE.COURSE_COMPLETED]: `/user/certificates/${data.certificateId}`,
      [NOTIFICATION_TYPES.COURSE.COURSE_CERTIFICATE_READY]: `/user/certificates/${data.certificateId}`,
      
      // 支付相关
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_SUCCESS]: `/user/orders/${data.orderId}`,
      [NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND_SUCCESS]: `/user/orders/${data.orderId}`,
      
      // 咨询相关
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CREATED]: `/consultation/reservation/${data.reservationId}`,
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CONFIRMED]: `/consultation/reservation/${data.reservationId}`,
      [NOTIFICATION_TYPES.CONSULTATION.RESERVATION_COMPLETED]: `/consultation/review/${data.reservationId}`,
      
      // 互动相关
      [NOTIFICATION_TYPES.INTERACTION.COMMENT_REPLY]: `/post/${data.postId}#comment-${data.commentId}`,
      [NOTIFICATION_TYPES.INTERACTION.MESSAGE_RECEIVED]: `/messages/${data.senderId}`
    };

    const route = routeMap[type];
    if (route) {
      window.location.href = route;
    }
  }

  // 标记通知为已读
  markAsRead(notificationId) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification && !notification.read) {
      notification.read = true;
      notification.readAt = new Date().toISOString();
      this.saveNotifications();
    }
  }

  // 标记所有通知为已读
  markAllAsRead(userId) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const targetUserId = userId || (currentUser ? currentUser.id : null);

    if (!targetUserId) return;

    const now = new Date().toISOString();
    this.notifications = this.notifications.map(notification => {
      if ((notification.userId === 'all' || notification.userId === targetUserId) && !notification.read) {
        return {
          ...notification,
          read: true,
          readAt: now
        };
      }
      return notification;
    });

    this.saveNotifications();
  }

  // 删除通知
  deleteNotification(notificationId) {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.saveNotifications();
  }

  // 删除过期通知
  deleteExpiredNotifications() {
    const now = new Date();
    this.notifications = this.notifications.filter(notification => {
      if (!notification.expiresAt) return true;
      return new Date(notification.expiresAt) > now;
    });
    this.saveNotifications();
  }

  // 获取用户的通知
  getUserNotifications(userId, options = {}) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const targetUserId = userId || (currentUser ? currentUser.id : null);

    if (!targetUserId) return [];

    let notifications = this.notifications.filter(notification => 
      notification.userId === 'all' || notification.userId === targetUserId
    );

    // 应用过滤选项
    if (options.unreadOnly) {
      notifications = notifications.filter(n => !n.read);
    }

    if (options.type) {
      notifications = notifications.filter(n => n.type === options.type);
    }

    if (options.priority) {
      notifications = notifications.filter(n => n.priority === options.priority);
    }

    // 排序：未读优先，然后按创建时间降序
    notifications.sort((a, b) => {
      if (a.read !== b.read) {
        return a.read ? 1 : -1;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return notifications;
  }

  // 获取未读通知数量
  getUnreadCount(userId) {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const targetUserId = userId || (currentUser ? currentUser.id : null);

    if (!targetUserId) return 0;

    return this.notifications.filter(notification => 
      (notification.userId === 'all' || notification.userId === targetUserId) && !notification.read
    ).length;
  }

  // 更新用户偏好设置
  updateUserPreferences(preferences) {
    this.userPreferences = {
      ...this.userPreferences,
      ...preferences
    };
    this.savePreferences();
  }

  // 发送支付成功通知
  sendPaymentSuccessNotification(userId, orderData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.PAYMENT.PAYMENT_SUCCESS,
      title: '支付成功',
      content: `您的订单支付成功，订单号：${orderData.orderId}，金额：¥${orderData.amount}`,
      data: { orderId: orderData.orderId, amount: orderData.amount },
      priority: NOTIFICATION_PRIORITY.HIGH,
      channels: [NOTIFICATION_CHANNELS.IN_APP, NOTIFICATION_CHANNELS.EMAIL]
    });
  }

  // 发送课程购买成功通知
  sendCoursePurchasedNotification(userId, courseData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.COURSE.COURSE_PURCHASED,
      title: '课程购买成功',
      content: `您已成功购买课程：${courseData.title}，现在可以开始学习了！`,
      data: { courseId: courseData.id, title: courseData.title },
      priority: NOTIFICATION_PRIORITY.HIGH,
      channels: [NOTIFICATION_CHANNELS.IN_APP, NOTIFICATION_CHANNELS.EMAIL]
    });
  }

  // 发送课程开通通知
  sendCourseAccessGrantedNotification(userId, courseData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.COURSE.COURSE_ACCESS_GRANTED,
      title: '课程已开通',
      content: `课程：${courseData.title} 已为您开通，祝您学习愉快！`,
      data: { courseId: courseData.id, title: courseData.title },
      priority: NOTIFICATION_PRIORITY.HIGH,
      channels: [NOTIFICATION_CHANNELS.IN_APP]
    });
  }

  // 发送新课程通知
  sendNewLessonNotification(userId, lessonData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.COURSE.COURSE_NEW_LESSON,
      title: '新课程更新',
      content: `课程：${lessonData.courseTitle} 已更新新的章节：${lessonData.title}`,
      data: { 
        courseId: lessonData.courseId, 
        courseTitle: lessonData.courseTitle,
        lessonId: lessonData.id,
        title: lessonData.title
      },
      priority: NOTIFICATION_PRIORITY.MEDIUM,
      channels: [NOTIFICATION_CHANNELS.IN_APP, NOTIFICATION_CHANNELS.EMAIL]
    });
  }

  // 发送咨询预约成功通知
  sendReservationCreatedNotification(userId, reservationData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CREATED,
      title: '咨询预约成功',
      content: `您已成功预约 ${reservationData.consultantName} 的咨询，预约时间：${reservationData.time}`,
      data: { 
        reservationId: reservationData.id,
        consultantName: reservationData.consultantName,
        time: reservationData.time
      },
      priority: NOTIFICATION_PRIORITY.HIGH,
      channels: [NOTIFICATION_CHANNELS.IN_APP, NOTIFICATION_CHANNELS.EMAIL]
    });
  }

  // 发送咨询提醒通知
  sendConsultationReminderNotification(userId, reservationData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.CONSULTATION.CONSULTATION_REMINDER,
      title: '咨询即将开始',
      content: `您的咨询将在 ${reservationData.remainingTime} 后开始，请做好准备。`,
      data: { 
        reservationId: reservationData.id,
        remainingTime: reservationData.remainingTime
      },
      priority: NOTIFICATION_PRIORITY.HIGH,
      channels: [NOTIFICATION_CHANNELS.IN_APP, NOTIFICATION_CHANNELS.SMS]
    });
  }

  // 发送评论回复通知
  sendCommentReplyNotification(userId, commentData) {
    return this.createNotification({
      userId,
      type: NOTIFICATION_TYPES.INTERACTION.COMMENT_REPLY,
      title: '有人回复了您的评论',
      content: `${commentData.replierName} 回复了您的评论：${commentData.content}`,
      data: { 
        postId: commentData.postId,
        commentId: commentData.id,
        replierName: commentData.replierName
      },
      priority: NOTIFICATION_PRIORITY.MEDIUM,
      channels: [NOTIFICATION_CHANNELS.IN_APP]
    });
  }
}

// 通知系统前端组件
const NotificationFrontendComponents = {
  // 通知图标组件（带未读数量）
  NotificationBell: ({ unreadCount, onClick }) => {
    return `
      <div class="notification-bell-container" onclick="${onClick}()">
        <div class="notification-bell">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          ${unreadCount > 0 ? `
            <span class="notification-badge">${unreadCount > 99 ? '99+' : unreadCount}</span>
          ` : ''}
        </div>
      </div>
    `;
  },

  // 通知面板组件
  NotificationPanel: ({ notifications, onMarkAsRead, onMarkAllAsRead, onDelete, onClose }) => {
    if (notifications.length === 0) {
      return `
        <div class="notification-panel">
          <div class="panel-header">
            <h3>通知</h3>
            <button class="panel-close" onclick="${onClose}()">&times;</button>
          </div>
          <div class="no-notifications">
            <div class="no-notifications-icon">📋</div>
            <p>暂无通知</p>
          </div>
        </div>
      `;
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    return `
      <div class="notification-panel">
        <div class="panel-header">
          <h3>通知</h3>
          <div class="panel-actions">
            ${unreadCount > 0 ? `
              <button class="btn-mark-all-read" onclick="${onMarkAllAsRead}()">
                标记全部为已读
              </button>
            ` : ''}
            <button class="panel-close" onclick="${onClose}()">&times;</button>
          </div>
        </div>

        <div class="notifications-list">
          ${notifications.map(notification => `
            <div class="notification-item ${notification.read ? 'read' : 'unread'}" 
                 onclick="${onMarkAsRead}('${notification.id}')">
              <div class="notification-icon">
                ${NotificationSystem.getNotificationIcon(notification.type)}
              </div>
              <div class="notification-content">
                <div class="notification-header">
                  <div class="notification-title">${notification.title}</div>
                  <div class="notification-time">
                    ${this.formatTimeAgo(notification.createdAt)}
                  </div>
                </div>
                <div class="notification-message">${notification.content}</div>
                ${notification.data && Object.keys(notification.data).length > 0 ? `
                  <div class="notification-data">
                    ${Object.entries(notification.data).map(([key, value]) => `
                      <span class="data-item">${key}: ${value}</span>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
              <div class="notification-actions">
                <button class="btn-delete" onclick="${onDelete}('${notification.id}'); event.stopPropagation()">
                  &times;
                </button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="panel-footer">
          <a href="/user/notifications" class="view-all-link">查看全部通知</a>
        </div>
      </div>
    `;
  },

  // 通知设置页面组件
  NotificationSettings: ({ preferences, onUpdatePreferences, onSave }) => {
    const renderChannelToggle = (channel, label) => {
      const enabled = preferences.channels[channel];
      return `
        <div class="setting-item">
          <label class="setting-label">${label}</label>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" 
                     ${enabled ? 'checked' : ''}
                     onchange="${onUpdatePreferences}({ channels: { ${channel}: this.checked } })">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      `;
    };

    const renderTypeToggle = (type, label) => {
      const enabled = preferences.types[type] !== false;
      return `
        <div class="setting-item">
          <label class="setting-label">${label}</label>
          <div class="setting-control">
            <label class="toggle-switch">
              <input type="checkbox" 
                     ${enabled ? 'checked' : ''}
                     onchange="${onUpdatePreferences}({ types: { ${type}: this.checked } })">
              <span class="toggle-slider"></span>
            </label>
          </div>
        </div>
      `;
    };

    const renderQuietHoursSettings = () => {
      const enabled = preferences.quietHours.enabled;
      return `
        <div class="setting-section">
          <h4 class="section-title">静音时段</h4>
          <div class="setting-item">
            <label class="setting-label">启用静音时段</label>
            <div class="setting-control">
              <label class="toggle-switch">
                <input type="checkbox" 
                       ${enabled ? 'checked' : ''}
                       onchange="${onUpdatePreferences}({ quietHours: { enabled: this.checked } })">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
          ${enabled ? `
            <div class="setting-item">
              <label class="setting-label">开始时间</label>
              <div class="setting-control">
                <input type="time" 
                       value="${preferences.quietHours.start}"
                       onchange="${onUpdatePreferences}({ quietHours: { start: this.value } })">
              </div>
            </div>
            <div class="setting-item">
              <label class="setting-label">结束时间</label>
              <div class="setting-control">
                <input type="time" 
                       value="${preferences.quietHours.end}"
                       onchange="${onUpdatePreferences}({ quietHours: { end: this.value } })">
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    const renderDigestSettings = () => {
      const enabled = preferences.digest.enabled;
      return `
        <div class="setting-section">
          <h4 class="section-title">摘要通知</h4>
          <div class="setting-item">
            <label class="setting-label">启用摘要通知</label>
            <div class="setting-control">
              <label class="toggle-switch">
                <input type="checkbox" 
                       ${enabled ? 'checked' : ''}
                       onchange="${onUpdatePreferences}({ digest: { enabled: this.checked } })">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
          ${enabled ? `
            <div class="setting-item">
              <label class="setting-label">发送频率</label>
              <div class="setting-control">
                <select onchange="${onUpdatePreferences}({ digest: { frequency: this.value } })">
                  <option value="daily" ${preferences.digest.frequency === 'daily' ? 'selected' : ''}>每天</option>
                  <option value="weekly" ${preferences.digest.frequency === 'weekly' ? 'selected' : ''}>每周</option>
                </select>
              </div>
            </div>
            <div class="setting-item">
              <label class="setting-label">发送时间</label>
              <div class="setting-control">
                <input type="time" 
                       value="${preferences.digest.time}"
                       onchange="${onUpdatePreferences}({ digest: { time: this.value } })">
              </div>
            </div>
          ` : ''}
        </div>
      `;
    };

    return `
      <div class="notification-settings">
        <div class="settings-header">
          <h2>通知设置</h2>
          <button class="btn-save" onclick="${onSave}()">保存设置</button>
        </div>

        <div class="settings-content">
          <div class="setting-section">
            <h4 class="section-title">通知通道</h4>
            ${renderChannelToggle(NOTIFICATION_CHANNELS.IN_APP, '应用内通知')}
            ${renderChannelToggle(NOTIFICATION_CHANNELS.EMAIL, '邮件通知')}
            ${renderChannelToggle(NOTIFICATION_CHANNELS.SMS, '短信通知')}
            ${renderChannelToggle(NOTIFICATION_CHANNELS.WECHAT, '微信通知')}
          </div>

          <div class="setting-section">
            <h4 class="section-title">通知类型</h4>
            <div class="setting-subsection">
              <h5>系统通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.SYSTEM.WELCOME, '欢迎通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.SYSTEM.SYSTEM_ANNOUNCEMENT, '系统公告')}
              ${renderTypeToggle(NOTIFICATION_TYPES.SYSTEM.SYSTEM_UPDATE, '系统更新')}
            </div>

            <div class="setting-subsection">
              <h5>支付通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.PAYMENT.PAYMENT_SUCCESS, '支付成功')}
              ${renderTypeToggle(NOTIFICATION_TYPES.PAYMENT.PAYMENT_FAILED, '支付失败')}
              ${renderTypeToggle(NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND, '退款申请')}
              ${renderTypeToggle(NOTIFICATION_TYPES.PAYMENT.PAYMENT_REFUND_SUCCESS, '退款成功')}
            </div>

            <div class="setting-subsection">
              <h5>课程通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.COURSE.COURSE_PURCHASED, '课程购买成功')}
              ${renderTypeToggle(NOTIFICATION_TYPES.COURSE.COURSE_ACCESS_GRANTED, '课程开通通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.COURSE.COURSE_NEW_LESSON, '新课程更新')}
              ${renderTypeToggle(NOTIFICATION_TYPES.COURSE.COURSE_COMPLETED, '课程完成通知')}
            </div>

            <div class="setting-subsection">
              <h5>咨询通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CREATED, '咨询预约成功')}
              ${renderTypeToggle(NOTIFICATION_TYPES.CONSULTATION.RESERVATION_CONFIRMED, '咨询确认通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.CONSULTATION.RESERVATION_COMPLETED, '咨询完成通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.CONSULTATION.CONSULTATION_REMINDER, '咨询提醒')}
            </div>

            <div class="setting-subsection">
              <h5>互动通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.INTERACTION.COMMENT_REPLY, '评论回复')}
              ${renderTypeToggle(NOTIFICATION_TYPES.INTERACTION.POST_LIKED, '点赞通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.INTERACTION.FOLLOWED, '关注通知')}
              ${renderTypeToggle(NOTIFICATION_TYPES.INTERACTION.MESSAGE_RECEIVED, '收到消息')}
            </div>

            <div class="setting-subsection">
              <h5>营销通知</h5>
              ${renderTypeToggle(NOTIFICATION_TYPES.MARKETING.NEW_COURSE_ANNOUNCEMENT, '新课程上线')}
              ${renderTypeToggle(NOTIFICATION_TYPES.MARKETING.DISCOUNT_OFFER, '优惠活动')}
              ${renderTypeToggle(NOTIFICATION_TYPES.MARKETING.COUPON_EXPIRING, '优惠券过期提醒')}
              ${renderTypeToggle(NOTIFICATION_TYPES.MARKETING.ABANDONED_CART, '待支付订单提醒')}
            </div>
          </div>

          ${renderQuietHoursSettings()}
          ${renderDigestSettings()}
        </div>
      </div>
    `;
  },

  // 格式化时间显示
  formatTimeAgo(timestamp) {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 30) return `${diffDays}天前`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}个月前`;
    return `${Math.floor(diffDays / 365)}年前`;
  }
};

// 通知系统CSS样式
const NotificationSystemCSS = `
/* 消息通知系统CSS样式 */

/* 通知铃铛样式 */
.notification-bell-container {
  position: relative;
  cursor: pointer;
}

.notification-bell {
  position: relative;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #f8f9fa;
  color: #495057;
  transition: all 0.3s ease;
}

.notification-bell:hover {
  background: #e9ecef;
  color: #212529;
}

.notification-bell svg {
  width: 22px;
  height: 22px;
}

.notification-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  background: #e74c3c;
  color: white;
  font-size: 0.7rem;
  font-weight: bold;
  min-width: 18px;
  height: 18px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.7);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(231, 76, 60, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(231, 76, 60, 0);
  }
}

/* 通知面板样式 */
.notification-panel {
  position: fixed;
  top: 70px;
  right: 20px;
  width: 380px;
  max-height: 600px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  z-index: 10000;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.panel-header h3 {
  margin: 0;
  font-size: 1.3rem;
  color: #333;
  font-weight: 600;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.btn-mark-all-read {
  padding: 0.4rem 1rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-mark-all-read:hover {
  background: #2980b9;
}

.panel-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.panel-close:hover {
  background: #e9ecef;
  color: #333;
}

/* 无通知样式 */
.no-notifications {
  padding: 4rem 2rem;
  text-align: center;
  color: #888;
}

.no-notifications-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  opacity: 0.5;
}

.no-notifications p {
  font-size: 1.1rem;
  margin: 0;
}

/* 通知列表样式 */
.notifications-list {
  flex: 1;
  overflow-y: auto;
  max-height: 450px;
}

.notification-item {
  display: flex;
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.3s ease;
  position: relative;
}

.notification-item.unread {
  background: #f8fcff;
}

.notification-item.read {
  background: white;
}

.notification-item:hover {
  background: #f0f7ff;
}

.notification-item.unread::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 60%;
  background: #3498db;
  border-radius: 0 2px 2px 0;
}

.notification-icon {
  font-size: 1.5rem;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  flex-shrink: 0;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.notification-title {
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  margin: 0;
  line-height: 1.3;
}

.notification-time {
  font-size: 0.8rem;
  color: #999;
  white-space: nowrap;
  margin-left: 1rem;
}

.notification-message {
  font-size: 0.9rem;
  color: #666;
  line-height: 1.4;
  margin-bottom: 0.5rem;
}

.notification-data {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.data-item {
  font-size: 0.8rem;
  background: #f0f0f0;
  color: #555;
  padding: 0.2rem 0.6rem;
  border-radius: 10px;
}

.notification-actions {
  flex-shrink: 0;
  margin-left: 1rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.notification-item:hover .notification-actions {
  opacity: 1;
}

.btn-delete {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #ccc;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.btn-delete:hover {
  background: #f8d7da;
  color: #dc3545;
}

/* 面板底部样式 */
.panel-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  text-align: center;
}

.view-all-link {
  color: #3498db;
  text-decoration: none;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: color 0.3s ease;
}

.view-all-link:hover {
  color: #2980b9;
  text-decoration: underline;
}

/* 应用内实时通知样式 */
.in-app-notification {
  position: relative;
  background: white;
  border-left: 4px solid #3498db;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 10px;
  padding: 1rem 1.2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 320px;
  max-width: 350px;
  animation: slideInRight 0.3s ease;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.in-app-notification:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.in-app-notification.high {
  border-left-color: #e74c3c;
  background: #fff8f8;
}

.in-app-notification.medium {
  border-left-color: #3498db;
}

.in-app-notification.low {
  border-left-color: #2ecc71;
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.notification-close {
  position: absolute;
  top: 5px;
  right: 5px;
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #ccc;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.notification-close:hover {
  background: #e9ecef;
  color: #999;
}

.in-app-notification.fade-out {
  opacity: 0;
  transform: translateX(20px);
  transition: all 0.3s ease;
}

/* 通知设置页面样式 */
.notification-settings {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #eee;
  background: #f8f9fa;
}

.settings-header h2 {
  margin: 0;
  font-size: 1.6rem;
  color: #333;
  font-weight: 600;
}

.btn-save {
  padding: 0.7rem 1.8rem;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-save:hover {
  background: #219653;
}

.settings-content {
  padding: 2rem;
}

.setting-section {
  margin-bottom: 2.5rem;
}

.setting-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 1.2rem;
  color: #444;
  margin-bottom: 1.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
  font-weight: 600;
}

.setting-subsection {
  margin-bottom: 1.5rem;
  padding-left: 1.5rem;
}

.setting-subsection h5 {
  font-size: 1rem;
  color: #555;
  margin-bottom: 1rem;
  font-weight: 500;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0;
  border-bottom: 1px solid #f5f5f5;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 0.95rem;
  color: #555;
  flex: 1;
}

.setting-control {
  flex-shrink: 0;
}

/* 开关样式 */
.toggle-switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 34px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #27ae60;
}

input:checked + .toggle-slider:before {
  transform: translateX(26px);
}

/* 时间选择器样式 */
.setting-control input[type="time"] {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.setting-control select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
  min-width: 120px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .notification-panel {
    position: fixed;
    top: 60px;
    right: 10px;
    left: 10px;
    width: auto;
    max-width: 95vw;
  }
  
  .notification-settings {
    margin: 0 1rem;
  }
  
  .settings-header {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .btn-save {
    align-self: flex-end;
  }
  
  .setting-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .setting-control {
    align-self: flex-start;
  }
  
  .in-app-notification {
    min-width: 280px;
    max-width: 95vw;
  }
}
`;

// 主入口函数
const setupNotificationSystem = () => {
  console.log('祈洺咨询 - 消息通知系统已初始化');
  
  // 将CSS样式添加到页面
  const styleTag = document.createElement('style');
  styleTag.textContent = NotificationSystemCSS;
  document.head.appendChild(styleTag);
  
  // 存储到全局变量
  window.NotificationSystem = new NotificationSystem();
  window.NotificationFrontendComponents = NotificationFrontendComponents;
  
  // 添加通知图标到导航栏
  const setupNotificationBell = () => {
    const navContainer = document.querySelector('.navbar, .header-nav, nav');
    if (!navContainer) return;
    
    // 检查是否已存在通知铃铛
    if (document.querySelector('.notification-bell-container')) return;
    
    const unreadCount = window.NotificationSystem.getUnreadCount();
    
    const bellHTML = NotificationFrontendComponents.NotificationBell({
      unreadCount,
      onClick: 'toggleNotificationPanel'
    });
    
    const bellContainer = document.createElement('div');
    bellContainer.innerHTML = bellHTML;
    bellContainer.className = 'notification-bell-wrapper';
    
    // 添加到导航栏右侧
    navContainer.appendChild(bellContainer);
  };
  
  // 切换通知面板
  window.toggleNotificationPanel = () => {
    const existingPanel = document.querySelector('.notification-panel');
    if (existingPanel) {
      existingPanel.classList.add('fade-out');
      setTimeout(() => existingPanel.remove(), 300);
      return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const notifications = window.NotificationSystem.getUserNotifications(currentUser?.id, {
      limit: 10
    });
    
    const panelHTML = NotificationFrontendComponents.NotificationPanel({
      notifications,
      onMarkAsRead: 'markNotificationAsRead',
      onMarkAllAsRead: 'markAllNotificationsAsRead',
      onDelete: 'deleteNotification',
      onClose: 'closeNotificationPanel'
    });
    
    const panelContainer = document.createElement('div');
    panelContainer.innerHTML = panelHTML;
    document.body.appendChild(panelContainer.children[0]);
  };
  
  // 标记通知为已读
  window.markNotificationAsRead = (notificationId) => {
    window.NotificationSystem.markAsRead(notificationId);
    window.toggleNotificationPanel();
  };
  
  // 标记所有通知为已读
  window.markAllNotificationsAsRead = () => {
    window.NotificationSystem.markAllAsRead();
    window.toggleNotificationPanel();
  };
  
  // 删除通知
  window.deleteNotification = (notificationId) => {
    window.NotificationSystem.deleteNotification(notificationId);
    window.toggleNotificationPanel();
  };
  
  // 关闭通知面板
  window.closeNotificationPanel = () => {
    const panel = document.querySelector('.notification-panel');
    if (panel) {
      panel.classList.add('fade-out');
      setTimeout(() => panel.remove(), 300);
    }
  };
  
  // 监听通知数量更新
  document.addEventListener('notificationCountUpdated', (event) => {
    const bellBadge = document.querySelector('.notification-badge');
    const newCount = event.detail.count;
    
    if (bellBadge) {
      if (newCount > 0) {
        bellBadge.textContent = newCount > 99 ? '99+' : newCount;
      } else {
        bellBadge.remove();
      }
    } else if (newCount > 0) {
      const bell = document.querySelector('.notification-bell');
      if (bell) {
        const badge = document.createElement('span');
        badge.className = 'notification-badge';
        badge.textContent = newCount > 99 ? '99+' : newCount;
        bell.appendChild(badge);
      }
    }
  });
  
  // 定期清理过期通知
  setInterval(() => {
    window.NotificationSystem.deleteExpiredNotifications();
  }, 60 * 60 * 1000); // 每小时清理一次
  
  // 初始化通知铃铛
  setTimeout(setupNotificationBell, 100);
};

// 导出模块
module.exports = {
  NotificationSystem,
  NotificationFrontendComponents,
  NotificationSystemCSS,
  setupNotificationSystem,
  NOTIFICATION_TYPES,
  NOTIFICATION_PRIORITY,
  NOTIFICATION_CHANNELS
};

// 立即执行
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', setupNotificationSystem);
}