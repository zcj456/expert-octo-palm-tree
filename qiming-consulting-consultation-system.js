/**
 * 祈洺咨询 - 心理咨询预约系统
 * 实现完整的心理咨询预约功能，包含咨询师管理、预约时间、支付等
 */

// 咨询师数据模型
const CONSULTANT_DATA = [
  {
    id: 'consultant_001',
    name: '张明远',
    title: '资深心理咨询师',
    experience: '10年从业经验',
    specialties: ['焦虑症', '抑郁症', '人际关系'],
    rating: 4.8,
    price: 300,
    availableSlots: [],
    avatar: '/consultants/zhang_mingyuan.jpg',
    description: '专注认知行为疗法，帮助数百位来访者走出困境'
  },
  {
    id: 'consultant_002',
    name: '李思雨',
    title: '婚姻家庭咨询师',
    experience: '8年从业经验',
    specialties: ['婚姻咨询', '家庭关系', '亲子教育'],
    rating: 4.9,
    price: 350,
    availableSlots: [],
    avatar: '/consultants/li_siyu.jpg',
    description: '温柔耐心的咨询风格，擅长处理情感关系问题'
  },
  {
    id: 'consultant_003',
    name: '王建平',
    title: '青少年心理专家',
    experience: '12年从业经验',
    specialties: ['青少年问题', '学业压力', '自我认同'],
    rating: 4.7,
    price: 320,
    availableSlots: [],
    avatar: '/consultants/wang_jianping.jpg',
    description: '熟悉青少年心理发展特点，沟通能力强'
  }
];

// 咨询预约数据模型
class ConsultationReservation {
  constructor() {
    this.reservations = JSON.parse(localStorage.getItem('consultation_reservations')) || [];
    this.consultants = JSON.parse(localStorage.getItem('consultation_consultants')) || CONSULTANT_DATA;
    this.initializeConsultantSlots();
  }

  // 初始化咨询师可用时间段
  initializeConsultantSlots() {
    const now = new Date();
    
    this.consultants.forEach(consultant => {
      if (!consultant.availableSlots || consultant.availableSlots.length === 0) {
        consultant.availableSlots = this.generateAvailableSlots(now, 30);
      }
    });
    
    localStorage.setItem('consultation_consultants', JSON.stringify(this.consultants));
  }

  // 生成可用时间段
  generateAvailableSlots(startDate, daysCount) {
    const slots = [];
    const startTime = new Date(startDate);
    startTime.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < daysCount; i++) {
      const currentDate = new Date(startTime);
      currentDate.setDate(currentDate.getDate() + i);
      
      // 生成每天的时间段：9:00-21:00，每1小时一个时段
      for (let hour = 9; hour <= 20; hour++) {
        const slotTime = new Date(currentDate);
        slotTime.setHours(hour, 0, 0, 0);
        
        // 只显示未来的时间段
        if (slotTime > new Date()) {
          slots.push({
            id: `slot_${currentDate.getFullYear()}_${currentDate.getMonth() + 1}_${currentDate.getDate()}_${hour}`,
            consultantId: null, // 关联到具体咨询师时设置
            date: slotTime.toISOString(),
            startTime: `${hour}:00`,
            endTime: `${hour + 1}:00`,
            isBooked: false,
            bookedBy: null
          });
        }
      }
    }
    
