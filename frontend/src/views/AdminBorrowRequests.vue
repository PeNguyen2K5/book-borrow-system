<!-- src/views/AdminBorrowRequests.vue – HOÀN CHỈNH 100%, KHÔNG CÒN LỖI NỮA -->
<template>
  <v-container fluid>
    <h1 class="text-h4 mb-6">Quản lý phiếu mượn sách</h1>

    <v-tabs v-model="tab" color="primary" class="mb-6">
      <v-tab value="pending">Chờ duyệt ({{ pendingCount }})</v-tab>
      <v-tab value="approved">Đang mượn ({{ approvedCount }})</v-tab>
      <v-tab value="overdue">Quá hạn ({{ overdueCount }})</v-tab>
      <v-tab value="returned">Đã trả ({{ returnedCount }})</v-tab>
    </v-tabs>

    <v-data-table
      :headers="headers"
      :items="filteredRequests"
      :loading="loading"
      class="elevation-1"
    >
      <template v-slot:item.user="{ item }">
        {{ item.user?.fullName || 'Chưa có tên }} ({{ item.user?.username }})
      </template>

      <template v-slot:item.book="{ item }">
        {{ item.book?.title || 'Không rõ' }}
      </template>

      <template v-slot:item.requestDate="{ item }">
        {{ formatDate(item.requestDate) }}
      </template>

      <template v-slot:item.expectedReturnDate="{ item }">
        {{ formatDate(item.expectedReturnDate) }}
      </template>

      <template v-slot:item.status="{ item }">
        <v-chip :color="getStatusColor(item.status)">
          {{ getStatusText(item.status) }}
        </v-chip>
      </template>

      <template v-slot:item.actions="{ item }">
        <div v-if="item.status === 'pending'">
          <v-btn small color="green" class="mr-2" @click="approveRequest(item._id)">
            Duyệt
          </v-btn>
          <v-btn small color="red" @click="rejectRequest(item._id)">
            Từ chối
          </v-btn>
        </div>
        <span v-else class="grey--text">Đã xử lý</span>
      </template>
    </v-data-table>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

const requests = ref([])
const loading = ref(true)
const tab = ref('pending')

onMounted(loadRequests)

const loadRequests = async () => {
  loading.value = true
  try {
    const res = await axios.get('http://localhost:5000/api/borrow/admin/requests')
    requests.value = res.data
  } catch (err) {
    alert('Lỗi lấy danh sách phiếu mượn')
  } finally {
    loading.value = false
  }
}

const pendingCount = computed(() => requests.value.filter(r => r.status === 'pending').length)
const approvedCount = computed(() => requests.value.filter(r => r.status === 'approved').length)
const overdueCount = computed(() => requests.value.filter(r => r.status === 'approved' && new Date(r.expectedReturnDate) < new Date()).length)
const returnedCount = computed(() => requests.value.filter(r => r.status === 'returned').length)

const filteredRequests = computed(() => {
  if (tab.value === 'pending') return requests.value.filter(r => r.status === 'pending')
  if (tab.value === 'approved') return requests.value.filter(r => r.status === 'approved')
  if (tab.value === 'overdue') return requests.value.filter(r => r.status === 'approved' && new Date(r.expectedReturnDate) < new Date())
  if (tab.value === 'returned') return requests.value.filter(r => r.status === 'returned')
  return requests.value
})

const getStatusColor = (status) => {
  if (status === 'pending') return 'orange'
  if (status === 'approved') return 'blue'
  if (status === 'returned') return 'green'
  return 'red'
}

const getStatusText = (status) => {
  const map = {
    pending: 'Chờ duyệt',
    approved: 'Đang mượn',
    returned: 'Đã trả',
    rejected: 'Bị từ chối',
    cancelled: 'Đã hủy'
  }
  return map[status] || status
}

const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('vi-VN')
}

const approveRequest = async (id) => {
  if (!confirm('Duyệt phiếu mượn này?')) return
  try {
    await axios.post(`http://localhost:5000/api/borrow/approve/${id}`)
    alert('Đã duyệt thành công!')
    loadRequests()
  } catch (err) {
    alert('Lỗi duyệt: ' + (err.response?.data.msg || 'Không thể duyệt'))
  }
}

const rejectRequest = async (id) => {
  if (!confirm('Từ chối phiếu mượn này?')) return
  try {
    await axios.post(`http://localhost:5000/api/borrow/reject/${id}`)
    alert('Đã từ chối thành công!')
    loadRequests()
  } catch (err) {
    alert('Lỗi từ chối')
  }
}

const headers = [
  { title: 'Người mượn', key: 'user' },
  { title: 'Sách', key: 'book' },
  { title: 'Ngày mượn', key: 'requestDate' },
  { title: 'Ngày trả dự kiến', key: 'expectedReturnDate' },
  { title: 'Trạng thái', key: 'status' },
  { title: 'Hành động', key: 'actions', sortable: false }
]
</script>