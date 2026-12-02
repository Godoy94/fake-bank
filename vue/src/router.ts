import { createRouter, createWebHistory, type RouterHistory } from 'vue-router';
import ExtractPage from './pages/ExtractPage.vue';
import HomePage from './pages/HomePage.vue';
import PaymentsPage from './pages/PaymentsPage.vue';
import PixPage from './pages/PixPage.vue';

export const routes = [
  { path: '/', component: HomePage },
  { path: '/extrato', component: ExtractPage },
  { path: '/pagamentos', component: PaymentsPage },
  { path: '/pix', component: PixPage },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

export function createAppRouter(history: RouterHistory = createWebHistory()) {
  return createRouter({ history, routes });
}
