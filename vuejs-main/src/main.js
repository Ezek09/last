import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store/store'; // Make sure store.js exists
import axios from 'axios';
import api from './services/api.js';

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './style.css';

// Set default axios token if exists
const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

// Router guard
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.path.startsWith('/admin') && !token) {
    next('/');
  } else {
    next();
  }
});

// Create app
const app = createApp(App);

// Make api globally accessible in all components as this.$api
app.config.globalProperties.$api = api;

app.use(router)
   .use(store)
   .mount('#app');