    return slots;
  }

  // 获取所有咨询师
  getAllConsultants() {
    return this.consultants;
  }

  // 根据ID获取咨询师
  getConsultantById(id) {
    return this.consultants.find(c => c.id === id);
  }

  // 获取咨询师的可用时间段
  getConsultantAvailableSlots(consultantId) {
    const consultant = this.getConsultantById(consultantId);
    if (!consultant) return [];
    
    // 过滤掉已经预约的时间段
    return consultant.availableSlots.filter(slot => {
      return !slot.isBooked && new Date(slot.date) > new Date();
    });
  }

  // 创建预约
  createReservation(reservationData) {
    const {
      userId,
      consultantId,
      slotId,
      consultationType = '线上视频咨询',
      duration = 60,
      price,
      notes = '',
      paymentMethod
    } = reservationData;

    // 验证咨询师和时段可用性
    const consultant = this.getConsultantById(consultantId);
    if (!consultant) {
      throw new Error('咨询师不存在');
    }

    const slot = consultant.availableSlots.find(s => s.id === slotId);
    if (!slot) {
      throw new Error('时间段不可用');
    }

    if (slot.isBooked) {
      throw new Error('该时间段已被预约');
    }

    // 创建预约
    const reservation = {
      id: `reservation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      consultantId,
      consultantName: consultant.name,
      consultantAvatar: consultant.avatar,
      slotId,
      slotDate: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      consultationType,
      duration,
      price: price || consultant.price,
      status: 'pending_payment', // pending_payment, paid, confirmed, completed, cancelled
      notes,
      paymentMethod,
      createdAt: new Date().toISOString(),
      paymentDeadline: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30分钟支付期限
      meetingLink: null,
      reviewSubmitted: false,
      rating: null,
      feedback: null
    };

    // 标记时间段为已预约
    slot.isBooked = true;
    slot.bookedBy = userId;
    slot.reservationId = reservation.id;

    // 保存数据
    this.reservations.push(reservation);
    localStorage.setItem('consultation_reservations', JSON.stringify(this.reservations));
    localStorage.setItem('consultation_consultants', JSON.stringify(this.consultants));

    return reservation;
  }

  // 更新预约状态
  updateReservationStatus(reservationId, status, additionalData = {}) {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (!reservation) {
      throw new Error('预约不存在');
    }

    // 状态转换验证
    const validTransitions = {
      pending_payment: ['paid', 'cancelled'],
      paid: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      completed: [], // 已完成的不再改变
      cancelled: [] // 已取消的不再改变
    };

    if (!validTransitions[reservation.status].includes(status)) {
      throw new Error(`无法从${reservation.status}状态转换到${status}状态`);
    }

    // 更新状态
    reservation.status = status;
    reservation.updatedAt = new Date().toISOString();

    // 处理特殊状态
    if (status === 'paid') {
      reservation.paidAt = new Date().toISOString();
      reservation.paymentDeadline = null; // 清除支付期限
      
      // 生成会议链接（实际使用中应由后端生成）
      reservation.meetingLink = `https://meet.qiming-consulting.com/${reservationId}`;
    } else if (status === 'completed') {
      reservation.completedAt = new Date().toISOString();
    } else if (status === 'cancelled') {
      reservation.cancelledAt = new Date().toISOString();
      
      // 释放时间段
      const consultant = this.getConsultantById(reservation.consultantId);
      if (consultant) {
        const slot = consultant.availableSlots.find(s => s.id === reservation.slotId);
        if (slot) {
          slot.isBooked = false;
          slot.bookedBy = null;
          slot.reservationId = null;
        }
      }
    }

    // 合并其他数据
    Object.assign(reservation, additionalData);

    // 保存数据
    localStorage.setItem('consultation_reservations', JSON.stringify(this.reservations));
    localStorage.setItem('consultation_consultants', JSON.stringify(this.consultants));

    return reservation;
  }

  // 提交咨询评价
  submitConsultationReview(reservationId, rating, feedback) {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (!reservation) {
      throw new Error('预约不存在');
    }

    if (reservation.status !== 'completed') {
      throw new Error('只能对已完成的咨询进行评价');
    }

    if (reservation.reviewSubmitted) {
      throw new Error('已提交过评价');
    }

    // 提交评价
    reservation.reviewSubmitted = true;
    reservation.rating = rating;
    reservation.feedback = feedback;
    reservation.reviewSubmittedAt = new Date().toISOString();

    // 更新咨询师评分
    const consultant = this.getConsultantById(reservation.consultantId);
    if (consultant) {
      const allReviews = this.reservations.filter(r => 
        r.consultantId === consultant.id && r.rating !== null
      );
      
      const totalRating = allReviews.reduce((sum, r) => sum + r.rating, rating);
      consultant.rating = totalRating / allReviews.length;
    }

    // 保存数据
    localStorage.setItem('consultation_reservations', JSON.stringify(this.reservations));
    localStorage.setItem('consultation_consultants', JSON.stringify(this.consultants));

    return reservation;
  }

  // 获取用户的预约列表
  getUserReservations(userId) {
    return this.reservations.filter(r => r.userId === userId);
  }

  // 获取咨询师的预约列表
  getConsultantReservations(consultantId) {
    return this.reservations.filter(r => r.consultantId === consultantId);
  }

  // 取消预约
  cancelReservation(reservationId, reason = '') {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (!reservation) {
      throw new Error('预约不存在');
    }

    // 根据状态处理退款
    let refundAmount = 0;
    if (reservation.status === 'paid' || reservation.status === 'confirmed') {
      // 支付后24小时内可以全额退款
      const paidTime = new Date(reservation.paidAt || reservation.createdAt);
      const now = new Date();
      const hoursDiff = (now - paidTime) / (1000 * 60 * 60);
      
      if (hoursDiff <= 24) {
        refundAmount = reservation.price;
      } else if (hoursDiff <= 48) {
        refundAmount = reservation.price * 0.5; // 50%退款
      }
    }

    // 更新状态
    reservation.status = 'cancelled';
    reservation.cancelledAt = new Date().toISOString();
    reservation.cancellationReason = reason;
    
    if (refundAmount > 0) {
      reservation.refundAmount = refundAmount;
      reservation.refundStatus = 'processing';
      reservation.refundRequestedAt = new Date().toISOString();
    }

    // 保存数据
    localStorage.setItem('consultation_reservations', JSON.stringify(this.reservations));
    localStorage.setItem('consultation_consultants', JSON.stringify(this.consultants));

    return {
      reservation,
      refundAmount
    };
  }

  // 获取即将到来的预约（用于提醒）
  getUpcomingReservations(userId) {
    const now = new Date();
    const upcoming = this.reservations.filter(r => 
      r.userId === userId && 
      r.status === 'confirmed' &&
      new Date(r.slotDate) > now
    );

    return upcoming.sort((a, b) => new Date(a.slotDate) - new Date(b.slotDate));
  }

  // 获取统计数据
  getConsultationStats() {
    const allReservations = this.reservations;
    const completedReservations = allReservations.filter(r => r.status === 'completed');
    const cancelledReservations = allReservations.filter(r => r.status === 'cancelled');
    const pendingReservations = allReservations.filter(r => 
      r.status === 'pending_payment' || r.status === 'paid' || r.status === 'confirmed'
    );

    // 计算收入
    const totalRevenue = completedReservations.reduce((sum, r) => sum + r.price, 0);
    const monthlyRevenue = this.calculateMonthlyRevenue(completedReservations);
    const consultantRevenue = this.calculateConsultantRevenue(completedReservations);

    return {
      totalReservations: allReservations.length,
      completedReservations: completedReservations.length,
      cancelledReservations: cancelledReservations.length,
      pendingReservations: pendingReservations.length,
      totalRevenue,
      monthlyRevenue,
      consultantRevenue,
      averageRating: this.consultants.reduce((sum, c) => sum + c.rating, 0) / this.consultants.length
    };
  }

  // 计算月度收入
  calculateMonthlyRevenue(completedReservations) {
    const monthly = {};
    
    completedReservations.forEach(reservation => {
      const date = new Date(reservation.completedAt || reservation.paidAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthly[monthKey]) {
        monthly[monthKey] = 0;
      }
      
      monthly[monthKey] += reservation.price;
    });
    
    return monthly;
  }

  // 计算咨询师收入
  calculateConsultantRevenue(completedReservations) {
    const consultantRevenue = {};
    
    completedReservations.forEach(reservation => {
      const consultantId = reservation.consultantId;
      
      if (!consultantRevenue[consultantId]) {
        const consultant = this.getConsultantById(consultantId);
        consultantRevenue[consultantId] = {
          consultantName: consultant ? consultant.name : '未知咨询师',
          totalRevenue: 0,
          completedSessions: 0,
          averageRating: consultant ? consultant.rating : 0
        };
      }
      
      consultantRevenue[consultantId].totalRevenue += reservation.price;
      consultantRevenue[consultantId].completedSessions += 1;
    });
    
    return consultantRevenue;
  }
}

