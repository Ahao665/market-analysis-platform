<template>
  <div class="register-container">
    <div class="register-card">
      <span class="auth-tag">新账号注册</span>
      <h2>创建账户</h2>
      <form @submit.prevent="register">
        <div class="form-group">
          <label for="newUsername">用户名</label>
          <input 
            id="newUsername" 
            v-model="newUsername" 
            type="text" 
            placeholder="请选择您的用户名"
            required
          >
        </div>
        <div class="form-group">
          <label for="newPassword">密码</label>
          <input 
            id="newPassword" 
            v-model="newPassword" 
            type="password" 
            placeholder="请选择您的密码"
            required
          >
        </div>
        <button type="submit" class="register-btn">
          立即注册
        </button>
        
        <div class="login-link">
          已有账号？ 
          <a href="#" @click.prevent="goToLogin">返回登录</a>
        </div>
      </form>
    </div>

    <custom-dialog
      v-if="showLoginPrompt"
      :visible="showLoginPrompt"
      title="注册成功"
      message="账户创建成功，请登录以继续。"
      confirm-text="前往登录"
      cancel-text="关闭"
      @confirm="handleLoginConfirm"
      @cancel="showLoginPrompt = false"
    />
  </div>
</template>

<script>
import axios from 'axios';
import CustomDialog from './CustomDialog.vue';

export default {
  name: 'RegisterComponent',
  components: {
    CustomDialog,
  },
  data() {
    return {
      newUsername: '',
      newPassword: '',
      errorMessage: '',
      showLoginPrompt: false,
    };
  },
  methods: {
    register() {
      axios.post('/api/users/register', {
        username: this.newUsername,
        password: this.newPassword
      })
      .then(response => {
        console.log('注册请求响应:', response.data);
        if (response.data.success) {
          this.showLoginPrompt = true;
        } else {
          this.errorMessage = response.data.message;
        }
      })
      .catch(error => {
        console.error('注册失败:', error);
        this.errorMessage = '注册失败，请稍后再试';
      });
      // eslint-disable-next-line no-useless-return
    },
    handleLoginConfirm() {
      this.goToLogin();
    },
    goToLogin() {
      this.$router.push('/login');
    },
  },
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 160px);
  padding: 40px 24px;
}

.register-card {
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

.register-btn {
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

.register-btn:hover {
  background-color: #f4f4f5;
  transform: translateY(-1px);
}

.login-link {
  margin-top: 32px;
  text-align: center;
  font-size: 14px;
  color: #71717a;
}

.login-link a {
  color: #ffffff;
  text-decoration: none;
  font-weight: 600;
  margin-left: 4px;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
