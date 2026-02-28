<template>
  <header class="header-container">
    <div class="header-content">
      <h1 class="logo">
        MarketInsight
      </h1>
      <nav class="nav-menu">
        <ul class="nav-list">
          <li class="nav-item">
            <router-link
              to="/"
              class="nav-link"
              @click.prevent="checkAuth('/')"
            >
              首页
            </router-link>
          </li>
          <li class="nav-item">
            <router-link
              to="/data-insight"
              class="nav-link"
              @click.prevent="checkAuth('/data-insight')"
            >
              数据洞察
            </router-link>
          </li>
          <li class="nav-item">
            <a href="#about" class="nav-link" @click.prevent="showAboutDialog = true">
              关于平台
            </a>
          </li>
          <li class="nav-item">
            <a href="#contact" class="nav-link" @click.prevent="showContactDialog = true">
              联系我们
            </a>
          </li>
        </ul>
        <div class="auth-buttons">
          <template v-if="isLoggedIn">
            <span class="welcome-text">用户: {{ username }}</span>
            <button
              type="button"
              class="btn favorites-btn"
              @click="$router.push('/favorites')"
            >
              收藏清单
            </button>
            <button
              type="button"
              class="btn logout-btn"
              @click="logout"
            >
              退出
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="btn login-btn"
              @click="navigateTo('/login')"
            >
              登录
            </button>
            <button
              type="button"
              class="btn register-btn"
              @click="navigateTo('/register')"
            >
              注册
            </button>
          </template>
        </div>
      </nav>
    </div>
    <custom-dialog
      v-if="showDialog"
      :message="dialogMessage"
      @confirm="handleDialogConfirm"
      @cancel="handleDialogCancel"
    />
    <div v-if="showAboutDialog" class="about-dialog-mask">
      <div class="about-dialog">
        <div class="about-title">
          关于平台
        </div>
        <div class="about-content">
          <p>MarketInsight 为精英决策者提供高保真市场情报。我们通过纯净、可落地的核心数据流，助您洞察商业本质。</p>
        </div>
        <div class="about-actions">
          <button class="like-btn" @click="handleLike">
            点赞支持
          </button>
        </div>
        <div v-if="showLikeTip" class="like-tip">
          感谢您的支持。
        </div>
        <button class="close-btn" @click="showAboutDialog = false">
          关闭
        </button>
      </div>
    </div>
    <div v-if="showContactDialog" class="about-dialog-mask">
      <div class="about-dialog">
        <div class="about-title">
          联系我们
        </div>
        <div class="about-content">
          <p>您有任何疑问或建议，欢迎随时联系我们：</p>
          <p style="font-weight:bold;color:#409eff;">
            邮箱：haohao456@2925.com
          </p>
          <p style="color:#888;font-size:0.95em;">
            我们非常重视您的反馈，您的每一条建议都是我们前进的动力！
          </p>
        </div>
        <button class="close-btn" @click="showContactDialog = false">
          关闭
        </button>
      </div>
    </div>
  </header>
</template>

<script>
import CustomDialog from './CustomDialog.vue'; // 假设您有一个自定义对话框组件