// 咨询预约前端组件
const ConsultationFrontendComponents = {
  // 咨询师列表组件
  ConsultantList: ({ onSelectConsultant }) => {
    const consultants = new ConsultationReservation().getAllConsultants();
    
    return `
      <div class="consultant-list">
        <h2 class="section-title">选择咨询师</h2>
        <p class="section-subtitle">选择一位适合您需求的专业咨询师</p>
        
        <div class="consultant-grid">
          ${consultants.map(consultant => `
            <div class="consultant-card" onclick="${onSelectConsultant}({
              id: '${consultant.id}',
              name: '${consultant.name}',
              price: ${consultant.price}
            })">
              <div class="consultant-avatar">
                <img src="${consultant.avatar}" alt="${consultant.name}">
              </div>
              <div class="consultant-info">
                <h3 class="consultant-name">${consultant.name}</h3>
                <p class="consultant-title">${consultant.title}</p>
                <p class="consultant-experience">${consultant.experience}</p>
                
                <div class="consultant-specialties">
                  ${consultant.specialties.map(specialty => 
                    `<span class="specialty-tag">${specialty}</span>`
                  ).join('')}
                </div>
                
                <div class="consultant-rating">
                  <span class="rating-stars">${'★'.repeat(Math.floor(consultant.rating))}${consultant.rating % 1 >= 0.5 ? '½' : ''}</span>
                  <span class="rating-value">${consultant.rating.toFixed(1)}</span>
                </div>
                
                <div class="consultant-price">
                  <span class="price-amount">¥${consultant.price}</span>
                  <span class="price-unit">/60分钟</span>
                </div>
                
                <button class="consultant-select-btn">选择咨询师</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  // 时间段选择组件
  TimeSlotSelector: ({ consultantId, onSelectSlot }) => {
    const reservationSystem = new ConsultationReservation();
    const availableSlots = reservationSystem.getConsultantAvailableSlots(consultantId);
    const consultant = reservationSystem.getConsultantById(consultantId);
    
    // 按日期分组
    const slotsByDate = {};
    availableSlots.forEach(slot => {
      const date = new Date(slot.date);
      const dateKey = date.toLocaleDateString('zh-CN', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
      
      if (!slotsByDate[dateKey]) {
        slotsByDate[dateKey] = [];
      }
      
      slotsByDate[dateKey].push(slot);
    });
    
    return `
      <div class="time-slot-selector">
        <div class="consultant-header">
          <h3>为 ${consultant.name} 选择咨询时间</h3>
          <p>价格：¥${consultant.price} / 60分钟</p>
        </div>
        
        <div class="date-sections">
          ${Object.entries(slotsByDate).map(([date, slots]) => `
            <div class="date-section">
              <h4 class="date-title">${date}</h4>
              <div class="time-slots-grid">
                ${slots.map(slot => `
                  <div class="time-slot-card" onclick="${onSelectSlot}({
                    id: '${slot.id}',
                    date: '${slot.date}',
                    startTime: '${slot.startTime}',
                    endTime: '${slot.endTime}'
                  })">
                    <span class="time-range">${slot.startTime} - ${slot.endTime}</span>
                    <span class="time-available">可预约</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
        
        ${availableSlots.length === 0 ? `
          <div class="no-slots-message">
            <p>当前没有可预约的时间段，请联系客服或选择其他咨询师。</p>
          </div>
        ` : ''}
      </div>
    `;
  },

  // 预约确认组件
  ReservationConfirmation: ({ 
    consultant, 
    selectedSlot, 
    consultationType = '线上视频咨询',
    duration = 60,
    onConfirm,
    onCancel
  }) => {
    const totalPrice = consultant.price;
    
    return `
      <div class="reservation-confirmation">
        <h3 class="confirmation-title">确认预约信息</h3>
        
        <div class="confirmation-details">
          <div class="detail-section">
            <h4>咨询师信息</h4>
            <div class="consultant-summary">
              <img src="${consultant.avatar}" alt="${consultant.name}" class="consultant-summary-avatar">
              <div class="consultant-summary-info">
                <p class="consultant-name">${consultant.name}</p>
                <p class="consultant-title">${consultant.title}</p>
              </div>
            </div>
          </div>
          
          <div class="detail-section">
            <h4>预约时间</h4>
            <p class="detail-value">
              ${new Date(selectedSlot.date).toLocaleDateString('zh-CN', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })} 
              ${selectedSlot.startTime} - ${selectedSlot.endTime}
            </p>
          </div>
          
          <div class="detail-section">
            <h4>咨询方式</h4>
            <p class="detail-value">${consultationType}</p>
          </div>
          
          <div class="detail-section">
            <h4>咨询时长</h4>
            <p class="detail-value">${duration}分钟</p>
          </div>
          
          <div class="detail-section">
            <h4>费用详情</h4>
            <div class="price-breakdown">
              <div class="price-row">
                <span>咨询费用</span>
                <span>¥${totalPrice}</span>
              </div>
              <div class="price-total">
                <span>总计</span>
                <span class="total-amount">¥${totalPrice}</span>
              </div>
            </div>
          </div>
          
          <div class="confirmation-actions">
            <button class="btn-cancel" onclick="${onCancel}()">取消</button>
            <button class="btn-confirm" onclick="${onConfirm}({
              consultantId: '${consultant.id}',
              slotId: '${selectedSlot.id}',
              consultationType: '${consultationType}',
              duration: ${duration},
              price: ${totalPrice}
            })">确认预约并支付</button>
          </div>
        </div>
      </div>
    `;
  },

  // 我的预约列表组件
  MyReservationsList: ({ userId, onViewDetails, onCancelReservation }) => {
    const reservationSystem = new ConsultationReservation();
    const reservations = reservationSystem.getUserReservations(userId);
    
    // 按状态分组
    const upcoming = reservations.filter(r => 
      r.status === 'confirmed' && new Date(r.slotDate) > new Date()
    );
    
    const completed = reservations.filter(r => r.status === 'completed');
    const pending = reservations.filter(r => 
      r.status === 'pending_payment' || r.status === 'paid'
    );
    const cancelled = reservations.filter(r => r.status === 'cancelled');
    
    const renderReservationCard = (reservation) => `
      <div class="reservation-card status-${reservation.status}">
        <div class="reservation-header">
          <span class="reservation-id">预约号：${reservation.id.slice(-8)}</span>
          <span class="status-badge ${reservation.status}">
            ${this.getStatusText(reservation.status)}
          </span>
        </div>
        
        <div class="reservation-content">
          <div class="reservation-consultant">
            <img src="${reservation.consultantAvatar}" alt="${reservation.consultantName}" class="consultant-avatar-small">
            <div class="consultant-details">
              <p class="consultant-name">${reservation.consultantName}</p>
              <p class="consultation-date">
                ${new Date(reservation.slotDate).toLocaleDateString('zh-CN', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })} 
                ${reservation.startTime}
              </p>
            </div>
          </div>
          
          <div class="reservation-details">
            <div class="detail-row">
              <span>咨询方式</span>
              <span>${reservation.consultationType}</span>
            </div>
            <div class="detail-row">
              <span>咨询时长</span>
              <span>${reservation.duration}分钟</span>
            </div>
            <div class="detail-row">
              <span>费用</span>
              <span class="price-amount">¥${reservation.price}</span>
            </div>
            ${reservation.meetingLink ? `
              <div class="detail-row">
                <span>会议链接</span>
                <a href="${reservation.meetingLink}" target="_blank" class="meeting-link">进入咨询</a>
              </div>
            ` : ''}
          </div>
        </div>
        
        <div class="reservation-actions">
          <button class="btn-view-details" onclick="${onViewDetails}('${reservation.id}')">
            查看详情
          </button>
          ${reservation.status === 'pending_payment' ? `
            <button class="btn-cancel-reservation" onclick="${onCancelReservation}('${reservation.id}')">
              取消预约
            </button>
          ` : ''}
        </div>
      </div>
    `;
    
    const getStatusText = (status) => {
      const statusMap = {
        'pending_payment': '待支付',
        'paid': '已支付',
        'confirmed': '已确认',
        'completed': '已完成',
        'cancelled': '已取消'
      };
      return statusMap[status] || status;
    };
    
    return `
      <div class="my-reservations">
        <h2 class="section-title">我的心理咨询预约</h2>
        
        <div class="reservations-tabs">
          <button class="tab active" onclick="switchTab('upcoming')">即将开始</button>
          <button class="tab" onclick="switchTab('pending')">待处理</button>
          <button class="tab" onclick="switchTab('completed')">已完成</button>
          <button class="tab" onclick="switchTab('cancelled')">已取消</button>
        </div>
        
        <div class="reservations-content">
          <!-- 即将开始的预约 -->
          <div class="tab-content active" id="upcoming-tab">
            ${upcoming.length > 0 ? 
              upcoming.map(renderReservationCard).join('') : 
              '<p class="empty-message">暂无即将开始的预约</p>'
            }
          </div>
          
          <!-- 待处理的预约 -->
          <div class="tab-content" id="pending-tab">
            ${pending.length > 0 ? 
              pending.map(renderReservationCard).join('') : 
              '<p class="empty-message">暂无待处理的预约</p>'
            }
          </div>
          
          <!-- 已完成的预约 -->
          <div class="tab-content" id="completed-tab">
            ${completed.length > 0 ? 
              completed.map(renderReservationCard).join('') : 
              '<p class="empty-message">暂无已完成的预约</p>'
            }
          </div>
          
          <!-- 已取消的预约 -->
          <div class="tab-content" id="cancelled-tab">
            ${cancelled.length > 0 ? 
              cancelled.map(renderReservationCard).join('') : 
              '<p class="empty-message">暂无已取消的预约</p>'
            }
          </div>
        </div>
      </div>
    `;
  },

  // 咨询详情页面组件
  ReservationDetailPage: ({ reservationId, onSubmitReview }) => {
    const reservationSystem = new ConsultationReservation();
    const reservation = reservationSystem.reservations.find(r => r.id === reservationId);
    
    if (!reservation) {
      return '<div class="error-message">预约不存在</div>';
    }
    
    const getStatusText = (status) => {
      const statusMap = {
        'pending_payment': '待支付',
        'paid': '已支付',
        'confirmed': '已确认',
        'completed': '已完成',
        'cancelled': '已取消'
      };
      return statusMap[status] || status;
    };
    
    const renderPaymentSection = () => {
      if (reservation.status === 'pending_payment') {
        return `
          <div class="payment-section">
            <h4>支付信息</h4>
            <p class="payment-deadline">支付期限：${new Date(reservation.paymentDeadline).toLocaleString('zh-CN')}</p>
            <button class="btn-pay-now" onclick="startPayment('${reservation.id}')">
              立即支付 ¥${reservation.price}
            </button>
          </div>
        `;
      }
      return '';
    };
    
    const renderMeetingSection = () => {
      if (reservation.meetingLink && reservation.status === 'confirmed') {
        return `
          <div class="meeting-section">
            <h4>咨询会议</h4>
            <p>咨询将在预约时间开始，请提前5分钟进入会议。</p>
            <a href="${reservation.meetingLink}" target="_blank" class="btn-join-meeting">
              进入咨询会议
            </a>
            <p class="meeting-tips">
              • 请确保网络环境稳定<br>
              • 准备安静私密的咨询空间<br>
              • 可以提前准备想要讨论的问题
            </p>
          </div>
        `;
      }
      return '';
    };
    
    const renderReviewSection = () => {
      if (reservation.status === 'completed' && !reservation.reviewSubmitted) {
        return `
          <div class="review-section">
            <h4>提交咨询评价</h4>
            <div class="rating-input">
              <label>评分：</label>
              <div class="star-rating">
                ${[1, 2, 3, 4, 5].map(star => `
                  <span class="star" onclick="setRating(${star})">★</span>
                `).join('')}
              </div>
            </div>
            <div class="feedback-input">
              <label>评价内容：</label>
              <textarea id="review-feedback" placeholder="请描述您的咨询体验..."></textarea>
            </div>
            <button class="btn-submit-review" onclick="${onSubmitReview}('${reservation.id}')">
              提交评价
            </button>
          </div>
        `;
      } else if (reservation.reviewSubmitted) {
        return `
          <div class="review-submitted-section">
            <h4>已提交的评价</h4>
            <div class="review-display">
              <div class="review-rating">
                ${'★'.repeat(Math.floor(reservation.rating))}
                ${reservation.rating % 1 >= 0.5 ? '½' : ''}
                <span class="rating-value">${reservation.rating}</span>
              </div>
              <div class="review-feedback">${reservation.feedback}</div>
              <p class="review-date">提交于：${new Date(reservation.reviewSubmittedAt).toLocaleString('zh-CN')}</p>
            </div>
          </div>
        `;
      }
      return '';
    };
    
    const renderCancellationSection = () => {
      if (reservation.status === 'cancelled') {
        return `
          <div class="cancellation-section">
            <h4>预约已取消</h4>
            <p><strong>取消时间：</strong>${new Date(reservation.cancelledAt).toLocaleString('zh-CN')}</p>
            ${reservation.cancellationReason ? `
              <p><strong>取消原因：</strong>${reservation.cancellationReason}</p>
            ` : ''}
            ${reservation.refundAmount ? `
              <p><strong>退款金额：</strong>¥${reservation.refundAmount}</p>
              <p><strong>退款状态：</strong>${reservation.refundStatus}</p>
            ` : ''}
          </div>
        `;
      }
      return '';
    };
    
    return `
      <div class="reservation-detail">
        <div class="detail-header">
          <h2>预约详情</h2>
          <span class="status-badge ${reservation.status}">
            ${getStatusText(reservation.status)}
          </span>
        </div>
        
        <div class="detail-content">
          <div class="basic-info-section">
            <h4>基本信息</h4>
            <div class="info-grid">
              <div class="info-row">
                <span>预约编号：</span>
                <span>${reservation.id}</span>
              </div>
              <div class="info-row">
                <span>创建时间：</span>
                <span>${new Date(reservation.createdAt).toLocaleString('zh-CN')}</span>
              </div>
              <div class="info-row">
                <span>咨询方式：</span>
                <span>${reservation.consultationType}</span>
              </div>
              <div class="info-row">
                <span>咨询时长：</span>
                <span>${reservation.duration}分钟</span>
              </div>
            </div>
          </div>
          
          <div class="consultant-info-section">
            <h4>咨询师信息</h4>
            <div class="consultant-detail">
              <img src="${reservation.consultantAvatar}" alt="${reservation.consultantName}" class="consultant-avatar-large">
              <div class="consultant-detail-info">
                <p class="consultant-name">${reservation.consultantName}</p>
                <p class="consultation-time">
                  ${new Date(reservation.slotDate).toLocaleDateString('zh-CN', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })} 
                  ${reservation.startTime} - ${reservation.endTime}
                </p>
              </div>
            </div>
          </div>
          
          <div class="payment-info-section">
            <h4>费用信息</h4>
            <div class="price-detail">
              <p><strong>咨询费用：</strong>¥${reservation.price}</p>
              ${reservation.paidAt ? `
                <p><strong>支付时间：</strong>${new Date(reservation.paidAt).toLocaleString('zh-CN')}</p>
              ` : ''}
              ${reservation.paymentMethod ? `
                <p><strong>支付方式：</strong>${reservation.paymentMethod}</p>
              ` : ''}
            </div>
          </div>
          
          ${reservation.notes ? `
            <div class="notes-section">
              <h4>备注信息</h4>
              <p>${reservation.notes}</p>
            </div>
          ` : ''}
          
          ${renderPaymentSection()}
          ${renderMeetingSection()}
          ${renderReviewSection()}
          ${renderCancellationSection()}
        </div>
        
        <div class="detail-actions">
          ${reservation.status === 'pending_payment' ? `
            <button class="btn-cancel-reservation" onclick="cancelReservation('${reservation.id}')">
              取消预约
            </button>
          ` : ''}
          <button class="btn-back" onclick="history.back()">返回</button>
        </div>
      </div>
    `;
  }
};

// CSS样式
const ConsultationSystemCSS = `
/* 咨询预约系统CSS样式 */

/* 咨询师列表样式 */
.consultant-list {
  padding: 2rem;
}

.section-title {
  font-size: 2rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.section-subtitle {
  color: #666;
  margin-bottom: 2rem;
  font-size: 1.1rem;
}

.consultant-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
}

.consultant-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}

.consultant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.consultant-avatar {
  height: 200px;
  overflow: hidden;
}

.consultant-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.consultant-info {
  padding: 1.5rem;
}

.consultant-name {
  font-size: 1.4rem;
  color: #222;
  margin-bottom: 0.5rem;
}

.consultant-title {
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 0.5rem;
}

.consultant-experience {
  color: #888;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.consultant-specialties {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.specialty-tag {
  background: #f0f7ff;
  color: #0066cc;
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
}

.consultant-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.rating-stars {
  color: #ffc107;
  font-size: 1.2rem;
}

.rating-value {
  color: #666;
  font-size: 0.95rem;
}

.consultant-price {
  margin-bottom: 1rem;
}

.price-amount {
  font-size: 1.8rem;
  color: #e74c3c;
  font-weight: bold;
}

.price-unit {
  color: #999;
  font-size: 0.9rem;
}

.consultant-select-btn {
  width: 100%;
  padding: 0.8rem;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.consultant-select-btn:hover {
  background: #2980b9;
}

/* 时间段选择器样式 */
.time-slot-selector {
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.consultant-header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.consultant-header h3 {
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.consultant-header p {
  color: #e74c3c;
  font-size: 1.1rem;
  font-weight: bold;
}

.date-sections {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.date-section {
  background: #f9f9f9;
  padding: 1.5rem;
  border-radius: 10px;
}

.date-title {
  font-size: 1.2rem;
  color: #444;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #3498db;
}

.time-slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 1rem;
}

.time-slot-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.time-slot-card:hover {
  border-color: #3498db;
  background: #f0f7ff;
}

.time-range {
  display: block;
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 0.5rem;
}

.time-available {
  font-size: 0.85rem;
  color: #27ae60;
  font-weight: bold;
}

.no-slots-message {
  text-align: center;
  padding: 3rem;
  color: #666;
  background: #f8f9fa;
  border-radius: 10px;
  font-size: 1.1rem;
}

/* 预约确认样式 */
.reservation-confirmation {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 2rem;
  max-width: 600px;
  margin: 0 auto;
}

.confirmation-title {
  font-size: 1.8rem;
  color: #333;
  margin-bottom: 2rem;
  text-align: center;
}

.confirmation-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-section {
  padding: 1rem 0;
  border-bottom: 1px solid #eee;
}

.detail-section:last-child {
  border-bottom: none;
}

.detail-section h4 {
  font-size: 1.1rem;
  color: #555;
  margin-bottom: 0.8rem;
}

.consultant-summary {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.consultant-summary-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
}

.consultant-summary-info p {
  margin: 0.3rem 0;
}

.detail-value {
  font-size: 1.1rem;
  color: #333;
}

.price-breakdown {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
}

.price-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
  color: #666;
}

.price-total {
  display: flex;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #ddd;
  font-size: 1.2rem;
  font-weight: bold;
}

.total-amount {
  color: #e74c3c;
  font-size: 1.4rem;
}

.confirmation-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  padding: 1rem;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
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

.btn-confirm {
  background: #27ae60;
  color: white;
}

.btn-confirm:hover {
  background: #219653;
}

/* 我的预约列表样式 */
.my-reservations {
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.reservations-tabs {
  display: flex;
  border-bottom: 2px solid #eee;
  margin-bottom: 2rem;
}

.tab {
  padding: 1rem 1.5rem;
  background: none;
  border: none;
  color: #666;
  font-size: 1rem;
  cursor: pointer;
  position: relative;
  transition: color 0.3s ease;
}

.tab.active {
  color: #3498db;
  font-weight: bold;
}

.tab.active::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: #3498db;
}

.reservation-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  transition: box-shadow 0.3s ease;
}

.reservation-card:hover {
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.reservation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.reservation-id {
  color: #666;
  font-size: 0.9rem;
  font-family: monospace;
}

.status-badge {
  padding: 0.3rem 0.8rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: bold;
}

.status-badge.pending_payment {
  background: #fff3cd;
  color: #856404;
}

.status-badge.paid {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.confirmed {
  background: #d4edda;
  color: #155724;
}

.status-badge.completed {
  background: #cce5ff;
  color: #004085;
}

.status-badge.cancelled {
  background: #f8d7da;
  color: #721c24;
}

.reservation-consultant {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.consultant-avatar-small {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
}

.consultant-details {
  flex: 1;
}

.consultant-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 0.3rem;
}

.consultation-date {
  color: #666;
  font-size: 0.9rem;
}

.reservation-details {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  color: #555;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.price-amount {
  color: #e74c3c;
  font-weight: bold;
}

.meeting-link {
  color: #3498db;
  text-decoration: none;
}

.meeting-link:hover {
  text-decoration: underline;
}

.reservation-actions {
  display: flex;
  gap: 1rem;
}

.btn-view-details, .btn-cancel-reservation {
  flex: 1;
  padding: 0.8rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.3s ease;
  font-size: 0.95rem;
}

.btn-view-details {
  background: #e8f4fc;
  color: #3498db;
}

.btn-view-details:hover {
  background: #d4e8f7;
}

.btn-cancel-reservation {
  background: #f8d7da;
  color: #721c24;
}

.btn-cancel-reservation:hover {
  background: #f1bcc0;
}

.empty-message {
  text-align: center;
  padding: 3rem;
  color: #666;
  background: #f8f9fa;
  border-radius: 10px;
  font-size: 1.1rem;
}

/* 咨询详情页面样式 */
.reservation-detail {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 2rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #3498db;
}

.detail-header h2 {
  font-size: 1.8rem;
  color: #333;
  margin: 0;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.info-section {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 10px;
}

.info-section h4 {
  color: #444;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px dotted #ddd;
}

.info-row:last-child {
  border-bottom: none;
}

.consultant-detail {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem;
  background: #f0f7ff;
  border-radius: 10px;
}

.consultant-avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid white;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.consultant-detail-info p {
  margin: 0.5rem 0;
}

.payment-section, .meeting-section, .review-section, .cancellation-section {
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 10px;
  margin-top: 1.5rem;
}

.payment-deadline {
  color: #d35400;
  font-weight: bold;
  margin: 1rem 0;
}

.btn-pay-now, .btn-join-meeting, .btn-submit-review {
  background: #27ae60;
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.3s ease;
  display: inline-block;
}

.btn-pay-now:hover, .btn-join-meeting:hover, .btn-submit-review:hover {
  background: #219653;
}

.meeting-tips {
  margin-top: 1.5rem;
  color: #666;
  font-size: 0.95rem;
  line-height: 1.5;
}

.rating-input {
  margin-bottom: 1.5rem;
}

.star-rating {
  display: inline-flex;
  gap: 0.5rem;
  margin-left: 1rem;
}

.star {
  font-size: 2rem;
  color: #ddd;
  cursor: pointer;
  transition: color 0.2s ease;
}

.star:hover, .star.selected {
  color: #ffc107;
}

.feedback-input textarea {
  width: 100%;
  min-height: 120px;
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
  resize: vertical;
  margin-top: 0.5rem;
}

.review-display {
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  margin-top: 1rem;
}

.review-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  color: #ffc107;
  font-size: 1.5rem;
}

.review-feedback {
  color: #333;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.review-date {
  color: #888;
  font-size: 0.9rem;
}

.detail-actions {
  display: flex;
  gap: 1rem;
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid #eee;
}

.btn-back {
  padding: 0.8rem 2rem;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

.btn-back:hover {
  background: #5a6268;
}

/* 错误消息样式 */
.error-message {
  text-align: center;
  padding: 3rem;
  color: #dc3545;
  background: #f8d7da;
  border-radius: 10px;
  font-size: 1.2rem;
  border: 1px solid #f5c6cb;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .consultant-grid {
    grid-template-columns: 1fr;
  }
  
  .time-slots-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
  
  .reservations-tabs {
    flex-wrap: wrap;
  }
  
  .tab {
    flex: 1;
    min-width: 120px;
  }
  
  .detail-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .confirmation-actions, .detail-actions {
    flex-direction: column;
  }
}
`;

// 主入口函数
const setupConsultationSystem = () => {
  console.log('祈洺咨询 - 心理咨询预约系统已初始化');
  
  // 将CSS样式添加到页面
  const styleTag = document.createElement('style');
  styleTag.textContent = ConsultationSystemCSS;
  document.head.appendChild(styleTag);
  
  // 存储到全局变量，便于其他组件访问
  window.ConsultationReservationSystem = new ConsultationReservation();
  window.ConsultationFrontendComponents = ConsultationFrontendComponents;
  
  // 全局函数
  window.selectConsultant = (consultant) => {
    console.log('已选择咨询师:', consultant);
    // 在实际应用中，这里会跳转到时间段选择页面
    const event = new CustomEvent('consultantSelected', { detail: consultant });
    document.dispatchEvent(event);
  };
  
  window.selectTimeSlot = (slot) => {
    console.log('已选择时间段:', slot);
    // 在实际应用中，这里会跳转到确认页面
    const event = new CustomEvent('timeSlotSelected', { detail: slot });
    document.dispatchEvent(event);
  };
  
  window.confirmReservation = (data) => {
    try {
      const system = new ConsultationReservation();
      const user = JSON.parse(localStorage.getItem('currentUser'));
      
      if (!user) {
        throw new Error('请先登录');
      }
      
      const reservation = system.createReservation({
        userId: user.id,
        consultantId: data.consultantId,
        slotId: data.slotId,
        consultationType: data.consultationType,
        duration: data.duration,
        price: data.price,
        paymentMethod: '微信支付'
      });
      
      console.log('预约创建成功:', reservation);
      alert('预约创建成功！请在30分钟内完成支付。');
      
      // 跳转到支付页面
      window.location.href = `/payment/reservation/${reservation.id}`;
      
    } catch (error) {
      console.error('预约失败:', error);
      alert(`预约失败: ${error.message}`);
    }
  };
  
  window.startPayment = (reservationId) => {
    // 在实际应用中，这里会调用支付API
    console.log('开始支付:', reservationId);
    alert('即将跳转到支付页面...');
    // window.location.href = `/payment?type=consultation&id=${reservationId}`;
  };
  
  window.cancelReservation = (reservationId) => {
    const reason = prompt('请输入取消原因:');
    if (reason === null) return;
    
    try {
      const system = new ConsultationReservation();
      const result = system.cancelReservation(reservationId, reason);
      
      console.log('预约取消成功:', result);
      alert(`预约已取消${result.refundAmount > 0 ? `，退款金额：¥${result.refundAmount}` : ''}`);
      
      // 刷新页面
      window.location.reload();
      
    } catch (error) {
      console.error('取消预约失败:', error);
      alert(`取消失败: ${error.message}`);
    }
  };
  
  window.submitConsultationReview = (reservationId) => {
    const rating = document.querySelector('.star.selected')?.dataset.rating || 
                   document.querySelector('.star-rating .selected')?.dataset.rating;
    const feedback = document.getElementById('review-feedback')?.value;
    
    if (!rating) {
      alert('请选择评分');
      return;
    }
    
    if (!feedback || feedback.trim().length < 10) {
      alert('请填写至少10字的评价内容');
      return;
    }
    
    try {
      const system = new ConsultationReservation();
      const review = system.submitConsultationReview(reservationId, parseInt(rating), feedback);
      
      console.log('评价提交成功:', review);
      alert('评价提交成功！感谢您的反馈。');
      
      // 刷新页面
      window.location.reload();
      
    } catch (error) {
      console.error('评价提交失败:', error);
      alert(`提交失败: ${error.message}`);
    }
  };
  
  // 初始化星星评分功能
  setTimeout(() => {
    const stars = document.querySelectorAll('.star');
    stars.forEach(star => {
      star.addEventListener('click', function() {
        const rating = this.dataset.rating || this.textContent;
        
        // 清除所有选中状态
        stars.forEach(s => {
          s.classList.remove('selected');
          s.textContent = '★';
        });
        
        // 设置选中的星星
        for (let i = 0; i < rating; i++) {
          if (stars[i]) {
            stars[i].classList.add('selected');
            stars[i].textContent = '★';
          }
        }
        
        // 如果有半星需求
        if (rating % 1 !== 0) {
          const halfStarIndex = Math.floor(rating);
          if (stars[halfStarIndex]) {
            stars[halfStarIndex].textContent = '½';
          }
        }
      });
    });
  }, 100);
};

// 导出模块
module.exports = {
  ConsultationReservation,
  ConsultationFrontendComponents,
  ConsultationSystemCSS,
  setupConsultationSystem
};

// 立即执行
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', setupConsultationSystem);
}