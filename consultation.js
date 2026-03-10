// 咨询服务系统
const Consultation = {
    // 当前状态
    currentStep: 1,
    selectedConsultant: null,
    selectedDate: null,
    selectedTime: null,
    bookingData: {},
    
    // 咨询师数据
    consultants: [
        {
            id: 'consultant_001',
            name: '张明华',
            title: '资深心理咨询师',
            experience: '12年',
            specialties: ['焦虑情绪', '压力管理', '职场心理', '人际关系'],
            description: '国家二级心理咨询师，擅长认知行为疗法，帮助数百人走出心理困境。',
            avatarColor: '#667eea',
            price: 499,
            rating: 4.9,
            sessions: 328,
            available: true
        },
        {
            id: 'consultant_002',
            name: '李静',
            title: '家庭治疗师',
            experience: '8年',
            specialties: ['家庭关系', '亲子教育', '婚姻咨询', '情感修复'],
            description: '专注于家庭系统治疗，帮助家庭重建和谐关系。',
            avatarColor: '#764ba2',
            price: 599,
            rating: 4.8,
            sessions: 215,
            available: true
        },
        {
            id: 'consultant_003',
            name: '王建国',
            title: '职业心理咨询师',
            experience: '10年',
            specialties: ['职业规划', '职场压力', '领导力发展', '团队建设'],
            description: '前企业HR总监，擅长职业发展和职场心理辅导。',
            avatarColor: '#f093fb',
            price: 549,
            rating: 4.7,
            sessions: 189,
            available: true
        }
    ],
    
    // 预约数据
    appointments: [],
    
    // 初始化
    init: function() {
        this.loadConsultants();
        this.loadAppointments();
        this.setupEventListeners();
        
        // 检查登录状态，显示我的预约
        if (Auth.isLoggedIn()) {
            this.showMyAppointments();
        }
    },
    
    // 加载咨询师
    loadConsultants: function() {
        const consultantList = document.getElementById('consultantList');
        if (!consultantList) return;
        
        consultantList.innerHTML = '';
        
        this.consultants.forEach(consultant => {
            const card = this.createConsultantCard(consultant);
            consultantList.appendChild(card);
        });
    },
    
    // 创建咨询师卡片
    createConsultantCard: function(consultant) {
        const card = document.createElement('div');
        card.className = 'consultant-card';
        card.dataset.consultantId = consultant.id;
        
        card.innerHTML = `
            <div class="consultant-header">
                <div class="consultant-avatar" style="background: ${consultant.avatarColor}">
                    <i class="fas fa-user-md"></i>
                </div>
                <h3>${consultant.name}</h3>
                <p>${consultant.title}</p>
            </div>
            
            <div class="consultant-info">
                <p class="consultant-description">${consultant.description}</p>
                
                <div class="consultant-specialties">
                    ${consultant.specialties.map(specialty => `
                        <span class="specialty-tag">${specialty}</span>
                    `).join('')}
                </div>
                
                <div class="consultant-stats">
                    <div class="stat-item">
                        <div class="number">${consultant.experience}</div>
                        <div>从业经验</div>
                    </div>
                    <div class="stat-item">
                        <div class="number">${consultant.rating}</div>
                        <div>评分</div>
                    </div>
                    <div class="stat-item">
                        <div class="number">${consultant.sessions}</div>
                        <div>咨询次数</div>
                    </div>
                </div>
                
                <div class="price-display">
                    <div class="price-amount">¥${consultant.price}</div>
                    <p>50分钟/次</p>
                </div>
                
                <button class="btn btn-primary" onclick="Consultation.selectConsultant('${consultant.id}')" ${!consultant.available ? 'disabled' : ''}>
                    ${consultant.available ? '预约咨询' : '暂不可约'}
                </button>
            </div>
        `;
        
        return card;
    },
    
    // 加载预约
    loadAppointments: function() {
        // 从localStorage加载预约数据
        this.appointments = JSON.parse(localStorage.getItem('consultation_appointments') || '[]');
        this.syncWithAdminAppointments();
    },
    
    // 与后台预约数据同步
    syncWithAdminAppointments: function() {
        try {
            // 检查后台预约数据
            const adminAppointments = localStorage.getItem('qiming_consultation_appointments');
            if (!adminAppointments) return;
            
            const adminData = JSON.parse(adminAppointments);
            
            // 合并数据（避免重复）
            const existingIds = new Set(this.appointments.map(a => a.id));
            
            adminData.forEach(adminApp => {
                if (!existingIds.has(adminApp.id)) {
                    // 如果后台有数据前台没有，添加进来
                    this.appointments.push(adminApp);
                }
            });
            
            // 保存合并后的数据
            localStorage.setItem('consultation_appointments', JSON.stringify(this.appointments));
        } catch (error) {
            console.error('同步预约数据失败:', error);
        }
    },
    
    // 显示我的预约
    showMyAppointments: function() {
        const myAppointments = document.getElementById('myAppointments');
        if (!myAppointments) return;
        
        const user = Auth.getCurrentUser();
        if (!user) return;
        
        const userAppointments = this.appointments.filter(app => app.userId === user.id);
        
        if (userAppointments.length === 0) {
            myAppointments.style.display = 'none';
            return;
        }
        
        myAppointments.style.display = 'block';
        this.renderAppointmentList(userAppointments);
    },
    
    // 渲染预约列表
    renderAppointmentList: function(appointments) {
        const appointmentList = document.getElementById('appointmentList');
        if (!appointmentList) return;
        
        appointmentList.innerHTML = '';
        
        appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        appointments.forEach(appointment => {
            const item = this.createAppointmentItem(appointment);
            appointmentList.appendChild(item);
        });
    },
    
    // 创建预约项
    createAppointmentItem: function(appointment) {
        const consultant = this.consultants.find(c => c.id === appointment.consultantId);
        if (!consultant) return null;
        
        const statusMap = {
            'pending': { text: '待确认', class: 'status-pending' },
            'confirmed': { text: '已确认', class: 'status-confirmed' },
            'completed': { text: '已完成', class: 'status-completed' },
            'cancelled': { text: '已取消', class: 'status-cancelled' }
        };
        
        const status = statusMap[appointment.status] || { text: appointment.status, class: 'status-pending' };
        
        const item = document.createElement('div');
        item.className = 'appointment-item';
        
        item.innerHTML = `
            <div class="appointment-info">
                <h4>${consultant.name} - ${consultant.title}</h4>
                <p>${Utils.formatDate(appointment.appointmentTime, 'YYYY-MM-DD HH:mm')}</p>
                <p>时长: ${appointment.duration}分钟</p>
                <p>价格: ¥${appointment.amount}</p>
            </div>
            <div class="appointment-status">
                <span class="appointment-status ${status.class}">${status.text}</span>
            </div>
            <div class="appointment-actions">
                ${appointment.status === 'pending' ? `
                    <button class="btn btn-sm btn-danger" onclick="Consultation.cancelAppointment('${appointment.id}')">取消</button>
                ` : ''}
                ${appointment.status === 'confirmed' ? `
                    <button class="btn btn-sm btn-primary" onclick="Consultation.joinConsultation('${appointment.id}')">进入咨询</button>
                ` : ''}
            </div>
        `;
        
        return item;
    },
    
    // 显示预约表单
    showBookingForm: function() {
        // 检查登录状态
        if (!Auth.isLoggedIn()) {
            Utils.confirm('请先登录才能预约咨询', (confirmed) => {
                if (confirmed) {
                    window.location.href = 'login.html?redirect=consultation.html';
                }
            });
            return;
        }
        
        this.resetBooking();
        this.showModal();
        this.loadConsultantSelection();
        this.updateStep(1);
    },
    
    // 显示模态框
    showModal: function() {
        const modal = document.getElementById('bookingModal');
        if (!modal) return;
        
        modal.style.display = 'block';
        this.setupModalClose(modal);
    },
    
    // 关闭模态框
    closeModal: function() {
        const modal = document.getElementById('bookingModal');
        if (modal) {
            modal.style.display = 'none';
        }
    },
    
    // 设置模态框关闭
    setupModalClose: function(modal) {
        const closeButtons = modal.querySelectorAll('.close-modal');
        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModal();
            });
        });
        
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                this.closeModal();
            }
        });
    },
    
    // 重置预约
    resetBooking: function() {
        this.currentStep = 1;
        this.selectedConsultant = null;
        this.selectedDate = null;
        this.selectedTime = null;
        this.bookingData = {};
        
        // 重置UI
        this.updateStep(1);
    },
    
    // 更新步骤
    updateStep: function(step) {
        this.currentStep = step;
        
        // 更新步骤指示器
        const stepIndicators = document.querySelectorAll('.step-indicator');
        stepIndicators.forEach(indicator => {
            const stepNum = parseInt(indicator.dataset.step);
            indicator.classList.toggle('active', stepNum === step);
        });
        
        // 更新步骤内容
        const stepContents = document.querySelectorAll('.step-content');
        stepContents.forEach(content => {
            const stepNum = parseInt(content.dataset.step);
            content.classList.toggle('active', stepNum === step);
        });
        
        // 更新导航按钮
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        
        if (prevBtn) {
            prevBtn.style.display = step > 1 ? 'block' : 'none';
        }
        
        if (nextBtn && submitBtn) {
            if (step < 4) {
                nextBtn.style.display = 'block';
                submitBtn.style.display = 'none';
            } else {
                nextBtn.style.display = 'none';
                submitBtn.style.display = 'block';
            }
        }
    },
    
    // 加载咨询师选择
    loadConsultantSelection: function() {
        const selectionDiv = document.getElementById('consultantSelection');
        if (!selectionDiv) return;
        
        selectionDiv.innerHTML = '';
        
        this.consultants.forEach(consultant => {
            const option = document.createElement('div');
            option.className = 'consultant-option';
            option.dataset.consultantId = consultant.id;
            option.innerHTML = `
                <div class="consultant-option-header">
                    <div class="consultant-avatar" style="background: ${consultant.avatarColor}; width: 60px; height: 60px;">
                        <i class="fas fa-user-md"></i>
                    </div>
                    <div class="consultant-option-info">
                        <h4>${consultant.name}</h4>
                        <p>${consultant.title} · ${consultant.experience}经验</p>
                    </div>
                    <div class="consultant-price">
                        <div class="price-amount">¥${consultant.price}</div>
                        <p>50分钟/次</p>
                    </div>
                </div>
                <div class="consultant-option-details">
                    <p>${consultant.description}</p>
                    <div class="specialties">
                        ${consultant.specialties.map(s => `<span class="specialty-tag">${s}</span>`).join('')}
                    </div>
                </div>
            `;
            
            option.addEventListener('click', () => {
                this.selectConsultant(consultant.id);
            });
            
            selectionDiv.appendChild(option);
        });
    },
    
    // 选择咨询师
    selectConsultant: function(consultantId) {
        const consultant = this.consultants.find(c => c.id === consultantId);
        if (!consultant) return;
        
        this.selectedConsultant = consultant;
        this.bookingData.consultant = consultant;
        
        // 更新UI
        const options = document.querySelectorAll('.consultant-option');
        options.forEach(option => {
            option.classList.toggle('selected', option.dataset.consultantId === consultantId);
        });
        
        // 自动进入下一步
        setTimeout(() => {
            this.nextStep();
        }, 500);
    },
    
    // 下一步
    nextStep: function() {
        if (this.currentStep < 4) {
            this.updateStep(this.currentStep + 1);
            
            // 加载相应步骤的内容
            switch (this.currentStep) {
                case 2:
                    this.loadCalendar();
                    break;
                case 3:
                    this.loadForm();
                    break;
                case 4:
                    this.loadSummary();
                    break;
            }
        }
    },
    
    // 上一步
    prevStep: function() {
        if (this.currentStep > 1) {
            this.updateStep(this.currentStep - 1);
        }
    },
    
    // 加载日历
    loadCalendar: function() {
        const container = document.getElementById('calendarContainer');
        if (!container) return;
        
        const today = new Date();
        const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
        
        let calendarHTML = `
            <div class="calendar-header">
                <button class="btn btn-sm btn-secondary" onclick="Consultation.prevMonth()">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <h3>${today.getFullYear()}年${today.getMonth() + 1}月</h3>
                <button class="btn btn-sm btn-secondary" onclick="Consultation.nextMonth()">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
            
            <div class="calendar-grid">
                <div class="calendar-day">日</div>
                <div class="calendar-day">一</div>
                <div class="calendar-day">二</div>
                <div class="calendar-day">三</div>
                <div class="calendar-day">四</div>
                <div class="calendar-day">五</div>
                <div class="calendar-day">六</div>
            </div>
            
            <div class="calendar-grid" id="calendarDates">
        `;
        
        // 计算第一天是星期几
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
        
        // 填充空白
        for (let i = 0; i < firstDay; i++) {
            calendarHTML += '<div class="calendar-date disabled"></div>';
        }
        
        // 填充日期
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(today.getFullYear(), today.getMonth(), day);
            const isToday = day === today.getDate();
            const isSelected = this.selectedDate && this.selectedDate.getDate() === day;
            const isPast = date < today;
            
            calendarHTML += `
                <div class="calendar-date ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isPast ? 'disabled' : ''}" 
                     data-date="${date.toISOString()}" ${isPast ? '' : 'onclick="Consultation.selectDate(this)"'}>
                    ${day}
                </div>
            `;
        }
        
        calendarHTML += '</div>';
        container.innerHTML = calendarHTML;
    },
    
    // 选择日期
    selectDate: function(element) {
        const dateStr = element.dataset.date;
        this.selectedDate = new Date(dateStr);
        
        // 更新UI
        const dates = document.querySelectorAll('.calendar-date');
        dates.forEach(date => {
            date.classList.remove('selected');
        });
        element.classList.add('selected');
        
        // 加载时间选择
        this.loadTimeSlots();
    },
    
    // 加载时间选择
    loadTimeSlots: function() {
        // 显示时间选择区域
        const container = document.getElementById('calendarContainer');
        if (!container) return;
        
        const timeSlotsHTML = `
            <h3>选择时间</h3>
            <div class="time-slots" id="timeSlots">
                <div class="time-slot" data-time="09:00">09:00</div>
                <div class="time-slot" data-time="10:00">10:00</div>
                <div class="time-slot" data-time="11:00">11:00</div>
                <div class="time-slot" data-time="14:00">14:00</div>
                <div class="time-slot" data-time="15:00">15:00</div>
                <div class="time-slot" data-time="16:00">16:00</div>
                <div class="time-slot" data-time="17:00">17:00</div>
                <div class="time-slot" data-time="19:00">19:00</div>
            </div>
        `;
        
        // 检查是否已存在时间选择区域
        let timeSlotsDiv = container.querySelector('#timeSlots');
        if (!timeSlotsDiv) {
            timeSlotsDiv = document.createElement('div');
            timeSlotsDiv.className = 'time-selection';
            timeSlotsDiv.innerHTML = timeSlotsHTML;
            container.appendChild(timeSlotsDiv);
        }
        
        // 设置时间选择事件
        const slots = timeSlotsDiv.querySelectorAll('.time-slot');
        slots.forEach(slot => {
            slot.addEventListener('click', () => {
                this.selectTime(slot);
            });
        });
    },
    
    // 选择时间
    selectTime: function(element) {
        this.selectedTime = element.dataset.time;
        
        // 更新UI
        const slots = document.querySelectorAll('.time-slot');
        slots.forEach(slot => {
            slot.classList.remove('selected');
        });
        element.classList.add('selected');
        
        // 自动进入下一步
        setTimeout(() => {
            this.nextStep();
        }, 500);
    },
    
    // 加载表单
    loadForm: function() {
        // 表单已经在HTML中，这里只需要填充用户信息
        const user = Auth.getCurrentUser();
        if (user) {
            const fullName = document.getElementById('fullName');
            const email = document.getElementById('email');
            
            if (fullName && user.fullName) {
                fullName.value = user.fullName;
            }
            
            if (email && user.email) {
                email.value = user.email;
            }
        }
    },
    
    // 加载摘要
    loadSummary: function() {
        const summaryDiv = document.getElementById('bookingSummary');
        if (!summaryDiv || !this.selectedConsultant || !this.selectedDate || !this.selectedTime) return;
        
        const duration = document.getElementById('consultDuration').value;
        const durationText = {
            '50': '50分钟',
            '90': '90分钟',
            '120': '120分钟'
        }[duration] || '50分钟';
        
        const amount = {
            '50': this.selectedConsultant.price,
            '90': Math.round(this.selectedConsultant.price * 1.6),
            '120': Math.round(this.selectedConsultant.price * 2.0)
        }[duration] || this.selectedConsultant.price;
        
        this.bookingData.duration = parseInt(duration);
        this.bookingData.amount = amount;
        this.bookingData.appointmentTime = new Date(
            this.selectedDate.getFullYear(),
            this.selectedDate.getMonth(),
            this.selectedDate.getDate(),
            parseInt(this.selectedTime.split(':')[0]),
            parseInt(this.selectedTime.split(':')[1])
        ).toISOString();
        
        summaryDiv.innerHTML = `
            <div class="summary-item">
                <strong>咨询师：</strong>${this.selectedConsultant.name}
            </div>
            <div class="summary-item">
                <strong>咨询时间：</strong>${Utils.formatDate(this.bookingData.appointmentTime, 'YYYY-MM-DD HH:mm')}
            </div>
            <div class="summary-item">
                <strong>咨询时长：</strong>${durationText}
            </div>
            <div class="summary-item">
                <strong>咨询费用：</strong>¥${amount}
            </div>
            <div class="summary-item">
                <strong>咨询类型：</strong>${document.getElementById('consultType').options[document.getElementById('consultType').selectedIndex].text}
            </div>
            <div class="summary-item">
                <strong>咨询主题：</strong>${document.getElementById('consultTopic').value || '未填写'}
            </div>
        `;
    },
    
    // 提交预约
    submitBooking: function() {
        const user = Auth.getCurrentUser();
        if (!user) {
            Utils.showMessage('请先登录', 'warning');
            return;
        }
        
        // 收集表单数据
        const formData = {
            fullName: document.getElementById('fullName').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            email: document.getElementById('email').value.trim(),
            consultType: document.getElementById('consultType').value,
            consultTopic: document.getElementById('consultTopic').value.trim()
        };
        
        // 验证表单
        if (!formData.fullName || !formData.phone || !formData.email) {
            Utils.showMessage('请填写完整的个人信息', 'warning');
            return;
        }
        
        if (!Utils.isValidPhone(formData.phone)) {
            Utils.showMessage('手机号格式不正确', 'warning');
            return;
        }
        
        if (!Utils.isValidEmail(formData.email)) {
            Utils.showMessage('邮箱格式不正确', 'warning');
            return;
        }
        
        // 创建预约
        const appointmentId = 'appointment_' + Date.now();
        const appointment = {
            id: appointmentId,
            userId: user.id,
            consultantId: this.selectedConsultant.id,
            consultantName: this.selectedConsultant.name,
            appointmentTime: this.bookingData.appointmentTime,
            duration: this.bookingData.duration,
            amount: this.bookingData.amount,
            status: 'pending',
            formData: formData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        // 保存预约
        this.appointments.push(appointment);
        localStorage.setItem('consultation_appointments', JSON.stringify(this.appointments));
        
        // 同步到后台管理数据
        this.syncAppointmentToAdmin(appointment);
        
        // 显示成功消息
        Utils.showMessage('预约提交成功！咨询师确认后您会收到通知。', 'success');
        
        // 关闭模态框
        this.closeModal();
        
        // 更新我的预约列表
        this.showMyAppointments();
    },
    
    // 取消预约
    cancelAppointment: function(appointmentId) {
        Utils.confirm('确定要取消这个预约吗？', (confirmed) => {
            if (confirmed) {
                const appointmentIndex = this.appointments.findIndex(app => app.id === appointmentId);
                if (appointmentIndex !== -1) {
                    this.appointments[appointmentIndex].status = 'cancelled';
                    this.appointments[appointmentIndex].updatedAt = new Date().toISOString();
                    
                    localStorage.setItem('consultation_appointments', JSON.stringify(this.appointments));
                    
                    Utils.showMessage('预约已取消', 'success');
                    
                    // 更新预约列表
                    const user = Auth.getCurrentUser();
                    if (user) {
                        const userAppointments = this.appointments.filter(app => app.userId === user.id);
                        this.renderAppointmentList(userAppointments);
                    }
                }
            }
        });
    },
    
    // 进入咨询
    joinConsultation: function(appointmentId) {
        Utils.showMessage('视频咨询功能需要WebRTC支持', 'info');
        // 这里可以实现WebRTC视频通话功能
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 导航按钮
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        const submitBtn = document.getElementById('submitBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                this.prevStep();
            });
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.nextStep();
            });
        }
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                this.submitBooking();
            });
        }
        
        // 移动端导航
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
    }
};

    // 同步预约数据到后台管理
    syncAppointmentToAdmin: function(appointment) {
        try {
            // 获取后台预约数据
            let adminAppointments = localStorage.getItem('qiming_consultation_appointments');
            let adminData = adminAppointments ? JSON.parse(adminAppointments) : [];
            
            // 转换格式以适应后台管理
            const adminAppointment = {
                id: adminData.length + 1,
                userId: appointment.userId,
                userName: appointment.formData.fullName,
                userPhone: appointment.formData.phone,
                userEmail: appointment.formData.email,
                consultantId: 1, // 默认第一个咨询师
                consultantName: appointment.consultantName,
                consultantSpecialty: '心理咨询',
                appointmentDate: Utils.formatDate(appointment.appointmentTime, 'YYYY-MM-DD'),
                appointmentTime: Utils.formatDate(appointment.appointmentTime, 'HH:mm'),
                duration: appointment.duration,
                status: appointment.status,
                price: appointment.amount,
                notes: appointment.formData.consultTopic,
                createdAt: appointment.createdAt,
                updatedAt: appointment.updatedAt
            };
            
            // 添加到后台数据
            adminData.push(adminAppointment);
            localStorage.setItem('qiming_consultation_appointments', JSON.stringify(adminData));
        } catch (error) {
            console.error('同步到后台管理失败:', error);
        }
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    Consultation.init();
});

// 导出全局变量
window.Consultation = Consultation;