<!-- src/views/HistoryView.vue -->
<template>
  <v-container class="my-8">
    <h1 class="text-h4 mb-6">Lịch sử mượn sách</h1>

    <!-- Có dữ liệu -->
    <v-table v-if="history.length">
      <thead>
        <tr>
          <th class="text-left">Sách</th>
          <th class="text-left">Ngày mượn</th>
          <th class="text-left">Hạn trả</th>
          <th class="text-left">Ngày trả</th>
          <th class="text-left">Trạng thái</th>
          <th class="text-left"></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="item in history" :key="item._id">
          <td>
            <strong>{{ item.book?.title || 'Không rõ' }}</strong><br />
            <small>{{ item.book?.author || '' }}</small>
          </td>
          <td>{{ formatDate(item.borrowDate) }}</td>
          <td>{{ formatDate(item.expectedReturnDate) }}</td>
          <td>{{ formatDate(item.returnDate) || 'Chưa trả' }}</td>
          <td>
            <v-chip :color="statusColor(item.status)" small>
              {{ statusText(item.status) }}
            </v-chip>
          </td>
          <td>
            <v-btn
              v-if="item.status === 'BORROWED' || item.status === 'APPROVED'"
              color="error"
              size="small"
              @click="returnBook(item._id)"
            >
              Trả sách
            </v-btn>
          </td>
        </tr>
      </tbody>
    </v-table>

    <!-- Không có dữ liệu -->
    <v-alert
      v-else
      type="info"
      color="primary"
      class="mt-4"
      variant="flat"
    >
      Bạn chưa mượn sách nào
    </v-alert>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const history = ref([])

const loadHistory = async () => {
  try {
    // baseURL đã là http://localhost:5000/api trong main.js
    const res = await axios.get('/borrow/my')
    history.value = res.data || []
  } catch (err) {
    console.error('Lỗi lấy lịch sử mượn:', err.response?.data || err)
    history.value = []
  }
}

onMounted(loadHistory)

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('vi-VN')
}

const statusText = (st) => {
  switch (st) {
    case 'PENDING':
      return 'Chờ duyệt'
    case 'APPROVED':
      return 'Đã duyệt'
    case 'BORROWED':
      return 'Đang mượn'
    case 'RETURNED':
      return 'Đã trả'
    case 'REJECTED':
      return 'Bị từ chối'
    default:
      return st || 'Không rõ'
  }
}

const statusColor = (st) => {
  switch (st) {
    case 'PENDING':
      return 'orange'
    case 'APPROVED':
    case 'BORROWED':
      return 'green'
    case 'RETURNED':
      return 'blue'
    case 'REJECTED':
      return 'red'
    default:
      return 'grey'
  }
}

const returnBook = async (borrowId) => {
  if (!confirm('Xác nhận trả sách?')) return
  try {
    await axios.post(`/borrow/return/${borrowId}`)
    alert('Trả sách thành công!')
    await loadHistory()
  } catch (err) {
    console.error('Lỗi trả sách:', err.response?.data || err)
    alert('Lỗi khi trả sách: ' + (err.response?.data?.msg || err.message))
  }
}
</script>
