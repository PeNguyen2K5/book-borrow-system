// backend/routes/users.js – ADMIN QUẢN LÝ NGƯỜI DÙNG
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

// Lấy danh sách tất cả người dùng (chỉ admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// Thêm người dùng mới (admin tạo nhân viên/user)
router.post('/', auth, admin, async (req, res) => {
  const { username, password, fullName, phone, address, gender, role } = req.body;

  try {
    let user = await User.findOne({ username });
    if (user) return res.status(400).json({ msg: 'Tên đăng nhập đã tồn tại' });

    user = new User({ username, password, fullName, phone, address, gender, role });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.json({ msg: 'Thêm người dùng thành công', user: user.toObject({ getters: true, transform: (doc, ret) => { delete ret.password; return ret; } }) });
  } catch (err) {
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// Sửa người dùng (admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
    if (!user) return res.status(404).json({ msg: 'Không tìm thấy người dùng' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

// Xóa người dùng (admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ msg: 'Không tìm thấy người dùng' });
    res.json({ msg: 'Xóa thành công' });
  } catch (err) {
    res.status(500).json({ msg: 'Lỗi server' });
  }
});

module.exports = router;