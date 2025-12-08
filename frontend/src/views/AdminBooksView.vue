<!-- frontend/src/views/AdminBooksView.vue -->
<template>
  <v-container class="my-8">
    <div class="d-flex align-center mb-6">
      <h1 class="text-h4 font-weight-bold">Quản lý sách</h1>
      <v-spacer></v-spacer>
      <v-btn color="primary" @click="openAddDialog">
        <v-icon start>mdi-plus</v-icon>
        Thêm sách
      </v-btn>
    </div>

    <v-row class="mb-4">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="search"
          label="Tìm theo tên / tác giả..."
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          clearable
          density="comfortable"
        />
      </v-col>
    </v-row>

    <v-table v-if="filteredBooks.length">
      <thead>
        <tr>
          <th class="text-left">Tiêu đề</th>
          <th class="text-left">Tác giả</th>
          <th class="text-left">NXB</th>
          <th class="text-left">Năm</th>
          <th class="text-left">Đơn giá</th>
          <th class="text-left">SL / Còn</th>
          <th class="text-left">Thao tác</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="book in filteredBooks" :key="book._id">
          <td>
            <strong>{{ book.title }}</strong><br />
            <small>{{ book.isbn }}</small>
          </td>
          <td>{{ book.author }}</td>
          <td>{{ book.publisher }}</td>
          <td>{{ book.year || '-' }}</td>
          <td>{{ formatPrice(book.price) }}đ</td>
          <td>{{ book.availableCopies }} / {{ book.totalCopies }}</td>
          <td>
            <v-btn
              size="small"
              color="primary"
              variant="text"
              @click="openEditDialog(book)"
            >
              <v-icon start>mdi-pencil</v-icon>
              Sửa
            </v-btn>
            <v-btn
              size="small"
              color="error"
              variant="text"
              @click="deleteBook(book)"
            >
              <v-icon start>mdi-delete</v-icon>
              Xóa
            </v-btn>
          </td>
        </tr>
      </tbody>
    </v-table>

    <v-alert
      v-else
      type="info"
      class="mt-6"
    >
      Chưa có sách nào.
    </v-alert>

    <!-- DIALOG THÊM / SỬA SÁCH -->
    <v-dialog v-model="dialog" max-width="700">
      <v-card class="pa-6">
        <v-card-title class="text-h5 font-weight-bold mb-4">
          {{ isEdit ? 'Sửa thông tin sách' : 'Thêm sách mới' }}
        </v-card-title>

        <v-form ref="formRef" @submit.prevent="saveBook">
          <v-row dense>
            <v-col cols="12" md="8">
              <v-text-field
                v-model="editedBook.title"
                label="Tiêu đề *"
                variant="outlined"
                required
              />
            </v-col>
            <v-col cols="12" md="4">
              <v-text-field
                v-model="editedBook.isbn"
                label="ISBN"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="editedBook.author"
                label="Tác giả *"
                variant="outlined"
                required
              />
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="editedBook.publisher"
                label="Nhà xuất bản"
                variant="outlined"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                v-model.number="editedBook.year"
                label="Năm xuất bản"
                variant="outlined"
                type="number"
                min="0"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                v-model.number="editedBook.price"
                label="Đơn giá"
                variant="outlined"
                type="number"
                min="0"
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                v-model.number="editedBook.totalCopies"
                label="Tổng số lượng *"
                variant="outlined"
                type="number"
                min="1"
                required
              />
            </v-col>

            <v-col cols="12" md="4">
              <v-text-field
                v-model.number="editedBook.availableCopies"
                label="Số lượng còn *"
                variant="outlined"
                type="number"
                min="0"
                :max="editedBook.totalCopies || undefined"
                required
              />
            </v-col>

            <v-col cols="12" md="8">
              <v-text-field
                v-model="editedBook.cover"
                label="Link ảnh bìa"
                variant="outlined"
                placeholder="https://..."
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="editedBook.description"
                label="Mô tả"
                variant="outlined"
                rows="3"
                auto-grow
              />
            </v-col>
          </v-row>

          <v-card-actions class="mt-4">
            <v-spacer></v-spacer>
            <v-btn variant="text" @click="dialog = false">
              Hủy
            </v-btn>
            <v-btn
              color="primary"
              type="submit"
              :loading="saving"
            >
              Lưu
            </v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'

const books = ref([])
const search = ref('')
const dialog = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref(null)

const emptyBook = () => ({
  _id: null,
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  year: null,
  price: 0,
  totalCopies: 1,
  availableCopies: 1,
  cover: '',
  description: ''
})

const editedBook = ref(emptyBook())

const loadBooks = async () => {
  try {
    const res = await axios.get('/books')
    books.value = res.data || []
  } catch (err) {
    console.error('Lỗi tải sách:', err.response?.data || err)
    books.value = []
  }
}

onMounted(loadBooks)

const filteredBooks = computed(() => {
  if (!search.value) return books.value
  const s = search.value.toLowerCase()
  return books.value.filter(b =>
    (b.title || '').toLowerCase().includes(s) ||
    (b.author || '').toLowerCase().includes(s)
  )
})

const formatPrice = (price) => {
  if (!price) return '0'
  return new Intl.NumberFormat('vi-VN').format(price)
}

const openAddDialog = () => {
  editedBook.value = emptyBook()
  isEdit.value = false
  dialog.value = true
}

const openEditDialog = (book) => {
  editedBook.value = { ...book }
  isEdit.value = true
  dialog.value = true
}

const saveBook = async () => {
  if (!editedBook.value.title || !editedBook.value.author) {
    alert('Vui lòng nhập tiêu đề và tác giả')
    return
  }

  if (
    editedBook.value.availableCopies > editedBook.value.totalCopies
  ) {
    alert('Số lượng còn không được lớn hơn tổng số lượng')
    return
  }

  saving.value = true
  try {
    if (isEdit.value && editedBook.value._id) {
      await axios.put(`/books/${editedBook.value._id}`, editedBook.value)
      alert('Cập nhật sách thành công')
    } else {
      await axios.post('/books', editedBook.value)
      alert('Thêm sách thành công')
    }
    dialog.value = false
    await loadBooks()
  } catch (err) {
    console.error('Lỗi lưu sách:', err.response?.data || err)
    alert('Lỗi khi lưu sách: ' + (err.response?.data?.msg || err.message))
  } finally {
    saving.value = false
  }
}

const deleteBook = async (book) => {
  if (!confirm(`Xóa sách "${book.title}"?`)) return

  try {
    await axios.delete(`/books/${book._id}`)
    alert('Xóa sách thành công')
    await loadBooks()
  } catch (err) {
    console.error('Lỗi xóa sách:', err.response?.data || err)
    alert('Lỗi khi xóa sách: ' + (err.response?.data?.msg || err.message))
  }
}
</script>
