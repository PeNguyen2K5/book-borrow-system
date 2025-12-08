// backend/routes/adminBorrow.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const BorrowRequest = require('../models/BorrowRequest');
const Book = require('../models/Book');

// =======================
// 1. Lấy danh sách yêu cầu mượn cho admin
// GET /api/borrow/admin/requests?status=PENDING
// =======================
router.get('/requests', auth, admin, async (req, res) => {
  try {
    const status = req.query.status || 'PENDING';

    const filter = {};
    if (status !== 'ALL') {
      filter.status = status;
    }

    const requests = await BorrowRequest.find(filter)
      .populate('user', 'username fullName')
      .populate('book')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (err) {
    console.error('LỖI TRONG GET /api/borrow/admin/requests:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// =======================
// 2. Admin duyệt mượn
// POST /api/borrow/admin/approve/:id
// =======================
router.post('/approve/:id', auth, admin, async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: 'ID không hợp lệ' });
    }

    const borrow = await BorrowRequest.findById(id).populate('book');
    if (!borrow) {
      return res.status(404).json({ msg: 'Không tìm thấy yêu cầu mượn' });
    }

    if (borrow.status !== 'PENDING') {
      return res
        .status(400)
        .json({ msg: 'Chỉ có thể duyệt yêu cầu đang ở trạng thái CHỜ DUYỆT' });
    }

    if (!borrow.book) {
      return res.status(400).json({ msg: 'Không tìm thấy sách tương ứng' });
    }

    if (borrow.book.availableCopies <= 0) {
      return res
        .status(400)
        .json({ msg: 'Sách đã hết, không thể duyệt mượn' });
    }

    // Cập nhật trạng thái yêu cầu
    borrow.status = 'BORROWED';
    borrow.borrowDate = new Date();
    await borrow.save();

    // Trừ số lượng sách
    borrow.book.availableCopies -= 1;
    await borrow.book.save();

    res.json({ msg: 'Đã duyệt yêu cầu mượn', borrow });
  } catch (err) {
    console.error('LỖI TRONG POST /api/borrow/admin/approve/:id:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// =======================
// 3. Admin từ chối yêu cầu
// POST /api/borrow/admin/reject/:id
// =======================
router.post('/reject/:id', auth, admin, async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ msg: 'ID không hợp lệ' });
    }

    const borrow = await BorrowRequest.findById(id);
    if (!borrow) {
      return res.status(404).json({ msg: 'Không tìm thấy yêu cầu mượn' });
    }

    if (borrow.status !== 'PENDING') {
      return res
        .status(400)
        .json({ msg: 'Chỉ có thể từ chối yêu cầu đang ở trạng thái CHỜ DUYỆT' });
    }

    borrow.status = 'REJECTED';
    await borrow.save();

    res.json({ msg: 'Đã từ chối yêu cầu mượn', borrow });
  } catch (err) {
    console.error('LỖI TRONG POST /api/borrow/admin/reject/:id:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

module.exports = router;
