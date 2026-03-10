/**
 * 祈洺咨询 - 视频课程前端界面
 * 包含视频播放器、课程管理、学习进度等
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

// 视频播放器组件
const VideoPlayerComponent = ({ video, courseId, lessonId }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  const userId = localStorage.getItem('userId');
  
  // 初始化视频
  useEffect(() => {
    if (videoRef.current) {
      const videoElement = videoRef.current;
      
      // 事件监听
      videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
      videoElement.addEventListener('timeupdate', handleTimeUpdate);
      videoElement.addEventListener('play', handlePlay);
      videoElement.addEventListener('pause', handlePause);
      videoElement.addEventListener('ended', handleEnded);
      videoElement.addEventListener('volumechange', handleVolumeChange);
      videoElement.addEventListener('enterpictureinpicture', handleEnterPictureInPicture);
      videoElement.addEventListener('leavepictureinpicture', handleLeavePictureInPicture);
      
      // 设置初始属性
      videoElement.volume = volume;
      videoElement.playbackRate = playbackRate;
      
      // 加载视频
      videoElement.load();
      
      return () => {
        videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
        videoElement.removeEventListener('timeupdate', handleTimeUpdate);
        videoElement.removeEventListener('play', handlePlay);
        videoElement.removeEventListener('pause', handlePause);
        videoElement.removeEventListener('ended', handleEnded);
        videoElement.removeEventListener('volumechange', handleVolumeChange);
        videoElement.removeEventListener('enterpictureinpicture', handleEnterPictureInPicture);
        videoElement.removeEventListener('leavepictureinpicture', handleLeavePictureInPicture);
      };
    }
  }, [video?.url]);
  
  // 更新学习进度
  useEffect(() => {
    const saveProgress = async () => {
      if (userId && courseId && lessonId && duration > 0) {
        try {
          await fetch('/api/progress/update', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
              userId,
              courseId,
              lessonId,
              currentTime,
              duration,
              completed: currentTime >= duration * 0.95, // 95%视为完成
              progress: Math.round((currentTime / duration) * 100)
            })
          });
        } catch (error) {
          console.error('保存学习进度失败:', error);
        }
      }
    };
    
    // 每30秒或进度变化超过5%时保存
    const progressThreshold = 5;
    const lastProgress = Math.round((currentTime / duration) * 100);
    
    if (Math.abs(lastProgress - progress) >= progressThreshold) {
      saveProgress();
      setProgress(lastProgress);
    }
    
    const interval = setInterval(saveProgress, 30000); // 30秒保存一次
    
    return () => clearInterval(interval);
  }, [currentTime, duration, userId, courseId, lessonId, progress]);
  
  // 事件处理函数
  const handleLoadedMetadata = () => {
    const videoElement = videoRef.current;
    setDuration(videoElement.duration);
    setIsLoading(false);
    
    // 恢复上次的播放进度
    const savedProgress = localStorage.getItem(`video_progress_${lessonId}`);
    if (savedProgress) {
      const time = parseFloat(savedProgress);
      if (time < videoElement.duration) {
        videoElement.currentTime = time;
        setCurrentTime(time);
      }
    }
  };
  
  const handleTimeUpdate = () => {
    const videoElement = videoRef.current;
    setCurrentTime(videoElement.currentTime);
    
    // 保存播放进度
    localStorage.setItem(`video_progress_${lessonId}`, videoElement.currentTime);
  };
  
  const handlePlay = () => {
    setIsPlaying(true);
  };
  
  const handlePause = () => {
    setIsPlaying(false);
  };
  
  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(duration);
    
    // 标记为已完成
    if (userId && courseId && lessonId) {
      fetch('/api/progress/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId,
          courseId,
          lessonId,
          currentTime: duration,
          duration,
          completed: true,
          progress: 100
        })
      });
    }
  };
  
  const handleVolumeChange = () => {
    const videoElement = videoRef.current;
    setVolume(videoElement.volume);
  };
  
  const handleEnterPictureInPicture = () => {
    setIsFullscreen(true);
  };
  
  const handleLeavePictureInPicture = () => {
    setIsFullscreen(false);
  };
  
  // 控制函数
  const togglePlay = () => {
    const videoElement = videoRef.current;
    if (isPlaying) {
      videoElement.pause();
    } else {
      videoElement.play();
    }
  };
  
  const seekTo = (time) => {
    const videoElement = videoRef.current;
    videoElement.currentTime = time;
    setCurrentTime(time);
  };
  
  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget;
    const clickPosition = e.clientX - progressBar.getBoundingClientRect().left;
    const progressBarWidth = progressBar.clientWidth;
    const time = (clickPosition / progressBarWidth) * duration;
    seekTo(time);
  };
  
  const handleVolumeChangeManual = (e) => {
    const newVolume = parseFloat(e.target.value);
    const videoElement = videoRef.current;
    videoElement.volume = newVolume;
    setVolume(newVolume);
  };
  
  const handlePlaybackRateChange = (e) => {
    const newRate = parseFloat(e.target.value);
    const videoElement = videoRef.current;
    videoElement.playbackRate = newRate;
    setPlaybackRate(newRate);
  };
  
  const toggleFullscreen = () => {
    const videoElement = videoRef.current;
    
    if (!document.fullscreenElement) {
      videoElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };
  
  const togglePictureInPicture = async () => {
    const videoElement = videoRef.current;
    
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoElement.requestPictureInPicture();
      }
    } catch (error) {
      console.error('画中画模式切换失败:', error);
    }
  };
  
  const formatTime = (seconds) => {
    if (isNaN(seconds)) return '00:00';
    
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  };
  
  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];
  
  if (!video) {
    return (
      <div className="video-player-empty">
        <div className="empty-message">
          <i className="icon-video"></i>
          <h3>暂无视频内容</h3>
          <p>请选择要学习的课程视频</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`video-player-container ${isFullscreen ? 'fullscreen' : ''}`}>
      {isLoading && (
        <div className="video-loading">
          <div className="loading-spinner"></div>
          <p>视频加载中...</p>
        </div>
      )}
      
      <div 
        className="video-wrapper"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        <video
          ref={videoRef}
          className="video-element"
          poster={video.thumbnail}
          preload="metadata"
          onClick={togglePlay}
        >
          <source src={video.url} type="video/mp4" />
          <source src={video.url.replace('.mp4', '.webm')} type="video/webm" />
          您的浏览器不支持视频播放
        </video>
        
        {showControls && (
          <div className="video-controls">
            {/* 进度条 */}
            <div className="progress-container" onClick={handleProgressClick}>
              <div 
                className="progress-bar" 
                style={{ width: `${(currentTime / duration) * 100}%` }}
              ></div>
              <div 
                className="progress-thumb" 
                style={{ left: `${(currentTime / duration) * 100}%` }}
              ></div>
            </div>
            
            {/* 控制按钮 */}
            <div className="control-buttons">
              <div className="left-controls">
                <button 
                  className="control-btn play-pause" 
                  onClick={togglePlay}
                  title={isPlaying ? '暂停' : '播放'}
                >
                  {isPlaying ? (
                    <i className="icon-pause">⏸️</i>
                  ) : (
                    <i className="icon-play">▶️</i>
                  )}
                </button>
                
                <div className="time-display">
                  <span className="current-time">{formatTime(currentTime)}</span>
                  <span className="time-separator">/</span>
                  <span className="duration">{formatTime(duration)}</span>
                </div>
              </div>
              
              <div className="center-controls">
                <button 
                  className="control-btn" 
                  onClick={() => seekTo(Math.max(0, currentTime - 10))}
                  title="后退10秒"
                >
                  <i className="icon-rewind">⏪</i>
                </button>
                
                <button 
                  className="control-btn" 
                  onClick={() => seekTo(Math.min(duration, currentTime + 10))}
                  title="快进10秒"
                >
                  <i className="icon-forward">⏩</i>
                </button>
              </div>
              
              <div className="right-controls">
                <div className="volume-control">
                  <button 
                    className="control-btn volume-btn"
                    onClick={() => {
                      const newVolume = volume > 0 ? 0 : 1;
                      handleVolumeChangeManual({ target: { value: newVolume } });
                    }}
                    title={volume > 0 ? '静音' : '取消静音'}
                  >
                    {volume > 0 ? (
                      <i className="icon-volume">🔊</i>
                    ) : (
                      <i className="icon-volume-mute">🔇</i>
                    )}
                  </button>
                  
                  <input
                    type="range"
                    className="volume-slider"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChangeManual}
                  />
                </div>
                
                <div className="playback-rate">
                  <select 
                    value={playbackRate} 
                    onChange={handlePlaybackRateChange}
                    className="playback-rate-select"
                  >
                    {playbackRates.map(rate => (
                      <option key={rate} value={rate}>
                        {rate}x
                      </option>
                    ))}
                  </select>
                </div>
                
                <button 
                  className="control-btn" 
                  onClick={togglePictureInPicture}
                  title="画中画"
                >
                  <i className="icon-pip">📺</i>
                </button>
                
                <button 
                  className="control-btn" 
                  onClick={toggleFullscreen}
                  title={isFullscreen ? '退出全屏' : '全屏'}
                >
                  {isFullscreen ? (
                    <i className="icon-exit-fullscreen">⛶</i>
                  ) : (
                    <i className="icon-fullscreen">⛶</i>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* 视频信息 */}
      <div className="video-info">
        <h2 className="video-title">{video.title}</h2>
        <div className="video-meta">
          <span className="meta-item">
            <i className="icon-duration">⏱️</i>
            {formatTime(duration)}
          </span>
          <span className="meta-item">
            <i className="icon-resolution">📺</i>
            {video.resolution || '高清'}
          </span>
          <span className="meta-item">
            <i className="icon-size">💾</i>
            {formatFileSize(video.size)}
          </span>
        </div>
        
        <div className="video-description">
          <p>{video.description}</p>
        </div>
      </div>
    </div>
  );
};

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 课程学习页面组件
const CourseLearningPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userProgress, setUserProgress] = useState({});
  
  useEffect(() => {
    loadCourseData();
    loadUserProgress();
  }, [courseId]);
  
  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      // 获取课程结构
      const response = await fetch(`/api/courses/${courseId}/structure`);
      const result = await response.json();
      
      if (result.success) {
        setCourse(result.data);
        setSections(result.data.sections || []);
        
        // 设置默认第一课
        if (result.data.sections && result.data.sections.length > 0) {
          const firstSection = result.data.sections[0];
          if (firstSection.lessons && firstSection.lessons.length > 0) {
            const firstLesson = firstSection.lessons[0];
            setCurrentLesson(firstLesson);
            setCurrentVideo(firstLesson.video);
          }
        }
      }
    } catch (error) {
      console.error('加载课程数据失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const loadUserProgress = async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    
    try {
      const response = await fetch(`/api/users/${userId}/progress/${courseId}`);
      const result = await response.json();
      
      if (result.success) {
        const progressMap = {};
        result.data.forEach(progress => {
          progressMap[progress.lessonId] = progress;
        });
        setUserProgress(progressMap);
      }
    } catch (error) {
      console.error('加载学习进度失败:', error);
    }
  };
  
  const handleLessonSelect = (lesson) => {
    setCurrentLesson(lesson);
    setCurrentVideo(lesson.video);
    
    // 滚动到视频播放器
    const playerElement = document.querySelector('.video-player-container');
    if (playerElement) {
      playerElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  
  const getLessonProgress = (lessonId) => {
    const progress = userProgress[lessonId];
    return progress ? progress.progress : 0;
  };
  
  const isLessonCompleted = (lessonId) => {
    const progress = userProgress[lessonId];
    return progress ? progress.completed : false;
  };
  
  if (loading) {
    return (
      <div className="course-loading">
        <div className="loading-spinner"></div>
        <p>正在加载课程内容...</p>
      </div>
    );
  }
  
  if (!course) {
    return (
      <div className="course-not-found">
        <h2>课程不存在</h2>
        <p>抱歉，您要访问的课程不存在或已被删除</p>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/courses')}
        >
          返回课程中心
        </button>
      </div>
    );
  }
  
  return (
    <div className="course-learning-page">
      <div className="course-header">
        <h1 className="course-title">{course.title}</h1>
        <div className="course-meta">
          <span className="meta-item">
            <i className="icon-sections"></i>
            {course.sections || 0}个章节
          </span>
          <span className="meta-item">
            <i className="icon-lessons"></i>
            {course.lessons || 0}节课
          </span>
          <span className="meta-item">
            <i className="icon-duration"></i>
            {formatDuration(course.duration || 0)}
          </span>
          <span className="meta-item">
            <i className="icon-level"></i>
            {course.level || '初级'}
          </span>
        </div>
        
        <div className="course-progress">
          <div className="progress-label">学习进度</div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${calculateCourseProgress()}%` }}
            ></div>
          </div>
          <div className="progress-percentage">{calculateCourseProgress()}%</div>
        </div>
      </div>
      
      <div className="course-content">
        {/* 视频播放区域 */}
        <div className="video-section">
          <VideoPlayerComponent 
            video={currentVideo}
            courseId={courseId}
            lessonId={currentLesson?.id}
          />
        </div>
        
        {/* 课程目录 */}
        <div className="course-sidebar">
          <div className="sidebar-header">
            <h3>课程目录</h3>
            <div className="completed-count">
              {getCompletedLessonsCount()} / {getTotalLessonsCount()} 完成
            </div>
          </div>
          
          <div className="course-sections">
            {sections.map((section, index) => (
              <div key={section.id} className="course-section">
                <div className="section-header">
                  <div className="section-number">第{index + 1}章</div>
                  <h4 className="section-title">{section.title}</h4>
                  <div className="section-lessons-count">
                    {section.lessons.length}节课
                  </div>
                </div>
                
                <div className="section-lessons">
                  {section.lessons.map((lesson, lessonIndex) => (
                    <div 
                      key={lesson.id}
                      className={`lesson-item ${currentLesson?.id === lesson.id ? 'active' : ''} ${isLessonCompleted(lesson.id) ? 'completed' : ''}`}
                      onClick={() => handleLessonSelect(lesson)}
                    >
                      <div className="lesson-checkbox">
                        {isLessonCompleted(lesson.id) ? (
                          <i className="icon-checked">✅</i>
                        ) : (
                          <div className="checkbox-empty"></div>
                        )}
                      </div>
                      
                      <div className="lesson-content">
                        <div className="lesson-title">
                          <span className="lesson-number">{lessonIndex + 1}.</span>
                          {lesson.title}
                          {lesson.isFreePreview && (
                            <span className="free-preview-badge">试看</span>
                          )}
                        </div>
                        
                        <div className="lesson-meta">
                          <span className="lesson-duration">
                            {formatDuration(lesson.duration || 0)}
                          </span>
                          
                          {!isLessonCompleted(lesson.id) && getLessonProgress(lesson.id) > 0 && (
                            <div className="lesson-progress">
                              <div 
                                className="progress-fill" 
                                style={{ width: `${getLessonProgress(lesson.id)}%` }}
                              ></div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="lesson-play">
                        <i className="icon-play-small">▶️</i>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* 课程描述 */}
      <div className="course-description-section">
        <h3>课程介绍</h3>
        <div className="description-content">
          <p>{course.description}</p>
        </div>
      </div>
    </div>
  );
  
  // 辅助函数
  function formatDuration(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (hrs > 0) {
      return `${hrs}小时${mins}分钟`;
    } else {
      return `${mins}分钟`;
    }
  }
  
  function calculateCourseProgress() {
    const totalLessons = getTotalLessonsCount();
    const completedLessons = getCompletedLessonsCount();
    
    if (totalLessons === 0) return 0;
    return Math.round((completedLessons / totalLessons) * 100);
  }
  
  function getTotalLessonsCount() {
    return sections.reduce((total, section) => total + (section.lessons?.length || 0), 0);
  }
  
  function getCompletedLessonsCount() {
    return sections.reduce((total, section) => {
      const completedInSection = section.lessons?.filter(lesson => 
        isLessonCompleted(lesson.id)
      ).length || 0;
      return total + completedInSection;
    }, 0);
  }
};

// 视频上传组件
const VideoUploadComponent = ({ onUploadComplete }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [videoInfo, setVideoInfo] = useState({
    title: '',
    description: ''
  });
  const [error, setError] = useState('');
  
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // 验证文件类型
    const allowedTypes = [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime',
      'video/x-msvideo'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      setError('不支持的文件格式，请选择MP4、WebM、OGG等视频格式');
      return;
    }
    
    // 验证文件大小（最大500MB）
    const maxSize = 500 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('文件太大，最大支持500MB');
      return;
    }
    
    setSelectedFile(file);
    setError('');
    
    // 自动设置标题
    const fileName = file.name.replace(/\.[^/.]+$/, ""); // 移除扩展名
    setVideoInfo(prev => ({
      ...prev,
      title: fileName
    }));
  };
  
  const handleUpload = async () => {
    if (!selectedFile) {
      setError('请先选择视频文件');
      return;
    }
    
    if (!videoInfo.title.trim()) {
      setError('请输入视频标题');
      return;
    }
    
    setUploading(true);
    setProgress(0);
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('title', videoInfo.title);
      formData.append('description', videoInfo.description);
      
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = Math.round((e.loaded / e.total) * 100);
          setProgress(percentComplete);
        }
      });
      
      xhr.addEventListener('load', () => {
        try {
          const response = JSON.parse(xhr.responseText);
          
          if (response.success) {
            setUploading(false);
            setProgress(100);
            
            // 清空表单
            setSelectedFile(null);
            setVideoInfo({ title: '', description: '' });
            
            if (onUploadComplete) {
              onUploadComplete(response.data);
            }
            
            // 显示成功消息
            alert('视频上传成功！正在处理中，请稍后查看。');
          } else {
            setError(response.error || '上传失败');
            setUploading(false);
          }
        } catch (error) {
          setError('解析响应失败');
          setUploading(false);
        }
      });
      
      xhr.addEventListener('error', () => {
        setError('网络错误，请检查网络连接');
        setUploading(false);
      });
      
      xhr.open('POST', '/api/videos/upload');
      xhr.setRequestHeader('Authorization', `Bearer ${localStorage.getItem('token')}`);
      xhr.send(formData);
      
    } catch (error) {
      setError('上传失败: ' + error.message);
      setUploading(false);
    }
  };
  
  return (
    <div className="video-upload-component">
      <div className="upload-header">
        <h3>上传视频</h3>
        <p>支持MP4、WebM、OGG格式，最大500MB</p>
      </div>
      
      <div className="upload-area">
        {!selectedFile ? (
          <div className="file-select-area">
            <input
              type="file"
              id="video-file-input"
              accept="video/*"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <label htmlFor="video-file-input" className="file-select-label">
              <div className="upload-icon">
                <i className="icon-upload">📤</i>
              </div>
              <div className="upload-text">
                <p>点击选择视频文件</p>
                <p className="upload-hint">或拖放文件到此区域</p>
              </div>
            </label>
          </div>
        ) : (
          <div className="file-selected-area">
            <div className="file-info">
              <div className="file-icon">
                <i className="icon-video">🎬</i>
              </div>
              <div className="file-details">
                <h4>{selectedFile.name}</h4>
                <p>{formatFileSize(selectedFile.size)}</p>
              </div>
              <button 
                className="btn-remove"
                onClick={() => setSelectedFile(null)}
              >
                ✕
              </button>
            </div>
            
            <div className="video-info-form">
              <div className="form-group">
                <label htmlFor="video-title">视频标题 *</label>
                <input
                  id="video-title"
                  type="text"
                  value={videoInfo.title}
                  onChange={(e) => setVideoInfo(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="请输入视频标题"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="video-description">视频描述</label>
                <textarea
                  id="video-description"
                  value={videoInfo.description}
                  onChange={(e) => setVideoInfo(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="请输入视频描述（可选）"
                  rows="3"
                />
              </div>
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <div className="error-message">
          <i className="icon-error">❌</i>
          {error}
        </div>
      )}
      
      {uploading && (
        <div className="upload-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="progress-text">
            {progress}% - 正在上传...
          </div>
        </div>
      )}
      
      <div className="upload-actions">
        <button 
          className="btn btn-secondary"
          onClick={() => {
            setSelectedFile(null);
            setVideoInfo({ title: '', description: '' });
            setError('');
          }}
          disabled={uploading}
        >
          取消
        </button>
        <button 
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={uploading || !selectedFile}
        >
          {uploading ? '上传中...' : '开始上传'}
        </button>
      </div>
    </div>
  );
};

// 课程管理组件（管理员）
const CourseManagementComponent = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCourse, setNewCourse] = useState({
    title: '',
    description: '',
    price: 0,
    category: '',
    level: '初级',
    tags: ''
  });
  
  useEffect(() => {
    loadCourses();
  }, []);
  
  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/courses/video');
      const result = await response.json();
      
      if (result.success) {
        setCourses(result.data);
      }
    } catch (error) {
      console.error('加载课程失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCreateCourse = async () => {
    if (!newCourse.title.trim() || !newCourse.description.trim()) {
      alert('请填写标题和描述');
      return;
    }
    
    try {
      const response = await fetch('/api/courses/video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...newCourse,
          tags: newCourse.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
          isVideoCourse: true
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        setCourses(prev => [result.data, ...prev]);
        setShowCreateModal(false);
        setNewCourse({
          title: '',
          description: '',
          price: 0,
          category: '',
          level: '初级',
          tags: ''
        });
        
        alert('课程创建成功！');
      } else {
        alert(result.error || '创建失败');
      }
    } catch (error) {
      alert('创建失败: ' + error.message);
    }
  };
  
  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('确定要删除这个课程吗？此操作不可撤销。')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setCourses(prev => prev.filter(course => course.id !== courseId));
        alert('课程删除成功！');
      } else {
        alert(result.error || '删除失败');
      }
    } catch (error) {
      alert('删除失败: ' + error.message);
    }
  };
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>正在加载课程...</p>
      </div>
    );
  }
  
  return (
    <div className="course-management">
      <div className="management-header">
        <h2>视频课程管理</h2>
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateModal(true)}
        >
          <i className="icon-add">+</i>
          创建新课程
        </button>
      </div>
      
      <div className="courses-list">
        {courses.length === 0 ? (
          <div className="empty-courses">
            <div className="empty-icon">
              <i className="icon-video">🎬</i>
            </div>
            <h3>暂无视频课程</h3>
            <p>创建您的第一个视频课程</p>
          </div>
        ) : (
          <div className="courses-grid">
            {courses.map(course => (
              <div key={course.id} className="course-card">
                <div className="course-image">
                  <img src={course.coverImage || '/images/default-course.jpg'} alt={course.title} />
                  <div className="course-badge">
                    <span className="badge-video">视频</span>
                  </div>
                </div>
                
                <div className="course-content">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  
                  <div className="course-meta">
                    <span className="meta-item">
                      <i className="icon-duration"></i>
                      {course.duration || '0小时'}
                    </span>
                    <span className="meta-item">
                      <i className="icon-level"></i>
                      {course.level}
                    </span>
                    <span className="meta-item">
                      <i className="icon-price"></i>
                      ¥{(course.price / 100).toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="course-actions">
                    <button 
                      className="btn btn-outline"
                      onClick={() => window.location.href = `/admin/courses/${course.id}/edit`}
                    >
                      编辑
                    </button>
                    <button 
                      className="btn btn-outline"
                      onClick={() => window.location.href = `/admin/courses/${course.id}/lessons`}
                    >
                      管理小节
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDeleteCourse(course.id)}
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* 创建课程模态框 */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>创建新课程</h3>
              <button 
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                ✕
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>课程标题 *</label>
                <input
                  type="text"
                  value={newCourse.title}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="请输入课程标题"
                />
              </div>
              
              <div className="form-group">
                <label>课程描述 *</label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="请输入课程详细描述"
                  rows="4"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>价格（元）</label>
                  <input
                    type="number"
                    value={newCourse.price}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, price: parseFloat(e.target.value) * 100 }))}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
                
                <div className="form-group">
                  <label>难度级别</label>
                  <select
                    value={newCourse.level}
                    onChange={(e) => setNewCourse(prev => ({ ...prev, level: e.target.value }))}
                  >
                    <option value="初级">初级</option>
                    <option value="中级">中级</option>
                    <option value="高级">高级</option>
                  </select>
                </div>
              </div>
              
              <div className="form-group">
                <label>分类</label>
                <input
                  type="text"
                  value={newCourse.category}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="例如：心理学基础"
                />
              </div>
              
              <div className="form-group">
                <label>标签（用逗号分隔）</label>
                <input
                  type="text"
                  value={newCourse.tags}
                  onChange={(e) => setNewCourse(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="例如：心理学,基础,入门"
                />
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowCreateModal(false)}
              >
                取消
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleCreateCourse}
              >
                创建课程
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// 导出所有组件
export {
  VideoPlayerComponent,
  CourseLearningPage,
  VideoUploadComponent,
  CourseManagementComponent
};

export default {
  VideoPlayerComponent,
  CourseLearningPage,
  VideoUploadComponent,
  CourseManagementComponent
};