export default {
  name: 'HeaderComponent',
  components: {
    CustomDialog,
  },
  data() {
    return {
      showDialog: false,
      dialogMessage: '',
      targetPath: '',
      isLoggedIn: false,
      username: '',
      showAboutDialog: false,
      showLikeTip: false,
      showContactDialog: false
    };
  },
  created() {
    this.checkLoginStatus();
    // 添加事件监听器，当localStorage发生变化时更新状态
    window.addEventListener('storage', this.checkLoginStatus);
  },
  beforeUnmount() {
    // 组件销毁前移除事件监听器
    window.removeEventListener('storage', this.checkLoginStatus);
  },
  methods: {
    checkLoginStatus() {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      this.isLoggedIn = !!token;
      if (user) {
        try {
          const userData = JSON.parse(user);
          this.username = userData.username;
        } catch (e) {
          console.error('解析用户数据失败:', e);
          this.username = '';
        }
      } else {
        this.username = '';
      }
    },
    logout() {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.isLoggedIn = false;
      this.username = '';
      this.$router.push('/login');
    },
    checkAuth(targetPath) {
      if (targetPath === '/') {
        this.$router.push(targetPath);
        return true;
      }
      
      if (!this.isLoggedIn && !['/login', '/register'].includes(targetPath)) {
        this.targetPath = targetPath;
        this.dialogMessage = '请您先登录/注册后查看完整页面';
        this.showDialog = true;
        return false;
      }
      this.$router.push(targetPath);
      return true;
    },
    handleDialogConfirm() {
      this.$router.push(`/login?redirect=${encodeURIComponent(this.targetPath)}`);
      this.showDialog = false;
    },
    handleDialogCancel() {
      this.showDialog = false;
    },
    navigateTo(path) {
      this.checkAuth(path);
    },
    handleLike() {
      this.showLikeTip = true;
      setTimeout(() => {
        this.showLikeTip = false;
      }, 1500);
    }
  },
};
</script>

<style scoped>
.header-container {
  background-color: rgba(249, 247, 244, 0.9);
  backdrop-filter: blur(18px);
  padding: 0 40px;
  color: var(--text-main);
  border-bottom: 1px solid var(--border-subtle);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
  height: 80px;
}

.logo {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--text-main);
  letter-spacing: -0.05em;
  text-transform: uppercase;
}

.nav-menu {
  display: flex;
  align-items: center;
  gap: 32px;
}

.nav-list {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
  gap: 24px;
}

.nav-item {
  margin: 0;
}

.nav-link {
  color: var(--text-muted);
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link:hover {
  color: var(--primary-blue);
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn {
  padding: 10px 24px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  transition: all 0.2s ease;
}

.login-btn {
  background-color: transparent;
  border: 1px solid var(--primary-blue);
  color: var(--primary-blue);
}

.login-btn:hover {
  background-color: rgba(122, 165, 185, 0.08);
  border-color: var(--primary-blue);
}

.register-btn {
  background: linear-gradient(135deg, var(--primary-green), var(--primary-blue));
  border: none;
  color: #ffffff;
}

.register-btn:hover {
  filter: brightness(1.03);
}

.welcome-text {
  color: var(--text-muted);
  font-size: 13px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.logout-btn {
  background-color: transparent;
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.logout-btn:hover {
  background-color: rgba(239, 68, 68, 0.05);
  border-color: #ef4444;
}

.favorites-btn {
  background-color: transparent;
  border: 1px solid var(--primary-green);
  color: var(--primary-green);
}

.favorites-btn:hover {
  background-color: rgba(168, 213, 186, 0.12);
  border-color: var(--primary-green);
}

.about-dialog-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.4);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.about-dialog {
  background: var(--bg-card);
  backdrop-filter: var(--card-blur);
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  padding: 32px 28px 20px 28px;
  min-width: 320px;
  max-width: 90vw;
  box-shadow: var(--card-shadow);
  position: relative;
  text-align: center;
  color: var(--text-main);
}

.about-title {
  font-size: 1.5em;
  font-weight: bold;
  margin-bottom: 18px;
  color: var(--primary-blue);
}

.about-content {
  font-size: 1.1em;
  color: var(--text-muted);
  margin-bottom: 18px;
}

.about-content p {
  color: var(--text-muted) !important;
}
.about-actions {
  margin-bottom: 10px;
}
.like-btn {
  background: #4CAF50;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 8px 20px;
  font-size: 1em;
  cursor: pointer;
  transition: background 0.2s;
}
.like-btn:hover {
  background: #43a047;
}
.like-tip {
  color: #4CAF50;
  margin-bottom: 10px;
  font-size: 1em;
}
.close-btn {
  background: #eee;
  color: #666;
  border: none;
  border-radius: 5px;
  padding: 6px 18px;
  font-size: 1em;
  cursor: pointer;
  margin-top: 8px;
}
.close-btn:hover {
  background: #ddd;
}
</style>
