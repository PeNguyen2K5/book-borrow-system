// frontend/src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

import LoginView from '../views/LoginView.vue'
import HomeView from '../views/HomeView.vue'
import BooksView from '../views/BooksView.vue'
import BookDetailView from '../views/BookDetail.vue'
import HistoryView from '../views/HistoryView.vue'
import AdminBorrowView from '../views/AdminBorrowView.vue'

const routes = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { guestOnly: true }
  },
  {
    path: '/home',
    name: 'Home',
    component: HomeView,
    meta: { requiresAuth: true }
  },
  {
    path: '/books',
    name: 'Books',
    component: BooksView,
    meta: { requiresAuth: true }
  },
  {
    path: '/book/:id',
    name: 'BookDetail',
    component: BookDetailView,
    meta: { requiresAuth: true }
  },
  {
    path: '/history',
    name: 'History',
    component: HistoryView,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/borrow',
    name: 'AdminBorrow',
    component: AdminBorrowView,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/home'
  },
  {
  path: '/admin/books',
  name: 'AdminBooks',
  component: () => import('../views/AdminBooksView.vue'),
  meta: { requiresAuth: true, requiresAdmin: true }
},
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

function getUserFromToken () {
  const token = localStorage.getItem('token')
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.user || null
  } catch (e) {
    return null
  }
}

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = getUserFromToken()

  // chặn route cần đăng nhập
  if (to.meta.requiresAuth && !token) {
    return next('/login')
  }

  // chặn vào màn login khi đã đăng nhập
  if (to.meta.guestOnly && token) {
    return next('/home')
  }

  // chặn route chỉ dành cho admin
  if (to.meta.requiresAdmin && (!user || user.role !== 'admin')) {
    return next('/home')
  }

  next()
})

export default router
