// src/main.js – CHẠY NGON 100%, GIAO DIỆN ĐẸP NGAY
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

import axios from 'axios'
axios.defaults.baseURL = 'http://localhost:5000/api'
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers['x-auth-token'] = token
  return config
})

const vuetify = createVuetify({
  components,
  directives
})

createApp(App)
  .use(router)
  .use(vuetify)
  .mount('#app')