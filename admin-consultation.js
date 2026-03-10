/**
 * 后台预约管理模块
 */
class ConsultationManager {
    constructor() {
        this.appointments = [];
        this.filteredAppointments = [];
        this.consultants = [
            { id: 1, name: '张老师', specialty: '职业规划', price: 500 },
            { id: 2, name: '李老师', specialty: '心理咨询', price: 600 },
            { id: 3, name: '王老师', specialty: '学业辅导', price: 450 },
            { id: 4, name: '赵老师', specialty: '家庭关系', price: 550 }
        ];
        this.currentDate = new Date();
        this.currentMonth = this.currentDate.getMonth();
        this.currentYear = this.currentDate.getFullYear();
    }

    /**
     * 初始化预约管理
     */
    init() {
        this.loadAppointments();
        this.loadConsultants();
        this.renderCalendar();
        this.updateStats();
    }

    /**
     * 加载预约数据
     */
    loadAppointments() {
        try {
            const savedAppointments = localStorage.getItem('qiming_consultation_appointments');
            if (savedAppointments) {
                this.appointments = JSON.parse(savedAppointments);
                this.filteredAppointments = [...this.appointments];
            } else {
                // 生成示例数据
                this.generateSampleData();
            }
            this.renderAppointmentList();
        } catch (error) {
            console.error('加载预约数据失败:', error);
            this.appointments = [];
            this.filteredAppointments = [];
        }
    }

