<template>
  <v-container fluid fill-height class="bg-grey-lighten-3">
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="5" lg="4">
        <v-card class="pa-8 pa-sm-12" elevation="16" rounded="xl">
          <div class="text-center mb-10">
            <h1 class="text-h3 font-weight-bold primary--text mb-3">BookBorrowPro</h1>
            <p class="text-h6 grey--text text--darken-1">Hệ thống mượn sách hiện đại</p>
          </div>

          <v-form @submit.prevent="login">
            <v-text-field
              v-model="username"
              label="Tên đăng nhập"
              prepend-inner-icon="mdi-account-circle"
              variant="outlined"
              class="mb-4"
              autofocus
            ></v-text-field>

            <v-text-field
              v-model="password"
              label="Mật khẩu"
              type="password"
              prepend-inner-icon="mdi-lock"
              variant="outlined"
              class="mb-6"
            ></v-text-field>

            <v-btn
              type="submit"
              color="primary"
              size="x-large"
              block
              :loading="loading"
            >
              Đăng nhập
            </v-btn>
          </v-form>

          <div class="text-center mt-6">
            <span class="grey--text">Chưa có tài khoản?</span>
            <v-btn variant="text" color="primary" @click="dialog = true">
              Đăng ký ngay
            </v-btn>
          </div>

          <v-alert v-if="error" type="error" class="mt-6">{{ error }}</v-alert>
        </v-card>
      </v-col>
    </v-row>

    <!-- DIALOG ĐĂNG KÝ ĐẸP LUNG LINH ĐÃ TRỞ LẠI -->
    <v-dialog v-model="dialog" max-width="560" persistent>
      <v-card class="pa-6 pa-md-10" rounded="xl" elevation="24">
        <v-card-title class="text-h5 font-weight-bold text-center mb-6">
          <v-icon color="success" size="40" class="mr-3">mdi-account-plus</v-icon>
          Đăng ký tài khoản mới
        </v-card-title>

        <v-row dense>
          <v-col cols="12">
            <v-text-field v-model="reg.username" label="Tên đăng nhập *" prepend-inner-icon="mdi-account" variant="outlined"></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="reg.password" label="Mật khẩu *" type="password" prepend-inner-icon="mdi-lock" variant="outlined"></v-text-field>
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="reg.fullName" label="Họ và tên *" prepend-inner-icon="mdi-card-account-details" variant="outlined"></v-text-field>
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field v-model="reg.phone" label="Số điện thoại *" prepend-inner-icon="mdi-phone" variant="outlined"></v-text-field>
          </v-col>
          <v-col cols="12" sm="6">
            <v-select v-model="reg.gender" :items="['Nam', 'Nữ', 'Khác']" label="Giới tính *" prepend-inner-icon="mdi-gender-male-female" variant="outlined"></v-select>
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="reg.address" label="Địa chỉ *" prepend-inner-icon="mdi-home-city" variant="outlined"></v-text-field>
          </v-col>
        </v-row>

        <v-row class="mt-6">
          <v-col>
            <v-btn color="success" size="x-large" block :loading="regLoading" @click="register">
              Hoàn tất đăng ký
            </v-btn>
          </v-col>
          <v-col>
            <v-btn variant="text" block @click="dialog = false; resetReg()">Hủy</v-btn>
          </v-col>
        </v-row>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const dialog = ref(false)
const regLoading = ref(false)

const reg = ref({
  username: '',
  password: '',
  fullName: '',
  phone: '',
  address: '',
  gender: ''
})

const router = useRouter()

const login = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await axios.post('/auth/login', { username: username.value, password: password.value })
    localStorage.setItem('token', res.data.token)
    axios.defaults.headers.common['x-auth-token'] = res.data.token
    window.location.href = '/home' // hiện menu ngay lập tức
  } catch (err) {
    error.value = err.response?.data.msg || 'Sai thông tin đăng nhập'
  } finally {
    loading.value = false
  }
}

const register = async () => {
  regLoading.value = true
  try {
    await axios.post('/auth/register', reg.value)
    alert('Đăng ký thành công! Bạn có thể đăng nhập ngay')
    dialog.value = false
    resetReg()
  } catch (err) {
    alert(err.response?.data.msg || 'Đăng ký thất bại')
  } finally {
    regLoading.value = false
  }
}

const resetReg = () => {
  Object.keys(reg.value).forEach(k => reg.value[k] = '')
}
</script>