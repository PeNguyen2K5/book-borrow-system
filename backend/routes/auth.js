// backend/routes/auth.js
const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const User = require('../models/User')
const auth = require('../middleware/auth')

// POST /api/auth/register
// Đăng ký tài khoản mới
router.post('/register', async (req, res) => {
  try {
    const { username, password, fullName, phone, address, gender } = req.body

    if (!username || !password || !fullName || !phone || !address || !gender) {
      return res.status(400).json({ msg: 'Vui lòng nhập đầy đủ thông tin' })
    }

    let user = await User.findOne({ username })
    if (user) {
      return res.status(400).json({ msg: 'Tên đăng nhập đã tồn tại' })
    }

    user = new User({
      username,
      password,
      fullName,
      phone,
      address,
      gender
      // role mặc định là 'user'
    })

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(password, salt)

    await user.save()

    res.json({ msg: 'Đăng ký thành công' })
  } catch (err) {
    console.error('LỖI TRONG POST /api/auth/register:', err)
    res.status(500).json({ msg: 'Lỗi server' })
  }
})

// POST /api/auth/login
// Đăng nhập, trả về token
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ msg: 'Vui lòng nhập đủ tài khoản và mật khẩu' })
    }

    const user = await User.findOne({ username })
    if (!user) {
      return res.status(400).json({ msg: 'Tài khoản hoặc mật khẩu không đúng' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ msg: 'Tài khoản hoặc mật khẩu không đúng' })
    }

    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    }

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err
        res.json({ token })
      }
    )
  } catch (err) {
    console.error('LỖI TRONG POST /api/auth/login:', err)
    res.status(500).json({ msg: 'Lỗi server' })
  }
})

// GET /api/auth/me
// Lấy thông tin user đang đăng nhập
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) {
      return res.status(404).json({ msg: 'Không tìm thấy người dùng' })
    }
    res.json(user)
  } catch (err) {
    console.error('LỖI TRONG GET /api/auth/me:', err)
    res.status(500).json({ msg: 'Lỗi server' })
  }
})

module.exports = router
