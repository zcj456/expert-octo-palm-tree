/**
 * 祈洺咨询 - 前端支付组件实现
 * 包含支付页面、订单管理、支付状态处理
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// 支付方式枚举
const PAYMENT_METHODS = {
  WECHAT: 'wechat',
  ALIPAY: 'alipay'
};

/**
 * 支付页面组件
 */
const PaymentPage = ({ courseId, courseName, price }) => {
  const navigate = useNavigate();
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS.WECHAT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // 获取当前用户信息
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  
  const handlePayment = async () => {
    if (!currentUser?.id) {
      setError('请先登录');
      navigate('/login');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // 创建订单
      const orderData = {
        userId: currentUser.id,
        courseId,
        courseName,
        amount: price * 100, // 转换为分
        paymentMethod: selectedMethod
      };
      
      const response = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(orderData)
      });
      
      const result = await response.json();
      
      if (result.success) {
        // 跳转到支付页面
        window.location.href = result.paymentUrl;
      } else {
        setError(result.error || '创建订单失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="payment-page">
      <div className="payment-container">
        <div className="payment-header">
          <h1>确认支付</h1>
          <p className="course-name">{courseName}</p>
        </div>
        
        <div className="payment-details">
          <div className="price-section">
            <span className="price-label">支付金额</span>
            <span className="price-amount">¥{(price / 100).toFixed(2)}</span>
          </div>
          
          <div className="payment-methods">
            <h3>选择支付方式</h3>
            <div className="method-options">
              <div 
                className={`method-option ${selectedMethod === PAYMENT_METHODS.WECHAT ? 'selected' : ''}`}
                onClick={() => setSelectedMethod(PAYMENT_METHODS.WECHAT)}
              >
                <div className="method-icon wechat">
                  <img src="/icons/wechat-pay.svg" alt="微信支付" />
                </div>
                <div className="method-info">
                  <h4>微信支付</h4>
                  <p>推荐微信用户使用</p>
                </div>
                <div className="method-radio">
                  <div className={`radio-circle ${selectedMethod === PAYMENT_METHODS.WECHAT ? 'active' : ''}`} />
                </div>
              </div>
              
              <div 
                className={`method-option ${selectedMethod === PAYMENT_METHODS.ALIPAY ? 'selected' : ''}`}
                onClick={() => setSelectedMethod(PAYMENT_METHODS.ALIPAY)}
              >
                <div className="method-icon alipay">
                  <img src="/icons/alipay.svg" alt="支付宝" />
                </div>
                <div className="method-info">
                  <h4>支付宝</h4>
                  <p>推荐支付宝用户使用</p>
                </div>
                <div className="method-radio">
                  <div className={`radio-circle ${selectedMethod === PAYMENT_METHODS.ALIPAY ? 'active' : ''}`} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="payment-agreement">
            <input type="checkbox" id="agreement" defaultChecked />
            <label htmlFor="agreement">
              我已阅读并同意 <a href="/agreement/payment">《支付服务协议》</a>
            </label>
          </div>
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <div className="payment-actions">
            <button 
              className="btn btn-secondary" 
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              返回
            </button>
            <button 
              className="btn btn-primary" 
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? '处理中...' : `确认支付 ¥${(price / 100).toFixed(2)}`}
            </button>
          </div>
        </div>
        
        <div className="payment-security">
          <div className="security-icons">
            <span className="security-icon">
              <img src="/icons/security.svg" alt="安全" />
              安全支付
            </span>
            <span className="security-icon">
              <img src="/icons/encryption.svg" alt="加密" />
              数据加密
            </span>
            <span className="security-icon">
              <img src="/icons/support.svg" alt="支持" />
              24/7客服支持
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 支付成功页面
 */
const PaymentSuccessPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [orderInfo, setOrderInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const orderId = query.get('order_id');
    
    if (orderId) {
      fetchOrderInfo(orderId);
    } else {
      navigate('/courses');
    }
  }, [location, navigate]);
  
  const fetchOrderInfo = async (orderId) => {
    try {
      const response = await fetch(`/api/payment/order/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setOrderInfo(result.data);
      } else {
        navigate('/courses');
      }
    } catch (err) {
      console.error('获取订单信息失败:', err);
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <p>正在加载订单信息...</p>
      </div>
    );
  }
  
  if (!orderInfo) {
    return null;
  }
  
  return (
    <div className="payment-success-page">
      <div className="success-container">
        <div className="success-icon">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <circle cx="40" cy="40" r="40" fill="#52C41A" />
            <path d="M25 40L35 50L55 30" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        
        <h1>支付成功！</h1>
        <p className="success-message">感谢您的购买，课程已添加到您的账户</p>
        
        <div className="order-details">
          <div className="order-detail">
            <span className="detail-label">订单编号</span>
            <span className="detail-value">{orderInfo.id}</span>
          </div>
          <div className="order-detail">
            <span className="detail-label">课程名称</span>
            <span className="detail-value">{orderInfo.courseName}</span>
          </div>
          <div className="order-detail">
            <span className="detail-label">支付金额</span>
            <span className="detail-value">¥{(orderInfo.amount / 100).toFixed(2)}</span>
          </div>
          <div className="order-detail">
            <span className="detail-label">支付时间</span>
            <span className="detail-value">
              {new Date(orderInfo.paidAt).toLocaleString('zh-CN')}
            </span>
          </div>
        </div>
        
        <div className="success-actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => navigate('/user/courses')}
          >
            查看我的课程
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate(`/course/${orderInfo.courseId}`)}
          >
            开始学习
          </button>
        </div>
        
        <div className="success-tips">
          <h3>下一步操作建议：</h3>
          <ul>
            <li>课程已自动解锁，您可以立即开始学习</li>
            <li>在"我的课程"中查看所有已购课程</li>
            <li>如有问题，请联系客服：1061990362@qq.com</li>
            <li>关注公众号"鹿鸣居心理"获取学习提醒</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/**
 * 订单管理组件
 */
const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    setCurrentUser(user);
    
    if (user?.id) {
      fetchUserOrders(user.id);
    }
  }, []);
  
  const fetchUserOrders = async (userId) => {
    try {
      const response = await fetch(`/api/payment/user/${userId}/orders`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const result = await response.json();
      
      if (result.success) {
        setOrders(result.data);
      }
    } catch (err) {
      console.error('获取订单列表失败:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRefund = async (orderId) => {
    if (!window.confirm('确定要申请退款吗？')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/payment/order/${orderId}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          reason: '用户申请退款',
          refundAmount: 0 // 全额退款
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert('退款申请已提交，客服将在24小时内处理');
        fetchUserOrders(currentUser.id);
      } else {
        alert(result.error || '退款申请失败');
      }
    } catch (err) {
      alert('网络错误，请稍后重试');
    }
  };
  
  if (!currentUser?.id) {
    return (
      <div className="login-required">
        <p>请先登录以查看订单</p>
      </div>
    );
  }
  
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner" />
        <p>正在加载订单列表...</p>
      </div>
    );
  }
  
  const getStatusText = (status) => {
    const statusMap = {
      pending: '待支付',
      paid: '已支付',
      failed: '支付失败',
      cancelled: '已取消',
      refunded: '已退款'
    };
    return statusMap[status] || status;
  };
  
  const getStatusClass = (status) => {
    const classMap = {
      pending: 'status-pending',
      paid: 'status-paid',
      failed: 'status-failed',
      cancelled: 'status-cancelled',
      refunded: 'status-refunded'
    };
    return classMap[status] || '';
  };
  
  return (
    <div className="order-management">
      <div className="page-header">
        <h1>我的订单</h1>
        <p>查看和管理您的所有订单</p>
      </div>
      
      {orders.length === 0 ? (
        <div className="empty-orders">
          <div className="empty-icon">
            <img src="/icons/empty-orders.svg" alt="无订单" />
          </div>
          <h3>暂无订单</h3>
          <p>您还没有购买任何课程</p>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.href = '/courses'}
          >
            浏览课程
          </button>
        </div>
      ) : (
        <div className="orders-list">
          <div className="orders-table">
            <div className="table-header">
              <div className="header-cell">订单号</div>
              <div className="header-cell">课程名称</div>
              <div className="header-cell">金额</div>
              <div className="header-cell">支付方式</div>
              <div className="header-cell">状态</div>
              <div className="header-cell">创建时间</div>
              <div className="header-cell">操作</div>
            </div>
            
            {orders.map((order) => (
              <div key={order.id} className="table-row">
                <div className="table-cell">{order.id}</div>
                <div className="table-cell">{order.courseName}</div>
                <div className="table-cell">¥{(order.amount / 100).toFixed(2)}</div>
                <div className="table-cell">
                  {order.paymentMethod === 'wechat' ? '微信支付' : '支付宝'}
                </div>
                <div className="table-cell">
                  <span className={`status-badge ${getStatusClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>
                <div className="table-cell">
                  {new Date(order.createdAt).toLocaleDateString('zh-CN')}
                </div>
                <div className="table-cell">
                  <div className="order-actions">
                    {order.status === 'paid' && (
                      <button 
                        className="btn btn-sm btn-outline"
                        onClick={() => handleRefund(order.id)}
                      >
                        申请退款
                      </button>
                    )}
                    <button 
                      className="btn btn-sm"
                      onClick={() => window.location.href = `/order/${order.id}`}
                    >
                      查看详情
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 课程购买按钮组件
 */
const CoursePurchaseButton = ({ course, showPrice = true }) => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    setCurrentUser(user);
  }, []);
  
  const handlePurchase = () => {
    if (!currentUser?.id) {
      navigate('/login', { state: { returnUrl: window.location.pathname } });
      return;
    }
    
    // 跳转到支付页面
    navigate(`/payment/course/${course.id}`, {
      state: {
        courseName: course.title,
        price: course.price || 29900 // 默认299元
      }
    });
  };
  
  // 检查用户是否已购买此课程
  const userPurchasedCourses = JSON.parse(localStorage.getItem('userPurchasedCourses') || '[]');
  const isPurchased = userPurchasedCourses.includes(course.id);
  
  if (isPurchased) {
    return (
      <div className="purchased-status">
        <span className="purchased-badge">已购买</span>
        <button 
          className="btn btn-secondary"
          onClick={() => navigate(`/course/${course.id}`)}
        >
          开始学习
        </button>
      </div>
    );
  }
  
  return (
    <div className="course-purchase">
      {showPrice && course.price && (
        <div className="course-price">
          <span className="original-price">原价：¥{(course.originalPrice / 100).toFixed(2)}</span>
          <span className="current-price">¥{(course.price / 100).toFixed(2)}</span>
          {course.discount && (
            <span className="discount-badge">{course.discount}折</span>
          )}
        </div>
      )}
      
      <button 
        className="btn btn-primary btn-lg purchase-btn"
        onClick={handlePurchase}
      >
        {course.price ? '立即购买' : '免费学习'}
      </button>
      
      <div className="purchase-benefits">
        <ul>
          <li>✅ 永久观看，无时间限制</li>
          <li>✅ 支持手机、平板、电脑多端学习</li>
          <li>✅ 提供学习资料和作业反馈</li>
          <li>✅ 7天无理由退款保障</li>
        </ul>
      </div>
    </div>
  );
};

// CSS样式
const paymentStyles = `
.payment-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
}

.payment-container {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  overflow: hidden;
}

.payment-header {
  padding: 40px 40px 20px;
  text-align: center;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.payment-header h1 {
  margin: 0 0 10px 0;
  font-size: 32px;
  font-weight: 700;
}

.course-name {
  margin: 0;
  font-size: 18px;
  opacity: 0.9;
}

.payment-details {
  padding: 40px;
}

.price-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0f0f0;
}

.price-label {
  font-size: 18px;
  color: #666;
}

.price-amount {
  font-size: 36px;
  font-weight: 700;
  color: #f5576c;
}

.payment-methods h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #333;
}

.method-options {
  margin-bottom: 30px;
}

.method-option {
  display: flex;
  align-items: center;
  padding: 20px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.method-option:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.1);
}

.method-option.selected {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.method-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
}

.method-icon.wechat {
  background: #07c160;
}

.method-icon.alipay {
  background: #1677ff;
}

.method-icon img {
  width: 30px;
  height: 30px;
}

.method-info h4 {
  margin: 0 0 5px 0;
  font-size: 18px;
  color: #333;
}

.method-info p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.method-radio {
  margin-left: auto;
}

.radio-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #ddd;
  position: relative;
}

.radio-circle.active {
  border-color: #667eea;
}

.radio-circle.active::after {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #667eea;
}

.payment-agreement {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
}

.payment-agreement input {
  margin-right: 10px;
  width: 18px;
  height: 18px;
}

.payment-agreement label {
  font-size: 14px;
  color: #666;
}

.payment-agreement a {
  color: #667eea;
  text-decoration: none;
}

.payment-agreement a:hover {
  text-decoration: underline;
}

.error-message {
  padding: 15px;
  background: #fff2f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  color: #f5222d;
  margin-bottom: 20px;
  font-size: 14px;
}

.payment-actions {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.payment-actions .btn {
  flex: 1;
  padding: 18px 0;
  font-size: 18px;
  font-weight: 600;
}

.payment-security {
  padding: 20px 40px;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.security-icons {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.security-icon {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: #666;
}

.security-icon img {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}

/* 支付成功页面 */
.payment-success-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  padding: 40px 20px;
}

.success-container {
  max-width: 600px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  padding: 60px 40px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.success-icon {
  margin-bottom: 30px;
}

.success-container h1 {
  margin: 0 0 20px 0;
  font-size: 36px;
  color: #333;
  font-weight: 700;
}

.success-message {
  font-size: 18px;
  color: #666;
  margin-bottom: 40px;
}

.order-details {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 40px;
  text-align: left;
}

.order-detail {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #e9ecef;
}

.order-detail:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 16px;
  color: #666;
  font-weight: 500;
}

.detail-value {
  font-size: 16px;
  color: #333;
  font-weight: 600;
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 40px;
}

.success-actions .btn {
  min-width: 180px;
  padding: 15px 30px;
  font-size: 16px;
  font-weight: 600;
}

.success-tips {
  text-align: left;
  padding: 30px;
  background: #e6f7ff;
  border-radius: 12px;
  border: 1px solid #91d5ff;
}

.success-tips h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #1890ff;
}

.success-tips ul {
  margin: 0;
  padding-left: 20px;
}

.success-tips li {
  margin-bottom: 10px;
  color: #666;
  line-height: 1.5;
}

.success-tips li:last-child {
  margin-bottom: 0;
}

/* 订单管理页面 */
.order-management {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  margin: 0 0 10px 0;
  font-size: 36px;
  color: #333;
  font-weight: 700;
}

.page-header p {
  margin: 0;
  font-size: 18px;
  color: #666;
}

.empty-orders {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.empty-icon img {
  width: 120px;
  height: 120px;
  margin-bottom: 30px;
  opacity: 0.5;
}

.empty-orders h3 {
  margin: 0 0 10px 0;
  font-size: 24px;
  color: #666;
}

.empty-orders p {
  margin: 0 0 30px 0;
  font-size: 16px;
  color: #999;
}

.orders-table {
  background: white;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr 1fr 1fr 1fr 1.5fr;
  background: #667eea;
  color: white;
  font-weight: 600;
  padding: 20px;
}

.header-cell {
  padding: 10px;
  text-align: center;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr 1fr 1fr 1fr 1.5fr;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.3s ease;
}

.table-row:hover {
  background: #f8f9fa;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #666;
}

.status-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status-pending {
  background: #fff7e6;
  color: #fa8c16;
}

.status-paid {
  background: #f6ffed;
  color: #52c41a;
}

.status-failed {
  background: #fff2f0;
  color: #f5222d;
}

.status-cancelled {
  background: #f0f0f0;
  color: #999;
}

.status-refunded {
  background: #e6f7ff;
  color: #1890ff;
}

.order-actions {
  display: flex;
  gap: 10px;
}

.order-actions .btn {
  padding: 6px 12px;
  font-size: 12px;
}

/* 课程购买组件 */
.course-purchase {
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.course-price {
  margin-bottom: 30px;
  text-align: center;
}

.original-price {
  display: block;
  font-size: 16px;
  color: #999;
  text-decoration: line-through;
  margin-bottom: 10px;
}

.current-price {
  display: block;
  font-size: 48px;
  font-weight: 700;
  color: #f5576c;
  margin-bottom: 10px;
}

.discount-badge {
  display: inline-block;
  padding: 4px 12px;
  background: #f5222d;
  color: white;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
}

.purchase-btn {
  width: 100%;
  padding: 20px;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.purchase-benefits ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.purchase-benefits li {
  padding: 10px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 1px solid #f0f0f0;
}

.purchase-benefits li:last-child {
  border-bottom: none;
}

.purchased-status {
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.purchased-badge {
  padding: 8px 16px;
  background: #52c41a;
  color: white;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
}

/* 加载动画 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .payment-container,
  .success-container {
    padding: 20px;
    border-radius: 12px;
  }
  
  .payment-header,
  .payment-details {
    padding: 20px;
  }
  
  .method-option {
    flex-direction: column;
    text-align: center;
  }
  
  .method-icon {
    margin-right: 0;
    margin-bottom: 10px;
  }
  
  .method-radio {
    margin-left: 0;
    margin-top: 10px;
  }
  
  .payment-actions {
    flex-direction: column;
  }
  
  .security-icons {
    flex-direction: column;
    gap: 10px;
  }
  
  .orders-table {
    overflow-x: auto;
  }
  
  .table-header,
  .table-row {
    min-width: 1000px;
  }
}
`;

// 导出所有组件和样式
export {
  PaymentPage,
  PaymentSuccessPage,
  OrderManagement,
  CoursePurchaseButton,
  paymentStyles,
  PAYMENT_METHODS
};

export default {
  PaymentPage,
  PaymentSuccessPage,
  OrderManagement,
  CoursePurchaseButton
};