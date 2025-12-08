// backend/routes/borrow.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const auth = require('../middleware/auth');
const Book = require('../models/Book');
const BorrowRequest = require('../models/BorrowRequest');


// =======================
// 1. TẠO YÊU CẦU MƯỢN SÁCH
// POST /api/borrow/request
// =======================
router.post('/request', auth, async (req, res) => {
  try {
    const { bookId, expectedReturnDate } = req.body;

    if (!bookId) {
      return res.status(400).json({ msg: 'Thiếu bookId' });
    }

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ msg: 'bookId không hợp lệ' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ msg: 'Không tìm thấy sách' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ msg: 'Sách đã hết, không thể mượn' });
    }

    // kiểm tra đã có yêu cầu/đang mượn chưa
    const existing = await BorrowRequest.findOne({
      user: req.user.id,
      book: bookId,
      status: { $in: ['PENDING', 'BORROWED', 'APPROVED'] }
    });

    if (existing) {
      return res
        .status(400)
        .json({ msg: 'Bạn đã có yêu cầu hoặc đang mượn sách này' });
    }

    const borrow = new BorrowRequest({
      user: req.user.id,
      book: bookId,
      expectedReturnDate: expectedReturnDate
        ? new Date(expectedReturnDate)
        : undefined,
      status: 'PENDING',      // chờ admin duyệt
      borrowDate: new Date()
    });

    await borrow.save();

    // Nếu muốn trừ số lượng ngay khi user gửi yêu cầu thì mở 3 dòng này:
    // book.availableCopies -= 1;
    // await book.save();

    return res.json({ msg: 'Tạo yêu cầu mượn thành công', borrow });
  } catch (err) {
    console.error('LỖI TRONG POST /api/borrow/request:', err);
    return res.status(500).json({ msg: 'Lỗi server' });
  }
});


// =======================
// 2. LỊCH SỬ MƯỢN CỦA USER
// GET /api/borrow/my
// =======================
router.get('/my', auth, async (req, res) => {
  try {
    const borrows = await BorrowRequest.find({ user: req.user.id })
      .populate('book')
      .sort({ borrowDate: -1 });

    res.json(borrows);
  } catch (err) {
    console.error('LỖI TRONG GET /api/borrow/my:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});


// =======================
// 3. TRẢ SÁCH
// POST /api/borrow/return/:id
// =======================
router.post('/return/:id', auth, async (req, res) => {
  try {
    const borrowId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(borrowId)) {
      return res.status(400).json({ msg: 'ID không hợp lệ' });
    }

    const borrow = await BorrowRequest.findOne({
      _id: borrowId,
      user: req.user.id
    }).populate('book');

    if (!borrow) {
      return res.status(404).json({ msg: 'Không tìm thấy phiếu mượn' });
    }

    if (borrow.status === 'RETURNED') {
      return res.status(400).json({ msg: 'Phiếu mượn này đã trả rồi' });
    }

    // cập nhật trạng thái trả sách
    borrow.status = 'RETURNED';
    borrow.returnDate = new Date();
    await borrow.save();

    // cộng lại số lượng sách
    if (borrow.book) {
      borrow.book.availableCopies += 1;
      await borrow.book.save();
    }

    res.json({ msg: 'Trả sách thành công', borrow });
  } catch (err) {
    console.error('LỖI TRONG POST /api/borrow/return/:id:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});


// =======================
// 4. TOP SÁCH MƯỢN NHIỀU NHẤT
// GET /api/borrow/top-borrowed?limit=10
// =======================
router.get('/top-borrowed', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;

    // gom theo sách, đếm số lần mượn (tính cả PENDING/APPROVED/BORROWED/RETURNED)
    const stat = await BorrowRequest.aggregate([
      {
        $match: {
          status: { $in: ['PENDING', 'APPROVED', 'BORROWED', 'RETURNED'] }
        }
      },
      {
        $group: {
          _id: '$book',
          borrowCount: { $sum: 1 }
        }
      },
      { $sort: { borrowCount: -1 } },
      { $limit: limit }
    ]);

    if (!stat.length) {
      return res.json([]);
    }

    const bookIds = stat.map((s) => s._id);
    const books = await Book.find({ _id: { $in: bookIds } });

    // map kết quả: gắn borrowCount vào book
    const result = stat
      .map((s) => {
        const b = books.find((bk) => bk._id.toString() === s._id.toString());
        if (!b) return null;
        return {
          _id: b._id,
          title: b.title,
          author: b.author,
          cover: b.cover,
          borrowCount: s.borrowCount
        };
      })
      .filter(Boolean);

    res.json(result);
  } catch (err) {
    console.error('LỖI TRONG GET /api/borrow/top-borrowed:', err);
    res.status(500).json({ msg: 'Lỗi server' });
  }
});


module.exports = router;
