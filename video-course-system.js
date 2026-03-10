/**
 * 祈洺咨询 - 完整视频课程系统
 * 包含视频上传、播放、管理、权限控制
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// 创建Express应用
const app = express();
const port = process.env.PORT || 3002;

// 视频上传配置
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads/videos');
    
    // 创建上传目录
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // 生成唯一文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// 文件类型过滤
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime',
    'video/x-msvideo'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型'), false);
  }
};

// 创建上传中间件
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 500, // 500MB
    files: 1
  }
});

// 视频课程数据库模型
class VideoCourseSystem {
  constructor() {
    this.courses = new Map();
    this.videos = new Map();
    this.lessons = new Map();
    this.sections = new Map();
    this.userProgress = new Map();
    
    this.initSampleData();
  }
  
  initSampleData() {
    // 创建示例课程
    const courseId = 'course_video_basic';
    this.courses.set(courseId, {
      id: courseId,
      title: '心理学视频基础课程',
      description: '通过视频学习心理学基础知识',
      price: 29900,
      coverImage: '/images/courses/video-psychology.jpg',
      author: '祈洺咨询',
      duration: '15小时',
      sections: 5,
      lessons: 25,
      level: '初级',
      category: '视频课程',
      tags: ['心理学', '视频', '基础', '入门'],
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublished: true,
      isVideoCourse: true
    });
    
    // 创建课程章节
    const section1Id = 'section_intro';
    this.sections.set(section1Id, {
      id: section1Id,
      courseId: courseId,
      title: '课程介绍',
      description: '心理学入门概述',
      order: 1,
      createdAt: new Date()
    });
    
    // 创建课程视频
    const video1Id = 'video_intro_psychology';
    this.videos.set(video1Id, {
      id: video1Id,
      title: '心理学是什么？',
      description: '心理学的基本概念和定义',
      duration: 1200, // 20分钟，单位秒
      filePath: '/uploads/videos/intro-psychology.mp4',
      thumbnail: '/images/thumbnails/intro-psychology.jpg',
      size: 150 * 1024 * 1024, // 150MB
      format: 'mp4',
      resolution: '1080p',
      bitrate: '2000kbps',
      createdAt: new Date(),
      status: 'ready'
    });
    
    // 创建课程小节
    const lesson1Id = 'lesson_intro';
    this.lessons.set(lesson1Id, {
      id: lesson1Id,
      sectionId: section1Id,
      videoId: video1Id,
      title: '心理学入门第一课',
      description: '了解心理学的基本概念',
      duration: 1200,
      order: 1,
      isFreePreview: true,
      createdAt: new Date()
    });
  }
  
  // 课程管理方法
  createCourse(courseData) {
    const courseId = 'course_' + Date.now();
    const course = {
      id: courseId,
      ...courseData,
      createdAt: new Date(),
      updatedAt: new Date(),
      isVideoCourse: true,
      sections: 0,
      lessons: 0,
      duration: 0
    };
    
    this.courses.set(courseId, course);
    return course;
  }
  
  getCourse(courseId) {
    return this.courses.get(courseId);
  }
  
  updateCourse(courseId, updates) {
    const course = this.courses.get(courseId);
    if (course) {
      Object.assign(course, updates, { updatedAt: new Date() });
      return course;
    }
    return null;
  }
  
  deleteCourse(courseId) {
    return this.courses.delete(courseId);
  }
  
  // 视频管理方法
  addVideo(videoData) {
    const videoId = 'video_' + Date.now();
    const video = {
      id: videoId,
      ...videoData,
      createdAt: new Date(),
      status: 'processing'
    };
    
    this.videos.set(videoId, video);
    return video;
  }
  
  getVideo(videoId) {
    return this.videos.get(videoId);
  }
  
  updateVideoStatus(videoId, status) {
    const video = this.videos.get(videoId);
    if (video) {
      video.status = status;
      video.updatedAt = new Date();
      return video;
    }
    return null;
  }
  
  // 章节和小节管理
  createSection(sectionData) {
    const sectionId = 'section_' + Date.now();
    const section = {
      id: sectionId,
      ...sectionData,
      createdAt: new Date()
    };
    
    this.sections.set(sectionId, section);
    return section;
  }
  
  createLesson(lessonData) {
    const lessonId = 'lesson_' + Date.now();
    const lesson = {
      id: lessonId,
      ...lessonData,
      createdAt: new Date()
    };
    
    this.lessons.set(lessonId, lesson);
    
    // 更新课程统计
    const section = this.sections.get(lesson.sectionId);
    if (section) {
      const course = this.courses.get(section.courseId);
      if (course) {
        course.lessons = (course.lessons || 0) + 1;
        course.duration = (course.duration || 0) + (lesson.duration || 0);
      }
    }
    
    return lesson;
  }
  
  // 用户进度跟踪
  updateUserProgress(userId, courseId, lessonId, progress) {
    const key = `${userId}-${courseId}-${lessonId}`;
    this.userProgress.set(key, {
      userId,
      courseId,
      lessonId,
      ...progress,
      updatedAt: new Date()
    });
    
    return this.userProgress.get(key);
  }
  
  getUserProgress(userId, courseId) {
    const progress = [];
    for (const [key, value] of this.userProgress.entries()) {
      if (value.userId === userId && value.courseId === courseId) {
        progress.push(value);
      }
    }
    return progress;
  }
  
  // 获取课程完整结构
  getCourseStructure(courseId) {
    const course = this.courses.get(courseId);
    if (!course) return null;
    
    const sections = [];
    
    // 获取所有章节
    for (const section of this.sections.values()) {
      if (section.courseId === courseId) {
        const sectionWithLessons = { ...section, lessons: [] };
        
        // 获取章节下的小节
        for (const lesson of this.lessons.values()) {
          if (lesson.sectionId === section.id) {
            const video = this.videos.get(lesson.videoId);
            sectionWithLessons.lessons.push({
              ...lesson,
              video: video || null
            });
          }
        }
        
        sections.push(sectionWithLessons);
      }
    }
    
    return {
      ...course,
      sections: sections.sort((a, b) => a.order - b.order)
    };
  }
}

// 视频处理工具类
class VideoProcessor {
  constructor() {
    this.ffmpeg = require('fluent-ffmpeg');
    this.ffprobe = require('ffprobe');
    this.ffprobeStatic = require('ffprobe-static');
  }
  
  // 获取视频信息
  async getVideoInfo(filePath) {
    return new Promise((resolve, reject) => {
      this.ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) return reject(err);
        
        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        const audioStream = metadata.streams.find(s => s.codec_type === 'audio');
        
        resolve({
          duration: Math.floor(metadata.format.duration),
          size: metadata.format.size,
          format: metadata.format.format_name,
          resolution: videoStream ? `${videoStream.width}x${videoStream.height}` : null,
          bitrate: metadata.format.bit_rate,
          videoCodec: videoStream ? videoStream.codec_name : null,
          audioCodec: audioStream ? audioStream.codec_name : null,
          fps: videoStream ? Math.round(videoStream.r_frame_rate.split('/')[0] / videoStream.r_frame_rate.split('/')[1]) : null
        });
      });
    });
  }
  
  // 生成视频缩略图
  async generateThumbnail(videoPath, outputPath, time = '00:00:01') {
    return new Promise((resolve, reject) => {
      this.ffmpeg(videoPath)
        .screenshots({
          timestamps: [time],
          filename: path.basename(outputPath),
          folder: path.dirname(outputPath),
          size: '320x180'
        })
        .on('end', () => resolve(outputPath))
        .on('error', reject);
    });
  }
  
  // 视频转码
  async transcodeVideo(inputPath, outputPath, options = {}) {
    const defaultOptions = {
      videoCodec: 'libx264',
      audioCodec: 'aac',
      format: 'mp4',
      resolution: '1280x720',
      bitrate: '1500k',
      preset: 'medium'
    };
    
    const finalOptions = { ...defaultOptions, ...options };
    
    return new Promise((resolve, reject) => {
      this.ffmpeg(inputPath)
        .videoCodec(finalOptions.videoCodec)
        .audioCodec(finalOptions.audioCodec)
        .size(finalOptions.resolution)
        .videoBitrate(finalOptions.bitrate)
        .format(finalOptions.format)
        .outputOptions(['-preset', finalOptions.preset])
        .save(outputPath)
        .on('end', () => resolve(outputPath))
        .on('error', reject);
    });
  }
  
  // 生成多码率视频（自适应流）
  async generateAdaptiveStream(videoPath, outputDir) {
    const qualities = [
      { resolution: '1920x1080', bitrate: '5000k', label: '1080p' },
      { resolution: '1280x720', bitrate: '2500k', label: '720p' },
      { resolution: '854x480', bitrate: '1000k', label: '480p' },
      { resolution: '640x360', bitrate: '500k', label: '360p' }
    ];
    
    const manifestPath = path.join(outputDir, 'manifest.mpd');
    const segmentsDir = path.join(outputDir, 'segments');
    
    // 创建目录
    if (!fs.existsSync(segmentsDir)) {
      fs.mkdirSync(segmentsDir, { recursive: true });
    }
    
    const promises = qualities.map(async (quality) => {
      const outputPath = path.join(outputDir, `${quality.label}.mp4`);
      await this.transcodeVideo(videoPath, outputPath, {
        resolution: quality.resolution,
        bitrate: quality.bitrate
      });
      
      return {
        ...quality,
        path: outputPath
      };
    });
    
    const results = await Promise.all(promises);
    
    // 生成DASH manifest
    await this.generateDASHManifest(results, manifestPath);
    
    return {
      manifest: manifestPath,
      qualities: results
    };
  }
  
  // 生成DASH manifest
  async generateDASHManifest(qualities, outputPath) {
    const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<MPD xmlns="urn:mpeg:dash:schema:mpd:2011" mediaPresentationDuration="PT${qualities[0].duration}S" minBufferTime="PT1S" profiles="urn:mpeg:dash:profile:isoff-on-demand:2011" type="static">
  <Period id="1" start="PT0S">
    <AdaptationSet contentType="video" segmentAlignment="true" bitstreamSwitching="true">
      ${qualities.map(q => `
      <Representation id="${q.label}" mimeType="video/mp4" codecs="avc1.640028" width="${q.resolution.split('x')[0]}" height="${q.resolution.split('x')[1]}" bandwidth="${parseInt(q.bitrate) * 1000}">
        <BaseURL>${q.path}</BaseURL>
        <SegmentBase indexRangeExact="true" indexRange="0-999">
          <Initialization range="0-999"/>
        </SegmentBase>
      </Representation>`).join('')}
    </AdaptationSet>
  </Period>
</MPD>`;
    
    fs.writeFileSync(outputPath, manifest);
    return outputPath;
  }
}

// 视频播放器类
class VideoPlayer {
  constructor() {
    this.supportedFormats = ['mp4', 'webm', 'ogg'];
    this.playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];
  }
  
  // 生成播放器HTML
  generatePlayerHTML(videoInfo, options = {}) {
    const defaultOptions = {
      autoplay: false,
      controls: true,
      loop: false,
      muted: false,
      poster: videoInfo.thumbnail,
      preload: 'metadata',
      width: '100%',
      height: 'auto'
    };
    
    const playerOptions = { ...defaultOptions, ...options };
    
    return `
      <div class="video-player-container">
        <video 
          id="video-player-${videoInfo.id}"
          class="video-player"
          ${playerOptions.autoplay ? 'autoplay' : ''}
          ${playerOptions.controls ? 'controls' : ''}
          ${playerOptions.loop ? 'loop' : ''}
          ${playerOptions.muted ? 'muted' : ''}
          poster="${playerOptions.poster}"
          preload="${playerOptions.preload}"
          width="${playerOptions.width}"
          height="${playerOptions.height}"
        >
          <source src="${videoInfo.url}" type="video/mp4">
          <source src="${videoInfo.url.replace('.mp4', '.webm')}" type="video/webm">
          您的浏览器不支持视频播放
        </video>
        
        <div class="player-controls">
          <div class="progress-container">
            <input type="range" class="progress-bar" min="0" max="100" value="0">
            <div class="progress-time">00:00 / ${this.formatTime(videoInfo.duration)}</div>
          </div>
          
          <div class="control-buttons">
            <button class="control-btn play-pause">
              <span class="play-icon">▶️</span>
              <span class="pause-icon">⏸️</span>
            </button>
            
            <button class="control-btn volume">
              <span class="volume-icon">🔊</span>
              <input type="range" class="volume-slider" min="0" max="100" value="100">
            </button>
            
            <select class="playback-rate">
              ${this.playbackRates.map(rate => `
                <option value="${rate}" ${rate === 1 ? 'selected' : ''}>${rate}x</option>
              `).join('')}
            </select>
            
            <button class="control-btn fullscreen">
              <span class="fullscreen-icon">⛶</span>
            </button>
          </div>
          
          <div class="video-info">
            <span class="video-title">${videoInfo.title}</span>
            <span class="video-resolution">${videoInfo.resolution}</span>
            <span class="video-duration">${this.formatTime(videoInfo.duration)}</span>
          </div>
        </div>
      </div>
    `;
  }
  
  // 生成自适应流播放器
  generateAdaptivePlayer(videoInfo, manifestUrl) {
    return `
      <div class="adaptive-video-player">
        <video-js 
          id="adaptive-player-${videoInfo.id}"
          class="vjs-default-skin vjs-big-play-centered"
          controls
          preload="auto"
          data-setup='{
            "techOrder": ["html5", "flash"],
            "sources": [{
              "src": "${manifestUrl}",
              "type": "application/dash+xml"
            }],
            "plugins": {
              "dash": {
                "autoSwitchQuality": true
              }
            }
          }'
        >
        </video-js>
        
        <link href="https://vjs.zencdn.net/7.20.3/video-js.css" rel="stylesheet">
        <script src="https://vjs.zencdn.net/7.20.3/video.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/videojs-contrib-dash@2.11.0/dist/videojs-dash.min.js"></script>
        
        <div class="quality-selector">
          <select class="quality-dropdown">
            <option value="auto">自动</option>
            <option value="1080p">1080p</option>
            <option value="720p">720p</option>
            <option value="480p">480p</option>
            <option value="360p">360p</option>
          </select>
        </div>
      </div>
    `;
  }
  
  // 格式时间
  formatTime(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  }
  
  // 生成播放器JavaScript
  generatePlayerScript(playerId) {
    return `
      <script>
        (function() {
          const video = document.getElementById('${playerId}');
          const playPauseBtn = document.querySelector('.play-pause');
          const progressBar = document.querySelector('.progress-bar');
          const volumeSlider = document.querySelector('.volume-slider');
          const playbackRate = document.querySelector('.playback-rate');
          const fullscreenBtn = document.querySelector('.fullscreen');
          
          // 播放/暂停
          playPauseBtn.addEventListener('click', () => {
            if (video.paused) {
              video.play();
              playPauseBtn.classList.add('playing');
            } else {
              video.pause();
              playPauseBtn.classList.remove('playing');
            }
          });
          
          // 进度条
          video.addEventListener('timeupdate', () => {
            const progress = (video.currentTime / video.duration) * 100;
            progressBar.value = progress;
            
            // 更新时间显示
            const currentTime = formatTime(video.currentTime);
            const duration = formatTime(video.duration);
            document.querySelector('.progress-time').textContent = \`\${currentTime} / \${duration}\`;
          });
          
          progressBar.addEventListener('input', (e) => {
            const time = (e.target.value / 100) * video.duration;
            video.currentTime = time;
          });
          
          // 音量控制
          volumeSlider.addEventListener('input', (e) => {
            video.volume = e.target.value / 100;
          });
          
          // 播放速度
          playbackRate.addEventListener('change', (e) => {
            video.playbackRate = parseFloat(e.target.value);
          });
          
          // 全屏
          fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
              video.requestFullscreen();
            } else {
              document.exitFullscreen();
            }
          });
          
          function formatTime(seconds) {
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            return \`\${mins.toString().padStart(2, '0')}:\${secs.toString().padStart(2, '0')}\`;
          }
        })();
      </script>
    `;
  }
}

// 初始化系统
const videoSystem = new VideoCourseSystem();
const videoProcessor = new VideoProcessor();
const videoPlayer = new VideoPlayer();

// API路由

// 1. 上传视频
app.post('/api/videos/upload', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '请选择视频文件'
      });
    }
    
    const { title, description } = req.body;
    
    // 获取视频信息
    const videoInfo = await videoProcessor.getVideoInfo(req.file.path);
    
    // 生成缩略图
    const thumbnailPath = path.join(
      path.dirname(req.file.path),
      `${path.basename(req.file.filename, path.extname(req.file.filename))}.jpg`
    );
    
    await videoProcessor.generateThumbnail(req.file.path, thumbnailPath);
    
    // 保存视频信息
    const videoData = {
      title: title || path.basename(req.file.originalname, path.extname(req.file.originalname)),
      description: description || '',
      duration: videoInfo.duration,
      filePath: `/uploads/videos/${req.file.filename}`,
      thumbnail: `/uploads/videos/${path.basename(thumbnailPath)}`,
      size: videoInfo.size,
      format: videoInfo.format,
      resolution: videoInfo.resolution,
      bitrate: videoInfo.bitrate,
      status: 'processing'
    };
    
    const video = videoSystem.addVideo(videoData);
    
    // 异步处理视频转码
    setTimeout(async () => {
      try {
        // 生成自适应流
        const outputDir = path.join(__dirname, 'uploads/adaptive', video.id);
        const adaptiveResult = await videoProcessor.generateAdaptiveStream(req.file.path, outputDir);
        
        // 更新视频状态
        videoSystem.updateVideoStatus(video.id, 'ready');
        console.log(`视频处理完成: ${video.id}`);
      } catch (error) {
        console.error('视频处理失败:', error);
        videoSystem.updateVideoStatus(video.id, 'failed');
      }
    }, 100);
    
    res.json({
      success: true,
      data: {
        videoId: video.id,
        title: video.title,
        duration: video.duration,
        size: video.size,
        status: video.status
      },
      message: '视频上传成功，正在处理中...'
    });
    
  } catch (error) {
    console.error('视频上传失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 2. 创建视频课程
app.post('/api/courses/video', (req, res) => {
  try {
    const courseData = req.body;
    
    // 验证必要字段
    if (!courseData.title || !courseData.description) {
      return res.status(400).json({
        success: false,
        error: '缺少必要字段：title, description'
      });
    }
    
    const course = videoSystem.createCourse(courseData);
    
    res.json({
      success: true,
      data: course
    });
    
  } catch (error) {
    console.error('创建课程失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 3. 获取视频播放地址
app.get('/api/videos/:videoId/play', (req, res) => {
  try {
    const videoId = req.params.videoId;
    const video = videoSystem.getVideo(videoId);
    
    if (!video) {
      return res.status(404).json({
        success: false,
        error: '视频不存在'
      });
    }
    
    // 检查权限（这里简化，实际需要验证用户是否购买）
    const { userId, courseId } = req.query;
    
    // 生成播放器HTML
    const playerHTML = videoPlayer.generatePlayerHTML({
      id: video.id,
      title: video.title,
      duration: video.duration,
      resolution: video.resolution,
      thumbnail: video.thumbnail,
      url: video.filePath
    });
    
    res.json({
      success: true,
      data: {
        video: video,
        playerHTML: playerHTML,
        playerScript: videoPlayer.generatePlayerScript(`video-player-${video.id}`)
      }
    });
    
  } catch (error) {
    console.error('获取视频播放地址失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 4. 获取课程结构
app.get('/api/courses/:courseId/structure', (req, res) => {
  try {
    const courseId = req.params.courseId;
    const structure = videoSystem.getCourseStructure(courseId);
    
    if (!structure) {
      return res.status(404).json({
        success: false,
        error: '课程不存在'
      });
    }
    
    res.json({
      success: true,
      data: structure
    });
    
  } catch (error) {
    console.error('获取课程结构失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 5. 更新用户学习进度
app.post('/api/progress/update', (req, res) => {
  try {
    const { userId, courseId, lessonId, currentTime, duration, completed } = req.body;
    
    if (!userId || !courseId || !lessonId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }
    
    const progress = videoSystem.updateUserProgress(userId, courseId, lessonId, {
      currentTime: currentTime || 0,
      duration: duration || 0,
      completed: completed || false,
      progress: currentTime && duration ? Math.round((currentTime / duration) * 100) : 0
    });
    
    res.json({
      success: true,
      data: progress
    });
    
  } catch (error) {
    console.error('更新学习进度失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 6. 获取用户进度
app.get('/api/users/:userId/progress/:courseId', (req, res) => {
  try {
    const { userId, courseId } = req.params;
    const progress = videoSystem.getUserProgress(userId, courseId);
    
    res.json({
      success: true,
      data: progress
    });
    
  } catch (error) {
    console.error('获取用户进度失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 7. 视频文件服务
app.get('/uploads/videos/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads/videos', filename);
  
  // 检查文件是否存在
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      error: '视频文件不存在'
    });
  }
  
  // 设置正确的Content-Type
  const ext = path.extname(filename).toLowerCase();
  const contentType = {
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.ogg': 'video/ogg',
    '.mov': 'video/quicktime',
    '.avi': 'video/x-msvideo'
  }[ext] || 'application/octet-stream';
  
  res.setHeader('Content-Type', contentType);
  
  // 支持Range请求（视频流）
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;
  
  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize,
      'Content-Type': contentType
    });
    
    const fileStream = fs.createReadStream(filePath, { start, end });
    fileStream.pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': contentType
    });
    
    fs.createReadStream(filePath).pipe(res);
  }
});

// 健康检查
app.get('/api/videos/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      videos: videoSystem.videos.size,
      courses: videoSystem.courses.size,
      lessons: videoSystem.lessons.size,
      service: 'qiming-video-course-system'
    }
  });
});

// 启动服务器
if (require.main === module) {
  app.listen(port, () => {
    console.log(`视频课程系统运行在 http://localhost:${port}`);
    console.log('可用接口:');
    console.log('  POST /api/videos/upload - 上传视频文件');
    console.log('  POST /api/courses/video - 创建视频课程');
    console.log('  GET  /api/videos/:videoId/play - 获取视频播放器');
    console.log('  GET  /api/courses/:courseId/structure - 获取课程结构');
    console.log('  POST /api/progress/update - 更新学习进度');
    console.log('  GET  /api/users/:userId/progress/:courseId - 获取用户进度');
    console.log('  GET  /uploads/videos/:filename - 视频文件服务');
  });
}

module.exports = {
  app,
  videoSystem,
  videoProcessor,
  videoPlayer
};