/**
 * 祈洺咨询 - 付费权限控制前端组件
 * 实现购买后才能看的完整前端权限控制
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// 创建权限上下文
const AccessControlContext = createContext();

// 权限提供者组件
export const AccessControlProvider = ({ children }) => {
  const [accessState, setAccessState] = useState({
    isAuthenticated: false,
    user: null,
    permissions: {},
    loading: true
  });
  
  // 初始化权限检查
  useEffect(() => {
    initializeAccessControl();
  }, []);
  
  const initializeAccessControl = async () => {
    try {
      const userId = localStorage.getItem('userId');
      const token = localStorage.getItem('token');
      
      if (userId && token) {
        // 获取用户信息
        const userResponse = await fetch(`/api/user/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (userResponse.ok) {
          const userData = await userResponse.json();
          
          setAccessState({
            isAuthenticated: true,
            user: userData.data,
            permissions: {},
            loading: false
          });
        } else {
          // token失效，清除登录状态
          localStorage.removeItem('userId');
          localStorage.removeItem('token');
          setAccessState({
            isAuthenticated: false,
            user: null,
            permissions: {},
            loading: false
          });
        }
      } else {
        setAccessState({
          isAuthenticated: false,
          user: null,
          permissions: {},
          loading: false
        });
      }
    } catch (error) {
      console.error('初始化权限控制失败:', error);
      setAccessState({
        isAuthenticated: false,
        user: null,
        permissions: {},
        loading: false
      });
    }
  };
  
  // 检查资源访问权限
  const checkResourceAccess = async (resourceType, resourceId, requiredLevel = 'purchased') => {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
      return {
        allowed: false,
        reason: '用户未登录',
        code: 'USER_NOT_LOGGED_IN',
        requiredAction: 'login'
      };
    }
    
    try {
      const response = await fetch('/api/access/check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId,
          resourceType,
          resourceId,
          requiredLevel
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        return {
          allowed: false,
          reason: '权限检查失败',
          code: 'CHECK_FAILED',
          error: result.error
        };
      }
    } catch (error) {
      console.error('检查资源访问权限失败:', error);
      return {
        allowed: false,
        reason: '网络错误',
        code: 'NETWORK_ERROR',
        error: error.message
      };
    }
  };
  
  // 批量检查权限
  const batchCheckAccess = async (resources) => {
    const userId = localStorage.getItem('userId');
    
    if (!userId) {
      return resources.map(resource => ({
        resource,
        access: {
          allowed: false,
          reason: '用户未登录',
          code: 'USER_NOT_LOGGED_IN'
        }
      }));
    }
    
    try {
      const response = await fetch('/api/access/batch-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId,
          resources
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        return resources.map(resource => ({
          resource,
          access: {
            allowed: false,
            reason: '批量检查失败',
            code: 'BATCH_CHECK_FAILED'
          }
        }));
      }
    } catch (error) {
      console.error('批量检查权限失败:', error);
      return resources.map(resource => ({
        resource,
        access: {
          allowed: false,
          reason: '网络错误',
          code: 'NETWORK_ERROR'
        }
      }));
    }
  };
  
  // 记录访问
  const recordAccess = async (resourceType, resourceId, action = 'view') => {
    const userId = localStorage.getItem('userId');
    
    if (!userId) return;
    
    try {
      await fetch('/api/access/record', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId,
          resourceType,
          resourceId,
          action
        })
      });
    } catch (error) {
      console.error('记录访问失败:', error);
    }
  };
  
  // 登录
  const login = async (credentials) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });
      
      const result = await response.json();
      
      if (result.success) {
        localStorage.setItem('userId', result.data.userId);
        localStorage.setItem('token', result.data.token);
        
        setAccessState({
          isAuthenticated: true,
          user: result.data.user,
          permissions: {},
          loading: false
        });
        
        return { success: true, data: result.data };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  };
  
  // 登出
  const logout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('token');
    setAccessState({
      isAuthenticated: false,
      user: null,
      permissions: {},
      loading: false
    });
  };
  
  return (
    <AccessControlContext.Provider
      value={{
        ...accessState,
        checkResourceAccess,
        batchCheckAccess,
        recordAccess,
        login,
        logout,
        initializeAccessControl
      }}
    >
      {children}
    </AccessControlContext.Provider>
  );
};

// 使用权限上下文的hook
export const useAccessControl = () => {
  const context = useContext(AccessControlContext);
  if (!context) {
    throw new Error('useAccessControl必须在AccessControlProvider内使用');
  }
  return context;
};

// 受保护路由组件
export const ProtectedRoute = ({ 
  children, 
  resourceType, 
  resourceId, 
  requiredLevel = 'purchased',
  fallbackComponent = null,
  redirectTo = '/login'
}) => {
  const [accessState, setAccessState] = useState({
    allowed: false,
    loading: true,
    accessResult: null
  });
  
  const navigate = useNavigate();
  const location = useLocation();
  const { checkResourceAccess, isAuthenticated } = useAccessControl();
  
  useEffect(() => {
    checkAccess();
  }, [resourceType, resourceId, requiredLevel]);
  
  const checkAccess = async () => {
    if (!resourceType || !resourceId) {
      setAccessState({
        allowed: true,
        loading: false,
        accessResult: null
      });
      return;
    }
    
    setAccessState({ allowed: false, loading: true, accessResult: null });
    
    const result = await checkResourceAccess(resourceType, resourceId, requiredLevel);
    
    setAccessState({
      allowed: result.allowed,
      loading: false,
      accessResult: result
    });
    
    // 如果没有权限且需要重定向
    if (!result.allowed && redirectTo) {
      if (result.requiredAction === 'login') {
        // 保存当前路径，登录后返回
        const returnUrl = location.pathname + location.search;
        navigate(`${redirectTo}?returnUrl=${encodeURIComponent(returnUrl)}`);
      } else if (result.requiredAction === 'purchase') {
        // 跳转到购买页面
        navigate(`/payment/course/${resourceId}`);
      }
    }
  };
  
  if (accessState.loading) {
    return (
      <div className="access-check-loading">
        <div className="loading-spinner"></div>
        <p>检查访问权限...</p>
      </div>
    );
  }
  
  if (!accessState.allowed) {
    if (fallbackComponent) {
      return React.cloneElement(fallbackComponent, { accessResult: accessState.accessResult });
    }
    
    return (
      <AccessDeniedComponent 
        accessResult={accessState.accessResult}
        resourceType={resourceType}
        resourceId={resourceId}
      />
    );
  }
  
  return children;
};

// 访问被拒绝组件
const AccessDeniedComponent = ({ accessResult, resourceType, resourceId }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAccessControl();
  
  const getErrorMessage = () => {
    if (!accessResult) return '未知错误';
    
    switch (accessResult.code) {
      case 'USER_NOT_LOGGED_IN':
        return '请先登录以访问此内容';
      case 'COURSE_PURCHASE_REQUIRED':
        return '需要购买课程才能观看';
      case 'PREVIEW_LIMIT_EXCEEDED':
        return `试看次数已用完（${accessResult.previewsUsed}/${accessResult.maxPreviews}）`;
      case 'LICENSE_EXPIRED':
        return '许可证已过期';
      default:
        return accessResult.reason || '没有访问权限';
    }
  };
  
  const getActionButton = () => {
    if (!accessResult) return null;
    
    switch (accessResult.code) {
      case 'USER_NOT_LOGGED_IN':
        return (
          <button 
            className="btn btn-primary"
            onClick={() => {
              const returnUrl = window.location.pathname + window.location.search;
              navigate(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
            }}
          >
            立即登录
          </button>
        );
        
      case 'COURSE_PURCHASE_REQUIRED':
        return (
          <div className="purchase-actions">
            <button 
              className="btn btn-primary"
              onClick={() => navigate(`/payment/course/${resourceId}`)}
            >
              立即购买
            </button>
            {accessResult.previewAvailable && (
              <button 
                className="btn btn-outline"
                onClick={() => navigate(`/course/${resourceId}/preview`)}
              >
                免费试看
              </button>
            )}
          </div>
        );
        
      case 'PREVIEW_LIMIT_EXCEEDED':
        return (
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/payment/course/${resourceId}`)}
          >
            购买完整课程
          </button>
        );
        
      default:
        return (
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/courses')}
          >
            返回课程中心
          </button>
        );
    }
  };
  
  return (
    <div className="access-denied-container">
      <div className="access-denied-content">
        <div className="access-denied-icon">
          <i className="icon-lock">🔒</i>
        </div>
        
        <h2>访问受限</h2>
        <p className="error-message">{getErrorMessage()}</p>
        
        {accessResult && accessResult.course && (
          <div className="course-info">
            <h3>{accessResult.course.title}</h3>
            <p>{accessResult.course.description}</p>
            {accessResult.price && (
              <div className="course-price">
                <span className="price-label">价格：</span>
                <span className="price-amount">¥{(accessResult.price / 100).toFixed(2)}</span>
              </div>
            )}
          </div>
        )}
        
        <div className="action-buttons">
          {getActionButton()}
        </div>
        
        <div className="access-help">
          <p>如需帮助，请联系客服：</p>
          <ul>
            <li>邮箱：1061990362@qq.com</li>
            <li>微信：zhchja98</li>
            <li>公众号：鹿鸣居心理</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// 课程预览组件
export const CoursePreviewComponent = ({ courseId, maxPreviews = 3 }) => {
  const [previewState, setPreviewState] = useState({
    lessons: [],
    currentLesson: null,
    previewsUsed: 0,
    loading: true
  });
  
  const { checkResourceAccess, recordAccess } = useAccessControl();
  const navigate = useNavigate();
  
  useEffect(() => {
    loadCoursePreview();
  }, [courseId]);
  
  const loadCoursePreview = async () => {
    try {
      // 获取课程结构
      const response = await fetch(`/api/courses/${courseId}/structure`);
      const result = await response.json();
      
      if (result.success) {
        // 获取试看课程
        const previewLessons = [];
        result.data.sections?.forEach(section => {
          section.lessons?.forEach(lesson => {
            if (lesson.isFreePreview) {
              previewLessons.push({
                ...lesson,
                sectionTitle: section.title
              });
            }
          });
        });
        
        // 检查每个试看课程的访问权限
        const accessChecks = await Promise.all(
          previewLessons.map(async (lesson) => {
            const access = await checkResourceAccess('video', lesson.video?.id || lesson.id, 'preview');
            return { lesson, access };
          })
        );
        
        // 过滤出可以试看的课程
        const accessibleLessons = accessChecks
          .filter(item => item.access.allowed)
          .map(item => item.lesson);
        
        setPreviewState({
          lessons: accessibleLessons,
          currentLesson: accessibleLessons[0] || null,
          previewsUsed: accessChecks.filter(item => !item.access.allowed).length,
          loading: false
        });
      }
    } catch (error) {
      console.error('加载课程预览失败:', error);
      setPreviewState(prev => ({ ...prev, loading: false }));
    }
  };
  
  const handleLessonSelect = (lesson) => {
    setPreviewState(prev => ({ ...prev, currentLesson: lesson }));
    
    // 记录访问
    if (lesson.video?.id) {
      recordAccess('video', lesson.video.id, 'preview_view');
    }
  };
  
  const handlePurchase = () => {
    navigate(`/payment/course/${courseId}`);
  };
  
  if (previewState.loading) {
    return (
      <div className="preview-loading">
        <div className="loading-spinner"></div>
        <p>加载试看内容...</p>
      </div>
    );
  }
  
  if (previewState.previewsUsed >= maxPreviews) {
    return (
      <div className="preview-limit-exceeded">
        <div className="limit-icon">
          <i className="icon-limit">⛔</i>
        </div>
        <h3>试看次数已用完</h3>
        <p>您已经观看了 {previewState.previewsUsed} 节试看课程</p>
        <button 
          className="btn btn-primary"
          onClick={handlePurchase}
        >
          购买完整课程观看全部内容
        </button>
      </div>
    );
  }
  
  if (previewState.lessons.length === 0) {
    return (
      <div className="no-preview-available">
        <div className="no-preview-icon">
          <i className="icon-no-preview">👁️</i>
        </div>
        <h3>暂无试看内容</h3>
        <p>此课程目前没有提供试看内容</p>
        <button 
          className="btn btn-primary"
          onClick={handlePurchase}
        >
          直接购买课程
        </button>
      </div>
    );
  }
  
  return (
    <div className="course-preview-container">
      <div className="preview-header">
        <h2>课程试看</h2>
        <div className="preview-info">
          <span className="preview-count">
            已观看：{previewState.previewsUsed}/{maxPreviews}
          </span>
          <span className="preview-remaining">
            剩余：{maxPreviews - previewState.previewsUsed} 节
          </span>
        </div>
      </div>
      
      <div className="preview-content">
        <div className="preview-lesson-list">
          <h4>试看课程列表</h4>
          <div className="lesson-items">
            {previewState.lessons.map((lesson, index) => (
              <div 
                key={lesson.id}
                className={`lesson-item ${previewState.currentLesson?.id === lesson.id ? 'active' : ''}`}
                onClick={() => handleLessonSelect(lesson)}
              >
                <div className="lesson-number">{index + 1}</div>
                <div className="lesson-content">
                  <div className="lesson-title">{lesson.title}</div>
                  <div className="lesson-meta">
                    <span className="section-name">{lesson.sectionTitle}</span>
                    <span className="lesson-duration">
                      {formatDuration(lesson.duration || 0)}
                    </span>
                  </div>
                </div>
                <div className="lesson-preview">
                  <span className="preview-badge">试看</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="preview-player">
          {previewState.currentLesson && (
            <div className="current-lesson">
              <div className="lesson-header">
                <h3>{previewState.currentLesson.title}</h3>
                <div className="lesson-info">
                  <span className="section">{previewState.currentLesson.sectionTitle}</span>
                  <span className="duration">
                    {formatDuration(previewState.currentLesson.duration || 0)}
                  </span>
                </div>
              </div>
              
              {previewState.currentLesson.video ? (
                <div className="video-player-wrapper">
                  {/* 这里应该集成实际的视频播放器 */}
                  <div className="video-placeholder">
                    <div className="placeholder-icon">
                      <i className="icon-video-play">▶️</i>
                    </div>
                    <p>视频播放器</p>
                    <p className="placeholder-hint">
                      购买完整课程后即可观看高清视频
                    </p>
                  </div>
                </div>
              ) : (
                <div className="lesson-content">
                  <p>{previewState.currentLesson.description}</p>
                </div>
              )}
              
              <div className="preview-notice">
                <div className="notice-icon">
                  <i className="icon-info">ℹ️</i>
                </div>
                <div className="notice-content">
                  <p>这是试看内容，购买完整课程后可观看全部 {previewState.lessons.length} 节课程</p>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={handlePurchase}
                  >
                    立即购买完整课程
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 购买确认组件
export const PurchaseConfirmationComponent = ({ 
  resourceType, 
  resourceId, 
  onPurchaseComplete 
}) => {
  const [resourceInfo, setResourceInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  
  const { isAuthenticated } = useAccessControl();
  const navigate = useNavigate();
  
  useEffect(() => {
    loadResourceInfo();
  }, [resourceType, resourceId]);
  
  const loadResourceInfo = async () => {
    try {
      let endpoint = '';
      
      switch (resourceType) {
        case 'course':
          endpoint = `/api/courses/${resourceId}`;
          break;
        case 'video':
          endpoint = `/api/videos/${resourceId}`;
          break;
        default:
          throw new Error('不支持的资源类型');
      }
      
      const response = await fetch(endpoint);
      const result = await response.json();
      
      if (result.success) {
        setResourceInfo(result.data);
      }
    } catch (error) {
      console.error('加载资源信息失败:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handlePurchase = async () => {
    if (!isAuthenticated) {
      const returnUrl = `/payment/${resourceType}/${resourceId}`;
      navigate(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
      return;
    }
    
    setPurchasing(true);
    
    try {
      // 这里应该调用实际的支付接口
      // 模拟支付过程
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 记录购买
      const response = await fetch('/api/access/record-purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userId: localStorage.getItem('userId'),
          resourceType,
          resourceId,
          purchaseData: {
            amount: resourceInfo?.price || 0,
            orderId: `order_${Date.now()}`,
            paymentMethod: 'wechat',
            expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1年后
          }
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        if (onPurchaseComplete) {
          onPurchaseComplete(result.data);
        } else {
          // 跳转到资源页面
          if (resourceType === 'course') {
            navigate(`/course/${resourceId}`);
          } else if (resourceType === 'video') {
            // 获取视频所属课程
            // 这里需要根据实际情况调整
            navigate(`/course/${resourceInfo?.courseId}`);
          }
        }
      } else {
        alert('购买失败: ' + result.error);
      }
    } catch (error) {
      alert('购买失败: ' + error.message);
    } finally {
      setPurchasing(false);
    }
  };
  
  if (loading) {
    return (
      <div className="purchase-loading">
        <div className="loading-spinner"></div>
        <p>加载购买信息...</p>
      </div>
    );
  }
  
  if (!resourceInfo) {
    return (
      <div className="resource-not-found">
        <h3>资源不存在</h3>
        <p>抱歉，您要购买的内容不存在</p>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate('/courses')}
        >
          返回课程中心
        </button>
      </div>
    );
  }
  
  return (
    <div className="purchase-confirmation">
      <div className="purchase-header">
        <h2>确认购买</h2>
        <p className="purchase-subtitle">请确认购买信息</p>
      </div>
      
      <div className="purchase-details">
        <div className="resource-info">
          <h3 className="resource-title">{resourceInfo.title}</h3>
          <p className="resource-description">{resourceInfo.description}</p>
          
          <div className="resource-meta">
            {resourceInfo.duration && (
              <span className="meta-item">
                <i className="icon-duration">⏱️</i>
                {formatDuration(resourceInfo.duration)}
              </span>
            )}
            
            {resourceInfo.lessons && (
              <span className="meta-item">
                <i className="icon-lessons">📚</i>
                {resourceInfo.lessons}节课
              </span>
            )}
            
            {resourceInfo.level && (
              <span className="meta-item">
                <i className="icon-level">📊</i>
                {resourceInfo.level}
              </span>
            )}
          </div>
        </div>
        
        <div className="price-section">
          <div className="price-info">
            <span className="price-label">购买价格</span>
            <span className="price-amount">
              ¥{(resourceInfo.price / 100).toFixed(2)}
            </span>
          </div>
          
          {resourceInfo.originalPrice && resourceInfo.originalPrice > resourceInfo.price && (
            <div className="original-price">
              <span>原价：</span>
              <span className="strike">¥{(resourceInfo.originalPrice / 100).toFixed(2)}</span>
              <span className="discount">
                {Math.round((1 - resourceInfo.price / resourceInfo.originalPrice) * 100)}折
              </span>
            </div>
          )}
        </div>
        
        <div className="purchase-benefits">
          <h4>购买后您将获得：</h4>
          <ul>
            <li>✅ 永久观看权限，无时间限制</li>
            <li>✅ 支持手机、平板、电脑多端学习</li>
            <li>✅ 提供完整学习资料和作业反馈</li>
            <li>✅ 7天无理由退款保障</li>
            <li>✅ 专业客服支持</li>
          </ul>
        </div>
      </div>
      
      <div className="purchase-actions">
        <button 
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
          disabled={purchasing}
        >
          返回
        </button>
        
        <button 
          className="btn btn-primary"
          onClick={handlePurchase}
          disabled={purchasing}
        >
          {purchasing ? '处理中...' : `确认购买 ¥${(resourceInfo.price / 100).toFixed(2)}`}
        </button>
      </div>
      
      <div className="purchase-security">
        <div className="security-icons">
          <span className="security-item">
            <i className="icon-security">🔒</i>
            安全支付
          </span>
          <span className="security-item">
            <i className="icon-encryption">🔐</i>
            数据加密
          </span>
          <span className="security-item">
            <i className="icon-support">📞</i>
            24/7客服
          </span>
        </div>
      </div>
    </div>
  );
};

// 用户权限管理组件
export const UserPermissionsComponent = ({ userId }) => {
  const [permissions, setPermissions] = useState({
    purchases: [],
    accessLogs: [],
    loading: true
  });
  
  useEffect(() => {
    loadUserPermissions();
  }, [userId]);
  
  const loadUserPermissions = async () => {
    try {
      // 获取购买记录
      const purchasesResponse = await fetch(`/api/access/purchases/${userId}`);
      const purchasesResult = await purchasesResponse.json();
      
      // 获取访问统计
      const statsResponse = await fetch(`/api/access/stats/${userId}`);
      const statsResult = await statsResponse.json();
      
      setPermissions({
        purchases: purchasesResult.success ? purchasesResult.data : [],
        accessLogs: statsResult.success ? statsResult.data.recentAccesses : [],
        loading: false
      });
    } catch (error) {
      console.error('加载用户权限失败:', error);
      setPermissions(prev => ({ ...prev, loading: false }));
    }
  };
  
  if (permissions.loading) {
    return (
      <div className="permissions-loading">
        <div className="loading-spinner"></div>
        <p>加载权限信息...</p>
      </div>
    );
  }
  
  return (
    <div className="user-permissions">
      <div className="permissions-header">
        <h3>我的权限</h3>
        <div className="permissions-summary">
          <span className="summary-item">
            <i className="icon-purchases">🛒</i>
            已购买：{permissions.purchases.length}
          </span>
          <span className="summary-item">
            <i className="icon-access">👁️</i>
            最近访问：{permissions.accessLogs.length}
          </span>
        </div>
      </div>
      
      <div className="permissions-content">
        <div className="purchases-section">
          <h4>已购买的内容</h4>
          {permissions.purchases.length === 0 ? (
            <div className="empty-purchases">
              <p>暂无购买记录</p>
            </div>
          ) : (
            <div className="purchases-list">
              {permissions.purchases.map(purchase => (
                <div key={purchase.id} className="purchase-item">
                  <div className="purchase-type">
                    <span className="type-badge">{purchase.resourceType}</span>
                  </div>
                  <div className="purchase-info">
                    <div className="purchase-id">{purchase.resourceId}</div>
                    <div className="purchase-date">
                      购买时间：{new Date(purchase.purchasedAt).toLocaleString()}
                    </div>
                    {purchase.expiresAt && (
                      <div className="purchase-expiry">
                        有效期至：{new Date(purchase.expiresAt).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <div className="purchase-status">
                    <span className={`status-badge ${purchase.status}`}>
                      {purchase.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="access-logs-section">
          <h4>最近访问记录</h4>
          {permissions.accessLogs.length === 0 ? (
            <div className="empty-logs">
              <p>暂无访问记录</p>
            </div>
          ) : (
            <div className="access-logs">
              {permissions.accessLogs.map(log => (
                <div key={log.id} className="access-log">
                  <div className="log-time">
                    {new Date(log.accessedAt).toLocaleString()}
                  </div>
                  <div className="log-resource">
                    <span className="resource-type">{log.resourceType}</span>
                    <span className="resource-id">{log.resourceId}</span>
                  </div>
                  <div className="log-action">
                    <span className="action-badge">{log.action}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 工具函数
const formatDuration = (seconds) => {
  if (isNaN(seconds)) return '0分钟';
  
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  
  if (hrs > 0) {
    return `${hrs}小时${mins}分钟`;
  } else {
    return `${mins}分钟`;
  }
};

// 导出所有组件
export default {
  AccessControlProvider,
  useAccessControl,
  ProtectedRoute,
  CoursePreviewComponent,
  PurchaseConfirmationComponent,
  UserPermissionsComponent
};