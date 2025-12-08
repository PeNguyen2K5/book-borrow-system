// backend/models/Book.js – HOÀN CHỈNH 100%, CÓ ĐỦ CÁC TRƯỜNG EM MUỐN
const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: String,
  publisher: { type: String, default: 'Không rõ' },     // ← NHÀ XUẤT BẢN
  year: { type: Number },                           // ← NĂM XUẤT BẢN
  price: { type: Number, default: 0 },              // ← ĐƠN GIÁ
  totalCopies: { type: Number, default: 1 },
  availableCopies: { type: Number, default: 1 },
  cover: { 
    type: String, 
    default: 'https://via.placeholder.com/300x450/cccccc/666666?text=No+Cover' 
  },
  description: { type: String, default: 'Chưa có mô tả' }
});

module.exports = mongoose.model('Book', BookSchema);