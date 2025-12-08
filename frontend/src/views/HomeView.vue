<!-- src/views/HomeView.vue – ĐÃ FIX 100% TOP SÁCH HIỆN NGAY SAU KHI LOGIN -->
<template>
  <v-container fluid>
    <div class="text-center my-12">
      <h1 class="text-h3 font-weight-bold primary--text mb-4">
        Chào mừng đến BookBorrowPro
      </h1>
      <p class="text-h6 grey--text text--darken-2">
        Hệ thống quản lý mượn trả sách hiện đại
      </p>
    </div>

    <v-divider class="mb-12"></v-divider>

    <h2 class="text-h4 font-weight-bold mb-8 text-center">
      Top 10 Sách Được Mượn Nhiều Nhất
    </h2>

    <!-- Loading -->
    <div v-if="loading" class="text-center my-16">
      <v-progress-circular indeterminate size="64" color="primary"></v-progress-circular>
      <p class="mt-4">Đang tải bảng xếp hạng...</p>
    </div>

    <!-- Có dữ liệu -->
    <v-row v-else-if="topBooks.length > 0">
      <v-col v-for="(book, index) in topBooks" :key="book._id" cols="6" sm="4" md="3" lg="2">
        <v-card hover class="mx-auto" height="100%" @click="$router.push('/books')">
          <v-img
            :src="book.cover"
            height="320"
            cover
          >
            <template v-slot:placeholder>
              <v-row class="fill-height ma-0" align="center" justify="center">
                <v-progress-circular indeterminate color="grey"></v-progress-circular>
              </v-row>
            </template>

            <v-chip color="primary" class="ma-2 font-weight-bold" label>
              #{{ index + 1 }} • {{ book.borrowCount }} lần
            </v-chip>
          </v-img>

          <v-card-title class="text-subtitle-1 text-truncate pt-4">
            {{ book.title }}
          </v-card-title>
          <v-card-subtitle class="text-caption pb-3">
            {{ book.author }}
          </v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>

    <!-- Chưa có dữ liệu -->
    <div v-else class="text-center my-16">
      <v-icon size="120" color="grey lighten-2" class="mb-6">mdi-bookshelf</v-icon>
      <h3 class="text-h5 grey--text text--darken-1 mb-4">
        Chưa có dữ liệu mượn sách
      </h3>
      <p class="text-body-1 grey--text mb-6">
        Hãy mượn vài cuốn sách để xem bảng xếp hạng hoạt động nhé!
      </p>
      <v-btn color="primary" x-large to="/books">
        Xem danh sách sách ngay
      </v-btn>
    </div>
  </v-container>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const topBooks = ref([])
const loading = ref(true)
const route = useRoute()

const loadTopBooks = async () => {
  loading.value = true
  try {
    const token = localStorage.getItem('token')
    const headers = token ? { 'x-auth-token': token } : {}
    
    const res = await axios.get('http://localhost:5000/api/borrow/top-borrowed?limit=10', { headers })
    topBooks.value = res.data
  } catch (err) {
    topBooks.value = []
  } finally {
    loading.value = false
  }
}

// Gọi ngay khi vào trang
onMounted(loadTopBooks)

// Gọi lại mỗi khi đổi route (đảm bảo luôn mới khi vừa login xong)
watch(() => route.path, loadTopBooks)

// Gọi lại khi token thay đổi (vừa mới login)
watch(
  () => localStorage.getItem('token'),
  () => {
    if (localStorage.getItem('token')) loadTopBooks()
  }
)
</script>