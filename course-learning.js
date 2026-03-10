// 课程学习系统
const CourseLearning = {
    // 当前状态
    currentCourse: null,
    currentChapter: null,
    currentTime: 0,
    totalTime: 1500, // 25分钟，秒为单位
    isPlaying: false,
    progressInterval: null,
    
    // 初始化
    init: function() {
        // 检查登录状态
        if (!Auth.isLoggedIn()) {
            window.location.href = 'login.html';
            return;
        }
        
        // 获取课程ID
        const courseId = Utils.getUrlParam('id');
        if (!courseId) {
            Utils.showMessage('课程ID不存在', 'danger');
            window.location.href = 'courses.html';
            return;
        }
        
        // 加载课程
        this.loadCourse(courseId);
        this.setupEventListeners();
        this.updateLearningProgress();
    },
    
    // 加载课程
    loadCourse: function(courseId) {
        const course = Auth.getCourse(courseId);
        const user = Auth.getCurrentUser();
        
        if (!course) {
            Utils.showMessage('课程不存在', 'danger');
            window.location.href = 'courses.html';
            return;
        }
        
        // 检查是否已购买
        if (!Auth.hasPurchased(user.id, courseId)) {
            Utils.showMessage('请先购买此课程', 'warning');
            window.location.href = `courses.html#course-${courseId}`;
            return;
        }
        
        this.currentCourse = course;
        
        // 更新课程信息
        this.updateCourseInfo();
        this.loadChapters();
        this.loadCourseDescription();
        this.loadNotes();
        this.loadQA();
        
        // 更新最后学习时间
        this.updateLastWatched();
    },
    
    // 更新课程信息
    updateCourseInfo: function() {
        const infoDiv = document.getElementById('courseInfo');
        if (!infoDiv) return;
        
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        const purchase = purchases.find(p => p.courseId === this.currentCourse.id);
        const progress = purchase ? (purchase.progress || 0) : 0;
        
        infoDiv.innerHTML = `
            <div class="course-header">
                <h1>${this.currentCourse.title}</h1>
                <div class="course-meta">
                    <span class="progress-badge">
                        <i class="fas fa-chart-line"></i> 学习进度: ${progress}%
                    </span>
                    <span class="time-estimate">
                        <i class="fas fa-clock"></i> 预计学习时间: ${this.currentCourse.chapters ? this.currentCourse.chapters.length * 25 : 60}分钟
                    </span>
                </div>
                ${progress >= 100 ? '<span class="completion-badge"><i class="fas fa-check"></i> 已完成</span>' : ''}
            </div>
        `;
    },
    
    // 加载章节
    loadChapters: function() {
        const chapterList = document.getElementById('chapterList');
        if (!chapterList || !this.currentCourse.chapters) return;
        
        chapterList.innerHTML = '';
        
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        const purchase = purchases.find(p => p.courseId === this.currentCourse.id);
        const chapterProgress = purchase ? (purchase.chapterProgress || {}) : {};
        
        this.currentCourse.chapters.forEach((chapter, index) => {
            const isCompleted = chapterProgress[chapter.id] === true;
            const item = document.createElement('div');
            item.className = 'chapter-item' + (index === 0 ? ' active' : '');
            item.dataset.chapterId = chapter.id;
            
            if (index === 0) {
                this.currentChapter = chapter;
            }
            
            item.innerHTML = `
                <div class="chapter-title">
                    ${chapter.title}
                    ${isCompleted ? '<span class="completion-badge"><i class="fas fa-check"></i> 已完成</span>' : ''}
                </div>
                <div class="chapter-meta">
                    <span>第${index + 1}章</span>
                    <span>${chapter.duration || '15:00'}</span>
                </div>
            `;
            
            item.addEventListener('click', () => {
                this.selectChapter(chapter, index);
            });
            
            chapterList.appendChild(item);
        });
        
        // 更新进度显示
        this.updateProgressDisplay(purchase);
    },
    
    // 选择章节
    selectChapter: function(chapter, index) {
        this.currentChapter = chapter;
        
        // 更新UI
        const items = document.querySelectorAll('.chapter-item');
        items.forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });
        
        // 更新视频信息
        this.updateVideoInfo();
        
        // 开始播放
        this.playVideo();
    },
    
    // 更新视频信息
    updateVideoInfo: function() {
        const placeholder = document.getElementById('videoPlaceholder');
        if (placeholder) {
            placeholder.innerHTML = `
                <i class="fas fa-play-circle"></i>
                <p>${this.currentChapter ? this.currentChapter.title : '准备播放'}</p>
                <p class="video-duration">时长: ${this.currentChapter ? this.currentChapter.duration || '15:00' : '15:00'}</p>
            `;
        }
    },
    
    // 播放视频
    playVideo: function() {
        if (this.isPlaying) return;
        
        this.isPlaying = true;
        document.getElementById('playBtn').querySelector('i').className = 'fas fa-pause';
        
        // 模拟播放进度
        this.currentTime = 0;
        this.progressInterval = setInterval(() => {
            if (this.currentTime >= this.totalTime) {
                this.completeChapter();
                return;
            }
            
            this.currentTime += 1;
            this.updateProgressBar();
            this.updateTimeDisplay();
            
            // 每10秒更新一次学习进度
            if (this.currentTime % 10 === 0) {
                this.updateLearningProgress();
            }
        }, 1000); // 1秒 = 1秒模拟时间
    },
    
    // 暂停视频
    pauseVideo: function() {
        if (!this.isPlaying) return;
        
        this.isPlaying = false;
        clearInterval(this.progressInterval);
        document.getElementById('playBtn').querySelector('i').className = 'fas fa-play';
    },
    
    // 更新进度条
    updateProgressBar: function() {
        const progress = (this.currentTime / this.totalTime) * 100;
        const progressFill = document.getElementById('progressFill');
        if (progressFill) {
            progressFill.style.width = Math.min(progress, 100) + '%';
        }
    },
    
    // 更新时间显示
    updateTimeDisplay: function() {
        const formatTime = (seconds) => {
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        };
        
        const currentTimeEl = document.getElementById('currentTime');
        const totalTimeEl = document.getElementById('totalTime');
        
        if (currentTimeEl) currentTimeEl.textContent = formatTime(this.currentTime);
        if (totalTimeEl) totalTimeEl.textContent = formatTime(this.totalTime);
    },
    
    // 完成章节
    completeChapter: function() {
        this.pauseVideo();
        
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        const purchaseIndex = purchases.findIndex(p => p.courseId === this.currentCourse.id);
        
        if (purchaseIndex !== -1) {
            // 更新章节完成状态
            if (!purchases[purchaseIndex].chapterProgress) {
                purchases[purchaseIndex].chapterProgress = {};
            }
            purchases[purchaseIndex].chapterProgress[this.currentChapter.id] = true;
            
            // 计算总进度
            const totalChapters = this.currentCourse.chapters.length;
            const completedChapters = Object.keys(purchases[purchaseIndex].chapterProgress).length;
            purchases[purchaseIndex].progress = Math.round((completedChapters / totalChapters) * 100);
            
            // 更新最后学习时间
            purchases[purchaseIndex].lastWatched = new Date().toISOString();
            
            // 保存
            localStorage.setItem(Auth.STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
            
            // 更新UI
            this.updateCourseInfo();
            this.loadChapters();
            
            if (purchases[purchaseIndex].progress === 100) {
                Utils.showMessage('恭喜！您已完成本课程所有章节！', 'success');
            } else {
                Utils.showMessage('章节学习完成！', 'success');
            }
        }
    },
    
    // 更新学习进度显示
    updateProgressDisplay: function(purchase) {
        const progressEl = document.getElementById('courseProgress');
        if (progressEl && purchase) {
            progressEl.textContent = `进度: ${purchase.progress || 0}%`;
        }
    },
    
    // 更新学习进度
    updateLearningProgress: function() {
        const user = Auth.getCurrentUser();
        const purchases = Auth.getUserPurchases(user.id);
        const purchaseIndex = purchases.findIndex(p => p.courseId === this.currentCourse.id);
        
        if (purchaseIndex !== -1) {
            // 更新最后学习时间
            purchases[purchaseIndex].lastWatched = new Date().toISOString();
            localStorage.setItem(Auth.STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
        }
    },
    
    // 更新最后学习时间
    updateLastWatched: function() {
        this.updateLearningProgress();
    },
    
    // 加载课程介绍
    loadCourseDescription: function() {
        const descriptionDiv = document.getElementById('courseDescription');
        if (!descriptionDiv) return;
        
        descriptionDiv.innerHTML = `
            <h3>课程简介</h3>
            <p>${this.currentCourse.description}</p>
            
            <h3>学习目标</h3>
            <ul>
                <li>掌握${this.currentCourse.title.split(' ')[0]}的核心概念</li>
                <li>学会实际应用技巧</li>
                <li>提升个人心理素质</li>
                <li>建立健康的生活习惯</li>
            </ul>
            
            <h3>适合人群</h3>
            <ul>
                <li>希望提升心理健康的个人</li>
                <li>面临压力和挑战的职场人士</li>
                <li>希望改善人际关系的人群</li>
                <li>对心理学感兴趣的学习者</li>
            </ul>
            
            <h3>课程特色</h3>
            <div class="course-features">
                <div class="feature-item">
                    <i class="fas fa-video"></i>
                    <span>高清视频讲解</span>
                </div>
                <div class="feature-item">
                    <i class="fas fa-file-pdf"></i>
                    <span>配套学习资料</span>
                </div>
                <div class="feature-item">
                    <i class="fas fa-comments"></i>
                    <span>在线答疑支持</span>
                </div>
                <div class="feature-item">
                    <i class="fas fa-certificate"></i>
                    <span>完成证书</span>
                </div>
            </div>
        `;
    },
    
    // 加载笔记
    loadNotes: function() {
        const noteList = document.getElementById('noteList');
        if (!noteList) return;
        
        // 获取该课程的笔记（模拟数据）
        const notes = JSON.parse(localStorage.getItem('course_notes') || '{}')[this.currentCourse.id] || [];
        
        if (notes.length === 0) {
            noteList.innerHTML = '<p class="empty-state">暂无笔记，开始记录吧！</p>';
            return;
        }
        
        noteList.innerHTML = notes.map((note, index) => `
            <div class="note-item">
                <p>${note.content}</p>
                <div class="note-time">${Utils.formatDate(note.createdAt)}</div>
            </div>
        `).join('');
    },
    
    // 加载问答
    loadQA: function() {
        const qaList = document.getElementById('qaList');
        if (!qaList) return;
        
        // 获取该课程的问答（模拟数据）
        const qa = [
            {
                question: '这个课程适合完全没基础的人学习吗？',
                answer: '是的，本课程从基础开始讲解，适合所有学习者。',
                author: '张老师',
                time: '2026-01-15 10:30'
            },
            {
                question: '学习完成后会有证书吗？',
                answer: '完成所有章节学习并通过测试后，会颁发电子证书。',
                author: '李助教',
                time: '2026-01-14 14:20'
            }
        ];
        
        qaList.innerHTML = qa.map(item => `
            <div class="qa-item">
                <div class="question">
                    <strong>Q: ${item.question}</strong>
                    <span class="qa-time">${item.time}</span>
                </div>
                <div class="answer">
                    <strong>A: </strong>${item.answer}
                    <span class="qa-author">- ${item.author}</span>
                </div>
            </div>
        `).join('');
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 播放/暂停按钮
        const playBtn = document.getElementById('playBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (this.isPlaying) {
                    this.pauseVideo();
                } else {
                    this.playVideo();
                }
            });
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                this.pauseVideo();
            });
        }
        
        // 全屏按钮
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                const videoPlayer = document.querySelector('.video-player');
                if (videoPlayer.requestFullscreen) {
                    videoPlayer.requestFullscreen();
                }
            });
        }
        
        // 内容标签页
        const contentTabs = document.querySelectorAll('.content-tab');
        const tabContents = document.querySelectorAll('.tab-content');
        
        contentTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab + 'Tab';
                
                // 更新标签
                contentTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                // 更新内容
                tabContents.forEach(c => c.classList.remove('active'));
                document.getElementById(tabId).classList.add('active');
            });
        });
        
        // 笔记表单
        const noteForm = document.getElementById('noteForm');
        if (noteForm) {
            noteForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveNote();
            });
        }
        
        // 问答表单
        const questionForm = document.getElementById('questionForm');
        if (questionForm) {
            questionForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitQuestion();
            });
        }
        
        // 下载按钮
        const downloadBtns = document.querySelectorAll('.download-btn');
        downloadBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                Utils.showMessage('资料下载功能需要后端支持', 'info');
            });
        });
        
        // 移动端导航
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }
    },
    
    // 保存笔记
    saveNote: function() {
        const noteContent = document.getElementById('noteContent').value.trim();
        if (!noteContent) {
            Utils.showMessage('请输入笔记内容', 'warning');
            return;
        }
        
        // 获取现有笔记
        const allNotes = JSON.parse(localStorage.getItem('course_notes') || '{}');
        if (!allNotes[this.currentCourse.id]) {
            allNotes[this.currentCourse.id] = [];
        }
        
        // 添加新笔记
        allNotes[this.currentCourse.id].unshift({
            content: noteContent,
            createdAt: new Date().toISOString()
        });
        
        // 保存
        localStorage.setItem('course_notes', JSON.stringify(allNotes));
        
        // 清空输入框
        document.getElementById('noteContent').value = '';
        
        // 重新加载笔记
        this.loadNotes();
        
        Utils.showMessage('笔记保存成功');
    },
    
    // 提交问题
    submitQuestion: function() {
        const questionContent = document.getElementById('questionContent').value.trim();
        if (!questionContent) {
            Utils.showMessage('请输入问题内容', 'warning');
            return;
        }
        
        Utils.showMessage('问题已提交，老师会在24小时内回复', 'success');
        document.getElementById('questionContent').value = '';
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    CourseLearning.init();
});

// 导出全局变量
window.CourseLearning = CourseLearning;