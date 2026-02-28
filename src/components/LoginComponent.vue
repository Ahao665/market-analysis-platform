<template>
  <div class="login-container">
    <div class="login-card">
      <span class="auth-tag">系统访问</span>
      <h2>用户登录</h2>
      
      <div v-if="errorMessage" class="error-message">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="login">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="username"
            type="text"
            placeholder="请输入您的用户名"
            autocomplete="username"
            required
          >
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="请输入您的密码"
            autocomplete="current-password"
            required
          >
        </div>
        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '验证中...' : '登录' }}
        </button>
        
        <div class="register-link">
          还没有账号？ 
          <a href="#" @click.prevent="goToRegister">立即注册</a>
        </div>
      </form>
    </div>

    <custom-dialog
      v-if="showRegisterPrompt"
      :visible="showRegisterPrompt"
      title="提示"
      message="未找到该账号。是否现在注册新账号？"
      confirm-text="前往注册"
      cancel-text="取消"
      @confirm="handleRegisterConfirm"
      @cancel="showRegisterPrompt = false"
    />
  </div>
</template>

<script>
import axios from 'axios';
import CustomDialog from './CustomDialog.vue';

export default {
  name: 'LoginComponent',
  components: {
    CustomDialog,
  },
  data() {
    return {
      username: '',
      password: '',
      redirect: '/dashboard', // 默认重定向路径
      errorMessage: '',
      loading: false,
      showRegisterPrompt: false,
    };
  },
  mounted() {
    // 从路由的 query 参数中获取 redirect，如果没有则使用 data 中的默认值
    this.redirect = this.$route.query.redirect || this.redirect;
  },
  methods: {
    login() {
      console.log('登录按钮点击');
      
      // 显示加载状态
      this.loading = true;
      this.errorMessage = '';
      
      const data = {
        username: this.username,
        password: this.password
      };
      
      console.log('发送登录数据:', data);
      
      axios.post('/api/users/login', data)
        .then(response => {
          console.log('登录响应:', response.data);
          this.loading = false;
          
          if (response.data.success) {
            // 存储用户信息和token
            localStorage.setItem('token', response.data.token);
            const userData = {
              username: this.username,
              // 如果有其他用户信息，也可以存储
            };
            localStorage.setItem('user', JSON.stringify(userData));
            
            // 触发storage事件，通知其他组件更新状态
            window.dispatchEvent(new Event('storage'));
            
            // 跳转到首页
            this.$router.push('/');
          } else if (response.data.message === '用户不存在') {
            this.showRegisterPrompt = true;
          } else {
            // 显示错误消息
            this.errorMessage = response.data.message || '登录失败';
          }
        })
        .catch(error => {
          this.loading = false;
          console.error('登录失败详细信息:', error);
          
          if (error.response) {
            this.errorMessage = `服务器错误 (${error.response.status}): ${error.response.data?.message || '未知错误'}`;
          } else if (error.request) {
            this.errorMessage = '服务器无响应，请检查后端服务是否运行';
          } else {
            this.errorMessage = `请求错误: ${error.message}`;
          }
        });
    },
    goToRegister() {
      this.$router.push('/register');
    },
    handleRegisterConfirm() {
      this.$router.push('/register');
    },
  },
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 160px);
  padding: 40px 24px;
}

.login-card {
  background: #09090b;
  width: 100%;
  max-width: 440px;
  padding: 60px;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 0;
  color: #ffffff;
}

.auth-tag {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #3b82f6;
  margin-bottom: 16px;
  text-align: center;
}

h2 {
  font-size: 2.5rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  margin-bottom: 48px;
  text-align: center;
  color: #ffffff;
}

.form-group {
  margin-bottom: 24px;
}

label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #52525b;
  margin-bottom: 8px;
}

input {
  width: 100%;
  background: #18181b;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #ffffff;
  padding: 14px 16px;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  transition: all 0.2s ease;
}

input:focus {
  border-color: #ffffff;
}

.login-btn {
  width: 100%;
  background-color: #ffffff;
  color: #000000;
  border: none;
  padding: 16px;
  font-weight: 700;
  border-radius: 4px;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 16px;
}

.login-btn:hover {
  background-color: #f4f4f5;
  transform: translateY(-1px);
}

.login-btn:disabled {
  background-color: #27272a;
  color: #52525b;
  cursor: not-allowed;
  transform: none;
}

.register-link {
  margin-top: 32px;
  text-align: center;
  font-size: 14px;
  color: #71717a;
}

.register-link a {
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  margin-left: 4px;
}

.register-link a:hover {
  text-decoration: underline;
}

.error-message {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f87171;
  padding: 12px;
  border-radius: 4px;
  font-size: 13px;
  margin-bottom: 24px;
  text-align: center;
}
</style>
