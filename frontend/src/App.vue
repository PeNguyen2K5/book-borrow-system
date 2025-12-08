<template>
  <v-app>
    <!-- NAVBAR -->
    <v-app-bar
      v-if="isLoggedIn"
      app
      color="primary"
      dark
      elevation="6"
    >
      <v-app-bar-title class="text-h6 font-weight-bold">
        BookBorrowPro
      </v-app-bar-title>

      <v-spacer></v-spacer>

      <v-btn text to="/home" exact>Trang chủ</v-btn>
      <v-btn text to="/books">Danh sách sách</v-btn>
      <v-btn text to="/history">Lịch sử mượn</v-btn>

      <!-- Chỉ admin mới thấy -->
      <v-btn
        v-if="isAdmin"
        text
        to="/admin/borrow"
      >
      
        Duyệt mượn
      </v-btn>

      <v-btn v-if="isAdmin" text to="/admin/books">
  Quản lý sách
</v-btn>


      <v-spacer></v-spacer>

      <v-chip
        color="white"
        text-color="primary"
        class="font-weight-bold mx-4"
      >
        <v-icon start>mdi-account-circle</v-icon>
        {{ userFullName }} <span v-if="isAdmin">&nbsp;(Admin)</span>
      </v-chip>

      <v-btn
        color="error"
        variant="elevated"
        @click="logout"
      >
        <v-icon left>mdi-logout</v-icon>
        Đăng xuất
      </v-btn>
    </v-app-bar>

    <!-- NỘI DUNG CHÍNH -->
    <v-main>
      <v-container fluid class="pa-4 pa-md-8">
        <router-view :key="$route.fullPath" />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

const userFullName = ref('')
const userRole = ref('user')
const isLoggedIn = ref(!!localStorage.getItem('token'))

const isAdmin = computed(() => userRole.value === 'admin')

const loadUser = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    userFullName.value = ''
    userRole.value = 'user'
    isLoggedIn.value = false
    return
  }

  try {
    const res = await axios.get('/auth/me')
    userFullName.value = res.data.fullName || res.data.username
    userRole.value = res.data.role || 'user'
    isLoggedIn.value = true
  } catch (err) {
    // token hỏng / hết hạn → xoá và về login
    console.error('Lỗi load user:', err.response?.data || err)
    localStorage.removeItem('token')
    delete axios.defaults.headers.common['x-auth-token']
    userFullName.value = ''
    userRole.value = 'user'
    isLoggedIn.value = false
    router.push('/login')
  }
}

onMounted(loadUser)

const logout = () => {
  localStorage.removeItem('token')
  delete axios.defaults.headers.common['x-auth-token']
  userFullName.value = ''
  userRole.value = 'user'
  isLoggedIn.value = false
  router.push('/login')
}
</script>
