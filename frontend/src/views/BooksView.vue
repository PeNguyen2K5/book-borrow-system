<template>
  <v-container>
    <v-row class="mb-6">
      <v-col>
        <h1 class="text-h4">Danh sách sách</h1>
      </v-col>

      <v-col cols="12" md="6">
        <v-text-field
          v-model="search"
          label="Tìm kiếm sách..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          clearable
        ></v-text-field>
      </v-col>
    </v-row>

    <v-row>
      <v-col v-for="book in filteredBooks" :key="book._id" cols="6" sm="4" md="3">
        <!-- CLICK CẢ CARD ĐỂ XEM CHI TIẾT -->
        <v-card
          hover
          class="mx-auto cursor-pointer"
          @click="$router.push('/book/' + book._id)"
        >
          <v-img :src="book.cover" height="350" cover></v-img>

          <v-card-title class="text-subtitle-1 text-truncate pt-4">
            {{ book.title }}
          </v-card-title>
          <v-card-subtitle>{{ book.author }}</v-card-subtitle>

          <v-card-actions>
            <v-chip
              :color="book.availableCopies > 0 ? 'success' : 'error'"
              small
            >
              {{ book.availableCopies }} / {{ book.totalCopies }} có sẵn
            </v-chip>

            <v-spacer></v-spacer>

            <!-- @click.stop để không bị nhảy sang trang chi tiết khi bấm mượn -->
            <v-btn
              color="primary"
              :disabled="book.availableCopies === 0"
              @click.stop="borrow(book._id)"
            >
              Mượn ngay
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

const books = ref([])
const search = ref('')

onMounted(async () => {
  // baseURL đã là http://localhost:5000/api
  const res = await axios.get('/books')
  books.value = res.data
})

const filteredBooks = computed(() => {
  if (!search.value) return books.value
  return books.value.filter((book) => {
    const s = search.value.toLowerCase()
    return (
      book.title.toLowerCase().includes(s) ||
      book.author.toLowerCase().includes(s)
    )
  })
})

const borrow = async (bookId) => {
  try {
    await axios.post('/borrow/request', { bookId })
    alert('Gửi yêu cầu mượn thành công! Chờ admin duyệt.')

    // Refresh lại danh sách
    const res = await axios.get('/books')
    books.value = res.data
  } catch (err) {
    console.error('Borrow error:', err.response?.data || err)
    alert(
      'Không thể mượn sách: ' +
        (err.response?.data?.msg || err.message || 'Lỗi không xác định')
    )
  }
}
</script>

<style scoped>
.cursor-pointer {
  cursor: pointer;
}
</style>
