// 后台视频管理系统
const VideoManager = {
    // 视频数据
    videos: [],
    processingQueue: [],
    
    // 初始化
    init: function() {
        this.loadVideos();
        this.loadStats();
        this.setupEventListeners();
        this.loadCourseOptions();
    },
    
    // 加载视频数据
    loadVideos: function() {
        // 从localStorage加载视频数据
        this.videos = JSON.parse(localStorage.getItem('admin_videos') || '[]');
        this.processingQueue = this.videos.filter(v => v.status === 'processing');
        
        this.renderVideoList();
        this.renderProcessingQueue();
    },
    
    // 加载统计信息
    loadStats: function() {
        const totalVideos = this.videos.length;
        const readyVideos = this.videos.filter(v => v.status === 'ready').length;
        const processingVideos = this.processingQueue.length;
        
        // 计算总存储空间（模拟）
        const totalSize = this.videos.reduce((sum, video) => sum + (video.size || 0), 0);
        const totalStorageGB = (totalSize / (1024 * 1024 * 1024)).toFixed(2);
        
        // 更新UI
        document.getElementById('totalVideos').textContent = totalVideos;
        document.getElementById('readyVideos').textContent = readyVideos;
        document.getElementById('processingVideos').textContent = processingVideos;
        document.getElementById('totalStorage').textContent = totalStorageGB + ' GB';
    },
    
    // 加载课程选项
    loadCourseOptions: function() {
        const courseSelect = document.getElementById('videoCourse');
        if (!courseSelect) return;
        
        const courses = Auth.getCourses();
        courseSelect.innerHTML = '<option value="">选择课程</option>';
        
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.id;
            option.textContent = course.title;
            courseSelect.appendChild(option);
        });
    },
    
    // 渲染视频列表
    renderVideoList: function() {
        const videoList = document.getElementById('videoList');
        if (!videoList) return;
        
        if (this.videos.length === 0) {
            videoList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-video-slash"></i>
                    <h3>暂无视频</h3>
                    <p>上传您的第一个视频开始管理</p>
                </div>
            `;
            return;
        }
        
        videoList.innerHTML = '';
        
        this.videos.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
        
        this.videos.forEach(video => {
            const item = this.createVideoItem(video);
            videoList.appendChild(item);
        });
    },
    
    // 创建视频项
    createVideoItem: function(video) {
        const item = document.createElement('div');
        item.className = 'video-item';
        item.dataset.videoId = video.id;
        
        const statusClass = video.status === 'ready' ? 'status-ready' : 
                           video.status === 'processing' ? 'status-processing' : 
                           'status-error';
        const statusText = video.status === 'ready' ? '就绪' : 
                          video.status === 'processing' ? '处理中' : 
                          '错误';
        
        const sizeMB = video.size ? (video.size / (1024 * 1024)).toFixed(1) + ' MB' : '未知大小';
        const duration = video.duration ? this.formatDuration(video.duration) : '未知时长';
        
        item.innerHTML = `
            <div class="video-thumbnail">
                <i class="fas fa-play-circle"></i>
            </div>
            <div class="video-info">
                <h4>${video.title}</h4>
                <div class="video-meta">
                    <span><i class="fas fa-clock"></i> ${duration}</span>
                    <span><i class="fas fa-hdd"></i> ${sizeMB}</span>
                    <span><i class="fas fa-calendar"></i> ${Utils.formatDate(video.uploadedAt, 'YYYY-MM-DD')}</span>
                </div>
                ${video.description ? `<p class="video-description">${video.description}</p>` : ''}
                ${video.tags ? `<div class="video-tags">${video.tags.split(',').map(tag => `<span class="tag">${tag.trim()}</span>`).join('')}</div>` : ''}
            </div>
            <div class="video-status">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <div class="video-actions">
                <button class="btn btn-sm btn-primary" onclick="VideoManager.editVideo('${video.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="VideoManager.previewVideo('${video.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="VideoManager.deleteVideo('${video.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return item;
    },
    
    // 渲染处理队列
    renderProcessingQueue: function() {
        const queueList = document.getElementById('queueList');
        const queueContainer = document.getElementById('processingQueue');
        
        if (!queueList || !queueContainer) return;
        
        if (this.processingQueue.length === 0) {
            queueContainer.style.display = 'none';
            return;
        }
        
        queueContainer.style.display = 'block';
        queueList.innerHTML = '';
        
        this.processingQueue.forEach(video => {
            const queueItem = document.createElement('div');
            queueItem.className = 'queue-item';
            queueItem.innerHTML = `
                <div class="queue-info">
                    <h5>${video.title}</h5>
                    <p>上传时间: ${Utils.formatDate(video.uploadedAt)}</p>
                </div>
                <div class="queue-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${video.progress || 0}%"></div>
                    </div>
                    <span>${video.progress || 0}%</span>
                </div>
            `;
            queueList.appendChild(queueItem);
        });
    },
    
    // 格式化时长
    formatDuration: function(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        } else {
            return `${minutes}:${secs.toString().padStart(2, '0')}`;
        }
    },
    
    // 显示上传表单
    showUploadForm: function() {
        const modal = document.getElementById('uploadModal');
        if (!modal) return;
        
        // 重置表单
        document.getElementById('uploadForm').reset();
        document.getElementById('videoTitle').focus();
        
        // 显示模态框
        modal.style.display = 'block';
        
        // 设置关闭事件
        this.setupModalClose(modal);
    },
    
    // 设置事件监听器
    setupEventListeners: function() {
        // 文件选择
        const videoFileInput = document.getElementById('videoFile');
        const uploadButton = document.getElementById('uploadButton');
        
        if (videoFileInput && uploadButton) {
            uploadButton.addEventListener('click', () => {
                videoFileInput.click();
            });
            
            videoFileInput.addEventListener('change', (e) => {
                this.handleFileSelect(e.target.files);
            });
        }
        
        // 拖拽上传
        const uploadArea = document.getElementById('uploadArea');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('drag-over');
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.classList.remove('drag-over');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('drag-over');
                
                if (e.dataTransfer.files.length > 0) {
                    this.handleFileSelect(e.dataTransfer.files);
                }
            });
        }
        
        // 上传表单
        const uploadForm = document.getElementById('uploadForm');
        if (uploadForm) {
            uploadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleUpload();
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
    },
    
    // 处理文件选择
    handleFileSelect: function(files) {
        if (files.length === 0) return;
        
        // 显示上传表单
        this.showUploadForm();
        
        // 如果有选中的文件，填充表单
        const file = files[0];
        const title = file.name.replace(/\.[^/.]+$/, ""); // 移除扩展名
        
        document.getElementById('videoTitle').value = title;
        
        // 可以在这里添加文件大小和类型检查
        if (file.size > 2 * 1024 * 1024 * 1024) { // 2GB
            Utils.showMessage('文件大小超过2GB限制', 'warning');
        }
    },
    
    // 处理上传
    handleUpload: function() {
        const title = document.getElementById('videoTitle').value.trim();
        const courseId = document.getElementById('videoCourse').value;
        const chapter = document.getElementById('videoChapter').value;
        const description = document.getElementById('videoDescription').value.trim();
        const tags = document.getElementById('videoTags').value.trim();
        const allowPreview = document.getElementById('allowPreview').checked;
        
        if (!title) {
            Utils.showMessage('请输入视频标题', 'warning');
            return;
        }
        
        // 创建视频对象
        const videoId = 'video_' + Date.now();
        const video = {
            id: videoId,
            title: title,
            courseId: courseId,
            chapter: parseInt(chapter) || 1,
            description: description,
            tags: tags,
            allowPreview: allowPreview,
            status: 'processing',
            progress: 0,
            uploadedAt: new Date().toISOString(),
            size: 0, // 模拟大小
            duration: 0, // 模拟时长
            thumbnail: null,
            url: null
        };
        
        // 添加到视频列表
        this.videos.unshift(video);
        this.processingQueue.push(video);
        
        // 保存到localStorage
        this.saveVideos();
        
        // 关闭模态框
        this.closeModal();
        
        // 显示上传进度
        this.showUploadProgress(videoId);
        
        // 开始模拟处理
        this.simulateVideoProcessing(videoId);
        
        Utils.showMessage('视频已开始上传处理', 'success');
    },
    
    // 显示上传进度
    showUploadProgress: function(videoId) {
        const progressBar = document.getElementById('uploadProgress');
        const progressFill = document.getElementById('progressFill');
        
        if (!progressBar || !progressFill) return;
        
        progressBar.style.display = 'block';
        progressFill.style.width = '0%';
        
        // 模拟上传进度
        let progress = 0;
        const interval = setInterval(() => {
            progress += 5;
            progressFill.style.width = progress + '%';
            
            // 更新视频进度
            const videoIndex = this.videos.findIndex(v => v.id === videoId);
            if (videoIndex !== -1) {
                this.videos[videoIndex].progress = progress;
                this.saveVideos();
                this.renderProcessingQueue();
            }
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    progressBar.style.display = 'none';
                }, 1000);
            }
        }, 200);
    },
    
    // 模拟视频处理
    simulateVideoProcessing: function(videoId) {
        const videoIndex = this.videos.findIndex(v => v.id === videoId);
        if (videoIndex === -1) return;
        
        // 模拟处理时间
        setTimeout(() => {
            this.videos[videoIndex].status = 'ready';
            this.videos[videoIndex].progress = 100;
            this.videos[videoIndex].size = Math.floor(Math.random() * 500) + 100; // 100-600MB
            this.videos[videoIndex].duration = Math.floor(Math.random() * 1800) + 300; // 5-35分钟
            this.videos[videoIndex].url = `video_${videoId}.mp4`;
            this.videos[videoIndex].thumbnail = `thumb_${videoId}.jpg`;
            
            this.saveVideos();
            this.renderVideoList();
            this.loadStats();
            this.renderProcessingQueue();
            
            Utils.showMessage(`视频 "${this.videos[videoIndex].title}" 处理完成`, 'success');
        }, 5000); // 5秒后完成
    },
    
    // 编辑视频
    editVideo: function(videoId) {
        const videoIndex = this.videos.findIndex(v => v.id === videoId);
        if (videoIndex === -1) return;
        
        const video = this.videos[videoIndex];
        
        // 填充表单
        document.getElementById('videoTitle').value = video.title;
        document.getElementById('videoCourse').value = video.courseId || '';
        document.getElementById('videoChapter').value = video.chapter || 1;
        document.getElementById('videoDescription').value = video.description || '';
        document.getElementById('videoTags').value = video.tags || '';
        document.getElementById('allowPreview').checked = video.allowPreview !== false;
        
        // 显示编辑模态框
        const modal = document.getElementById('uploadModal');
        if (modal) {
            modal.style.display = 'block';
            
            // 修改表单提交行为
            const form = document.getElementById('uploadForm');
            const originalSubmit = form.onsubmit;
            
            form.onsubmit = (e) => {
                e.preventDefault();
                this.updateVideo(videoId);
                form.onsubmit = originalSubmit;
                this.closeModal();
            };
            
            this.setupModalClose(modal);
        }
    },
    
    // 更新视频
    updateVideo: function(videoId) {
        const videoIndex = this.videos.findIndex(v => v.id === videoId);
        if (videoIndex === -1) return;
        
        const video = this.videos[videoIndex];
        
        // 更新视频信息
        video.title = document.getElementById('videoTitle').value.trim();
        video.courseId = document.getElementById('videoCourse').value;
        video.chapter = parseInt(document.getElementById('videoChapter').value) || 1;
        video.description = document.getElementById('videoDescription').value.trim();
        video.tags = document.getElementById('videoTags').value.trim();
        video.allowPreview = document.getElementById('allowPreview').checked;
        
        this.saveVideos();
        this.renderVideoList();
        
        Utils.showMessage('视频信息已更新', 'success');
    },
    
    // 预览视频
    previewVideo: function(videoId) {
        const videoIndex = this.videos.findIndex(v => v.id === videoId);
        if (videoIndex === -1) return;
        
        const video = this.videos[videoIndex];
        
        Utils.confirm(`
            <div class="video-preview-modal">
                <h3>${video.title}</h3>
                <div class="video-preview">
                    <div style="background: #000; color: white; padding: 3rem; text-align: center; border-radius: 5px;">
                        <i class="fas fa-play-circle" style="font-size: 4rem;"></i>
                        <p>视频预览</p>
                        <p>时长: ${this.formatDuration(video.duration)}</p>
                    </div>
                </div>
                <div class="video-info-preview">
                    <p><strong>状态：</strong>${video.status === 'ready' ? '就绪' : video.status}</p>
                    <p><strong>大小：</strong>${(video.size / (1024 * 1024)).toFixed(1)} MB</p>
                    <p><strong>上传时间：</strong>${Utils.formatDate(video.uploadedAt)}</p>
                    ${video.description ? `<p><strong>描述：</strong>${video.description}</p>` : ''}
                </div>
            </div>
        `, () => {});
    },
    
    // 删除视频
    deleteVideo: function(videoId) {
        Utils.confirm('确定要删除这个视频吗？删除后无法恢复。', (confirmed) => {
            if (confirmed) {
                const videoIndex = this.videos.findIndex(v => v.id === videoId);
                if (videoIndex !== -1) {
                    const videoTitle = this.videos[videoIndex].title;
                    this.videos.splice(videoIndex, 1);
                    this.saveVideos();
                    this.renderVideoList();
                    this.loadStats();
                    this.renderProcessingQueue();
                    
                    Utils.showMessage(`视频 "${videoTitle}" 已删除`, 'success');
                }
            }
        });
    },
    
    // 保存视频数据
    saveVideos: function() {
        localStorage.setItem('admin_videos', JSON.stringify(this.videos));
    },
    
    // 设置模态框关闭
    setupModalClose: function(modal) {
        const closeButtons = modal.querySelectorAll('.close-modal');
        closeButtons.forEach(btn => {
            btn.onclick = () => {
                this.closeModal();
            };
        });
        
        window.onclick = (event) => {
            if (event.target === modal) {
                this.closeModal();
            }
        };
    },
    
    // 关闭模态框
    closeModal: function() {
        const modal = document.getElementById('uploadModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }
};

// 导出全局变量
window.VideoManager = VideoManager;