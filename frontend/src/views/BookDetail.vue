<template>
  <v-container class="my-8">
    <v-btn text @click="$router.go(-1)" class="mb-6">
      ← Quay lại
    </v-btn>

    <v-row v-if="book._id">
      <v-col cols="12" md="5">
        <v-img :src="book.cover" max-height="600" class="rounded-xl" cover></v-img>
      </v-col>

      <v-col cols="12" md="7">
        <h1 class="text-h3 font-weight-bold mb-4">{{ book.title }}</h1>
        <p class="text-h5 grey--text text--darken-3 mb-4">
          Tác giả: {{ book.author }}
        </p>

        <div class="mb-6">
          <v-chip color="primary" class="mr-3 mb-2">
            Nhà xuất bản: {{ book.publisher || 'Không rõ' }}
          </v-chip>
          <v-chip color="blue" class="mr-3 mb-2">
            Năm xuất bản: {{ book.year || 'Không rõ' }}
          </v-chip>
          <v-chip color="green" class="mb-2">
            Đơn giá: {{ formatPrice(book.price) }}đ
          </v-chip>
        </div>

        <v-divider class="my-8"></v-divider>

        <p class="text-body-1 mb-6">
          {{ book.description || 'Chưa có mô tả' }}
        </p>

        <div class="text-h6 mb-4">
          Tình trạng:
          <v-chip :color="book.availableCopies > 0 ? 'success' : 'error'" large>
            {{ book.availableCopies }} / {{ book.totalCopies }} cuốn còn lại
          </v-chip>
        </div>

        <v-btn
          v-if="book.availableCopies > 0"
          color="primary"
          size="x-large"
          @click="dialog = true"
          class="mt-4"
        >
          Mượn sách
        </v-btn>
        <v-btn v-else color="grey" size="x-large" disabled class="mt-4">
          Hết sách
        </v-btn>
      </v-col>
    </v-row>

    <!-- Dialog chọn ngày trả -->
    <v-dialog v-model="dialog" max-width="500">
      <v-card class="pa-6">
        <h2 class="text-h6 mb-4">Chọn ngày trả sách</h2>
        <v-date-picker
          v-model="returnDate"
          :min="minDate"
          :max="maxDate"
          color="primary"
        ></v-date-picker>

        <v-card-actions class="mt-4">
          <v-spacer></v-spacer>
          <v-btn color="grey" @click="dialog = false">Hủy</v-btn>
          <v-btn color="primary" @click="borrowBook" :loading="borrowing">
            Xác nhận mượn
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'

const book = ref({})
const dialog = ref(false)
const returnDate = ref('')
const borrowing = ref(false)
const route = useRoute()

// min: ngày mai, max: 30 ngày sau
const minDate = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .substr(0, 10)
const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  .toISOString()
  .substr(0, 10)

onMounted(async () => {
  try {
    // axios.defaults.baseURL = 'http://localhost:5000/api' rồi,
    // nên chỉ cần /books
    const res = await axios.get(`/books/${route.params.id}`)
    book.value = res.data
  } catch (err) {
    console.error('Lỗi lấy sách:', err)
  }
})

const formatPrice = (price) => {
  if (!price) return '0'
  return new Intl.NumberFormat('vi-VN').format(price)
}

const borrowBook = async () => {
  if (!returnDate.value) {
    alert('Vui lòng chọn ngày trả sách')
    return
  }

  borrowing.value = true
  try {
    await axios.post('/borrow/request', {
      bookId: book.value._id,
      expectedReturnDate: returnDate.value
    })

    alert('Gửi yêu cầu mượn thành công! Chờ admin duyệt.')
    dialog.value = false
    // Giảm số lượng hiển thị
    if (book.value.availableCopies > 0) {
      book.value.availableCopies -= 1
    }
  } catch (err) {
    console.error('Borrow error:', err.response?.data || err)
    alert(
      'Lỗi: ' +
        (err.response?.data?.msg || err.message || 'Không thể gửi yêu cầu')
    )
  } finally {
    borrowing.value = false
  }
}
</script>
