import { createApp } from 'vue';
import { accountKey, createAccount } from './account';
import App from './App.vue';
import { createAppRouter } from './router';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles.css';

const app = createApp(App);
app.provide(accountKey, createAccount());
app.use(createAppRouter());
app.mount('#app');
