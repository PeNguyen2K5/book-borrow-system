<template>
  <v-container class="my-8">
    <h1 class="text-h4 mb-6">Duyệt yêu cầu mượn sách</h1>

    <v-row class="mb-4">
      <v-col cols="12" md="4">
        <v-select
          v-model="statusFilter"
          :items="statusOptions"
          item-title="label"
          item-value="value"
          label="Lọc theo trạng thái"
          variant="outlined"
          density="comfortable"
          @update:model-value="loadRequests"
        />
      </v-col>
    </v-row>

    <v-table v-if="requests.length">
      <thead>
        <tr>
          <th class="text-left">Người mượn</th>
          <th class="text-left">Sách</th>
          <th class="text-left">Ngày mượn</th>
          <th class="text-left">Hạn trả</th>
          <th class="text-left">Trạng thái</th>
          <th class="text-left">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="req in requests" :key="req._id">
          <td>
            <strong>{{ req.user?.fullName || req.user?.username }}</strong><br />
            <small>{{ req.user?.username }}</small>
          </td>
          <td>
            <strong>{{ req.book?.title }}</strong><br />
            <small>{{ req.book?.author }}</small>
          </td>
          <td>{{ formatDate(req.borrowDate) }}</td>
          <td>{{ formatDate(req.expectedReturnDate) }}</td>
          <td>
            <v-chip :color="statusColor(req.status)" small>
              {{ statusText(req.status) }}
            </v-chip>
          </td>
          <td>
            <v-btn
              v-if="req.status === 'PENDING'"
              color="success"
              size="small"
              class="mr-2"
              @click="approve(req._id)"
              :loading="loadingId === req._id && actionType === 'approve'"
            >
              Duyệt
            </v-btn>

            <v-btn
              v-if="req.status === 'PENDING'"
              color="error"
              size="small"
              @click="reject(req._id)"
              :loading="loadingId === req._id && actionType === 'reject'"
            >
              Từ chối
            </v-btn>
          </td>
        </tr>
      </tbody>
    </v-table>

    <v-alert v-else type="info" class="mt-4">
      Không có yêu cầu nào phù hợp
    </v-alert>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const requests = ref([])
const statusFilter = ref('PENDING')
const loadingId = ref(null)
const actionType = ref('')

const statusOptions = [
  { label: 'Chờ duyệt', value: 'PENDING' },
  { label: 'Đang mượn', value: 'BORROWED' },
  { label: 'Đã trả', value: 'RETURNED' },
  { label: 'Bị từ chối', value: 'REJECTED' },
  { label: 'Tất cả', value: 'ALL' }
]

const loadRequests = async () => {
  try {
    const res = await axios.get('/borrow/admin/requests', {
      params: { status: statusFilter.value }
    })
    requests.value = res.data || []
  } catch (err) {
    console.error('Lỗi tải yêu cầu mượn:', err.response?.data || err)
    requests.value = []
  }
}

onMounted(loadRequests)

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

const approve = async (id) => {
  if (!confirm('Xác nhận DUYỆT yêu cầu này?')) return
  loadingId.value = id
  actionType.value = 'approve'
  try {
    await axios.post(`/borrow/admin/approve/${id}`)
    await loadRequests()
    alert('Đã duyệt yêu cầu mượn')
  } catch (err) {
    console.error(err.response?.data || err)
    alert('Lỗi khi duyệt yêu cầu')
  } finally {
    loadingId.value = null
  }
}

const reject = async (id) => {
  if (!confirm('Xác nhận TỪ CHỐI yêu cầu này?')) return
  loadingId.value = id
  actionType.value = 'reject'
  try {
    await axios.post(`/borrow/admin/reject/${id}`)
    await loadRequests()
    alert('Đã từ chối yêu cầu mượn')
  } catch (err) {
    console.error(err.response?.data || err)
    alert('Lỗi khi từ chối yêu cầu')
  } finally {
    loadingId.value = null
  }
}
</script>
