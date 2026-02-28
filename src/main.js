import { createApp } from 'vue';
import App from './App.vue';
import router from './router'; // 只引入router

const app = createApp(App);
app.use(router);
app.mount('#app');
