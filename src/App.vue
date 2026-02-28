<template>
  <div id="app">
    <div class="mesh-gradient">
      <div class="blob blob-1" />
      <div class="blob blob-2" />
      <div class="blob blob-3" />
      <div class="blob blob-4" />
    </div>
    <HeaderComponent />
    <main class="app-main">
      <div class="app-content">
        <router-view />
      </div>
    </main>
    <footer class="app-footer">
      <span>MarketInsight · 零食市场分析平台</span>
      <span v-if="message" class="backend-status">
        {{ message }}
      </span>
    </footer>
  </div>
</template>

<script>
import axios from 'axios';
import HeaderComponent from './components/Header.vue';

export default {
  name: 'App',
  components: {
    HeaderComponent,
  },
  data() {
    return {
      message: '',
    };
  },
  mounted() {
    axios.get('/api/test')
      .then((response) => {
        this.message = response.data.message;
      })
      .catch((error) => {
        console.error('连接后端失败:', error);
        this.message = '连接后端失败';
      });
  },
};
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  /* 背景与中性色 */
  --bg-body: #F9F7F4;
  --bg-card: rgba(255, 255, 255, 0.86);
  --border-subtle: rgba(140, 149, 159, 0.35);
  --text-main: #27303b;
  --text-muted: #6b7280;

  /* 主题色 */
  --primary-green: #A8D5BA; /* 抹茶绿 */
  --primary-blue: #7AA5B9;  /* 海盐蓝 */
  --accent-orange: #F56C2D; /* 柿子橙 */

  /* 阴影与玻璃质感 */
  --card-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  --card-blur: blur(14px);
}

body {
  background-color: var(--bg-body);
  color: var(--text-main);
  margin: 0;
}

#app {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: var(--text-main);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow-x: hidden;
  background-color: transparent;
}

.mesh-gradient {
  display: none;
}

.blob {
  display: none;
}

.app-main {
  flex: 1;
  padding: 24px 0 32px;
  position: relative;
  z-index: 1;
}

.app-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.app-footer {
  border-top: 1px solid var(--border-subtle);
  padding: 14px 20px;
  font-size: 12px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #ffffff;
  position: relative;
  z-index: 10;
}

.backend-status {
  color: #10b981;
  font-weight: 500;
}
</style>
