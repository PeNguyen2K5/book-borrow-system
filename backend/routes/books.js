// backend/routes/books.js – ĐÃ SỬA XONG, CÓ API LẤY CHI TIẾT SÁCH
const express = require('express');
const router = express.Router();
const Book = require('../models/Book');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// LẤY TẤT CẢ SÁCH
router.get('/', async (req, res) => {
  const books = await Book.find().sort({ title: 1 });
  res.json(books);
});

// ←←←←← API MỚI: LẤY CHI TIẾT 1 CUỐN SÁCH THEO ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ msg: 'Không tìm thấy sách' });
    res.json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// Thêm sách (admin)
router.post('/', auth, admin, async (req, res) => {
  const book = new Book(req.body);
  await book.save();
  res.json(book);
});

// Sửa sách (admin)
router.put('/:id', auth, admin, async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(book);
});

// Xóa sách (admin)
router.delete('/:id', auth, admin, async (req, res) => {
  await Book.findByIdAndDelete(req.params.id);
  res.json({ msg: 'Xóa thành công' });
});

module.exports = router;