    /**
     * 生成示例数据用于演示
     */
    generateSampleData() {
        const sampleUsers = [
            { id: 1, name: '张三', phone: '13800138001', email: 'zhangsan@example.com' },
            { id: 2, name: '李四', phone: '13800138002', email: 'lisi@example.com' },
            { id: 3, name: '王五', phone: '13800138003', email: 'wangwu@example.com' },
            { id: 4, name: '赵六', phone: '13800138004', email: 'zhaoliu@example.com' }
        ];

        const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        
        for (let i = 1; i <= 20; i++) {
            const user = sampleUsers[Math.floor(Math.random() * sampleUsers.length)];
            const consultant = this.consultants[Math.floor(Math.random() * this.consultants.length)];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            // 随机生成过去30天内的日期
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            
            // 随机生成时间（9:00-18:00）
            const hour = 9 + Math.floor(Math.random() * 9);
            const minute = [0, 30][Math.floor(Math.random() * 2)];
            
            const appointment = {
                id: i,
                userId: user.id,
                userName: user.name,
                userPhone: user.phone,
                userEmail: user.email,
                consultantId: consultant.id,
                consultantName: consultant.name,
                consultantSpecialty: consultant.specialty,
                appointmentDate: this.formatDate(date),
                appointmentTime: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
                duration: 60, // 分钟
                status: status,
                price: consultant.price,
                notes: '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            this.appointments.push(appointment);
        }
        
        this.saveAppointments();
        this.filteredAppointments = [...this.appointments];
    }

    /**
     * 保存预约数据到localStorage
     */
    saveAppointments() {
        localStorage.setItem('qiming_consultation_appointments', JSON.stringify(this.appointments));
    }

    /**
     * 加载咨询师列表到筛选器
     */
    loadConsultants() {
        const consultantSelect = document.getElementById('filterConsultant');
        if (!consultantSelect) return;

        consultantSelect.innerHTML = '<option value="">全部咨询师</option>';
        this.consultants.forEach(consultant => {
            const option = document.createElement('option');
            option.value = consultant.id;
            option.textContent = `${consultant.name} (${consultant.specialty})`;
            consultantSelect.appendChild(option);
        });
    }

    /**
     * 渲染预约列表
     */
    renderAppointmentList() {
        const listContainer = document.getElementById('appointmentList');
        if (!listContainer) return;

        if (this.filteredAppointments.length === 0) {
            listContainer.innerHTML = `
                <div class="appointment-row" style="text-align: center; padding: 3rem;">
                    <i class="fas fa-calendar-times" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
                    <p>暂无预约记录</p>
                </div>
            `;
            return;
        }

        listContainer.innerHTML = '';
        this.filteredAppointments.forEach(appointment => {
            const row = this.createAppointmentRow(appointment);
            listContainer.appendChild(row);
        });
    }

    /**
     * 创建预约行HTML
     */
    createAppointmentRow(appointment) {
        const row = document.createElement('div');
        row.className = 'appointment-row';
        row.dataset.id = appointment.id;
        
        const statusClass = `status-${appointment.status}`;
        const statusText = this.getStatusText(appointment.status);
        
        row.innerHTML = `
            <div>
                <strong>${appointment.userName}</strong><br>
                <small>${appointment.userPhone}</small>
            </div>
            <div>
                ${appointment.consultantName}<br>
                <small>${appointment.consultantSpecialty}</small>
            </div>
            <div>
                ${appointment.appointmentDate}<br>
                <small>${appointment.appointmentTime}</small>
            </div>
            <div>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div>
                <strong>¥${appointment.price}</strong>
            </div>
            <div class="action-buttons">
                <button class="btn btn-sm btn-primary" onclick="ConsultationManager.viewDetails(${appointment.id})">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="ConsultationManager.confirmAppointment(${appointment.id})" ${appointment.status !== 'pending' ? 'disabled' : ''}>
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn btn-sm btn-warning" onclick="ConsultationManager.cancelAppointment(${appointment.id})" ${appointment.status === 'cancelled' || appointment.status === 'completed' ? 'disabled' : ''}>
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        return row;
    }

    /**
     * 查看预约详情
     */
    static viewDetails(appointmentId) {
        const manager = new ConsultationManager();
        manager.loadAppointments();
        const appointment = manager.appointments.find(a => a.id === appointmentId);
        
        if (!appointment) {
            Utils.showMessage('未找到该预约', 'error');
            return;
        }

        // 查找已有的详情面板
        let detailsPanel = document.querySelector(`.appointment-details[data-id="${appointmentId}"]`);
        
        if (detailsPanel) {
            // 如果已存在，切换显示状态
            detailsPanel.classList.toggle('active');
            return;
        }

        // 创建新的详情面板
        detailsPanel = document.createElement('div');
        detailsPanel.className = 'appointment-details active';
        detailsPanel.dataset.id = appointmentId;
        
        detailsPanel.innerHTML = `
            <div class="detail-grid">
                <div class="detail-section">
                    <h4><i class="fas fa-user"></i> 用户信息</h4>
                    <p><strong>姓名：</strong>${appointment.userName}</p>
                    <p><strong>电话：</strong>${appointment.userPhone}</p>
                    <p><strong>邮箱：</strong>${appointment.userEmail}</p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-user-tie"></i> 咨询师信息</h4>
                    <p><strong>咨询师：</strong>${appointment.consultantName}</p>
                    <p><strong>专业领域：</strong>${appointment.consultantSpecialty}</p>
                    <p><strong>咨询费用：</strong>¥${appointment.price}</p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-calendar-alt"></i> 预约时间</h4>
                    <p><strong>日期：</strong>${appointment.appointmentDate}</p>
                    <p><strong>时间：</strong>${appointment.appointmentTime}</p>
                    <p><strong>时长：</strong>${appointment.duration}分钟</p>
                </div>
                
                <div class="detail-section">
                    <h4><i class="fas fa-info-circle"></i> 状态信息</h4>
                    <p><strong>状态：</strong><span class="status-badge status-${appointment.status}">${manager.getStatusText(appointment.status)}</span></p>
                    <p><strong>创建时间：</strong>${new Date(appointment.createdAt).toLocaleString()}</p>
                    <p><strong>更新时间：</strong>${new Date(appointment.updatedAt).toLocaleString()}</p>
                </div>
                
                <div class="detail-section" style="grid-column: span 2;">
                    <h4><i class="fas fa-sticky-note"></i> 备注</h4>
                    <textarea id="notes_${appointmentId}" class="form-control" rows="3" placeholder="添加备注...">${appointment.notes || ''}</textarea>
                    <button class="btn btn-sm btn-primary mt-2" onclick="ConsultationManager.saveNotes(${appointmentId})">
                        <i class="fas fa-save"></i> 保存备注
                    </button>
                </div>
            </div>
        `;

        // 插入到对应行后面
        const row = document.querySelector(`.appointment-row[data-id="${appointmentId}"]`);
        if (row) {
            row.parentNode.insertBefore(detailsPanel, row.nextSibling);
        }
    }

    /**
     * 确认预约
     */
    static confirmAppointment(appointmentId) {
        const manager = new ConsultationManager();
        manager.loadAppointments();
        
        const index = manager.appointments.findIndex(a => a.id === appointmentId);
        if (index === -1) {
            Utils.showMessage('未找到该预约', 'error');
            return;
        }
        
        manager.appointments[index].status = 'confirmed';
        manager.appointments[index].updatedAt = new Date().toISOString();
        manager.saveAppointments();
        
        Utils.showMessage('预约已确认', 'success');
        manager.renderAppointmentList();
        manager.updateStats();
        manager.renderCalendar();
    }

    /**
     * 取消预约
     */
    static cancelAppointment(appointmentId) {
        if (!confirm('确定要取消此预约吗？')) {
            return;
        }
        
        const manager = new ConsultationManager();
        manager.loadAppointments();
        
        const index = manager.appointments.findIndex(a => a.id === appointmentId);
        if (index === -1) {
            Utils.showMessage('未找到该预约', 'error');
            return;
        }
        
        manager.appointments[index].status = 'cancelled';
        manager.appointments[index].updatedAt = new Date().toISOString();
        manager.saveAppointments();
        
        Utils.showMessage('预约已取消', 'success');
        manager.renderAppointmentList();
        manager.updateStats();
        manager.renderCalendar();
    }

    /**
     * 保存备注
     */
    static saveNotes(appointmentId) {
        const manager = new ConsultationManager();
        manager.loadAppointments();
        
        const index = manager.appointments.findIndex(a => a.id === appointmentId);
        if (index === -1) {
            Utils.showMessage('未找到该预约', 'error');
            return;
        }
        
        const notesTextarea = document.getElementById(`notes_${appointmentId}`);
        if (notesTextarea) {
            manager.appointments[index].notes = notesTextarea.value;
            manager.appointments[index].updatedAt = new Date().toISOString();
            manager.saveAppointments();
            Utils.showMessage('备注已保存', 'success');
        }
    }

    /**
     * 筛选预约
     */
    filterAppointments() {
        const statusFilter = document.getElementById('filterStatus').value;
        const consultantFilter = document.getElementById('filterConsultant').value;
        const dateFrom = document.getElementById('filterDateFrom').value;
        const dateTo = document.getElementById('filterDateTo').value;
        
        this.filteredAppointments = this.appointments.filter(appointment => {
            // 状态筛选
            if (statusFilter && appointment.status !== statusFilter) {
                return false;
            }
            
            // 咨询师筛选
            if (consultantFilter && appointment.consultantId.toString() !== consultantFilter) {
                return false;
            }
            
            // 日期范围筛选
            if (dateFrom && appointment.appointmentDate < dateFrom) {
                return false;
            }
            
            if (dateTo && appointment.appointmentDate > dateTo) {
                return false;
            }
            
            return true;
        });
        
        this.renderAppointmentList();
    }

    /**
     * 重置筛选
     */
    resetFilters() {
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterConsultant').value = '';
        document.getElementById('filterDateFrom').value = '';
        document.getElementById('filterDateTo').value = '';
        
        this.filteredAppointments = [...this.appointments];
        this.renderAppointmentList();
    }

    /**
     * 渲染日历
     */
    renderCalendar() {
        const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', 
                          '七月', '八月', '九月', '十月', '十一月', '十二月'];
        
        // 更新月份标题
        document.getElementById('currentMonth').textContent = 
            `${this.currentYear}年 ${monthNames[this.currentMonth]}`;
        
        // 计算该月第一天和最后一天
        const firstDay = new Date(this.currentYear, this.currentMonth, 1);
        const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
        const firstDayOfWeek = firstDay.getDay(); // 0 = 周日, 1 = 周一, ...
        const daysInMonth = lastDay.getDate();
        
        const calendarGrid = document.getElementById('calendarGrid');
        calendarGrid.innerHTML = '';
        
        // 添加空白格子（用于对齐第一天）
        for (let i = 0; i < firstDayOfWeek; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-date';
            calendarGrid.appendChild(emptyCell);
        }
        
        // 添加日期格子
        for (let day = 1; day <= daysInMonth; day++) {
            const dateCell = document.createElement('div');
            dateCell.className = 'calendar-date';
            
            const currentDate = `${this.currentYear}-${(this.currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            const dayAppointments = this.getAppointmentsByDate(currentDate);
            
            if (dayAppointments.length > 0) {
                dateCell.classList.add('has-appointments');
            }
            
            dateCell.innerHTML = `
                <div class="date-number">${day}</div>
                <div class="calendar-appointments">
                    ${dayAppointments.map(app => `
                        <div class="calendar-appointment" 
                             onclick="ConsultationManager.viewDetails(${app.id})"
                             title="${app.userName} - ${app.appointmentTime}">
                            ${app.appointmentTime}
                        </div>
                    `).join('')}
                </div>
            `;
            
            calendarGrid.appendChild(dateCell);
        }
    }

    /**
     * 获取指定日期的预约
     */
    getAppointmentsByDate(date) {
        return this.appointments.filter(app => 
            app.appointmentDate === date && 
            app.status !== 'cancelled'
        ).slice(0, 3); // 最多显示3个
    }

    /**
     * 上一个月
     */
    prevMonth() {
        this.currentMonth--;
        if (this.currentMonth < 0) {
            this.currentMonth = 11;
            this.currentYear--;
        }
        this.renderCalendar();
    }

    /**
     * 下一个月
     */
    nextMonth() {
        this.currentMonth++;
        if (this.currentMonth > 11) {
            this.currentMonth = 0;
            this.currentYear++;
        }
        this.renderCalendar();
    }

    /**
     * 更新统计信息
     */
    updateStats() {
        const today = this.formatDate(new Date());
        
        const total = this.appointments.length;
        const pending = this.appointments.filter(a => a.status === 'pending').length;
        const todayCount = this.appointments.filter(a => a.appointmentDate === today && a.status !== 'cancelled').length;
        const totalRevenue = this.appointments
            .filter(a => a.status === 'completed')
            .reduce((sum, a) => sum + a.price, 0);
        
        document.getElementById('totalAppointments').textContent = total;
        document.getElementById('pendingAppointments').textContent = pending;
        document.getElementById('todayAppointments').textContent = todayCount;
        document.getElementById('totalRevenue').textContent = `¥${totalRevenue}`;
    }

    /**
     * 导出数据
     */
    static exportData() {
        const manager = new ConsultationManager();
        manager.loadAppointments();
        
        const dataStr = JSON.stringify(manager.appointments, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `qiming_consultations_${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        Utils.showMessage('数据导出成功', 'success');
    }

    /**
     * 格式化日期为 YYYY-MM-DD
     */
    formatDate(date) {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * 获取状态文本
     */
    getStatusText(status) {
        const statusMap = {
            'pending': '待确认',
            'confirmed': '已确认',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        return statusMap[status] || status;
    }
}