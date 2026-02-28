import { createRouter, createWebHistory } from 'vue-router';
import CategoryDetail from '../components/CategoryDetail.vue';
import AnalysisDetail from '../components/AnalysisDetail.vue';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
  },
  {
    path: '/filter-result',
    name: 'FilterResult',
    component: () => import('../components/FilterResult.vue'),
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../components/LoginComponent.vue'),
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../components/RegisterComponent.vue'),
  },
  {
    path: '/snack-summary',
    name: 'SnackSummary',
    component: () => import('../components/SnackSummary.vue'),
  },
  {
    path: '/data-insight',
    name: 'DataInsight',
    component: () => import('../components/DataInsight.vue'),
  },
  {
    path: '/visualization',
    name: 'DataVisualization',
    alias: '/data-visualization',
    component: () => import('../components/DataVisualization.vue'),
  },
  {
    path: '/analysis',
    name: 'DataAnalysis',
    component: () => import('../components/DataAnalysis.vue'),
  },
  {
    path: '/favorites',
    name: 'Favorites',
    component: () => import('../components/Favorites.vue'),
  },
  {
    path: '/category/:category',
    name: 'CategoryDetail',
    component: CategoryDetail
  },
  {
    path: '/analysis/:id',
    name: 'AnalysisDetail',
    component: AnalysisDetail
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

export default router;
